# Prerequisites

You **don’t** need the `bp-submission-pipeline` to submit to BigPicture. If you are comfortable on the command line, you can prepare and upload a dataset yourself with the `sda-cli` direct path described in this section. Some of these tools are also used inside the `bp-submission-pipeline`, so this path stays close to what happens under the hood there.

> **NOTE:**
>
> This section assumes a more technical, command-line-comfortable reader than the [Path 1: bp-submission-pipeline](../../../datasets/submission/bp-submission-pipeline/prerequisites.llms.md) operator manual. If you’d rather run an automated, guided flow, use that manual instead.

> **WARNING:**
>
> [Parts of this path](../../../datasets/submission/direct-upload/upload.llms.md#notify-us) will be **deprecated** and no longer supported after **February 2027**. The [metadata submitter path](../../../datasets/submission/metadata-submitter/prerequisites.llms.md) will replace them, but it is staging only for now: use this path to submit to production.

This page installs the two tools the direct path needs. Use **at least** the minimum version listed — older versions are missing commands this guide relies on.

| Tool | Minimum version | Purpose |
|----|----|----|
| [`sda-cli`](https://github.com/NBISweden/sda-cli/releases/tag/v0.2.1) | v0.2.1 | Encrypt files and upload them to your BigPicture inbox |
| [`bigpicture-metadata-interface`](https://github.com/imi-bigpicture/bigpicture-metadata-interface/releases/tag/v3.0.0) | v3.0.0 | Generate and manage the dataset metadata XML *(private repository)* |

> **NOTE:**
>
> Uploads go through `sda-cli`, which speaks S3 to the BigPicture inbox itself. You do **not** need to install `s3cmd` to upload — the `s3cmd-inbox.conf` file you download from the portal is just the credentials file `sda-cli` reads, not a sign that the `s3cmd` tool is required. You only need `s3cmd` to [delete files from your inbox](../../../datasets/submission/faq.llms.md#remove-upload) before ingestion.

## sda-cli

Download the release that matches your operating system from the [`sda-cli` releases page](https://github.com/NBISweden/sda-cli/releases/latest), then extract the binary. The executable ends up in the same directory as the downloaded archive.

## Windows

Download the `..._Windows_x86_64.zip` asset, then extract it:

``` powershell
Expand-Archive sda-cli_vX_Windows_x86_64.zip -DestinationPath .
```

## macOS

Download the `..._Darwin_x86_64.tar.gz` asset, then extract it:

``` bash
tar -xvzf sda-cli_vX_Darwin_x86_64.tar.gz
```

## Linux

Download the `..._Linux_x86_64.tar.gz` asset, then extract it:

``` bash
tar -xvzf sda-cli_vX_Linux_x86_64.tar.gz
```

> **TIP:**
>
> Run the binary’s built-in help to confirm it executes:
>
> ## Windows
>
> ``` powershell
> sda-cli help
> ```
>
> ## macOS
>
> ``` bash
> ./sda-cli help
> ```
>
> ## Linux
>
> ``` bash
> ./sda-cli help
> ```
>
> You should see the usage text listing the `encrypt` and `upload` commands. Check that you downloaded **v0.2.1 or later** from the releases page.

> **NOTE:**
>
> Full `sda-cli` user documentation lives in its [GitHub repository](https://github.com/NBISweden/sda-cli). This guide includes everything needed to encrypt and upload to BigPicture.

## bigpicture-metadata-interface

This tool is distributed through a **private** Git repository (see [Access](../../../datasets/submission/index.llms.md#access)). Install **v3.0.0 or later** following the instructions in the repository’s own README.

Once both tools are installed, continue to [Prepare data](../../../datasets/submission/direct-upload/prepare-data.llms.md).
