# Upload (sda-cli)

This is the core of the direct path: encrypt your prepared dataset and upload it to your BigPicture inbox with `sda-cli`. Work through the steps in order.

> **NOTE:**
>
> Make sure `sda-cli` is installed first — see [Prerequisites (alternative path)](../../../datasets/submission/direct-upload/prerequisites.llms.md) — and that your dataset is laid out and validated per [Prepare data](../../../datasets/submission/direct-upload/prepare-data.llms.md) and [Validate metadata](../../../datasets/submission/direct-upload/validate-metadata.llms.md). Do the [Test upload (staging)](../../../datasets/submission/direct-upload/test-upload.llms.md) first.

## 1. Download the encryption key

For BigPicture to read your files, they must be encrypted with the correct **public key**. Download it:

## Windows

``` powershell
curl -OL https://raw.githubusercontent.com/NBISweden/EGA-SE-user-docs/main/crypt4gh_bp_key.pub
```

## macOS

``` bash
curl -OL https://raw.githubusercontent.com/NBISweden/EGA-SE-user-docs/main/crypt4gh_bp_key.pub
```

## Linux

``` bash
curl -OL https://raw.githubusercontent.com/NBISweden/EGA-SE-user-docs/main/crypt4gh_bp_key.pub
```

> **TIP:**
>
> ``` bash
> ls crypt4gh_bp_key.pub
> ```
>
> The file should be present in your working directory.

## 2. Encrypt the files

With the public key in place, encrypt your submission files. `sda-cli` creates its own encryption key automatically.

## Windows

``` powershell
sda-cli encrypt --key crypt4gh_bp_key.pub <file_1_to_encrypt> <file_2_to_encrypt> ...
```

## macOS

``` bash
./sda-cli encrypt --key crypt4gh_bp_key.pub <file_1_to_encrypt> <file_2_to_encrypt> ...
```

## Linux

``` bash
./sda-cli encrypt --key crypt4gh_bp_key.pub <file_1_to_encrypt> <file_2_to_encrypt> ...
```

The tool also writes four checksum files — **save these, you need them during submission**:

    checksum_encrypted.md5
    checksum_encrypted.sha256
    checksum_unencrypted.md5
    checksum_unencrypted.sha256

> **TIP:**
>
> Each input file should now have an encrypted `.c4gh` counterpart, and the four checksum files should exist:
>
> ``` bash
> ls *.c4gh checksum_*.md5 checksum_*.sha256
> ```

## 3. Download your configuration file and upload

1.  Log in at the [BigPicture login portal](https://login.bp.nbis.se/) with your [LS AAI](../../../services/lsaai.llms.md) account. Click **Download credentials to upload to the Inbox** to get your `s3cmd-inbox.conf` file. *(For a test upload, use the [staging service](https://login.staging.bp.nbis.se/) instead.)* Your LS AAI account must be set up as described in [Before you start](../../../datasets/submission/index.llms.md#before-you-start). Logging in requires multi-factor authentication (MFA). If your home organization doesn’t already provide MFA, [set it up in LS AAI](https://docs.google.com/document/d/1l_RLIeVmZZNccU0fwDuSSHaSMVlnMA4XddyZULw7zN4/edit#heading=h.b3p1rl8mrgjf).

2.  Upload your encrypted files. By default the local folder structure is **not** preserved — all files land in the root of your inbox. Use `--target-directory <path>` to place them in a specific remote folder.

    To upload files individually:

    ## Windows

    ``` powershell
    sda-cli --config <configuration_file> upload <encrypted_file_1> <encrypted_file_2> ...
    ```

    ## macOS

    ``` bash
    ./sda-cli --config <configuration_file> upload <encrypted_file_1> <encrypted_file_2> ...
    ```

    ## Linux

    ``` bash
    ./sda-cli --config <configuration_file> upload <encrypted_file_1> <encrypted_file_2> ...
    ```

    To upload an entire directory — often more efficient — use the recursive `-r` flag, which **preserves** your local folder structure on the remote server:

    ## Windows

    ``` powershell
    sda-cli --config <configuration_file> upload -r <folder_to_upload>
    ```

    ## macOS

    ``` bash
    ./sda-cli --config <configuration_file> upload -r <folder_to_upload>
    ```

    ## Linux

    ``` bash
    ./sda-cli --config <configuration_file> upload -r <folder_to_upload>
    ```

> **TIP:**
>
> `sda-cli` reports each file as it finishes uploading. For the full set of commands and flags — which may change between versions — consult the tool’s built-in help, the most reliable reference:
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

## 4. Notify us

> **WARNING:**
>
> This step will be **deprecated** and no longer supported after **February 2027**.

When the upload is complete, [email bp-ops](mailto:bp-ops@nbis.se) so we know to process it. Use this subject line:

    submission - DATASET_{IDENTIFIER}

And include in the body:

- the **name of the uploader**, and
- the **name of the dataset**.
