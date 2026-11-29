
"""
Transactional email sender using Resend's HTTPS API.

Compatible with the existing FastAPI BackgroundTasks calls:
    send_mail(to, subject, body, attachment=None)

attachment = (filename, bytes, mimetype)

SMTP is deliberately not used because Render Free blocks outbound
SMTP ports 25, 465 and 587.
"""

import base64
import html
import os
from typing import Iterable, Optional, Tuple

import requests
from dotenv import load_dotenv

load_dotenv()

RESEND_API_URL = "https://api.resend.com/emails"
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "").strip()

RESEND_FROM = os.getenv(
    "RESEND_FROM",
    "onboarding@resend.dev"
).strip()


def send_mail(
    to: Iterable[str],
    subject: str,
    body: str,
    attachment: Optional[Tuple[str, bytes, str]] = None,
) -> bool:
    """
    Send an email using the Resend HTTPS API.

    Parameters:
        to:
            Iterable of recipient email addresses.

        subject:
            Email subject.

        body:
            Plain-text email body.

        attachment:
            Optional tuple:
            (filename, file_bytes, mime_type)

    Returns:
        True if Resend accepted the request.
        False if sending failed.
    """

    recipients = sorted({
        address.strip().lower()
        for address in to
        if address and address.strip()
    })

    if not recipients:
        print("[MAIL] No recipients supplied.")
        return False

    if not RESEND_API_KEY:
        print("[MAIL ERROR] RESEND_API_KEY is not configured.")
        return False

    if not RESEND_FROM:
        print("[MAIL ERROR] RESEND_FROM is not configured.")
        return False

    # Build the email payload.
    payload = {
        "from": RESEND_FROM,
        "to": recipients,
        "subject": subject,
        "text": body,
        "html": (
            "<div style='font-family:Arial,sans-serif;"
            "line-height:1.6;'>"
            "<pre style='white-space:pre-wrap;"
            "font-family:Arial,sans-serif;'>"
            f"{html.escape(body)}"
            "</pre>"
            "</div>"
        ),
    }

    # Attach a PDF or another file if supplied.
    if attachment:
        filename, file_bytes, mime_type = attachment

        encoded_file = base64.b64encode(
            file_bytes
        ).decode("utf-8")

        payload["attachments"] = [
            {
                "filename": filename,
                "content": encoded_file,
            }
        ]

    headers = {
        "Authorization": f"Bearer {RESEND_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        response = requests.post(
            RESEND_API_URL,
            headers=headers,
            json=payload,
            timeout=30,
        )

        if response.status_code not in (200, 201):
            print(
                "[MAIL ERROR] Resend API rejected the email:",
                response.status_code,
                response.text,
            )
            return False

        result = response.json()

        print(
            f"[MAIL SUCCESS] Email accepted by Resend. "
            f"ID={result.get('id')}, "
            f"Recipients={recipients}"
        )

        return True

    except requests.RequestException as exc:
        print(
            f"[MAIL ERROR] Could not connect to Resend API: {exc!r}"
        )
        return False

    except Exception as exc:
        print(
            f"[MAIL ERROR] Unexpected email error: {exc!r}"
        )
        return False
