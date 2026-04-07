import json
import random

project_types = [
    "Web Application", "REST API", "Mobile Backend",
    "Cloud Service", "Microservices Platform",
    "E-Commerce System", "Healthcare System",
    "Banking System", "IoT Backend", "SaaS Platform"
]
tech_stacks = ["React", "Node.js", "Django", "Java", "Python/FastAPI", "Ruby on Rails", "Go", "Vue.js", "Angular", "Spring Boot"]
features = ["login", "payment gateway", "profile management", "document upload", "messaging system", "dashboard", "search functionality", "checkout", "shopping cart", "admin panel"]
countries = ["Sri Lanka", "EU", "USA", "UK", "Canada", "Australia", "India", "Singapore"]

jurisdiction_laws = {
    "Sri Lanka": "Personal Data Protection Act No. 9 of 2022",
    "EU": "GDPR",
    "USA": "CCPA and varying state laws",
    "UK": "UK GDPR and Data Protection Act 2018",
    "Canada": "PIPEDA",
    "Australia": "Privacy Act 1988",
    "India": "Digital Personal Data Protection Act 2023",
    "Singapore": "PDPA"
}

def generate_dataset(num_samples=250):
    dataset = []
    
    for _ in range(num_samples):
        ptype = random.choice(project_types)
        stack = random.choice(tech_stacks)
        feat = random.choice(features)
        country = random.choice(countries)
        
        instruction = f"Generate a secure development prompt for a {ptype} project using {stack} for the {feat} feature. Ensure it complies with {country} regulations."
        
        # Following strictly the template from user
        output = f"""Title: Secure Development Prompt

Prompt:
"Develop a {stack} implementation for {feat} with the following mandatory requirements:

Security Requirements:
- Apply OWASP secure coding principles
- Enforce strict input validation and sanitization
- Implement authentication and authorization
- Protect against injection attacks
- Use secure session management
- Implement proper error handling without sensitive data leakage

Compliance Requirements:
- Enforce {country}-specific data protection laws ({jurisdiction_laws[country]})
- Apply data minimization principles
- Encrypt sensitive data at rest and in transit
- Implement access control and audit logging

Best Practices:
- Secure logging strategy
- Dependency vulnerability management
- Secure configuration and secrets management
" """
        
        dataset.append({
            "instruction": instruction,
            "input": "",
            "output": output
        })
        
    with open("devsec_dataset.jsonl", "w", encoding="utf-8") as f:
        for item in dataset:
            f.write(json.dumps(item) + "\n")
            
    print(f"Generated {num_samples} samples in devsec_dataset.jsonl")

if __name__ == "__main__":
    generate_dataset()
