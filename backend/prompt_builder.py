from typing import List, Dict, Tuple


# SECTION 1: JURISDICTION MAP
# Covers: Canada, Sri Lanka, UK, EU, India, USA, Australia, Singapore

JURISDICTION_MAP: Dict[str, Dict] = {
    "Canada": {
        "law": "PIPEDA + Proposed Bill C-27 (Digital Charter Implementation Act — CPPA/AIDA)",
        "key_requirements": [
            "Mandated 'Privacy by Design' as a legal requirement under proposed CPPA.",
            "Algorithm transparency: Disclose use of AI systems for significant decisions (AIDA compliance).",
            "Obtain meaningful, informed consent; strictly limit data collection to stated purposes.",
            "Mandatory breach notification to OPC and affected individuals for significant harm risk.",
            "Right to Data Portability and Right to Deletion (Erasure) for all Canadian citizens.",
            "Adhere to ITSP.40.062 (Baseline Cyber Security Architecture for Small and Medium Organizations)."
        ],
        "encryption": "AES-256 for data-at-rest, TLS 1.3 for data-in-motion (FIPS 140-3 validated).",
        "breach_window": "Report to OPC 'as soon as feasible' once breach is identified."
    },
    "Sri Lanka": {
        "law": "Personal Data Protection Act No. 9 of 2022 (Sri Lanka PDPA)",
        "key_requirements": [
            "Consent must be 'freely given, specific, informed and unambiguous' (Section 6).",
            "Data Protection Impact Assessments (DPIAs) mandatory for high-risk automated processing.",
            "Appoint a qualified Data Protection Officer (DPO) and register with the Authority.",
            "Restrict cross-border data transfers unless destination ensures an adequate level of protection.",
            "Adherence to SL-CERT Baseline Security Standards for information systems.",
            "Implementation of Section 12 (Security measures) — must prevent loss, access, or destruction.",
            "Maintain comprehensive logs for all processing activities for audit by the Authority."
        ],
        "encryption": "AES-256 at rest, TLS 1.3 in transit.",
        "breach_window": "Notify Authority within the statutory 72-hour period."
    },
    "UK": {
        "law": "UK GDPR + Data Protection Act 2018 + PSTI Act (Consumer IoT Security)",
        "key_requirements": [
            "Demonstrate compliance with 'Cyber Essentials Plus' technical controls.",
            "PSTI Act: No default passwords; unique credentials mandatory for all accounts.",
            "Maintain a clear Vulnerability Disclosure Policy (VDP) for public reporting.",
            "Strict adherence to PECR (Privacy and Electronic Communications Regulations).",
            "Mandatory DPIAs for large-scale monitoring or public area surveillance.",
            "Appoint a UK-based representative if processing high volumes of UK citizen data from abroad.",
            "Implementation of ICO-prescribed transparency for Automated Decision Making (ADM)."
        ],
        "encryption": "AES-256 at rest, TLS 1.3 in transit.",
        "breach_window": "Strict 72-hour notification to the Information Commissioner's Office (ICO)."
    },
    "EU": {
        "law": "EU GDPR Article 32 + NIS2 Directive + DORA (Financial Resilience) + EU AI Act",
        "key_requirements": [
            "NIS2: Implement mandatory supply chain security and risk management measures.",
            "DORA: Ensure digital operational resilience via ICT risk management and incident reporting.",
            "EU AI Act: Classify AI risk level (Unacceptable, High, Limited, Minimal) and implement controls.",
            "Pseudonymisation and encryption of personal data as standard technical measures (Article 32).",
            "Mandatory breach notification to supervisory authority and affected subjects (Article 33/34).",
            "Establish technical processes to verify, assess, and evaluate the effectiveness of TOMs.",
            "Data Sovereignty: Ensure all processing remains within EEA/EU unless SCCs are in place."
        ],
        "encryption": "AES-256 at rest, TLS 1.3 in transit.",
        "breach_window": "72 hours to Lead Supervisory Authority notification."
    },
    "India": {
        "law": "Digital Personal Data Protection (DPDP) Act 2023 + CERT-In Cybersecurity Directions",
        "key_requirements": [
            "Data processed only for a 'lawful purpose' with specific, informed, unconditional consent.",
            "Appoint a Consent Manager and a Data Protection Officer (DPO) in India.",
            "Data Principals have rights of correction, completion, and erasure of personal data.",
            "CERT-In: Report cyber incidents within 6 hours of discovery for critical infrastructure.",
            "Maintain logs of all ICT systems and provide them to CERT-In on request.",
            "Significant Data Fiduciaries must conduct periodic Data Audits and DPIAs.",
            "Strict limitations on transferring data to restricted foreign jurisdictions."
        ],
        "encryption": "AES-256 at rest, TLS 1.3 in transit.",
        "breach_window": "Report to Data Protection Board (DPBI) and CERT-In (6 hours for major incidents)."
    },
    "USA": {
        "law": "NIST CSF 2.0 + SOC2 Type II + PCI DSS v4.0 + HIPAA (PHI Protection) + FedRAMP",
        "key_requirements": [
            "NIST CSF 2.0: Prioritize the 'Govern' function — establish and monitor risk strategy.",
            "SOC2: Enforce strict logical access controls and immutable audit trails (Common Criteria).",
            "PCI DSS v4.0: Implement multi-factor authentication (MFA) for all access to CDE.",
            "HIPAA: Protect Protected Health Information (PHI) with encryption and BAA agreements.",
            "CCPA/CPRA: Honoring user requests for access, deletion, and opt-out of data sharing.",
            "Zero Trust Architecture (ZTA): Enforce identity-based perimeter security.",
            "CMMC 2.0 (if Defense related): Implement strict Level 2/3 controls (NIST SP 800-171)."
        ],
        "encryption": "FIPS 140-3 validated AES-256 at rest, TLS 1.3 in transit.",
        "breach_window": "HIPAA: 60 days. State laws: Usually 30-45 days. Major breaches: Immediate report."
    },
    "Australia": {
        "law": "Privacy Act 1988 + Security of Critical Infrastructure (SOCI) Act + ASD Essential Eight",
        "key_requirements": [
            "ASD Essential Eight: Mandatory MFA, Application Control, and Patching.",
            "SOCI Act: Implement Risk Management Program for critical assets and services.",
            "APP 11: Implement technical controls to prevent misuse, interference, loss, and unauthorized access.",
            "Notifiable Data Breaches (NDB) scheme: Mandatory report to OAIC for 'eligible' breaches.",
            "Restrict cross-border data disclosure under APP 8 criteria.",
            "Regular independent security audits for SOC2 or IRAP (Information Security Registered Assessors) parity."
        ],
        "encryption": "AES-256 at rest, TLS 1.3 in transit.",
        "breach_window": "Notification to OAIC 'as soon as practicable' for eligible data breaches."
    },
    "Singapore": {
        "law": "Personal Data Protection Act 2012 (Singapore PDPA) + MAS TRM Guidelines",
        "key_requirements": [
            "MAS TRM: Enforce strict technology risk management for financial/critical systems.",
            "PDPA 2012: Ensure mandatory Data Breach Notification to PDPC within 3 calendar days.",
            "Appointment of a Data Protection Officer (DPO) is legally required and must be public.",
            "Purpose Limitation: Data collection and use must be strictly for consented purposes.",
            "Access Control: MFA mandatory for all sensitive system and data access points.",
            "Regular Vulnerability Assessment and Penetration Testing (VAPT) required annually.",
            "Ensure data portability for consumers (Right to Data Portability)."
        ],
        "encryption": "AES-256 at rest, TLS 1.3 in transit.",
        "breach_window": "3 calendar days to PDPC after determining it is a notifiable breach."
    }

}

