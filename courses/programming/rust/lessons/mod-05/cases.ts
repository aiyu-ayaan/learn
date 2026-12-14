import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'One file', code: 'src/\n  main.rs', title: 'mod garden { … }', result: '// main.rs\nmod garden {\n    pub fn water() {}\n    pub mod beds {\n        pub fn dig() {}\n    }\n}', say: 'The modules stand in braces. This is fine as long as they are short.' },
  { name: 'Newer layout', code: 'src/\n  main.rs\n  garden.rs\n  garden/\n    beds.rs', mark: ['garden.rs', 'beds.rs'], title: 'mod garden;', result: '// main.rs\nmod garden;\n\n// garden.rs\npub mod beds;\npub fn water() {}', say: 'The file has the name of the module. Modules inside it go into a folder with the same name.' },
  { name: 'With mod.rs', code: 'src/\n  main.rs\n  garden/\n    mod.rs\n    beds.rs', mark: ['mod.rs', 'beds.rs'], title: 'mod garden;', result: '// main.rs\nmod garden;\n\n// garden/mod.rs\npub mod beds;\npub fn water() {}', say: 'The older form. It means exactly the same. Many projects still use it.' },
];
