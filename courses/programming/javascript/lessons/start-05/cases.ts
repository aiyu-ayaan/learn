// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'package.json',
    code: '{\n  "name": "tip-app",\n  "type": "module",\n  "scripts": {\n    "start": "node app.js"\n  },\n  "dependencies": {\n    "chalk": "^5.4.1"\n  }\n}',
    mark: ['"type": "module"', '"scripts"', '"dependencies"'],
    result: 'Describes the project, module mode, scripts, and package ranges.',
    say: 'package.json is the manifest: it lists what your project needs and the commands it runs.',
  },
  {
    name: 'Install packages',
    code: '$ npm install\n# or install one new package:\n$ npm install chalk',
    mark: ['npm install'],
    result: 'Downloads packages into node_modules/ and updates package-lock.json.',
    say: 'Running npm install without arguments installs every dependency listed in package.json.',
  },
  {
    name: 'Run a script',
    code: '$ npm run start',
    mark: ['npm run start'],
    result: '> tip-app@1.0.0 start\n> node app.js',
    say: 'npm run looks up the name in "scripts" and runs that command in your project.',
  },
  {
    name: 'Lockfile',
    code: 'package-lock.json\n# records exact versions, e.g. 5.4.1',
    mark: ['package-lock.json'],
    result: 'Commit package.json and the lockfile. Ignore node_modules/.',
    say: 'package.json can allow a range like ^5.4.1; the lockfile pins the exact version so everyone gets the same install.',
  },
];