UNIVERSAL_LAW = {
    "law": "Global Security Best Practices (OWASP Top 10 + NIST SP 800-53 + MITRE ATT&CK)",
    "key_requirements": [
        "OWASP A01 – Broken Access Control: Deny by default; enforce Principle of Least Privilege.",
        "OWASP A02 – Cryptographic Failures: AES-256 at rest, TLS 1.3 in transit — no MD5/SHA1.",
        "OWASP A03 – Injection: Parameterized queries only; sanitize all input with strict allowlists.",
        "OWASP A04 – Insecure Design: Threat model every feature before coding.",
        "OWASP A05 – Security Misconfiguration: No default credentials; disable unused ports/services.",
        "OWASP A06 – Vulnerable Components: Automate dependency scanning in CI/CD.",
        "OWASP A07 – Auth Failures: MFA mandatory; bcrypt/Argon2 for passwords; session expiry.",
        "OWASP A08 – Integrity Failures: Verify integrity of all CI/CD pipeline components.",
        "OWASP A09 – Logging & Monitoring Failures: Centralized logging; alert on anomalies.",
        "OWASP A10 – SSRF: Validate and sanitize all server-side URL inputs.",
        "MITRE ATT&CK Defenses: MFA, EDR, network segmentation, API rate limiting (credential stuffing).",
        "NIST AC/AU/SC: Least privilege, centralized audit logs, FIPS-validated crypto."
    ],
    "encryption": "AES-256 at rest, TLS 1.3 in transit.",
    "breach_window": "Notify relevant authorities per applicable jurisdiction."
}

