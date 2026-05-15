# DevSecAI: Technical Documentation for Thesis

## 1. Dataset Analysis & Sources
The intelligence of the DevSecAI engine is derived from a three-tier data architecture:

### A. Foundation Layer (Pre-training)
The base model, **Mistral-7B-Instruct-v0.2**, was pre-trained by Mistral AI on a massive corpus of public data, including:
*   **Code & Documentation**: GitHub, StackOverflow, and technical manuals.
*   **General Knowledge**: Wikipedia, academic papers, and web crawls (RedPajama).

### B. Specialized Fine-Tuning Dataset (Instruction Tuning)
The model was fine-tuned using a custom-curated dataset located at `devsec_dataset.jsonl` (approx. 250 KB). This dataset contains:
*   **Instruction-Response Pairs**: Mapping user requests (e.g., "Build a secure medical dashboard") to high-fidelity 9-priority architectural blueprints.
*   **Security Contexts**: Integration of NIST, OWASP, and MITRE ATT&CK patterns into architectural responses.

### C. Regional Compliance Vault (RAG)
For real-time jurisdiction mapping, the system uses a **Vector Database (ChromaDB)** containing:
*   **Legal Frameworks**: GDPR (EU), PDPA (Sri Lanka), DPDP (India), and UK Data Protection Act.
*   **Technical Standards**: SL-CERT guidelines and regional encryption mandates.

---

## 2. Integration Architecture
The project is integrated using a modern **Decoupled API Architecture**:

1.  **Frontend (React/Vite)**: 
    *   Captures user requirements through an interactive feature selection UI.
    *   Communicates with the backend via a secure **REST API** using JWT authentication.
    *   Handles **Streaming Data** using a `ReadableStream` to display AI text token-by-token.

2.  **Backend (FastAPI)**:
    *   Serves as the AI Orchestration layer.
    *   Uses **PEFT (Parameter-Efficient Fine-Tuning)** to apply the LoRA adapter at runtime.
    *   Manages the **RAG Pipeline**: Retrieving legal context from ChromaDB before sending the final prompt to the model.

3.  **Data Persistence**:
    *   **MongoDB**: Stores user accounts and chat histories.
    *   **ChromaDB**: Stores the semantic knowledge base and self-learning data.

---

## 3. Local Inference Setup (Mistral 7-B)
To run a 7-billion parameter model on consumer hardware (NVIDIA RTX 3050 6GB), several optimization protocols were implemented:

### A. 4-Bit Quantization (QLoRA)
Using the `bitsandbytes` library, the model's weights are compressed from 16-bit to **4-bit NormalFloat (NF4)**. 
*   **VRAM Savings**: Reduces the memory footprint from ~28 GB to **~4.97 GB**.
*   **Double Quantization**: Quantizes the quantization constants themselves, saving an additional 0.4 GB of VRAM.

### B. VRAM Budgeting & Offloading
To ensure stability on a 6GB card:
*   **Max Memory Reservation**: The model is locked to **4.2 GB** of VRAM.
*   **CPU Offloading**: If a complex prompt exceeds VRAM, excess layers "spill over" to system RAM (20GB reserved).
*   **Expandable Segments**: Enabled via `PYTORCH_CUDA_ALLOC_CONF` to reduce memory fragmentation.

### C. Performance Optimization
*   **SDPA (Scaled Dot Product Attention)**: Uses native PyTorch optimizations for faster processing.
*   **KV-Caching**: Maintains the state of the conversation in memory to avoid re-processing the entire chat history for every new word.
*   **Flash Attention 2**: Integrated for high-speed prefill if supported by the local environment.

---

## 4. Self-Learning Mechanism
DevSecAI features a **Recursive Intelligence Loop**:
*   When the model generates a "High Quality" blueprint (defined as >500 characters with verified technical keywords), the `add_to_knowledge_base` function triggers.
*   The blueprint is converted into a vector embedding using `all-MiniLM-L6-v2`.
*   It is then stored in the local **ChromaDB Vault**, allowing the model to "remember" and improve its designs in future sessions.
