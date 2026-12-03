# Upload

This page covers the five steps of uploading data: create the submission from your metadata XML files, check and update it, upload the data files, and publish it.

## 1. Create a new submission entity

Start the submission process by creating a new submission. The submission will require all metadata related to the dataset.

### Submit a new BigPicture dataset with metadata files

Create a new submission by uploading metadata XML files using the POST `submit` command.

The examples below use the example XML files in the [CSCfi/metadata-submitter](https://github.com/CSCfi/metadata-submitter) repository, under [`tests/test_files/xml/bigpicture/`](https://github.com/CSCfi/metadata-submitter/tree/4e2f3757f28414eb945e968559d87e21f11d06d6/tests/test_files/xml/bigpicture). Examples for metadata standard versions 2.0 and 3.0 are provided.

Use those for testing, or replace the paths with those of your own files. The metadata version is read from the `METADATA_STANDARD` element of the dataset XML, and all XML files in one submission must follow the XML schemas of that version.

Each XML file is recognized by its **file name**, so the uploaded files must be named exactly `annotation.xml`, `annotation_task.xml`, `annotator.xml`, `datacite.xml`, `dataset.xml`, `image.xml`, `landing_page.xml`, `observation.xml`, `observer.xml`, `ontology.xml`, `organisation.xml`, `policy.xml`, `rems.xml`, `sample.xml` and `staining.xml`. Each file may be given only once. The form field names are not used.

The `landing_page.xml` is required if the dataset’s policy is clinical, and must not be included for non-clinical datasets (see `type_of_dataset` in `policy.xml`).

Example for the metadata standard version 2.0:

``` bash
export SUBMISSION_ID=$(curl --request POST "$API_URL/v1/submit" \
     --header "Authorization: Bearer $TOKEN" \
     --form "annotation=@./tests/test_files/xml/bigpicture/2.0/annotation.xml;type=text/xml" \
     --form "datacite=@./tests/test_files/xml/bigpicture/2.0/datacite.xml;type=text/xml" \
     --form "dataset=@./tests/test_files/xml/bigpicture/2.0/dataset.xml;type=text/xml" \
     --form "image=@./tests/test_files/xml/bigpicture/2.0/image.xml;type=text/xml" \
     --form "landing_page=@./tests/test_files/xml/bigpicture/2.0/landing_page.xml;type=text/xml" \
     --form "observation=@./tests/test_files/xml/bigpicture/2.0/observation.xml;type=text/xml" \
     --form "observer=@./tests/test_files/xml/bigpicture/2.0/observer.xml;type=text/xml" \
     --form "organisation=@./tests/test_files/xml/bigpicture/2.0/organisation.xml;type=text/xml" \
     --form "policy=@./tests/test_files/xml/bigpicture/2.0/policy.xml;type=text/xml" \
     --form "rems=@./tests/test_files/xml/bigpicture/2.0/rems.xml;type=text/xml" \
     --form "sample=@./tests/test_files/xml/bigpicture/2.0/sample.xml;type=text/xml" \
     --form "staining=@./tests/test_files/xml/bigpicture/2.0/staining.xml;type=text/xml" | jq -r '.submissionId')
```

Example for the metadata standard version 3.0:

``` bash
export SUBMISSION_ID=$(curl --request POST "$API_URL/v1/submit" \
     --header "Authorization: Bearer $TOKEN" \
     --form "annotation=@./tests/test_files/xml/bigpicture/3.0/annotation.xml;type=text/xml" \
     --form "annotation_task=@./tests/test_files/xml/bigpicture/3.0/annotation_task.xml;type=text/xml" \
     --form "annotator=@./tests/test_files/xml/bigpicture/3.0/annotator.xml;type=text/xml" \
     --form "datacite=@./tests/test_files/xml/bigpicture/3.0/datacite.xml;type=text/xml" \
     --form "dataset=@./tests/test_files/xml/bigpicture/3.0/dataset.xml;type=text/xml" \
     --form "image=@./tests/test_files/xml/bigpicture/3.0/image.xml;type=text/xml" \
     --form "landing_page=@./tests/test_files/xml/bigpicture/3.0/landing_page.xml;type=text/xml" \
     --form "observation=@./tests/test_files/xml/bigpicture/3.0/observation.xml;type=text/xml" \
     --form "observer=@./tests/test_files/xml/bigpicture/3.0/observer.xml;type=text/xml" \
     --form "ontology=@./tests/test_files/xml/bigpicture/3.0/ontology.xml;type=text/xml" \
     --form "organisation=@./tests/test_files/xml/bigpicture/3.0/organisation.xml;type=text/xml" \
     --form "policy=@./tests/test_files/xml/bigpicture/3.0/policy.xml;type=text/xml" \
     --form "rems=@./tests/test_files/xml/bigpicture/3.0/rems.xml;type=text/xml" \
     --form "sample=@./tests/test_files/xml/bigpicture/3.0/sample.xml;type=text/xml" \
     --form "staining=@./tests/test_files/xml/bigpicture/3.0/staining.xml;type=text/xml" | jq -r '.submissionId')
```

All XML files are validated and then added to the submission entity. Every metadata object is assigned an accession ID, and the dataset’s accession ID becomes the submission ID. The `SUBMISSION_ID` environment variable is automatically extracted from the response to be used in subsequent API calls.

## 2. Inspect the submission

After creating a submission, you can retrieve its details to verify the submission status and metadata.

### Get submission by ID

Retrieve full details about a specific submission:

``` bash
curl --request GET "$API_URL/v1/submissions/$SUBMISSION_ID" \
     --header "Authorization: Bearer $TOKEN" | jq
```

### List metadata objects in the submission

Retrieve a list of metadata objects that have been linked to the submission based on the uploaded XML files. The output will display all metadata accession IDs:

``` bash
curl --request GET "$API_URL/v1/submissions/$SUBMISSION_ID/objects" \
     --header "Authorization: Bearer $TOKEN" | jq
```

### List files in the submission

Retrieve a list of data files that have been linked to the submission. The file list is parsed from the uploaded XML files, and each `path` is where the file is expected in the Inbox (see [step 4](#upload-files)).

``` bash
curl --request GET "$API_URL/v1/submissions/$SUBMISSION_ID/files" \
     --header "Authorization: Bearer $TOKEN" | jq
```

### List all submissions

You can retrieve a list of all submissions you have made. The list is paginated: use `page` (from 1) and `per_page` (default 5, at most 100) to see more. It can be filtered with, for example, `published=true` or `published=false`.

``` bash
curl --request GET "$API_URL/v1/submissions?page=1&per_page=20" \
     --header "Authorization: Bearer $TOKEN" | jq
```

### Retrieve individual XML files

You can retrieve individual XML files from your submission by specifying the schema type. The returned XML content has been modified to include the assigned accession IDs.

Get the dataset XML:

``` bash
curl --request GET "$API_URL/v1/submissions/$SUBMISSION_ID/objects/docs?schemaType=dataset" \
     --header "Authorization: Bearer $TOKEN"
```

Get the image XML:

``` bash
curl --request GET "$API_URL/v1/submissions/$SUBMISSION_ID/objects/docs?schemaType=image" \
     --header "Authorization: Bearer $TOKEN"
```

For other schema types, replace the schema type in the URL query parameter (`schemaType=<HERE>`) with any of the available schema types:

- `annotation`
- `annotation_task` (since 3.0)
- `annotator` (since 3.0)
- `datacite`
- `dataset`
- `image`
- `landing_page`
- `observation`
- `observer`
- `ontology` (since 3.0)
- `organisation`
- `policy`
- `rems`
- `sample`
- `staining`

## 3. Update submission metadata

You can update an unpublished submission by uploading modified XML files with the PATCH `submit` command.

For example, to update the image metadata file in a metadata standard version 2.0 submission:

``` bash
curl --request PATCH "$API_URL/v1/submit/$SUBMISSION_ID" \
     --header "Authorization: Bearer $TOKEN" \
     --form "image=@./tests/test_files/xml/bigpicture/2.0/update/image.xml;type=text/xml" \
     --form "annotation=@./tests/test_files/xml/bigpicture/2.0/annotation.xml;type=text/xml" \
     --form "datacite=@./tests/test_files/xml/bigpicture/2.0/datacite.xml;type=text/xml" \
     --form "dataset=@./tests/test_files/xml/bigpicture/2.0/dataset.xml;type=text/xml" \
     --form "landing_page=@./tests/test_files/xml/bigpicture/2.0/landing_page.xml;type=text/xml" \
     --form "observation=@./tests/test_files/xml/bigpicture/2.0/observation.xml;type=text/xml" \
     --form "observer=@./tests/test_files/xml/bigpicture/2.0/observer.xml;type=text/xml" \
     --form "organisation=@./tests/test_files/xml/bigpicture/2.0/organisation.xml;type=text/xml" \
     --form "policy=@./tests/test_files/xml/bigpicture/2.0/policy.xml;type=text/xml" \
     --form "rems=@./tests/test_files/xml/bigpicture/2.0/rems.xml;type=text/xml" \
     --form "sample=@./tests/test_files/xml/bigpicture/2.0/sample.xml;type=text/xml" \
     --form "staining=@./tests/test_files/xml/bigpicture/2.0/staining.xml;type=text/xml" | jq
```

> **NOTE:**
>
> The submission update API call requires all necessary metadata XML files to be uploaded in the same call even if they have not been altered. Metadata objects that are missing from the update are removed from the submission.

> **NOTE:**
>
> The metadata version of a submission cannot be changed. To move a submission to another version before publishing it, delete the submission as shown below and submit it again.

If you need to remove an unpublished submission entirely, you can delete it using the DELETE `submit` command:

``` bash
curl --request DELETE "$API_URL/v1/submit/$SUBMISSION_ID" \
     --header "Authorization: Bearer $TOKEN"
```

> **WARNING:**
>
> This action is permanent and cannot be undone. Make sure you have the correct submission ID before executing this command.

## 4. Upload the data files to the Inbox

Before publishing, you must upload the dataset’s data files to the BigPicture Inbox. All files must be encrypted with [Crypt4GH](https://www.ga4gh.org/product/genetic-data-encryption-crypt4gh/#). There are multiple ways to do this step, one alternative (`sda-cli`) is [described below](#upload-with-sda-cli).

### General instructions

Whichever tool you use to upload the data, the files in the Inbox must follow the layout and rules below, so that `/publish` finds every file and nothing else.

- Each file must be under the directory `DATASET_<SUBMISSION_ID>`, at the path given by its `filename` attribute in the XML files, with the `.c4gh` suffix added. The exact paths are listed by [List files in the submission](#list-files-in-the-submission).

| Files | Path in the Inbox |
|----|----|
| Images (`image.xml`) | `DATASET_<SUBMISSION_ID>/IMAGES/IMAGE_<image alias>/<file>.dcm.c4gh` |
| Annotations | `DATASET_<SUBMISSION_ID>/ANNOTATIONS/<file>.c4gh` |
| Ontologies (3.0) | `DATASET_<SUBMISSION_ID>/ONTOLOGIES/<file>.c4gh` |
| Annotation tasks (3.0) | `DATASET_<SUBMISSION_ID>/ANNOTATION_TASKS/<file>.c4gh` |
| Thumbnails (optional) | `DATASET_<SUBMISSION_ID>/LANDING_PAGE/THUMBNAILS/<file>.jpg.c4gh` |

- Do not upload the metadata XML files: the `/publish` step writes them to the Inbox itself.
- Nothing in the `DATASET_<SUBMISSION_ID>/LANDING_PAGE/` directory is ingested into SDA. Thumbnails may be uploaded there, and will not be ingested into SDA, but **will be copied in a public bucket, decrypted, thus becoming publicly visible**.
- The `/publish` step writes `landing_page.xml.c4gh` to `LANDING_PAGE/` if the submission includes a landing page (required for datasets with a clinical policy).

### Upload with sda-cli

Follow [Path 4](../../../datasets/submission/direct-upload/upload.llms.md), with these changes:

1.  **[Steps 1–2](../../../datasets/submission/direct-upload/upload.llms.md#download-the-encryption-key)** (encryption key, encrypt the files): as written.

2.  **[Step 3](../../../datasets/submission/direct-upload/upload.llms.md#download-your-configuration-file-and-upload)** (upload): upload only the data files, not the metadata XMLs or `checksum_*`, under `DATASET_<SUBMISSION_ID>` (see [General instructions](#general-instructions)). From the folder that holds your encrypted `IMAGES/`, `ANNOTATIONS/` (and so on) folders, run:

    ``` bash
    sda-cli --config <configuration_file> upload -r \
        --target-directory DATASET_<SUBMISSION_ID> \
        IMAGES ANNOTATIONS
    ```

3.  **Skip step 4** (Notify us): `/publish` replaces it.

4.  Continue with [step 5 in this guide](#publish-the-submission).

## 5. Publish the submission

> **WARNING:**
>
> A published submission cannot be updated or deleted.

Once the metadata is final and all data files are in the Inbox, publish the submission with the PATCH `publish` command:

``` bash
curl --request PATCH "$API_URL/v1/publish/$SUBMISSION_ID" \
     --header "Authorization: Bearer $TOKEN" | jq
```

The response contains the submission ID. Publishing:

1.  **Checks the Inbox**: every data file named in the XML files must be present, and the dataset directory must not contain any other files. Missing or unexpected files are listed in the error message.
2.  If the `datacite.xml` is present, **registers a DOI** for the dataset with DataCite. For a dataset with a clinical policy, **creates the access application in REMS**.
3.  **Writes the Crypt4GH-encrypted metadata** XML files to `DATASET_<SUBMISSION_ID>/METADATA/` and `DATASET_<SUBMISSION_ID>/LANDING_PAGE/` **in the Inbox**. The landing page XML includes the DOI and REMS links.
4.  **Marks the submission published**.

After the request returns, the data and metadata files are ingested into SDA and the dataset is released in the background. This can take a while, and no further action is needed from you. A successful response (HTTP 200) means the submission is published, not that the data is in the archive yet.

### If publishing fails

If publishing fails, the response shows an error instead of the submission ID. Its `status` field holds the HTTP status code, and the rest of the response says what went wrong:

- `status`: `4xx` means something in the submission or the request must be fixed. Check the `errors` field for details.
- `5xx` means the server or an external service (DataCite, REMS) failed; try again later. Check the `detail` field.

Fix the problem and run the same command again. Identifiers already registered by the failed attempt (DOI, REMS) are reused rather than created again, and they are updated to match the current metadata. Publishing a submission that is already being published fails at once with HTTP status 409.

### Inspect the registrations

After publishing, the DOI and REMS identifiers of the dataset can be retrieved with:

``` bash
curl --request GET "$API_URL/v1/submissions/$SUBMISSION_ID/registrations" \
     --header "Authorization: Bearer $TOKEN" | jq
```
