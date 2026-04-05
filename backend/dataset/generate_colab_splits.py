import json
import random
import os

OUTPUT_DIR = "colab_datasets"
NUM_BATCHES = 5
SAMPLES_PER_BATCH = 200

# We will also create a train/val split structure, which is very common for Google Colab
SPLITS = {"train": 800, "val": 150, "test": 50}

os.makedirs(OUTPUT_DIR, exist_ok=True)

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

print("Generating Colab-ready dataset splits (train, val, test)...")

for split_name, count in SPLITS.items():
    split_dir = os.path.join(OUTPUT_DIR, split_name)
    os.makedirs(split_dir, exist_ok=True)
    
    dataset = [generate_entry() for _ in range(count)]
    
    file_path = os.path.join(split_dir, f"{split_name}_data.json")
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(dataset, f, indent=4, ensure_ascii=False)
        
    print(f"✅ Created {split_name} split: {file_path} ({count} samples)")

print("\nGenerating Colab-ready batched data folders...")

for i in range(1, NUM_BATCHES + 1):
    batch_dir = os.path.join(OUTPUT_DIR, f"batch_{i}")
    os.makedirs(batch_dir, exist_ok=True)
    
    dataset = [generate_entry() for _ in range(SAMPLES_PER_BATCH)]
    
    file_path = os.path.join(batch_dir, "dataset.json")
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(dataset, f, indent=4, ensure_ascii=False)
        
    print(f"✅ Created batch folder: {file_path} ({SAMPLES_PER_BATCH} samples)")

print("\n🎉 All Colab datasets are generated and separated into distinct folders!")
