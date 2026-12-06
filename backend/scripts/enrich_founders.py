
import json
import re
import time

from collections import defaultdict
from pathlib import Path

from app.core.database import SessionLocal
from app.models import Founder

from app.services.data_ingestion import (
    run_wikidata_query,
    get_value,
)


BATCH_SIZE = 15

REPORT_FILE = Path(
    "data/processed/enrichment_report.json"
)


def extract_qid(url):

    match = re.search(
        r"wikidata\.org/(?:entity|wiki)/(Q\d+)$",
        url or "",
    )

    return match.group(1) if match else None


def build_query(qids):

    values = " ".join(
        f"wd:{qid}" for qid in qids
    )

    return """
    SELECT DISTINCT
        ?person
        ?property
        ?value
        ?valueLabel
    WHERE {
        VALUES ?person {
            %s
        }

        VALUES ?property {
            wdt:P69
            wdt:P108
            wdt:P106
            wdt:P101
            wdt:P39
            wdt:P856
        }

        ?person ?property ?value .

        SERVICE wikibase:label {
            bd:serviceParam wikibase:language "en" .
        }
    }
    """ % values


def merge_values(existing, new_values):

    result = list(existing or [])

    for value in new_values:
        if value not in result:
            result.append(value)

    return result


def enrich_founders():

    db = SessionLocal()

    report = {
        "total_founders": 0,
        "updated_founders": 0,
        "failed_batches": 0,
        "records": [],
    }

    try:

        founders = db.query(Founder).all()

        report["total_founders"] = len(founders)

        founder_map = defaultdict(list)

        for founder in founders:

            qid = extract_qid(founder.source_url)

            if qid:
                founder_map[qid].append(founder)

        qids = list(founder_map.keys())

        print(
            f"Found {len(qids)} Wikidata founder IDs."
        )

        for offset in range(
            0, len(qids), BATCH_SIZE
        ):

            batch = qids[
                offset:offset + BATCH_SIZE
            ]

            print(
                f"\nProcessing founders "
                f"{offset + 1}-"
                f"{offset + len(batch)} "
                f"of {len(qids)}..."
            )

            try:

                rows = run_wikidata_query(
                    build_query(batch)
                )

            except Exception as error:

                print(f"Batch failed: {error}")

                report["failed_batches"] += 1

                time.sleep(3)
                continue

            grouped = defaultdict(
                lambda: defaultdict(list)
            )

            for row in rows:

                person = get_value(row, "person")
                property_url = get_value(
                    row, "property"
                )

                qid = extract_qid(person)

                if not qid or not property_url:
                    continue

                prop = property_url.split("/")[-1]

                value = (
                    get_value(row, "valueLabel")
                    or get_value(row, "value")
                )

                if not value:
                    continue

                if re.fullmatch(r"Q\d+", value):
                    continue

                if value not in grouped[qid][prop]:
                    grouped[qid][prop].append(value)

            for qid in batch:

                facts = grouped.get(qid, {})

                for founder in founder_map[qid]:

                    changed = False

                    education = facts.get("P69", [])
                    employers = facts.get("P108", [])
                    occupations = facts.get("P106", [])
                    fields = facts.get("P101", [])
                    positions = facts.get("P39", [])
                    websites = facts.get("P856", [])

                    if education:

                        updated = merge_values(
                            founder.education,
                            education,
                        )

                        if updated != founder.education:
                            founder.education = updated
                            changed = True

                    experience = [
                        f"Employer: {name}"
                        for name in employers
                    ]

                    experience += [
                        f"Occupation: {name}"
                        for name in occupations
                    ]

                    experience += [
                        f"Position held: {name}"
                        for name in positions
                    ]

                    experience += [
                        f"Field of work: {name}"
                        for name in fields
                    ]

                    updated_experience = merge_values(
                        founder.experience,
                        experience,
                    )

                    if (
                        updated_experience
                        != founder.experience
                    ):
                        founder.experience = (
                            updated_experience
                        )

                        changed = True

                    if (
                        websites
                        and not founder.personal_website
                    ):

                        valid_websites = [
                            url for url in websites
                            if url.startswith(
                                ("https://", "http://")
                            )
                        ]

                        if valid_websites:

                            founder.personal_website = (
                                valid_websites[0]
                            )

                            changed = True

                    if changed:

                        report["updated_founders"] += 1

                        print(
                            f"Updated: {founder.name}"
                        )

                    report["records"].append({
                        "name": founder.name,
                        "wikidata_id": qid,
                        "source_url": founder.source_url,
                        "education": education,
                        "employers": employers,
                        "occupations": occupations,
                        "fields_of_work": fields,
                        "positions": positions,
                        "websites": websites,
                    })

            db.commit()

            time.sleep(2)

        REPORT_FILE.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        with open(
            REPORT_FILE,
            "w",
            encoding="utf-8",
        ) as file:

            json.dump(
                report,
                file,
                indent=2,
                ensure_ascii=False,
            )

        print("\n--- ENRICHMENT COMPLETED ---")

        print(
            "Total founders:",
            report["total_founders"],
        )

        print(
            "Updated founders:",
            report["updated_founders"],
        )

        print(
            "Failed batches:",
            report["failed_batches"],
        )

        print(
            "Founders with education:",
            sum(bool(f.education) for f in founders),
        )

        print(
            "Founders with experience:",
            sum(bool(f.experience) for f in founders),
        )

        print(
            "Report saved:",
            REPORT_FILE,
        )

    except Exception:

        db.rollback()
        raise

    finally:

        db.close()


if __name__ == "__main__":
    enrich_founders()
