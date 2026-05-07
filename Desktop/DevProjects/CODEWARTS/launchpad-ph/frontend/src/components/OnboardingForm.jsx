import React from "react";
import { useState } from "react";

const fields = [
  "Information Technology",
  "Computer Science",
  "Business",
  "Marketing",
  "Design",
  "Engineering",
  "Education",
  "Healthcare",
];

const RESUME_LIMIT = 10000;

function parseGuardrailJson(text) {
  try {
    const cleaned = text.replace(/```json|```/g, "").trim();
    const jsonStart = cleaned.indexOf("{");
    const jsonEnd = cleaned.lastIndexOf("}");
    const jsonText = jsonStart >= 0 && jsonEnd >= 0 ? cleaned.slice(jsonStart, jsonEnd + 1) : cleaned;
    return JSON.parse(jsonText);
  } catch {
    return { status: "ok", message: "" };
  }
}

export default function OnboardingForm({ apiBase, onStart }) {
  const [form, setForm] = useState({
    name: "",
    field: fields[0],
    jobType: "",
    resumeText: "",
    resumeFileName: "",
  });
  const [checking, setChecking] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [showResume, setShowResume] = useState(false);
  const [resumeParseError, setResumeParseError] = useState("");

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    if (key === "jobType") {
      setSuggestion(null);
    }
  }

  function updateResumeText(value) {
    setResumeParseError("");
    setForm((current) => ({
      ...current,
      resumeText: value.slice(0, RESUME_LIMIT),
    }));
  }

  function handleResumeFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".txt")) {
      setResumeParseError("TXT files muna ang supported. You can paste your resume text instead.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setResumeParseError("");
      setForm((current) => ({
        ...current,
        resumeFileName: file.name,
        resumeText: String(reader.result || "").slice(0, RESUME_LIMIT),
      }));
    };
    reader.onerror = () => {
      setResumeParseError("Could not read the file. You can paste your resume text instead.");
    };
    reader.readAsText(file);
  }

  function interviewPayload() {
    return {
      ...form,
      resumeText: form.resumeText.slice(0, RESUME_LIMIT).trim(),
    };
  }

  async function submit(event) {
    event.preventDefault();
    setChecking(true);
    setSuggestion(null);

    const prompt = `The user studied or is skilled in '${form.field}' and is applying for '${form.jobType}'.
Evaluate if this role is:
(1) A good match or understandable entry-level choice - return { status: 'ok' }
(2) Significantly below their field or a mismatch that might underemploy them -
    return { status: 'mismatch', message: str }

The message should be warm, non-judgmental, and in Taglish.
Acknowledge that any job is valid, but gently surface better-aligned options.
Use the user's name: ${form.name}.
Example: 'Hoy ${form.name}! Valid naman ang Mcdo Cashier, but with your CS background,
pwede ka ring mag-apply sa tech support, junior dev, or IT roles -
mas magiging fulfilling at mas mataas ang starting pay!
Ituloy pa rin ba natin ang Mcdo interview, o gusto mong subukan ang ibang role?'
Output ONLY valid JSON: { status: string, message: string }`;

    try {
      const response = await fetch(`${apiBase}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
          system_prompt:
            "You are a supportive Filipino ate/kuya career coach. Return only valid JSON and never add markdown.",
          field: form.field,
          job_type: form.jobType,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Could not check role fit.");
      }

      const result = parseGuardrailJson(data.response);
      if (result.status === "mismatch" && result.message) {
        setSuggestion(result);
      } else {
        onStart(interviewPayload());
      }
    } catch {
      onStart(interviewPayload());
    } finally {
      setChecking(false);
    }
  }

  function continueAnyway() {
    setSuggestion(null);
    onStart(interviewPayload());
  }

  function tryAnotherRole() {
    setSuggestion(null);
    setForm((current) => ({ ...current, jobType: "" }));
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="text-3xl font-black leading-none text-[#0A3D2A]">Interview Practice</h2>
        <p className="mt-2 border-l-4 border-[#34B27B] pl-3 text-sm font-semibold leading-relaxed text-[#5F6F67]">
          Coach Renz - Your AI interview coach.
        </p>
      </div>
      <label className="block">
        <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">Name mo</span>
        <input
          required
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          className="mt-2 w-full rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:bg-white focus:ring-4 focus:ring-[#34B27B]/15"
          placeholder="Juan Dela Cruz"
        />
      </label>
      <div className="rounded-3xl border border-[#CFE5D8] bg-gradient-to-br from-[#F8FAF8] to-[#EAF6EF] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_14px_30px_rgba(0,92,59,0.06)]">
        <button
          type="button"
          onClick={() => setShowResume((current) => !current)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <span>
            <span className="block text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">
              CV/Resume optional
            </span>
            <span className="mt-1 block text-xs font-semibold leading-relaxed text-[#5F6F67]">
              Tip: If you add your resume, Coach Renz can ask more personalized questions based on your real skills and projects.
            </span>
          </span>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#005C3B] ring-1 ring-[#CFE5D8]">
            {showResume ? "Hide" : "Add"}
          </span>
        </button>

        {showResume && (
          <div className="mt-4 space-y-3">
            <p className="text-sm font-semibold leading-relaxed text-[#5F6F67]">
              Add your resume so Coach Renz can ask questions based on what you already know and what you may still need to improve.
            </p>
            <textarea
              value={form.resumeText}
              onChange={(event) => updateResumeText(event.target.value)}
              rows={6}
              className="w-full resize-none rounded-2xl border border-[#DDE7E1] bg-white px-4 py-3 text-sm font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:ring-4 focus:ring-[#34B27B]/15"
              placeholder="Paste your resume here optional"
            />
            <div>
              <label className="inline-flex cursor-pointer rounded-full border border-[#BFD4C8] bg-white px-4 py-2 text-sm font-extrabold text-[#005C3B] shadow-[0_8px_18px_rgba(0,92,59,0.08)] transition hover:-translate-y-0.5 hover:bg-[#EAF6EF]">
                Upload TXT resume
                <input
                  type="file"
                  accept=".txt,text/plain"
                  onChange={handleResumeFile}
                  className="hidden"
                />
              </label>
              {form.resumeFileName && (
                <p className="mt-2 text-xs font-semibold text-[#0E8A61]">
                  Loaded: {form.resumeFileName}
                </p>
              )}
            </div>
            {resumeParseError && (
              <p className="text-xs font-semibold text-[#7A5B28]">{resumeParseError}</p>
            )}
            <p className="text-xs font-semibold leading-relaxed text-[#5F6F67]">
              Your resume is only used for this interview session and is not stored.
            </p>
            <p className="text-xs font-semibold text-[#5F6F67]/80">
              {form.resumeText.length}/{RESUME_LIMIT} characters
            </p>
          </div>
        )}
      </div>
      <label className="block">
        <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">Field</span>
        <select
          value={form.field}
          onChange={(event) => update("field", event.target.value)}
          className="mt-2 w-full rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:bg-white focus:ring-4 focus:ring-[#34B27B]/15"
        >
          {fields.map((field) => (
            <option key={field}>{field}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">Target role</span>
        <input
          required
          value={form.jobType}
          onChange={(event) => update("jobType", event.target.value)}
          className="mt-2 w-full rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:bg-white focus:ring-4 focus:ring-[#34B27B]/15"
          placeholder="Frontend intern, QA trainee, etc."
        />
      </label>
      {suggestion && (
        <div className="rounded-3xl border border-[#BFD4C8] bg-[#EAF6EF] p-4 shadow-[0_14px_32px_rgba(0,92,59,0.1)]">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#005C3B]">Quick career nudge</p>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-[#163128]">
            {suggestion.message}
          </p>
          <div className="mt-4 grid gap-2">
            <button
              type="button"
              onClick={continueAnyway}
              className="rounded-full bg-[#005C3B] px-4 py-2 text-sm font-extrabold text-white shadow-[0_10px_20px_rgba(0,92,59,0.2)]"
            >
              Ituloy ang {form.jobType}
            </button>
            <button
              type="button"
              onClick={tryAnotherRole}
              className="rounded-full border border-[#BFD4C8] bg-white px-4 py-2 text-sm font-extrabold text-[#005C3B]"
            >
              Subukan ang ibang role
            </button>
          </div>
        </div>
      )}
      <button
        disabled={checking}
        className="w-full rounded-2xl bg-gradient-to-br from-[#003F2A] via-[#005C3B] to-[#0E8A61] px-4 py-3.5 font-extrabold text-white shadow-[0_16px_30px_rgba(0,92,59,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_38px_rgba(0,92,59,0.32)] disabled:cursor-wait disabled:opacity-70"
      >
        {checking ? "Checking role fit..." : "Start interview"}
      </button>
    </form>
  );
}
