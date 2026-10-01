import { useEffect, useState } from "react";
import AuthPage from "./pages/CloudAuth.jsx";
import CloudGate from "./components/ui/CloudGate.jsx";
import { supabase } from "./utils/supabase.js";
import Beranda from "./pages/Beranda.jsx";
import JadiAnak from "./pages/JadiAnak.jsx";
import Kelas from "./pages/Kelas.jsx";
import MyPage from "./pages/MyPage.jsx";
import Pengajar from "./pages/Pengajar.jsx";
import Tentang from "./pages/Tentang.jsx";
import TeacherPage from "./pages/TeacherPage.jsx";
import ScrollAnimations from "./components/ui/ScrollAnimations.jsx";

const routes = {
  "/": Beranda,
  "/auth": AuthPage,
  "/tentang": Tentang,
  "/kelas": Kelas,
  "/pengajar": Pengajar,
  "/jadi-anak": JadiAnak,
  "/my-page": MyPage,
  "/teacher": TeacherPage,
};

const getCurrentPath = (fallback = "/") => {
  const hashPath = window.location.hash.replace("#", "");

  return hashPath.startsWith("/") ? hashPath : fallback;
};

const App = () => {
  const [path, setPath] = useState(getCurrentPath);
  const Page = routes[path] ?? Beranda;

  useEffect(() => {
    const handleHashChange = () => setPath((currentPath) => getCurrentPath(currentPath));

    window.addEventListener("hashchange", handleHashChange);

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        sessionStorage.setItem("rumaisa-recovery", "true");
        window.location.hash = "#/auth";
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [path]);

  return (
    <>
      {path === "/teacher" || path === "/my-page" ? <CloudGate key={`page:${path}`} teacher={path === "/teacher"}><Page /></CloudGate> : <Page key={`page:${path}`} />}
      <ScrollAnimations key={`animation:${path}`} />
    </>
  );
};

export default App;
