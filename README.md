# webOS Apps

Homebrew repository for LG webOS Smart TVs.

## Apps

### KPuppy (`com.kpuppy.app`)
A fast, native client for online cinemas on LG TVs.
- **Source:** [github.com/twttr/kpuppy](https://github.com/twttr/kpuppy)

## Installation

1. Install **Homebrew Channel** on your LG webOS TV
2. Add this repository:
   ```
   https://twttr.github.io/webos-apps/
   ```
3. Install apps from the list

## For Maintainers

Apps are updated automatically via GitHub Actions when new releases are tagged in source repositories.

### Manual Update

```bash
node scripts/generate-manifest.js
git add -A && git commit -m "Update manifest" && git push
```

### Structure

```
webos-apps/
├── index.html              # Manifest (auto-generated)
├── apps/
│   └── com.kpuppy.app/
│       ├── *.ipk
│       ├── icon.png
│       ├── largeIcon.png
│       └── index.html
└── scripts/
    └── generate-manifest.js
```

## License

MIT
