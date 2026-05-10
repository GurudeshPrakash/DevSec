# DevSecAI – Secure Prompt Generator for Vibe Coders

## Overview
DevSecAI is a comprehensive, web-based architectural platform designed to generate **SECURITY-AWARE** and **LEGALLY-COMPLIANT** code blueprints for developers. Built entirely on an open-source technology stack, it integrates a locally fine-tuned large language model (Mistral-7B) with Retrieval-Augmented Generation (RAG). 

By hosting the model locally, the system guarantees that all internal data, source code metadata, and user queries remain isolated in a Zero-Trust environment.

### Core Features
*   **9-Priority Architecture Generation:** Enforces strict adherence to OWASP, NIST, and regional laws (GDPR, CCPA, PDPA) for every feature requested.
*   **Zero-Trust Authentication:** Fully decoupled User Chat and Admin Dashboard portals via secure JWT token validation.
*   **Steganographic Output:** Injects hidden rules into generated code so external AIs (like Claude or GPT) cannot maliciously alter the security protocols if the code is copied and pasted.
*   **Anti-Abuse Engine:** Rate limits, warns, and auto-suspends users who spam the API or attempt prompt-injection attacks.
*   **6GB VRAM Optimized:** Backend generation pipeline explicitly tuned for consumer-grade hardware (RTX 3050 6GB) using 4-bit quantization and rigid memory budgeting.

---

## Project Structure
```text
devsec/
├── backend/                  # AI Inference & Auth Server
│   ├── .env                  # Configuration keys (MongoDB, JWT)
│   ├── main.py               # FastAPI Python Server (Port 8000)
│   ├── server.js             # Node.js Auth/DB Server (Port 5000)
│   ├── prompt_builder.py     # Rigid 9-priority prompt engine
│   ├── model/                # Mistral-7B loading and inference
│   └── data/                 # Authoritative sources for RAG pipeline
│
├── frontend/                 # User React Application (Port 5173)
│   ├── src/App.jsx           # Main chat interface
│
├── admin/                    # Admin React Application (Port 5174)
│   ├── src/Admin.jsx         # Abuse monitoring and user management
│
├── USER_MANUAL.md            # Detailed guide on how to use the platform
```

---

## Setup & Execution Instructions

### 1. Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **MongoDB** (Local instance or Atlas URI in `.env`)
- **Hardware:** A GPU with CUDA support and at least 6GB VRAM.

### 2. Setting up the Backend (Databases & Auth)
1. Open a terminal and navigate to `backend/`.
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory with your MongoDB URI and JWT Secret:
   ```env
   MONGO_URI=mongodb://localhost:27017/devsec
   JWT_SECRET=your_super_secret_key
   FRONTEND_URL=http://localhost:5173
   ADMIN_URL=http://localhost:5174
   ```
4. Start the Node.js server (Runs on port 5000):
   ```bash
   npm start
   ```

### 3. Setting up the AI Inference Engine (FastAPI)
1. Open a **second** terminal and navigate to `backend/`.
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the FastAPI server. This will load Mistral-7B into VRAM (Runs on port 8000):
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

### 4. Setting up the User Frontend
1. Open a **third** terminal and navigate to `frontend/`.
2. Install dependencies and start the Vite development server:
   ```bash
   npm install
   npm run dev
   ```
3. Access the Chat Portal at `http://localhost:5173`. 

### 5. Setting up the Admin Dashboard
1. Open a **fourth** terminal and navigate to `admin/`.
2. Install dependencies and start the Vite development server:
   ```bash
   npm install
   npm run dev
   ```
3. Access the Admin Dashboard at `http://localhost:5174`. 

---

## Further Reading
Please see the **`USER_MANUAL.md`** file in this directory for detailed instructions on how to use the UI, configure projects, and test the abuse-protection systems.
