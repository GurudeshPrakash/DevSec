import os
import chromadb
from sentence_transformers import SentenceTransformer

CHROMA_PATH = os.path.join(os.path.dirname(__file__), "../chroma_db")
MODEL_NAME = "all-MiniLM-L6-v2"

class DevSecRetriever:
    def __init__(self):
        self.model = SentenceTransformer(MODEL_NAME)
        self.client = chromadb.PersistentClient(path=CHROMA_PATH)
        self.collection = self.client.get_collection(name="devsec_rules")

    def retrieve(self, query: str, n_results: int = 5):
        query_embedding = self.model.encode([query]).tolist()
        results = self.collection.query(
            query_embeddings=query_embedding,
            n_results=n_results
        )
        
        formatted_results = []
        for i in range(len(results['documents'][0])):
            formatted_results.append({
                "content": results['documents'][0][i],
                "metadata": results['metadatas'][0][i]
            })
        return formatted_results

# Shared retriever instance
_retriever = DevSecRetriever()

def retrieve_context(query: str):
    results = _retriever.retrieve(query)
    return "\n".join([f"- {res['content']}" for res in results])

if __name__ == "__main__":
    # Test retrieval
    retriever = DevSecRetriever()
    results = retriever.retrieve("How to secure a React login form in Sri Lanka?")
    for res in results:
        print(f"[{res['metadata']['category']}] {res['content']}")
