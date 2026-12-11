from pathlib import Path

from alembic.config import Config
from sqlalchemy import create_engine, inspect

from alembic import command


def test_alembic_upgrade_and_downgrade(tmp_path: Path) -> None:
    db_path = tmp_path / "migration_test.db"
    backend_dir = Path(__file__).resolve().parents[1]
    alembic_cfg = Config(str(backend_dir / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(backend_dir / "alembic"))
    alembic_cfg.set_main_option("sqlalchemy.url", f"sqlite:///{db_path}")

    command.upgrade(alembic_cfg, "head")
    engine = create_engine(f"sqlite:///{db_path}")
    tables = set(inspect(engine).get_table_names())
    expected = {
        "users",
        "workspaces",
        "workspace_members",
        "audit_logs",
        "creator_profiles",
        "creator_personas",
        "persona_versions",
        "social_accounts",
        "social_account_tokens",
        "social_analytics_entries",
    }
    assert expected.issubset(tables)

    command.downgrade(alembic_cfg, "base")
    tables_after_down = set(inspect(engine).get_table_names())
    assert "users" not in tables_after_down

    command.upgrade(alembic_cfg, "head")
    engine.dispose()
