from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
import os

os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["POSTHOG_DISABLED"] = "True"

from model_loader import load_model
from rag import retrieve_context
from prompt_builder import build_prompt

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
        f"{data.tech_stack} {data.feature} compliance {data.country}"
    )

    final_prompt = build_prompt(user_context, rag_context, data.history)

    device = next(model.parameters()).device
    inputs = tokenizer(final_prompt, return_tensors="pt").to(device)

    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=1024,
            do_sample=True,
            temperature=0.7,
            repetition_penalty=1.1
        )

    # Return only the newly generated part to keep the UI clean
    input_length = inputs["input_ids"].shape[1]
    result = tokenizer.decode(outputs[0][input_length:], skip_special_tokens=True)

    return {"secure_prompt": result.strip()}

