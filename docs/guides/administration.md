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

You can use an API key in place of a session token: anywhere a client wants the
`access_token` cookie value ([bclone](https://github.com/BenjiThatFoxGuy/bclone), OpenList and so on), or as a bearer token.
Compatibility with session tokens is best effort, but unlike them a key is stable:
it does not expire or change.

> [!WARNING]
> Because a key is stable, a leaked one keeps working until you revoke it, and it
> has full access to your account. If you think one has leaked, revoke it and
> create a new one.

Create and revoke keys under **Settings > Account > API Keys**. A key is shown
once, and the list shows when and from where each was last used. Logging out of
the session that created a key also revokes it.

```sh
curl -H "Authorization: Bearer $BDRIVE_KEY" "https://drive.example.com/api/files?path=/"
```

> [!WARNING]
> Use [bclone](https://github.com/BenjiThatFoxGuy/bclone) with BDrive. It is the only client guaranteed to be fully compatible with BDrive's changes.
> OpenList has seemed to work fine so far, but with the deduplication and local file caching changes that is no longer as certain. A fork of OpenList, to bring compatibility up to spec and add some opinionated changes, is planned (TBD).

## Activity

The activity panel in the header shows your running operations: upload progress
per part, Telegram flood waits, stalls, queued streams and open connections.
Recent results are kept in memory for up to an hour (40 entries) and are lost on
restart. Cache preloads can be cancelled from here.
