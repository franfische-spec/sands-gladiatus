# Importing the recovered Iteration 07 source

The GitHub connector can create and update text files, but cannot transfer a binary ZIP from the ChatGPT file library directly into a GitHub repository. To avoid manual reconstruction or silent truncation, the repository now has a verified one-file import path.

## One-time action

1. Download the exact archive from the project's Library: `Blood-and-Laurel-iteration-07(3).zip`.
2. In the GitHub repository, create the folder `project-source` and upload the archive as `project-source/Blood-and-Laurel-iteration-07.zip`.
3. The `Import recovered Iteration 07 source` workflow will verify the archive SHA-256 and all 23 file hashes, then commit the original source and assets to their intended paths.

The archive SHA-256 must equal:

`24b60f4a20f13fd91ac954dd78bc276dd498db6b3e8ff88201d0146f11f85c01`

The importer is deliberately strict: it rejects unexpected files, changed bytes, unsafe paths, and attempts to overwrite different existing files. It preserves the repository's improved README and active Windows workflow by placing the archive versions under `docs/`.

After the importer commits, the cross-platform test workflow and Windows packaging workflow will run against the real repository source. Their results and artifacts can then be inspected and corrected in subsequent commits.

## Why the upload is needed

The recovered ZIP is stored in ChatGPT's Library, not in GitHub. The GitHub integration can create Git blobs and commits, but its available file-writing operations accept text content rather than a local binary file handle. This one-time upload bridges that boundary without inventing source code or weakening integrity checks.
