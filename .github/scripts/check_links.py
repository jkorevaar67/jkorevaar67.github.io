#!/usr/bin/env python3
"""Check static internal HTML links in Wiznova without network or dependencies."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
import subprocess
from urllib.parse import unquote, urljoin, urlsplit, quote
from collections import Counter
import os
import sys

HOSTS = {"wiznova.nl", "www.wiznova.nl", "jkorevaar67.github.io"}
EXCLUDED = {".git", ".github", "node_modules", "__pycache__", ".venv"}
ATTRS = {
    "a": ("href",), "area": ("href",), "link": ("href",),
    "script": ("src",), "img": ("src",), "iframe": ("src",),
    "audio": ("src",), "video": ("src", "poster"), "source": ("src",),
    "track": ("src",), "embed": ("src",), "object": ("data",),
    "input": ("src",),
}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.base = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "base" and self.base is None and attrs.get("href"):
            self.base = attrs["href"]
        for attr in ATTRS.get(tag, ()):
            if attrs.get(attr):
                self.links.append((self.getpos()[0], attrs[attr]))


def listed_files(root):
    """Use tracked files (the deployable checkout), not local temporary files."""
    try:
        data = subprocess.run(
            ["git", "-C", str(root), "ls-files", "-z"], check=True,
            capture_output=True,
        ).stdout
        files = [os.fsdecode(p) for p in data.split(b"\0") if p]
    except (OSError, subprocess.CalledProcessError):
        files = [p.relative_to(root).as_posix() for p in root.rglob("*")
                 if p.is_file() and not p.is_symlink()]
    return {f for f in files if not EXCLUDED.intersection(Path(f).parts)
            and (root / f).is_file() and not (root / f).is_symlink()}


def local_path(value, base):
    """Return a decoded site path or None for external/fragment/dynamic URLs."""
    value = value.strip()
    if not value or value.startswith("#") or any(x in value for x in ("{{", "${", "<%", "{{{")):
        return None
    try:
        url = urlsplit(urljoin(base, value))
    except ValueError:
        return None
    if url.scheme not in ("http", "https") or url.hostname not in HOSTS:
        return None
    return unquote(url.path).lstrip("/")


def target_exists(path, files):
    if path == "":
        return "index.html" in files
    if path.endswith("/"):
        return path + "index.html" in files
    return path in files or path + "/index.html" in files


def scan(root, files=None):
    if files is None:
        files = listed_files(root)
    pages = sorted(f for f in files if f.lower().endswith((".html", ".htm")))
    missing = Counter()
    read_errors = []
    checked = 0
    for name in pages:
        page = Page()
        try:
            page.feed((root / name).read_text(encoding="utf-8-sig", errors="replace"))
            page.close()
        except (OSError, ValueError, AssertionError) as exc:
            read_errors.append((name, type(exc).__name__))
            continue
        base = "https://wiznova.nl/" + quote(name, safe="/")
        if page.base:
            base = urljoin(base, page.base)
        for line, value in page.links:
            target = local_path(value, base)
            if target is None:
                continue
            checked += 1
            if not target_exists(target, files):
                missing[(name, target)] += 1
    return pages, checked, missing, read_errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--report-only", action="store_true",
                        help="Report broken links without failing on historical issues.")
    args = parser.parse_args()
    pages, checked, missing, errors = scan(args.root.resolve())
    if not pages:
        print("Geen HTML-bestanden gevonden; controle niet uitgevoerd.", file=sys.stderr)
        return 2
    count = sum(missing.values())
    print(f"{len(pages)} HTML-pagina's; {checked} lokale verwijzingen gecontroleerd.")
    print(f"{count} ontbrekende verwijzingen ({len(missing)} unieke pagina/doel-combinaties).")
    # repr escapes control characters. Queries/fragments are intentionally omitted.
    for (source, target), occurrences in sorted(missing.items()):
        print(f"ONTBREEKT {source!r} -> {'/' + target!r} ({occurrences}x)")
    for name, kind in errors:
        print(f"LEESFOUT {name!r}: {kind}", file=sys.stderr)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as file:
            file.write(f"## Wiznova linkcontrole\n\n"
                       f"- HTML-pagina's: {len(pages)}\n"
                       f"- Lokale verwijzingen: {checked}\n"
                       f"- Ontbrekende verwijzingen: {count}\n"
                       f"- Leesfouten: {len(errors)}\n\n"
                       "Bekijk het taaklogboek voor bestandsnamen. "
                       "De controle wijzigt niets en test geen externe websites, "
                       "ankers, CSS-URL's, srcset of dynamische JavaScript-links.\n")
    if count and args.report_only and os.environ.get("GITHUB_ACTIONS") == "true":
        print(f"::warning::{count} ontbrekende lokale verwijzingen; zie taaklogboek.")
    return 2 if errors else (1 if count and not args.report_only else 0)


if __name__ == "__main__":
    sys.exit(main())
