import os
import chromadb
from sentence_transformers import SentenceTransformer
from typing import List

# Configuration
CHROMA_PATH = os.path.join(os.path.dirname(__file__), "../chroma_db")
DATA_PATH = os.path.join(os.path.dirname(__file__), "../../data")
MODEL_NAME = "all-MiniLM-L6-v2"

def load_documents(data_dir: str):
    documents = []
    metadata = []
    ids = []
    
    idx = 0
    for root, dirs, files in os.walk(data_dir):
        category = os.path.basename(root)
        for file in files:
            if file.endswith(".txt"):
                path = os.path.join(root, file)
                try:
                    with open(path, "r", encoding="utf-8") as f:
                        content = f.read()
                except UnicodeDecodeError:
                    # fallback to a less strict encoding
                    with open(path, "r", encoding="latin-1") as f:
                        content = f.read()
                    # Chunking (approx 300 words, 50 overlap)
                    words = content.split()
                    chunk_size = 300
                    overlap = 50
                    chunks = []
                    
                    if len(words) <= chunk_size:
                        chunks.append(" ".join(words))
                    else:
                        for i in range(0, len(words), chunk_size - overlap):
                            chunk = " ".join(words[i:i + chunk_size])
                            chunks.append(chunk)

                    for i, chunk in enumerate(chunks):
                        documents.append(chunk)
                        metadata.append({"source": file, "category": category, "chunk_id": i})
                        ids.append(f"{category}_{file}_{i}")
                        idx += 1
    return documents, metadata, ids

def ingest():
    print("Initializing embedding model...")
    model = SentenceTransformer(MODEL_NAME)
    
    print("Loading documents...")
    documents, metadata, ids = load_documents(DATA_PATH)
    
    if not documents:
        print("No documents found to ingest!")
        return

    print(f"Generating embeddings for {len(documents)} chunks...")
    embeddings = model.encode(documents).tolist()
    
    print("Storing in ChromaDB...")
    client = chromadb.PersistentClient(path=CHROMA_PATH)
    collection = client.get_or_create_collection(name="devsec_rules")
    
    # Add to collection
    collection.add(
        embeddings=embeddings,
        documents=documents,
        metadatas=metadata,
        ids=ids
    )
    print(f"Successfully ingested {len(documents)} document chunks into {CHROMA_PATH}")

if __name__ == "__main__":
    ingest()
