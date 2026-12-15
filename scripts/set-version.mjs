#!/usr/bin/env node
// Writes the release version into package.json. The site shows nothing else that carries it.
//   node scripts/set-version.mjs 0.0.1-alpha.1
import { readFileSync, writeFileSync } from 'node:fs';

const [version] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+(-(alpha|beta)\.\d+)?$/.test(version ?? '')) throw new Error(`Invalid version '${version}'.`);
const p = JSON.parse(readFileSync('package.json', 'utf8'));
writeFileSync('package.json', JSON.stringify({ ...p, version }, null, 2) + '\n');
console.log(`version ${version}`);
