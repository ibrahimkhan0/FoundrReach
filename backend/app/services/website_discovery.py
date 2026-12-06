import http.client
import ipaddress
import json
import socket
import ssl
import time

from pathlib import Path
from urllib.parse import urlsplit
from urllib.robotparser import RobotFileParser

from app.services.email_discovery import (
    extract_emails,
    classify_email,
)

from app.services.email_verification import (
    check_domain_mx,
)


USER_AGENT = "FoundrReachBot/1.0"

APPROVED_DOMAINS_FILE = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "processed"
    / "approved_domains.json"
)

MAX_RESPONSE_BYTES = 500_000

MAX_CONTACTS = 10

REQUEST_TIMEOUT = 5

PUBLIC_PATHS = [
    "/",
    "/contact",
    "/contact-us",
    "/about",
    "/team",
]


class WebsiteDiscoveryError(Exception):
    pass


def normalize_domain(domain: str) -> str:

    domain = domain.lower().strip().rstrip(".")

    if domain.startswith("www."):
        domain = domain[4:]

    return domain


def get_approved_domains() -> set[str]:

    if not APPROVED_DOMAINS_FILE.exists():
        return set()

    with open(
        APPROVED_DOMAINS_FILE,
        encoding="utf-8",
    ) as file:

        domains = json.load(file)

    return {
        normalize_domain(domain)
        for domain in domains
        if isinstance(domain, str)
    }


def validate_website(website: str):

    parsed = urlsplit(website)

    if parsed.scheme != "https":

        raise WebsiteDiscoveryError(
            "Only HTTPS websites are supported."
        )

    if parsed.username or parsed.password:

        raise WebsiteDiscoveryError(
            "Invalid website URL."
        )

    if parsed.port not in (None, 443):

        raise WebsiteDiscoveryError(
            "Non-standard ports are not supported."
        )

    hostname = parsed.hostname

    if not hostname:

        raise WebsiteDiscoveryError(
            "Invalid website hostname."
        )

    hostname = hostname.lower().rstrip(".")

    if normalize_domain(hostname) not in (
        get_approved_domains()
    ):

        raise WebsiteDiscoveryError(
            "This website has not been approved "
            "for automatic discovery. "
            "Please use manual discovery instead."
        )

    return hostname


def resolve_public_ip(hostname: str) -> str:

    try:

        addresses = socket.getaddrinfo(
            hostname,
            443,
            type=socket.SOCK_STREAM,
        )

    except socket.gaierror as error:

        raise WebsiteDiscoveryError(
            "Unable to resolve website hostname."
        ) from error

    public_addresses = []

    for address in addresses:

        ip = address[4][0]

        parsed_ip = ipaddress.ip_address(ip)

        if not parsed_ip.is_global:

            raise WebsiteDiscoveryError(
                "Private or restricted network "
                "addresses are not permitted."
            )

        public_addresses.append(ip)

    if not public_addresses:

        raise WebsiteDiscoveryError(
            "No public website address found."
        )

    return public_addresses[0]


class PinnedHTTPSConnection(
    http.client.HTTPSConnection
):

    def __init__(
        self,
        hostname: str,
        resolved_ip: str,
    ):

        super().__init__(
            hostname,
            port=443,
            timeout=REQUEST_TIMEOUT,
            context=ssl.create_default_context(),
        )

        self.resolved_ip = resolved_ip

    def connect(self):

        raw_socket = socket.create_connection(
            (self.resolved_ip, 443),
            timeout=self.timeout,
        )

        try:

            self.sock = self._context.wrap_socket(
                raw_socket,
                server_hostname=self.host,
            )

        except Exception:

            raw_socket.close()

            raise