# SECTION 2: PLATFORM SHIELDS
# Grounded in OWASP, NIST, and mobile/API/desktop security standards

PLATFORM_SHIELDS: Dict[str, Dict] = {
    "Mobile": {
        "name": "MOBILE SHIELD",
        "directives": [
            "KeyStore (Android) / Keychain (iOS) for all cryptographic key storage — NEVER hardcode secrets.",
            "Biometric authentication + PIN fallback using BiometricPrompt / LocalAuthentication APIs.",
            "SQLCipher AES-256 for local database encryption.",
            "Certificate Pinning via TrustKit (iOS) or OkHttp CertificatePinner (Android) to prevent MitM.",
            "Root/Jailbreak detection at runtime — refuse to start in compromised environment.",
            "Obfuscate code with ProGuard (Android) / Bitcode stripping (iOS).",
            "Implement MASVS-RESILIENCE: anti-tampering checks on critical code paths.",
            "Strip all debug logs and sensitive data from production builds.",
            "Enforce App Transport Security (ATS) / Network Security Config — no cleartext traffic.",
            "Implement token refresh with short-lived JWT access tokens (15 min) + long-lived refresh tokens."
        ],
        "libraries": "TrustKit, OkHttp, SQLCipher, BiometricPrompt, Alamofire (pinned)"
    },
    "API": {
        "name": "API SHIELD",
        "directives": [
            "OAuth 2.0 + PKCE — mandatory for all public-facing API clients; no Implicit Flow.",
            "Mutual TLS (mTLS) enforcement for service-to-service internal communication.",
            "OpenAPI/JSON Schema validation on every request — reject malformed payloads with 400.",
            "Rate limiting: sliding window per IP and per user-token (e.g., 100 req/min/user).",
            "API versioning mandatory — deprecate insecure endpoints, never silently break contracts.",
            "Helmet.js (Node) / security middleware (FastAPI) for secure HTTP headers.",
            "CORS: explicit allowlist of trusted origins only — no wildcard (*) in production.",
            "Input sanitization: joi (Node), Pydantic (Python) — reject undeclared fields.",
            "Idempotency keys on all payment/mutation endpoints to prevent duplicate transactions.",
            "API Gateway: enforce per-key quotas, log all 4xx/5xx responses to SIEM."
        ],
        "libraries": "helmet, joi, express-rate-limit, pydantic, python-jose, authlib"
    },
    "Desktop": {
        "name": "DESKTOP SHIELD",
        "directives": [
            "Extended Validation (EV) Code Signing on all distributed binaries — reject unsigned code.",
            "DPAPI (Windows) / Keychain (macOS) / libsecret (Linux) for secure credential storage.",
            "Memory isolation: wipe cryptographic keys from memory immediately after use (SecureZeroMemory).",
            "Auto-updater integrity enforcement: verify digital signature on every update package.",
            "Disable developer tools and console in production Electron/Tauri builds.",
            "Implement ASLR + DEP/NX enforcement — not disabled by compiler flags.",
            "Sandbox main process from renderer process (Electron: contextIsolation + sandbox: true).",
            "CSP for Electron webContents: restrict eval() and inline scripts.",
            "Log application integrity failures to centralized audit store.",
            "Enforce OS-level firewall rules — application communicates only on declared ports."
        ],
        "libraries": "electron-builder (signed), Tauri, keytar, node-keytar, SecureZeroMemory (C/C++)"
    },
    "Web": {
        "name": "WEB SHIELD",
        "directives": [
            "Content Security Policy (CSP) Level 3 strict-dynamic: `script-src 'nonce-{random}' 'strict-dynamic'`.",
            "Subresource Integrity (SRI): integrity hash on every external script/stylesheet.",
            "HttpOnly + Secure + SameSite=Strict cookies for all session tokens.",
            "HSTS: `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`.",
            "X-Frame-Options: DENY + frame-ancestors 'none' (CSP) to prevent clickjacking.",
            "X-Content-Type-Options: nosniff on all responses.",
            "Referrer-Policy: no-referrer-when-downgrade or stricter.",
            "CSRF protection: double-submit cookie or synchronizer token pattern on all state-mutating endpoints.",
            "DOM-based XSS prevention: use textContent, never innerHTML with user data.",
            "Dependency lock files (package-lock.json / yarn.lock) checked into VCS and verified in CI."
        ],
        "libraries": "helmet, csurf (or csp-nonce), express-validator, DOMPurify (client), hpp"
    },
    "Cloud/Infra": {
        "name": "INFRASTRUCTURE SHIELD",
        "directives": [
            "Terraform: State file encryption at rest (S3 + KMS) and state locking (DynamoDB).",
            "Kubernetes: Network policies for pod-to-pod isolation; no privileged containers.",
            "Secrets Management: Vault/AWS Secrets Manager integration — NO plain text environment variables.",
            "Docker: Multi-stage builds; non-root user execution; specific version tagging (no 'latest').",
            "AWS: IAM Roles for EC2/EKS using Least Privilege (PoLP); VPC Flow Logs enabled.",
            "Scan containers with Trivy/Grype in the pipeline before image push.",
            "Enable AWS GuardDuty and Security Hub for real-time anomaly detection."
        ],
        "libraries": "Terraform, Kubernetes (Kubectl/Helm), Docker, AWS CLI, Trivy, Vault"
    }
}


