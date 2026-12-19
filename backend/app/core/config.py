"""Runtime settings, read from the environment with safe defaults."""

import os


class Settings:
    app_title = "QubitTouch Studio API"
    app_version = "1.0.0"
    cors_origins = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
        ).split(",")
        if origin.strip()
    ]
    groq_api_key = os.getenv("GROQ_API_KEY", "")
    supabase_url = os.getenv("SUPABASE_URL", "")
    supabase_anon_key = os.getenv("SUPABASE_ANON_KEY", "")


settings = Settings()
