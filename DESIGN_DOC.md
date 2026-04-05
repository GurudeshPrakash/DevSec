# DevSec – Academic Design Document

## 1. Introduction
DevSec addresses a critical gap in the software development lifecycle: the seamless generation of contextually secure and legally compliant system prompts without exposing proprietary source code to public LLMs (e.g., OpenAI, Google Gemini). By utilizing **Retrieval-Augmented Generation (RAG)** combined with **Low-Rank Adaptation (LoRA) fine-tuning**, the system operates locally, maintaining 100% data sovereignty.

## 2. Core Architecture Decisions

### 2.1 Backend: FastAPI
**Decision:** FastAPI was chosen for the backend framework over Django or Flask.
**Rationale:**
1. **Asynchronous Support:** Essential for non-blocking ML inference and concurrent HTTP handling.
2. **Pydantic Validation:** Built-in validation ensures the security requirement inputs (stack, feature, country) are sanitized before query generation.
3. **High Performance:** Provides exceptional latency metrics suitable for production-scale APIs.

### 2.2 Vector Database: ChromaDB
**Decision:** ChromaDB running locally.
**Rationale:**
1. It avoids external network requests and maintains the "offline AI" architecture.
2. High efficiency for semantic similarity searches on small-to-medium datasets (OWASP, NIST, GDPR text).
3. Easily embeddable into the Python process without requiring a separate Docker container during evaluation.

### 2.3 Embedding Model: SentenceTransformers (all-MiniLM-L6-v2)
**Decision:** `all-MiniLM-L6-v2` instead of larger models (like text-embedding-ada-002).
**Rationale:**
1. Optimized memory footprint (<100MB), rendering it compatible with consumer-grade hardware for the viva defense.
2. High semantic capability—sufficiently distinguishes between software vulnerability categories and legal jurisdiction jargon.
3. Rapid inference speeds supporting real-time UX requirements.

### 2.4 LLM Base Model: Mistral 7B / LLaMA 2 & LoRA Fine-Tuning
**Decision:** Use Mistral 7B Instruct with 4-bit Quantization and LoRA (Parameter-Efficient Fine-Tuning).
**Rationale:**
1. **Open-Source Licensing:** Permits unrestricted on-premise commercial use.
2. **LoRA vs. Full Fine-Tuning:** Full fine-tuning requires significant VRAM (>80GB). LoRA trains a small fraction of parameters (e.g., Query and Value projection matrices), reducing VRAM requirements to under 16GB while retaining >95% performance accuracy.
3. **4-bit Quantization:** Shrinks model size from >14GB in memory down to ~4.5GB, allowing execution on standard GPUs.

### 2.5 Chunking Strategy
**Decision:** 300-500 words per chunk with a 50-word overlap.
**Rationale:**
1. Ensures that dense legal and cybersecurity clauses are not split mid-sentence.
2. The 50-word overlap prevents loss of context at semantic boundaries.

## 3. Security and Compliance Mechanisms
DevSec implements RAG as a "knowledge firewall":
1. The user's prompt outlines feature logic.
2. The backend retrieves the strictly defined text constraints corresponding to the specific technology stack and jurisdiction from ChromaDB.
3. The LLM combines the constraint (System Context) + Query (User Input) to generate deterministic, compliant output.
The dataset explicitly excludes "raw legal text" fine-tuning, instead fine-tuning on *how to generate secure prompts*, relegating factual retrieval to the RAG layer. This avoids LLM hallucinations regarding strict legal definitions.

## 4. Evaluation Metrics Strategy
The system's performance is gauged using three metrics:
1. **Retrieval Relevance (Precision@K):** Validating if the top 5 chunks returned from ChromaDB accurately reflect the country and specific technology queried.
2. **Prompt Consistency:** Checking via an Abstract Syntax Tree (AST) parser or LLM-evaluator if the generated prompt output rigorously follows the mandatory generation template (Security, Compliance, Best Practices sections).
3. **Latency:** Measuring end-to-end response times. A locally hosted 4-bit Mistral-7B should achieve sub-5-second Time-To-First-Token (TTFT).

## 5. Conclusion
DevSec's design provides a zero-trust, privacy-first alternative to public AI tools. By delegating knowledge to a vector store (RAG) and reasoning to a PEFT fine-tuned LLM, it achieves maximum modularization, security, and maintainability.
