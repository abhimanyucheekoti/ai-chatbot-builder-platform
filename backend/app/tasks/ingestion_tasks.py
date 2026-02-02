from app.celery_app import celery_app
from app.services.chunking import chunk_text
from app.services.embedding_service import embed_texts
from app.vector.qdrant import upsert_texts

@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=5, retry_kwargs={"max_retries": 3})
def ingest_text_task(self, bot_id: str, text: str):
    chunks = chunk_text(text)
    embeddings = embed_texts(chunks)
    upsert_texts(bot_id, embeddings, chunks)
    return {"chunks": len(chunks)}
