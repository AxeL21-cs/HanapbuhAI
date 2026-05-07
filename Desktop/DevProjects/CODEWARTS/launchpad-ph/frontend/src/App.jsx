import React from "react";
import { useEffect, useRef, useState } from "react";
import ChatInterface from "./components/ChatInterface.jsx";
import OnboardingForm from "./components/OnboardingForm.jsx";
import ProjectForm from "./components/ProjectForm.jsx";
import PortfolioOutput from "./components/PortfolioOutput.jsx";

const API_BASE = "http://localhost:8000";

const capabilityChips = [
  "Communication",
  "Interview Confidence",
  "Resume Improvement",
  "Project Presentation",
  "Portfolio Building",
  "Self-Introduction",
  "Technical Explanation",
  "Career Readiness",
];

const featureContent = {
  interview: {
    label: "Interview Practice",
    headline: "Practice interviews with Coach Renz",
    subheading:
      "Train with Coach Renz using realistic interview questions, role-specific coaching, and guided feedback.",
    steps: [
      {
        step: "01",
        title: "Define your target",
        copy: "Enter your field, target role, and optional resume so Coach Renz can tailor your interview practice.",
      },
      {
        step: "02",
        title: "Practice realistic questions",
        copy: "Answer role-specific interview questions using text or voice, including technical, behavioral, and project-based prompts.",
      },
      {
        step: "03",
        title: "Improve with feedback",
        copy: "Review your strengths, weak spots, resume alignment, and next steps after every practice session.",
      },
    ],
    cards: [
      {
        title: "Interview readiness",
        copy: "Practice self-introductions, role-fit questions, technical explanations, and behavioral answers in one guided flow.",
      },
      {
        title: "Coaching signals",
        copy: "See how your answers and resume line up with the role, then get clearer next steps.",
      },
    ],
  },
  projectproof: {
    label: "ProjectProof",
    headline: "Build your ProjectProof",
    subheading: "Your project proves your skills.",
    description:
      "Turn school projects, hackathon apps, prototypes, and websites into clear proof of your abilities, impact, and potential.",
    steps: [
      {
        step: "01",
        title: "Add your project",
        copy: "Enter your project name, description, tech stack, screenshots, and optional live link.",
      },
      {
        step: "02",
        title: "Highlight your proof",
        copy: "Show the problem you solved, your contribution, the tools you used, and the skills demonstrated.",
      },
      {
        step: "03",
        title: "Generate your story",
        copy: "Create a stronger project title, polished description, skill highlights, and recruiter-ready wording.",
      },
    ],
    cards: [
      {
        title: "Improved project title",
        copy: "Shape a clearer, stronger name for the project you built.",
      },
      {
        title: "Polished project description",
        copy: "Explain what problem your project solves and why it matters.",
      },
      {
        title: "Skills demonstrated",
        copy: "Show the skills demonstrated by the project and your contribution.",
      },
      {
        title: "Recruiter-ready project story",
        copy: "Turn simple project descriptions into recruiter-ready stories.",
      },
    ],
  },
};

