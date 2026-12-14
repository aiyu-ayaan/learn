import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'str', title: 'Text', code: 'let s: &str = "né";', result: '6e c3 a9', say: 'Always valid UTF-8. The length is stored next to the pointer. The owned form is String.' },
  { name: '[u8]', title: 'Any bytes', code: 'let b: &[u8] = b"hi \\xff";', mark: ['b"hi \\xff"'], result: '68 69 20 ff', say: 'No promise at all. The byte ff can never appear in UTF-8, so this is not text. The owned form is Vec<u8>.' },
  { name: 'CStr', title: 'Text for C', code: 'let c: &CStr = c"hi";', mark: ['c"hi"'], result: '68 69 00', say: 'C finds the end of a text by a zero byte. So a zero in the middle is not allowed. The owned form is CString.' },
  { name: 'OsStr', title: 'Names from the system', code: 'let o: &OsStr = OsStr::new("hi");', mark: ['OsStr::new("hi")'], result: '68 69', say: 'On Linux, a file name may hold almost any bytes, so it may not be UTF-8. On Windows it is made of 16-bit units. The owned form is OsString.' },
  { name: 'Path', title: 'A path', code: 'let p: &Path = Path::new("a/b.txt");', mark: ['Path::new("a/b.txt")'], result: '61 2f 62 2e 74 78 74', say: 'An OsStr with methods for paths, such as join and extension. The owned form is PathBuf.' },
];
