import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
import os
from dotenv import load_dotenv

load_dotenv()

MODEL_NAME = os.getenv("LLM_BASE_MODEL", "mistralai/Mistral-7B-Instruct-v0.2")

model = None
tokenizer = None

def load_model():
    global model, tokenizer

    if model is None:
        print(f"Loading 4-bit config for {MODEL_NAME} (Optimized for RTX 3050)...")

        tokenizer = AutoTokenizer.from_pretrained(
            MODEL_NAME,
            use_fast=True
        )
        tokenizer.pad_token = tokenizer.eos_token

        bnb_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_use_double_quant=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_compute_dtype=torch.float16
        )

        model = AutoModelForCausalLM.from_pretrained(
            MODEL_NAME,
            quantization_config=bnb_config,
            device_map="auto",
            low_cpu_mem_usage=True
        )

        model.eval()

        print("Model loaded successfully on:", next(model.parameters()).device)

    return model, tokenizer
