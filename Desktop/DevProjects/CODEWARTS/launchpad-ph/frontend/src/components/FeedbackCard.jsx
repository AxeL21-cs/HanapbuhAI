import React from "react";
import { useEffect } from "react";
import useTextToSpeech from "../hooks/useTextToSpeech.js";

export default function FeedbackCard({ summary, onRestart }) {
  const voice = useTextToSpeech();
  const summaryText = JSON.stringify(summary);

  useEffect(() => {
    return () => voice.stop();
  }, [voice.stop]);

  return (
    <div className="mx-auto max-w-2xl rounded-[26px] border border-[#DDE7E1] bg-white p-6 shadow-[0_18px_55px_rgba(22,49,40,0.09)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-[#0E8A61]">
          Interview summary
        </p>
        {voice.isSupported && (
          <button
            type="button"
            onClick={() =>
              voice.speak({
                text: summaryText,
                messageId: "feedback-summary",
                tone: "summary",
              })
            }
            className={`rounded-full px-4 py-2 text-xs font-extrabold shadow-[0_8px_16px_rgba(0,92,59,0.12)] ${
              voice.speakingMessageId === "feedback-summary"
                ? "bg-[#005C3B] text-white"
                : "bg-[#EAF6EF] text-[#005C3B] ring-1 ring-[#BFD4C8]"
            }`}
          >
            {voice.speakingMessageId === "feedback-summary" ? "Stop voice" : "Play summary"}
          </button>
        )}
      </div>
      <h2 className="mt-2 text-6xl font-black">{summary.score}/100</h2>
      <p className="mt-3 border-l-4 border-[#34B27B] pl-4 text-lg font-semibold leading-relaxed text-[#5F6F67]">{summary.encouragement}</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <section>
          <h3 className="rounded-2xl bg-[#EAF6EF] px-4 py-2 font-extrabold text-[#005C3B]">Strengths</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            {(summary.strengths || []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="rounded-2xl bg-[#F8FAF8] px-4 py-2 font-extrabold text-[#163128] ring-1 ring-[#DDE7E1]">Improvements</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            {(summary.improvements || []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
      {summary.resume_alignment_score !== null && summary.resume_alignment_score !== undefined && (
        <section className="mt-6 rounded-3xl border border-[#CFE5D8] bg-[#EAF6EF] p-4">
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#005C3B]">
            Resume/CV Alignment
          </p>
          <h3 className="mt-2 text-4xl font-black">
            {summary.resume_alignment_score}/10
          </h3>
          {summary.resume_alignment_explanation && (
            <p className="mt-3 text-sm font-semibold leading-relaxed text-[#5F6F67]">
              {summary.resume_alignment_explanation}
            </p>
          )}
          {Boolean(summary.suggested_resume_improvements?.length) && (
            <div className="mt-4">
              <h4 className="rounded-2xl bg-[#005C3B] px-4 py-2 text-sm font-extrabold text-white">
                Suggested resume improvements
              </h4>
              <ul className="mt-2 list-disc space-y-2 pl-5">
                {summary.suggested_resume_improvements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
      {Boolean(summary.resume_based_observations?.length) && (
        <section className="mt-6">
          <h3 className="rounded-2xl bg-[#005C3B] px-4 py-2 font-extrabold text-white">
            Resume-based observations
          </h3>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            {summary.resume_based_observations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      {Boolean(summary.suggested_next_steps?.length) && (
        <section className="mt-6">
          <h3 className="rounded-2xl bg-[#EAF6EF] px-4 py-2 font-extrabold text-[#005C3B]">
            Suggested next steps
          </h3>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            {summary.suggested_next_steps.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      <button onClick={onRestart} className="mt-6 rounded-2xl bg-gradient-to-br from-[#005C3B] to-[#0E8A61] px-5 py-3 font-extrabold text-white shadow-[0_14px_26px_rgba(0,92,59,0.22)]">
        Practice again
      </button>
    </div>
  );
}
