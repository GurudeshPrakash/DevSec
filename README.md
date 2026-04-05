# DevSec – A Secure Prompt Generator for Vibe Coders

## Overview
DevSec is a comprehensive, web-based tool designed to generate SECURITY-AWARE and LEGALLY-COMPLIANT AI coding prompts for developers. This tool is built entirely on an open-source technology stack, integrating a locally fine-tuned large language model (LLM) and Retrieval-Augmented Generation (RAG). By not utilizing proprietary APIs like OpenAI, the system guarantees that all internal data, source code metadata, and queries remain isolated. 

## Project Structure
```text
devsec/
├── backend/                  # FastAPI backend and AI pipelines
│   ├── .env                  # Configuration keys (created locally)
│   ├── main.py               # REST endpoints
│   ├── rag/                  # RAG ingestion and retrieval logic
│   │   ├── ingest.py
│   │   ├── retrieve.py
│   ├── model/                # AI loading and training scripts
│   │   ├── load_model.py
│   │   ├── train_lora.py
│   ├── dataset/              # Dataset generation tools
│   │   ├── generate_dataset.py
│   │   ├── devsec_dataset.jsonl
│   ├── requirements.txt      # Python dependencies
│
├── frontend/                 # React application
│   ├── package.json
│   ├── src/                  # React source files (App.jsx, index.css, etc.)
│
├── data/                     # Authoritative sources for RAG pipeline
│   ├── ccpa/, gdpr/, mitre/, nist/, owasp/, pdpa/
│
├── README.md                 # Setup and Execution Instructions
├── DESIGN_DOC.md             # Academic Design Document (Viva Defense)
```

## Setup & Execution Instructions

### 1. Prerequisites
- Python 3.10+
- Node.js 18+
- [Optional but Recommended] A GPU with CUDA support for local LoRA fine-tuning and inference.

### 2. Setting up the Backend
1. Open a terminal and navigate to `backend/`.
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Prepare the Mock Authoritative Dataset:
   ```bash
   cd ../data
   python setup_mock_data.py
   cd ../backend
   ```
4. Ingest the Data into ChromaDB Vector Store:
   ```bash
   python rag/ingest.py
   ```
5. Generate the Fine-tuning Dataset (250 Samples):
   ```bash
   cd dataset
   python generate_dataset.py
   cd ..
   ```
6. (Optional) Run Fine-tuning process (Requires 16GB+ VRAM):
   ```bash
   python model/train_lora.py
   ```
7. Start the FastAPI server (it will use the base model initially if LoRA weights are unavailable):
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

### 3. Setting up the Frontend
1. Open a new terminal and navigate to `frontend/`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the ChatGPT-style web interface at `http://localhost:5173`. 

## Usage
- Open the UI.
- Use the left sidebar to configure the `Project Type`, `Technology Stack`, and `Deployment Country`.
- Type your feature requirement, such as "login page" or "payment integration", into the main chat box.
- Click send.
- The system checks ChromaDB for relevant legal/security guidelines, queries the local model (or template fallback) and responds with a deterministic, structure-adhering secure development prompt. Use the 'Copy Prompt' button to copy it to your clipboard.
