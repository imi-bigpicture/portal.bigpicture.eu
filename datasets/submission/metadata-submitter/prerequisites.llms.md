# Prerequisites

> **WARNING:**
>
> The metadata submitter is not in production yet. Use this path only to test a submission on staging. To submit to production, use [Path 4: Direct data upload](../../../datasets/submission/direct-upload/prerequisites.llms.md) or [Path 1: bp-submission-pipeline](../../../datasets/submission/bp-submission-pipeline/prerequisites.llms.md).

## Setting up accounts and tools

In this path you send the metadata XML files to the [metadata submitter](https://github.com/CSCfi/metadata-submitter) yourself, using the command line tools `curl` and `jq`. You also need an account for the BigPicture login portal.

| Tool | Purpose |
|----|----|
| [`curl`](https://curl.se) | Send requests to the metadata submitter |
| [`jq`](https://jqlang.org) | Read the JSON responses, and pick out the submission ID when creating the submission |

## Login portal account

You get the access token for the API from the [staging login portal](https://login.staging.bp.nbis.se/), which you log in to with your [LS AAI](../../../services/lsaai.llms.md) account. This needs the [LS AAI test-environment registration](../../../datasets/lsaai-account.llms.md#test-environment). Logging in requires multi-factor authentication (MFA). If your home organization doesn’t already provide MFA, [set it up in LS AAI](https://docs.google.com/document/d/1l_RLIeVmZZNccU0fwDuSSHaSMVlnMA4XddyZULw7zN4/edit#heading=h.b3p1rl8mrgjf).

## Authenticate to the metadata submitter

Go to the [staging login portal](https://login.staging.bp.nbis.se) and complete OIDC authentication.

Then copy the access token shown *“For **uploading** to the Inbox”* and use it for all subsequent API calls in the authorization header. The same token is needed when publishing, since the API then uploads the metadata files to your Inbox on your behalf.

``` bash
# Set the JWT as env variable (access token copied above)
export TOKEN="..."

# Set the API URL (staging) as env variable
export API_URL="https://metadata.staging.bp.nbis.se"

# If you have deployed the API locally for testing, uncomment the line below and set this as:
# export API_URL="http://localhost:5431"

# Ensure the API recognizes the user based on the access token with:
curl --request GET "$API_URL/v1/users" \
     --header "Authorization: Bearer $TOKEN" | jq
```
