import { mkdir, copyFile, lstat } from 'node:fs/promises';
import { dirname } from 'node:path';
import { deckFiles } from './deck-files.mjs';
await mkdir('dist', { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'calculator.js', 'favicon.svg']) {
  await copyFile(file, `dist/${file}`);
}
for (const file of deckFiles) {
  if (!(await lstat(file)).isFile()) throw new Error('Invalid deck asset: ' + file);
  await mkdir(dirname('dist/' + file), { recursive: true });
  await copyFile(file, 'dist/' + file);
}
console.log('Built calculator and interactive deck in dist/');
