import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import os

# Disable telemetry to prevent crashes
os.environ["ANONYMIZED_TELEMETRY"] = "False"

embedder = SentenceTransformer("all-MiniLM-L6-v2")

client = chromadb.Client(
    Settings(
        persist_directory="./chroma_db",
        anonymized_telemetry=False
    )
)

collection = client.get_or_create_collection("devsec_knowledge")


def retrieve_context(query, top_k=4):
    query_embedding = embedder.encode(query).tolist()

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k
    )

    if results["documents"] and len(results["documents"]) > 0:
        return "\n".join(results["documents"][0])

    return ""
