import os

# --- VRAM: Reduce fragmentation (MUST be set before torch init) ---
os.environ["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True"

import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
from dotenv import load_dotenv
from peft import PeftModel

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

MODEL_NAME = os.getenv("LLM_BASE_MODEL", "mistralai/Mistral-7B-Instruct-v0.2")
ADAPTER_PATH = os.getenv("ADAPTER_PATH", "./model/devsec_vibe_adapter")

model = None
tokenizer = None

def load_model():
    global model, tokenizer

    if model is not None:
        return model, tokenizer

    print(f"Loading 4-bit base model: {MODEL_NAME}...")

    # ── Tokenizer ──────────────────────────────────────────────────────────────
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, use_fast=True)
    tokenizer.pad_token = tokenizer.eos_token
    tokenizer.padding_side = "left"   # Left-padding is safer for generation

    # ── Compute Dtype ──────────────────────────────────────────────────────────
    # bfloat16 on Ampere (RTX 30xx) is stable; float16 elsewhere
    compute_dtype = (
        torch.bfloat16
        if torch.cuda.is_available() and torch.cuda.is_bf16_supported()
        else torch.float16
    )

    # ── 4-bit Quantization Config ─────────────────────────────────────────────
    # double_quant=True: saves ~0.4 GB VRAM by quantizing quantization constants.
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_use_double_quant=True,   # Enabled to maximize VRAM headroom
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=compute_dtype,
        llm_int8_enable_fp32_cpu_offload=True  # Required for CPU offloading of quantized models
    )

    # ── Hard VRAM Budget ───────────────────────────────────────────────────────
    # Reserve 4.2 GB for the model; overflow layers spill to CPU RAM.
    # This gives ~1.8 GB headroom for KV-cache, OS, and activations on a 6 GB card.
    max_memory = {0: "4200MiB", "cpu": "20GiB"}

    # ── Attention Implementation ───────────────────────────────────────────────
    # Prefer flash_attention_2 if available; fall back to sdpa (efficient built-in).
    try:
        import flash_attn
        attn_impl = "flash_attention_2"
        print("[Memory] Flash Attention 2 active.")
    except ImportError:
        attn_impl = "sdpa"
        print("[Memory] Using SDPA attention (Native PyTorch optimization).")

    # ── Cap per-process VRAM fraction ─────────────────────────────────────────
    # if torch.cuda.is_available():
    #     # Allow PyTorch to use at most 90% of the GPU for its allocator
    #     torch.cuda.set_per_process_memory_fraction(0.90, device=0)

    # ── Load Base Model (Resilient Loading) ───────────────────────────────────
    # We attempt local loading first to avoid HF Hub timeouts.
    loading_kwargs = dict(
        quantization_config=bnb_config,
        device_map="auto",
        max_memory=max_memory,
        low_cpu_mem_usage=True,
        dtype=compute_dtype,
        attn_implementation=attn_impl
    )

    try:
        print(f"[Hub] Attempting to load {MODEL_NAME} from local cache...")
        base_model = AutoModelForCausalLM.from_pretrained(
            MODEL_NAME,
            local_files_only=True,
            **loading_kwargs
        )
        print("[Hub] Local cache hit. Offline mode engaged.")
    except Exception as e:
        print(f"[Hub] Local load failed or files missing. Attempting Hugging Face connection (Timeout: 60s)...")
        # Increase internal HF timeouts via environment variables before trying
        os.environ["HUGGINGFACE_HUB_TIMEOUT"] = "60"
        try:
            base_model = AutoModelForCausalLM.from_pretrained(
                MODEL_NAME,
                local_files_only=False,
                **loading_kwargs
            )
        except Exception as hub_error:
            print(f"[CRITICAL] Could not load model from local or hub: {str(hub_error)}")
            raise hub_error

    # ── LoRA Adapter ──────────────────────────────────────────────────────────
    if ADAPTER_PATH and os.path.exists(ADAPTER_PATH):
        print(f"Applying LoRA adapter from {ADAPTER_PATH}...")
        model = PeftModel.from_pretrained(base_model, ADAPTER_PATH)
    else:
        print("[Warning] No adapter found. Using base model.")
        model = base_model

    model.eval()

    if torch.cuda.is_available():
        allocated = torch.cuda.memory_allocated(0) / 1024**3
        reserved  = torch.cuda.memory_reserved(0) / 1024**3
        print(f"[VRAM] Allocated: {allocated:.2f} GB | Reserved: {reserved:.2f} GB")

    print(f"Model ready on {next(model.parameters()).device} ({attn_impl}).")
    return model, tokenizer
