import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "len and encode", code: "s = 'né'\nprint(len(s))\nprint(len(s.encode('utf-8')))\nprint(s.encode('utf-8'))", result: "2\n3\nb'n\\xc3\\xa9'", say: "Two code points, three bytes. The letter é needs two bytes in UTF-8." },
  { name: "ord and chr", code: "print(ord('é'), hex(ord('é')))\nprint(chr(233))\nprint('\\u00e9' == 'é')", result: "233 0xe9\né\nTrue", say: "ord gives the number of a code point. chr goes back." },
  { name: "Emoji", code: "s = '👍'\nprint(len(s), len(s.encode()))\nt = '👍🏽'\nprint(len(t), len(t.encode()))", result: "1 4\n2 8", say: "A thumb is one code point and four bytes. With a skin tone it is two code points, and a reader sees one." },
  { name: "decode", code: "data = b'n\\xc3\\xa9'\nprint(data.decode('utf-8'))\nprint(len(data))", result: "né\n3", say: "decode turns bytes into a text. You must say which encoding the bytes use." },
  { name: "Wrong decoding", code: "data = 'né'.encode('utf-8')\nprint(data.decode('latin-1'))", result: "nÃ©", say: "The bytes are the same, and the text is wrong. latin-1 reads each byte as one letter, and never fails." },
  { name: "Cannot decode", code: "b'n\\xc3\\xa9'.decode('ascii')", result: "UnicodeDecodeError: 'ascii' codec can't decode byte 0xc3 in position 1: ordinal not in range(128)", say: "ASCII only knows bytes up to 127. The byte 0xc3 is beyond it." },
];
