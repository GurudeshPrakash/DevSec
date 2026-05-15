# DevSecAI: RAG (Retrieval-Augmented Generation) Technical Guide

## 1. Overview of RAG Architecture
RAG is the "brain" extension of the DevSecAI engine. While the Mistral-7B model provides the reasoning power, the RAG system provides the **verified facts**. It ensures that the AI's architectural blueprints are grounded in real-world laws and security standards.

### The RAG Workflow:
1.  **Input**: User requests a system (e.g., "Develop a POS system for Sri Lanka").
2.  **Vectorization**: The request is converted into a numerical vector (embedding).
3.  **Search**: The system queries **ChromaDB** to find the most relevant legal and technical snippets.
4.  **Augmentation**: The retrieved context is "injected" into the AI's prompt.
5.  **Generation**: The LLM generates the blueprint using the injected facts.

---

## 2. Technical Components

### A. The Embedding Model (`all-MiniLM-L6-v2`)
*   **Role**: Acts as a translator between human text and mathematical vectors.
*   **Efficiency**: We use a lightweight model running on the **CPU**. This saves VRAM for the main LLM while maintaining high semantic accuracy.
*   **Dimensions**: Converts text into 384-dimensional vectors.

### B. The Vector Database (ChromaDB)
*   **Storage**: A persistent local database (`./chroma_db`) that stores all security knowledge.
*   **Indexing**: Uses HNSW (Hierarchical Navigable Small World) graphs for sub-millisecond retrieval speeds.

---

## 3. Multi-Stage Retrieval Logic
The project uses a sophisticated three-tier retrieval strategy (found in `backend/rag.py`):

1.  **Semantic Chat Memory**: 
    *   The system searches for previous messages from the *current* chat session.
    *   This allows the AI to maintain deep context across long conversations.
2.  **Regional Knowledge Retrieval**: 
    *   Based on the user's selected country, the system pulls specific laws (e.g., EU-GDPR vs. India-DPDP).
    *   This ensures the "Compliance Mapping" in the blueprint is legally accurate.
3.  **Global DevSec Vault**: 
    *   A fallback layer containing universal security standards like OWASP Top 10 and NIST CSF 2.0.

---

## 4. The Self-Learning Intelligence Loop
This is a unique feature of the DevSecAI project:
*   **Trigger**: Whenever the AI generates a blueprint that is technically substantial (>500 characters).
*   **Action**: The system automatically triggers the `add_to_knowledge_base` function.
*   **Result**: The new blueprint is embedded and saved into ChromaDB. 
*   **Benefit**: If a user asks for a similar system in the future, the AI retrieves its own past successful designs as a reference, creating a **Recursive Improvement** loop.

---

## 5. Summary for Thesis Defense
"By implementing a RAG pipeline with ChromaDB, we have transformed a general-purpose LLM into a **Compliance-Aware Architect**. The system does not rely on its training data alone; it dynamically retrieves jurisdiction-specific mandates at runtime, ensuring that every architectural blueprint satisfies the legal requirements of the user's specific region."
