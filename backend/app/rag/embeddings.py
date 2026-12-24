from typing import Any

from app.core.config import settings

_model: Any = None


def get_embedding_model() -> Any:
    global _model

    if _model is None:
        from sentence_transformers import SentenceTransformer

        _model = SentenceTransformer(settings.embedding_model_name)

    return _model


def generate_embeddings(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []

    model = get_embedding_model()
    vectors = model.encode(
        texts,
        batch_size=32,
        show_progress_bar=False,
        convert_to_numpy=True,
    )
    return [[float(value) for value in vector] for vector in vectors]


def generate_query_embedding(query: str) -> list[float]:
    model = get_embedding_model()
    vector = model.encode(query, convert_to_numpy=True)
    return [float(value) for value in vector]