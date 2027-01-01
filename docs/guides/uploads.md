# Uploads

## How an upload reaches Telegram

Uploaded parts are staged on the server's disk, hashed and checked for duplicates,
then sent to Telegram by the server. The send carries on if the client goes away,
and a retry with the same upload ID joins it instead of starting over.

Staged parts live in `<files.cache.disk-path>/upload-staging`. This is used even
when the [file cache](/docs/guides/file-cache) is off.

> [!WARNING]
> Staging holds data that is not on Telegram yet. Put it on persistent storage, or
> recreating the container loses it:
> ```yml
> volumes:
>   - /srv/bdrive-cache:/var/cache/teldrive
> ```

| Config key | Default | Description |
|------------|---------|-------------|
| `tg.uploads.commit-parallel` | `4` | Parts of one file sent to Telegram at once |
| `tg.uploads.commit-wait` | `80s` | How long a create waits for the send to finish |
| `tg.uploads.retention` | `7d` | How long incomplete uploads are kept before cleanup |
| `files.cache.disk-max-mb` | `20480` | Staging disk budget. A soft limit: uploads are not rejected for exceeding it |

A `503` saying the file is still being committed means the server is working.
Retry the same create or update with the same upload ID. After a restart, a retry
resumes a partially sent file.

## Duplicates

An upload whose BLAKE3 hash matches one of your files is linked to the existing
copy instead of being stored again. It gets its own storage once either copy
changes. Deduplication is per user and skips encrypted files.

**Settings > Deduplication** runs it over existing files, and a file's info panel
lists its duplicates. The same job is available as
[`teldrive deduplicate`](/docs/cli/deduplicate).

## Name conflicts

When the web UI uploads a name that already exists in the folder, it asks whether
to **Skip**, **Cancel**, **Overwrite** or **Rename**.

## OS metadata files

Files such as `.DS_Store`, `._*`, `desktop.ini`, `.directory`, `Thumbs.db` and
`Zone.Identifier` streams, up to 1 MiB, are stored in the database instead of
Telegram. They still appear in listings, so [bclone](https://github.com/BenjiThatFoxGuy/bclone) mounts behave normally.

## Upload by bot

Send a file to a bot in a Telegram DM and it is saved to your drive without being
uploaded again.

Setup (admin):

1. Add the bot under **Settings > Account**.
2. Pick it under **Settings > Server > Upload by bot**. One bot serves the whole instance.

Use:

- Send or forward files to the bot. Albums and bulk forwards are asked about once.
- Pick a folder from the inline keyboard.
- Send `/start` to set or change a default folder. Files then save without questions.
- If a name is taken, the bot offers keep both, replace, back or cancel.
- Send photos as files, otherwise Telegram recompresses them and the bot does not take them.

Files go into the drive of whoever sent them. Only Telegram accounts that have
signed in to this instance are served, and only in private chats.

## Recovering uploads and checking existing files

Open **Settings > Server > Upload Recovery**. Stalled uploads and saved files are
separate lists. Recent part uploads can take an hour to appear in the stalled list.
Download staged bytes before abandoning a session: abandoning permanently discards it.

A pending upload accepted by an older server can resume at startup if its original
placeholder, staged content and expected size agree. Retry uses the original file
ID, not a name match. Without a recorded destination, Retry saves a separate
`recovered-partial-` file. Check its size against the original.

Under **Check existing files**, an [admin](/docs/guides/administration#admin-users)
can examine their own files:

1. **Quick scan** checks the database for invalid records such as message ID zero. It skips inline metadata files and empty files.
2. **Check Telegram** also checks message availability and part sizes. It can take much longer. Neither scan changes file records. An unavailable Telegram connection does not prove file loss.
3. Select files and confirm **Verify and repair**. The server reads candidate bytes from saved upload records or another copy of the same size and hash. Only a matching content hash can replace the stored message IDs. File IDs, names, folders and shares stay intact. If the record changed after the scan, scan again.

A scan is not a full backup or a byte-by-byte audit. If no verified copy exists or
the original hash is missing, re-upload from a trusted original. Repair does not
delete Telegram messages.
