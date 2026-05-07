import React from "react";

function textForCopy(value) {
  if (Array.isArray(value)) return value.join("\n");
  return value || "";
}

function CopyButton({ text }) {
  async function copy() {
    await navigator.clipboard.writeText(textForCopy(text));
  }

  return (
    <button onClick={copy} className="rounded-full bg-[#EAF6EF] px-4 py-2 text-sm font-extrabold text-[#005C3B] shadow-[0_8px_18px_rgba(0,92,59,0.08)] ring-1 ring-[#BFD4C8] transition hover:-translate-y-0.5 hover:bg-[#DDF1E5]">
      Copy
    </button>
  );
}

function Section({ title, value, featured = false }) {
  const isList = Array.isArray(value);
  const hasContent = isList ? value.length > 0 : Boolean(value);
  if (!hasContent) return null;

  return (
    <section className={`rounded-[30px] p-5 shadow-[0_24px_60px_rgba(22,49,40,0.1)] ${
      featured
        ? "bg-gradient-to-br from-[#003F2A] via-[#005C3B] to-[#0E8A61] text-white"
        : "border border-[#DDE7E1] bg-white text-[#163128]"
    }`}>
      <div className="flex items-start justify-between gap-4">
        <h2 className={`text-2xl font-black ${featured ? "text-white" : "text-[#0A3D2A]"}`}>
          {title}
        </h2>
        <CopyButton text={value} />
      </div>
      {isList ? (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {value.map((item) => (
            <li
              className={`rounded-2xl px-4 py-2 font-semibold ${
                featured
                  ? "bg-white/12 text-white ring-1 ring-white/20"
                  : "border border-[#CFE5D8] bg-[#EAF6EF] text-[#005C3B]"
              }`}
              key={item}
            >
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className={`mt-3 text-lg font-semibold leading-relaxed ${featured ? "text-white/90" : "text-[#5F6F67]"}`}>
          {value}
        </p>
      )}
    </section>
  );
}

export default function PortfolioOutput({ output }) {
  return (
    <div className="space-y-5">
      {output.usedImages && (
        <p className="rounded-full border border-[#CFE5D8] bg-[#EAF6EF] px-4 py-2 text-sm font-extrabold text-[#005C3B]">
          Output improved using uploaded screenshots.
        </p>
      )}
      <Section title="Improved project title" value={output.improved_project_title || output.title_suggestion} featured />
      <Section title="Polished project description" value={output.project_summary || output.linkedin_description} />
      <Section title="Full Project Value" value={output.full_project_value} />
      <Section title="Key Features" value={output.key_features || []} />
      <Section title="Skills demonstrated" value={output.skills_demonstrated || output.skills || []} />
      <Section title="Technical Highlights" value={output.technical_highlights || []} />
      <Section title="Recruiter-ready project story" value={output.presentation_pitch} />
      <Section title="Suggested improvements" value={output.improvement_suggestions || []} />
    </div>
  );
}
