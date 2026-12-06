
import json
from pathlib import Path

from sqlalchemy import func

from app.core.database import (
    SessionLocal,
    init_db,
)

from app.models import Startup, Founder

from app.services.data_ingestion import (
    generate_slug,
    extract_domain,
)


DATA_FILE = Path("data/processed/startups.json")


def seed_database():
    init_db()

    if not DATA_FILE.exists():
        print("Dataset not found.")
        print("Run python -m scripts.fetch_startups first.")
        return

    try:
        with open(DATA_FILE, encoding="utf-8") as file:
            data = json.load(file)
    except json.JSONDecodeError:
        print("Dataset is empty or contains invalid JSON.")
        return

    db = SessionLocal()

    startups_added = 0
    founders_added = 0

    try:
        for item in data:

            domain = extract_domain(item.get("website"))

            if not domain or not item.get("name"):
                continue

            if not item.get("source_url"):
                continue

            startup = db.query(Startup).filter(
                Startup.domain == domain
            ).first()

            if startup is None:

                base_slug = generate_slug(item["name"])
                slug = base_slug or domain.replace(".", "-")
                suffix = 2

                while db.query(Startup).filter(
                    Startup.slug == slug
                ).first():
                    slug = f"{base_slug}-{suffix}"
                    suffix += 1

                startup = Startup(
                    name=item["name"],
                    slug=slug,
                    description=item.get("description"),
                    website=item.get("website"),
                    domain=domain,
                    industry=item.get("industry"),
                    location=item.get("location"),
                    country="India",
                    founded_year=item.get("founded_year"),
                    tags=item.get("tags", []),
                    tech_stack=item.get("tech_stack", []),
                    hiring_status=item.get(
                        "hiring_status",
                        "unknown",
                    ),
                    source_url=item["source_url"],
                    source_name=item.get("source_name"),
                    logo_url=item.get("logo_url"),
                    employee_range=item.get("employee_range"),
                    funding_stage=item.get("funding_stage"),
                    careers_url=item.get("careers_url"),
                )

                db.add(startup)
                db.flush()

                startups_added += 1

            for founder_data in item.get("founders", []):

                if not founder_data.get("name"):
                    continue

                if not founder_data.get("source_url"):
                    continue

                founder_name = founder_data["name"].strip()

                existing_founder = db.query(Founder).filter(
                    Founder.startup_id == startup.id,
                    func.lower(Founder.name) ==
                    founder_name.lower(),
                ).first()

                if existing_founder:
                    continue

                founder = Founder(
                    startup_id=startup.id,
                    name=founder_name,
                    role=founder_data.get("role"),
                    bio=founder_data.get("bio"),
                    education=founder_data.get(
                        "education", []
                    ),
                    experience=founder_data.get(
                        "experience", []
                    ),
                    skills=founder_data.get("skills", []),
                    interests=founder_data.get(
                        "interests", []
                    ),
                    email_status="unknown",
                    source_url=founder_data["source_url"],
                    additional_sources=founder_data.get(
                        "additional_sources", []
                    ),
                    location=founder_data.get("location"),
                    photo_url=founder_data.get("photo_url"),
                    linkedin_url=founder_data.get("linkedin_url"),
                    personal_website=founder_data.get("personal_website"),
                )

                db.add(founder)
                db.flush()

                founders_added += 1

        db.commit()

        print("\nDatabase seeded successfully.")
        print(f"New startups: {startups_added}")
        print(f"New founders: {founders_added}")

        print("\nTotal database records:")
        print(f"Startups: {db.query(Startup).count()}")
        print(f"Founders: {db.query(Founder).count()}")

    except Exception as error:
        db.rollback()
        print(f"Database import failed: {error}")
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
