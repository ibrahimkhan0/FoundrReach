import re
from datetime import datetime, timezone

import dns.resolver


EMAIL_PATTERN = re.compile(
    r"^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+"
    r"@[A-Za-z0-9-]+"
    r"(?:\.[A-Za-z0-9-]+)+$"
)


def check_email_syntax(email: str) -> bool:

    email = email.strip()

    if len(email) > 254:
        return False

    if not EMAIL_PATTERN.fullmatch(email):
        return False

    local, domain = email.rsplit("@", 1)

    if len(local) > 64:
        return False

    if (
        local.startswith(".")
        or local.endswith(".")
        or ".." in local
    ):
        return False

    for label in domain.split("."):

        if (
            len(label) > 63
            or label.startswith("-")
            or label.endswith("-")
        ):
            return False

    return True


def check_domain_mx(domain: str) -> dict:

    domain = domain.strip().lower().rstrip(".")

    resolver = dns.resolver.Resolver()

    resolver.timeout = 3
    resolver.lifetime = 5

    try:

        answers = resolver.resolve(
            domain,
            "MX",
        )

        records = sorted(
            [
                {
                    "priority": record.preference,
                    "host": str(
                        record.exchange
                    ).rstrip("."),
                }
                for record in answers
            ],
            key=lambda item: item["priority"],
        )

        # Null MX means the domain explicitly
        # does not accept email.

        if any(
            not record["host"]
            for record in records
        ):
            return {
                "status": "invalid",
                "domain": domain,
                "mx_records": [],
                "message": "Domain publishes a null MX record.",
            }

        return {
            "status": "domain_valid",
            "domain": domain,
            "mx_records": records,
            "message": (
                "Mail servers found. Individual "
                "mailbox existence is not verified."
            ),
        }

    except dns.resolver.NXDOMAIN:

        return {
            "status": "invalid",
            "domain": domain,
            "mx_records": [],
            "message": "Domain does not exist.",
        }

    except dns.resolver.NoAnswer:

        return {
            "status": "unverified",
            "domain": domain,
            "mx_records": [],
            "message": (
                "No explicit MX records found. "
                "Mail support could not be confirmed."
            ),
        }

    except dns.exception.DNSException:

        return {
            "status": "unverified",
            "domain": domain,
            "mx_records": [],
            "message": (
                "DNS lookup failed or timed out. "
                "Verification remains inconclusive."
            ),
        }


def verify_email(email: str) -> dict:

    email = email.strip()

    checked_at = datetime.now(
        timezone.utc
    ).isoformat()

    if not check_email_syntax(email):

        return {
            "email": email,
            "status": "invalid",
            "syntax_valid": False,
            "domain": None,
            "mx_records": [],
            "message": "Invalid or unsupported email format.",
            "checked_at": checked_at,
            "mailbox_verified": False,
        }

    domain = email.rsplit("@", 1)[1]

    domain_result = check_domain_mx(
        domain
    )

    return {
        "email": email,
        "syntax_valid": True,
        **domain_result,
        "checked_at": checked_at,
        "mailbox_verified": False,
    }