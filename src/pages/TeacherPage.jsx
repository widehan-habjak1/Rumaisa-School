import { useEffect, useRef, useState } from "react";
import ScheduleEditor from "../components/ui/ScheduleEditor.jsx";
import NoticePopup from "../components/ui/NoticePopup.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import { loadStudents, studentFromRow, supabase } from "../utils/supabase.js";
import { getTeacherData, saveTeacherData } from "../utils/teacherStorage.js";

const fieldClass =
  "w-full rounded-[8px] border border-[#DDE6F0] bg-white px-4 py-3 text-sm font-semibold text-[#0B1B4D] outline-none transition placeholder:text-[#A2AABD] focus:border-[#1E88E5] focus:ring-4 focus:ring-[#1E88E5]/10";
const textareaClass =
  "min-h-24 w-full rounded-[8px] border border-[#DDE6F0] bg-white px-4 py-3 text-sm font-semibold text-[#0B1B4D] outline-none transition placeholder:text-[#A2AABD] focus:border-[#1E88E5] focus:ring-4 focus:ring-[#1E88E5]/10";
const classOptions = ["Kelas Kecil", "Kelas Tengah", "Kelas Besar"];
const announcementClassOptions = ["Semua Kelas", ...classOptions];
const toneOptions = ["blue", "green", "pink", "teal"];

const displayValue = (value) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean).join(", ") || "-";
  }

  return value || "-";
};