export default function App() {
  const [feature, setFeature] = useState("interview");
  const [profile, setProfile] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [toast, setToast] = useState(null);
  const toolSectionRef = useRef(null);
  const activeContent = featureContent[feature];

  useEffect(() => {
    if (!toast) return undefined;
    const scrollTimer = window.setTimeout(() => {
      toolSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 650);
    const hideTimer = window.setTimeout(() => setToast(null), 2400);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(hideTimer);
    };
  }, [toast]);

  function switchFeature(nextFeature) {
    setFeature(nextFeature);
    setToast(
      nextFeature === "interview"
        ? "Interview Practice is ready. Scroll down to train with Coach Renz."
        : "ProjectProof is ready. Scroll down to turn your project into proof of your skills.",
    );
  }

  function goToTool() {
    toolSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setToast(null);
  }

  return (
    <main className="min-h-screen overflow-hidden text-[#163128]">
      <section className="mx-auto flex min-h-screen w-full max-w-[1540px] flex-col px-3 py-4 sm:px-5 lg:px-7 lg:py-6">
        <header className="relative overflow-hidden rounded-[34px] border border-white/70 bg-white/90 shadow-[0_30px_90px_rgba(0,92,59,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur">
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#34B27B]/12 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#005C3B]/10 blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#005C3B] via-[#34B27B] to-[#0E8A61]" />
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.05fr)_minmax(460px,0.95fr)]">
            <div className="relative flex min-w-0 flex-col justify-between p-5 sm:p-7 lg:p-9 xl:p-10">
              <div>
                <img
                  src="/hanapbuhai-logo.png"
                  alt="HanapBuhAI"
                  className="h-40 w-auto max-w-full object-contain sm:h-52 lg:h-64 xl:h-72"
                />
                <p className="mt-6 max-w-3xl text-base font-semibold leading-relaxed text-[#426056] sm:text-lg lg:text-xl">
                  HanapBuhAI helps you discover opportunities, prepare with confidence, and present yourself better.
                </p>
              </div>

              <div className="mt-8 rounded-[28px] border border-white/75 bg-gradient-to-br from-white via-[#F8FAF8] to-[#EAF6EF] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_44px_rgba(22,49,40,0.08)]">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0E8A61]">
                  Focus areas
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {capabilityChips.map((chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/95 px-4 py-2 text-sm font-extrabold text-[#005C3B] shadow-[0_10px_22px_rgba(0,92,59,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] transition hover:-translate-y-0.5 hover:border-[#BFD4C8] hover:shadow-[0_14px_28px_rgba(0,92,59,0.13)]"
                    >
                      <span className="h-2 w-2 rounded-full bg-gradient-to-br from-[#34B27B] to-[#005C3B] shadow-[0_0_10px_rgba(52,178,123,0.45)]" />
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative border-t border-[#DDE7E1] bg-[linear-gradient(145deg,rgba(248,250,248,0.95)_0%,rgba(234,246,239,0.96)_100%)] p-5 sm:p-7 lg:border-l lg:border-t-0 lg:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E8A61]">
                    {activeContent.label}
                  </p>
                  <p className="mt-2 max-w-md text-2xl font-black leading-tight text-[#0A3D2A]">
                    {activeContent.headline}
                  </p>
                  {activeContent.subheading && (
                    <p className="mt-2 max-w-lg text-sm font-semibold leading-relaxed text-[#5F6F67]">
                      {activeContent.subheading}
                    </p>
                  )}
                  {activeContent.description && (
                    <p className="mt-2 max-w-lg text-sm font-semibold leading-relaxed text-[#426056]">
                      {activeContent.description}
                    </p>
                  )}
                </div>
                <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#005C3B]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0E8A61]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#34B27B]" />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2 rounded-[24px] border border-white/80 bg-white/80 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_18px_42px_rgba(0,92,59,0.1)] backdrop-blur">
                <button
                  className={`rounded-[1.15rem] px-4 py-4 text-sm font-extrabold transition active:scale-[0.98] ${
                    feature === "interview"
                      ? "bg-gradient-to-br from-[#003F2A] via-[#005C3B] to-[#0E8A61] text-white shadow-[0_18px_34px_rgba(0,92,59,0.32),inset_0_1px_0_rgba(255,255,255,0.22)]"
                      : "bg-transparent text-[#5F6F67] hover:bg-[#EAF6EF] hover:text-[#005C3B]"
                  }`}
                  onClick={() => switchFeature("interview")}
                >
                  Interview Practice
                </button>
                <button
                  className={`rounded-[1.15rem] px-4 py-4 text-sm font-extrabold transition active:scale-[0.98] ${
                    feature === "projectproof"
                      ? "bg-gradient-to-br from-[#003F2A] via-[#005C3B] to-[#0E8A61] text-white shadow-[0_18px_34px_rgba(0,92,59,0.32),inset_0_1px_0_rgba(255,255,255,0.22)]"
                      : "bg-transparent text-[#5F6F67] hover:bg-[#EAF6EF] hover:text-[#005C3B]"
                  }`}
                  onClick={() => switchFeature("projectproof")}
                >
                  ProjectProof
                </button>
              </div>

              <div className="mt-6 grid gap-3">
                {activeContent.steps.map((item) => (
                  <article
                    key={item.step}
                    className="rounded-[24px] border border-white/80 bg-white/90 p-4 shadow-[0_16px_34px_rgba(22,49,40,0.08),inset_0_1px_0_rgba(255,255,255,0.96)] transition hover:-translate-y-0.5 hover:border-[#BFD4C8] hover:shadow-[0_20px_42px_rgba(0,92,59,0.12)]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#005C3B] to-[#0E8A61] text-sm font-black text-white shadow-[0_12px_22px_rgba(0,92,59,0.22)]">
                        {item.step}
                      </span>
                      <div>
                        <h2 className="text-base font-black text-[#0A3D2A]">{item.title}</h2>
                        <p className="mt-1 text-sm font-semibold leading-relaxed text-[#5F6F67]">
                          {item.copy}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {activeContent.cards.map((card) => (
                  <article
                    key={card.title}
                    className="rounded-[24px] border border-white/85 bg-[linear-gradient(145deg,#EAF6EF,#FFFFFF)] p-4 shadow-[0_16px_34px_rgba(0,92,59,0.1),inset_0_1px_0_rgba(255,255,255,0.92)] transition hover:-translate-y-0.5"
                  >
                    <h2 className="text-base font-black text-[#005C3B]">{card.title}</h2>
                    <p className="mt-2 text-sm font-semibold leading-relaxed text-[#426056]">
                      {card.copy}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-30 max-w-sm rounded-3xl border border-white/80 bg-[#EAF6EF] p-4 text-[#005C3B] shadow-[0_18px_48px_rgba(0,92,59,0.18)]">
            <p className="text-sm font-extrabold leading-relaxed">{toast}</p>
            <button
              type="button"
              onClick={goToTool}
              className="mt-3 rounded-full bg-[#005C3B] px-4 py-2 text-xs font-extrabold text-white shadow-[0_10px_20px_rgba(0,92,59,0.18)] transition hover:-translate-y-0.5"
            >
              Go to tool ↓
            </button>
          </div>
        )}

        <div ref={toolSectionRef} className="grid flex-1 scroll-mt-6 gap-6 py-6 lg:grid-cols-[420px_1fr]">
          <aside className="rounded-[30px] border border-white/80 bg-white/90 p-6 shadow-[0_26px_68px_rgba(22,49,40,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur">
            <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E8A61]">
              Active tool setup
            </p>
            {feature === "interview" ? (
              <OnboardingForm apiBase={API_BASE} onStart={setProfile} />
            ) : (
              <ProjectForm apiBase={API_BASE} onGenerated={setPortfolio} />
            )}
          </aside>
          <section className="min-h-[600px]">
            {feature === "interview" && profile ? (
              <ChatInterface apiBase={API_BASE} profile={profile} />
            ) : feature === "interview" ? (
              <div className="flex h-full items-center justify-center rounded-[30px] border border-white/80 bg-[linear-gradient(145deg,#FFFFFF,#F8FAF8_58%,#EAF6EF)] p-8 text-center shadow-[0_26px_68px_rgba(0,92,59,0.12),inset_0_1px_0_rgba(255,255,255,0.95)]">
                <div className="max-w-xl">
                  <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#0E8A61]">Ready when you are</p>
                  <p className="mt-3 text-2xl font-black text-[#163128]">
                    Fill up mo muna yung details, then Coach Renz starts your interview practice.
                  </p>
                  <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
                    {["Resume-aware questions", "Voice practice", "5-question feedback"].map((item) => (
                      <span key={item} className="rounded-2xl border border-white/80 bg-[#EAF6EF] px-3 py-3 text-sm font-extrabold text-[#005C3B] shadow-[0_10px_22px_rgba(0,92,59,0.08)]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : portfolio ? (
              <PortfolioOutput output={portfolio} />
            ) : (
              <div className="flex h-full items-center justify-center rounded-[30px] border border-white/80 bg-[linear-gradient(145deg,#FFFFFF,#F8FAF8_58%,#EAF6EF)] p-8 text-center shadow-[0_26px_68px_rgba(0,92,59,0.12),inset_0_1px_0_rgba(255,255,255,0.95)]">
                <div className="max-w-xl">
                  <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#0E8A61]">ProjectProof</p>
                  <p className="mt-3 text-2xl font-black text-[#163128]">
                    Describe your project, then ProjectProof turns it into proof of your skills.
                  </p>
                  <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
                    {["Problem solved", "Skills demonstrated", "Recruiter-ready story"].map((item) => (
                      <span key={item} className="rounded-2xl border border-white/80 bg-[#EAF6EF] px-3 py-3 text-sm font-extrabold text-[#005C3B] shadow-[0_10px_22px_rgba(0,92,59,0.08)]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
