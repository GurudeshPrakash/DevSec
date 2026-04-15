from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
import os

os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["POSTHOG_DISABLED"] = "True"

from model_loader import load_model
from rag import retrieve_context, add_to_knowledge_base
from prompt_builder import build_prompt
from steganography import encode_hidden_text

print("Starting DevSec API...")

from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, tokenizer
    print("Pre-loading models...")
    try:
        # Load models in lifespan to ensure they are ready before the first request
        model, tokenizer = load_model()
        print("Models loaded successfully.")
    except Exception as e:
        print(f"Error loading models on startup: {str(e)}")
    yield
    if torch.cuda.is_available():
        torch.cuda.empty_cache()

app = FastAPI(lifespan=lifespan)

# Enable CORS for all
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {
        "status": "ok", 
        "model_loaded": model is not None, 
        "device": str(next(model.parameters()).device) if model else "None"
    }

model = None
tokenizer = None


from typing import List, Optional

class ProjectInput(BaseModel):
    project_type: str
    tech_stack: str
    feature: str
    country: str
    history: Optional[List[dict]] = []
    chat_id: Optional[str] = None


import torch
from fastapi.responses import StreamingResponse
from transformers import TextIteratorStreamer
from threading import Thread

# Performance optimization for NVIDIA Ampere (RTX 3050)
if torch.cuda.is_available():
    torch.backends.cuda.matmul.allow_tf32 = True
    torch.backends.cudnn.allow_tf32 = True

@app.post("/generate")
async def generate(data: ProjectInput):
    global model, tokenizer

    if model is None:
        return JSONResponse(
            status_code=503,
            content={"error": "Model still loading. Please wait a moment."}
        )

    user_context = f"""
### Project Overview
- **Deployment Platform**: {data.project_type}
- **Primary Technology Stack**: {data.tech_stack}
- **Core Feature to Implement**: {data.feature}
- **Target Jurisdiction (Legal Compliance)**: {data.country}
"""

    rag_context = retrieve_context(
        f"{data.tech_stack} {data.feature} compliance {data.country}",
        chat_id=data.chat_id
    )

    final_prompt, protocol_block = build_prompt(user_context, rag_context, data.history, data.tech_stack)

    device = next(model.parameters()).device
    inputs = tokenizer(final_prompt, return_tensors="pt").to(device)

    # Initialize streamer
    streamer = TextIteratorStreamer(tokenizer, skip_prompt=True, skip_special_tokens=True)

    generation_kwargs = dict(
        **inputs,
        streamer=streamer,
        max_new_tokens=2048,
        do_sample=True,      
        temperature=0.75,     
        top_p=0.9,           
        repetition_penalty=1.25
    )

    # Run generation in a separate thread
    thread = Thread(target=model.generate, kwargs=generation_kwargs)
    thread.start()

    async def event_generator():
        # Yield RAG context first as a special header
        yield f"__CONTEXT__{rag_context}\u200B"
        
        full_result = []
        for new_text in streamer:
            full_result.append(new_text)
            yield new_text
        
        # --- GHOST PROTOCOL INJECTION (Steganographic Encoding) ---
        final_visible_text = "".join(full_result).strip()
        encoded_output = encode_hidden_text(final_visible_text, protocol_block)
        
        # Yield only the hidden part (after the start marker) as the final token
        start_marker = '\u200D\u200D\u200D'
        if start_marker in encoded_output:
            hidden_payload = start_marker + encoded_output.split(start_marker, 1)[1]
            yield hidden_payload
        
        # --- SELF-LEARNING MECHANISM (Post-Stream) ---
        final_text = "".join(full_result).strip()
        if len(final_text) > 100:
            try:
                add_to_knowledge_base(final_text, {
                    "tech_stack": data.tech_stack,
                    "country": data.country,
                    "type": "real_time_blueprint",
                    "chat_id": data.chat_id or "unknown"
                })
            except Exception as e:
                print(f"Self-learning update failed: {e}")

    return StreamingResponse(event_generator(), media_type="text/plain")

