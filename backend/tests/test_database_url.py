from sqlalchemy.engine import make_url

from database import normalize_database_url


def test_normalize_database_url_keeps_sqlite_driver():
    url = normalize_database_url("sqlite+aiosqlite:///./dentalai.db")

    assert url == "sqlite+aiosqlite:///./dentalai.db"


def test_normalize_database_url_supports_neon_asyncpg_ssl():
    url = make_url(
        normalize_database_url(
            "postgresql://user:password@db.example.test/dentalai?sslmode=require"
        )
    )

    assert url.drivername == "postgresql+asyncpg"
    assert url.query["ssl"] == "require"
    assert "sslmode" not in url.query
