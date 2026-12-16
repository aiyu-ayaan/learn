// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'default heap',
    code: `java -XX:+PrintFlagsFinal -version | grep -E "UseCompressedOops|ObjectAlignment"`,
    mark: ['UseCompressedOops                        = true'],
    title: 'Under 32 GB, object references are 4 bytes',
    result: `      int ObjectAlignmentInBytes                   = 8                              {product lp64_product} {default}
     bool UseCompressedClassPointers               = true                           {product lp64_product} {default}
     bool UseCompressedOops                        = true                           {product lp64_product} {ergonomic}`,
    say: 'With 8-byte alignment, 32-bit compressed oops can address 4 billion 8-byte slots, which covers up to 32 GB of heap.',
  },
  {
    name: '32 GB heap',
    code: `java -Xmx32g -XX:+PrintFlagsFinal -version | grep -E "UseCompressedOops|ObjectAlignment"`,
    mark: ['UseCompressedOops                        = false'],
    title: 'At -Xmx32g, compressed oops turn off',
    result: `      int ObjectAlignmentInBytes                   = 8                              {product lp64_product} {default}
     bool UseCompressedClassPointers               = true                           {product lp64_product} {default}
     bool UseCompressedOops                        = false                          {product lp64_product} {default}`,
    say: 'At 32 GB, 32-bit shifted offsets run out of range, so every object reference doubles from 4 bytes to 8 bytes.',
  },
  {
    name: 'field layout',
    code: `class Small {
    byte a;
    int b;
    byte c;
}
// Header: 12 bytes (8 mark + 4 klass)
// Fields reordered: int b (4), byte a (1), byte c (1)
// Total: 18 bytes -> padded to 24 bytes`,
    mark: ['12 bytes', 'padded to 24 bytes'],
    title: 'HotSpot reorders fields and pads to 8 bytes',
    result: `12-byte header + 4 (int) + 1 (byte) + 1 (byte) = 18 bytes
18 bytes rounded up to multiple of 8 = 24 bytes`,
    say: 'HotSpot packs fields by size rather than declaration order so two bytes do not waste two 4-byte gaps.',
  },
];
