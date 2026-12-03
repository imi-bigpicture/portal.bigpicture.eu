# FAQ

Common questions and errors across the submission journey

Answers to the questions and error messages that come up most often while submitting data, on any [submission path](../../datasets/submission/index.llms.md#choose-a-path). Most sections follow the steps of the bp-submission-pipeline path; entries that apply to every path say so. Each entry links back to the step it’s drawn from, so you can jump to the full context.

Can’t find what you’re looking for, or need to reach a person? See [Support](../../datasets/submission/support.llms.md).

## Any step

Can I use an AI assistant?

Yes, if you want to. Tell it to read this manual with the instruction on [Using an AI assistant](../../datasets/submission/ai-assistant.llms.md); it then answers from the current manual instead of from memory.

## GitHub access

The browser doesn’t open when I run `gh auth login`

`gh` also prints a one-time code and a URL in the terminal. Open `https://github.com/login/device` manually, enter the code, and complete the sign-in there. See [GitHub access](../../datasets/submission/bp-submission-pipeline/github-access.llms.md).

## Install package

`make pull` fails with “lacks the read:packages scope”

Your GitHub token doesn’t have the scope Docker needs to pull private images yet. Run `gh auth refresh -s read:packages`, then try again. See [GitHub access](../../datasets/submission/bp-submission-pipeline/github-access.llms.md) and [Install package](../../datasets/submission/bp-submission-pipeline/install-package.llms.md).

Cloning fails with “repository not found” or “access denied”

Your GitHub account has no access yet — see [Access](../../datasets/submission/index.llms.md#access).

`make pull` fails with “no such file or directory” on `/var/run/docker.sock`

The Docker daemon isn’t running. Start Docker Desktop (Windows/macOS) or run `systemctl start docker` (Linux), then run `make pull` again. See [Install package](../../datasets/submission/bp-submission-pipeline/install-package.llms.md).

The submodule folders are empty after cloning

The repository was cloned without `--recurse-submodules`. Delete the cloned folder and re-run the full clone command. See [Install package](../../datasets/submission/bp-submission-pipeline/install-package.llms.md).

## Configure

`make up` stops with “set BIGPICTURE_DEFAULT_NODE in .env to your node”

Metadata v3 needs a node for every dataset. Add `BIGPICTURE_DEFAULT_NODE` to `.env` with your node, spelled exactly as listed in [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md).

`make dirs` fails with “Permission denied”

`PIPELINE_ROOT` points at a mount owned by root. Transfer ownership with `sudo chown -R 1000:1000 <mount>`, then re-run `make dirs` as a regular user — never with `sudo`. See [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md).

`make doctor` reports the salt is unchanged

The `salt` value in `config.yaml` still matches the shipped example. Open the file, replace it with your own secret (≥ 32 characters), and re-run `make doctor`. See [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md).

I get an auth error after changing the salt

The salt was changed *after* `make gen-credentials` already hashed a password with the old one, invalidating it. Rotate the salt once, then re-run `make gen-credentials` with the current salt. See [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md) and [TLS + credentials](../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md).

`make` commands fail on Windows

They must be run in **Git Bash**, not PowerShell or cmd.exe. Also confirm `.env` was saved with LF (Unix) line endings, not CRLF. See [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md).

## model.json

`make doctor` (or setup) reports “model.json missing”

Run `make setup-refdata` again and confirm `model.json` appears in `PIPELINE_REFDATA_DIR`. See [model.json](../../datasets/submission/bp-submission-pipeline/reference-data-model.llms.md).

I see “Warning: model.json not found in bigpicture-slidetap/tests/test_data”

The pipeline’s Git submodules weren’t initialised. Run `git submodule update --init --recursive`, then retry `make setup-refdata`. See [model.json](../../datasets/submission/bp-submission-pipeline/reference-data-model.llms.md).

## mappers.xlsx

The curation UI shows `No mapping for "<value>"`

No mapping key matched it. Check the relevant sheet in `mappers.xlsx` for regex anchoring, typos, or a case mismatch (keys are case-sensitive; start a key with `(?i)` to ignore case). The operator’s original input isn’t lost — fix the mapping row, restart the stack (`make down`, then `make up`), and click **Remap** on the batch page; no workbook re-submission is needed. Fix it in `mappers.xlsx`, not in the UI: a restart resets a UI edit to the sheet. See [mappers.xlsx](../../datasets/submission/bp-submission-pipeline/reference-data-mappers.llms.md).

A mapper seems to be silently missing from the running pipeline

Check the pipeline logs for a `logging.warning` or `logging.exception` line at startup. Common causes: a wrong `Sheet` name in the master sheet, an invalid UUID in the `UID` column, or an unknown `Type` value. See [mappers.xlsx](../../datasets/submission/bp-submission-pipeline/reference-data-mappers.llms.md).

`make setup-refdata` warns “mappers.xlsx not found in …”

Same cause as the `model.json` version of this warning: the pipeline’s Git submodules weren’t initialised. Run `git submodule update --init --recursive`, then retry `make setup-refdata`. See [mappers.xlsx](../../datasets/submission/bp-submission-pipeline/reference-data-mappers.llms.md).

## TLS + credentials

`make doctor` says the certificate or key is missing

Re-run `make ssl`, then check that `PIPELINE_SSL_DIR`, `PIPELINE_SSL_CERT`, and `PIPELINE_SSL_KEY` in `.env` match the files it created. See [TLS + credentials](../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md).

`make doctor` rejects `PIPELINE_SSL_CERT`/`PIPELINE_SSL_KEY` as “not a path”, or `make ssl` fails with a doubled path like `./data/certs/./data/certs/`

One of the two variables holds a path instead of a bare filename. Set it back to a filename, e.g. `server.crt` — see [TLS + credentials](../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md#if-something-goes-wrong) for why.

`make doctor` says the credentials file is missing

Re-run `make gen-credentials`. It writes to the repo root by default — make sure `PIPELINE_CREDENTIALS_FILE` in `.env` points at that file. See [TLS + credentials](../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md).

I can’t log in even though the certificate and credentials files exist

The password was almost certainly hashed with a different salt than the app is currently using. Set the salt in `config.yaml` first, then re-run `make gen-credentials` so the hash matches. See [TLS + credentials](../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md) and [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md).

## Preflight + boot

`make doctor` says a cert, key, or credentials file is missing

You skipped or mis-set [TLS + credentials](../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md). Re-run `make ssl` and `make gen-credentials`. See [Preflight + boot](../../datasets/submission/bp-submission-pipeline/boot.llms.md).

`make doctor` says the config still matches the example / the salt is not rotated

Rotate the salt in [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md), then re-run `make gen-credentials` so your login still matches. See [Preflight + boot](../../datasets/submission/bp-submission-pipeline/boot.llms.md).

`make doctor` says a host path is missing or not owned by UID 1000

Create the local data tree with `make dirs` (single-host setups), or fix the mount ownership — see [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md). See also [Preflight + boot](../../datasets/submission/bp-submission-pipeline/boot.llms.md).

`make doctor` says `gh` is not logged in

Re-run the sign-in from [GitHub access](../../datasets/submission/bp-submission-pipeline/github-access.llms.md). See [Preflight + boot](../../datasets/submission/bp-submission-pipeline/boot.llms.md).

The browser can’t reach the UI after `make up`

Give it a few seconds and refresh — first boot can take up to a minute. If it still fails, check `make logs` for a service that failed to start, and confirm nothing else is using the port in `PIPELINE_PORT`. See [Preflight + boot](../../datasets/submission/bp-submission-pipeline/boot.llms.md).

## Run a submission test

Parse produces no items after I upload the workbook

The workbook’s format doesn’t match what the pipeline expects. Check you’re uploading the correct `.xlsx` and that its sheet layout matches the import schema. See [Run a submission test](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

Images stay “failed” even after I click Retry

Check `make logs` for the image worker’s output. Common causes: the slide file isn’t reachable at the path referenced in the workbook, or DICOM conversion failed on that specific file format. See [Run a submission test](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

The Post-process Start button is greyed out

One or more items are still invalid. Return to **Curate**, fix the mapping for the flagged items in `mappers.xlsx`, and remap. See [Run a submission test](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md) and [mappers.xlsx](../../datasets/submission/bp-submission-pipeline/reference-data-mappers.llms.md).

Store images or Submit is greyed out on the Export page

**Store images** needs every batch locked; the page says how many are not. **Submit** needs the images of every batch stored first. See steps 8 and 9 of [Run a submission test](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

A project opens view-only after the pipeline moved to metadata v3

Projects created before metadata v3 open view-only. To keep working on one, convert it: see [Converting projects to 3.0.0](https://github.com/imi-bigpicture/bigpicture-slidetap#converting-projects-to-300) in the bigpicture-slidetap README.

Export never reaches “Export Complete” and reverts to “Completed” with no error

An observation is missing a required coded attribute (e.g. `diagnose`) that has no `"optional": true` flag in `model.json`. Check `make logs` for a `ValueError` naming the missing attribute’s tag — export stops at the first one it hits, so fixing one observation can just surface the next.

**A green status in Curate does not rule this out, and it is not simply “stale.”** For an attribute nested inside another attribute — a diagnosis or other pathology code inside an observation is the normal case — **Remap** recomputes the correct value and marks the item valid, but never writes that value back to the database: the validity flag and the mapping’s hit count both update, the value itself does not. The item is wrong from the moment you click Remap, and Remap will keep reporting success no matter how many times you run it.

**Do not remap a nested attribute. Clear the affected mappers and re-parse instead**, preferably into a fresh project: see [Re-parse a workbook](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md#re-parse-a-workbook). Re-parsing maps the value *before* the item is created, which is the code path that persists it correctly; remap only runs *after* the item already exists, which is the path that drops it.

For a plain (non-nested) attribute, re-checking the mapping in `mappers.xlsx` and remapping does work — this failure is specific to attributes nested inside another attribute.

Alternatively, fix by supplying the missing value from the source workbook data, or by marking the attribute optional in `model.json` and restarting the stack — only for attributes your site added, never for BigPicture’s MSMDAD attributes, and note this loses the value rather than recovering it. See [Run a submission test](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md) and [model.json](../../datasets/submission/bp-submission-pipeline/reference-data-model.llms.md).

`make export-check` reports “FAIL outbox not found”

The `PIPELINE_STORAGE` path in `.env` doesn’t exist or isn’t mounted correctly. See [Configure](../../datasets/submission/bp-submission-pipeline/configure.llms.md) and [Run a submission test](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

`make export-check` reports “FAIL no project directories”

The export didn’t finish writing. Check `make logs` and confirm the project status shows **Export Complete** in the UI — if it shows **Completed** instead, see the entry above on a missing required attribute, which also prevents the bundle from being written. See [Run a submission test](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

## Validate the bundle

`validate-upload` fails with “dataset directory not found”

The path passed to `DATASET=` doesn’t exist. Double-check the path and make sure the export step finished successfully. See [Validate the bundle](../../datasets/submission/bp-submission-pipeline/validate.llms.md).

`validate-upload` fails with “missing required folder”

The export didn’t create the expected bundle structure. Re-export from the UI; if the folder is still missing, check `make logs` for export worker errors. See [Validate the bundle](../../datasets/submission/bp-submission-pipeline/validate.llms.md).

`validate-upload` fails with a schema validation error

A metadata XML file doesn’t conform to the BigPicture XSD schema — usually a mismatch between your `model.json` or `mappers.xlsx` and the current metaflex schema. Check the named file and element, or pinpoint it by hand with `xmllint` — see [Validate metadata](../../datasets/submission/direct-upload/validate-metadata.llms.md). See also [Validate the bundle](../../datasets/submission/bp-submission-pipeline/validate.llms.md).

`staining.xml` has a separate, near-identical `STAINING` entry for every slide, even when they’re all the same stain

This is expected, not a mapping bug. In the BigPicture metadata standard, a Slide’s `STAINING_INFORMATION_REF` points to exactly one Staining Entity — there’s no mechanism for multiple slides to share one. So a dataset where every slide is plain H&E still gets one `STAINING` block per slide, each with its own generated alias, all carrying identical content (same `staining_method`, same SNOMED code). Check `sample.xml` — each `SLIDE` element’s `STAINING_INFORMATION_REF` resolves to a different `STAINING_PROCEDURE_*` alias in `staining.xml`, one per slide. See [Staining mapping](../../datasets/submission/bp-submission-pipeline/reference-data-staining.llms.md) and [Validate the bundle](../../datasets/submission/bp-submission-pipeline/validate.llms.md).

## Upload to BigPicture

`make upload` fails with “TARGET is required”

`make upload` never guesses the destination. Re-run with `TARGET=staging` (the Path 1 manual) or `TARGET=production`. See [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

`make upload` fails with “Invalid TARGET ‘’”

The `TARGET` value is mistyped. Use exactly `staging` or `production`. See [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

I get “Missing creds file” for `s3cmd-inbox.conf` or `crypt4gh_bp_key.pub`

One of the two NBIS-provided files is absent from the credentials directory for the `TARGET` you chose — `certs/staging` for `TARGET=staging`, `certs/production` for `TARGET=production`. Place the missing file there and retry. See [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

`make upload` fails with “DATASET not set”

Re-run the command with `DATASET=<project_dir>/DATASET_<alias>` — the bundle’s path relative to the outbox root, not just the project directory name from your `make export-check` output. See [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

`make upload` fails with “Dataset dir not found”

The `<project_dir>/DATASET_<alias>` value doesn’t match what’s under `PIPELINE_OUTBOX_DIR`. Confirm `<project_dir>` from the `make export-check` output in [Run a submission test](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md), then check the `DATASET_<alias>` subfolder actually exists inside it. See also [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

The login portal says “Access denied”

Your LS AAI account isn’t set up the way BigPicture needs. Common causes: you aren’t in your site’s Perun group, your LS AAI membership or (for staging) your test-environment registration has expired, or you logged in with a different identity provider than the one you registered with. The Troubleshooting section of the [LS AAI Registration Guide](https://bigpictureeu.sharepoint.com/:w:/r/sites/wp1/_layouts/15/Doc.aspx?sourcedoc=%7B31778CC4-75DD-46AA-810B-651C1C89CF86%7D&file=LS%20AAI%20Registration%20Guide.docx&action=default) lists the causes and fixes. See [Before you start](../../datasets/submission/index.llms.md#before-you-start).

The login portal won’t give me credentials because MFA isn’t set up

Since 2026-10-05, `login.bp.nbis.se` requires multi-factor authentication (MFA). Your home organization didn’t provide it, so [set up MFA in LS AAI](https://docs.google.com/document/d/1l_RLIeVmZZNccU0fwDuSSHaSMVlnMA4XddyZULw7zN4/edit#heading=h.b3p1rl8mrgjf), then log in again. See [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

I get a connection or authentication error during upload

Your `s3cmd-inbox.conf` may be expired or misconfigured. Contact [Support](../../datasets/submission/support.llms.md) for an updated file. See [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

My upload stalls partway and doesn’t resume

Delete `upload.db` from your `PIPELINE_SUBMITTER_STATE` directory and retry from the beginning with `OVERWRITE=1`, so files already in the inbox are replaced instead of rejected. See [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

`make upload-persistent` fails with “tmux not found”

Install `tmux` on the machine running the command, or use plain `make upload` instead — `tmux` is only needed for uploads run over an SSH connection that might drop. See [Upload to BigPicture](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

I uploaded an incomplete or wrong dataset to production — can it be removed?

Yes. This applies to every path, whether you uploaded with `make upload` or directly with `sda-cli`. What you can do depends on whether NBIS has started ingesting it: you get an email when ingestion starts. If you’re not sure, ask [bp-ops](mailto:bp-ops@nbis.se) before you change anything.

**Before ingestion has started**, fix it yourself. You don’t need to notify anyone.

- **Replace files** by uploading the corrected ones again under the same file names and paths. With `sda-cli`, add `--force-overwrite` to the `upload` command. With the pipeline, delete `upload.db` from your `PIPELINE_SUBMITTER_STATE` directory, then re-run `make upload` with `OVERWRITE=1`. Without deleting `upload.db`, files it already recorded are skipped, not replaced.

- **Delete files** that shouldn’t be there, such as leftovers that the new upload doesn’t replace, one at a time with [`s3cmd`](https://s3tools.org/s3cmd) and your production `s3cmd-inbox.conf` (with the pipeline, the one in `PIPELINE_SUBMITTER_CREDS_DIR_PRODUCTION`):

  ``` bash
  s3cmd -c s3cmd-inbox.conf ls s3://<access_key>/<path>/
  s3cmd -c s3cmd-inbox.conf del s3://<access_key>/<path>/<file>
  ```

  `<access_key>` is the `access_key` value in `s3cmd-inbox.conf`: your LS AAI ID with `@` replaced by `_`. The `s3://` prefix is required. Deleting a whole folder (`--recursive` or wildcards) doesn’t work, so delete each file by name. `s3cmd` may print `WARNING: Could not refresh role`; you can ignore it. `sda-cli` will get its own delete command ([NBISweden/sda-cli#741](https://github.com/NBISweden/sda-cli/issues/741)).

**After ingestion has started**, you can no longer change the files yourself. [Email bp-ops](mailto:bp-ops@nbis.se) with:

- your LS AAI user ID,
- the submission folder name, and
- the list of files or image folders to remove.

Keep the request small: bp-ops can’t remove several hundred files from a dataset. If that much needs to change, ask bp-ops about deprecating or deleting the whole submission instead. See also [Resumable uploads](../../datasets/submission/bp-submission-pipeline/upload.llms.md#resumable-uploads).

## After submission

I submitted without a landing page

`landing_page.xml` is optional at submission time, so a missing one doesn’t block upload — you don’t need to resubmit the dataset to add it. See [Add a landing page after submission](../../datasets/submission/add-landing-page.llms.md) for the current process.
