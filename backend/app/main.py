from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.routes.auth import router as auth_router
from app.api.routes.chat import router as chat_router
from app.api.routes.documents import router as documents_router
from app.api.routes.health import router as health_router
from app.core.exceptions import global_handler, http_handler, validation_handler
from app.core.logging import setup_logging
from app.core.observability import initialize_observability
from app.core.settings import get_settings
from app.db.connection import initialize_database, init_pool, close_pool
from app.middleware.auth_middleware import auth_middleware


@asynccontextmanager
async def lifespan(_app: FastAPI):
    setup_logging()
    init_pool()
    initialize_database()
    initialize_observability()
    yield
    close_pool()


settings = get_settings()

app = FastAPI(title="Quarry", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(StarletteHTTPException, http_handler)
app.add_exception_handler(RequestValidationError, validation_handler)
app.add_exception_handler(Exception, global_handler)

app.middleware("http")(auth_middleware)

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(documents_router)
app.include_router(chat_router)
