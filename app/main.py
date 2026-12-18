from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.routes.chat import router as chat_router
from app.api.routes.health import router as health_router
from app.api.routes.upload import router as upload_router
from app.core.observability import initialize_observability
from app.db.database import initialize_database


@asynccontextmanager
async def lifespan(_app: FastAPI):
    initialize_database()
    initialize_observability()
    yield


app = FastAPI(title="Production RAG", lifespan=lifespan)
app.include_router(health_router)
app.include_router(upload_router)
app.include_router(chat_router)
