# Reference data

Two files the **curation stack** (slidetap) reads to understand your site’s data model and local code vocabulary.

- **[model.json](../../../datasets/submission/bp-submission-pipeline/reference-data-model.llms.md)** — defines the attribute and observation model; copy the default to get started.
- **[mappers.xlsx](../../../datasets/submission/bp-submission-pipeline/reference-data-mappers.llms.md)** — translates your site’s local short codes into BigPicture-standard coded attributes.
- **[Staining mapping](../../../datasets/submission/bp-submission-pipeline/reference-data-staining.llms.md)** — SNOMED CT codes, mapping modes, and naming conventions for staining attributes.

> **NOTE:**
>
> These two files are a **slidetap** concept, not a pipeline-only one — the same `model.json` and `mappers.xlsx` are needed wherever the curation UI runs. The placement steps on the pages below (`make setup-refdata`, `PIPELINE_REFDATA_DIR`) are pipeline-specific; on the [Direct components](../../../datasets/submission/direct-components/index.llms.md) path you supply the same two files wherever your slidetap deployment expects them.
