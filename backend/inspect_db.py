import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import os

# Set environment variables to match rag.py
os.environ["ANONYMIZED_TELEMETRY"] = "False"

def inspect_database():
    print("Connecting to ChromaDB...")
    
    # Use the same path calculation as the app
    base_dir = os.path.dirname(os.path.abspath(__file__))
    chroma_path = os.path.join(base_dir, "chroma_db")
    
    try:
        # Use PersistentClient (newer API) for consistency with ingest.py
        client = chromadb.PersistentClient(path=chroma_path)
        
        # 2. Get the collection
        collection_name = "devsec_knowledge"
        collection = client.get_or_create_collection(collection_name)

        
        # 3. Print Database Stats
        count = collection.count()
        print(f"\n[STATS]")
        print(f"Collection Name: {collection_name}")
        print(f"Number of items: {count}")

        if count == 0:
            print("\nThe database is currently empty. The AI will populate it as it 'learns' from high-quality generations.")
            return

        # 4. Show sample entries
        print(f"\n[LATEST ENTRIES (Top 5)]")
        results = collection.get(limit=5)
        
        for i in range(len(results['ids'])):
            doc_id = results['ids'][i]
            metadata = results['metadatas'][i]
            content = results['documents'][i]
            
            # Truncate content for display
            display_content = (content[:150] + '...') if len(content) > 150 else content
            
            print(f"\nID: {doc_id}")
            print(f"Metadata: {metadata}")
            print(f"Content: {display_content}")

        # 5. Optional: Quick Search Test
        print("\n" + "="*50)
        query = input("\nEnter a search term to test retrieval (or press Enter to exit): ")
        if query.strip():
            print(f"Searching for context related to: '{query}'...")
            
            # Need embedder to perform search
            embedder = SentenceTransformer("all-MiniLM-L6-v2")
            query_embedding = embedder.encode(query).tolist()
            
            search_results = collection.query(
                query_embeddings=[query_embedding],
                n_results=2
            )
            
            print("\n[MATCHING RESULTS]")
            for i, doc in enumerate(search_results['documents'][0]):
                print(f"\nMatch {i+1}:")
                print(doc)

    except Exception as e:
        print(f"Error accessing ChromaDB: {e}")

if __name__ == "__main__":
    inspect_database()
