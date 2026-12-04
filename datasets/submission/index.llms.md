# Submission manual (clinical)

This manual describes four ways to submit a dataset to BigPicture. Each ends with a validated dataset uploaded to the BigPicture archive.

The manual describes metadata v3 (`3.0.0`). For what changed since v2, see the [MetaFleX changelog](https://github.com/imi-bigpicture/bigpicture-metaflex/blob/v3.0.0/CHANGELOG.md) and the [bigpicture-metadata-interface upgrade notes](https://github.com/imi-bigpicture/bigpicture-metadata-interface/blob/v3.0.0/UPGRADING.md).

## Before you start

Your site also needs approval to contribute a dataset. See [Plan a contribution](../../datasets/plan-a-contribution.llms.md).

Arrange these before you start. Request access and configuration via the [servicedesk](mailto:servicedesk@bigpicture.eu).

### GitHub access

Paths 1, 2 and 4 (see below) use private BigPicture GitHub repositories, and Path 1 also pulls private container images. Your GitHub account must have access to [imi-bigpicture](https://github.com/imi-bigpicture). Email the [servicedesk](mailto:servicedesk@bigpicture.eu) your GitHub username and ask to be added to the `imi-bigpicture` organisation.

### SharePoint access

For now, the steps for your LS AAI account are in the [LS AAI Registration Guide](https://bigpictureeu.sharepoint.com/:w:/r/sites/wp1/_layouts/15/Doc.aspx?sourcedoc=%7B31778CC4-75DD-46AA-810B-651C1C89CF86%7D&file=LS%20AAI%20Registration%20Guide.docx&action=default) on the BigPicture SharePoint. You need access to the SharePoint to open it. No access? Email the [servicedesk](mailto:servicedesk@bigpicture.eu).

### LS AAI account

You log in to BigPicture services with an LS AAI account that is a member of your site’s Perun group. The [LS AAI Registration Guide](https://bigpictureeu.sharepoint.com/:w:/r/sites/wp1/_layouts/15/Doc.aspx?sourcedoc=%7B31778CC4-75DD-46AA-810B-651C1C89CF86%7D&file=LS%20AAI%20Registration%20Guide.docx&action=default) describes how to register and how to get added to the group.

> **NOTE:**
>
> For staging you also need the LS AAI test-environment registration, described in the guide.

### REMS configuration

Before your **first production upload**, you need a REMS configuration: the organisation and workflow IDs for your dataset. You don’t need it to install the tools, get familiar with them, or do a staging test.

Email the [servicedesk](mailto:servicedesk@bigpicture.eu) to request it; they’ll send you the organisation and workflow IDs to use.

## Choose a submission path

| Path | Choose this if… |
|----|----|
| [**1. bp-submission-pipeline**](../../datasets/submission/bp-submission-pipeline/prerequisites.llms.md) | You want a guided set-up: the pipeline installs and connects the components for you. |
| [**2. Direct components**](../../datasets/submission/direct-components/index.llms.md) | You already run the components yourself and want to connect them your own way. |
| [**3. Metadata submission**](../../datasets/submission/metadata-submitter/prerequisites.llms.md) | You have the metadata XML files ready and want to submit them yourself through the SD Submit API. |
| [**4. Direct data upload (sda-cli)**](../../datasets/submission/direct-upload/prerequisites.llms.md) | Submit your data files directly to the Inbox. You’re comfortable on the command line and don’t need a curation UI. |

Paths 1 and 2 include the curation UI ([Slidetap](../../services/slidetap.llms.md)), a browser interface for reviewing and correcting metadata before submission. Path 3 makes use of Path 4 for the data upload and encryption steps.

## Terminology

[Key concepts](../../datasets/submission/key-concepts.llms.md) lists the terms used in this manual.
