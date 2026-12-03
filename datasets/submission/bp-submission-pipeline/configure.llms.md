# Configure

Set up your environment file, lay out the data directories, and rotate the `config.yaml` salt before you start the pipeline for the first time.

> **IMPORTANT:**
>
> That step clones the repository and pulls the container images. Complete [Install package](../../../datasets/submission/bp-submission-pipeline/install-package.llms.md) before continuing here.

## 1. Copy the environment file

``` bash
cp .env.example .env
```

## 2. Lay out the data directories

Every host directory the pipeline bind-mounts derives from a single variable, `PIPELINE_ROOT`, in `.env` (default `./data`). You set **one** path and storage, images, reference data, certificates, and submitter state all follow from it.

> **NOTE:**
>
> All `make` commands must be run in **Git Bash**, not PowerShell or cmd.exe.

For a single-host install the default `PIPELINE_ROOT=./data` is fine — leave it as shipped; it is all you need for a test run. Create the directory tree it points to:

``` bash
make dirs
```

`make dirs` reads the paths from your `.env` and creates exactly the directories the containers expect, printing one line per directory:

    ok: PIPELINE_IMAGE_ROOT -> ./data/images
    ok: PIPELINE_OUTBOX_DIR -> ./data/storage/storage
    ok: PIPELINE_REFDATA_DIR -> ./data/refdata
    ok: PIPELINE_SSL_DIR -> ./data/certs
    ok: PIPELINE_STORAGE -> ./data/storage
    ok: PIPELINE_SUBMITTER_CREDS_DIR_PRODUCTION -> ./data/certs/production
    ok: PIPELINE_SUBMITTER_CREDS_DIR_STAGING -> ./data/certs/staging
    ok: PIPELINE_SUBMITTER_STATE -> ./data/submitter-state

Staging and production BigPicture credentials live in **two separate** directories (`certs/staging` and `certs/production`) so `make upload` can reach either instance without swapping files — see [Upload to BigPicture](../../../datasets/submission/bp-submission-pipeline/upload.llms.md).

The repeated `storage/storage` is intentional, not a typo: `PIPELINE_STORAGE` is the storage **root**, and the export outbox (`PIPELINE_OUTBOX_DIR`) is a folder named `storage` *inside* it — slidetap always writes finished bundles to `<storage root>/storage`.

