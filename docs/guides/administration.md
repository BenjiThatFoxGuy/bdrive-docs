# Accounts and Server

## Admin users

Admins can change instance-wide settings and run file checks.

```toml
[jwt]
admin-users = ["your-telegram-username"]
```

With an empty list, the first user who signed up is the admin.

## Account routing

**Settings > Server > Telegram account routing** chooses which Telegram account
does the work, separately for reads and writes. It applies to the whole instance.

| Mode | Behaviour |
|------|-----------|
| Bots first (default) | Uses bots. An account without bots uses its own session |
| Prefer user account, fall back to bots | Reads fall back only before response data is sent, writes only if authentication fails before the upload starts |
| User account only | Never uses bots |

## Bot token cleanup

**Settings > Account > Cleanup Bot Tokens** checks every bot token. Dead tokens
are removed. Tokens that are only rate limited or unreachable are kept and listed.

## API keys

Create keys under **Settings > Account > API Keys**. The key is shown once. The
list shows when and from where each was last used.

A key has full access to your account and does not expire. It stops working when
you revoke it, or when the session that created it ends.

Send it as a bearer token:

```sh
curl -H "Authorization: Bearer $BDRIVE_KEY" "https://drive.example.com/api/files?path=/"
```

For rclone, use it as `access_token`.

## Activity

The activity panel in the header shows your running operations: upload progress
per part, Telegram flood waits, stalls, queued streams and open connections.
Recent results are kept in memory for up to an hour (40 entries) and are lost on
restart. Cache preloads can be cancelled from here.
