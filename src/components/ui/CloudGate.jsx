import { useEffect, useState } from "react";
import { completeRegistration, isTeacher, studentFromRow, supabase } from "../../utils/supabase.js";
import { clearStoredStudent, saveStoredStudent } from "../../utils/authStorage.js";

export default function CloudGate({ teacher = false, children }) {
  const [status, setStatus] = useState("Memeriksa akun...");
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    let alive = true;
    async function check() {
      try {
        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) throw new Error("Silakan login terlebih dahulu.");
        if (teacher) {
          if (!await isTeacher(data.user)) throw new Error("Akun ini belum memiliki akses guru.");
        } else {
          const rows = await completeRegistration(data.user);
          if (!rows.length) throw new Error("Data siswa belum tersedia.");
          if (alive) saveStoredStudent(studentFromRow(rows[0]));
        }
        if (alive) setAllowed(true);
      } catch (error) { if (alive) { setAllowed(false); setStatus(error.message); } }
    }
    check();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") { clearStoredStudent(); setAllowed(false); setStatus("Silakan login terlebih dahulu."); }
    });
    return () => { alive = false; data.subscription.unsubscribe(); };
  }, [teacher]);
  return allowed ? children : <main className="min-h-svh bg-[#EAF5FF] p-8"><p role="status">{status}</p><a href="#/auth" className="mt-4 inline-block text-[#1E88E5]">Login</a></main>;
}
