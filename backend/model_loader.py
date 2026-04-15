import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from peft import PeftModel
import os

MODEL_NAME = os.getenv("LLM_BASE_MODEL", "mistralai/Mistral-7B-Instruct-v0.2")
ADAPTER_PATH = os.getenv("ADAPTER_PATH", "./model/devsec_adapter1")

model = None
tokenizer = None

def load_model():
    global model, tokenizer

    if model is None:
        print(f"Loading 4-bit base model: {MODEL_NAME}...")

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

        try:
            import flash_attn
            attn_impl = "flash_attention_2"
        except ImportError:
            attn_impl = "sdpa"

        # Load Base Model
        base_model = AutoModelForCausalLM.from_pretrained(
            MODEL_NAME,
            quantization_config=bnb_config,
            device_map="auto",
            low_cpu_mem_usage=True,
            attn_implementation=attn_impl
        )

        # Load Adapter if exists
        if ADAPTER_PATH and os.path.exists(ADAPTER_PATH):
            print(f"Applying specialized fine-tuning adapter from {ADAPTER_PATH}...")
            model = PeftModel.from_pretrained(base_model, ADAPTER_PATH)
        else:
            print("⚠️ No specialized adapter found. Using base model intelligence.")
            model = base_model

        model.eval()

        print(f"DevSec specialized model ready on {next(model.parameters()).device} ({attn_impl} active).")

    return model, tokenizer
