// Después de `expo export --platform web`, convierte la exportación en una app instalable (PWA):
// copia el manifest y los íconos (pwa/) y agrega al index.html los
// datos que iOS no lee del manifest (nombre bajo el ícono y color de fondo).
//
// Uso: node scripts/pwa-postexport.mjs <carpeta exportada>
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.argv[2];
if (!outDir) {
  console.error('Uso: node scripts/pwa-postexport.mjs <carpeta exportada>');
  process.exit(1);
}
const pwaDir = new URL('../pwa/', import.meta.url);

cpSync(pwaDir, outDir, { recursive: true });

const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', pwaDir), 'utf8'));
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const indexPath = join(outDir, 'index.html');
const html = readFileSync(indexPath, 'utf8').replace(
  '</head>',
  `<meta name="apple-mobile-web-app-title" content="${escape(manifest.short_name)}">\n` +
    `<style>html, body { background-color: ${manifest.background_color}; }</style>\n</head>`,
);
writeFileSync(indexPath, html);
console.log(`PWA "${manifest.short_name}" lista en ${outDir}`);
