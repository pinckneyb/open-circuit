"""Package a fresh production build and source without private workspace files."""

from pathlib import Path
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "generated-artifacts"
ARCHIVE = OUT / "open-circuit-complete.zip"
FILES = [
    ".gitignore", ".replitignore", ".replit", "README.md", "replit.md",
    "index.html", "package.json", "package-lock.json", "vite.config.mjs",
]
DIRS = ["src", "public", "tests", "docs", "tools", "dist"]


def main():
    if not (ROOT / "dist/index.html").is_file():
        raise SystemExit("Run npm run build before exporting.")
    paths = [ROOT / name for name in FILES]
    for name in DIRS:
        paths.extend(p for p in (ROOT / name).rglob("*") if p.is_file())
    payload = {}
    for path in sorted(set(paths)):
        if path.is_symlink():
            raise SystemExit(f"Refusing symlink: {path.relative_to(ROOT)}")
        relative = path.relative_to(ROOT).as_posix()
        data = path.read_bytes()
        if relative == "package-lock.json":
            lock = json.loads(data)
            for package in lock.get("packages", {}).values():
                resolved = package.get("resolved", "")
                internal = "http://package-firewall.replit.internal/npm/"
                internal_https = "https://package-firewall.replit.internal/npm/"
                for prefix in (internal, internal_https):
                    if resolved.startswith(prefix):
                        package["resolved"] = (
                            "https://registry.npmjs.org/" + resolved[len(prefix):]
                        )
            data = (json.dumps(lock, indent=2) + "\n").encode()
        payload[relative] = data
    payload["START-HERE.txt"] = (
        "OPEN CIRCUIT — TAPE STUDIES\n\n"
        "Read docs/COMPLETE-GUIDE.md for complete musical and technical notes.\n"
        "Read docs/EXPORT-VERIFICATION.md for this export's verification limits.\n\n"
        "SOURCE: Node.js 24+, then npm ci and npm run dev.\n"
        "BUILT COPY: serve dist/ using any static HTTP server on localhost,\n"
        "or an HTTPS host. Python example:\n"
        "  python3 -m http.server 5000 --directory dist\n"
        "Open http://localhost:5000 and tap Start listening.\n"
        "Use headphones, start quietly, save WAVs before leaving.\n\n"
        "No secrets, database, backend, samples, or paid unlocks are required.\n"
        "External Google Fonts are optional; system fallbacks are provided.\n"
        "Dependency downloads need internet. node_modules is not bundled.\n"
        "See SHA256SUMS.txt for archive file integrity checks.\n"
    ).encode()
    payload["SHA256SUMS.txt"] = "".join(
        f"{hashlib.sha256(data).hexdigest()}  {name}\n"
        for name, data in sorted(payload.items())
    ).encode()
    OUT.mkdir(exist_ok=True)
    with zipfile.ZipFile(ARCHIVE, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, data in sorted(payload.items()):
            archive.writestr("open-circuit/" + name, data)
    with zipfile.ZipFile(ARCHIVE) as archive:
        bad = archive.testzip()
        if bad:
            raise SystemExit(f"Corrupt ZIP member: {bad}")
    print(f"Created {ARCHIVE.relative_to(ROOT)} ({ARCHIVE.stat().st_size:,} bytes)")
    print(f"Included {len(payload)} files, including per-file SHA-256 checksums.")


if __name__ == "__main__":
    main()
