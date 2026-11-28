
import os
from dotenv import load_dotenv

load_dotenv()

from mailer import send_mail

# Replace this with an email address you are allowed
# to receive test emails at through your Resend account.
recipient = os.getenv("TEST_EMAIL", "").strip()

if not recipient:
    raise RuntimeError(
        "Please set TEST_EMAIL in your local Backend/.env file."
    )

from pathlib import Path

pdf_path = Path("sample_bill.pdf")

success = send_mail(
    [recipient],
    "Guest House Portal - PDF Attachment Test",
    "Please find the sample bill attached.",
    (
        "sample_bill.pdf",
        pdf_path.read_bytes(),
        "application/pdf",
    ),
)

print("Email sent:", success)