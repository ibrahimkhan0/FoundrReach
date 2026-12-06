
import json
from pathlib import Path

from app.core.database import SessionLocal
from app.models import Startup


OUTPUT_FILE = Path(
    "data/processed/startups.json"
)


STARTUP_FIELDS = [
    "name",
    "slug",
    "description",
    "website",
    "domain",
    "logo_url",
    "industry",
    "tags",
    "tech_stack",
    "location",
    "country",
    "founded_year",
    "employee_range",
    "funding_stage",
    "hiring_status",
    "careers_url",
    "source_url",
    "source_name",
]


FOUNDER_FIELDS = [
    "name",
    "role",
    "bio",
    "location",
    "photo_url",
    "linkedin_url",
    "personal_website",
    "education",
    "experience",
    "skills",
    "interests",
    "email_status",
    "source_url",
    "additional_sources",
]


def export_dataset():

    with SessionLocal() as db:

        startups = (
            db.query(Startup)
            .order_by(Startup.name)
            .all()
        )

        if not startups:
            raise RuntimeError(
                "Database is empty. Export cancelled."
            )

        records = []

        for startup in startups:

            record = {
                field: getattr(startup, field)
                for field in STARTUP_FIELDS
            }

            record["founders"] = []

            for founder in startup.founders:

                founder_record = {
                    field: getattr(founder, field)
                    for field in FOUNDER_FIELDS
                }

                # No email addresses are exported.
                founder_record["email_status"] = "unknown"

                record["founders"].append(
                    founder_record
                )

            records.append(record)

    OUTPUT_FILE.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    temporary_file = OUTPUT_FILE.with_suffix(
        ".tmp"
    )

    with open(
        temporary_file,
        "w",
        encoding="utf-8",
    ) as file:

        json.dump(
            records,
            file,
            indent=2,
            ensure_ascii=False,
        )

    temporary_file.replace(OUTPUT_FILE)

    print("\n--- DATASET EXPORTED ---")

    print("Startups:", len(records))

    print(
        "Founders:",
        sum(
            len(item["founders"])
            for item in records
        ),
    )

    print("Saved to:", OUTPUT_FILE)


if __name__ == "__main__":
    export_dataset()
