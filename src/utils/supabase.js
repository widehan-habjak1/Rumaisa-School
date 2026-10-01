import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

export const studentFromRow = (row) => ({
  id: row.id, accountId: row.account_id, name: row.name, nickname: row.nickname,
  gender: row.gender, className: row.class_name, parentEmail: row.parent_email,
  studentEmail: row.student_email, location: "Masjid Al-Falah Seoul",
  registration: { ...row.registration, birthDate: row.birth_date, gender: row.gender, submittedAt: row.created_at },
});

export async function loadStudents() {
  const { data, error } = await supabase.from("students").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function isTeacher(user) {
  const { data, error } = await supabase.from("teachers").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function completeRegistration(user) {
  const { data: existing, error } = await supabase.from("students").select("*").eq("account_id", user.id);
  if (error) throw error;
  if (existing.length) return existing;
  const form = user.user_metadata?.registration;
  if (!form?.childName) return [];
  const { data, error: insertError } = await supabase.from("students").insert({
    account_id: user.id, name: form.childName, nickname: form.nickname,
    gender: form.gender, birth_date: form.birthDate, class_name: form.className,
    parent_email: user.email, student_email: form.studentEmail || null,
  }).select();
  if (insertError) throw insertError;
  return data;
}
