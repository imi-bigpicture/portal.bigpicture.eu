# Prepare for production

Once you have successfully uploaded a **staging** test dataset, you need to switch some wiring for your first **production** submission. This page is the checklist for that switch.

## First production setup (one-time)

Do these once, the first time you point this instance at production.

### Must do

**Obtain and place the production BigPicture credentials.** NBIS provides `s3cmd-inbox.conf` (S3 inbox config) and `crypt4gh_bp_key.pub` (encryption key). Put them in your **production** credentials directory (`PIPELINE_SUBMITTER_CREDS_DIR_PRODUCTION`, default `certs/production`) — kept separate from staging so the two instances never share credentials. See the credentials precondition in [Upload to BigPicture](../../../datasets/submission/bp-submission-pipeline/upload.llms.md) and [TLS + credentials](../../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md) for the how-to.

**Set real secrets.** If you used throwaway values for the test, set a real `SLIDETAP_SECRET_KEY` and a real `config.yaml` salt now. The salt must be **set once and never changed** — if you replace a test throwaway, regenerate credentials (`make gen-credentials`) afterwards, because changing the salt invalidates every stored password. (`PIPELINE_DB_PASSWORD` does not need to change on a single-host deployment.) See [Configure](../../../datasets/submission/bp-submission-pipeline/configure.llms.md).

**Provision real reference data.** Replace the test fixtures (copied by `make setup-refdata`) with your own `model.json` and `mappers.xlsx`. These will likely be the same for all your datasets, though they may vary if you wish. See [Reference data](../../../datasets/submission/bp-submission-pipeline/reference-data.llms.md).

