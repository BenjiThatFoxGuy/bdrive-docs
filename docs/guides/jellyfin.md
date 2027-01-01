# Using BDrive with Media Servers (Plex/Jellyfin/Emby)

> [!WARNING]
> Use [bclone](https://github.com/BenjiThatFoxGuy/bclone) with BDrive. It is the only client guaranteed to be fully compatible with BDrive's changes.
> OpenList has seemed to work fine so far, but with the deduplication and local file caching changes that is no longer as certain. A fork of OpenList, to bring compatibility up to spec and add some opinionated changes, is planned (TBD).

This guide explains how to integrate BDrive with popular media server applications like Plex, Jellyfin, and Emby to create your own streaming media solution.

**Important:** Complete the BDrive setup before following this guide.

## Install Docker Volume Plugin

First, install the bclone Docker volume plugin to mount your BDrive storage:

```bash
docker plugin install ghcr.io/benjithatfoxguy/docker-volume-rclone:latest --alias rclone --grant-all-permissions args="--allow-other" config=/etc/rclone cache=/var/cache
```

> [!NOTE]
> `latest` is amd64. For arm64 use an `arm64-<version>` tag from the [plugin tags](https://github.com/BenjiThatFoxGuy/bclone/pkgs/container/docker-volume-rclone). Adjust the rclone cache and config directory paths accordingly.

> [!NOTE]
> bclone still calls BDrive `teldrive`, so pick the `teldrive` type. In bclone that
> backend is now specific to BDrive's changes. The name will be fixed later.

See the [bclone guide](/docs/guides/rclone) for setting up the remote. Its name is your choice; use it in `remote=` below.

## Setting Up Jellyfin

Create a Docker Compose file to run Jellyfin with access to your BDrive storage:

::: code-group

```yml [docker-compose.yml]
services:
  jellyfin:
    image: jellyfin/jellyfin
    container_name: jellyfin
    volumes:
      - /path/to/config:/config
      - /path/to/cache:/cache
      - rclone:/media

volumes:
  rclone:
    external: true
```
:::

Plex and Emby can be configured similarly. You can share the BDrive volume with any container using the rclone volume driver.

## Important Container Management

> [!IMPORTANT]
> - Don't use restart policies in compose files that use the rclone volume driver.
> - Instead, use a crontab job for containers that depend on rclone volumes.
> - Add the following script to crontab to run at startup (modify container names as needed):

```bash
#!/bin/bash
set -e

is_container_running() {
  local container_name=$1
  docker inspect -f '{{.State.Running}}' $container_name 2>/dev/null || echo "false"
}

POLL_INTERVAL=2

CONTAINERS=("teldrive")

for container in "${CONTAINERS[@]}"; do
  while [ "$(is_container_running $container)" != "true" ]; do
    echo "Waiting for container $container to be running..."
    sleep $POLL_INTERVAL
  done
  echo "Container $container is running."
done

VOLUME_NAME="rclone"

VOLUME_EXISTS=$(docker volume inspect $VOLUME_NAME > /dev/null 2>&1 && echo "yes" || echo "no")

# Create the volume if it does not exist
if [ "$VOLUME_EXISTS" == "no" ]; then
  echo "Volume $VOLUME_NAME does not exist. Creating volume..."
  docker volume create \
    --driver rclone \
    --opt remote="your_remote_name:" \
    --opt vfs_cache_max_age=7720h \
    --opt vfs_read_chunk_streams=2 \
    --opt vfs_read_chunk_size=64M \
    --opt vfs_cache_max_size=300G \
    $VOLUME_NAME
  echo "Volume $VOLUME_NAME created successfully."
else
  echo "Volume $VOLUME_NAME already exists. Skipping creation."
fi

# Add other services here which depend on rclone volume
cd /path/to/jellyfin/compose && docker compose up -d
```
