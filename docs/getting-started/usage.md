# BDrive Usage Guide

This guide will help you set up and configure BDrive. Make sure you've completed all prerequisites before proceeding.

## Configuration

Create a `config.toml` file with the appropriate settings for your environment. Below are examples for different database setups.

### Configuration for Supabase Database

```toml
[db]
data-source = "postgres://<db username>:<db password>@<db host>/<db name>"
prepare-stmt = false

[db.pool]
enable = false

[jwt]
allowed-users = ["your-telegram-username"]
secret = "your-jwt-secret-key"

[tg.uploads]
encryption-key = "your-encryption-key"
```

### Configuration for Local Database

```toml
[db]
data-source = "postgres://<db username>:<db password>@<db host>/<db name>"

[jwt]
allowed-users = ["your-telegram-username"]
secret = "your-jwt-secret-key"

[tg.uploads]
encryption-key = "your-encryption-key"
```

## Important Configuration Values 

- **data-source**: Connection string for your database (from Supabase or local instance)
- **allowed-users**: Your Telegram username(s) to restrict access (without the @ symbol)
- **secret**: Your JWT secret key for secure authentication
- **encryption-key**: Key for encrypting file data (optional but recommended)

> [!NOTE]  
> - For local database connection strings, refer to the [prerequisites guide](/docs/getting-started/prerequisites#creating-a-local-posgtres-instance-using-docker)
> - For advanced configuration options, see the [CLI reference](/docs/cli/run.md)
> - View a complete sample configuration at the [GitHub repository](https://github.com/BenjiThatFoxGuy/bdrive/blob/main/config.sample.toml)

## Generate Secret Keys

Use the tool below to generate secure random keys for JWT authentication and file encryption:

<SecretGenerator />

You can also generate a JWT secret using other methods:
- Using OpenSSL: `openssl rand -hex 32`

## Running with Docker 

Create a `docker-compose.yml` file:

::: code-group

```yml [docker-compose.yml]
services:
  teldrive:
    image: ghcr.io/benjithatfoxguy/bdrive
    restart: always
    container_name: teldrive
    networks:
     - postgres
    volumes:
      - ./config.toml:/config.toml
      - ./storage.db:/storage.db
    ports:
      - 8080:8080
networks:
  postgres:                                 
    external: true
```
:::

Start BDrive:
```sh
# Remove networks block from docker-compose.yml if using Supabase
touch storage.db
docker compose up -d
```

## Running Without Docker 

If you installed BDrive directly:

```sh
./teldrive run
```

You can also place your config at `$HOME/.teldrive/config.toml` to run BDrive from any location.

## Accessing BDrive

1. Open http://localhost:8080 in your browser
2. Log in with your Telegram account
3. Sync your channels from UI Settings
4. Set a default channel in UI Settings

> [!NOTE]  
> - If you're stuck on the login screen, your system clock may be out of sync. Telegram requires accurate time synchronization to prevent dropped packets. See the [MTProto documentation](https://core.telegram.org/mtproto#time-synchronization) for details.
> - You can enable automatic time synchronization by setting `ntp = true` in your config's `[tg]` section or using the `--tg-ntp` CLI flag.

## Recovering uploads and checking existing files

Open **Settings > Server > Upload Recovery**. Stalled uploads and saved files are separate lists. Recent part uploads can take an hour to appear in the stalled list. Download staged bytes before abandoning a session. Abandon permanently discards that session.

A pending upload accepted by an older server can resume at startup if its original placeholder, staged content and expected size agree. Retry uses the original file ID, not a name match. Without a recorded destination, Retry saves a separate `recovered-partial-` file. Check its size against the original.

Under **Check existing files**, an admin can examine their own files:

1. **Quick scan** checks the database for invalid records such as message ID zero. It skips inline metadata files and empty files.
2. **Check Telegram** also checks message availability and part sizes. It can take much longer. Neither scan changes file records. An unavailable Telegram connection does not prove file loss.
3. Select files and confirm **Verify and repair**. The server reads candidate bytes from saved upload records or another copy of the same size and hash. Only a matching content hash can replace the stored message IDs. File IDs, names, folders and shares stay intact. If the record changed after the scan, scan again.

A scan is not a full backup or a byte-by-byte audit. If no verified copy exists or the original hash is missing, re-upload from a trusted original. Repair does not delete Telegram messages.

## Server settings

- `jwt.admin-users`: Telegram usernames that can change instance-wide settings or run file checks. With an empty list the first registered user is the admin.
- `tg.uploads.commit-parallel`: maximum number of parts sent concurrently per file (default `4`).
- `tg.uploads.commit-wait`: time to wait for a completed file (default `80s`). A `503` saying the file is still being committed means the server is working. Retry the same create or update with the same upload ID. After a restart, retry to resume a partially sent file.
