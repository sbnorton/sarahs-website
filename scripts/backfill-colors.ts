/**
 * One-off: measures the dominant colors of photos that were uploaded before color detection existed,
 * and writes SQL that stores them. It only reads from the site; applying the SQL is a separate step:
 *
 *   node scripts/backfill-colors.ts backfill-colors.sql
 *   cd api && npx wrangler d1 execute photography-metadata --remote --file ../backfill-colors.sql
 *
 * Uses the same palette code as the admin uploader (src/lib/color.ts), so old and new photos match.
 */
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { extractPalette } from '../src/lib/color.ts';
import { hexToHsl } from '../api/src/photoAnalysis.ts';

const SITE = 'https://www.sarah-norton.com';
const IMAGES = 'https://www.images.sarah-norton.com';
const SAMPLE_SIZE = 64; // Same sample size as the admin uploader.

const output = process.argv[2];
const onlyMissing = !process.argv.includes('--all');
if (!output) {
  console.error('Usage: node scripts/backfill-colors.ts <output.sql> [--all]');
  process.exit(1);
}

interface Photo {
  id: string;
  key: string;
  title: string;
  dominant_color: string | null;
}

const sql = (value: string) => `'${value.replace(/'/g, "''")}'`;

const photos = (await (await fetch(`${SITE}/api/photos`)).json()) as Photo[];
const todo = photos.filter((photo) => !onlyMissing || !photo.dominant_color);
console.log(`${photos.length} photos, ${todo.length} to analyze`);

const statements: string[] = [];
for (const photo of todo) {
  // A width already used by the site, so this doesn't create new image transformations.
  const response = await fetch(`${IMAGES}/cdn-cgi/image/width=400,quality=80,format=auto/${photo.key}`, {
    headers: { Accept: 'image/jpeg' },
  });
  if (!response.ok) {
    console.warn(`  skipped ${photo.title}: image returned ${response.status}`);
    continue;
  }
  const { data } = await sharp(Buffer.from(await response.arrayBuffer()))
    .resize(SAMPLE_SIZE, SAMPLE_SIZE, { fit: 'inside' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const palette = extractPalette(data);
  if (palette.length === 0) continue;
  const dominant = palette[0].color;
  const { hue, saturation, lightness } = hexToHsl(dominant);
  statements.push(
    `UPDATE photos SET dominant_color = ${sql(dominant)}, hue = ${hue}, saturation = ${saturation}, lightness = ${lightness}, ` +
      `palette = ${sql(JSON.stringify(palette))}, updated_at = datetime('now') WHERE id = ${sql(photo.id)};`,
  );
  console.log(`  ${photo.title.padEnd(28)} ${palette.map((entry) => `${entry.color} ${Math.round(entry.share * 100)}%`).join('  ')}`);
}

writeFileSync(output, `${statements.join('\n')}\n`);
console.log(`Wrote ${statements.length} updates to ${output}`);
