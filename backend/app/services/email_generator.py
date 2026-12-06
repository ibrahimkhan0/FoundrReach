
import re

from app.models import Profile, Founder

from app.services.matching import calculate_match


def clean_text(value) -> str:

    return " ".join(
        str(value or "").split()
    )


def shorten(value, max_length=220) -> str:

    text = clean_text(value)

    if len(text) <= max_length:
        return text

    return (
        text[:max_length]
        .rsplit(" ", 1)[0]
        .rstrip(".,;:")
        + "..."
    )


def unique_strings(values) -> list[str]:

    result = []

    for value in values or []:

        if not isinstance(value, str):
            continue

        text = clean_text(value)

        if text and text not in result:
            result.append(text)

    return result


def choose_variant(
    options: list[str],
    variant: int,
) -> str:

    return options[
        variant % len(options)
    ]


def choose_project(
    profile: Profile,
    matched_skills: list[str],
) -> str | None:

    projects = unique_strings(
        profile.projects
    )

    if not projects:
        return None

    def project_score(project):

        text = project.lower()

        return sum(
            bool(
                re.search(
                    r"(?<![\w+#])"
                    + re.escape(skill.lower())
                    + r"(?![\w+#])",
                    text,
                )
            )
            for skill in matched_skills
        )

    projects.sort(
        key=project_score,
        reverse=True,
    )

    return shorten(
        projects[0],
        240,
    )


