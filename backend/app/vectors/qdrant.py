from qdrant_client import QdrantClient
from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct
from uuid import uuid4
from app.core.config import settings

client = QdrantClient(url=settings.QDRANT_URL)

client = QdrantClient(url="http://localhost:6333")

def search(bot_id: str, vector):
    return client.search(
        collection_name=bot_id,
        query_vector=vector,
        limit=5
    )

def upsert_texts(bot_id: str, embeddings: list, texts: list):
    points = [
        PointStruct(
            id=str(uuid4()),
            vector=embeddings[i],
            payload={"text": texts[i]}
        )
        for i in range(len(texts))
    ]

    client.upsert(
        collection_name=bot_id,
        points=points
    )
