// Build step: injects Supabase config from environment variables into the
// static HTML at build time, so real values never sit in source control.
// Output goes to /dist, which is what gets deployed.

const fs = require('fs');
const path = require('path');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    '\nMissing SUPABASE_URL and/or SUPABASE_ANON_KEY environment variables.\n' +
    'Set them in your hosting provider\'s dashboard (or a local .env for `npm run dev`)\n' +
    'before running the build. See .env.example.\n'
  );
  process.exit(1);
}

const distDir = path.join(__dirname, 'dist');
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
html = html
  .replaceAll('__SUPABASE_URL__', SUPABASE_URL)
  .replaceAll('__SUPABASE_ANON_KEY__', SUPABASE_ANON_KEY);

fs.writeFileSync(path.join(distDir, 'index.html'), html);
fs.copyFileSync(path.join(__dirname, 'manifest.json'), path.join(distDir, 'manifest.json'));
fs.copyFileSync(path.join(__dirname, 'sw.js'), path.join(distDir, 'sw.js'));
fs.mkdirSync(path.join(distDir, 'icons'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'icons/icon-192.png'), path.join(distDir, 'icons/icon-192.png'));
fs.copyFileSync(path.join(__dirname, 'icons/icon-512.png'), path.join(distDir, 'icons/icon-512.png'));

console.log('Build complete → dist/');