> **IMPORTANT:**
>
> If `PIPELINE_ROOT` is on a mounted filesystem, see [Ownership](../../../datasets/submission/bp-submission-pipeline/prepare-for-production.llms.md#storage-ownership) first. Never run `sudo make dirs`.

`make dirs` is for the **local** layout, which is all a test run needs. Placing categories on other disks or network shares is a production step — see [Production storage](../../../datasets/submission/bp-submission-pipeline/prepare-for-production.llms.md#production-storage).

## 3. Fill in `.env`

Open `.env` in any text editor.

> **NOTE:**
>
> Docker reads `.env` inside a Linux container. Save with **LF** (Unix) line endings, not CRLF. VS Code does this automatically; other editors may need a setting change.

### Must set

These variables have no working defaults — the pipeline will not start without them:

| Variable | What to set | How |
|----|----|----|
| `SLIDETAP_SECRET_KEY` | Random string, ≥ 32 characters | Run `openssl rand -hex 32` and paste the output |
| `XLSX_MAPPER_GROUP_NAME` | Your institution’s short name | e.g. `karolinska` — used as the mapper group label |
| `BIGPICTURE_DEFAULT_NODE` | Your BigPicture node | One of the values below, spelled exactly. New datasets get this node; metadata v3 requires one for export |

`BIGPICTURE_DEFAULT_NODE` accepts: `Cancer node`, `Clinical trial node`, `Liver node`, `Non-Clinical node`, `Lung node`, `Renal node`, `Skin node`, or `Other`. Ask your coordinator if you don’t know your node.

To generate a value for `SLIDETAP_SECRET_KEY`:

``` bash
openssl rand -hex 32
```

Paste the printed string as the value in `.env`.

### Host paths — derived, nothing to set

You set `PIPELINE_ROOT` in step 2; these all follow from it automatically. You only touch them to relocate a category (see [Production storage](../../../datasets/submission/bp-submission-pipeline/prepare-for-production.llms.md#production-storage)) — never to wire up the default layout.

| Variable | Derived value |
|----|----|
| `PIPELINE_STORAGE` | `${PIPELINE_ROOT}/storage` |
| `PIPELINE_OUTBOX_DIR` | `${PIPELINE_STORAGE}/storage` — always inside storage |
| `PIPELINE_IMAGE_ROOT` | `${PIPELINE_ROOT}/images` |
| `PIPELINE_REFDATA_DIR` | `${PIPELINE_ROOT}/refdata` |
| `PIPELINE_SSL_DIR` | `${PIPELINE_ROOT}/certs` |
| `PIPELINE_SUBMITTER_CREDS_DIR_STAGING` | `${PIPELINE_ROOT}/certs/staging` |
| `PIPELINE_SUBMITTER_CREDS_DIR_PRODUCTION` | `${PIPELINE_ROOT}/certs/production` |
| `PIPELINE_SUBMITTER_STATE` | `${PIPELINE_ROOT}/submitter-state` |

`make upload` picks the staging or production creds dir from its `TARGET` argument; you do not set the path it mounts. (The internal `.env` slot `PIPELINE_SUBMITTER_CREDS_DIR` defaults to the staging dir and is best left alone.)

> **NOTE:**
>
> If you set an absolute `PIPELINE_ROOT` (or relocate a category), Docker’s bind-mount parser does not accept Windows backslashes. Write `C:/bp-data`, not `C:\bp-data` or `.\bp-data`.

### Host paths vs container paths

Two different things get called a “path” in `.env`, and mixing them up fails **silently**, not with an error:

- **Host paths** point at a location on *your* machine — everything in the table above, plus `PIPELINE_CONFIG_FILE` and `PIPELINE_CREDENTIALS_FILE` below. Docker uses these as a bind-mount source without checking whether the location makes sense: give it `/refdata/mappers.xlsx` (a container path) and Docker just creates an empty directory with that literal name on your host and mounts it. `make dirs` and `make doctor` still pass — it exists and is owned correctly, it’s just the wrong thing.
- **Container paths** point at a location *inside* the container, past where a host path was already mounted — `XLSX_MAPPER_FILE` and `BIGPICTURE_MODEL_PATH` below are both under `/refdata`, where `PIPELINE_REFDATA_DIR` (a host path) gets mounted. A host-style value here (e.g. `./data/refdata/mappers.xlsx`) means nothing to the container, since `./data` doesn’t exist inside it.

Rule of thumb: a default that looks like `./data/...` (or derives from `PIPELINE_ROOT`) is a host path you can relocate; a default like `/refdata/...` with no host counterpart is a container path you leave alone. `PIPELINE_SSL_CERT` / `PIPELINE_SSL_KEY` below are neither — bare filenames resolved against the host path `PIPELINE_SSL_DIR`. See [TLS + credentials](../../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md) for what breaks if you give them a path.

### May change

| Variable | Default | When to change |
|----|----|----|
| `PIPELINE_SERVERNAME` | `localhost` | Set to your host’s DNS name or IP if other machines need to reach it |
| `PIPELINE_PORT` | `443` | Change if port 443 is already in use on the host |
| `PIPELINE_SSL_CERT` | `server.crt` | TLS certificate — filename only, not a path (resolved against `PIPELINE_SSL_DIR`) |
| `PIPELINE_SSL_KEY` | `server.key` | TLS private key — filename only, not a path (resolved against `PIPELINE_SSL_DIR`) |
| `PIPELINE_CREDENTIALS_FILE` | `./credentials.json` | Path to the hashed credentials file (generated in [TLS + credentials](../../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md)) |
| `PIPELINE_CONFIG_FILE` | `./config.yaml` | Path to the app config file — set up in the next step |
| `XLSX_MAPPER_FILE` | `/refdata/mappers.xlsx` | Container path to the mapper workbook — change only if you relocate it inside the container |
| `BIGPICTURE_MODEL_PATH` | `/refdata/model.json` | Container path to `model.json` (the attribute/observation model) — change only if you relocate it inside the container |

### Leave as-is

Everything in the **Dev / advanced** section of `.env` (`PIPELINE_DB_*`, `XLSX_MAPPER_GROUP_UID`, `SLIDETAP_APP_CREATOR`, `PIPELINE_IMAGE_PREFIX`, etc.) has working defaults. Do not change these unless you have a specific reason.

## 4. Set up `config.yaml`

Copy the example file:

``` bash
cp config.yaml.example config.yaml
```

Open `config.yaml` and replace the `salt` value with a unique secret of **at least 32 characters**:

``` yaml
json_file_auth:
  credentials_file: /credentials.json
  salt: "replace-this-with-your-own-secret-at-least-32-characters"
```

> **IMPORTANT:**
>
> The salt is mixed into every hashed password. Changing it after you run `make gen-credentials` ([TLS + credentials](../../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md)) invalidates all existing passwords and locks everyone out.

### Other settings (optional)

The rest of `config.yaml` controls application behaviour and DICOM conversion. The defaults are fine for most deployments; adjust only if you have a specific need.

| Setting | Default | When to change |
|----|----|----|
| `restore_projects` | `false` | Set to `true` to resume in-progress submissions after a container restart |
| `dicomization.threads` | `1` | Increase for faster conversion on multi-core hosts (no effect on `.vms` slides) |
| `dicomization.levels` | `all` | Restrict (e.g. `[0, 1, 2]`) for smaller output; fewer levels reduce zoom range in viewers. Useful to reduce for quick tests. |
| `dicomization.include_labels` | `false` | Set to `true` to include the barcode/cassette label image |
| `dicomization.include_overviews` | `false` | Set to `true` to include the macro overview thumbnail |

> **TIP:**
>
> Confirm the salt has been changed:
>
> ``` bash
> grep salt config.yaml
> ```
>
> The output should show your string, not `change-this-salt-to-something-secret-in-production!!`.

> **NOTE:**
>
> If you edit `.env` or `config.yaml` after `make up`, the running containers don’t see the change on their own — see [When do I need to restart?](../../../datasets/submission/bp-submission-pipeline/boot.llms.md#when-do-i-need-to-restart) for which command to run and why.

## If something goes wrong

- **`make up` stops with `set BIGPICTURE_DEFAULT_NODE in .env to your node`** — the variable is missing from `.env`. Add it (see *Must set* above); an `.env` copied before metadata v3 does not have it.
- **`make logs` shows `BIGPICTURE_DEFAULT_NODE is '…', which is not a node`** — the value is not one of the allowed nodes, for example the `change-me-to-your-node` placeholder. Fix the spelling and run `make up`.
- **`make dirs` fails with `Permission denied`** — your `PIPELINE_ROOT` is on a mount owned by root. Fix it with `sudo chown -R 1000:1000 <mount>`, then re-run `make dirs` as a regular user (see *Lay out the data directories* above).
- **`make doctor` reports the salt is unchanged** — the `salt` in `config.yaml` still matches the example value. Open the file and replace it, then re-run `make doctor`.
- **Auth error after changing the salt** — you changed the salt after running `make gen-credentials`. The credentials file was hashed with the old salt and is now invalid. Re-run `make gen-credentials` with the current salt.
- **`make doctor` rejects `PIPELINE_SSL_CERT` or `PIPELINE_SSL_KEY`** — one of them holds a path instead of a bare filename. See [TLS + credentials](../../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md#if-something-goes-wrong) for the fix.
- **`make` commands fail on Windows** — ensure you are running in **Git Bash**, not PowerShell or cmd.exe. Also confirm `.env` uses LF line endings (see *Fill in `.env`* above).
