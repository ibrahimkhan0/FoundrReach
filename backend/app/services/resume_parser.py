
import re

import pymupdf


SKILL_ALIASES = {
    "Python": ["python"],
    "Java": ["java"],
    "C": ["c"],
    "C++": ["c++", "cpp"],
    "C#": ["c#"],
    "JavaScript": ["javascript"],
    "TypeScript": ["typescript"],
    "PHP": ["php"],
    "Go": ["golang", "go programming"],
    "Rust": ["rust"],
    "SQL": ["sql"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "React": ["react", "react.js", "reactjs"],
    "React Native": ["react native"],
    "Next.js": ["next.js", "nextjs"],
    "Node.js": ["node.js", "nodejs"],
    "Express.js": ["express.js", "expressjs"],
    "Angular": ["angular"],
    "Vue.js": ["vue.js", "vuejs"],
    "Tailwind CSS": ["tailwind", "tailwind css"],
    "FastAPI": ["fastapi"],
    "Django": ["django"],
    "Flask": ["flask"],
    "Spring Boot": ["spring boot"],
    "MongoDB": ["mongodb"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MySQL": ["mysql"],
    "SQLite": ["sqlite"],
    "Redis": ["redis"],
    "Firebase": ["firebase"],
    "Supabase": ["supabase"],
    "Git": ["git"],
    "GitHub": ["github"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure"],
    "Google Cloud": ["google cloud", "gcp"],
    "REST APIs": ["rest api", "restful api", "rest apis"],
    "GraphQL": ["graphql"],
    "Machine Learning": ["machine learning"],
    "Artificial Intelligence": ["artificial intelligence"],
    "Deep Learning": ["deep learning"],
    "NLP": ["nlp", "natural language processing"],
    "Computer Vision": ["computer vision"],
    "TensorFlow": ["tensorflow"],
    "PyTorch": ["pytorch"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "OpenCV": ["opencv"],
    "LangChain": ["langchain"],
    "LLMs": ["llm", "llms", "large language models"],
    "RAG": ["rag", "retrieval augmented generation"],
    "Figma": ["figma"],
    "Power BI": ["power bi"],
    "Tableau": ["tableau"],
    "Selenium": ["selenium"],
    "Playwright": ["playwright"],
    "Postman": ["postman"],
    "Linux": ["linux"],
}


SECTION_HEADERS = {
    "education": [
        "education",
        "academic background",
        "academic qualifications",
        "qualifications",
    ],
    "experience": [
        "experience",
        "work experience",
        "professional experience",
        "internships",
        "employment",
    ],
    "projects": [
        "projects",
        "personal projects",
        "academic projects",
        "technical projects",
    ],
    "skills": [
        "skills",
        "technical skills",
        "technical expertise",
        "technologies",
    ],
    "other": [
        "summary",
        "professional summary",
        "certifications",
        "achievements",
        "interests",
        "languages",
        "awards",
        "activities",
    ],
}


def extract_pdf_text(content: bytes) -> str:
    with pymupdf.open(
        stream=content,
        filetype="pdf",
    ) as document:

        if document.needs_pass:
            raise ValueError(
                "Password-protected PDFs are not supported."
            )

        if len(document) > 20:
            raise ValueError(
                "Resume must contain at most 20 pages."
            )

        text = "\n".join(
            page.get_text(sort=True)
            for page in document
        )

    text = text.strip()

    if not text:
        raise ValueError(
            "No readable text found. "
            "Please upload a text-based PDF "
            "or enter your details manually."
        )

    return text


def extract_skills(text: str) -> list[str]:
    found = []

    for skill, aliases in SKILL_ALIASES.items():
        for alias in aliases:

            pattern = (
                r"(?<![\w+#])"
                + re.escape(alias)
                + r"(?![\w+#])"
            )

            if re.search(
                pattern,
                text,
                re.IGNORECASE,
            ):
                found.append(skill)
                break

    return sorted(set(found))


def extract_sections(text: str) -> dict:
    sections = {
        "education": [],
        "experience": [],
        "projects": [],
        "skills": [],
        "other": [],
    }

    current_section = "other"

    for line in text.splitlines():

        line = line.strip()

        if not line:
            continue

        normalized = line.lower().rstrip(":").strip()

        detected_section = None

        for section, headings in SECTION_HEADERS.items():
            if normalized in headings:
                detected_section = section
                break

        if detected_section:
            current_section = detected_section
            continue

        sections[current_section].append(line)

    return sections


def parse_resume(content: bytes) -> dict:
    text = extract_pdf_text(content)
    sections = extract_sections(text)

    skills = extract_skills(
        "\n".join(sections["skills"])
        or text
    )

    # These are candidate facts, not independently
    # verified qualifications.
    # Users must review them before saving.

    return {
        "skills": skills,
        "education": sections["education"],
        "experience": sections["experience"],
        "projects": sections["projects"],
    }
