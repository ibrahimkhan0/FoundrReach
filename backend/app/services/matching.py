
import re

from app.models import Founder, Profile


INDUSTRY_ALIASES = {
    "artificial intelligence": [
        "artificial intelligence",
        "ai",
        "machine learning",
        "generative ai",
    ],
    "saas": [
        "saas",
        "software as a service",
    ],
    "fintech": [
        "fintech",
        "financial technology",
        "digital payments",
    ],
    "edtech": [
        "edtech",
        "education technology",
        "educational technology",
    ],
    "healthtech": [
        "healthtech",
        "health technology",
        "healthcare technology",
        "digital health",
    ],
    "e-commerce": [
        "e-commerce",
        "ecommerce",
        "online shopping",
    ],
    "developer tools": [
        "developer tools",
        "developer platform",
        "developer infrastructure",
    ],
    "cybersecurity": [
        "cybersecurity",
        "cyber security",
        "information security",
    ],
    "consumer technology": [
        "consumer technology",
        "consumer tech",
    ],
    "robotics": [
        "robotics",
        "robotic systems",
    ],
    "software": [
        "software",
        "software industry",
    ],
    "logistics": [
        "logistics",
        "supply chain",
    ],
}


SKILL_ALIASES = {
    "react": ["react", "reactjs", "react.js"],
    "node.js": ["node.js", "nodejs"],
    "next.js": ["next.js", "nextjs"],
    "javascript": ["javascript", "js"],
    "typescript": ["typescript"],
    "python": ["python"],
    "postgresql": ["postgresql", "postgres"],
    "machine learning": ["machine learning", "ml"],
    "artificial intelligence": [
        "artificial intelligence",
        "ai",
    ],
    "scikit-learn": ["scikit-learn", "sklearn"],
}


LOCATION_ALIASES = {
    "bengaluru": ["bengaluru", "bangalore"],
    "gurugram": ["gurugram", "gurgaon"],
    "delhi ncr": [
        "delhi",
        "new delhi",
        "noida",
        "gurugram",
        "gurgaon",
        "faridabad",
        "ghaziabad",
    ],
    "mumbai": ["mumbai", "bombay"],
}


TECHNICAL_ROLE_TERMS = [
    "software",
    "developer",
    "engineer",
    "data scientist",
    "data analyst",
    "devops",
    "full stack",
    "full-stack",
    "frontend",
    "backend",
]


def normalize(value) -> str:
    return " ".join(
        str(value or "").lower().split()
    )


def flatten(values) -> str:
    if isinstance(values, list):
        return " ".join(
            normalize(value)
            for value in values
        )

    return normalize(values)


def contains_term(text: str, term: str) -> bool:
    term = normalize(term)

    if not term:
        return False

    pattern = (
        r"(?<![\w+#])"
        + re.escape(term)
        + r"(?![\w+#])"
    )

    return bool(re.search(pattern, text))


def find_industry_matches(
    profile: Profile,
    founder: Founder,
) -> list[str]:

    startup = founder.startup

    company_text = " ".join([
        normalize(startup.industry),
        normalize(startup.description),
        flatten(startup.tags),
    ])

    matches = []

    for industry in profile.preferred_industries or []:

        aliases = INDUSTRY_ALIASES.get(
            normalize(industry),
            [normalize(industry)],
        )

        if any(
            contains_term(company_text, alias)
            for alias in aliases
        ):
            matches.append(industry)

    return matches


def find_skill_matches(
    profile: Profile,
    founder: Founder,
) -> list[str]:

    technical_text = " ".join([
        flatten(founder.skills),
        flatten(founder.startup.tech_stack),
    ])

    matches = []

    for skill in profile.skills or []:

        aliases = SKILL_ALIASES.get(
            normalize(skill),
            [normalize(skill)],
        )

        if any(
            contains_term(technical_text, alias)
            for alias in aliases
        ):
            matches.append(skill)

    return matches


def find_education_match(
    profile: Profile,
    founder: Founder,
) -> bool:

    university = normalize(profile.university)

    if not university:
        return False

    founder_education = flatten(
        founder.education
    )

    return contains_term(
        founder_education,
        university,
    )


def find_interest_matches(
    profile: Profile,
    founder: Founder,
) -> list[str]:

    founder_interests = flatten(
        founder.interests
    )

    return [
        interest
        for interest in profile.interests or []
        if contains_term(
            founder_interests,
            interest,
        )
    ]


def find_location_match(
    profile: Profile,
    founder: Founder,
) -> str | None:

    startup = founder.startup

    company_location = normalize(
        startup.location
    )

    for location in profile.preferred_locations or []:

        preferred = normalize(location)

        if (
            preferred == "anywhere in india"
            and normalize(startup.country) == "india"
        ):
            return location

        aliases = LOCATION_ALIASES.get(
            preferred,
            [preferred],
        )

        if any(
            contains_term(company_location, alias)
            for alias in aliases
        ):
            return location

    return None


def has_relevant_founder_role(
    profile: Profile,
    founder: Founder,
) -> bool:

    preferred_roles = flatten(
        profile.preferred_roles
    )

    founder_role = normalize(
        founder.role
    )

    technical_candidate = any(
        contains_term(preferred_roles, term)
        for term in TECHNICAL_ROLE_TERMS
    )

    technical_founder = any(
        contains_term(founder_role, term)
        for term in [
            "cto",
            "chief technology officer",
            "technical co-founder",
            "technical founder",
            "head of engineering",
        ]
    )

    return technical_candidate and technical_founder


def calculate_match(
    profile: Profile,
    founder: Founder,
) -> dict:

    breakdown = {
        "industry": 0,
        "skills": 0,
        "education": 0,
        "interests": 0,
        "location": 0,
        "founder_role": 0,
    }

    reasons = []

    # Industry: maximum 30 points
    industries = find_industry_matches(
        profile,
        founder,
    )

    if industries:
        breakdown["industry"] = 30

        reasons.append(
            "Company aligns with your preferred industries: "
            + ", ".join(industries)
        )

    # Skills: maximum 25 points
    skills = find_skill_matches(
        profile,
        founder,
    )

    if skills:
        breakdown["skills"] = min(
            len(skills) * 5,
            25,
        )

        reasons.append(
            "Relevant technical skills: "
            + ", ".join(skills)
        )

    # Education: maximum 20 points
    if find_education_match(profile, founder):

        breakdown["education"] = 20

        reasons.append(
            f"Shared university: {profile.university}"
        )

    # Interests: maximum 10 points
    interests = find_interest_matches(
        profile,
        founder,
    )

    if interests:
        breakdown["interests"] = min(
            len(interests) * 5,
            10,
        )

        reasons.append(
            "Shared professional interests: "
            + ", ".join(interests)
        )

    # Location: maximum 10 points
    location = find_location_match(
        profile,
        founder,
    )

    if location:
        breakdown["location"] = 10

        reasons.append(
            f"Matches your location preference: {location}"
        )

    # Founder role: maximum 5 points
    if has_relevant_founder_role(profile, founder):

        breakdown["founder_role"] = 5

        reasons.append(
            "Technical founder relevant to your career goals"
        )

    score = sum(breakdown.values())

    return {
        "match_score": score,
        "match_reasons": reasons,
        "matched_skills": skills,
        "matched_industries": industries,
        "score_breakdown": breakdown,
    }
