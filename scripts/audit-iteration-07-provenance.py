#!/usr/bin/env python3
"""Read-only audit of the recovered Iteration 07 archive against import and HEAD."""
from __future__ import annotations

import hashlib
import importlib.util
import json
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
IMPORT_COMMIT = "9e5cd3b980a530505a7cf585cb6877539935fe97"
ARCHIVE = ROOT / "project-source" / "Blood-and-Laurel-iteration-07.zip"
OUTPUT_JSON = ROOT / "iteration-07-provenance-audit.json"
OUTPUT_MD = ROOT / "iteration-07-provenance-audit.md"
AUDIT_SCHEMA_VERSION = 2


def load_import_contract():
    path = ROOT / "scripts" / "import-iteration-07.py"
    spec = importlib.util.spec_from_file_location("iteration_07_import_contract", path)
    if spec is None or spec.loader is None:
        raise RuntimeError("Could not load scripts/import-iteration-07.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def git_bytes(revision: str, path: str) -> bytes | None:
    result = subprocess.run(
        ["git", "show", f"{revision}:{path}"],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    if result.returncode != 0:
        return None
    return result.stdout


def git_history(path: str) -> list[dict[str, str]]:
    """Return every path-touching commit after import, newest first."""
    result = subprocess.run(
        ["git", "log", "--format=%H%x09%cs%x09%s",
         f"{IMPORT_COMMIT}..HEAD", "--", path],
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"Could not inspect Git history for {path}: {result.stderr.strip()}"
        )
    entries: list[dict[str, str]] = []
    for line in result.stdout.splitlines():
        sha, sep, remainder = line.partition("\t")
        date, sep2, subject = remainder.partition("\t")
        if sha and sep and sep2:
            entries.append({"sha": sha, "date": date, "subject": subject})
    return entries


def digest(data: bytes | None) -> str | None:
    return hashlib.sha256(data).hexdigest() if data is not None else None


def main() -> int:
    contract = load_import_contract()
    expected_archive_sha = contract.EXPECTED_ARCHIVE_SHA256
    expected_files = contract.EXPECTED_FILES
    overrides = contract.DESTINATION_OVERRIDES
    archive_root = contract.ARCHIVE_ROOT

    if not ARCHIVE.is_file():
        raise RuntimeError(f"Original archive missing: {ARCHIVE.relative_to(ROOT)}")

    archive_bytes = ARCHIVE.read_bytes()
    archive_sha = hashlib.sha256(archive_bytes).hexdigest()
    if archive_sha != expected_archive_sha:
        raise RuntimeError(
            f"Archive SHA-256 mismatch: expected {expected_archive_sha}, got {archive_sha}"
        )

    with zipfile.ZipFile(ARCHIVE) as archive:
        members = {
            name[len(archive_root) + 1:]: archive.read(name)
            for name in archive.namelist()
            if name.startswith(archive_root + "/") and not name.endswith("/")
        }

    if set(members) != set(expected_files):
        missing = sorted(set(expected_files) - set(members))
        extra = sorted(set(members) - set(expected_files))
        raise RuntimeError(f"Archive inventory mismatch; missing={missing}; extra={extra}")

    rows: list[dict] = []
    for original_path, (expected_sha, expected_size) in expected_files.items():
        archive_data = members[original_path]
        archive_actual_sha = digest(archive_data)
        if len(archive_data) != expected_size or archive_actual_sha != expected_sha:
            raise RuntimeError(
                f"Manifest does not match original archive bytes for {original_path}"
            )

        repository_path = overrides.get(original_path, original_path)
        imported_data = git_bytes(IMPORT_COMMIT, repository_path)
        current_data = git_bytes("HEAD", repository_path)
        imported_sha = digest(imported_data)
        current_sha = digest(current_data)
        import_exact = imported_data == archive_data
        current_exact = current_data == archive_data

        if imported_data is None:
            status = "missing_at_import"
        elif import_exact and current_exact:
            status = "preserved_exact"
        elif import_exact and not current_exact:
            status = "changed_after_import"
        elif not import_exact and current_exact:
            status = "corrected_after_import"
        else:
            status = "different_at_import_and_head"

        history = git_history(repository_path)
        row = {
            "archive_path": original_path,
            "repository_path": repository_path,
            "path_override": repository_path != original_path,
            "archive_bytes": len(archive_data),
            "archive_sha256": archive_actual_sha,
            "import_sha256": imported_sha,
            "head_sha256": current_sha,
            "import_exact": import_exact,
            "head_exact": current_exact,
            "status": status,
            "history_commit_count": len(history),
            "first_change_after_import": history[-1] if history else None,
            "latest_change_after_import": history[0] if history else None,
            "history_since_import": history,
        }

        if repository_path != original_path:
            root_data = git_bytes("HEAD", original_path)
            row["modern_root_path_sha256"] = digest(root_data)
            row["modern_root_path_differs_from_archive"] = root_data != archive_data

        rows.append(row)

    summary = {
        "audit_schema_version": AUDIT_SCHEMA_VERSION,
        "post_import_history_complete": True,
        "archive": ARCHIVE.relative_to(ROOT).as_posix(),
        "archive_sha256": archive_sha,
        "import_commit": IMPORT_COMMIT,
        "head_commit": subprocess.check_output(
            ["git", "rev-parse", "HEAD"], cwd=ROOT, text=True
        ).strip(),
        "file_count": len(rows),
        "exact_at_import": sum(row["import_exact"] for row in rows),
        "exact_at_head": sum(row["head_exact"] for row in rows),
        "changed_after_import": sum(row["status"] == "changed_after_import" for row in rows),
        "different_at_import_and_head": sum(
            row["status"] == "different_at_import_and_head" for row in rows
        ),
        "preserved_path_overrides": [
            {
                "archive_path": row["archive_path"],
                "repository_path": row["repository_path"],
                "modern_root_path_differs_from_archive": row.get(
                    "modern_root_path_differs_from_archive"
                ),
            }
            for row in rows if row["path_override"]
        ],
        "rows": rows,
    }

    OUTPUT_JSON.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    lines = [
        "# Iteration 07 source provenance audit",
        "",
        f"- Archive SHA-256: `{archive_sha}`",
        f"- Import commit: `{IMPORT_COMMIT}`",
        f"- Audited HEAD: `{summary['head_commit']}`",
        "- Complete post-import commit history: **included in JSON for every mapped path**",
        f"- Archive entries verified against manifest: **{len(rows)}/{len(rows)}**",
        f"- Exact at import commit: **{summary['exact_at_import']}/{len(rows)}**",
        f"- Exact at current HEAD: **{summary['exact_at_head']}/{len(rows)}**",
        "",
        "| Archive path | Repository path | At import | At HEAD | Classification |",
        "|---|---|---:|---:|---|",
    ]
    for row in rows:
        lines.append(
            f"| `{row['archive_path']}` | `{row['repository_path']}` | "
            f"{'exact' if row['import_exact'] else 'different'} | "
            f"{'exact' if row['head_exact'] else 'different/missing'} | "
            f"`{row['status']}` |"
        )
    lines.extend(["", "## Per-file history since import", ""])
    for row in rows:
        lines.append(f"### `{row['archive_path']}`")
        if row["path_override"]:
            lines.append(
                f"- Preserved archive path: `{row['repository_path']}`; "
                f"root path differs from archive: "
                f"`{row.get('modern_root_path_differs_from_archive')}`."
            )
        history = row["history_since_import"]
        if not history:
            lines.append("- No commits touching the preserved repository path after import.")
        else:
            first = history[-1]
            latest = history[0]
            lines.append(
                f"- {len(history)} post-import commit(s); first: "
                f"`{first['sha'][:12]}` ({first['date']}) — {first['subject']}; "
                f"latest: `{latest['sha'][:12]}` ({latest['date']}) — {latest['subject']}."
            )
            lines.append("- Complete commit history is retained in the JSON artifact.")
        lines.append("")
    OUTPUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in summary.items() if k != "rows"}, indent=2))
    print(f"Wrote {OUTPUT_JSON.name} and {OUTPUT_MD.name}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"PROVENANCE AUDIT FAILED: {exc}", file=sys.stderr)
        raise SystemExit(1)