# SECTION 3: FEATURE-SPECIFIC SECURITY RULES
# Extracted from security_knowledge.json + OWASP/NIST dataset

FEATURE_PROTOCOLS: Dict[str, str] = {
    "login": (
        "AUTH PROTOCOL: Bcrypt (cost≥12) or Argon2id for password hashing. "
        "Progressive back-off on failed attempts (OWASP MASVS-AUTH). "
        "MFA mandatory for admin; optional but encouraged for users. "
        "JWT: short-lived access tokens (15min), HttpOnly refresh token cookie. "
        "Never expose user enumeration via login error messages."
    ),
    "auth": (
        "AUTH PROTOCOL: Bcrypt (cost≥12) or Argon2id for password hashing. "
        "MFA via TOTP (RFC 6238) or WebAuthn/FIDO2. "
        "Session invalidation on logout — revoke token server-side. "
        "Account lockout after 5 failed attempts with exponential delay."
    ),
    "register": (
        "REGISTRATION PROTOCOL: Collect minimum necessary data only (GDPR Art.5/PDPA). "
        "Display privacy notice at point of collection. "
        "Email verification before account activation. "
        "Password strength enforcement: min 12 chars, complexity rules via zxcvbn. "
        "Provide Right to Erasure mechanism from the start."
    ),
    "payment": (
        "FINANCIAL SECURITY PROTOCOL (PCI DSS Req.3): "
        "NEVER store CVV/CVC numbers. "
        "Use tokenization (Stripe, Square) — never handle raw card data. "
        "Anti-fraud rate limiting on /checkout endpoints. "
        "3D Secure (3DS2) integration mandatory. "
        "Idempotency keys on all payment mutations. "
        "Audit log every transaction with immutable timestamp."
    ),
    "checkout": (
        "CHECKOUT SECURITY: Idempotency keys, anti-fraud rate limiting. "
        "Re-validate cart server-side before payment — never trust client-side total. "
        "PCI DSS tokenization via Stripe/Square. Never log raw card data."
    ),
    "file": (
        "FILE UPLOAD PROTOCOL (OWASP A04/NIST SP 800-53): "
        "Validate MIME type server-side (magic bytes, not extension). "
        "Enforce max file size limit. "
        "Rename uploaded files with UUID — prevent path traversal. "
        "Store in isolated S3 bucket with no public-read, no-exec policy. "
        "Scan for malware (ClamAV/VirusTotal API) before processing. "
        "CSP header to block execution of uploaded content."
    ),
    "upload": (
        "FILE UPLOAD PROTOCOL: UUID rename, MIME validation (magic bytes), "
        "isolated storage bucket, malware scan, no-exec policy."
    ),
    "dashboard": (
        "RBAC PROTOCOL (OWASP Broken Access Control): "
        "Every data query must be server-side permission-checked. "
        "Never expose admin-only fields to user-role responses. "
        "Deny by default — explicit grant model. "
        "Audit log all privilege changes."
    ),
    "admin": (
        "ADMIN SECURITY: Separate auth endpoint and JWT scope from users. "
        "Admin tokens must have shorter expiry (8h). "
        "IP allowlist for admin panel access in production. "
        "All admin actions must be immutably logged with actor, timestamp, and action."
    ),
    "messaging": (
        "MESSAGING SECURITY: End-to-end encryption recommended (Signal Protocol / libsodium). "
        "Store messages encrypted at rest. "
        "Input sanitization on all message content — prevent stored XSS. "
        "Rate limiting on message send endpoint — prevent spam/flooding."
    ),
    "api": (
        "API SECURITY: OAuth2+PKCE, mTLS for internal services. "
        "OpenAPI schema validation on every request. "
        "Rate limiting per user/IP. "
        "Never return stack traces in production error responses."
    )
}

