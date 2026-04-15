import os
import json
import chromadb
from sentence_transformers import SentenceTransformer
from typing import List

# Configuration
CHROMA_PATH = os.path.join(os.path.dirname(__file__), "../chroma_db")
DATA_PATH = os.path.join(os.path.dirname(__file__), "../../data")
MODEL_NAME = "all-MiniLM-L6-v2"
COLLECTION_NAME = "devsec_knowledge"

def load_documents(data_dir: str):
    documents = []
    metadatas = []
    ids = []
    
    print(f"Searching for rules in: {os.path.abspath(data_dir)}")
    
    for root, dirs, files in os.walk(data_dir):
        category = os.path.basename(root)
        for file in files:
            path = os.path.join(root, file)
            
            # --- HANDLE TEXT FILES ---
            if file.endswith(".txt"):
                content = ""
                try:
                    with open(path, "r", encoding="utf-8") as f:
                        content = f.read()
                except UnicodeDecodeError:
                    with open(path, "r", encoding="latin-1") as f:
                        content = f.read()

                if not content.strip():
                    continue

                words = content.split()
                chunk_size, overlap = 300, 50
                for i in range(0, len(words), chunk_size - overlap):
                    chunk = " ".join(words[i:i + chunk_size])
                    if chunk.strip():
                        documents.append(chunk)
                        metadatas.append({"source": file, "category": category, "type": "plaintext"})
                        ids.append(f"txt_{category}_{file}_{i}")
                print(f"  - Loaded text: {category}/{file}")

            # --- HANDLE JSON FILES ---
            elif file.endswith(".json"):
                try:
                    with open(path, "r", encoding="utf-8") as f:
                        data = json.load(f)
                    
                    if not isinstance(data, list):
                        continue
                        
                    for i, entry in enumerate(data):
                        # Convert structured JSON into a rich text chunk for the vector DB
                        rules_text = "\n".join([f"- {r['standard']} ({r['guideline']}): {r['detail']}" for r in entry.get('rules', [])])
                        bp_text = ", ".join(entry.get('best_practices', []))
                        
                        full_text = f"CATEGORY: {entry.get('category')}\nFEATURE: {entry.get('feature')}\n"
                        full_text += f"COMPLIANCE RULES:\n{rules_text}\n"
                        full_text += f"BEST PRACTICES: {bp_text}\n"
                        full_text += f"TECH: {', '.join(entry.get('tech_stack', []))}\n"
                        full_text += f"JURISDICTION: {', '.join(entry.get('jurisdictions', []))}"

                        documents.append(full_text)
                        metadatas.append({
                            "source": file, 
                            "category": entry.get('category'), 
                            "feature": entry.get('feature'),
                            "type": "structured_json"
                        })
                        ids.append(f"json_{file}_{i}")
                    print(f"  - Loaded structured JSON: {file} ({len(data)} entries)")
                except Exception as e:
                    print(f"  - Error loading JSON {file}: {e}")
                
    return documents, metadatas, ids

def ingest():
    print("\n--- Starting Enhanced Data Ingestion ---")
    model = SentenceTransformer(MODEL_NAME)
    documents, metadatas, ids = load_documents(DATA_PATH)
    
    if not documents:
        print("!!! No data found.")
        return

    print(f"Embedding {len(documents)} context chunks...")
    embeddings = model.encode(documents).tolist()
    
    client = chromadb.PersistentClient(path=CHROMA_PATH)
    try:
        client.delete_collection(COLLECTION_NAME)
    except:
        pass
        
    collection = client.create_collection(name=COLLECTION_NAME)
    collection.add(embeddings=embeddings, documents=documents, metadatas=metadatas, ids=ids)
    
    print(f"\nSUCCESS: Data Ingested (Total Chunks: {len(documents)})")

if __name__ == "__main__":
    ingest()


