
import re
import json
from pathlib import Path
from urllib.parse import urlparse

import httpx


WIKIDATA_API = "https://query.wikidata.org/sparql"

DATA_DIR = Path("data")
RAW_DIR = DATA_DIR / "raw"
PROCESSED_DIR = DATA_DIR / "processed"

RAW_DIR.mkdir(parents=True, exist_ok=True)
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)


def generate_slug(name: str) -> str:
    slug = name.lower().strip()
    slug = re.sub(r"[^a-z0-9]+", "-", slug)
    return slug.strip("-")


def extract_domain(url: str | None) -> str | None:
    if not url:
        return None

    if not url.startswith(("http://", "https://")):
        url = f"https://{url}"

    domain = urlparse(url).hostname

    if not domain:
        return None

    return domain.lower().removeprefix("www.")


def clean_text(value: str | None) -> str | None:
    if not value:
        return None

    return " ".join(value.split()).strip()


def extract_year(value: str | None) -> int | None:
    if not value:
        return None

    match = re.match(r"(\d{4})-", value)

    if match:
        return int(match.group(1))

    return None


def save_json(data, filename: str):
    path = PROCESSED_DIR / filename

    with open(path, "w", encoding="utf-8") as file:
        json.dump(
            data,
            file,
            indent=2,
            ensure_ascii=False,
        )

    print(f"Saved data to {path}")



def run_wikidata_query(query: str) -> list[dict]:
    headers = {
        "Accept": "application/sparql-results+json",
        "User-Agent": (
            "FoundrReachBot/1.0 "
            "(https://github.com/ibrahimkhan0) "
            f"httpx/{httpx.__version__}"
        ),
    }

    with httpx.Client(
        timeout=90.0,
        follow_redirects=True,
    ) as client:

        response = client.get(
            WIKIDATA_API,
            params={
                "query": query,
                "format": "json",
            },
            headers=headers,
        )

        print(f"API Status: {response.status_code}")

        if response.status_code != 200:
            print("Server response:")
            print(response.text[:1500])

        response.raise_for_status()

        data = response.json()

    return data["results"]["bindings"]



def get_value(row: dict, key: str, default=None):
    return row.get(key, {}).get("value", default)
