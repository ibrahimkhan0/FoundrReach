
from sqlalchemy import inspect

from app.core.database import engine, init_db


def main():
    init_db()

    inspector = inspect(engine)

    tables = inspector.get_table_names()

    print("\nFoundrReach Database")
    print("=" * 40)

    for table in tables:
        print(f"\nTable: {table}")

        for column in inspector.get_columns(table):
            print(
                f"  - {column['name']}: "
                f"{column['type']}"
            )

    print("\n" + "=" * 40)
    print(f"Total tables: {len(tables)}")
    print("Database check completed successfully.")


if __name__ == "__main__":
    main()
