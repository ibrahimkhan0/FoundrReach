
import json

from app.services.data_ingestion import (
    run_wikidata_query,
    get_value,
    clean_text,
    generate_slug,
    extract_domain,
    extract_year,
    save_json,
    RAW_DIR,
)


QUERY = """
SELECT DISTINCT
    ?company
    ?companyLabel
    ?companyDescription
    ?website
    ?founder
    ?founderLabel
    ?founderDescription
    ?industryLabel
    ?locationLabel
    ?inception
WHERE {
    {
        SELECT DISTINCT ?company ?founder ?website
            ?inception
        WHERE {
            ?company wdt:P17 wd:Q668 ;
                     wdt:P112 ?founder ;
                     wdt:P856 ?website ;
                     wdt:P571 ?inception .

            ?founder wdt:P31 wd:Q5 .

            FILTER(
                ?inception >=
                "2010-01-01T00:00:00Z"^^xsd:dateTime
            )
        }
        LIMIT 250
    }

    OPTIONAL {
        ?company wdt:P452 ?industry .
    }

    OPTIONAL {
        ?company wdt:P159 ?location .
    }

    SERVICE wikibase:label {
        bd:serviceParam wikibase:language "en" .
    }
}
"""


KEYWORDS = [
    "technology",
    "software",
    "artificial intelligence",
    "machine learning",
    "fintech",
    "financial technology",
    "e-commerce",
    "edtech",
    "education technology",
    "healthtech",
    "health technology",
    "internet",
    "digital",
    "startup",
    "saas",
    "cloud",
    "platform",
    "robotics",
    "logistics",
    "cybersecurity",
    "analytics",
]


def is_relevant(name, description, industry):
    text = " ".join(
        value or ""
        for value in [name, description, industry]
    ).lower()

    return any(keyword in text for keyword in KEYWORDS)


def fetch_startups():
    print("Fetching Indian companies from Wikidata...")

    rows = run_wikidata_query(QUERY)

    print(f"Retrieved {len(rows)} raw records.")

    with open(
        RAW_DIR / "wikidata_response.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(rows, file, indent=2)

    companies = {}

    for row in rows:

        company_name = get_value(row, "companyLabel")
        company_url = get_value(row, "company")
        description = get_value(
            row,
            "companyDescription",
        )

        website = get_value(row, "website")
        industry = get_value(row, "industryLabel")
        location = get_value(row, "locationLabel")

        founder_name = get_value(row, "founderLabel")
        founder_url = get_value(row, "founder")
        founder_bio = get_value(
            row,
            "founderDescription",
        )

        year = extract_year(
            get_value(row, "inception")
        )

        if not company_name or not website:
            continue

        if company_name.startswith("Q") and company_name[1:].isdigit():
            continue

        if not is_relevant(
            company_name,
            description,
            industry,
        ):
            continue

        domain = extract_domain(website)

        if not domain:
            continue

        if domain not in companies:

            companies[domain] = {
                "name": company_name,
                "slug": generate_slug(company_name),
                "description": clean_text(description),
                "website": website,
                "domain": domain,
                "industry": industry,
                "location": location,
                "country": "India",
                "founded_year": year,
                "tags": [],
                "tech_stack": [],
                "hiring_status": "unknown",
                "source_url": company_url,
                "source_name": "Wikidata",
                "founders": [],
            }

        if (
            founder_name
            and founder_url
            and not (
                founder_name.startswith("Q")
                and founder_name[1:].isdigit()
            )
        ):

            existing_founders = {
                founder["source_url"]
                for founder in companies[domain]["founders"]
            }

            if founder_url not in existing_founders:

                companies[domain]["founders"].append({
                    "name": founder_name,
                    "role": "Founder",
                    "bio": clean_text(founder_bio),
                    "education": [],
                    "experience": [],
                    "skills": [],
                    "interests": [],
                    "email_status": "unknown",
                    "source_url": founder_url,
                    "additional_sources": [
                        company_url,
                    ],
                })

    results = [
        company
        for company in companies.values()
        if company["founders"]
    ]

    if not results:
        print(
            "No suitable records found. "
            "Existing dataset has not been overwritten."
        )
        return

    results.sort(key=lambda company: company["name"])

    save_json(results, "startups.json")

    founder_count = sum(
        len(company["founders"])
        for company in results
    )

    print("\nData collection completed.")
    print(f"Companies: {len(results)}")
    print(f"Founders: {founder_count}")

    print("\nSample companies:")

    for company in results[:10]:
        print(
            f"- {company['name']} "
            f"({company['industry'] or 'Unknown industry'})"
        )


if __name__ == "__main__":
    fetch_startups()