def _get_feature_protocol(feature: str) -> str:
    """Returns the best-matching feature-specific security protocol block."""
    feature_lower = feature.lower()
    for key, protocol in FEATURE_PROTOCOLS.items():
        if key in feature_lower:
            return protocol
    return (
        "GENERAL SECURITY PROTOCOL: Apply OWASP Top 10 controls. "
        "Enforce strict input validation, authentication, authorization, and audit logging. "
        "Encrypt all sensitive data at rest (AES-256) and in transit (TLS 1.3)."
    )

def _get_tech_libraries(tech_stack: str) -> str:
    """Maps tech stack to authoritative, named security libraries."""
    stack = tech_stack.lower()
    libs = []
    if "react" in stack or "vue" in stack or "angular" in stack or "next" in stack:
        libs.append("Frontend: DOMPurify (XSS), helmet (headers), react-helmet (CSP nonce), zxcvbn (password strength)")
    if "node" in stack or "express" in stack:
        libs.append("Node/Express: helmet, express-rate-limit, joi, csurf, bcryptjs, jsonwebtoken, hpp, express-mongo-sanitize")
    if "fastapi" in stack or "python" in stack or "django" in stack or "flask" in stack:
        libs.append("Python: pydantic, python-jose, passlib[bcrypt], slowapi (rate limit), authlib, bandit (static analysis)")
    if "java" in stack or "spring" in stack:
        libs.append("Java/Spring: Spring Security, JJWT, Bouncy Castle, OWASP ESAPI, Hibernate Validator")
    if "php" in stack or "laravel" in stack:
        libs.append("PHP/Laravel: Laravel Sanctum, Spatie Permission, JWT-Auth, Eloquent Encryption, PHP-PasswordLib")
    if "ruby" in stack or "rails" in stack:
        libs.append("Ruby on Rails: devise, rack-attack, brakeman, strong_parameters, SecureHeaders gem")
    if "go" in stack:
        libs.append("Go: golang-jwt, bcrypt (x/crypto), gorilla/csrf, casbin (RBAC), trivy (dependency scan)")
    if "terraform" in stack or "aws" in stack or "cloud" in stack or "docker" in stack:
        libs.append("Infrastructure: HashiCorp Vault, Terraform (S3 Backend/KMS), Docker (Distroless), Kubernetes (RBAC/NetworkPolicies)")
    if not libs:
        libs.append("Recommended: bcrypt/Argon2 (passwords), JWT library (auth), input validation library, SAST tool")
    return " | ".join(libs)



# MAIN BUILD FUNCTION

