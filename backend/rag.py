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


import uuid

def retrieve_context(query, top_k=1, chat_id=None):
    query_embedding = embedder.encode(query).tolist()
    
    docs = []
    
    # Phase 2 Implementation: Semantic Chat Memory Retrieval
    if chat_id:
        chat_results = collection.query(
            query_embeddings=[query_embedding],
            n_results=1,
            where={"chat_id": chat_id},
            include=["documents", "distances"]
        )
        if chat_results["documents"] and len(chat_results["documents"][0]) > 0:
            doc = chat_results["documents"][0][0]
            dist = chat_results["distances"][0][0]
            if dist < 1.4:
                docs.append(f"### SEMANTIC MEMORY (PREVIOUS TURN FROM THIS CHAT):\n{doc[:1200]}")

    # Global DevSec Training Vault
    global_results = collection.query(
        query_embeddings=[query_embedding],
        n_results=1,
        include=["documents", "distances"]
    )
    
    if global_results["documents"] and len(global_results["documents"][0]) > 0:
        doc = global_results["documents"][0][0]
        dist = global_results["distances"][0][0]
        if dist < 1.5:
            # Increased clipping to 1500 to prevent 'emptiness' in strategy sections
            docs.append(f"### DEVSEC GLOBAL VAULT:\n{doc[:1500]}")

    return "\n\n".join(docs)


def add_to_knowledge_base(text, metadata):
    """
    Self-learning mechanism: Automatically adds successful generations 
    to the vector database for future reference.
    """
    try:
        unique_id = str(uuid.uuid4())
        embedding = embedder.encode(text).tolist()
        
        collection.add(
            ids=[unique_id],
            embeddings=[embedding],
            documents=[text],
            metadatas=[metadata]
        )
        print(f"[Self-Learning] Stored new intelligence: {unique_id}")
    except Exception as e:
        print(f"Error in self-learning storage: {str(e)}")

