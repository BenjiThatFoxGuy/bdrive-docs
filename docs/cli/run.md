# run

```sh
teldrive run [-c config.toml]
```

Without `-c`, BDrive reads `$HOME/.teldrive/config.toml`, then `./config.toml`.
Environment variables override the file, and flags override both.

Every option can be set three ways. For `files.cache.enabled`:

| Source | Form |
|--------|------|
| Config file | `enabled = true` under `[files.cache]` |
| Environment | `TELDRIVE_FILES_CACHE_ENABLED=true` |
| Flag | `--files-cache-enabled` |

Durations take `s`, `m`, `h` or `d`. `db.data-source` and `jwt.secret` are required.

## Server

`[server]`

| Key | Default | Description |
|-----|---------|-------------|
| `base-url` |  | Fully-qualified base URL of the main app (e.g. https://drive.example.com), used to build absolute redirect targets from the shortlink resolver listener. Required when shortlinks.enabled is true. |
| `enable-pprof` | `false` | Enable pprof debugging endpoints |
| `graceful-shutdown` | `10s` | Grace period for server shutdown |
| `port` | `8080` | HTTP port for the server to listen on |
| `read-timeout` | `1h` | Maximum duration for reading entire request |
| `resizer-host` |  | Base URL of the imgproxy/image resizer instance for thumbnails (e.g. https://imgproxy.example.com). Exposed via /config so all clients use the same resizer. |
| `write-timeout` | `1h` | Maximum duration for writing response |

## Authentication

`[jwt]`

| Key | Default | Description |
|-----|---------|-------------|
| `admin-users` |  | Usernames that may change instance-wide settings; empty means the first user who signed up |
| `allowed-users` |  | List of allowed usernames |
| `secret` |  | JWT signing secret key |
| `session-time` | `30d` | JWT token validity duration |

## Database pool

`[db.pool]`

| Key | Default | Description |
|-----|---------|-------------|
| `enable` | `true` | Enable connection pooling |
| `max-idle-connections` | `25` | Maximum number of idle connections |
| `max-lifetime` | `10m` | Maximum connection lifetime |
| `max-open-connections` | `25` | Maximum number of open connections |

## Database

`[db]`

| Key | Default | Description |
|-----|---------|-------------|
| `data-source` |  | Database connection string |
| `prepare-stmt` | `true` | Use prepared statements |

## Uploads

`[tg.uploads]`

| Key | Default | Description |
|-----|---------|-------------|
| `commit-parallel` | `4` | Staged parts sent to Telegram at once during a commit |
| `commit-wait` | `1m20s` | How long a file create waits for staged parts to reach Telegram before asking the client to retry; the work continues either way |
| `encryption-key` |  | Encryption key for uploads |
| `max-retries` | `10` | Maximum upload retry attempts |
| `retention` | `7d` | Upload retention period |
| `threads` | `8` | Number of upload threads |

## Streaming

`[tg.stream]`

| Key | Default | Description |
|-----|---------|-------------|
| `bots-limit` |  | Maximum number of bots for streaming (0 = use all bots) |
| `buffers` | `8` | Number of stream buffers |
| `chunk-timeout` | `30s` | Chunk download timeout |
| `concurrency` | `1` | Number of concurrent threads for concurrent reader |

## Bolt session storage

`[tg.session.bolt]`

| Key | Default | Description |
|-----|---------|-------------|
| `no-grow-sync` | `false` | Disable grow sync for performance |
| `path` |  | Path to BoltDB session file (empty for auto-detect) |
| `timeout` | `1s` | Timeout for opening BoltDB |

## Session storage

`[tg.session]`

| Key | Default | Description |
|-----|---------|-------------|
| `key` | `session` | Key prefix for session storage |
| `type` | `postgres` | Session storage type: postgres, bolt, memory |

## Telegram

`[tg]`

| Key | Default | Description |
|-----|---------|-------------|
| `app-hash` | `8da85b0d5bfe62527e5b244c209159c3` | Telegram app hash |
| `app-id` | `2496` | Telegram app ID |
| `app-version` | `6.1.4 K` | App version |
| `auto-channel-create` | `true` | Auto Create Channel |
| `channel-limit` | `500000` | Channel message limit before auto channel creation |
| `device-model` | `Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:109.0) Gecko/20100101 Firefox/116.0` | Device model |
| `enable-logging` | `false` | Enable Telegram client logging (deprecated: use logging.tg.enabled instead) |
| `lang-code` | `en` | Language code |
| `lang-pack` | `webk` | Language pack |
| `ntp` | `false` | Use NTP for time synchronization |
| `pool-size` | `8` | Session pool size |
| `proxy` |  | HTTP/SOCKS5 proxy URL |
| `rate` | `100` | Rate limit in requests per minute |
| `rate-burst` | `5` | Maximum burst size for rate limiting |
| `rate-limit` | `true` | Enable rate limiting for API calls |
| `reconnect-timeout` | `5m` | Client reconnection timeout |
| `session-instance` | `teldrive` | Bot session instance name for multi-instance deployments |
| `system-lang-code` | `en-US` | System language code |
| `system-version` | `Win32` | System version |

## File cache

`[files.cache]`

| Key | Default | Description |
|-----|---------|-------------|
| `disk-enabled` | `true` | Cache files larger than the memory cap on local disk |
| `disk-max-mb` | `20480` | Disk tier budget in MB |
| `disk-path` | `/var/cache/teldrive` | Directory for the disk tier; mount a host path here to keep it off the container layer |
| `disk-ttl-minutes` | `1440` | Minutes a disk entry lives without being read |
| `enabled` | `false` | Cache whole files locally so repeat requests skip Telegram entirely |
| `memory-max-file-mb` | `256` | Largest file the memory tier holds, in MB |
| `memory-max-mb` | `2048` | Memory tier budget in MB |
| `memory-ttl-minutes` | `60` | Minutes a memory entry lives without being read |

## Files

`[files]`

| Key | Default | Description |
|-----|---------|-------------|
| `enable-archive-browsing` | `true` | Master switch for all server-side archive browsing (zip, cbz, unitypackage). When false, all archive browsing endpoints return 403 regardless of per-format flags. |
| `enable-cbz-browsing` | `true` | Browse CBZ (Comic Book Archive) files with ComicInfo.xml metadata support (requires enable-archive-browsing) |
| `enable-unity-pkg-browsing` | `true` | Browse .unitypackage files as virtual folders (requires enable-archive-browsing) |
| `enable-zip-browsing` | `false` | Browse zip file contents as virtual folders (requires enable-archive-browsing) |
| `enable-zip-download` | `true` | Allow downloading multiple files bundled as a zip archive |
| `preview-server-mode` | `false` | Route all PSD previews through the server compositor (opt-in; off keeps the browser fast path for Chrome/Firefox) |
| `zip-max-concurrent` | `4` | Maximum zip downloads streaming concurrently (0 disables the limit) |
| `zip-max-files` | `10000` | Maximum files in a single zip download (0 disables the limit) |
| `zip-max-size` |  | Maximum total uncompressed bytes in a single zip download (0 disables the limit) |

## Short links

`[shortlinks]`

| Key | Default | Description |
|-----|---------|-------------|
| `code-length` | `7` | Length of auto-generated shortlink codes |
| `domain` |  | Public-facing base URL of the standalone shortlink listener (e.g. https://go.example.com), exposed via GET /config so clients can build a direct-link URL. Purely informational - not used for routing, and safe to leave unset if the listener has no public domain assigned yet |
| `enabled` | `false` | Enable the standalone shortlink resolver listener for a branded short-link domain (bare /{code} paths, fronted by your own reverse proxy) |
| `listen-addr` | `:8081` | Address the shortlink resolver listens on when enabled |

## Background jobs

`[cron-jobs]`

| Key | Default | Description |
|-----|---------|-------------|
| `clean-files-interval` | `1h` | Interval for cleaning expired files |
| `clean-uploads-interval` | `12h` | Interval for cleaning incomplete uploads |
| `enable` | `true` | Enable scheduled background jobs |
| `folder-size-interval` | `2h` | Interval for updating folder sizes |
| `locker-instance` | `cron-locker` | Distributed unique cron locker name |

## Metadata cache

`[cache]`

| Key | Default | Description |
|-----|---------|-------------|
| `max-size` | `10485760` | Maximum cache size in bytes (used for memory cache) |

## Redis

`[redis]`

| Key | Default | Description |
|-----|---------|-------------|
| `addr` |  | Redis server address (empty to disable Redis) |
| `conn-max-idle-time` | `5m` | Redis connection maximum idle time |
| `conn-max-lifetime` | `1h` | Redis connection maximum lifetime |
| `max-idle-conns` | `10` | Redis maximum idle connections |
| `min-idle-conns` | `5` | Redis minimum idle connections |
| `password` |  | Redis server password |
| `pool-size` | `10` | Redis connection pool size |

## Events

`[events]`

| Key | Default | Description |
|-----|---------|-------------|
| `db-buffer-size` | `1000` | Size of DB worker queue buffer |
| `db-workers` | `10` | Number of DB worker goroutines for event persistence |
| `deduplication-ttl` | `5s` | Event deduplication time-to-live |
| `poll-interval` | `10s` | Event polling interval for single-instance mode |

## HTTP logging

`[log.http]`

| Key | Default | Description |
|-----|---------|-------------|
| `enabled` | `true` | Enable HTTP request logging |
| `log-queries` | `false` | Log full query strings (use with caution) |
| `log-request-body-size` | `true` | Log request Content-Length |
| `log-response-size` | `true` | Log response bytes written |
| `log-user-agent` | `true` | Log user agent (truncated) |
| `max-query-length` | `100` | Maximum length of query preview |
| `sanitize-queries` | `true` | Remove sensitive params from query preview |
| `skip-paths` | `[/health,/metrics]` | Paths to skip from logging |

## Database logging

`[log.db]`

| Key | Default | Description |
|-----|---------|-------------|
| `ignore-record-not-found` | `true` | Don't log 'record not found' errors |
| `level` | `error` | Database logging level (silent, error, warn, info, debug) |
| `log-sql` | `true` | Include SQL in database logs |
| `slow-threshold` | `1s` | Log queries slower than this threshold |

## Telegram logging

`[log.tg]`

| Key | Default | Description |
|-----|---------|-------------|
| `enabled` | `false` | Enable Telegram client internal logging |
| `level` | `warn` | Telegram client logging level (debug, info, warn, error) |

## Logging

`[log]`

| Key | Default | Description |
|-----|---------|-------------|
| `file` |  | Log file path, if empty logs to stdout only |
| `level` | `info` | Global logging level (debug, info, warn, error) |
| `time-format` | `2006-01-02 15:04:05` | Log time format |
