# Validate the bundle

Run `make validate-upload` on your exported bundle before uploading. The gate checks structure, schema, and file references in both directions — anything it catches here saves a rejection post upload. The gate runs on the **unencrypted** bundle; `bp-submitter` handles encryption and upload in [Upload to BigPicture](../../../datasets/submission/bp-submission-pipeline/upload.llms.md).

## What it checks

The gate runs five checks in order and stops at the first failure:

| Check | What it looks for |
|----|----|
| **Structure** | Root dir named `DATASET_<alias>`; required folders (`METADATA/`, `LANDING_PAGE/`, `PRIVATE/`) present; required metadata XML files present. The `LANDING_PAGE/` folder is required, but a missing `landing_page.xml` inside it is a **WARN**, not a FAIL |
| **XSD schema** | Every metadata XML file present, including `staining.xml` and `landing_page.xml`, validates against its BigPicture metaflex XSD. All violations are listed. An empty `checksum` or `unencrypted_checksum` is allowed, since `bp-submitter` fills them in at upload |
| **Observations** | Every image has a connected observation |
| **Forward references** | Every annotation and landing-page thumbnail file named in metadata actually exists on disk |
| **Reverse references (orphans)** | Every file in `IMAGES/`, `ANNOTATIONS/`, and `LANDING_PAGE/THUMBNAILS/` is referenced by at least one metadata entity |

> **NOTE:**
>
> The `LANDING_PAGE/` folder is required, but `landing_page.xml` inside it is optional: if it is absent, the gate prints a `WARN` and still passes. If a `landing_page.xml` **is** present, it must still validate against its XSD or the gate FAILs. If you upload without one now and want to add it later, see [Add a landing page after submission](../../../datasets/submission/add-landing-page.llms.md).

## Run it

From the pipeline root directory:

## Windows

In **Git Bash**, run:

``` bash
make validate-upload DATASET=<path-to-DATASET_alias>
```

## macOS

``` bash
make validate-upload DATASET=<path-to-DATASET_alias>
```

## Linux

``` bash
make validate-upload DATASET=<path-to-DATASET_alias>
```

Replace `<path-to-DATASET_alias>` with the full path to your `DATASET_<alias>` bundle directory.

> **TIP:**
>
> A passing run ends with this line and exits 0:
>
>     validate-upload PASSED: /path/to/DATASET_<alias>
>
> A run can print a `WARN` line and still pass. The most common one is the absent landing page:
>
>     WARN  landing_page.xml absent (optional; see #69)
>     validate-upload PASSED: /path/to/DATASET_<alias>
>
> A failing run names the offending file or rule:
>
>     FAIL  missing required folder: METADATA
>     validate-upload FAILED: /path/to/DATASET_<alias> (1 structure problem(s))
>
> Only a `validate-upload PASSED` line means you are clear to upload.

## How to read a failure

Every failure line starts with `FAIL` and names the **file or rule** that failed. The final line names the **check category** and the count.

    FAIL  <rule or file description>
    validate-upload FAILED: <bundle path> (<N> <category>)

**Read the output text, not the exit code.** When calling via `make validate-upload`, GNU make returns exit 2 on any recipe failure regardless of whether the underlying issue is a validation problem or a missing directory — the 1-vs-2 distinction from the script does not surface reliably. Instead, read the final output line: `validate-upload PASSED` means you are clear to upload; any `FAIL` line names the specific problem. Exit code `0` still means everything passed.

## Worked examples

### Example 1 — wrong bundle root name

You pass a project export directory instead of the `DATASET_<alias>` folder inside it:

    FAIL  dataset root must be named DATASET_<alias>, got 'my-project.abc123'
    validate-upload FAILED: /data/storage/my-project.abc123 (1 structure problem(s))

**Fix:** Pass the `DATASET_<alias>` subdirectory, not its parent.

### Example 2 — missing required metadata file

A required XML file was not written by the export (e.g. the export failed partway through):

    FAIL  missing required file: METADATA/dataset.xml
    validate-upload FAILED: /data/storage/DATASET_myslides (1 structure problem(s))

**Fix:** Re-export the bundle from the slidetap UI (step 9 of [Run a submission test](../../../datasets/submission/bp-submission-pipeline/run-submission.llms.md#export-the-bundle)). If the export appears to complete but the file is still missing, check `make logs` for errors in the export worker.

### Example 3 — orphan file in IMAGES/

A DICOM file is present on disk but not referenced by any metadata entity. This can happen if a slide was excluded after export:

    FAIL  unreferenced file not in metadata: /data/storage/DATASET_myslides/IMAGES/slide_07.dcm
    validate-upload FAILED: /data/storage/DATASET_myslides (1 orphan file(s))

**Fix:** Either add the file to the metadata (re-export with the slide included) or remove the stray file from the bundle. Do not upload a bundle with orphan files — the submitter will reject it.

## If something goes wrong

- **`FAIL dataset directory not found`** — the path you passed to `DATASET=` does not exist. Double-check the path and ensure the export step completed successfully.
- **`FAIL missing required folder`** — the export did not create the expected structure. Re-export from the UI; if the folder is still missing, check `make logs` for export worker errors.
- **`FAIL schema validation: ...`** — a metadata XML file does not conform to the BigPicture XSD schema. This usually indicates a mismatch between your `model.json` or `mappers.xlsx` and the current metaflex schema. Check the named file and the specific schema error for the attribute or element that is out of place. To pinpoint the offending element by hand, validate the single file with `xmllint` against the metaflex XSDs — see [Validate metadata](../../../datasets/submission/direct-upload/validate-metadata.llms.md) in the Direct upload section.