def build_prompt(
    user_context: str,
    rag_context: str,
    history: List[Dict[str, str]] = None,
    tech_stack: str = "",
    data_sensitivity: str = "High",
    scale: str = "Production",
    auth_type: str = "OAuth2/JWT",
    user_count: str = "10k+"
) -> Tuple[str, str]:
    """
    FORTRESS-TRUST V3.0 — DevSecAI Supreme Architect
    Produces a sealed, jurisdiction-anchored, OWASP/NIST/MITRE-grounded
    security blueprint prompt for the Mistral-7B LLM.
    Returns: (full_prompt, protocol_block)
    """

    # Mode Analysis 
    msg_count = len(history) if history else 0
    is_initial = msg_count <= 2
    is_consolidation = msg_count > 6
    is_refinement = "refine" in user_context.lower() or "fix" in user_context.lower()
    
    # Check if we have already generated a blueprint in this conversation
    has_blueprint = any("[ARCHITECTURE_BLUEPRINT]" in msg["content"] for msg in history if msg.get("role") == "assistant")
    # Check if the user is explicitly asking for a new blueprint/development
    is_explicit_build = any(word in user_context.lower() for word in ["build", "generate", "blueprint", "develop", "synthesize", "architect"])
    
    # If a blueprint exists and the user isn't asking for a new one, we are in Follow-up/Chat Mode
    is_chat_mode = has_blueprint and not is_explicit_build

    # ── Jurisdiction Selection 
    selected_jurisdiction = UNIVERSAL_LAW
    selected_country = "Global"
    for country, data in JURISDICTION_MAP.items():
        if country in user_context:
            selected_jurisdiction = data
            selected_country = country
            break

    selected_law = selected_jurisdiction["law"]
    jurisdiction_requirements = "\n".join([f"  • {req}" for req in selected_jurisdiction["key_requirements"]])
    encryption_mandate = selected_jurisdiction["encryption"]
    breach_window = selected_jurisdiction["breach_window"]

    # Tech Stack Libraries 
    library_map = _get_tech_libraries(tech_stack)
    shield_name = "UNIVERSAL-SHIELD"
    shield_directives = ""
    shield_libraries = ""

    if "React" in tech_stack:
        shield_name = "REACT-AEGIS V4"
        shield_directives = (
            "1. Enforce strict Content Security Policy (CSP) headers.\n"
            "2. Implement anti-XSS serialization for all dynamic state.\n"
            "3. Use secure HttpOnly/SameSite cookies for session tokens."
        )
        shield_libraries = "DOMPurify, Helmet, CSRF-Sync"
    elif "Node" in tech_stack:
        shield_name = "NODE-BASTION V5"
        shield_directives = (
            "1. Mandatory rate limiting on all API routes.\n"
            "2. Enforce strict Joi/Zod input validation.\n"
            "3. Implement JWT short-lived access tokens with Redis refresh mechanism."
        )
        shield_libraries = "Helmet, Express-Rate-Limit, Joi"

    # Feature & Mission Extraction 
    # Extract "Core Mission" or the MISSION label for UI consistency
    mission_name = "SYSTEM"
    if "Core Mission**:" in user_context:
        mission_name = user_context.split("Core Mission**:")[1].split("\n")[0].strip()
    elif "[[ MISSION:" in user_context:
        mission_name = user_context.split("[[ MISSION:")[1].split("]]")[0].strip()
        
    # Truncate string strictly for the ASCII UI box presentation
    mission_label = mission_name
    if len(mission_label) > 40:
        mission_label = mission_label[:37] + "..."

    #  Feature Protocol 
    feature_protocol = _get_feature_protocol(user_context)

    #  Hidden Protocol Block 
    protocol_block = (
        f"[SYSTEM_DESIGN] {mission_name.upper()} | Country: {selected_country} | "
        f"Sensitivity: {data_sensitivity} | Tech: {tech_stack.replace(' ', '')}"
    )

    # History & Context 
    history_block = ""
    if history and len(history) > 1:
        history_subset = history[-5:]
        history_block = "### ARCHITECTURAL LOG (Preserve All Technical Decisions)\n"
        for msg in history_subset:
            role = "USER" if msg["role"] == "user" else "DEVSEC_AI"
            # Strip zero-width steganographic characters before re-embedding in prompt
            content = msg["content"].split('\u200D\u200D\u200D')[0]
            if len(content) > 500:
                content = content[:500] + "\n\n...[PREVIOUS CONTENT TRUNCATED FOR BREVITY]..."
            history_block += f"{role}: {content}\n---\n"

    #  Adaptive Architecture Constraints 
    stack_constraints = ""
    if "None" in tech_stack:
        if tech_stack.startswith("None"): # No Frontend
            stack_constraints = (
                "\n[STRICT_CONSTRAINT] This is a BACKEND-ONLY project. "
                "DO NOT include any UI/UX descriptions, frontend components, or client-side logic. "
                "Skip Priority 3 and any UI-related analysis."
            )
        elif tech_stack.endswith("None"): # No Backend
            stack_constraints = (
                "\n[STRICT_CONSTRAINT] This is a FRONTEND-ONLY project. "
                "DO NOT include server-side logic, API architectures, or database schemas. "
                "Focus purely on UI/UX and client-side design."
            )

    #  Hidden Protocol Block 
    protocol_block = (
        f"[SYSTEM_DESIGN] {mission_name.upper()} | Country: {selected_country} | "
        f"Sensitivity: {data_sensitivity} | Tech: {tech_stack.replace(' ', '')}"
    )

    #  System Rules 
    if is_chat_mode:
        system_rules = (
            f"You are a Senior AI Security Architect in a follow-up consultation.\n"
            f"The architecture for [{mission_name}] has already been established. Your goal is to provide specific guidance, explain security controls, or refine the design based on the user's questions.\n"
            f"1. Stay conversational and technical. Answer questions directly.\n"
            f"2. Do NOT re-generate the full 9-Priority blueprint unless specifically asked to 'regenerate' or 'build a new' blueprint.\n"
            f"3. Always maintain your persona as a DevSec expert focused on {selected_country} compliance."
        )
        code_gen_command = ">>> FINAL COMMAND: Provide a direct, technical answer to the user's query. <<<"
    else:
        system_rules = (
            f"You are a Senior Security Architect (The Orchestrator). Mission: Design a production-ready [{mission_name}].\n"
            f"1. Provide expert analysis for all relevant priorities. {stack_constraints}\n"
            f"2. MANDATORY: {selected_country} compliance ({selected_law}).\n"
            f"3. STRICTURE: DO NOT generate raw code snippets. This is an architectural tool.\n"
            f"4. THE VISUAL SHIELD (CRITICAL): The 'USER INTERFACE (UI/UX)' section MUST NOT contain technical jargon. \n"
            f"   - FORBIDDEN in UI Section: 'AES', 'TLS', 'GCM', 'SHA', 'JWT', 'OAuth', 'Zod', 'Schema', 'Protocol'.\n"
            f"   - ALLOWED in UI Section: 'Trust', 'Seamless', 'Modern', 'Professional', 'Intuitive', 'High-end'.\n"
            f"   - Rationale: The UI is for the User. The Technical Architecture is for the Developer. Keep them separate.\n"
            f"5. USER PREFERENCE: If the user provided UI specific instructions, incorporate them using professional marketing language.\n"
            f"6. FINAL TASK: Conclude with a 'COMMAND FOR SECONDARY AI' for code generation. Start now."
        )

        # Extract potential UI hints from the raw user context
        ui_hints = ""
        if any(word in user_context.lower() for word in ["theme", "design", "layout", "color", "style", "ui"]):
            ui_hints = f" (USER UI PREFERENCE DETECTED: Incorporate these requirements: {user_context[:300]})"

        ui_ux_instruction = f"(Describe the high-end, modern UI layout, dashboard widgets, and professional flow for {mission_name}.{ui_hints} REMINDER: This is a NORMAL app description. No security jargon here.)"
        if "None" in tech_stack and tech_stack.startswith("None"):
            ui_ux_instruction = "NOT APPLICABLE (Backend-Only Project). DO NOT GENERATE UI CONTENT."

        tech_instruction = f"Detail the concrete frontend and backend components you are using based on the {tech_stack.upper()} stack here."
        if "None" in tech_stack:
            if tech_stack.startswith("None"):
                tech_instruction = f"Detail the BACKEND-ONLY components for the {tech_stack.split('&')[1].strip()} stack. DO NOT MENTION FRONTEND."
            elif tech_stack.endswith("None"):
                tech_instruction = f"Detail the FRONTEND-ONLY components for the {tech_stack.split('&')[0].strip()} stack. DO NOT MENTION BACKEND."

        # ── Strict Output Response Template (Markdown Formatted) ──
        response_template = f"""
# [ARCHITECTURE_BLUEPRINT]
## PRODUCT: {mission_name.upper()}
**GOAL:** High-fidelity {mission_name} architecture | **TECH:** {tech_stack.upper()}

### [PHASE 1] PRODUCT SPECIFICATIONS & UX
1. **CORE FUNCTIONALITY:** (Describe the primary features and business logic of the {mission_name})
2. **USER INTERFACE (UI/UX):** {ui_ux_instruction}
3. **COMPLIANCE & SCALE:** (How it handles {selected_country} laws and {scale} scale)

### [PHASE 2] TECHNICAL ARCHITECTURE (9 PRIORITIES)

#### [PRIORITY 1] DEVELOPMENT STRATEGIES
(Write the comprehensive architectural strategy for building the {mission_name} feature using best practices for speed and quality here)

#### [PRIORITY 2] TECHNOLOGY CHOICES
({tech_instruction})

#### [PRIORITY 3] DESIGN AND USABILITY
(Define the secure UI/UX architecture and aesthetic principles for {mission_name} here)

#### [PRIORITY 4] SECURITY ARCHITECTURE
(Write the exact defensive architecture for {mission_name} guaranteeing {selected_country} compliance here)

#### [PRIORITY 5] DATA PROTECTION STRATEGY
(Detail the encryption protocols for {data_sensitivity} data to satisfy {selected_law} here)

#### [PRIORITY 6] TESTING AND QUALITY ASSURANCE
(Outline the CI/CD testing pipelines necessary to ensure {mission_name} works securely at {scale} scale here)

#### [PRIORITY 7] DEVOPS AND ORGANIZATION
(Specify the deployment procedures and pipelines for {tech_stack} here)

#### [PRIORITY 8] MONITORING AND LOGGING
(Detail the real-time visibility hooks and secure audit logging standards here)

#### [PRIORITY 9] DOCKER AND CONTAINERIZATION
(Provide the container architecture mapped to {selected_country} deployment environments here)

---
### [COMMAND FOR SECONDARY AI]
(Write a detailed, technically-dense command for a developer AI (like ChatGPT/Claude) here. This command should instruct the secondary AI to generate the source code for the {mission_name} using the {tech_stack} stack, strictly following the security controls and jurisdiction rules defined in this blueprint.)
"""

        code_gen_command = ">>> FINAL COMMAND: Generate the blueprint now. Provide full technical depth for all 9 priorities. Replace parenthetical instructions with your analysis. Generate code blocks. <<<"

    # ── MITRE ATT&CK Defensive Mapping ──────
    mitre_block = (
        "MITRE ATT&CK DEFENSIVE CONTROLS (Apply to this feature):\n"
        "  • Initial Access: Input validation, MFA, allowlisted origins.\n"
        "  • Execution: Disable eval(); strict CSP; command injection prevention.\n"
        "  • Persistence: Audit all credential/session changes; token revocation on logout.\n"
        "  • Privilege Escalation: Server-side RBAC checks on every operation; PoLP.\n"
        "  • Exfiltration: DLP controls; rate limiting on data-export endpoints.\n"
        "  • Credential Access: bcrypt/Argon2; account lockout; MFA; no plaintext storage."
    )

    #  ASSEMBLE SEALED PROMPT 
    if is_chat_mode:
        full_prompt = f"""
{system_rules}

[CONTEXT]
MISSION: {mission_name}
TECH STACK: {tech_stack}
JURISDICTION: {selected_country}

[RECENT LOGS]
{history_block}

[USER REQUEST]
{user_context.strip()}

[INSTRUCTION]
{response_template}
"""
    else:
        full_prompt = f"""
{system_rules}
[MISSION] {user_context.strip()[:200]}
[LAW] {selected_law} | {jurisdiction_requirements[:300]}...
[SHIELD] {shield_directives[:300]}...
[MITRE] {mitre_block[:200]}
[RAG] {rag_context.strip()[:300] if rag_context else "Universal security baselines."}
[TEMPLATE]
{response_template}
{code_gen_command}
"""

    return full_prompt, protocol_block
