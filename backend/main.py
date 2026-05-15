import os
import sys
import gc

# --- VRAM: Reduce fragmentation (MUST be set before torch init) ---
os.environ["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True"

import torch
from fastapi import FastAPI
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import io
from threading import Thread
from contextlib import asynccontextmanager
from transformers import TextIteratorStreamer

# Fix UnicodeEncodeError on Windows terminal
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

# --- SECURITY: DISABLE TELEMETRY ---
os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["POSTHOG_DISABLED"] = "True"

from model_loader import load_model
from rag import retrieve_context, add_to_knowledge_base
from prompt_builder import build_prompt          # Returns (full_prompt, protocol_block)
from steganography import encode_hidden_text

print("Starting DevSec API...")

# ─────────────────────────────────────────────────────────────
# VRAM BUDGET — RTX 3050 (6 GB)
#
# Model at 4-bit:    ~4.97 GB
# Remaining VRAM:    ~1.03 GB
#
# Strategy:
#   - System prompt kept to ~30 tokens (identity only)
#   - Full fortress-trust prompt passed as user_prompt
#   - Tokenizer hard-truncates at MAX_INPUT_TOKENS if over budget
#   - MAX_NEW_TOKENS set to use remaining VRAM after input KV cache
#
# Formula: MAX_INPUT_TOKENS + MAX_NEW_TOKENS <= ~4096 total tokens
# RTX 3050 (6GB) can handle this with 4-bit quantization and expandable segments.
# ─────────────────────────────────────────────────────────────
MAX_INPUT_TOKENS = 2048   # Preserves full system instructions and multi-feature missions
MAX_NEW_TOKENS   = 2048   # Allows full synthesis of code for all 10 modules

# Disable TF32 — prevents CUBLAS errors with 4-bit on Ampere GPUs
if torch.cuda.is_available():
    torch.backends.cuda.matmul.allow_tf32 = False
    torch.backends.cudnn.allow_tf32 = False

# ─────────────────────────────────────────────────────────────
# LIFESPAN
# ─────────────────────────────────────────────────────────────
model = None
tokenizer = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, tokenizer
    print("Pre-loading models...")
    try:
        model, tokenizer = load_model()
        print("Models loaded successfully.")
    except Exception as e:
        print(f"ERROR loading models: {e}")
    yield
    if torch.cuda.is_available():
        torch.cuda.empty_cache()
    print("Shutdown: VRAM cleared.")

# ─────────────────────────────────────────────────────────────
# APP SETUP
# ─────────────────────────────────────────────────────────────
app = FastAPI(lifespan=lifespan)

allowed_origins = [
    os.getenv("FRONTEND_URL", "http://localhost:5173"),
    os.getenv("ADMIN_URL",    "http://localhost:5174"),
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if os.getenv("NODE_ENV") == "production":
    from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
    app.add_middleware(HTTPSRedirectMiddleware)

# ─────────────────────────────────────────────────────────────
# REQUEST MODEL
# ─────────────────────────────────────────────────────────────
class ProjectInput(BaseModel):
    project_type:     str
    tech_stack:       str
    feature:          str
    country:          str
    data_sensitivity: Optional[str]        = "High"
    scale:            Optional[str]        = "Production"
    auth_type:        Optional[str]        = "OAuth2/JWT"
    user_count:       Optional[str]        = "10k+"
    history:          Optional[List[dict]] = []
    chat_id:          Optional[str]        = None

# ─────────────────────────────────────────────────────────────
# HEALTH
# ─────────────────────────────────────────────────────────────
@app.get("/health")
def health_check():
    return {
        "status":       "ok",
        "model_loaded": model is not None,
        "device":       str(next(model.parameters()).device) if model else "None",
    }

# ─────────────────────────────────────────────────────────────
# HELPER — Mistral chat format tokenizer
# ─────────────────────────────────────────────────────────────
def _build_mistral_chat_tokens(system_prompt: str, user_prompt: str, device):
    """
    Builds Mistral Instruct v0.2 chat-format token ids.
    Uses apply_chat_template if available, otherwise manual template.
    """
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user",   "content": user_prompt},
    ]

    if hasattr(tokenizer, "apply_chat_template") and tokenizer.chat_template:
        formatted = tokenizer.apply_chat_template(
            messages,
            tokenize=False,
            add_generation_prompt=True,
        )
    else:
        # Manual Mistral instruct fallback
        formatted = (
            f"<s>[INST] <<SYS>>\n{system_prompt}\n<</SYS>>\n\n"
            f"{user_prompt} [/INST]"
        )

    tokens = tokenizer(
        formatted,
        return_tensors="pt",
        max_length=MAX_INPUT_TOKENS,
        truncation=True,
        padding=False,
    ).to(device)

    return tokens

# ─────────────────────────────────────────────────────────────
# GENERATE ENDPOINT
# ─────────────────────────────────────────────────────────────
@app.post("/generate")
async def generate(data: ProjectInput):
    global model, tokenizer

    if model is None:
        return JSONResponse(
            status_code=503,
            content={"error": "Model still loading. Please wait a moment."},
        )

    # ── Build user context for prompt_builder ─────────────────
    # Uses [[ MISSION: ]] marker so prompt_builder extracts it correctly
    user_context = (
        f"Deployment Platform: {data.project_type}\n"
        f"Tech Stack: {data.tech_stack}\n"
        f"Scale: {data.scale} ({data.user_count})\n"
        f"Data Sensitivity: {data.data_sensitivity}\n"
        f"Authentication: {data.auth_type}\n"
        f"Core Mission: {data.feature}\n"
        f"Jurisdiction: {data.country}\n"
        f"\n[[ MISSION: {data.feature} ]]\n"
        f"\nBuild a {data.scale}-level {data.feature} using {data.tech_stack} "
        f"for {data.country} jurisdiction."
    )

    rag_context = retrieve_context(
        f"{data.tech_stack} {data.feature} compliance {data.country}",
        chat_id=data.chat_id,
        country=data.country,
    )

    # ── Build prompt — original returns exactly 2 values ─────
    full_prompt, protocol_block = build_prompt(
        user_context,
        rag_context,
        data.history,
        data.tech_stack,
        data.data_sensitivity,
        data.scale,
        data.auth_type,
        data.user_count,
    )

    # ── System prompt: absolute minimum — identity only ───────
    # Kept to ~25 tokens so the full fortress-trust prompt
    # fits within MAX_INPUT_TOKENS without being trimmed.
    # The fortress-trust prompt already contains all instructions.
    system_prompt = "You are DevSecAI. Follow all instructions in the prompt exactly."

    # ── User prompt: full fortress-trust prompt (no trimming) ─
    # This preserves ALL 9 priorities and the complete response template.
    user_prompt = full_prompt

    device = next(model.parameters()).device

    # Free VRAM before generation
    gc.collect()
    if torch.cuda.is_available():
        torch.cuda.empty_cache()
        torch.cuda.ipc_collect()

    # ── Tokenize ──────────────────────────────────────────────
    raw_tokens = _build_mistral_chat_tokens(system_prompt, user_prompt, device)

    input_len = raw_tokens["input_ids"].shape[-1]
    print(f"[Tokens] Input: {input_len} / {MAX_INPUT_TOKENS} | Output budget: {MAX_NEW_TOKENS}")

    # ── Streamer ──────────────────────────────────────────────
    streamer = TextIteratorStreamer(
        tokenizer,
        skip_prompt=True,
        skip_special_tokens=True,
    )

    generation_kwargs = dict(
        **raw_tokens,
        streamer=streamer,
        max_new_tokens=MAX_NEW_TOKENS,
        do_sample=True,
        temperature=0.2,
        top_p=0.9,
        repetition_penalty=1.15,
        pad_token_id=tokenizer.eos_token_id,
    )

    def safe_generate():
        try:
            with torch.inference_mode():
                model.generate(**generation_kwargs)
        except Exception as e:
            print(f"[GEN_ERROR] {e}")
            streamer.on_finalized_text(
                f"\n\n[ERROR: Generation failed — {e}]",
                stream_end=True,
            )
        finally:
            try:
                streamer.text_queue.put(streamer.stop_signal)
            except Exception:
                pass

    thread = Thread(target=safe_generate, daemon=True)
    thread.start()

    async def event_generator():
        yield f"__CONTEXT__{rag_context}\u200B"

        full_result = []

        try:
            for new_text in streamer:
                full_result.append(new_text)
                yield new_text
        except Exception as e:
            print(f"[STREAM_ERROR] {e}")
            yield f"\n\n[STREAM ERROR: {e}]"
            return
        finally:
            if torch.cuda.is_available():
                torch.cuda.empty_cache()

        # ── Steganographic protocol injection ─────────────────
        final_visible_text = "".join(full_result).strip()

        if final_visible_text:
            encoded_output = encode_hidden_text(final_visible_text, protocol_block)
            start_marker = "\u200D\u200D\u200D"
            if start_marker in encoded_output:
                hidden_payload = start_marker + encoded_output.split(start_marker, 1)[1]
                yield hidden_payload

        # ── Self-learning quality gate ─────────────────────────
        is_substantial   = len(final_visible_text) > 500
        has_technical_kw = any(
            kw in final_visible_text.lower()
            for kw in ["security", "protocol", "encrypt", "implementation", "compliance"]
        )

        if is_substantial and has_technical_kw:
            try:
                add_to_knowledge_base(
                    final_visible_text,
                    {
                        "tech_stack":  data.tech_stack,
                        "country":     data.country,
                        "type":        "real_time_blueprint",
                        "chat_id":     data.chat_id or "unknown",
                        "hardened_at": datetime.now().isoformat(),
                    },
                )
                print("[Self-Learning] Intelligence stored.")
            except Exception as e:
                print(f"[Self-Learning] Failed: {e}")
        else:
            print("[Self-Learning] Skipped: insufficient depth or length.")

    return StreamingResponse(event_generator(), media_type="text/plain")

if __name__ == "__main__":
    import uvicorn
    # Use string reference "main:app" for better stability on Windows
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)