# DevSec: Technical System Architecture

## 1. Overview
DevSec is an AI-driven, privacy-first secure prompt generator designed for "vibe coders" and cybersecurity professionals. Unlike common AI tools that rely on the public cloud, DevSec operates on a **zero-trust local architecture**, ensuring source code metadata and security queries remain within the organization. 

The system leverages **Retrieval-Augmented Generation (RAG)** to provide real-time, context-aware security and compliance guidance based on global standards (OWASP, GDPR, PDPA, NIST, etc.).

---

## 2. High-Level Architecture
The system consists of four primary layers:
1. **User Interaction Layer**: React-based frontend portals (Main App and Admin).
2. **Business Logic Layer**: Node.js/Express backend for user auth, session management, and chat storage.
3. **AI Reasoning Layer**: Python/FastAPI server running a quantized Mistral-7B LLM.
4. **Knowledge Layer**: ChromaDB Vector Store holding security/legal chunks and MongoDB for persistent metadata.

### System Architecture Diagram
```mermaid
graph TD
    User((User)) -->|HTTPS| Frontend[React Frontend - Port 5173]
    Admin((Admin)) -->|HTTPS| AdminPortal[Admin Dashboard - Port 5174]
    
    subgraph "Logic & Storage Tier"
        Frontend -->|API| AuthSrv[Node.js / Express - Port 5000]
        AdminPortal -->|API| AuthSrv
        AuthSrv <-->|Mongoose| MongoDB[(MongoDB Atlas)]
    end
    
    subgraph "AI Inference Tier"
        Frontend -->|POST /generate| FastAPI[FastAPI - Port 8000]
        FastAPI -->|Query| Chroma[ChromaDB Vector Store]
        FastAPI -->|Prompt| LLM[Mistral-7B Quantized]
        LLM -->|LoRA Adaption| Weights[Fine-tuned Weights]
    end
    
    Chroma <-->|Embeddings| SentenceTrans[all-MiniLM-L6-v2]
```

---

## 3. Technology Stack

| Ecosystem | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React (Vite) | Main chat interface and admin dashboard. |
| **Logic Backend** | Node.js / Express | Handles Auth, JWT, and Chat History synchronization. |
| **AI API** | FastAPI (Python) | Orchestrates RAG and LLM inference. |
| **Database** | MongoDB Atlas | Stores user profiles and chat JSON structures. |
| **Vector DB** | ChromaDB | Stores embedded security guidelines and legal text. |
| **LLM Model** | Mistral-7B-Instruct-v0.2 | Quantized (4-bit) logic for prompt generation. |
| **PEFT** | LoRA | Low-Rank Adaptation for domain-specific fine-tuning. |

---

## 4. The RAG Workflow (Data Flow)
When a user requests a secure implementation prompt (e.g., *"Secure Login for React in EU"*):

1. **Extraction**: The Frontend sends the feature target, tech stack, and jurisdiction to the FastAPI backend.
2. **Context Retrieval**:
   - The query is embedded using `all-MiniLM-L6-v2`.
   - ChromaDB performs a semantic search to retrieve the top-4 relevant chunks (e.g., OWASP Login guidelines and GDPR data storage clauses).
3. **Prompt Synthesis**:
   - The retrieved context is formatted into a "Golden Prompt" structure.
   - The user's specific request is appended.
4. **Model Inference**:
   - The LLM processes the synthetic prompt.
   - Fine-tuned LoRA weights ensure the output follows the mandatory tripartite template (Security, Compliance, Best Practices).
5. **Response**: The structured prompt is decoded and returned to the UI for copying.

---

## 5. Security & Isolation Measures
*   **Privacy-First AI**: No API calls to external LLM providers. All inference happens on local GPU/CPU.
*   **Encapsulated Data**: The vector store is created from authoritative source text (stored in `/data`), ensuring high reliability.
*   **Auditability**: Administrators have a dedicated dashboard to monitor generate requests, stability, and usage metrics across the organization.
*   **JWT Security**: Sessions are protected with Bearer tokens, securing user-specific chat histories.

---

## 6. Regulatory Compliance Handling
DevSec maps the `country` parameter to specific local regulations retrieved from the Knowledge Layer:
- **EU**: GDPR
- **Sri Lanka**: PDPA No. 9 of 2022
- **USA**: CCPA
- **India**: DPDP Act 2023
- **Singapore**: PDPA

Each prompt explicitly cites the relevant law to ensure legal alignment in production code requirements.
