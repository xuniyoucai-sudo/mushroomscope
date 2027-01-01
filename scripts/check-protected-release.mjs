import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const { baseline, files } = JSON.parse(readFileSync(new URL('protected-release-files.json', import.meta.url)));
const changed = Object.entries(files).filter(([path, expected]) => {
  try {
    return createHash('sha256').update(readFileSync(new URL(path, root))).digest('hex') !== expected;
  } catch (error) {
    if (error.code === 'ENOENT') return true;
    throw error;
  }
});
if (changed.length) {
  console.error(`Protected release scope differs from approved baseline ${baseline}:\n${changed.map(([path]) => path).join('\n')}`);
  process.exit(1);
}
console.log(`Protected release scope passed for ${Object.keys(files).length} files`);
