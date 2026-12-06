import re
from html import unescape

from app.services.email_verification import (
    check_email_syntax,
    check_domain_mx,
)


EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+"
    r"@[A-Za-z0-9-]+"
    r"(?:\.[A-Za-z0-9-]+)+"
)


GENERIC_PREFIXES = {
    "info",
    "contact",
    "hello",
    "support",
    "careers",
    "jobs",
    "hr",
    "sales",
    "admin",
    "team",
    "office",
    "enquiries",
    "help",
    "marketing",
    "press",
    "business",
    "recruitment",
}


def extract_emails(text: str) -> list[str]:

    text = unescape(text)

    results = []

    seen = set()

    for match in EMAIL_PATTERN.findall(text):

        email = match.strip()

        normalized = email.lower()

        if normalized in seen:
            continue

        if not check_email_syntax(email):
            continue

        seen.add(normalized)

        results.append(email)

    return results


def classify_email(email: str) -> str:

    local = email.rsplit("@", 1)[0].lower()

    if local in GENERIC_PREFIXES:
        return "company_inbox"

    return "ownership_unconfirmed"


def discover_contacts(
    text: str,
    source_url: str,
    company_domain: str | None = None,
) -> list[dict]:

    emails = extract_emails(text)

    results = []

    domain_cache = {}

    for email in emails[:10]:

        domain = email.rsplit("@", 1)[1].lower()

        if domain not in domain_cache:

            domain_cache[domain] = (
                check_domain_mx(domain)
            )

        verification = domain_cache[domain]

        expected_domain = (
            company_domain or ""
        ).lower().strip()

        domain_matches = bool(
            expected_domain
            and (
                domain == expected_domain
                or domain.endswith(
                    "." + expected_domain
                )
            )
        )

        results.append({
            "email": email,

            "source_url": source_url,

            "contact_type": classify_email(email),

            "company_domain_matches": domain_matches,

            "email_status": verification["status"],

            "mailbox_verified": False,

            "ownership_verified": False,

            "message": verification["message"],
        })

    results.sort(
        key=lambda item: (
            item["email_status"] != "domain_valid",
            not item["company_domain_matches"],
            item["email"].lower(),
        )
    )

    return results