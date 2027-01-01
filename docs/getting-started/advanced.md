# Advanced Usage

This guide covers advanced BDrive configuration options to enhance performance and security.

## Multi-Threaded Streams

If you experience buffering issues, enable multi-threaded options to significantly improve streaming performance:

```toml
[tg.stream]
concurrency = 6
buffers = 20
```
> [!WARNING]
> Use [bclone](https://github.com/BenjiThatFoxGuy/bclone) with BDrive. It is the only client guaranteed to be fully compatible with BDrive's changes.
> OpenList has seemed to work fine so far, but with the deduplication and local file caching changes that is no longer as certain. A fork of OpenList, to bring compatibility up to spec and add some opinionated changes, is planned (TBD).

For bclone use these options:
```
--vfs-read-chunk-size=32M
--vfs-read-chunk-streams=4
--teldrive-threaded-streams=1
```

> [!NOTE] 
> - You may not need this if your telegram dc is close to your location.
> - Keep `concurrency` at 8 or lower to prevent excessive CPU usage.
> - You can tweak these params to find the best performance for your connection.Don't set `vfs-read-chunk-size` too high, as it may cause buffering issues.

## Stream errors and startup recovery

BDrive bounds authentication database probes and stream setup so repeated mount
requests do not launch unlimited dependency work during startup or an outage.
Temporary dependency failures return `503 Service Unavailable` with
`Retry-After: 30`; valid credentials are not treated as invalid simply because
the session database is temporarily unavailable. Failed probes use a bounded
2-to-30-second cooldown and recover on subsequent requests after dependencies
become available. There is no automatic retry loop inside each stream request.

Malformed file entries or missing media parts return `422 Unprocessable Entity`.
Rejected Telegram credentials return `403 Forbidden`; those require signing in
again or replacing the expired bot token rather than retrying indefinitely.
Genuinely invalid BDrive credentials still return `401 Unauthorized`.

Stream setup and the first read must succeed before BDrive sends a successful
media response. If a later read fails, the connection is aborted rather than
appending an error message to the media. Request-owned callback and chunk-worker
panics are contained so a bad file request does not restart the server.

These protections apply once the HTTP listener is running. Initial database
connection and migration failures still prevent startup. If startup reports a
Goose parser error for `20261121120000_add_thumbnails.sql`, update to a nightly
containing the migration-marker fix; do not reset the database or manually mark
the failed migration as applied.

## File Encryption

Enable file encryption to secure your data:

```toml
[tg.uploads]
encryption-key = "your-key"
```

You can generate a secure random encryption key using the [key generator tool](/docs/getting-started/usage.md#generate-secret-keys) in the usage guide.

> [!NOTE]
> - Add `encrypt_files = true` in your bclone config when enabling encryption
> - Store your encryption key securely - you can't recover files without it
> - BDrive's encryption is more secure than rclone's crypt implementation as it generates a random salt for each file part rather than using the same salt for all files
> - Enabling encryption in BDrive makes the UI fully compatible with encrypted files

## Adding Bot Tokens

Bot tokens are essential for optimal Telegram API interaction. To create and add bot tokens:

1. Open Telegram and search for `@BotFather`
2. Start a chat and type `/newbot`
3. Follow the prompts to set a name and username (must end with `bot`)
4. BotFather will provide your bot token
5. Add 7-8 bot tokens in the BDrive UI Settings for better upload/download speeds

> [!WARNING]
> Bots will be automatically added as admins in your channel when set through the UI. If this fails, add them manually.
> For newly created Telegram sessions, you must wait 20-30 minutes before adding bots to a channel. You'll see a **`FRESH_CHANGE_ADMINS_FORBIDDEN`** error if you try too soon.

## Using a Thumbnail Resizer

BDrive supports on-the-fly image resizing using `imgproxy` for thumbnail viewing:

::: code-group

```yml [docker-compose.yml]
services:
  imgproxy:
    image: darthsim/imgproxy
    container_name: imgproxy
    environment:
      IMGPROXY_ALLOW_ORIGIN: "*"
      IMGPROXY_ENFORCE_WEBP: true
      IMGPROXY_MALLOC: "jemalloc"
    restart: always
    ports:
      - 8000:8080
```
:::

Start the service:
```sh
docker compose up -d
```

For better performance:
- Deploy imgproxy behind Cloudflare or another web server with caching
- Point BDrive at your deployed resizer, either in the config or, as an [admin](/docs/guides/administration#admin-users), in the UI settings

```toml
[server]
resizer-host = "https://imgproxy.example.com"
```

The config value takes priority and locks the setting in the UI. The resizer must
be able to reach your BDrive instance.

## Zip Downloads

BDrive bundles multiple files — or a whole folder — into a single archive on the server and streams
it straight to the browser. Nothing is buffered to disk or to memory, so a folder larger than the
server's RAM downloads fine.

This is on by default. Only set these if you want to change that:

```toml
[files]
enable-archive-browsing = true
enable-zip-browsing = false
enable-cbz-browsing = true
enable-unity-pkg-browsing = true
enable-zip-download = true
zip-max-files = 10000
zip-max-size = 0
zip-max-concurrent = 4
```

- `enable-archive-browsing` — master switch for all archive browsing (zip, CBZ, Unity packages).
  Turning this off disables all archive browsing regardless of the per-format flags below.
- `enable-zip-browsing` — enable zip virtual folder browsing. Off by default.
- `enable-cbz-browsing` — enable the CBZ comic reader with ComicInfo.xml metadata.
- `enable-unity-pkg-browsing` — enable Unity package virtual folder browsing.
- `enable-zip-download` — turn the zip download feature off entirely. The **Download as Zip** action
  disappears from the UI, and both zip endpoints return `403`.
- `zip-max-files` — reject a request that would bundle more than this many files. Set `0` for no
  limit.
- `zip-max-size` — reject a request whose total uncompressed size exceeds this many bytes. Set `0`
  for no limit.
- `zip-max-concurrent` — how many archives may stream at once. Requests beyond this get `503`
  rather than queueing. Set `0` for no limit.

Both limits are checked before the response starts, so an oversized request gets a proper `413`
instead of a download that dies part-way through.

> [!NOTE]
> Already-compressed files (video, images, audio, archives) are stored in the zip rather than
> deflated. Re-compressing them costs CPU and saves nothing.

> [!TIP]
> Share links can be zipped too. If the share owner has no bot tokens configured, BDrive falls back
> to their own Telegram session, so zipping works either way.
