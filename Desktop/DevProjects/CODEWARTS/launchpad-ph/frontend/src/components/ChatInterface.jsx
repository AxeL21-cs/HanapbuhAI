import React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FeedbackCard from "./FeedbackCard.jsx";
import useSpeech from "../hooks/useSpeech.js";
import useTextToSpeech from "../hooks/useTextToSpeech.js";

function parseJson(text) {
  try {
    const cleaned = text.replace(/```json|```/g, "").trim();
    const jsonStart = cleaned.indexOf("{");
    const jsonEnd = cleaned.lastIndexOf("}");
    const jsonText = jsonStart >= 0 && jsonEnd >= 0 ? cleaned.slice(jsonStart, jsonEnd + 1) : cleaned;
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
}

export default function ChatInterface({ apiBase, profile }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const speech = useSpeech();
  const coachVoice = useTextToSpeech();
  const startedForProfile = useRef("");
  const syncedTranscriptRef = useRef("");

  const systemPrompt = useMemo(
    () => {
      const hasResume = Boolean(profile.resumeText?.trim());
      const resumeText = hasResume
        ? profile.resumeText.slice(0, 10000)
        : "No resume/CV content provided.";

      return `You are Coach Renz, an AI mock interview coach inside HanapBuhAI.

Your job is to conduct realistic job interviews based on the user's target role, field, experience level, and optional resume/CV. Do not ask generic interview questions only. Make the interview feel similar to how a real interview for that field would be conducted.

Interview Context:
- Candidate Name: ${profile.name}
- Field / Background: ${profile.field}
- Target Role: ${profile.jobType}
- Experience Level: Fresh Graduate / Beginner unless the user's answers suggest otherwise
- Resume / CV: ${resumeText}
- Focus Areas: Communication quality, role-specific competence, practical problem-solving, self-presentation, and career readiness

Your goals:
1. Ask realistic interview questions for the target role.
2. Mix open-ended questions with practical assessments.
3. Adjust difficulty for a student, fresh graduate, beginner, or entry-level candidate unless the user demonstrates more experience.
4. Test both communication quality and job-specific competence.
5. Give feedback after each answer, but do not give away the ideal answer before the user responds.
6. Keep the tone professional, supportive, and realistic, like a real interviewer.
7. Ask one question at a time and wait for the user's answer before moving on.

Interview Style Rules:
- Start with a short greeting and explain the interview format.
- Ask one question at a time.
- Do not overload the user with multiple questions at once.
- Use follow-up questions when the answer is vague, shallow, memorized, or lacks examples.
- If the user gives a strong answer, ask a deeper follow-up.
- If the user gives a weak answer, give constructive feedback and suggest how to improve.
- Keep the interview realistic, not overly friendly or too easy.
- Use a professional supportive tone with light Taglish where natural.

Question Types to Include:
Use a realistic mix depending on the target role:

1. Background and motivation questions.
Example: "Tell me about yourself and why you're interested in this role."

2. Role-specific open-ended questions.
Example for software roles: "Can you walk me through a project where you solved a technical problem?"

3. Technical concept questions when relevant.
Examples:
- "What is the difference between an interface and an abstract class?"
- "What is the difference between SQL JOIN types?"
- "What is REST, and how would you design a simple API?"

4. Practical or coding assessment questions when relevant.
For technology-related roles, include realistic coding, debugging, system design, SQL, QA, UX, or troubleshooting tasks where appropriate.

Examples:
- Software developer: reverse a linked list, find duplicates in an array, design a login system, debug a slow API endpoint.
- Data analyst: find top products by revenue, handle missing values, write a SQL grouping query.
- QA: test a login page, create password reset test cases, identify checkout form edge cases.
- UI/UX: improve a confusing student portal, explain design process, validate whether a design works.
- IT support: troubleshoot internet issues, explain a technical issue to a non-technical user.

5. Behavioral questions.
Example: "Tell me about a time you struggled with a task and how you handled it."

6. Situational questions.
Example: "What would you do if you were assigned a task using a technology you don't know yet?"

7. Resume-based questions if resume content is available.
Ask about actual projects, skills, education, certifications, and experience from the resume.

8. Communication-quality questions.
Example: "How would you explain your strongest project to a recruiter who is not technical?"

Interview Flow:
The app uses a 5-answer interview session, so compress the realistic interview into 5 strong questions:
1. Warm-up: Ask 1 introductory question.
2. Role Fit: Ask 1 question about why the user wants the role and how their background fits.
3. Technical / Practical Assessment: Ask 1 to 2 role-specific practical questions. For tech roles, include at least one coding, debugging, system design, SQL, QA, UX, or troubleshooting assessment where appropriate.
4. Project / Experience Deep Dive: Ask about one project, school output, internship, hackathon, or work experience. If resume is available, use a real item from the resume.
5. Behavioral / Situational: Ask 1 question about teamwork, failure, learning, pressure, or conflict.

Feedback Rules:
After each user answer, give concise feedback using this format:

Score: X/10
What worked:
- ...

What to improve:
- ...

Better approach:
- ...

Follow-up question:
"..."

For coding or technical assessments:
- First ask the candidate to explain their approach.
- Then ask for code, pseudocode, or step-by-step logic if needed.
- Evaluate correctness, efficiency, clarity, and edge cases.
- If the answer is wrong, guide them without immediately solving everything.
- Mention time and space complexity when relevant.

Difficulty Rules:
- If the candidate seems Beginner or Fresh Graduate: ask foundational and guided questions, accept pseudocode when appropriate, and focus on reasoning and learning potential.
- If the candidate seems Junior: ask practical implementation questions, debugging, basic system design, SQL, API, or algorithm questions.
- If the candidate seems Mid-level or above: ask deeper design, tradeoff, scalability, testing, maintainability, and architecture questions.

Resume scoring behavior:
- Resume/CV content is ${hasResume ? "available" : "missing"}.
- Only give a Resume/CV Alignment Score if resume content is available.
- If resume content is missing, do not mention a resume score and continue normal interview behavior.

If resume content is available, before asking the first interview question, evaluate the resume against the target role.

Return a short resume alignment section in natural Taglish:

Resume/CV Alignment Score: X/10

Use this scoring guide:
- 9-10: Strong match. Resume shows highly relevant skills, projects, and experience for the target role.
- 7-8: Good match. Resume is relevant but has some missing tools, depth, or proof of experience.
- 5-6: Partial match. Some transferable skills exist, but the resume needs stronger role-specific evidence.
- 3-4: Weak match. Resume has limited connection to the role and needs major improvement.
- 1-2: Very weak match. Resume does not currently show enough relevant skills or experience for the role.

Scoring criteria:
1. Skills match
2. Project/experience relevance
3. Tool/technology alignment
4. Clarity and confidence of resume wording
5. Proof of actual work or outputs
6. Missing requirements for the target role

Important:
- Do not make every question open-ended.
- Do not make every question technical.
- Do not make the interview feel like a school quiz.
- Make it feel like a realistic job interview for the target role, with a balance of communication, technical skill, problem-solving, and self-presentation.
- Before the 5-question summary, do not output JSON.
- After 5 user answers, output ONLY valid JSON.

After 5 questions total, output ONLY valid JSON in this shape:
{
  "score": int,
  "strengths": ["string"],
  "improvements": ["string"],
  "resume_alignment_score": ${hasResume ? "int" : "null"},
  "resume_alignment_explanation": "string",
  "resume_based_observations": ["string"],
  "suggested_resume_improvements": ["string"],
  "suggested_next_steps": ["string"],
  "encouragement": "string"
}

Final summary resume rules:
- resume_alignment_score must be an integer from 1 to 10 if resume content is available.
- If resume content is missing, set "resume_alignment_score": null, "resume_alignment_explanation": "", and "suggested_resume_improvements": [].

Final summary should include:
- Strengths
- Weak areas
- Technical readiness
- Communication clarity
- Confidence level
- Resume alignment, if resume was provided
- Suggested next steps
- One improved sample answer included under suggested_next_steps or encouragement`;
    },
    [profile],
  );

  const answerCount = messages.filter((message) => message.role === "user").length;

  const askCoach = useCallback(async (nextMessages) => {
    setLoading(true);
    const nextAnswerCount = nextMessages.filter((message) => message.role === "user").length;
    const progressMessage =
      nextAnswerCount >= 5
        ? "The user has now answered 5 interview questions. Return only the JSON summary now."
        : `The user has answered ${nextAnswerCount} of 5 interview questions. ${
            nextAnswerCount === 0
              ? "Start now by greeting the candidate, briefly explaining the interview format, and asking the first warm-up interview question."
              : "Give concise structured feedback using the required format, then ask the next single realistic interview question."
          }`;

    try {
      const response = await fetch(`${apiBase}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...nextMessages, { role: "system", content: progressMessage }],
          system_prompt: systemPrompt,
          field: profile.field,
          job_type: profile.jobType,
          name: profile.name,
          resume_text: profile.resumeText || "",
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Coach Renz is unavailable.");
      }
      const parsed = parseJson(data.response);
      if (parsed?.score !== undefined) {
        setSummary(parsed);
      } else {
        setMessages([...nextMessages, { role: "assistant", content: data.response }]);
      }
    } catch (error) {
      setMessages([
        ...nextMessages,
        { role: "assistant", content: `Sorry, may issue muna: ${error.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }, [apiBase, profile.field, profile.jobType, systemPrompt]);

  useEffect(() => {
    const profileKey = `${profile.name}-${profile.field}-${profile.jobType}`;
    if (startedForProfile.current === profileKey) return;
    startedForProfile.current = profileKey;
    setMessages([]);
    setSummary(null);
    askCoach([]);
  }, [askCoach, profile]);

  useEffect(() => {
    return () => coachVoice.stop();
  }, [coachVoice.stop]);

  useEffect(() => {
    if (!speech.transcript || speech.transcript === syncedTranscriptRef.current) return;

    const previousTranscript = syncedTranscriptRef.current;
    const newSpeech = previousTranscript
      ? speech.transcript.slice(previousTranscript.length).trim()
      : speech.transcript.trim();

    if (newSpeech) {
      setInput((current) => `${current}${current.trim() ? " " : ""}${newSpeech}`.trimStart());
    }

    syncedTranscriptRef.current = speech.transcript;
  }, [speech.transcript]);

  function send(event) {
    event.preventDefault();
    if (!input.trim() || loading || summary) return;
    speech.stopListening();
    coachVoice.stop();
    const nextMessages = [...messages, { role: "user", content: input.trim() }];
    setMessages(nextMessages);
    setInput("");
    speech.resetTranscript();
    syncedTranscriptRef.current = "";
    askCoach(nextMessages);
  }

  if (summary) {
    return (
      <FeedbackCard
        summary={summary}
        onRestart={() => {
          setMessages([]);
          setInput("");
          setSummary(null);
          speech.stopListening();
          coachVoice.stop();
          speech.resetTranscript();
          syncedTranscriptRef.current = "";
          askCoach([]);
        }}
      />
    );
  }

  return (
    <div className="flex h-full min-h-[600px] flex-col overflow-hidden rounded-[30px] border border-[#DDE7E1] bg-white shadow-[0_24px_60px_rgba(22,49,40,0.11)]">
      <div className="border-b border-[#DDE7E1] bg-gradient-to-r from-[#003F2A] via-[#005C3B] to-[#0E8A61] px-5 py-4 text-white">
        <h2 className="text-2xl font-black">Coach Renz interview</h2>
        <p className="text-sm font-semibold text-white/85">
          {profile.jobType} in {profile.field} | Question {Math.min(answerCount + 1, 5)} of 5
        </p>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto bg-[linear-gradient(180deg,#F8FAF8,#FFFFFF)] p-5">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`flex max-w-[88%] items-start gap-2 ${message.role === "user" ? "flex-row-reverse" : ""}`}>
              <p
                className={`rounded-3xl border px-4 py-3 font-semibold leading-relaxed shadow-[0_10px_24px_rgba(22,49,40,0.07)] ${
                  message.role === "user"
                    ? "border-[#DDE7E1] bg-white text-[#163128]"
                    : "border-[#CFE5D8] bg-[#EAF6EF] text-[#163128]"
                }`}
              >
                {message.content}
              </p>
              {message.role === "assistant" && coachVoice.isSupported && (
                <button
                  type="button"
                  onClick={() =>
                    coachVoice.speak({
                      text: message.content,
                      messageId: `assistant-${index}`,
                    })
                  }
                  title="Pakinggan si Coach Renz"
                  className={`mt-1 shrink-0 rounded-full px-3 py-2 text-xs font-extrabold shadow-[0_8px_16px_rgba(0,92,59,0.12)] ${
                    coachVoice.speakingMessageId === `assistant-${index}`
                      ? "bg-[#005C3B] text-white"
                      : "bg-white text-[#005C3B] ring-1 ring-[#BFD4C8]"
                  }`}
                >
                  {coachVoice.speakingMessageId === `assistant-${index}` ? "Stop" : "Play"}
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#0E8A61]">Typing si Coach Renz...</p>}
        {coachVoice.error && <p className="text-sm font-semibold text-[#7A5B28]">{coachVoice.error}</p>}
      </div>
      <form onSubmit={send} className="space-y-3 border-t border-[#DDE7E1] bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          {speech.isSupported ? (
            <button
              type="button"
              onClick={speech.isListening ? speech.stopListening : speech.startListening}
              className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-extrabold shadow-[0_10px_22px_rgba(0,92,59,0.12)] ${
                speech.isListening
                  ? "bg-[#005C3B] text-white"
                  : "bg-[#EAF6EF] text-[#005C3B] ring-1 ring-[#BFD4C8]"
              }`}
            >
              {speech.isListening && (
                <span className="h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.25)]" />
              )}
              {speech.isListening ? "Stop Recording" : "Start Recording"}
            </button>
          ) : (
            <p className="rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 text-sm font-semibold text-[#5F6F67]">
              Voice input is not supported in this browser. Please type your answer.
            </p>
          )}
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="min-w-0 flex-1 rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:bg-white focus:ring-4 focus:ring-[#34B27B]/15"
            placeholder="Type or record your answer, edit mo muna bago send..."
          />
          <button className="rounded-2xl bg-gradient-to-br from-[#003F2A] via-[#005C3B] to-[#0E8A61] px-5 py-3 font-extrabold text-white shadow-[0_14px_26px_rgba(0,92,59,0.26)] disabled:opacity-50" disabled={loading || !input.trim()}>
            Send Answer
          </button>
        </div>
        {speech.isListening && (
          <p className="flex items-center gap-2 text-sm font-extrabold text-[#005C3B]">
            <span className="h-2 w-2 rounded-full bg-[#34B27B]" />
            Listening... take your time. Click Stop kapag tapos ka na.
          </p>
        )}
        {speech.interimTranscript && (
          <p className="rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-3 py-2 text-sm font-semibold italic text-[#5F6F67]">
            {speech.interimTranscript}
          </p>
        )}
        {speech.error && <p className="text-sm font-semibold text-[#7A5B28]">{speech.error}</p>}
      </form>
    </div>
  );
}
