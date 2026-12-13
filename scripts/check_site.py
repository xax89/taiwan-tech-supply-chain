"""Validate the site's CSV references and local links before sending a change for review."""
import csv
import json
import re
import sys
from collections import Counter
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
errors = []


def read_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        rows = list(reader)
    for index, row in enumerate(rows, 2):
        if None in row or None in row.values():
            errors.append(f"{path.name}:{index}: column count differs from header")
    return rows


def unique(rows, column, name):
    counts = Counter(row[column] for row in rows)
    for value, count in counts.items():
        if not value or count > 1:
            errors.append(f"{name}.{column}: blank or duplicate {value!r}")
    return set(counts)


def references(rows, field, allowed, name):
    for index, row in enumerate(rows, 2):
        for value in re.split("[；;]", row[field]):
            if value.strip() and value.strip() not in allowed:
                errors.append(f"{name}:{index}: unknown {field} {value!r}")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = []
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        for attr in ("href", "src"):
            if attrs.get(attr):
                self.links.append(attrs[attr])


def check_link(origin, value):
    url = urlsplit(value)
    if url.scheme or url.netloc:
        return
    target = (ROOT / unquote(url.path)).resolve() if url.path else ROOT / origin
    if not target.is_file():
        errors.append(f"{origin}: missing file {value}")
    elif url.fragment and target.name in anchors and unquote(url.fragment) not in anchors[target.name]:
        errors.append(f"{origin}: missing anchor {value}")


data = {p.stem: read_rows(p) for p in sorted((ROOT / "data").glob("*.csv"))}
ids = {key: unique(data[key], "id", key)
       for key in ("segments", "companies", "external_nodes", "events", "regions")}
unique(data["glossary"], "key", "glossary")
for name in ("company_facts", "relations", "events"):
    for index, row in enumerate(data[name], 2):
        if row["verified"] not in {"已查證", "一方稱"}:
            errors.append(f"{name}:{index}: unknown evidence status {row['verified']!r}")
if ids["companies"] & ids["external_nodes"]:
    errors.append("Company and external node IDs overlap")
nodes = ids["companies"] | ids["external_nodes"]
logo_dir = ROOT / "assets" / "company-logos"
manifest_path = logo_dir / "manifest.json"
if manifest_path.is_file():
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for node_id, record in manifest.items():
        if node_id not in nodes or record.get("file") != f"{node_id}.png":
            errors.append(f"Logo manifest: unknown ID or unexpected filename for {node_id!r}")
            continue
        logo = logo_dir / record["file"]
        if not logo.is_file() or not logo.read_bytes().startswith(b"\x89PNG\r\n\x1a\n"):
            errors.append(f"Logo manifest: missing PNG for {node_id!r}")
        if not record.get("source", "").startswith(("https://", "http://")):
            errors.append(f"Logo manifest: no source URL for {node_id!r}")

for name, field, targets in [
    ("companies", "segment_id", ids["segments"]), ("companies", "country", ids["regions"]),
    ("company_facts", "company_id", ids["companies"]), ("themes", "companies", ids["companies"]),
    ("events", "segments", ids["segments"]), ("events", "regions", ids["regions"] | {"全球"}),
    ("relations", "from", nodes), ("relations", "to", nodes), ("glossary", "segment_id", ids["segments"]),
]:
    references(data[name], field, targets, name)
pairs = {(r["from"], r["to"]): r["type"] for r in data["relations"]}
if len(pairs) != len(data["relations"]):
    errors.append("Duplicate directed pair in relations")
for relation in data["relations"]:
    if relation["nature"] not in {"supply", "cooperation", "planned", "product"}:
        errors.append(f"Missing relationship classification for {relation['from']} / {relation['to']}")
    if not {"event_period", "first_public_date"}.issubset(relation):
        errors.append("relations.csv: missing date columns")
        break
    disclosed = relation["first_public_date"]
    date_source = relation.get("date_source", "")
    if date_source and (not (relation["event_period"] or disclosed) or not urlsplit(date_source).netloc
                        or urlsplit(date_source).scheme not in {"http", "https"}):
        errors.append(f"Invalid date source for {relation['from']} / {relation['to']}")
    if disclosed:
        try:
            if not re.fullmatch(r"[0-9]{4}(?:-[0-9]{2}(?:-[0-9]{2})?)?", disclosed):
                raise ValueError
            parts = disclosed.split("-")
            year, month, day = (parts + ["01", "01"])[:3]
            date(int(year), int(month), int(day))
        except ValueError:
            errors.append(f"Invalid evidence publication date for {relation['from']} / {relation['to']}: {disclosed!r}")
for field in ("company_a", "company_b"):
    references(data["evidence_gaps"], field, nodes, "evidence_gaps")
for gap in data["evidence_gaps"]:
    published_type = pairs.get((gap["company_a"], gap["company_b"]), "")
    if gap.get("distinct_from_type", "") != published_type or (published_type and gap["question"] == published_type):
        errors.append(f"Review the distinction between pending and published claims for {gap['company_a']} / {gap['company_b']}")
    if not all(gap[field].strip() for field in ("review", "missing", "source", "checked")):
        errors.append(f"Incomplete evidence review: {gap['company_a']} / {gap['company_b']}")
for event in data["events"]:
    try:
        date.fromisoformat(event["sort"])
    except ValueError:
        errors.append(f"{event['id']}: invalid event sort date {event['sort']!r}")
    for entry in filter(None, event.get("policy_dates", "").split("；")):
        try:
            day, kind, detail = entry.split("|")
            date.fromisoformat(day)
            if not kind or not detail:
                raise ValueError
        except ValueError:
            errors.append(f"{event['id']}: invalid policy date {entry!r}")

pages = {p.name: Page(p) for p in ROOT.glob("*.html")}
anchors = {name: set(page.ids) for name, page in pages.items()}
for name, kind, prefix in [("value-chain.html","segments","seg-"), ("regions.html","regions","r-"),
                           ("events.html","events",""), ("companies.html","companies","c-")]:
    anchors[name].update(prefix + item for item in ids[kind])
anchors["companies.html"].update("c-" + item for item in ids["external_nodes"])
anchors["sources.html"].update("gap-" + gap["company_a"] + "-" + gap["company_b"] for gap in data["evidence_gaps"])
for name, page in pages.items():
    if len(page.ids) != len(set(page.ids)):
        errors.append(f"{name}: duplicate static ID")
    for link in page.links:
        check_link(name, link)
for rows in data.values():
    for row in rows:
        for value in row.values():
            for link in re.findall(r"\[[^\]]+\]\(([^)\s]+\.html[^)\s]*)\)", value or ""):
                check_link("index.html", link)

if errors:
    sys.exit("\n".join(errors))
print(f"{len(pages)} HTML pages, {len(data)} CSV files, "
      f"{len(nodes)} entity IDs and {len(data['relations'])} company relationships validated.")
