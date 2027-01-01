# Sharing

## Share links

Choose **Share** on a file or folder. A share can have:

- a password
- an expiry date
- a custom short code (letters, digits, `.`, `-`, `_`, starting and ending with a letter or digit)
- zip download of a shared folder
- a visitor behaviour

A short code resolves at `https://<your instance>/share/<code>`.

| Visitor behaviour | Result |
|-------------------|--------|
| Let the visitor's client decide | Browsers get the viewer. Other clients (curl, wget, players) get the file, or a zip for a folder with zip download on |
| Always show the viewer | Everyone gets the viewer |
| Always send the raw file / Always download as zip | Everyone gets the bytes |

A folder share without zip download is viewer only. A password-protected share
always opens the viewer, because a direct link cannot ask for the password.

## Short-link domain

BDrive can also serve bare `/<code>` paths on a second listener, for use behind a
short domain of your own.

```toml
[server]
base-url = "https://drive.example.com"   # required when shortlinks are enabled

[shortlinks]
enabled = true
listen-addr = ":8081"
domain = "https://go.example.com"        # shown in the share dialog as the direct link
code-length = 7
```

Direct and zip responses from this listener send long-lived cache headers.