def generate_email(
    profile: Profile,
    founder: Founder,
    user_name: str,
    purpose: str,
    tone: str,
    additional_context: str = "",
    variant: int = 0,
) -> dict:

    startup = founder.startup

    match = calculate_match(
        profile,
        founder,
    )

    name = clean_text(user_name) or "Candidate"

    first_name = (
        clean_text(founder.name).split()[0]
        if clean_text(founder.name)
        else "there"
    )

    company = clean_text(
        startup.name
    )

    roles = unique_strings(
        profile.preferred_roles
    )

    preferred_role = (
        roles[0]
        if roles
        else "software engineering"
    )

    skills = unique_strings(
        profile.skills
    )

    matched_skills = unique_strings(
        match.get("matched_skills", [])
    )

    matched_industries = unique_strings(
        match.get("matched_industries", [])
    )

    professional_domains = unique_strings(
        match.get(
            "matched_professional_domains",
            [],
        )
    )

    selected_skills = (
        matched_skills[:4]
        if matched_skills
        else skills[:4]
    )

    project = choose_project(
        profile,
        matched_skills or selected_skills,
    )

    context_used = []

    # Greeting

    greeting = f"Hi {first_name},"

    if tone == "professional":
        greeting = f"Hello {first_name},"

    # Introduction

    if purpose == "internship":

        introduction = choose_variant([
            (
                f"I'm {name}, and I'm exploring "
                f"internship opportunities in "
                f"{preferred_role}."
            ),
            (
                f"My name is {name}. I'm reaching "
                f"out to explore internship opportunities "
                f"with your team at {company}."
            ),
        ], variant)

        subject_options = [
            f"Internship enquiry at {company}",
            f"Exploring internship opportunities at {company}",
            f"{preferred_role} internship enquiry",
        ]

    elif purpose == "full_time":

        introduction = choose_variant([
            (
                f"I'm {name}, and I'm exploring "
                f"full-time opportunities in "
                f"{preferred_role}."
            ),
            (
                f"My name is {name}. I'm interested "
                f"in contributing to the team at "
                f"{company} in a full-time role."
            ),
        ], variant)

        subject_options = [
            f"Exploring full-time opportunities at {company}",
            f"{preferred_role} opportunities at {company}",
            f"Introduction - {name}",
        ]

    else:

        introduction = (
            f"I'm {name}, with an interest in "
            f"{preferred_role}. I'm reaching out "
            f"to connect and learn more about your work."
        )

        subject_options = [
            f"Connecting with you about {company}",
            f"A quick introduction - {name}",
            f"Interested in your work at {company}",
        ]

    # Personalised founder and company connection

    personalisation = []

    if match["score_breakdown"].get(
        "education", 0
    ) > 0:

        university = clean_text(
            profile.university
        )

        personalisation.append(
            f"I noticed that we share an educational "
            f"connection through {university}."
        )

        context_used.append({
            "type": "shared_education",
            "value": university,
        })

    if matched_industries:

        industry = matched_industries[0]

        personalisation.append(
            f"{company} caught my attention because "
            f"of my interest in {industry}."
        )

        context_used.append({
            "type": "industry_alignment",
            "value": industry,
        })

    if professional_domains:

        domain = professional_domains[0]

        personalisation.append(
            f"Your background in {domain} "
            f"particularly interests me."
        )

        context_used.append({
            "type": "professional_background",
            "value": domain,
        })

    if not personalisation:

        personalisation.append(
            f"I came across your profile in my "
            f"research into {company} and wanted "
            f"to introduce myself."
        )

    # Candidate qualifications

    qualification_parts = []

    if selected_skills:

        skill_text = ", ".join(
            selected_skills
        )

        qualification_parts.append(
            f"My technical background includes "
            f"{skill_text}."
        )

        context_used.append({
            "type": "candidate_skills",
            "value": selected_skills,
        })

    if project and tone != "concise":

        qualification_parts.append(
            f"One of my projects includes: {project}"
        )

        context_used.append({
            "type": "candidate_project",
            "value": project,
        })

    # Additional user-provided context

    extra = clean_text(
        additional_context
    )

    if extra:

        qualification_parts.append(extra)

        context_used.append({
            "type": "user_provided_context",
            "value": extra,
        })

    # Call to action

    if purpose == "networking":

        closing_options = [
            (
                "I'd appreciate the opportunity "
                "to connect and learn from your experience."
            ),
            (
                "Would you be open to a brief "
                "conversation sometime?"
            ),
        ]

    elif purpose == "internship":

        closing_options = [
            (
                "I'd love to explore whether there "
                "are any relevant internship opportunities "
                "with your team."
            ),
            (
                "If your team is open to interns, "
                "I'd appreciate the opportunity "
                "to have a brief conversation."
            ),
        ]

    else:

        closing_options = [
            (
                "I'd appreciate the opportunity "
                "to discuss whether my background "
                "could be relevant to your team."
            ),
            (
                "Would you be open to discussing "
                "any suitable opportunities at your company?"
            ),
        ]

    closing = choose_variant(
        closing_options,
        variant,
    )

    if tone == "friendly":

        closing += (
            " Thanks for taking the time to read this!"
        )

    elif tone == "professional":

        closing += (
            " Thank you for your time and consideration."
        )

    # Portfolio links

    links = []

    if profile.github_url:

        links.append(
            f"GitHub: {profile.github_url}"
        )

    if profile.portfolio_url:

        links.append(
            f"Portfolio: {profile.portfolio_url}"
        )

    elif profile.linkedin_url:

        links.append(
            f"LinkedIn: {profile.linkedin_url}"
        )

    # Assemble email

    paragraphs = [
        greeting,
        introduction,
        " ".join(
            personalisation[:2]
            if tone == "concise"
            else personalisation
        ),
    ]

    if qualification_parts:

        paragraphs.append(
            " ".join(qualification_parts)
        )

    paragraphs.append(closing)

    signoff = (
        "Thanks,"
        if tone == "friendly"
        else "Best regards,"
    )

    signature = f"{signoff}\n{name}"

    if links:

        signature += (
            "\n" + "\n".join(links)
        )

    paragraphs.append(signature)

    body = "\n\n".join(
        paragraph
        for paragraph in paragraphs
        if paragraph
    )

    return {
        "founder_id": founder.id,

        "subject": choose_variant(
            subject_options,
            variant,
        ),

        "body": body,

        "match_score": match["match_score"],

        "personalisation_context": {
            "generator": "rule_based_v1",
            "purpose": purpose,
            "tone": tone,
            "match_reasons": match["match_reasons"],
            "context_used": context_used,
            "founder_source": founder.source_url,
            "company_source": startup.source_url,
        },
    }
