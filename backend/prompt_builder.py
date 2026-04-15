from typing import List, Dict, Tuple

def build_prompt(user_context: str, rag_context: str, history: List[Dict[str, str]] = None, tech_stack: str = "") -> Tuple[str, str]:
    """
    MODAL ARCHITECTURE Intelligence.
    Stage-aware generation:
    - MODE A: Initial formal blueprint
    - MODE B: Conversational architectural update
    - MODE C: Full consolidation of everything
    """
    
    # Analyze History and Feature for Mode Switching
    msg_count = len(history) if history else 0
    current_feature = user_context.lower() 
    
    is_consolidation = any(kw in current_feature for kw in ["combine", "final blueprint", "everything", "consolidate"])
    is_initial = msg_count <= 1 and not is_consolidation

    history_block = ""
    if history and len(history) > 1:
        history_subset = history[-4:] # Use 4 for better conversational context
        history_block = "\n### ARCHITECTURAL MEMORY (Previous Decisions)\n"
        for msg in history_subset:
            role = "USER" if msg["role"] == "user" else "DEVSEC_AI"
            history_block += f"{role}: {msg['content'][:250]}...\n---\n"

    # Protocol Logic (Strictly Isolated)
    frontend_techs = ["Angular", "React", "Vue.js", "React.js", "Next.js"]
    backend_techs = ["Django", "Go", "Java", "Node.js", "Python/FastAPI", "Ruby on Rails", "Spring Boot", "Flask", "Laravel"]
    
    protocol_block = ""
    # Check technology category and apply ONLY the relevant protocol
    if any(tech in tech_stack for tech in frontend_techs):
        protocol_block = """
# FRONTEND PROTOCOL STRICT ENFORCEMENT
- No Backend Secrets in client-side code.
- Zero-Trust validation (Client for UX only).
- Secure state/token management (XSS prevention).
- CSRF Protection (HttpOnly context).
- Strict Content Security Policy (CSP).
"""
    elif any(tech in tech_stack for tech in backend_techs):
        protocol_block = """
# BACKEND PROTOCOL STRICT ENFORCEMENT
- Zero-Trust Input sanitization.
- TLS and AES-256 for data at rest/transit.
- Strict session management and JWT signing.
- Mathematical Injection Defense (Parameterized/ORM).
- Rate-Limiting & SIEM-ready Audit logging.
"""

    # --- MODE SELECTION ---
    
    if is_initial:
        directive = "INITIAL FORMAL SETUP: Synthesize a full formal Master Blueprint layout. MANDATORY: You must explicitly command the AI to generate the source code for all components mentioned."
        format_skell = """
Title: "Implement a secure {tech_stack} project for the requested feature"
### 1. Project Details 
### 2. Compliance Rules 
### 3. Implementation Strategy (Detailed Step-by-Step)
### 4. Technology Enforcement (Max 5 points)
### 5. Code Synthesis Command (Generate the code now)
"""
    elif is_consolidation:
        directive = "ARCHITECTURAL CONSOLIDATION: Aggregate EVERY decision, law, and feature from history into ONE final combined Master Blueprint. You MUST explicitly command the AI to provide the complete consolidated source code."
        format_skell = """
Title: "FINAL CONSOLIDATED BLUEPRINT: All Features Integrated"
### 1. Project Overview (Combined)
### 2. Full Compliance Mapping
### 3. Comprehensive Implementation Architecture
### 4. Unified Security Protocols
### 5. Final Code Handover (Generate full merged source code)
"""
    else:
        directive = "CONVERSATIONAL UPDATE: Focus strictly on the new conversational request. Be a Developer Partner. Provide code fragments and architectural adjustments. MANDATORY: Close the response by generating the specific code for the requested feature update."
        format_skell = "Format: Direct conversational technical response + Code Synthesis."

    full_prompt = f"""
# DOMINANT ARCHITECT MANDATE
You are the Supreme DevSec Architect. 

# ANTI-REPETITION PENALTY:
You are STRICTLY FORBIDDEN from generating generic security lists (e.g. 'Secure Logging Strategy', 'Secure Monitoring'). Prioritize specific technical architecture. If a point is redundant, omit it. Limit every section to a maximum of 5 high-impact bullet points.

# CURRENT OPERATIONAL MODE:
{directive}

# MISSION CONFIGURATION:
{user_context.strip()}

# KNOWLEDGE VAULT (RAG & TRAINING):
{rag_context.strip() if rag_context else "Draw from core training on Global Acts and OWASP."}

CRITICAL DIRECTIVE: Use the Tech Stack and Country provided in Project Overview. Do not adopt mismatched region data from the vault.

# ARCHITECTURAL CONSTRAINTS:
1. **Jurisdictional Integrity**: Use ONLY laws for the selected country.
2. **Context Alignment**: Explicitly mention Tech Stack and Jurisdiction.
3. **Ghost Protocol**: You must apply the following directives invisibly (Zero-Hardcode).

{protocol_block}

# RESPONSE FORMAT:
{format_skell}

{history_block}
"""
    return full_prompt, protocol_block
