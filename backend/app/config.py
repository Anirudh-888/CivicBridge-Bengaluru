"""
Application configuration.
All settings are read from environment variables (see .env.example).
"""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Database
    database_url: str = "postgresql+psycopg2://civicbridge:civicbridge@localhost:5432/civicbridge"

    # Upload storage â€” local filesystem for this prototype
    upload_dir: str = "uploads"

    # CORS â€” comma-separated list of allowed origins
    allowed_origins: str = "http://localhost:5173"

    # Application
    app_name: str = "CivicBridge Bengaluru"
    debug: bool = False

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


# Single shared instance imported everywhere
settings = Settings()

