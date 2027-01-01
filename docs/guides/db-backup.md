# Automated Database Backups with bclone-backup

This guide sets up scheduled backups of your BDrive database with
[bclone-backup](https://github.com/BenjiThatFoxGuy/bclone-backup), which is
maintained alongside BDrive and ships [bclone](https://github.com/BenjiThatFoxGuy/bclone). Backups can go to any storage
provider bclone supports.

## Prerequisites

- A configured database from the [prerequisites guide](/docs/getting-started/prerequisites.md)
- A cloud storage account with any provider bclone supports
- A remote for it in your bclone config. To create one with the image itself:
  ```sh
  docker run --rm -it -v /path/to/bclone/configdir:/config/rclone \
    ghcr.io/benjithatfoxguy/bclone-backup:17 rclone config
  ```
  Inside the image the binary is named `rclone`.

## Setting Up Automated Backups

Create a Docker Compose file for the backup service:

::: code-group

```yml [docker-compose.yml]
services:
  bclone-backup:
    image: ghcr.io/benjithatfoxguy/bclone-backup:17 # for postgres 16 use tag 16
    container_name: bclone-backup
    environment:
      - RCLONE_REMOTE_NAME=remote
      - BACKUP_KEEP_DAYS=10
      - CRON=0 0 * * * # backup frequency (every 24 hours in this example)
      - ZIP_ENABLE=true # enable backup compression
      - PG_CONNECTION_STRING=postgres://user:pass@postgres/postgres # database string
      - ZIP_PASSWORD=zippass # password to protect backup archives
    restart: always
    networks:
     - postgres
    volumes:
      - /path/to/bclone/configdir/:/config/rclone # mount your bclone config directory

networks:
  postgres:                                 
    external: true
```
:::

> [!NOTE]
> If you're using Supabase, remove the networks block from the compose file and update the database connection details accordingly.

Start the backup service:

```sh
docker compose up -d
```

## Configuration Options

Customize your backup solution further with these environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `PG_CONNECTION_STRING` | PostgreSQL connection string | *required* |
| `RCLONE_REMOTE_NAME` | Name of your remote | `RcloneBackup` |
| `RCLONE_REMOTE_DIR` | Folder on the remote | `/RcloneBackup/` |
| `CRON` | Backup schedule | `5 * * * *` (hourly) |
| `BACKUP_KEEP_DAYS` | Days of backups to keep, `0` keeps all | `0` |
| `ZIP_ENABLE` | Pack the backup into an archive | `TRUE` |
| `ZIP_PASSWORD` | Archive password | `123456` |
| `ZIP_TYPE` | `zip` or `7z` | `zip` |

> [!WARNING]
> Archives are encrypted with `123456` unless you set `ZIP_PASSWORD`. Set your own.

The [bclone-backup README](https://github.com/BenjiThatFoxGuy/bclone-backup#readme)
covers folder backups, multiple destinations and notifications.

## Verifying Backups

Your backups will be uploaded to your configured remote according to the schedule. You can verify the backups by:

1. Checking the backup service logs: `docker logs bclone-backup`
2. Listing your backups in the remote storage: `docker exec bclone-backup rclone ls remote:/RcloneBackup/`

## Restoring from Backup

If you need to restore from a backup, you have two options depending on the backup format:


1. Download the latest backup file from your remote storage
2. If compressed, extract the backup file
3. Restore using pg_restore:
   ```bash
   pg_restore --dbname="your_postgres_url" --create --no-owner --disable-triggers backup_file.dump
   ```
4. Optional: Add more pg_restore flags as needed:
   ```bash
   # Common additional options:
   # --jobs=N: Use N parallel jobs for restoration (speeds up process)
   # --schema=SCHEMA: Restore only objects in this schema
   # --data-only: Restore only data, not schema
   # --schema-only: Restore only schema, not data
   ```

### Docker Container Method

If you're running PostgreSQL in a Docker container:

```bash
# Copy the backup file into the container
docker cp backup_file.dump postgres_container:/tmp/

docker exec -it postgres_container pg_restore --dbname="your_postgres_url" --create --no-owner --disable-triggers /tmp/backup_file.dump
```
