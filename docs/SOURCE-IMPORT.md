# Importing the recovered Iteration 07 source

The GitHub connector can create and update text files, but cannot transfer a binary ZIP from the ChatGPT file library directly into a GitHub repository. To avoid manual reconstruction or silent truncation, the repository now has a verified one-file import path.

## One-time action

1. Download the exact archive from the project's Library: `Blood-and-Laurel-iteration-07(3).zip`.
2. Open the existing `project-source/` folder in this repository and upload the archive there, naming it exactly `Blood-and-Laurel-iteration-07.zip`.
3. The `Import recovered Iteration 07 source` workflow verifies the archive SHA-256 and all 23 file hashes, then commits the original source and assets to their intended paths.
4. The same workflow then runs syntax checks, all Node regression tests, and the deterministic combat audit on both Ubuntu and Windows. A separate Windows job builds the NSIS installer and portable executable and uploads them as a downloadable Actions artifact.

The archive SHA-256 must equal:

`24b60f4a20f13fd91ac954dd78bc276dd498db6b3e8ff88201d0146f11f85c01`

The importer is deliberately strict: it rejects unexpected files, changed bytes, unsafe paths, and attempts to overwrite different existing files. It preserves the repository's improved README and active Windows workflow by placing the archive versions under `docs/`.

After this one-time upload, source changes pushed directly to `main` will trigger the normal cross-platform test workflow and Windows packaging workflow.

## Why the upload is needed

The recovered ZIP is stored in ChatGPT's Library, not in GitHub. The GitHub integration can create Git blobs and commits, but its available file-writing operations accept text content rather than a local binary file handle. This one-time upload bridges that boundary without inventing source code or weakening integrity checks.

This is the only manual step needed to bootstrap the complete project source into the repository.
