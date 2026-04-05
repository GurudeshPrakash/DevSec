import os

mock_data = {
    "ccpa": "The California Consumer Privacy Act (CCPA) requires businesses to provide consumers with notices regarding the categories of personal information collected, the purposes for which such information will be used, and the categories of third parties to whom the information is disclosed. Systems must implement clear opt-out mechanisms and data deletion flows.",
    "gdpr": "The General Data Protection Regulation (GDPR) enforces strict rules on data processing in the EU. Systems must ensure data minimization, purpose limitation, and strong encryption (AES-256) at rest and TLS 1.3 in transit. User consent is mandatory. Systems must implement the Right to be Forgotten and allow comprehensive data export.",
    "mitre": "MITRE ATT&CK framework highlights common attack vectors such as Initial Access via Phishing, Execution via Command-Line Interface, and Exfiltration Over Alternative Protocol. Defenses must include multi-factor authentication, endpoint detection and response (EDR), network segmentation, and strict API rate limiting to prevent credential stuffing.",
    "nist": "NIST Special Publication 800-53 establishes security and privacy controls for federal information systems. Key areas include Access Control (AC), Audit and Accountability (AU), and System and Communications Protection (SC). Applications must enforce least privilege, implement centralized audit logging, and utilize FIPS-validated cryptography.",
    "owasp": "The OWASP Top 10 lists the most critical web application security risks. Developers must prevent Injection by using parameterized queries. Broken Authentication must be mitigated with secure session management and MFA. Sensitive Data Exposure requires encryption. Insecure Design mandates threat modeling during development. Use automated tools for Dependency Check to find vulnerable components in CI/CD.",
    "pdpa": "The Personal Data Protection Act No. 9 of 2022 (Sri Lanka) regulates the processing of personal data. Consent is the primary lawful basis. Data controllers must report breaches to the Data Protection Authority within prescribed timeframes. Cross-border data transfers are restricted unless the destination has adequate data protection measures. Implement robust privacy-by-design principles."
}

def generate():
    for folder, content in mock_data.items():
        if os.path.exists(folder):
            path = os.path.join(folder, "rules.txt")
            with open(path, "w", encoding="utf-8") as f:
                f.write(content + "\n\n(Extrapolated for DevSec RAG test dataset.)\n")
                
    print("Mock rules successfully created.")

if __name__ == "__main__":
    generate()
