import json
import logging
from typing import Any

import httpx
from django.conf import settings

logger = logging.getLogger(__name__)


def extract_interaction_text(payload: dict[str, Any]) -> str:
    """Extract text from Google Generative Language Interactions API response shapes."""
    if not isinstance(payload, dict):
        return ""
    for key in ("text", "output_text", "response"):
        val = payload.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()

    outputs = payload.get("outputs")
    if isinstance(outputs, list):
        for item in reversed(outputs):
            if isinstance(item, dict):
                if isinstance(item.get("text"), str) and item["text"].strip():
                    return item["text"].strip()
                parts = item.get("parts")
                if isinstance(parts, list):
                    texts = [p.get("text", "") for p in parts if isinstance(p, dict) and p.get("text")]
                    if texts:
                        return "\n".join(texts).strip()

    output = payload.get("output")
    if isinstance(output, dict):
        if isinstance(output.get("text"), str) and output["text"].strip():
            return output["text"].strip()
        parts = output.get("parts")
        if isinstance(parts, list):
            texts = [p.get("text", "") for p in parts if isinstance(p, dict) and p.get("text")]
            if texts:
                return "\n".join(texts).strip()

    candidates = payload.get("candidates")
    if isinstance(candidates, list) and candidates:
        content = candidates[0].get("content", {}) if isinstance(candidates[0], dict) else {}
        parts = content.get("parts", []) if isinstance(content, dict) else []
        texts = [p.get("text", "") for p in parts if isinstance(p, dict) and p.get("text")]
        if texts:
            return "\n".join(texts).strip()

    return ""


def call_gemini_interaction(prompt: str) -> dict[str, Any]:
    """Call Google Generative Language Interactions API (gemini-4-hydrogen) with graceful fallback."""
    api_key = getattr(settings, "GEMINI_API_KEY", "")
    url = getattr(settings, "GEMINI_INTERACTIONS_URL", "https://generativelanguage.googleapis.com/v1beta/interactions")
    model = getattr(settings, "GEMINI_MODEL", "gemini-4-hydrogen")
    timeout = float(getattr(settings, "GEMINI_TIMEOUT_SECONDS", 20))

    if not api_key:
        return {"ok": False, "text": "", "model": model, "provider": "deterministic-fallback", "error": "GEMINI_API_KEY not configured"}

    try:
        with httpx.Client(timeout=timeout) as client:
            resp = client.post(
                url,
                headers={
                    "Content-Type": "application/json",
                    "x-goog-api-key": api_key,
                },
                json={
                    "model": model,
                    "input": prompt,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            text = extract_interaction_text(data)
            if text:
                return {"ok": True, "text": text, "model": model, "provider": "gemini-interactions", "error": ""}
            return {"ok": False, "text": "", "model": model, "provider": "deterministic-fallback", "error": "Empty interaction text"}
    except Exception as exc:
        logger.warning("Gemini Interactions API unavailable (%s); using deterministic fallback.", exc)
        return {
            "ok": False,
            "text": "",
            "model": model,
            "provider": "deterministic-fallback",
            "error": str(exc),
        }


def generate_report_analysis(
    title: str,
    scope: str,
    review_year: int,
    findings: list[dict[str, Any]],
    coverage: dict[str, Any],
) -> dict[str, Any]:
    """Analyze active findings & coverage via Gemini 4 Hydrogen while preserving citation discipline."""
    active_summary = [
        {
            "title": f.get("title"),
            "observation": f.get("observation"),
            "interpretation": f.get("interpretation"),
            "citations": [c.get("locator") for c in f.get("citations", [])],
        }
        for f in findings
        if f.get("status") != "dismissed"
    ]
    prompt = (
        f"You are the Year-in-Review Analyst for '{title}' (scope={scope}, year={review_year}).\n"
        f"Coverage: {coverage.get('coveredMonths', []).__len__()} of 12 months covered, "
        f"{coverage.get('undatedContextCount', 0)} undated note(s) excluded from monthly totals.\n"
        f"Verified Findings JSON:\n{json.dumps(active_summary, indent=2)}\n\n"
        "Write a concise 2-3 sentence executive synthesis grounded strictly in the cited observations above. "
        "Do not invent metrics or speculate beyond covered months."
    )
    res = call_gemini_interaction(prompt)
    if res["ok"]:
        return {"summary": res["text"], "provider": res["provider"], "model": res["model"], "live": True}

    fallback = (
        f"Executive Synthesis ({review_year} {scope}): "
        + " ".join(f["title"] + "." for f in active_summary[:3])
        + " All claims remain anchored to verified source locators."
    )
    return {"summary": fallback, "provider": res["provider"], "model": res["model"], "live": False, "note": res["error"]}


def generate_shareable_story(
    title: str,
    review_year: int,
    scope: str,
    public_sections: list[dict[str, Any]],
) -> dict[str, Any]:
    """
    R11 STRICT PRIVACY GUARD:
    Only non-private, non-redacted public_sections are ever passed to Gemini.
    Private sources, private findings, and private-derived figures are never included.
    """
    if not public_sections:
        return {
            "headline": "",
            "lead": "",
            "provider": "privacy-guard",
            "model": getattr(settings, "GEMINI_MODEL", "gemini-4-hydrogen"),
            "live": False,
        }

    safe_payload = [{"heading": s.get("heading"), "body": s.get("body")} for s in public_sections]
    prompt = (
        f"Rewrite the following strictly public, privacy-cleared {review_year} {scope} highlights for '{title}' "
        "into a crisp, warm editorial headline (max 8 words) and a 2-sentence shareable summary. "
        "Return ONLY JSON with keys 'headline' and 'lead'.\n"
        f"Public Sections:\n{json.dumps(safe_payload, indent=2)}"
    )
    res = call_gemini_interaction(prompt)
    if res["ok"]:
        raw = res["text"]
        try:
            cleaned = raw.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
            parsed = json.loads(cleaned)
            if isinstance(parsed, dict) and parsed.get("headline") and parsed.get("lead"):
                return {
                    "headline": str(parsed["headline"]).strip(),
                    "lead": str(parsed["lead"]).strip(),
                    "provider": res["provider"],
                    "model": res["model"],
                    "live": True,
                }
        except Exception:
            pass
        return {
            "headline": f"{review_year} Verified Highlights",
            "lead": raw[:320],
            "provider": res["provider"],
            "model": res["model"],
            "live": True,
        }

    return {
        "headline": public_sections[0].get("heading", f"{review_year} Verified Chronicle"),
        "lead": " ".join(s.get("body", "") for s in public_sections[:2]).strip(),
        "provider": res["provider"],
        "model": res["model"],
        "live": False,
    }
