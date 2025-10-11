#!/usr/bin/env node

/**
 * Universal Homebrew Manifest Generator
 *
 * Scans all apps in apps/ folder and generates index.html (manifest)
 */

const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

// Configuration
const CONFIG = {
  repoUrl: process.env.REPO_URL || 'https://twttr.github.io/kinopub-homebrew',
  appsDir: path.join(__dirname, '../apps'),
  manifestPath: path.join(__dirname, '../index.html')
};

console.log('🔧 Universal webOS Homebrew Manifest Generator\n');
console.log('📦 Repository:', CONFIG.repoUrl);
console.log('📁 Apps directory:', CONFIG.appsDir);
console.log('');

// Scan apps directory
const appDirs = fs.readdirSync(CONFIG.appsDir).filter(dir => {
  const fullPath = path.join(CONFIG.appsDir, dir);
  return fs.statSync(fullPath).isDirectory() && !dir.startsWith('.');
});

console.log(`Found ${appDirs.length} app(s):`);
appDirs.forEach(dir => console.log(`  - ${dir}`));
console.log('');

// Process each app
const packages = [];

for (const appId of appDirs) {
  console.log(`Processing: ${appId}`);
  const appDir = path.join(CONFIG.appsDir, appId);

  // Find IPK file
  const files = fs.readdirSync(appDir);
  const ipkFile = files.find(f => f.endsWith('.ipk'));

  if (!ipkFile) {
    console.log(`  ⚠️  No IPK found, skipping\n`);
    continue;
  }

  const ipkPath = path.join(appDir, ipkFile);
  console.log(`  📦 IPK: ${ipkFile}`);

  // Calculate SHA256 hash
  const fileBuffer = fs.readFileSync(ipkPath);
  const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
  console.log(`  🔐 Hash: ${hash.substring(0, 16)}...`);

  // Get file size
  const stats = fs.statSync(ipkPath);
  const fileSize = stats.size;
  console.log(`  📏 Size: ${(fileSize / 1024).toFixed(2)} KB`);

  // Extract version from IPK filename (e.g., "com.kptw.app_0.1.0_all.ipk")
  const versionMatch = ipkFile.match(/_([0-9.]+)_/);
  const version = versionMatch ? versionMatch[1] : '1.0.0';
  console.log(`  📌 Version: ${version}`);

  // Determine title and description based on app ID
  let title, shortDescription, appDescription;

  if (appId === 'com.kptw.app') {
    title = 'KinoPub TW';
    shortDescription = 'Custom self-hosted KinoPub with configurable API endpoints';
    appDescription = 'Self-hosted KinoPub streaming app for webOS TVs';
  } else if (appId === 'com.kpapp.wrapper') {
    title = 'KinoPub App';
    shortDescription = 'KinoPub App iframe wrapper optimized for webOS TVs';
    appDescription = 'Iframe wrapper for kpapp.link with TV remote support';
  } else if (appId === 'com.kinopub.native') {
    title = 'KinoPub Native';
    shortDescription = 'Modern Netflix-like KinoPub app built with Enact + Sandstone';
    appDescription = 'Native KinoPub streaming app optimized for webOS TVs with modern UI';
  } else {
    title = appId;
    shortDescription = `App: ${appId}`;
    appDescription = `webOS application: ${appId}`;
  }

  console.log(`  📝 Title: ${title}`);

  // Build package entry
  const pkg = {
    id: appId,
    title: title,
    iconUri: `${CONFIG.repoUrl}/apps/${appId}/icon.png`,
    manifest: {
      id: appId,
      version: version,
      type: 'web',
      title: title,
      appDescription: appDescription,
      iconUri: `${CONFIG.repoUrl}/apps/${appId}/largeIcon.png`,
      sourceUrl: `https://github.com/twttr/${appId.replace('com.', '').replace('.app', '').replace('.wrapper', '')}-webos`,
      rootRequired: false,
      ipkUrl: `${CONFIG.repoUrl}/apps/${appId}/${ipkFile}`,
      ipkHash: {
        sha256: hash
      },
      ipkSize: fileSize
    },
    pool: 'main',
    shortDescription: shortDescription,
    fullDescriptionUrl: `${CONFIG.repoUrl}/apps/${appId}/index.html`
  };

  packages.push(pkg);
  console.log(`  ✅ Added to manifest\n`);
}

// Generate manifest
const manifest = {
  paging: {
    page: 1,
    count: packages.length,
    maxPage: 1,
    itemsTotal: packages.length
  },
  packages: packages
};

// Write manifest
console.log('💾 Writing manifest...');
fs.writeFileSync(CONFIG.manifestPath, JSON.stringify(manifest, null, 2));
console.log(`   Saved: ${CONFIG.manifestPath}\n`);

console.log('✅ Manifest generated successfully!\n');
console.log('📋 Summary:');
console.log(`   Total apps: ${packages.length}`);
packages.forEach(pkg => {
  console.log(`   - ${pkg.title} (${pkg.id}) v${pkg.manifest.version}`);
});
console.log('');
console.log('💡 Next steps:');
console.log('   1. Review manifest: cat index.html');
console.log('   2. Commit and push to GitHub');
console.log('   3. Enable GitHub Pages');
console.log(`   4. Add to Homebrew: ${CONFIG.repoUrl}/\n`);
