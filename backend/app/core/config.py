
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "FoundrReach"
    APP_ENV: str = "development"

    DATABASE_URL: str = "sqlite:///./data/foundrreach.db"

    FRONTEND_URL: str = "http://localhost:5173"

    DEMO_MODE: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    SMTP_ENABLED: bool = False
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    TEST_RECIPIENT_EMAIL: str = ""


settings = Settings()
