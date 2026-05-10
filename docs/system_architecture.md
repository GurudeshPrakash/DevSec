# System Architecture: DevSecAI Senior Architect Engine

## 1. High-Level Architecture Overview
DevSecAI is built on a **Zero-Trust, Hybrid-Backend** architecture designed for secure, localized AI reasoning. It separates administrative logic, user session management, and AI orchestration into distinct layers to ensure maximum isolation and security.

### System Data Flow Diagram
```mermaid
graph TD
    User((User)) -->|HTTPS| Frontend[React/Vite Frontend]
    Admin((Admin)) -->|HTTPS| AdminPortal[Admin Dashboard]
    
    subgraph "Application Layer"
        Frontend -->|Auth/History| NodeSrv[Node.js / Express]
        AdminPortal -->|Metrics| NodeSrv
        NodeSrv <-->|Mongoose| MongoDB[(MongoDB Atlas)]
    end
    
    subgraph "AI Orchestration Layer (Sealed)"
        Frontend -->|Prompt Request| FastAPI[FastAPI Backend]
        FastAPI -->|Knowledge Query| RAG[RAG Retrieval Engine]
        FastAPI -->|Strong Skeleton| PromptBuilder[Prompt Builder]
        PromptBuilder -->|Supreme Command| LLM[Mistral-7B 4-bit]
    end
    
    subgraph "Knowledge Layer"
        RAG <-->|Semantic Search| Chroma[(ChromaDB Vector Store)]
        RAG <-->|Embeddings| ST[all-MiniLM-L6-v2]
    end
```

## 2. Core Operational Tiers

### 2.1 User Interaction Tier (React)
A state-of-the-art React interface built with Vite. It features a "Vibe Coding" workflow where users input mission statements and receive structured blueprints. It maintains ephemeral state and communicates with the backend via secure JWT-authorized requests.

### 2.2 Logic & Persistence Tier (Node.js/Express)
Handles the "non-AI" business logic:
- **Authentication**: Decoupled Admin and User authentication portals.
- **Session Management**: JWT-based session persistence.
- **History Sync**: Real-time synchronization of chat sessions with MongoDB.

### 2.3 AI Reasoning Tier (FastAPI/Mistral)
The heart of the engine, orchestrated by FastAPI for sub-second performance:
- **Mistral-7B (4-bit)**: Leverages quantization to run on consumer-grade GPUs (6GB VRAM) without data leaving the local environment.
- **LoRA Fine-tuning**: Domain-specific fine-tuning for DevSecOps and secure code synthesis.
- **Prompt Builder**: A "Senior Architect" engine that constructs the [UNIFIED ARCHITECT & DEVELOPMENT BLUEPRINT].

## 3. The 9-Priority Technical Framework
The system implements a structured response model that ensures all generated code is "Secure-by-Design":

| Priority | Focus Area | Mandate |
| :--- | :--- | :--- |
| **1** | **Strategies** | Strategic alignment with speed and quality. |
| **2** | **Tech Choices** | Optimized technology selection (React/Node/FastAPI). |
| **3** | **Design/Usability** | WCAG 2.1 compliance and high-fidelity aesthetics. |
| **4** | **Security Architecture** | **NIST CSF 2.0** compliant defenses. |
| **5** | **Data Protection** | Mandatory jurisdictional encryption (GDPR/PDPA). |
| **6** | **Testing/QA** | CI/CD alignment and functional integrity. |
| **7** | **DevOps** | Reliable deployment and collaborative security context. |
| **8** | **Monitoring/Logging** | Real-time issue detection and auditability. |
| **9** | **Containerization** | Docker/Kubernetes manifests for local-to-cloud parity. |

## 4. Security Guardrails
*   **Invisible Ghost-Protocol**: Silent embedding of security context into user prompts.
*   **Invisible Sandbox**: The system assumes no external connectivity is available for the LLM.
*   **Jurisdictional Fencing**: Logic in `prompt_builder.py` prevents cross-contamination of laws (e.g., using GDPR clauses for a Singapore-based mission).

---
**Document Status**: Final Architecture Review
**Last Updated**: 2026-04-20
