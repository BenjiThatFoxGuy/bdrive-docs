import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: "en-US",
  title: "BDrive",
  description: "BDrive is a powerful utility that enables you to organize your Telegram files and much more",
  lastUpdated: true,
  ignoreDeadLinks: true,
  cleanUrls: true,
  sitemap: {
    hostname: 'https://bdrive-docs.pages.dev'
  },
  themeConfig: {
    logo: '/images/logo.png',
    siteTitle: 'BDrive',
    socialLinks: [
      { icon: 'github', link: 'https://github.com/BenjiThatFoxGuy/bdrive' },
    ],
    editLink: {
      pattern: 'https://github.com/BenjiThatFoxGuy/bdrive-docs/edit/main/:path',
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the MIT License.',
    },
    nav: [
      { text: 'Home', link: '/' },
    ],

    sidebar: [
      {
        text: 'Getting Started',
        collapsed: false,
        items: [
          { text: 'Prerequisites', link: '/docs/getting-started/prerequisites.md' },
          { text: 'Installation', link: '/docs/getting-started/installation.md' },
          { text: 'Usage', link: '/docs/getting-started/usage.md' },
          { text: 'Advanced Usage', link: '/docs/getting-started/advanced.md' },
        ]
      },
      {
        text: 'Guides',
        collapsed: false,
        items: [
          { text: 'Deploy with Caddy and Cloudflare', link: '/docs/guides/caddy-cloudflare.md' },
          { text: 'Deploy with Nginx', link: '/docs/guides/nginx-setup.md' },
          { text: 'Database Backup', link: '/docs/guides/db-backup.md' },
          { text: 'Setup with Rclone', link: '/docs/guides/rclone.md' },
          { text: 'Use with Media Servers', link: '/docs/guides/jellyfin.md' },
          { text: 'Android using Termux', link: '/docs/guides/teldrive-on-android.md' },
        ]
      },
      {
        text: 'Features',
        collapsed: false,
        items: [
          { text: 'Uploads', link: '/docs/guides/uploads.md' },
          { text: 'Managing Files', link: '/docs/guides/files.md' },
          { text: 'Sharing', link: '/docs/guides/sharing.md' },
          { text: 'File Previews', link: '/docs/guides/file-previews.md' },
          { text: 'Local File Cache', link: '/docs/guides/file-cache.md' },
          { text: 'Accounts and Server', link: '/docs/guides/administration.md' },
        ]
      },
      {
        text: 'CLI Options',
        collapsed: false,
        items: [
          { text: 'run', link: '/docs/cli/run.md' },
          { text: 'check', link: '/docs/cli/check.md' },
          { text: 'deduplicate', link: '/docs/cli/deduplicate.md' },
        ]
      },
      {
        text: "API Reference",
        link: "/docs/api",
        rel:"noopener noreferrer",
        target:"_blank"
      },
    ],
    
  },
  head: [
    [
      'meta',
      {
        property: 'og:image',
        content: '/images/logo.png',
      },
    ],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'twitter:domain', content: 'bdrive-docs.pages.dev' }],
    [
      'meta',
      {
        property: 'twitter:image',
        content: '/images/logo.png',
      },
    ],
    [
      'meta',
      { property: 'twitter:card', content: 'summary_large_image' },
    ],
    ['link', { rel: 'shortcut icon', href: '/favicon.ico' }],
  ],
  vite:{
    
  }
})
