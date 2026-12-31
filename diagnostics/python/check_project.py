#!/usr/bin/env python3
"""Static diagnostics for Chess Academy. Uses only the Python standard library."""
from __future__ import annotations

from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]
HTML_FILES = ("index.html", "scacchiera.html")
JS_FILES = ("app.js", "academy.js")
ERRORS: list[str] = []
WARNINGS: list[str] = []


class PageParser(HTMLParser):
    def __init__(self, filename: str) -> None:
        super().__init__(convert_charrefs=True)
        self.filename = filename
        self.ids: dict[str, int] = defaultdict(int)
        self.references: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        element_id = values.get("id")
        if element_id:
            self.ids[element_id] += 1
        for attribute in ("src", "href"):
            value = values.get(attribute)
            if value:
                self.references.append(value)


def check_html() -> None:
    for relative in HTML_FILES:
        page = ROOT / relative
        if not page.is_file():
            ERRORS.append(f"File HTML mancante: {relative}")
            continue
        parser = PageParser(relative)
        try:
            parser.feed(page.read_text(encoding="utf-8"))
        except (UnicodeDecodeError, OSError) as exc:
            ERRORS.append(f"{relative}: impossibile leggere il file ({exc})")
            continue

        for element_id, count in parser.ids.items():
            if count > 1:
                ERRORS.append(f"{relative}: id duplicato '{element_id}' ({count} volte)")

        for raw in parser.references:
            parsed = urlsplit(raw)
            if parsed.scheme or raw.startswith(("#", "//", "data:")):
                continue
            path = unquote(parsed.path)
            if not path:
                continue
            target = (ROOT / path.lstrip("/")) if path.startswith("/") else (page.parent / path)
            if not target.exists():
                ERRORS.append(f"{relative}: riferimento locale non trovato: {raw}")


def check_javascript() -> None:
    # $() is querySelector (one element); $$() is querySelectorAll (many elements).
    single_element_collection = re.compile(
        r'(?<!\$)(?:\$|document\s*\.\s*querySelector)\s*\([^)]*\)\s*\.\s*(?:forEach|map|filter)\s*\('
    )
    for relative in JS_FILES:
        file = ROOT / relative
        if not file.is_file():
            WARNINGS.append(f"File JavaScript non trovato: {relative}")
            continue
        source = file.read_text(encoding="utf-8")
        for match in single_element_collection.finditer(source):
            line = source.count("\n", 0, match.start()) + 1
            ERRORS.append(
                f"{relative}:{line}: querySelector seleziona un solo elemento; "
                "usa querySelectorAll (o $$) per forEach/map/filter."
            )


def main() -> int:
    print("Chess Academy · Repair Lab")
    check_html()
    check_javascript()

    for warning in WARNINGS:
        print(f"AVVISO: {warning}")
    for error in ERRORS:
        print(f"ERRORE: {error}")

    if ERRORS:
        print(f"\nControllo fallito: {len(ERRORS)} problema/i, {len(WARNINGS)} avviso/i.")
        return 1
    print(f"\nControllo superato: nessun problema rilevato ({len(WARNINGS)} avvisi).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
