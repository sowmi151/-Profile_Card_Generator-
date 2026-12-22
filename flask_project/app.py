"""
User Profile Card Generator - Flask Backend
VirtualWorks Full Stack Development Task 2
"""

from datetime import datetime, timezone
from urllib.parse import urlparse

from flask import Flask, jsonify, request, send_from_directory

MAX_BIO_LENGTH = 160
MAX_NAME_LENGTH = 60

app = Flask(__name__, static_folder="static", static_url_path="")


def is_valid_https_url(url: str) -> bool:
    """Return True only when url starts with https:// and has a valid host."""
    if not url.startswith("https://"):
        return False
    parsed = urlparse(url)
    return parsed.scheme == "https" and bool(parsed.netloc)


@app.route("/")
def serve_index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/card.html")
def serve_card():
    return send_from_directory(app.static_folder, "card.html")


@app.route("/profile", methods=["POST"])
def create_profile():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return (
            jsonify(
                {
                    "ok": False,
                    "error": "Request body must be valid JSON.",
                    "errors": {},
                }
            ),
            400,
        )

    raw_name = data.get("name")
    raw_bio = data.get("bio")
    raw_image_url = data.get("image_url")

    name = raw_name.strip() if isinstance(raw_name, str) else ""
    bio = raw_bio.strip() if isinstance(raw_bio, str) else ""
    image_url = raw_image_url.strip() if isinstance(raw_image_url, str) else ""

    errors = {}

    if not name:
        errors["name"] = "Please enter your name."
    elif len(name) > MAX_NAME_LENGTH:
        errors["name"] = f"Name must be {MAX_NAME_LENGTH} characters or fewer."

    if not bio:
        errors["bio"] = "Please write a short bio."
    elif len(bio) > MAX_BIO_LENGTH:
        errors["bio"] = (
            f"Bio must be {MAX_BIO_LENGTH} characters or fewer (currently {len(bio)})."
        )

    if not image_url:
        errors["image_url"] = "Please enter a profile image URL."
    elif not image_url.startswith("https://"):
        errors["image_url"] = "Image URL must start with https://"
    elif not is_valid_https_url(image_url):
        errors["image_url"] = "Please enter a valid https:// image URL."

    if errors:
        first_message = next(iter(errors.values()))
        return (
            jsonify(
                {
                    "ok": False,
                    "error": first_message,
                    "errors": errors,
                }
            ),
            400,
        )

    return (
        jsonify(
            {
                "ok": True,
                "name": name,
                "bio": bio,
                "image_url": image_url,
                "profile": {
                    "name": name,
                    "bio": bio,
                    "image_url": image_url,
                },
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        ),
        200,
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
