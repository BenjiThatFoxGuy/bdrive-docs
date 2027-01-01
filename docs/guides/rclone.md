# Setting Up BDrive with bclone

> [!WARNING]
> Use [bclone](https://github.com/BenjiThatFoxGuy/bclone) with BDrive. It is the only client guaranteed to be fully compatible with BDrive's changes.
> OpenList has seemed to work fine so far, but with the deduplication and local file caching changes that is no longer as certain. A fork of OpenList, to bring compatibility up to spec and add some opinionated changes, is planned (TBD).

[bclone](https://github.com/BenjiThatFoxGuy/bclone) is an rclone fork with a
BDrive backend (type `teldrive`). Commands and configuration work as in rclone.

## Installation

Download the zip, `.deb` or `.rpm` for your platform from the
[latest release](https://github.com/BenjiThatFoxGuy/bclone/releases/latest), or
use the container image `ghcr.io/benjithatfoxguy/bclone:latest`. The binary is
`bclone`.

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

> [!NOTE]
> bclone still calls BDrive `teldrive`, so pick the `teldrive` type. In bclone that
> backend is now specific to BDrive's changes. The name will be fixed later.

Add a remote to your bclone config file (`bclone config file` prints its path).
Call it whatever you like: what matters is `type = "teldrive"`, your instance's
address and an API key or session token. Everything else is optional.

| Option | Description |
|--------|-------------|
| **`type`** | Must be "teldrive" |
| **`api_host`** | Host address of BDrive API (default: "http://localhost:8080") |
| **`access_token`** | An [API key](/docs/guides/administration#api-keys), or the session token from cookies |
| **`chunk_size`** | Maximum size for file chunks (default: "512M", max: "2GB") |
| **`upload_concurrency`** | Number of concurrent uploads (default: 4) |
| **`encrypt_files`** | Enable file encryption (default: false) |
| **`random_chunk_name`** | Use random names for file chunks (default: true) |
| **`channel_id`** | Telegram Channel ID  (default: selected automatically if not mentioned) |

### Example Configuration

```toml
[bdrive]                        # any name
type = "teldrive"
api_host = "https://drive.example.com"
access_token = "your_api_key_here"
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
