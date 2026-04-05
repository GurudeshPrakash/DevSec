from fastapi import FastAPI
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

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
def generate(data: ProjectInput):
    global model, tokenizer

    if model is None:
        model, tokenizer = load_model()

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

    inputs = tokenizer(final_prompt, return_tensors="pt").to("cuda")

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

