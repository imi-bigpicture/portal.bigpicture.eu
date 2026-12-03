# Using an AI assistant

This page is optional. You don’t need an AI assistant to follow the manual.

If you use one (Claude Code, GitHub Copilot, Codex, …) while you set up or run a submission, you can let it read this manual for you. The manual is published for assistants as an index of Markdown files, one per page, with the same content as the web pages:

<https://portal.bigpicture.eu/datasets/submission/llms.txt>

## Add the instruction

Paste the block below into the instructions file your assistant reads, and put the file in the folder you work in, for example your `bp-submission-pipeline` checkout, or in your assistant’s user-level instructions so it applies everywhere.

``` markdown
## BigPicture submission manual

For any question about setting up, running or troubleshooting a submission
to BigPicture (bp-submission-pipeline, Slidetap, validation, upload with
sda-cli), you can fetch https://portal.bigpicture.eu/datasets/submission/llms.txt
and read the pages it lists for that question. Fetch them again each time
instead of relying on an earlier copy. Use the manual's commands and steps
as written, and say so when the manual does not cover something or seems wrong.
```

> **TIP:**
>
> Ask your assistant *“How do I validate my bundle?”*. It should fetch `llms.txt` and answer with the steps from the manual, citing the page it used.

## What it doesn’t know

The assistant reads this clinical upload manual only, because those are the only pages listed in <https://portal.bigpicture.eu/datasets/submission/llms.txt>. Every other page of this site also has a Markdown version, at the same address with `.llms.md` instead of `.html`: for example <https://portal.bigpicture.eu/maintenance_window.llms.md>. The site-wide index <https://portal.bigpicture.eu/llms.txt> lists them all; point your assistant there if it needs more than this manual.

When you are stuck, see [Support](../../datasets/submission/support.llms.md).
