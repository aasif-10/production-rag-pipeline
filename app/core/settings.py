from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )

    pinecone_api_key: str
    pinecone_index_host: str
    pinecone_ready_timeout: int

    groq_api_key: str
    groq_model: str
    embedding_model: str

    supabase_project_url: str
    supabase_api_key: str
    supabase_bucket_name: str

    database_url: str

    rius_api_key: str
    rius_service_name: str
    rius_disabled: bool
    rius_capture_content: bool

    session_secret_key: str
    demo_email: str
    demo_password: str 
    demo_user_id: str


def get_settings() -> Settings:
    return Settings()