def fetch_public_page(
    hostname: str,
    path: str,
):

    resolved_ip = resolve_public_ip(hostname)

    connection = PinnedHTTPSConnection(
        hostname,
        resolved_ip,
    )

    try:

        connection.request(
            "GET",
            path,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "text/html,text/plain",
                "Accept-Encoding": "identity",
                "Connection": "close",
            },
        )

        response = connection.getresponse()

        status = response.status

        # Redirects are deliberately not followed.

        if status != 200:

            return status, ""

        content_type = (
            response.getheader("Content-Type")
            or ""
        ).lower()

        if not (
            "text/html" in content_type
            or "text/plain" in content_type
        ):

            return status, ""

        encoding = (
            response.getheader("Content-Encoding")
            or "identity"
        ).lower()

        if encoding != "identity":

            return status, ""

        content = response.read(
            MAX_RESPONSE_BYTES + 1
        )

        if len(content) > MAX_RESPONSE_BYTES:

            raise WebsiteDiscoveryError(
                "Website response exceeds "
                "the permitted size limit."
            )

        return (
            status,
            content.decode(
                "utf-8",
                errors="replace",
            ),
        )

    finally:

        connection.close()


def load_robots_rules(hostname: str):

    status, content = fetch_public_page(
        hostname,
        "/robots.txt",
    )

    if status != 200 or not content.strip():

        raise WebsiteDiscoveryError(
            "Unable to establish website crawling "
            "rules. Please use manual discovery."
        )

    robots = RobotFileParser()

    robots.set_url(
        f"https://{hostname}/robots.txt"
    )

    robots.parse(content.splitlines())

    return robots


def discover_from_website(
    website: str,
    company_domain: str | None,
) -> dict:

    hostname = validate_website(website)

    try:

        robots = load_robots_rules(
            hostname
        )

    except WebsiteDiscoveryError:

        raise

    except (
        OSError,
        http.client.HTTPException,
    ) as error:

        raise WebsiteDiscoveryError(
            "Unable to retrieve website crawling rules."
        ) from error

    discovered = {}

    scanned_pages = []

    skipped_pages = []

    domain_cache = {}

    crawl_delay = robots.crawl_delay(
        USER_AGENT
    )

    if crawl_delay is None:

        crawl_delay = robots.crawl_delay("*")

    delay = max(
        1,
        crawl_delay or 0,
    )

    if delay > 5:

        raise WebsiteDiscoveryError(
            "Website requires a longer crawl delay. "
            "Please use manual discovery."
        )

    for path in PUBLIC_PATHS:

        if len(discovered) >= MAX_CONTACTS:
            break

        page_url = (
            f"https://{hostname}{path}"
        )

        if not robots.can_fetch(
            USER_AGENT,
            page_url,
        ):

            skipped_pages.append({
                "url": page_url,
                "reason": "Disallowed by robots.txt",
            })

            continue

        time.sleep(delay)

        try:

            status, content = (
                fetch_public_page(
                    hostname,
                    path,
                )
            )

        except (
            OSError,
            http.client.HTTPException,
            WebsiteDiscoveryError,
        ):

            skipped_pages.append({
                "url": page_url,
                "reason": "Page retrieval failed",
            })

            continue

        if status in (401, 403, 429):

            skipped_pages.append({
                "url": page_url,
                "reason": (
                    f"Website restricted access: {status}"
                ),
            })

            break

        if status != 200 or not content:

            skipped_pages.append({
                "url": page_url,
                "reason": (
                    f"Page unavailable: {status}"
                ),
            })

            continue

        scanned_pages.append(page_url)

        emails = extract_emails(content)

        for email in emails:

            key = email.lower()

            if key in discovered:
                continue

            discovered[key] = {
                "email": email,
                "source_url": page_url,
            }

            if len(discovered) >= MAX_CONTACTS:
                break

    results = []

    expected_domain = normalize_domain(
        company_domain or ""
    )

    for item in discovered.values():

        email = item["email"]

        domain = email.rsplit(
            "@",
            1,
        )[1].lower()

        if domain not in domain_cache:

            domain_cache[domain] = (
                check_domain_mx(domain)
            )

        verification = domain_cache[domain]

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

            "source_url": item["source_url"],

            "contact_type": classify_email(
                email
            ),

            "company_domain_matches": (
                domain_matches
            ),

            "email_status": (
                verification["status"]
            ),

            "mailbox_verified": False,

            "ownership_verified": False,

            "message": (
                verification["message"]
            ),
        })

    results.sort(
        key=lambda item: (
            item["email_status"] != "domain_valid",
            not item["company_domain_matches"],
            item["email"].lower(),
        )
    )

    return {
        "items": results,
        "scanned_pages": scanned_pages,
        "skipped_pages": skipped_pages,
    }