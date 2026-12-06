
import argparse

from app.core.database import SessionLocal
from app.models import Startup, Founder, Outreach


EXCLUDED_STARTUPS = {
    11: "Hello Health Group",
    12: "Hello Health Group",
    13: "Hello Health Group",
    14: "Hello Health Group",
    15: "Hello Health Group",
    16: "Hello Health Group",
    18: "Jeppiaar Institute of Technology",
    19: "Jio Platforms",
    35: "Partha Ghosh Academy of Leadership",
    37: "People's Archive of Rural India",
    40: "SFLC.in",
    49: "Triorama AI",
    50: "University of Trans-Disciplinary Health Sciences and Technology",
}

DUPLICATES = {
    25: (27, "MyTravaly"),
    26: (27, "MyTravaly"),
}


def clean_database(apply=False):

    db = SessionLocal()

    try:
        removed_startups = 0
        removed_founders = 0

        print("\n--- DATABASE CLEANUP ---")
        print("Mode:", "APPLY" if apply else "DRY RUN")

        # Validate duplicate records before removal.
        for duplicate_id, (canonical_id, name) in DUPLICATES.items():

            duplicate = db.get(Startup, duplicate_id)
            canonical = db.get(Startup, canonical_id)

            if duplicate is None:
                continue

            if (
                canonical is None
                or duplicate.name != name
                or canonical.name != name
                or duplicate.source_url != canonical.source_url
            ):
                raise RuntimeError(
                    f"Duplicate validation failed: {duplicate_id}"
                )

            canonical_founders = {
                f.source_url for f in canonical.founders
            }

            if any(
                f.source_url not in canonical_founders
                for f in duplicate.founders
            ):
                raise RuntimeError(
                    f"Unique founder data found in {duplicate_id}"
                )

        targets = {
            **EXCLUDED_STARTUPS,
            **{
                key: value[1]
                for key, value in DUPLICATES.items()
            },
        }

        for startup_id, expected_name in targets.items():

            startup = db.get(Startup, startup_id)

            if startup is None:
                continue

            if startup.name != expected_name:
                raise RuntimeError(
                    f"Unexpected company at ID {startup_id}"
                )

            founder_ids = [
                founder.id
                for founder in startup.founders
            ]

            if founder_ids:

                outreach_count = (
                    db.query(Outreach)
                    .filter(
                        Outreach.founder_id.in_(founder_ids)
                    )
                    .count()
                )

                if outreach_count:
                    raise RuntimeError(
                        f"{startup.name} has outreach records. "
                        "Cleanup cancelled to preserve history."
                    )

            print(
                f"Remove: {startup.name} "
                f"({startup.domain})"
            )

            removed_startups += 1
            removed_founders += len(founder_ids)

            if apply:
                db.delete(startup)

        if apply:
            db.commit()
        else:
            db.rollback()

        print("\n--- SUMMARY ---")

        print(
            "Startups selected:",
            removed_startups,
        )

        print(
            "Founder records selected:",
            removed_founders,
        )

        print(
            "Current startups:",
            db.query(Startup).count(),
        )

        print(
            "Current founders:",
            db.query(Founder).count(),
        )

        if not apply:
            print("\nDry run only. No changes saved.")
            print("Use --apply to perform cleanup.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--apply",
        action="store_true",
    )

    args = parser.parse_args()

    clean_database(apply=args.apply)
