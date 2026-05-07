import React from "react";
import { useState } from "react";
import imageToBase64 from "../utils/imageToBase64.js";

const MAX_IMAGES = 3;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

function parseJson(text) {
  try {
    const cleaned = text.replace(/```json|```/g, "").trim();
    const jsonStart = cleaned.indexOf("{");
    const jsonEnd = cleaned.lastIndexOf("}");
    const jsonText = jsonStart >= 0 && jsonEnd >= 0 ? cleaned.slice(jsonStart, jsonEnd + 1) : cleaned;
    return JSON.parse(jsonText);
  } catch {
    return {
      improved_project_title: "",
      project_summary: text,
      full_project_value: "",
      key_features: [],
      skills_demonstrated: [],
      technical_highlights: [],
      presentation_pitch: "",
      improvement_suggestions: [],
    };
  }
}

export default function ProjectForm({ apiBase, onGenerated }) {
  const [form, setForm] = useState({ name: "", description: "", techStack: "", deployedUrl: "" });
  const [uploadedImages, setUploadedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageUploadError, setImageUploadError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function addImages(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    setImageUploadError("");

    if (uploadedImages.length + files.length > MAX_IMAGES) {
      setImageUploadError("You can upload up to 3 screenshots only.");
      return;
    }

    for (const file of files) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        setImageUploadError("Please upload PNG, JPG, JPEG, or WEBP images only.");
        return;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        setImageUploadError("Each image must be below 5MB.");
        return;
      }
    }

    const nextPreviews = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setUploadedImages((current) => [...current, ...files]);
    setImagePreviews((current) => [...current, ...nextPreviews]);
  }

  function removeImage(indexToRemove) {
    setImageUploadError("");
    setUploadedImages((current) => current.filter((_, index) => index !== indexToRemove));
    setImagePreviews((current) => {
      const preview = current[indexToRemove];
      if (preview?.url) {
        URL.revokeObjectURL(preview.url);
      }
      return current.filter((_, index) => index !== indexToRemove);
    });
  }

  async function submit(event) {
    event.preventDefault();
    setIsGenerating(true);
    setError("");
    try {
      let images = [];
      try {
        images = await Promise.all(uploadedImages.map((file) => imageToBase64(file)));
      } catch {
        setError("Could not process one of the images. Try another screenshot or continue without images.");
        return;
      }

      const response = await fetch(`${apiBase}/api/portfolio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_name: form.name,
          description: form.description,
          tech_stack: form.techStack,
          deployed_url: form.deployedUrl,
          images,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "ProjectProof is unavailable.");
      }
      onGenerated({
        ...parseJson(data.response),
        usedImages: images.length > 0,
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="text-3xl font-black leading-none text-[#0A3D2A]">ProjectProof</h2>
        <p className="mt-2 border-l-4 border-[#34B27B] pl-3 text-sm font-semibold leading-relaxed text-[#5F6F67]">
          Turn your projects into clear proof of your skills, impact, and potential.
        </p>
      </div>
      <label className="block">
        <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">Project name</span>
        <input
          required
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          className="mt-2 w-full rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:bg-white focus:ring-4 focus:ring-[#34B27B]/15"
          placeholder="Attendance Tracker"
        />
      </label>
      <label className="block">
        <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">What it does</span>
        <textarea
          required
          rows={5}
          value={form.description}
          onChange={(event) => update("description", event.target.value)}
          className="mt-2 w-full resize-none rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:bg-white focus:ring-4 focus:ring-[#34B27B]/15"
          placeholder="Explain the problem, users, and main features."
        />
      </label>
      <label className="block">
        <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">Tech stack</span>
        <input
          required
          value={form.techStack}
          onChange={(event) => update("techStack", event.target.value)}
          className="mt-2 w-full rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:bg-white focus:ring-4 focus:ring-[#34B27B]/15"
          placeholder="React, Tailwind, FastAPI"
        />
      </label>
      <label className="block">
        <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">Deployed link optional</span>
        <input
          value={form.deployedUrl}
          onChange={(event) => update("deployedUrl", event.target.value)}
          className="mt-2 w-full rounded-2xl border border-[#DDE7E1] bg-[#F8FAF8] px-4 py-3 font-semibold text-[#163128] outline-none transition focus:border-[#0E8A61] focus:bg-white focus:ring-4 focus:ring-[#34B27B]/15"
          placeholder="https://your-project-demo.com"
        />
      </label>
      <div className="rounded-3xl border border-[#CFE5D8] bg-gradient-to-br from-[#F8FAF8] to-[#EAF6EF] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_14px_30px_rgba(0,92,59,0.06)]">
        <div>
          <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#163128]">
            Project screenshots optional
          </span>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-[#5F6F67]">
            Upload screenshots so ProjectProof can better understand your project and highlight what you built.
          </p>
        </div>
        <label className="mt-4 inline-flex cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#005C3B] shadow-[0_8px_18px_rgba(0,92,59,0.08)] ring-1 ring-[#BFD4C8] transition hover:-translate-y-0.5 hover:bg-[#DDF1E5]">
          Add screenshots
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            multiple
            onChange={addImages}
            className="hidden"
          />
        </label>
        {imagePreviews.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {imagePreviews.map((preview, index) => (
              <div key={preview.url} className="rounded-2xl border border-[#DDE7E1] bg-white p-2 shadow-[0_10px_22px_rgba(22,49,40,0.06)]">
                <img
                  src={preview.url}
                  alt={preview.name}
                  className="h-20 w-full rounded-xl object-cover"
                />
                <p className="mt-2 truncate text-xs font-semibold text-[#5F6F67]">{preview.name}</p>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="mt-2 text-xs font-extrabold text-[#005C3B]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs font-semibold text-[#5F6F67]">
          {uploadedImages.length}/3 screenshots selected
        </p>
        {imageUploadError && (
          <p className="mt-2 text-sm font-semibold text-[#7A5B28]">{imageUploadError}</p>
        )}
      </div>
      <button className="w-full rounded-2xl bg-gradient-to-br from-[#003F2A] via-[#005C3B] to-[#0E8A61] px-4 py-3.5 font-extrabold text-white shadow-[0_16px_30px_rgba(0,92,59,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_38px_rgba(0,92,59,0.32)] disabled:opacity-60" disabled={isGenerating}>
        {isGenerating ? "Generating..." : "Generate ProjectProof"}
      </button>
      {error && <p className="text-sm font-semibold text-[#7A5B28]">{error}</p>}
    </form>
  );
}
