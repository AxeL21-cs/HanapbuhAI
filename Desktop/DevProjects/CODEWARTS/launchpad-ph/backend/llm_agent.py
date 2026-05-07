import json
import os
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from openai import OpenAI, OpenAIError
from pydantic import BaseModel, Field


load_dotenv(Path(__file__).resolve().parent / ".env")

router = APIRouter()


class ChatRequest(BaseModel):
    messages: list[dict[str, Any]] = Field(default_factory=list)
    system_prompt: str
    field: str = ""
    job_type: str = ""
    name: str = ""
    resume_text: str | None = None


class PortfolioImage(BaseModel):
    mime_type: str
    base64: str


class PortfolioRequest(BaseModel):
    project_name: str = ""
    name: str = ""
    description: str
    tech_stack: str
    deployed_url: str | None = None
    images: list[PortfolioImage] = Field(default_factory=list)
    image_captions: list[str] = Field(default_factory=list)


def _client() -> OpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="OPENAI_API_KEY is missing. Add it to backend/.env.",
        )
    return OpenAI(api_key=api_key)


def _text_from_response(response: Any) -> str:
    message = response.choices[0].message
    content = message.content
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "".join(part.get("text", "") for part in content if isinstance(part, dict))
    return str(content or "")


def _strip_data_url_prefix(value: str) -> str:
    if "," in value and value.strip().lower().startswith("data:"):
        return value.split(",", 1)[1]
    return value


@router.post("/api/chat")
def chat(request: ChatRequest) -> dict[str, str]:
    messages = [{"role": "system", "content": request.system_prompt}]
    messages.extend(request.messages)

    try:
        response = _client().chat.completions.create(
            model="gpt-4o",
            messages=messages,
            max_tokens=1024,
        )
    except OpenAIError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return {"response": _text_from_response(response)}


@router.post("/api/portfolio")
def portfolio(request: PortfolioRequest) -> dict[str, str]:
    project_name = request.project_name or request.name
    system_prompt = """
You are ProjectProof, an expert career project writer helping Filipino students, fresh graduates, and entry-level job seekers present their work clearly and confidently.

Your job is to help the user express the full value of their project.

You may receive:
- project name
- project description
- tech stack
- deployed URL
- screenshots of the project

If screenshots are provided:
1. Analyze what the screenshots show.
2. Identify visible features, screens, workflows, UI elements, dashboards, forms, data displays, user roles, or user actions.
3. Use the screenshots to improve the project explanation.
4. Do not invent features that are not visible or not mentioned.
5. If something is uncertain, describe it cautiously.

Generate output that helps the user present the project professionally.

Avoid making the output sound like it is only for LinkedIn.
The purpose is broader: portfolio, resume, interviews, project defense, internship applications, and professional presentation.

Output ONLY valid JSON in this format:

{
  "improved_project_title": "string",
  "project_summary": "string",
  "full_project_value": "string",
  "key_features": ["string"],
  "skills_demonstrated": ["string"],
  "technical_highlights": ["string"],
  "presentation_pitch": "string",
  "improvement_suggestions": ["string"]
}

Tone:
- confident but not exaggerated
- clear
- student-friendly
- professional
- practical
- supportive

Do not overhype.
Do not claim the project has users, revenue, production deployment, or real-world adoption unless the user says so.
Do not say "LinkedIn-ready" as the main value proposition.
""".strip()

    user_content: list[dict[str, Any]] = [
        {
            "type": "text",
            "text": json.dumps(
                {
                    "project_name": project_name,
                    "description": request.description,
                    "tech_stack": request.tech_stack,
                    "deployed_url": request.deployed_url or "",
                    "image_count": len(request.images),
                    "legacy_image_captions": request.image_captions,
                }
            ),
        }
    ]

    for image in request.images[:3]:
        base64_data = _strip_data_url_prefix(image.base64)
        if not base64_data:
            continue
        user_content.append(
            {
                "type": "image_url",
                "image_url": {
                    "url": f"data:{image.mime_type};base64,{base64_data}",
                },
            }
        )

    try:
        response = _client().chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            max_tokens=1024,
        )
    except OpenAIError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return {"response": _text_from_response(response)}
