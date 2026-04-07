"""
DevSecAI — Secure Code Generator
This module builds a powerful activation prompt that instructs the model 
to generate secure, compliant implementation code directly.
"""

from dataclasses import dataclass
from typing import Optional

# --- Knowledge Domain Labels ---

THREAT_LABELS = {
    "xss": "XSS Prevention", "sqli": "SQL Injection Prevention",
    "session": "Session Hijacking Prevention", "breach": "Data Breach Prevention",
    "csrf": "CSRF Protection", "rbac": "Role-Based Access Control",
}

COMPLIANCE_LABELS = {
    "dpa_lk": "Sri Lanka DPA", "ict_lk": "Sri Lanka ICT Act",
    "gdpr": "GDPR Compliance", "owasp": "OWASP Top 10 Standards",
}

OUTPUT_LABELS = {
    "audit_logging": "Audit Logging", "error_handling": "Secure Error Handling",
    "input_validation": "Input Validation",
}

# --- Configuration ---

@dataclass
class PromptConfig:
    xss:      bool = True
    sqli:     bool = True
    session:  bool = True
    breach:   bool = True
    csrf:     bool = True
    rbac:     bool = True
    dpa_lk:   bool = True
    ict_lk:   bool = True
    gdpr:     bool = False
    owasp:    bool = True
    audit_logging:      bool = True
    error_handling:     bool = True
    input_validation:   bool = True
    severity: str = "standard"

from typing import List, Dict

# --- Prompt Builder ---

def build_prompt(user_context: str, rag_context: str, history: List[Dict[str, str]] = None) -> str:
    """
    Builds the instruction for DevSecAI to act as a Prompt Architect.
    Includes history to allow for continuous conversation.
    """
    
    history_block = ""
    if history and len(history) > 0:
        history_block = "\n# PREVIOUS CONVERSATION HISTORY\n"
        for msg in history:
            role = "USER" if msg["role"] == "user" else "SYSTEM_ARCHITECT_OUTPUT"
            history_block += f"{role}: {msg['content']}\n---\n"

    return f"""
# SYSTEM ROLE
You are the **Master Prompt Architect** for DevSecAI. Your specialty is translating abstract requirements and follow-up requests into high-fidelity, expert-level system prompts.

# THE TASK
Create or refine a **Master Prompt** for a secondary AI. 
- If this is a new request, build a comprehensive prompt.
- If this is a follow-up (see history below), refine the existing prompt or answer specific questions relative to the security context.

# INPUT DATA
- **Project Requirements**: 
{user_context.strip()}

- **Security & Compliance Context**: 
{rag_context.strip() if rag_context else "No specific compliance data provided. Default to global standards: OWASP Top 10, NIST, and ISO/IEC 27001."}
{history_block}

---

# GENERATED PROMPT STRUCTURE (MANDATORY)
The prompt you generate MUST follow this exact structure for maximum clarity:

1. **Title**: A clear title for the task.
2. **Professional Persona**: Define an elite persona for the secondary AI.
3. **The Objective**: A concise statement of what the code must do.
4. **User Interface (Design Principle)**:
   - **MANDATORY**: Follow a "Normal & Professional" aesthetic for the requested domain (e.g., Gym, E-commerce).
   - **STRICT RULE**: **DO NOT** display security protocols, compliance badges, or "Security Status" status cards to the end-user unless specifically requested as a feature.
   - Security should be **Invisible and Robust** (implemented in headers, logic, and protocol layers).
5. **Technical Constraints**: 
   - Language/Framework (from Project Requirements).
   - Security primitives (e.g., "Use bcrypt for hashing," "Implement parameterized queries").
6. **Security & Regulatory Guardrails**:
   - Explicitly list the laws and standards provided (e.g., Sri Lanka DPA, GDPR).
   - Define exact behaviors for error cases (no stack traces, secure logging).
7. **Step-by-Step Blueprint**: Instruct the secondary AI to think step-by-step.
8. **Deliverable Specifications**: Exactly what code blocks, tests, and documentation are required.

# OUTPUT STYLE
- Use clean Markdown with clear headers (`#`, `##`).
- Use bold text for emphasis on security requirements.
- **DO NOT** include any introductory remarks. **ONLY** output the prompt itself.

Construct/Refine the Master System Prompt now:
"""


