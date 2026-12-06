import smtplib
import ssl

from email.message import EmailMessage
from email.utils import make_msgid
from datetime import datetime, timezone

from app.core.config import settings

from app.services.email_verification import (
    check_email_syntax,
)


class EmailConfigurationError(Exception):
    pass


class EmailSendingError(Exception):
    pass


def get_test_recipient() -> str:

    if not settings.DEMO_MODE:
        raise EmailConfigurationError(
            "Email sending is restricted to demo mode."
        )

    if not settings.SMTP_ENABLED:
        raise EmailConfigurationError(
            "SMTP email sending is disabled."
        )

    username = settings.SMTP_USERNAME.strip()

    password = settings.SMTP_PASSWORD.strip()

    recipient = (
        settings.TEST_RECIPIENT_EMAIL.strip()
    )

    if not username or not password or not recipient:

        raise EmailConfigurationError(
            "SMTP configuration is incomplete."
        )

    if not check_email_syntax(username):

        raise EmailConfigurationError(
            "Invalid SMTP email address."
        )

    if not check_email_syntax(recipient):

        raise EmailConfigurationError(
            "Invalid test recipient address."
        )

    # Assignment safety restriction:
    # Only allow sending to the authenticated
    # sender's own email address.

    if username.lower() != recipient.lower():

        raise EmailConfigurationError(
            "The test recipient must match "
            "the SMTP sender address."
        )

    if (
        settings.SMTP_HOST != "smtp.gmail.com"
        or settings.SMTP_PORT != 587
    ):

        raise EmailConfigurationError(
            "Unsupported SMTP configuration."
        )

    return username


def send_test_email(
    subject: str,
    body: str,
) -> dict:

    recipient = get_test_recipient()

    subject = subject.strip()

    body = body.strip()

    if not subject or not body:

        raise EmailConfigurationError(
            "Subject and body are required."
        )

    if "\r" in subject or "\n" in subject:

        raise EmailConfigurationError(
            "Invalid email subject."
        )

    message = EmailMessage()

    message["From"] = (
        settings.SMTP_USERNAME.strip()
    )

    message["To"] = recipient

    message["Subject"] = f"[FoundrReach TEST] {subject}"

    message_id = make_msgid()

    message["Message-ID"] = message_id

    message.set_content(
        "FOUNDRREACH TEST EMAIL\n"
        "This message was sent only to the "
        "developer's configured email address.\n"
        "No actual founder was contacted.\n"
        "\n"
        "----------------------------------------\n"
        "\n"
        + body
    )

    ssl_context = ssl.create_default_context()

    try:

        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT,
            timeout=10,
        ) as server:

            server.ehlo()

            server.starttls(
                context=ssl_context
            )

            server.ehlo()

            server.login(
                settings.SMTP_USERNAME.strip(),
                settings.SMTP_PASSWORD.replace(" ", ""),
            )

            refused = server.send_message(
                message,
                from_addr=settings.SMTP_USERNAME.strip(),
                to_addrs=[recipient],
            )

            if refused:

                raise EmailSendingError(
                    "SMTP rejected the test recipient."
                )

    except smtplib.SMTPAuthenticationError as error:

        raise EmailSendingError(
            "SMTP authentication failed. "
            "Check your Gmail app password."
        ) from error

    except (
        smtplib.SMTPException,
        OSError,
    ) as error:

        raise EmailSendingError(
            "SMTP submission failed or could not "
            "be confirmed. Check your inbox "
            "before attempting another send."
        ) from error

    return {
        "recipient": recipient,
        "message_id": message_id,
        "sent_at": datetime.now(
            timezone.utc
        ),
        "status": "test_sent",
    }