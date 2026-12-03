# Key concepts

A handful of words recur throughout this manual. The terms are listed **alphabetically**, so skim the names and expand any you don’t recognise. Nothing here needs to be read end to end; keep it open and look terms up while following this guide.

**Batch**

A processing run within a [project](#project) where you ingest your [metadata workbook](#metadata-workbook) and curate the records through Slidetap. A project can contain multiple batches — for example if your metadata arrives in parts — though a single batch is usually enough.

When a batch is curated you **lock** it; once every batch is locked, you store the images and export the project.

→ You create and lock a batch in [**Run a submission test**](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**Bundle**

The `DATASET_<alias>` folder that is the pipeline’s finished product — the thing you validate and upload. It contains `METADATA/` and `IMAGES/`, plus `LANDING_PAGE/`, `ANNOTATIONS/`, and `PRIVATE/` where used. Slidetap writes it to the [Slidetap outbox](#slidetap-outbox); from there you validate it and submit it to BigPicture.

→ You validate the bundle at [**Validate the bundle**](../../datasets/submission/bp-submission-pipeline/validate.llms.md) and upload it at [**Upload to BigPicture**](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

**Coded attribute**

A metadata field whose value is a standardised code (usually [SNOMED CT](#snomed-ct)) rather than free text — a specimen type or a staining, for example. Your site’s local short codes are translated into coded attributes by the [mapper workbook](#mapper-workbook). An unmapped value leaves the attribute empty and makes the item [invalid](#invalid-item).

**Curation UI**

The [Slidetap](../../services/slidetap.llms.md) web interface where you review and fix your metadata before submission — mapping values, catching [invalid items](#invalid-item), and correcting them in the browser. The bp-submission-pipeline path and the Direct components path both run it; only the Direct upload (sda-cli) path skips it.

**Dataset**

The named entity within your [project](#project) that becomes the dataset record in BigPicture. This is where you define secondary information: the policy, the metadata standard version, the type of dataset, and so on. The dataset’s identifier (short name / alias) becomes the folder name of your [bundle](#bundle) and [outbox](#slidetap-outbox).

→ You configure the dataset in [**Run a submission test**](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**DICOMize (pre- and post-process)**

Converting whole-slide images into the DICOM format BigPicture requires. In the curation UI this is the **Pre-process** step (download and DICOMize the slides) followed by **Post-process** (finalise them into the export). Most of a real submission’s time is spent here.

→ Steps 5–6 of [**Run a submission test**](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**Encryption & upload tools (crypt4gh, sda-cli, bp-submitter)**

The tools that encrypt the [bundle](#bundle) and send it to BigPicture’s inbox. `crypt4gh` is the encryption format (encrypted files end in `.c4gh`); `bp-submitter` (used by the pipeline’s `make upload`) and `sda-cli` (the manual Direct upload path) are two alternative uploaders for the same job.

→ [**Upload to BigPicture**](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

**Invalid item**

A record whose attribute a [mapper](#mapper-workbook) could not resolve — the UI shows `No mapping for "<value>"`, the Slidetap validator flags it, and it blocks export until fixed. The operator’s original input isn’t lost: add the missing mapping row to `mappers.xlsx`, restart the stack, and click **Remap** on the batch page in the [curation UI](#curation-ui). Fix mappings in `mappers.xlsx` rather than in the UI: a restart resets a UI edit to the sheet. Whole-slide images always show invalid until [pre-processing](#dicomize).

→ Step 4 of [**Run a submission test**](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**Landing page**

The `LANDING_PAGE/` folder and its thumbnails, which appear **publicly** in BigPicture’s Discovery browser. Slidetap does not populate it — you choose representative, non-sensitive images by hand. `landing_page.xml` is optional at submission time and can be added later.

→ Step 10 of [**Run a submission test**](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md), and [**Add a landing page after submission**](../../datasets/submission/add-landing-page.llms.md).

**Mapper group**

The named set of mappings a [project](#project) uses, keyed by your institution’s short name (`XLSX_MAPPER_GROUP_NAME`, e.g. `karolinska`). You select it in Project Settings so the project resolves values against your [mapper workbook](#mapper-workbook).

→ Step 2 of [**Run a submission test**](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**Mapper workbook (`mappers.xlsx`)**

A spreadsheet you fill in for your site that translates your institution’s local short codes (staining names, tissue types, preparation methods, …) into the [coded attributes](#coded-attribute) BigPicture expects. Each site maintains its own mapper workbook. It is the source of truth for mappings: every `make up` re-applies it, overriding a mapping with the same key that was edited in the [curation UI](#curation-ui).

→ You prepare and provide this at [**Reference data**](../../datasets/submission/bp-submission-pipeline/reference-data.llms.md).

**Metadata workbook**

The Excel file you create for each submission. It contains the contextual metadata for your dataset — specimens, observations, whole-slide images, and their relationships. This is your data: the pipeline ingests it and uses it to build the submission. (Distinct from the [mapper workbook](#mapper-workbook), which is reference data you set up once.)

→ You upload this in [**Run a submission test**](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**MetaFlex**

BigPicture’s metadata schema — the set of XSD files your exported metadata XML is validated against. A [bundle](#bundle) whose XML doesn’t conform fails validation. This manual targets MetaFlex v3: the dataset’s metadata standard in the UI is `3.0.0`.

→ [**Validate the bundle**](../../datasets/submission/bp-submission-pipeline/validate.llms.md), and [**Validate metadata**](../../datasets/submission/direct-upload/validate-metadata.llms.md) on the Direct upload path. See also the [Metadata standard](../../services/metadata-standard.llms.md) service.

**model.json**

A file that describes the structure of a BigPicture-compatible dataset: what types of data it can contain (specimens, observations, images), how they relate, and your site’s attribute extensions. For most sites the provided default works unchanged.

→ You supply this file at [**Reference data**](../../datasets/submission/bp-submission-pipeline/reference-data.llms.md).

**MSMDAD**

BigPicture’s **mandatory minimum attribute set** — the floor of attributes every submission must carry. You get the *entity* floor (case, specimen, block, slide, image, …) automatically, even from an empty `{}` [model.json](#model-json). There is **no equivalent built-in floor for observations**: any MSMDAD attribute that lives inside an observation — a diagnosis code is the normal case — must still be declared in `model.json` by hand, or its mapper fails silently at boot and every item using it comes up unmapped. An observation missing a required MSMDAD attribute fails export. See [model.json](../../datasets/submission/bp-submission-pipeline/reference-data-model.llms.md) for the full picture.

**Project**

A container you create in the [curation UI](#curation-ui) that holds everything for one upload attempt — its [dataset](#dataset) definition and one or more [batches](#batch). Think of a project as “one dataset going through the pipeline.”

→ You create a project in [**Run a submission test**](../../datasets/submission/bp-submission-pipeline/run-submission.llms.md).

**Reference data**

The two files the [curation UI](#curation-ui) reads to understand your site: [model.json](#model-json) (the attribute and observation model) and [mappers.xlsx](#mapper-workbook) (local codes → coded attributes). You set them up once, not per submission.

→ [**Reference data**](../../datasets/submission/bp-submission-pipeline/reference-data.llms.md).

**Slidetap outbox**

The folder Slidetap writes when you export the project, named `DATASET_<your dataset identifier>`. This is the pipeline’s direct output — the [bundle](#bundle) you then validate and upload.

→ You validate the outbox at [**Validate the bundle**](../../datasets/submission/bp-submission-pipeline/validate.llms.md) and upload it at [**Upload to BigPicture**](../../datasets/submission/bp-submission-pipeline/upload.llms.md).

**SNOMED CT**

The international clinical terminology whose Concept IDs BigPicture uses for [coded attributes](#coded-attribute) such as staining procedures and specimen types. You look codes up in the SNOMED CT Browser and record them in your [mapper workbook](#mapper-workbook).

→ [**Staining mapping**](../../datasets/submission/bp-submission-pipeline/reference-data-staining.llms.md).

**Staging vs production**

BigPicture runs two upload targets. **Staging** is the test environment the Path 1 manual uploads to (`login.staging.bp.nbis.se`, no Terms-of-Use form). **Production** is the real one (`login.bp.nbis.se`, signed ToU required), with its own separate credentials. `make upload` requires you to name the `TARGET`.

→ [**Upload to BigPicture**](../../datasets/submission/bp-submission-pipeline/upload.llms.md), and [**Prepare for production**](../../datasets/submission/bp-submission-pipeline/prepare-for-production.llms.md).

**WSI (whole-slide image)**

A digitised microscopy slide — the image data at the heart of a submission. WSIs run to gigabytes each and are [DICOMized](#dicomize) during pre-processing; a real dataset can be terabytes of them.

→ [**Best Practices**](../../datasets/submission/bp-submission-pipeline/best-practices.llms.md) for handling large datasets.