const formatDateTime = (value) => {
  if (!value) return "-";

  const date = new Date(value);``
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const getRecordKey = (record, index) => record.id || record.student?.id || record.emails?.[0] || `student-${index}`;

const StudentRecordCard = ({ isPasswordResetting, onRequestPasswordReset, record }) => {
  const student = record.student || {};
  const registration = student.registration || {};
  const profileRows = [
    ["Nama lengkap", student.name || registration.childName],
    ["Nama panggilan", student.nickname || registration.nickname],
    ["Kelas", student.className || registration.className],
    ["Usia / kelompok", student.age || student.classAge],
    ["Tanggal lahir", registration.birthDate],
    ["Jenis kelamin", registration.gender],
    ["Pengalaman", registration.experience],
    ["Catatan", registration.note],
  ];
  const parentRows = [
    ["Nama orang tua / wali", registration.parentName],
    ["Hubungan", registration.relationship],
    ["WhatsApp", registration.phone],
    ["Terdaftar", formatDateTime(registration.submittedAt || record.updatedAt)],
  ];
  const accountRows = [
    ["Email orang tua / wali", student.parentEmail || registration.parentEmail],
    ["Email siswa", student.studentEmail || registration.studentEmail],
    ["Email login tersimpan", record.emails],
  ];

  return (
    <article className="rounded-[10px] bg-[#F6F9FC] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="m-0 text-lg font-extrabold">{displayValue(student.name || registration.childName)}</h3>
          <p className="mt-1 mb-0 text-sm font-bold text-[#26A69A]">{displayValue(student.className || registration.className)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(record.sources || ["Data lokal"]).map((source) => (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#596273]" key={source}>
              {source}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 min-[760px]:grid-cols-2 min-[1180px]:grid-cols-4">
        {profileRows.map(([label, value]) => (
          <div className="rounded-[8px] bg-white p-3" key={label}>
            <p className="m-0 text-[11px] font-extrabold uppercase text-[#26A69A]">{label}</p>
            <p className="mt-1 mb-0 break-words text-sm font-bold text-[#0B1B4D]">{displayValue(value)}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 min-[760px]:grid-cols-2 min-[1180px]:grid-cols-4">
        {parentRows.map(([label, value]) => (
          <div className="rounded-[8px] bg-white p-3" key={label}>
            <p className="m-0 text-[11px] font-extrabold uppercase text-[#1E88E5]">{label}</p>
            <p className="mt-1 mb-0 break-words text-sm font-bold text-[#0B1B4D]">{displayValue(value)}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-[10px] border border-[#DDEAF6] bg-white p-4">
        <h4 className="m-0 text-base font-extrabold">Akun My Page</h4>
        <div className="mt-3 grid gap-3 min-[760px]:grid-cols-2 min-[1180px]:grid-cols-4">
          {accountRows.map(([label, value]) => (
            <div className="rounded-[8px] bg-[#F6F9FC] p-3" key={label}>
              <p className="m-0 text-[11px] font-extrabold uppercase text-[#596273]">{label}</p>
              <p className="mt-1 mb-0 break-words text-sm font-bold text-[#0B1B4D]">{displayValue(value)}</p>
            </div>
          ))}
          <div className="rounded-[8px] bg-[#F6F9FC] p-3">
            <p className="m-0 text-[11px] font-extrabold uppercase text-[#596273]">Password</p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
              <p className="m-0 break-all text-sm font-bold text-[#0B1B4D]">Dikelola Database Internal</p>
              <button
                className="rounded-[8px] border border-[#DDE6F0] bg-white px-3 py-2 text-xs font-extrabold text-[#1E88E5] disabled:cursor-not-allowed disabled:text-[#A2AABD]"
                disabled={isPasswordResetting || !student.parentEmail}
                type="button"
                onClick={() => onRequestPasswordReset(student.parentEmail)}
              >
                {isPasswordResetting ? "Mengirim..." : "Reset Password Siswa"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

const TeacherPage = () => {
  const [activeTab, setActiveTab] = useState("Pengumuman");
  const [selectedClass, setSelectedClass] = useState("Kelas Tengah");
  const [teacherData, setTeacherData] = useState(getTeacherData);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);
  const [studentRefreshKey, setStudentRefreshKey] = useState(0);
  const [passwordResetEmail, setPasswordResetEmail] = useState("");
  const [studentRecords, setStudentRecords] = useState([]);
  const [studentError, setStudentError] = useState("");
  const [studentsLoading, setStudentsLoading] = useState(true);
  useEffect(() => {
    let active = true;
    loadStudents().then((rows) => {
      if (active) { setStudentRecords(rows.map((row) => ({ id: row.id, student: studentFromRow(row), emails: [row.parent_email], updatedAt: row.created_at, sources: ["Akun terdaftar"] }))); setStudentError(""); }
    }).catch((error) => { if (active) setStudentError(error.message); })
      .finally(() => { if (active) setStudentsLoading(false); });
    return () => { active = false; };
  }, [activeTab, studentRefreshKey]);

  const persistData = (nextData, successText = "Tersimpan") => {
    nextData = { ...nextData, schedule: getTeacherData().schedule ?? [] };
    setTeacherData(nextData);
    saveTeacherData(nextData);
    setNotice(successText);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 1500);
  };

  const updateAnnouncement = (index, field, value) => {
    const nextAnnouncements = teacherData.announcements.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: value } : item,
    );

    persistData({ ...teacherData, announcements: nextAnnouncements });
  };

  const addAnnouncement = () => {
    persistData({
      ...teacherData,
      announcements: [
        ...teacherData.announcements,
        {
          date: "",
          className: "Semua Kelas",
          title: "",
          copy: "",
        },
      ],
    });
  };

  const deleteAnnouncement = (index) => {
    persistData({
      ...teacherData,
      announcements: teacherData.announcements.filter((_, itemIndex) => itemIndex !== index),
    });
  };

  const updateMaterial = (index, field, value) => {
    const nextMaterials = teacherData.materialsByClass[selectedClass].map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: field === "current" || field === "target" ? value === "" ? "" : Number(value) : value } : item,
    );

    persistData({
      ...teacherData,
      materialsByClass: {
        ...teacherData.materialsByClass,
        [selectedClass]: nextMaterials,
      },
    });
  };

  const handleMaterialUpload = (index, file) => {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const nextMaterials = teacherData.materialsByClass[selectedClass].map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              fileName: file.name,
              fileMeta: `${file.type || "File"} - ${(file.size / 1024 / 1024).toFixed(1)} MB`,
              fileUrl: reader.result,
            }
          : item,
      );

      persistData({
        ...teacherData,
        materialsByClass: {
          ...teacherData.materialsByClass,
          [selectedClass]: nextMaterials,
        },
      }, "File materi tersimpan untuk My Page.");
    };

    reader.readAsDataURL(file);
  };

  const addMaterial = () => {
    persistData({
      ...teacherData,
      materialsByClass: {
        ...teacherData.materialsByClass,
        [selectedClass]: [
          ...teacherData.materialsByClass[selectedClass],
          {
            title: "",
            copy: "",
            current: "",
            target: "",
            unit: "",
            type: selectedClass === "Kelas Besar" ? "file" : "practice",
            fileName: "",
            fileMeta: "",
            fileUrl: "",
            tone: "blue",
          },
        ],
      },
    });
  };

  const deleteMaterial = (index) => {
    persistData({
      ...teacherData,
      materialsByClass: {
        ...teacherData.materialsByClass,
        [selectedClass]: teacherData.materialsByClass[selectedClass].filter((_, itemIndex) => itemIndex !== index),
      },
    });
  };

  const updateProgress = (index, field, value) => {
    const nextProgress = teacherData.learningProgress.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: field === "percent" ? value === "" ? "" : Number(value) : value } : item,
    );

    persistData({ ...teacherData, learningProgress: nextProgress });
  };

  const addProgress = () => {
    persistData({
      ...teacherData,
      learningProgress: [
        ...teacherData.learningProgress,
        {
          label: "",
          value: "",
          percent: "",
          tone: "blue",
        },
      ],
    });
  };

  const deleteProgress = (index) => {
    persistData({
      ...teacherData,
      learningProgress: teacherData.learningProgress.filter((_, itemIndex) => itemIndex !== index),
    });
  };

  const requestPasswordReset = async (email) => {
    if (!email) {
      setNotice("Email orang tua untuk akun ini belum tersedia.");
      return;
    }

    setPasswordResetEmail(email);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/#/auth`,
      });

      if (error) throw error;
      setNotice(`Link reset password sudah dikirim ke ${email}.`);
    } catch (error) {
      setNotice(`Link reset password gagal dikirim: ${error.message}`);
    } finally {
      setPasswordResetEmail("");
    }
  };

  return (
    <main className="min-h-svh overflow-hidden bg-[#EAF5FF]">
      <Navbar surface="blue" />
      <section className="mx-auto w-full px-5 py-10 font-['Poppins',ui-sans-serif] text-[#0B1B4D] sm:px-8 min-[920px]:px-[clamp(40px,7vw,96px)]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="m-0 text-sm font-extrabold uppercase text-[#26A69A]">Teacher Dashboard</p>
            <h1 className="mt-2 mb-0 text-[clamp(2rem,4vw,3.5rem)] font-extrabold leading-tight">Kelola My Page Siswa</h1>
          </div>
          <button
            className="rounded-[8px] border border-[#DDE6F0] bg-white px-4 py-3 text-sm font-extrabold text-[#596273]"
            type="button"
            onClick={() => {
              supabase.auth.signOut().then(() => { window.location.hash = "#/auth"; });
            }}
          >
            Logout Teacher
          </button>
        </div>

        <NoticePopup notice={notice} onClose={() => setNotice("")} duration={1500} />

        <div className="mb-6 flex flex-wrap gap-2 rounded-[10px] bg-white p-2 shadow-[0_14px_32px_rgba(11,27,77,0.055)]">
          {["Pengumuman", "Jadwal", "Materi", "Progress", "Siswa"].map((tab) => (
            <button
              className={`rounded-[8px] px-4 py-3 text-sm font-extrabold transition ${activeTab === tab ? "bg-[#1E88E5] text-white" : "text-[#596273] hover:text-[#1E88E5]"}`}
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "Jadwal" && <ScheduleEditor />}
        {activeTab === "Pengumuman" && (
          <section className="rounded-[10px] border border-[#DDEAF6] bg-white p-6 shadow-[0_14px_32px_rgba(11,27,77,0.055)]">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="m-0 text-2xl font-extrabold">Pengumuman My Page</h2>
              <button className="rounded-[8px] bg-[#26A69A] px-4 py-2 text-sm font-extrabold text-white" type="button" onClick={addAnnouncement}>Tambah</button>
            </div>
            <div className="grid gap-4">
              {teacherData.announcements.map((item, index) => (
                <article className="grid gap-3 rounded-[10px] bg-[#F6F9FC] p-4" key={`${item.title}-${index}`}>
                  <div className="grid gap-3 min-[720px]:grid-cols-[1fr_220px]">
                    <input className={fieldClass} placeholder="Contoh: Pengumuman kelas" value={item.date} onChange={(event) => updateAnnouncement(index, "date", event.target.value)} />
                    <select className={fieldClass} value={item.className || "Semua Kelas"} onChange={(event) => updateAnnouncement(index, "className", event.target.value)}>
                      {announcementClassOptions.map((className) => (
                        <option key={className}>{className}</option>
                      ))}
                    </select>
                  </div>
                  <input className={fieldClass} placeholder="Contoh: Kelas berikutnya membawa Iqra' dan buku catatan" value={item.title} onChange={(event) => updateAnnouncement(index, "title", event.target.value)} />
                  <textarea className={textareaClass} placeholder="Contoh: Mohon Adik membawa alat tulis dan datang 10 menit lebih awal." value={item.copy} onChange={(event) => updateAnnouncement(index, "copy", event.target.value)} />
                  <button className="justify-self-start rounded-[8px] border border-[#F8C9DA] bg-white px-4 py-2 text-sm font-extrabold text-[#D95786]" type="button" onClick={() => deleteAnnouncement(index)}>Hapus</button>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Materi" && (
          <section className="rounded-[10px] border border-[#DDEAF6] bg-white p-6 shadow-[0_14px_32px_rgba(11,27,77,0.055)]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="m-0 text-2xl font-extrabold">Materi Belajar</h2>
                <p className="mt-1 mb-0 text-sm font-semibold text-[#596273]">Pilih kelas, lalu atur target dan file materi.</p>
              </div>
              <select className={`${fieldClass} max-w-[220px]`} value={selectedClass} onChange={(event) => setSelectedClass(event.target.value)}>
                {classOptions.map((className) => <option key={className}>{className}</option>)}
              </select>
            </div>
            <div className="grid gap-4">
              {teacherData.materialsByClass[selectedClass].map((item, index) => (
                <article className="grid gap-4 rounded-[10px] bg-[#F6F9FC] p-4" key={`${item.title}-${index}`}>
                  <div className="grid gap-4 min-[760px]:grid-cols-2">
                    <label className="grid gap-2 text-sm font-extrabold">Judul<input className={fieldClass} placeholder="Contoh: Tilawah Iqra" value={item.title} onChange={(event) => updateMaterial(index, "title", event.target.value)} /></label>
                    <label className="grid gap-2 text-sm font-extrabold">Tone<select className={fieldClass} value={item.tone} onChange={(event) => updateMaterial(index, "tone", event.target.value)}>{toneOptions.map((tone) => <option key={tone}>{tone}</option>)}</select></label>
                    <label className="grid gap-2 text-sm font-extrabold min-[760px]:col-span-2">Deskripsi<textarea className={textareaClass} placeholder="Contoh: Target pekan ini: Al-Ikhlas dan Al-Falaq." value={item.copy} onChange={(event) => updateMaterial(index, "copy", event.target.value)} /></label>
                    <label className="grid gap-2 text-sm font-extrabold">Progress Saat Ini<input className={fieldClass} min="0" placeholder="Contoh: 2" type="number" value={item.current} onChange={(event) => updateMaterial(index, "current", event.target.value)} /></label>
                    <label className="grid gap-2 text-sm font-extrabold">Target<input className={fieldClass} min="1" placeholder="Contoh: 5" type="number" value={item.target} onChange={(event) => updateMaterial(index, "target", event.target.value)} /></label>
                    <label className="grid gap-2 text-sm font-extrabold">Satuan<input className={fieldClass} placeholder="Contoh: Halaman" value={item.unit} onChange={(event) => updateMaterial(index, "unit", event.target.value)} /></label>
                    <label className="grid gap-2 text-sm font-extrabold">Tipe<select className={fieldClass} value={item.type} onChange={(event) => updateMaterial(index, "type", event.target.value)}><option value="practice">Praktik</option><option value="file">File</option></select></label>
                    {item.type === "file" && (
                      <>
                        <label className="grid gap-2 text-sm font-extrabold">Nama File<input className={fieldClass} placeholder="Contoh: tahsin-lanjutan.pdf" value={item.fileName || ""} onChange={(event) => updateMaterial(index, "fileName", event.target.value)} /></label>
                        <label className="grid gap-2 text-sm font-extrabold">URL File<input className={fieldClass} placeholder="Contoh: https://drive.google.com/..." value={item.fileUrl || ""} onChange={(event) => updateMaterial(index, "fileUrl", event.target.value)} /></label>
                        <label className="grid gap-2 text-sm font-extrabold min-[760px]:col-span-2">Upload File Kecil<input className={fieldClass} type="file" onChange={(event) => handleMaterialUpload(index, event.target.files?.[0])} /></label>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button className="rounded-[8px] border border-[#F8C9DA] bg-white px-4 py-2 text-sm font-extrabold text-[#D95786]" type="button" onClick={() => deleteMaterial(index)}>Hapus Materi</button>
                  </div>
                </article>
              ))}
            </div>
            <button className="mt-5 rounded-[8px] bg-[#26A69A] px-4 py-2 text-sm font-extrabold text-white" type="button" onClick={addMaterial}>Tambah Materi</button>
          </section>
        )}

        {activeTab === "Progress" && (
          <section className="rounded-[10px] border border-[#DDEAF6] bg-white p-6 shadow-[0_14px_32px_rgba(11,27,77,0.055)]">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="m-0 text-2xl font-extrabold">Perkembangan Materi</h2>
              <button className="rounded-[8px] bg-[#26A69A] px-4 py-2 text-sm font-extrabold text-white" type="button" onClick={addProgress}>Tambah Progress</button>
            </div>
            <div className="mt-5 grid gap-4 min-[760px]:grid-cols-3">
              {teacherData.learningProgress.map((item, index) => (
                <article className="grid gap-3 rounded-[10px] bg-[#F6F9FC] p-4" key={`${item.label || "progress"}-${index}`}>
                  <input className={fieldClass} placeholder="Contoh: Hafalan" value={item.label} onChange={(event) => updateProgress(index, "label", event.target.value)} />
                  <input className={fieldClass} placeholder="Contoh: 5 Surat" value={item.value} onChange={(event) => updateProgress(index, "value", event.target.value)} />
                  <input className={fieldClass} max="100" min="0" placeholder="Contoh: 80" type="number" value={item.percent} onChange={(event) => updateProgress(index, "percent", event.target.value)} />
                  <select className={fieldClass} value={item.tone} onChange={(event) => updateProgress(index, "tone", event.target.value)}>{toneOptions.map((tone) => <option key={tone}>{tone}</option>)}</select>
                  <button className="justify-self-start rounded-[8px] border border-[#F8C9DA] bg-white px-4 py-2 text-sm font-extrabold text-[#D95786]" type="button" onClick={() => deleteProgress(index)}>Hapus Progress</button>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Siswa" && (
          <section className="rounded-[10px] border border-[#DDEAF6] bg-white p-6 shadow-[0_14px_32px_rgba(11,27,77,0.055)]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="m-0 text-2xl font-extrabold">Siswa Terdaftar</h2>
                <p className="mt-2 mb-0 text-sm font-semibold text-[#596273]">
                  {studentRecords.length} siswa terdaftar.
                </p>
              </div>
              <button
                className="rounded-[8px] border border-[#DDE6F0] bg-white px-4 py-3 text-sm font-extrabold text-[#1E88E5]"
                type="button"
                onClick={() => {
                  setStudentRefreshKey((currentKey) => currentKey + 1);
                  setStudentsLoading(true);
                }}
              >
                Refresh Data
              </button>
            </div>

            <p className="mt-5 mb-0 rounded-[10px] border border-[#B3E5FC] bg-[#EEF6FF] p-4 text-sm font-semibold leading-[1.7] text-[#596273]">
              {studentsLoading ? "Memuat data siswa..." : studentError || "Data pendaftaran dari seluruh perangkat."}
            </p>

            <div className="mt-5 grid gap-4">
              {studentRecords.map((record, index) => (
                <StudentRecordCard
                  isPasswordResetting={passwordResetEmail === record.student?.parentEmail}
                  key={getRecordKey(record, index)}
                  onRequestPasswordReset={requestPasswordReset}
                  record={record}
                />
              ))}
              {!studentsLoading && !studentError && !studentRecords.length && (
                <p className="m-0 rounded-[10px] bg-[#F6F9FC] p-4 text-sm font-semibold text-[#596273]">
                  Belum ada siswa terdaftar di database.
                </p>
              )}
            </div>
          </section>
        )}
      </section>
      <Footer />
    </main>
  );
};

export default TeacherPage;
