import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import os

# Disable telemetry to prevent crashes
os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["CHROMA_TELEMETRY_NOOP"] = "True"

embedder = SentenceTransformer("all-MiniLM-L6-v2", device="cpu")

# Use PersistentClient for better stability and explicit telemetry disabling
client = chromadb.PersistentClient(
    path="./chroma_db",
    settings=Settings(anonymized_telemetry=False)
)

collection = client.get_or_create_collection("devsec_knowledge")


import uuid

def retrieve_context(query, top_k=1, chat_id=None, country=None):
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
            if dist < 1.2: # Tightened distance threshold for semantic memory
                docs.append(f"### SEMANTIC MEMORY (PREVIOUS TURN FROM THIS CHAT):\n{doc[:800]}")

    # Phase 3 Implementation: Regional Knowledge Retrieval
    if country:
        regional_results = collection.query(
            query_embeddings=[query_embedding],
            n_results=1,
            where={"country": country},
            include=["documents", "distances"]
        )
        if regional_results["documents"] and len(regional_results["documents"][0]) > 0:
            doc = regional_results["documents"][0][0]
            dist = regional_results["distances"][0][0]
            if dist < 1.4: # Tightened for regional context
                docs.append(f"### REGIONAL SECURITY KNOWLEDGE ({country.upper()} SPECIFIC):\n{doc[:1000]}")

    # Global DevSec Training Vault (Fallback)
    global_results = collection.query(
        query_embeddings=[query_embedding],
        n_results=1,
        include=["documents", "distances", "metadatas"]
    )
    
    if global_results["documents"] and len(global_results["documents"][0]) > 0:
        doc = global_results["documents"][0][0]
        dist = global_results["distances"][0][0]
        meta = global_results["metadatas"][0][0]
        
        # If we already have regional context, only add global if it's very relevant
        # or label it as general knowledge
        if dist < 1.4:
            doc_country = meta.get("country", "Universal")
            if country and doc_country != country:
                label = f"### GENERAL KNOWLEDGE (SOURCE: {doc_country.upper()} - ADVISORY ONLY)"
            else:
                label = f"### DEVSEC GLOBAL VAULT ({doc_country.upper()}):"
                
            docs.append(f"{label}\n{doc[:1000]}")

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

