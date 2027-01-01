# Managing Files

Actions below are in a file or folder's right-click (long-press) menu unless noted.

## Starred files

**Star/Unstar** marks files. **Starred** in the side navigation lists them, and
search can filter on it.

## Folder thumbnails

A folder's thumbnail is an image directly inside it, chosen in this order:

1. The image you picked with **Set as Folder Thumbnail**. **Clear Folder Thumbnail** undoes it.
2. The image named by a `desktop.ini` or `.directory` file in the folder.
3. An image with a conventional name: `folder`, `.folder`, `cover`, `poster`, `front`, `default`, `thumb`, `thumbnail`, `albumart`, `albumartsmall`, `movie`, `show` or `jacket`.

A chosen image is also written into the folder's `desktop.ini` and `.directory`,
so clients that only see the file system get it too. Thumbnails need a
[resizer](/docs/getting-started/advanced#using-a-thumbnail-resizer).

## Encrypt or decrypt existing files

**Encrypt / Decrypt** rewrites the selected files in place. It needs
`tg.uploads.encryption-key`, and re-uploads each file's parts.

## Download as Zip

Select several files, or a folder, and choose **Download as Zip**. See
[limits](/docs/getting-started/advanced#zip-downloads).

## Navigation

- **Show in Folder** in search and recent results opens the file's folder with it selected. Turn off **Use path navigation for 'Show in folder'** in settings to get the generic browse view.
- **Open in new tab** opens a file or folder in another browser tab.
