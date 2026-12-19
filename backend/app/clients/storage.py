from supabase import Client, create_client

from app.core.settings import get_settings

settings = get_settings()

SUPABASE_BUCKET_NAME = settings.supabase_bucket_name
supabase: Client = create_client(
    settings.supabase_project_url,
    settings.supabase_api_key,
)
