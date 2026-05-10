# RAG System Manual: Retrieval-Augmented Generation in DevSecAI

## 1. Introduction to the RAG Pipeline
DevSecAI utilizes **Retrieval-Augmented Generation (RAG)** as its primary "Knowledge Layer." This allows the local Mistral-7B model to access up-to-date, specialized security guidelines and legal frameworks (OWASP, NIST, GDPR) that were not present in its original training data.

## 2. Technical Stack
*   **Embedding Model**: `all-MiniLM-L6-v2` (Sentence-Transformers). 
    *   *Rationale*: Optimized for 384-dimensional dense vectors, providing high semantic accuracy with a low memory footprint (<100MB).
*   **Vector Database**: **ChromaDB** (Persistent).
    *   *Rationale*: A developer-friendly, open-source vector store that runs locally, ensuring that sensitive knowledge queries never leave the internal network.
*   **Knowledge Base**: Comprehensive JSONL datasets (e.g., `devsec_dataset.jsonl`) and local files (e.g., `security_knowledge.json`).

## 3. The Retrieval Flow
When a mission is initiated, the RAG system executes the following steps:

### RAG Data Flow
```mermaid
sequenceDiagram
    participant UI as Frontend (React)
    participant API as FastAPI
    participant ENC as all-MiniLM-L6-v2
    participant VDB as ChromaDB
    participant BUI as Prompt Builder
    participant LLM as Mistral-7B

    UI->>API: Mission Input (Tech/Jurisdiction)
    API->>ENC: Embed Query String
    ENC-->>API: 384d Vector
    API->>VDB: Semantic Nearest Neighbor Search (k=5)
    VDB-->>API: Top Relevant Security/Legal Chunks
    API->>BUI: Inject Context into "Strong Skeleton"
    BUI->>LLM: Final Structured Prompt
    LLM-->>UI: Secure Architecture Blueprint
```

## 4. Jurisdictional Anchoring
The RAG system is "Jurisdiction-Aware." It prioritizes knowledge chunks based on the user's selected country:
- **Canada**: PIPEDA, Bill C-27.
- **Sri Lanka**: PDPA No. 9 of 2022.
- **UK**: UK GDPR, Cyber Essentials Plus.
- **EU**: GDPR, NIS2, DORA.
- **India**: DPDP Act 2023.
- **USA**: NIST CSF 2.0, SOC2, PCI DSS v4.0.
- **Australia**: ASD Essential Eight.
- **Singapore**: PDPA, MAS TRM.

## 5. Security & Isolation
To prevent "hallucination" and "cross-border contamination," the RAG system implements:
*   **Strict Context Windows**: Only the top 5 most relevant chunks are used to prevent overwhelming the LLM's context.
*   **Legal Fencing**: Logic in `backend/rag.py` ensures that if a user selects "USA," only USA-relevant compliance chunks are retrieved, even if other laws have similar semantic embeddings.

## 6. Maintenance & Updates
The knowledge base can be updated by modifying the source JSON files in `/data` and re-running the ingest script (`backend/rag/ingest.py`). This allows the system to adapt to new security threats (e.g., OWASP Top 10 2025) without re-training the base LLM.

---
**Document Status**: Final Version (RAG V2.1)
**Last Updated**: 2026-04-20
