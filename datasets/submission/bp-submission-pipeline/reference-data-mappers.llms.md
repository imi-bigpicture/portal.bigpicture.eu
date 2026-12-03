# mappers.xlsx

`mappers.xlsx` translates your site’s local short codes (staining names, tissue types, preparation methods, etc.) into the BigPicture coded attributes the pipeline exports. Every short code an operator types in a submission workbook must have a matching row here. An unmatched value is kept as the operator typed it but gets no coded value: the curation UI shows `No mapping for "<value>"`, the slidetap validator marks the attribute `invalid`, and the item becomes **invalid**, blocking export.

The operator’s input is not lost and the item does not need to be re-submitted. To recover, add the missing mapping row to `mappers.xlsx` in `PIPELINE_REFDATA_DIR`, restart the stack (`make down`, then `make up`), and click **Remap** on the batch page in the curation UI.

Creating and maintaining `mappers.xlsx` is the site’s responsibility, as many sites use different local codes.

> **NOTE:**
>
> Editing `mappers.xlsx` in `PIPELINE_REFDATA_DIR` isn’t picked up until the stack restarts — see [When do I need to restart?](../../../datasets/submission/bp-submission-pipeline/boot.llms.md#when-do-i-need-to-restart) for the command and why.

> **IMPORTANT:**
>
> Every `make up` re-applies `mappers.xlsx` to the database:
>
> - A key whose code you changed in the sheet takes effect, also on items it already mapped.
> - A mapping you edited in the curation UI is **reset** to the sheet if the sheet has the same key.
>
> Make lasting fixes in `mappers.xlsx`.

## Place the template

Run `make setup-refdata` to copy the starter template into your refdata directory:

``` bash
make setup-refdata
```

The template has the correct sheet structure and column layout. The mapping keys and codes in it are test data. Replace them with your site’s own short codes before running a real submission.

## Verify coverage

After authoring or provisioning `mappers.xlsx`, run `make check-mappers` with `METADATA=` pointing at **your own metadata workbook** to catch every unmapped coded value up front — before submission. The checker lists each coded value your data contains that no mapping key will resolve, grouped by mapper.

``` bash
make check-mappers METADATA=./path/to/your-metadata.xlsx
```

Without `METADATA=`, the command checks a bundled test fixture (`tests/data/metadata/metadata.xlsx`), not your data. A clean result in that case means nothing about your submission — it never looked at your workbook.

If any unmapped values are found, the command exits with a non-zero exit code and names each one by mapper. This lets you fix mapping coverage immediately, rather than discovering invalid items later in the curation UI. As described above, an unmatched value shows as `No mapping for "<value>"` and makes the item **invalid**, blocking export — `make check-mappers METADATA=...` prevents this by checking coverage upfront against your real data.

**When to run it:** After `make setup-refdata`, after editing `mappers.xlsx`, and definitely before importing a real submission — see [Before every production run](../../../datasets/submission/bp-submission-pipeline/prepare-for-production.llms.md#before-every-production-run-per-run).

**Overrides:** By default, `check-mappers` uses `mappers.xlsx` from `$PIPELINE_REFDATA_DIR` (or `tests/data/refdata/` if the env var is not set). To check a different mappers file, pass `MAPPERS=` alongside `METADATA=` on the command line:

``` bash
MAPPERS=./path/to/custom-mappers.xlsx METADATA=./path/to/your-metadata.xlsx make check-mappers
```

## Workbook structure

The workbook has one required **master sheet** (`mappers`) and one **per-mapper sheet** for each attribute mapping.

### Master sheet (`mappers`)

The `mappers` sheet is an index — one row per attribute you want to map. The sheet name is case-insensitive; all other sheet names referenced from it are case-sensitive.

| Column | Required | Description |
|----|----|----|
| `Name` | yes | Display name for this mapper |
| `UID` | yes | UUID — must be a valid UUID or the row is skipped |
| `Type` | yes | One of `staining`, `code`, `enum`, `boolean` (case-insensitive) |
| `Attribute` | yes (except staining) | BigPicture attribute name this mapper populates |
| `Root Attribute` | no | Present in the template; not used by the pipeline — leave as-is |
| `Sheet` | yes | Name of the sheet containing the mapping rows — **case-sensitive** |

A row with a missing required field, invalid UUID, or unknown type is logged and skipped. The rest of the workbook still loads.

### Code mapper sheet

Maps a short-code regex to a single SNOMED (or other scheme) coded value.

| Column | Required | Description |
|----|----|----|
| `Mapping Key` | yes | Regex matched against the operator’s input |
| `Code` | yes | Numeric or string code (e.g. `86273004`) |
| `Scheme` | yes | Code system. Use `SCT` for SNOMED CT, not `SNOMED CT` or `SNOMED`: the value is written verbatim into the DICOM files |
| `Meaning` | yes | Human-readable label for the code |

**Example** (`SpecimenType` sheet):

| Mapping Key    | Code     | Scheme | Meaning  |
|----------------|----------|--------|----------|
| `.*prostate.*` | 41216001 | SCT    | Prostate |
| `.*kidney.*`   | 64033007 | SCT    | Kidney   |

### Enum mapper sheet

Maps a short-code regex to a fixed string value from an enumeration.

| Column | Required | Description |
|----|----|----|
| `Mapping Key` | yes | Regex matched against the operator’s input |
| `Value` | yes | Must be a valid value for the target attribute’s enum type |

**Example** (`Sex` sheet):

| Mapping Key | Value  |
|-------------|--------|
| `^female$`  | Female |
| `^male$`    | Male   |

### Boolean mapper sheet

Maps a short-code regex to `true` or `false`.

| Column | Required | Description |
|----|----|----|
| `Mapping Key` | yes | Regex matched against the operator’s input |
| `Value` | yes | Truthy: `true`, `1`, `yes` (case-insensitive). Everything else → `False` |

**Example** (`HasOverview` sheet):

| Mapping Key     | Value |
|-----------------|-------|
| `^overview$`    | True  |
| `^no_overview$` | False |

### Staining mapper sheet

→ For guidance on which mapping mode, SNOMED CT codes, and naming conventions to use for each staining type, see [**Staining mapping**](../../../datasets/submission/bp-submission-pipeline/reference-data-staining.llms.md).

Staining is the most complex type: one staining can consist of multiple components (a chemical stain, one or more antibodies, etc.), so mapping keys map to **groups of rows**.

Rows within a group share the same `Mapping Key`. Each row has a `Type` column that controls which columns are required:

| `Type` | Meaning | Required columns |
|----|----|----|
| `procedure` | A named staining procedure | `Code`, `Scheme`, `Meaning` |
| `list` | One component of a multi-part staining | `Stain Type` + component columns (see below) |

`Stain Type` values for `list` rows:

| Stain Type | Required columns |
|----|----|
| `chemical` | `Code`, `Scheme`, `Meaning` |
| `immunostaining` | `Compound`, `Target`, `Reporter Type`, `Reporter Color`, `Reporter` |
| `in_situ_hybridisation` (or `ish`) | `Compound`, `Target`, `Reporter Type`, `Reporter Color`, `Reporter` |

**Example** (`Staining` sheet — an HE stain as a procedure, and a two-component IHC panel):

| Mapping Key | Type | Stain Type | Compound | Target | Reporter Type | Reporter Color | Reporter | Code | Scheme | Meaning |
|----|----|----|----|----|----|----|----|----|----|----|
| `^HE[0-9]*` | procedure |  |  |  |  |  |  | 104210008 | SCT | HE - Hematoxylin and eosin stain method (procedure) |
| `CKAE` | list | chemical |  |  |  |  |  | 12710003 | SCT | hematoxylin stain |
| `CKAE` | list | immunostaining | ANTIBODY | CB, TP, Cytokeratin AE1/AE3 | CHROMOGEN | BROWN | DAB |  |  |  |

## Common pitfalls

### Mapping keys are regexes — and `re.match`, not `re.fullmatch`

The pipeline matches keys using Python’s `re.match`, which anchors at the **start** of the string but not the end. A key like `.*male.*` will match `"female"` because `re.match` finds `.*` matching the empty string at position 0, then `male` within `female`. To match exactly, anchor both ends:

    ^male$
    ^female$

Plain strings like `HE` are valid regexes (they match any string starting with `HE`), but special regex characters (`.`, `*`, `+`, `(`, `[`, `\`) in a cell are interpreted as regex syntax, which can cause unexpected non-matches.

### Mapping keys are case-sensitive

`human` does not match `Human`, and `.*biopsy.*` does not match `Biopsy`. If your workbooks use different capitalisation than the keys, every such value is unmatched and every affected item is invalid. Start a key with `(?i)` to make it case-insensitive:

    (?i)^human$
    (?i).*biopsy.*

`make check-mappers` matches the same way, so it reports these values as unmapped before you import.

### Which matching key wins is not the row order

When two mapping keys both match an operator’s input, slidetap does **not** pick the row that appears first in the sheet. It picks the key that has matched most often so far, and breaks ties arbitrarily, so the winner can change as more items are mapped. There is no warning. Write keys that never match the same input, using anchors (`^...$`), rather than relying on row order.

### Sheet names in the `Sheet` column are case-sensitive

The master sheet name (`mappers`) is case-insensitive, but the sheet names you write in the `Sheet` column are matched exactly. `specimentype` will not find a sheet named `SpecimenType` — the mapper is silently skipped with a logged warning.

### Per-mapper sheet column headers are case-sensitive

`Mapping Key` works; `mapping key` does not — the column is read as empty strings and the mapper fails to load.

## If something goes wrong

**The curation UI shows `No mapping for "<value>"`** — no mapping key matched. Check the key in the relevant sheet (regex anchoring, typos, case of the input vs the key pattern). The operator’s input is preserved — fix the mapping row in `mappers.xlsx`, restart the stack (`make down`, then `make up`; see [When do I need to restart?](../../../datasets/submission/bp-submission-pipeline/boot.llms.md#when-do-i-need-to-restart)), and click **Remap** on the batch page. No workbook re-submission is needed.

**Mapper silently absent from the running pipeline** — check the pipeline logs for `logging.warning` or `logging.exception` output at startup. Common causes: wrong `Sheet` name in the master sheet, invalid UUID in the `UID` column, or an unknown `Type` value.

**`make setup-refdata` warning: `mappers.xlsx not found in ...`** — the pipeline submodule was not initialised. Run:

``` bash
git submodule update --init --recursive
```

then retry `make setup-refdata`.
