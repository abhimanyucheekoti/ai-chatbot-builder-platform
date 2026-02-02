from openai import OpenAI

client = OpenAI()

def embed_texts(texts: list[str]):
    response = client.embeddings.create(
        model="text-embedding-3-large",
        input=texts
    )
    return [e.embedding for e in response.data]
