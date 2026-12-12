"""Compare two ways of indexing a fictional decision log with SQLite FTS5."""

import sqlite3
import sys


HEADINGS = ("Export", "Retention", "Decision")
ROWS = [
    ("Invoice", "30 days", "Keep a short window for corrections"),
    ("Refund", "90 days", "Allow for delayed settlements"),
    ("Shipment", "14 days", "Cover typical delivery times"),
]


def search(query, include_headings):
    database = sqlite3.connect(":memory:")
    try:
        database.execute("CREATE VIRTUAL TABLE decisions USING fts5(body)")
        for row in ROWS:
            fields = [
                f"{heading}: {value}" if include_headings else value
                for heading, value in zip(HEADINGS, row)
            ]
            database.execute("INSERT INTO decisions VALUES (?)", (" | ".join(fields),))

        # Quote each word so the sample query is treated as literal search terms.
        terms = ['"' + word.replace('"', '""') + '"' for word in query.split()]
        if not terms:
            return []
        return database.execute(
            "SELECT body FROM decisions WHERE decisions MATCH ? ORDER BY rank LIMIT 5",
            (" AND ".join(terms),),
        ).fetchall()
    finally:
        database.close()


if __name__ == "__main__":
    query = " ".join(sys.argv[1:]) or "invoice retention"
    print("Query:", query)
    for label, headings in [("Values only", False), ("With headings", True)]:
        matches = search(query, headings)
        print(label)
        if not matches:
            print("  No match")
        for (result,) in matches:
            print(" ", result)
