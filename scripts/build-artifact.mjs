// Bundles the same React app into a static, single-page preview (no server, no network calls).
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const out = 'dist/preview'; mkdirSync(out, { recursive: true });
await build({ entryPoints: ['src/ui/entry.tsx'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: `${out}/app.js`, define: { 'process.env.NODE_ENV': '"production"' }, jsx: 'automatic', logLevel: 'info' });
writeFileSync(`${out}/styles.css`, readFileSync('src/ui/styles.css'));
writeFileSync(`${out}/index.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CRATE</title>
<meta name="claude:search" content="CRATE is a personal music discovery app built on a hand-curated knowledge graph of soul, disco, house, hip-hop, rock and global records. You build listening flows with a reason for every transition, trace lineages between artists, browse an album shop, read music history lessons and copy Discord Jockie Music commands. It looks like a record shop counter: grey paper, condensed flyer type, generated sleeves. Also a playlist sequencer, crate digger and liner notes reader.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800;900&family=Hanken+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&display=swap">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<div id="root"><main style="padding:40px;font-family:system-ui">Opening the crate…</main></div>
<script src="app.js"></script>
</body>
</html>
`);
console.log('preview written to', out);