**Set up production storage and mounts.** Relocate `PIPELINE_IMAGE_ROOT` (images live here: large, read-only) and `PIPELINE_STORAGE` (converted slidetap output: large and reasonably fast) to real absolute paths. Budget roughly **1× the raw WSI** for the source and about the same again for the converted output (see [Large datasets](../../../datasets/submission/bp-submission-pipeline/best-practices.llms.md#large-datasets)). Never `sudo make dirs`. See [Production storage](#production-storage) below.

**Re-run `make doctor` until it passes.** It re-checks secrets, host paths, and UID-1000 ownership for your production configuration before you boot. See [Preflight + boot](../../../datasets/submission/bp-submission-pipeline/boot.llms.md).

### Recommended

**Use a TLS certificate your operators trust.** The test run serves the UI over `localhost` with a self-signed certificate from `make ssl`. If you open the UI only on the same machine, that is fine, keep it and click through the one-time browser warning. If **other machines** open the UI, set `PIPELINE_SERVERNAME` to the real hostname or IP they use (the certificate must match that name), and — where your organisation runs its own certificate authority (CA) — use a certificate it issues so operator browsers trust it without warnings. On a closed LAN a self-signed certificate is still acceptable; each operator just accepts the warning once. See [TLS + credentials](../../../datasets/submission/bp-submission-pipeline/tls-credentials.llms.md) and [Configure](../../../datasets/submission/bp-submission-pipeline/configure.llms.md).

**Pin the image tag.** The pipeline downloads its software as *(Docker) images*, each with a label. `PIPELINE_IMAGE_TAG=latest` means “always take the newest build”, which can change between runs and shift behaviour mid-submission. To lock it, open `.env`, change `latest` to a fixed version code (it looks like `sha-1a2b3c4`, obtained from the maintainers or release notes), and restart the stack. If you are unsure which version to pin, leaving `latest` is acceptable.

## Before every production run (per-run)

Do these for each real dataset you submit.

**Point at the real dataset and its workbook.** Place this submission’s real WSIs in `PIPELINE_IMAGE_ROOT` and prepare the operator metadata workbook for this batch, with each `Image path` cell pointing at the right slide. See [Preflight + boot](../../../datasets/submission/bp-submission-pipeline/boot.llms.md) and [Run a submission test](../../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**Create the Project, Dataset, and Batch** in the slidetap UI. Set the Metadata standard to the current version — the field defaults to the oldest version, which fails validation. See [Run a submission test](../../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**Check mapper coverage for this dataset.** Run `make check-mappers METADATA=<this dataset's workbook>` — a new dataset can surface coded values your `mappers.xlsx` does not yet cover. Add any missing rows (and restart) before proceeding. See [Preflight + boot](../../../datasets/submission/bp-submission-pipeline/boot.llms.md).

**Validate the bundle** after slidetap ingestion. Run `make validate-upload DATASET=<path-to-DATASET_alias>`, the full path to the `DATASET_<alias>` bundle directory, after export. See [Validate the bundle](../../../datasets/submission/bp-submission-pipeline/validate.llms.md).

**Populate the landing page and thumbnails.** Slidetap does not fill these in for you.

**Upload to production.** Dry-run first, then `make upload DATASET=<project_dir>/DATASET_<alias> TARGET=production` — a path relative to the outbox root, distinct from the full path `validate-upload` above takes. Both `DATASET` and `TARGET` are required. Uploading from a remote server over SSH? Use `make upload-persistent` instead, so a dropped connection does not kill the transfer. See [Upload to BigPicture](../../../datasets/submission/bp-submission-pipeline/upload.llms.md).

**Notify NBIS.** Email [bp-ops](mailto:bp-ops@nbis.se) with subject `submission - DATASET_{IDENTIFIER}`, giving the uploader and dataset names. See [Upload to BigPicture](../../../datasets/submission/bp-submission-pipeline/upload.llms.md).

## Production storage

Every host directory the pipeline bind-mounts derives from `PIPELINE_ROOT` (see [Configure](../../../datasets/submission/bp-submission-pipeline/configure.llms.md)), but you can override any single category to an absolute path in `.env`. Place each by how fast the storage needs to be and how sensitive the data is. Separate storage units are optional — only split them if you need to.

| Category (`.env` variable) | Put it on | Why |
|----|----|----|
| `PIPELINE_IMAGE_ROOT` | Large, read-only NFS/CIFS share | Terabytes of source WSI; read-only, so write speed does not matter, capacity does |
| `PIPELINE_STORAGE` | Large **and** reasonably fast volume | Holds the converted dataset, intermediate conversion work, and the export outbox. Conversion writes here continuously, so a slow share directly slows every run |
| `PIPELINE_REFDATA_DIR` | Small shared NFS | Reference data (e.g. SNOMED conversions) several people may share |
| `PIPELINE_SSL_DIR`, `PIPELINE_SUBMITTER_CREDS_DIR_STAGING`, `PIPELINE_SUBMITTER_CREDS_DIR_PRODUCTION` | Local disk, **not** a shared mount | TLS keys and BigPicture credentials, keep secrets off shared storage if you can |
| `PIPELINE_SUBMITTER_STATE` | Local disk | Small read/write upload state for the bp-submitter |

Override only the categories that move; the rest stay derived from `PIPELINE_ROOT`. For example, in `.env`:

``` bash
PIPELINE_IMAGE_ROOT=/mnt/nas/wsi-images
PIPELINE_STORAGE=/srv/bp-storage
```

`PIPELINE_OUTBOX_DIR` always follows `PIPELINE_STORAGE` automatically — you never set it by hand. On Windows, write absolute paths with forward slashes (`C:/bp-data`, not `C:\bp-data`), or the container fails to start.

> **WARNING:**
>
> Storage is written to throughout conversion and export, so its throughput sets the pace of the whole run. Network shares add per-file latency that is invisible on a quick test but compounds across the thousands of small tile writes a conversion performs. Where possible, keep `PIPELINE_STORAGE` on fast local or SAN-backed storage and reserve network shares for the read-only `PIPELINE_IMAGE_ROOT`.

### Ownership: own the mount before `make dirs`

The containers run as a fixed user, **UID 1000** — not as you — so every directory the pipeline writes to must be owned by UID 1000 *before* the directory tree is created. Mounts usually come up owned by `root`. Hand ownership of the mount to UID 1000 once as an administrator, then create the directories as your normal user:

``` bash
sudo chown -R 1000:1000 /mnt/data   # once, as root
make dirs                            # as your regular user — no sudo
```

> **IMPORTANT:**
>
> It creates root-owned, `0755` directories that UID 1000 cannot write to. This breaks the submission **silently** — the pipeline starts but cannot write images, conversions, or the export bundle. Fix ownership of the mount instead.

### Mounting NFS / CIFS for UID 1000

The pipeline never mounts anything itself — an administrator mounts the share and makes sure files on it end up owned by UID 1000:

- **NFS:** export the share with UID/GID mapping that lands on 1000 — e.g. `all_squash` together with `anonuid=1000,anongid=1000`.
- **CIFS/SMB:** add `uid=1000,gid=1000` to the mount options (in `/etc/fstab` or on the `mount` command line).

If you are not sure which applies, take this section to whoever administers your storage. Once the share is mounted, run `make doctor` — it checks that the paths and permissions the containers expect are in place.

## If something goes wrong

- **Windows absolute paths fail the container** — when you relocate a category to an absolute path, use forward slashes (`C:/bp-data`, not `C:\bp-data`).
- **`make doctor` fails after relocating storage** — usually the mount is owned by `root`, not UID 1000. Fix ownership of the mount, then re-create the directories; never `sudo make dirs`. See [Ownership](#storage-ownership).
- **Upload rejected or credential errors on production** — confirm the production `s3cmd-inbox.conf` and `crypt4gh_bp_key.pub` are in `certs/production` and that you passed `TARGET=production`. See [Upload to BigPicture](../../../datasets/submission/bp-submission-pipeline/upload.llms.md).
