import os

import requests


class ModerationError(Exception):
    """Raised when Sightengine cannot provide a reliable moderation result."""


API_URL = "https://api.sightengine.com/1.0/check.json"


def _probability(value):
    try:
        probability = float(value)
    except (TypeError, ValueError):
        return 0.0
    return min(max(probability, 0.0), 1.0)


def check_image_safety(image_path):
    """Return (is_safe, highest_unsafe_probability, human-readable tags)."""
    api_user = os.getenv("SIGHTENGINE_API_USER")
    api_secret = os.getenv("SIGHTENGINE_API_SECRET")
    if not api_user or not api_secret:
        raise ModerationError("Image moderation is not configured.")

    params = {
        "models": "nudity,wad,offensive,gore",
        "api_user": api_user,
        "api_secret": api_secret,
    }

    try:
        with open(image_path, "rb") as image_file:
            response = requests.post(
                API_URL,
                files={"media": image_file},
                data=params,
                timeout=(5, 30),
            )
        response.raise_for_status()
        result = response.json()
    except (OSError, requests.RequestException, ValueError) as exc:
        raise ModerationError("Image moderation is temporarily unavailable.") from exc

    if result.get("status") != "success":
        raise ModerationError("Image moderation could not analyze this image.")

    findings = []
    probabilities = []

    nudity = result.get("nudity") or {}
    for key, label, threshold in (
        ("raw", "Explicit nudity", 0.70),
        ("partial", "Partial nudity", 0.75),
    ):
        score = _probability(nudity.get(key))
        if score >= threshold:
            findings.append(f"{label} ({score:.0%})")
            probabilities.append(score)

    # The legacy `wad` request returns these scores as top-level fields.
    wad = result.get("wad") or {}
    for key, label in (("weapon", "Weapon"), ("weapons", "Weapon"), ("drugs", "Drugs"), ("alcohol", "Alcohol")):
        score = _probability(result.get(key, wad.get(key)))
        if score >= 0.50:
            findings.append(f"{label} ({score:.0%})")
            probabilities.append(score)

    gore_score = _probability((result.get("gore") or {}).get("prob"))
    if gore_score >= 0.40:
        findings.append(f"Gore ({gore_score:.0%})")
        probabilities.append(gore_score)

    offensive_score = _probability((result.get("offensive") or {}).get("prob"))
    if offensive_score >= 0.50:
        findings.append(f"Offensive content ({offensive_score:.0%})")
        probabilities.append(offensive_score)

    return not findings, max(probabilities, default=0.0), ", ".join(findings) if findings else "Clean"
