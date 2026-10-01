import { useEffect, useState } from "react";
import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import NoticePopup from "../components/ui/NoticePopup.jsx";
import { completeRegistration, isTeacher, studentFromRow, supabase } from "../utils/supabase.js";
import { saveStoredStudent } from "../utils/authStorage.js";

export default function CloudAuth() {
  const [mode, setMode] = useState(() => sessionStorage.getItem("rumaisa-recovery") ? "reset" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setMode("reset");
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(event) {
    event.preventDefault();
    setBusy(true); setNotice("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/#/auth` });
        if (error) throw error;
        setNotice("Periksa email untuk tautan reset password.");
      } else if (mode === "reset") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        sessionStorage.removeItem("rumaisa-recovery");
        setPassword(""); setMode("login"); setNotice("Password berhasil diperbarui. Silakan login.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        if (await isTeacher(data.user)) { location.hash = "#/teacher"; return; }
        const rows = await completeRegistration(data.user);
        if (!rows.length) { setNotice("Data siswa belum tersedia untuk akun ini."); return; }
        saveStoredStudent(studentFromRow(rows[0]));
        location.hash = "#/my-page";
      }
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }
  return <main className="min-h-svh bg-[#EAF5FF]"><Navbar surface="blue" />
    <section className="mx-auto max-w-xl px-5 py-10">
      <form onSubmit={submit} className="grid gap-5 rounded-[8px] bg-white p-6">
        <h1 className="text-2xl font-extrabold">{mode === "login" ? "Masuk ke Rumaisa" : "Reset Password"}</h1>
        {mode === "login" && <a href="#/jadi-anak" className="text-[#26A69A]">Belum punya akun? Daftar dulu</a>}
        {mode !== "reset" && <label className="grid gap-2">Email Akun<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-[8px] border p-3" /></label>}
        {mode !== "forgot" && <label className="grid gap-2">{mode === "reset" ? "Password Baru" : "Password"}<input type="password" autoComplete={mode === "reset" ? "new-password" : "current-password"} minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-[8px] border p-3" /></label>}
        <button disabled={busy} className="rounded-[8px] bg-[#1E88E5] p-3 font-bold text-white disabled:opacity-50">{busy ? "Memproses..." : mode === "login" ? "Login" : mode === "forgot" ? "Kirim Tautan Reset" : "Simpan Password"}</button>
        <button type="button" onClick={() => { setMode(mode === "login" ? "forgot" : "login"); setNotice(""); }} className="text-[#26A69A]">{mode === "login" ? "Lupa password?" : "Kembali ke login"}</button>
      </form>
    </section><NoticePopup notice={notice} onClose={() => setNotice("")} /><Footer /></main>;
}
