
import csv
import json
from pathlib import Path

from app.services.data_ingestion import (
    extract_domain,
    generate_slug,
    save_json,
)


CSV_FILE = Path("data/raw/curated_startups.csv")
JSON_FILE = Path("data/processed/startups.json")


def import_csv():

    if not CSV_FILE.exists():
        print("CSV file not found.")
        return

    existing_data = []

    if JSON_FILE.exists() and JSON_FILE.stat().st_size:
        with open(JSON_FILE, encoding="utf-8") as file:
            existing_data = json.load(file)

    companies = {
        item["domain"]: item
        for item in existing_data
        if item.get("domain")
    }

    imported = 0

    with open(CSV_FILE, encoding="utf-8-sig") as file:

        reader = csv.DictReader(file)

        for row in reader:

            name = row.get("company_name", "").strip()
            website = row.get("website", "").strip()
            domain = extract_domain(website)

            founder_name = row.get(
                "founder_name", ""
            ).strip()

            company_source = row.get(
                "company_source_url", ""
            ).strip()

            founder_source = row.get(
                "founder_source_url", ""
            ).strip()

            if not all([
                name,
                domain,
                founder_name,
                company_source,
                founder_source,
            ]):
                continue

            year = row.get("founded_year", "").strip()

            if domain not in companies:

                companies[domain] = {
                    "name": name,
                    "slug": generate_slug(name),
                    "website": website,
                    "domain": domain,
                    "description": row.get("description"),
                    "industry": row.get("industry"),
                    "location": row.get("location"),
                    "country": "India",
                    "founded_year": (
                        int(year) if year.isdigit() else None
                    ),
                    "tags": [],
                    "tech_stack": [],
                    "hiring_status": "unknown",
                    "source_name": "Manual research",
                    "source_url": company_source,
                    "founders": [],
                }

            founders = companies[domain]["founders"]

            if not any(
                founder["name"].lower() ==
                founder_name.lower()
                for founder in founders
            ):

                founders.append({
                    "name": founder_name,
                    "role": row.get("founder_role"),
                    "bio": row.get("founder_bio"),
                    "email_status": "unknown",
                    "source_url": founder_source,
                    "education": [],
                    "experience": [],
                    "skills": [],
                    "interests": [],
                    "additional_sources": [
                        company_source
                    ],
                })

                imported += 1

    save_json(
        list(companies.values()),
        "startups.json",
    )

    print(f"New founder records imported: {imported}")


if __name__ == "__main__":
    import_csv()
