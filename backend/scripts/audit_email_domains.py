import json
import time

from pathlib import Path
from datetime import datetime, timezone

from app.core.database import SessionLocal

from app.models import Startup

from app.services.email_verification import (
    check_domain_mx,
)


OUTPUT_FILE = Path(
    "data/processed/domain_audit.json"
)


def audit_domains():

    results = []

    cache = {}

    with SessionLocal() as db:

        startups = (
            db.query(Startup)
            .order_by(Startup.name)
            .all()
        )

        total = len(startups)

        print(
            f"\nAuditing {total} startup domains...\n"
        )

        for index, startup in enumerate(
            startups,
            start=1,
        ):

            domain = (
                startup.domain or ""
            ).strip().lower()

            if not domain:
                continue

            if domain not in cache:

                cache[domain] = (
                    check_domain_mx(domain)
                )

                time.sleep(0.25)

            result = cache[domain]

            print(
                f"[{index}/{total}] "
                f"{startup.name} | "
                f"{domain} | "
                f"{result['status']}"
            )

            results.append({
                "startup_name": startup.name,
                "domain": domain,
                "source_url": startup.source_url,
                "checked_at": datetime.now(
                    timezone.utc
                ).isoformat(),
                **result,
            })

    report = {
        "total_companies": total,

        "audited_companies": len(results),

        "domain_valid": sum(
            item["status"] == "domain_valid"
            for item in results
        ),

        "invalid": sum(
            item["status"] == "invalid"
            for item in results
        ),

        "unverified": sum(
            item["status"] == "unverified"
            for item in results
        ),

        "mailboxes_verified": 0,

        "records": results,
    }

    OUTPUT_FILE.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    with open(
        OUTPUT_FILE,
        "w",
        encoding="utf-8",
    ) as file:

        json.dump(
            report,
            file,
            indent=2,
            ensure_ascii=False,
        )

    print("\n--- DOMAIN AUDIT COMPLETED ---")

    print(
        "Total companies:",
        report["total_companies"],
    )

    print(
        "Audited:",
        report["audited_companies"],
    )

    print(
        "Valid mail domains:",
        report["domain_valid"],
    )

    print(
        "Invalid domains:",
        report["invalid"],
    )

    print(
        "Unverified domains:",
        report["unverified"],
    )

    print("Verified individual mailboxes: 0")

    print("Report saved:", OUTPUT_FILE)


if __name__ == "__main__":
    audit_domains()