# Setting Up BDrive with Rclone

BDrive integrates with rclone, allowing you to use your Telegram storage with familiar rclone commands and features.

## Installation

Install the BDrive rclone remote using one of these methods:

::: code-group
```sh [macOS/Linux (curl)]
curl -sSL instl.vercel.app/rclone | bash
```

```powershell [PowerShell/cmd.exe]
powershell -c "irm https://instl.vercel.app/rclone?platform=windows|iex"
```
:::

## Feature Compatibility

| Feature              | Supported |
|----------------------|-----------|
| Purge                | Yes       |
| Copy                 | Yes       |
| Move                 | Yes       |
| DirMove              | Yes       |
| CleanUp              | Yes       |
| ListR                | No        |
| StreamUpload         | No        |
| MultithreadUpload    | Yes       |
| LinkSharing          | Yes       |
| About                | Yes       |
| EmptyDir             | Yes       |

For more information about rclone commands and features, visit the [official rclone documentation](https://rclone.org/docs/).

## Configuration Options

Configure rclone under the `[teldrive]` section in your rclone config file:

| Option | Description |
|--------|-------------|
| **`type`** | Must be "teldrive" |
| **`api_host`** | Host address of BDrive API (default: "http://localhost:8080") |
| **`access_token`** | An [API key](/docs/guides/administration#api-keys), or the session token from cookies |
| **`chunk_size`** | Maximum size for file chunks (default: "500M", max: "2GB") |
| **`upload_concurrency`** | Number of concurrent uploads (default: 4) |
| **`encrypt_files`** | Enable file encryption (default: false) |
| **`random_chunk_name`** | Use random names for file chunks (default: true) |
| **`channel_id`** | Telegram Channel ID  (default: selected automatically if not mentioned) |

### Example Configuration

```toml
[teldrive]
type = "teldrive"
api_host = "http://localhost:8080"
access_token = "your_api_key_here"
chunk_size = "500M"
upload_concurrency = 4
encrypt_files = false
random_chunk_name = true
```

> [!IMPORTANT]
> Use an [API key](/docs/guides/administration#api-keys) in place of a session token.
> It is stable where a session token expires, so revoke it if you think it has leaked.
>
> To use a session token instead:
> 1. Install the [Cookie Editor](https://chromewebstore.google.com/detail/cookie-editor/hlkenndednhfkekhgcdicdfddnkalmdm) extension for Chrome or Firefox
> 2. Visit your BDrive website
> 3. Open the extension and copy the value from the cookie named `access_token`
> 4. Alternatively, find the token in your browser's developer tools in the cookies section
