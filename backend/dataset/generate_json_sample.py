import json
import random
import os

OUTPUT_FILE = "devsec_sample.json"
NUM_SAMPLES = 50  # Generating a small sample of 50 records for upload/testing

project_types = [
    "Web Application", "REST API", "Mobile Backend",
    "Cloud Service", "Microservices Platform",
    "E-Commerce System", "Healthcare System",
    "Banking System", "IoT Backend", "SaaS Platform"
]

tech_stacks = [
    "React", "Node.js", "Django", "Flask",
    "Java Spring Boot", "ASP.NET Core",
    "React + Node.js", "Vue + Node.js",
    "FastAPI", "Go", "Laravel", "Ruby on Rails",
    "Kotlin Backend", "Next.js", "Express.js"
]

features = [
    "user login", "user registration", "password reset",
    "payment processing", "profile management",
    "file upload", "session handling",
    "API authentication", "role-based access control",
    "admin dashboard", "audit logging",
    "report generation", "search feature",
    "notification service", "data export",
    "rate limiting", "fraud detection",
    "access token rotation", "account recovery",
    "secure configuration", "multi-factor authentication",
    "API gateway", "billing module",
    "data anonymization", "backup and restore"
]

countries = {
    "Sri Lanka": ("Sri Lanka PDPA", "data minimization, secure storage, access control"),
    "EU": ("GDPR", "lawful processing, consent management, encryption"),
    "USA": ("CCPA", "data usage limitation, privacy protection"),
    "UK": ("UK GDPR", "data protection, accountability"),
    "Singapore": ("PDPA Singapore", "purpose limitation, data security")
}

security_profiles = [
    "OWASP authentication and session management",
    "OWASP API security top 10",
    "input validation and sanitization",
    "secure error handling",
    "encryption at rest and in transit",
    "protection against injection attacks",
    "secure dependency management",
    "audit logging and monitoring",
    "rate limiting and abuse prevention",
    "secure configuration and secrets management"
]

prompt_templates = [
    "Develop a secure AI coding prompt for a {tech} {project} implementing {feature}.",
    "Generate a security-focused prompt for {feature} in a {project} using {tech}.",
    "Create a compliance-aware AI prompt for {tech}-based {project} with {feature}.",
    "Produce a secure development prompt enforcing best practices for {feature}.",
    "Design a legally compliant AI coding prompt for {project} using {tech}.",
    "Generate a hardened prompt emphasizing security and compliance for {feature}.",
    "Create a production-grade secure prompt for a {tech} {project}.",
    "Build a policy-enforced AI prompt for {feature} in {project}.",
    "Generate a defensive coding prompt for {tech} systems.",
    "Create a regulatory-compliant secure AI prompt.",
    "Design a zero-trust oriented development prompt.",
    "Generate a secure-by-design AI coding prompt."
]

def generate_entry():
    project = random.choice(project_types)
    tech = random.choice(tech_stacks)
    feature = random.choice(features)
    country = random.choice(list(countries.keys()))
    law, compliance = countries[country]

    instruction = f"Generate a secure prompt for a {project} using {tech} that implements {feature} deployed in {country}."

    template = random.choice(prompt_templates)

    output = (
        template.format(tech=tech, project=project, feature=feature)
        + f" Enforce {random.choice(security_profiles)}, "
        + f"{random.choice(security_profiles)}, and "
        + f"{random.choice(security_profiles)}. "
        + f"Ensure compliance with {law} by applying {compliance}. "
        + "Include encryption, role-based access control, secure logging, "
        + "dependency vulnerability checks, and safe error handling."
    )

    return {
        "instruction": instruction,
        "input": "",
        "output": output
    }

dataset = []
for _ in range(NUM_SAMPLES):
    dataset.append(generate_entry())

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    # Save as a standard formatted JSON array
    json.dump(dataset, f, indent=4, ensure_ascii=False)

print(f"✅ Generated a small {NUM_SAMPLES}-record JSON sample at {OUTPUT_FILE}")
