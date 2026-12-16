// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'downcall strlen',
    code: `Linker linker = Linker.nativeLinker();
SymbolLookup stdlib = linker.defaultLookup();
MethodHandle strlen = linker.downcallHandle(
    stdlib.find("strlen").orElseThrow(),
    FunctionDescriptor.of(ValueLayout.JAVA_LONG, ValueLayout.ADDRESS)
);
try (Arena arena = Arena.ofConfined()) {
    MemorySegment str = arena.allocateUtf8String("hello");
    long len = (long) strlen.invokeExact(str);
    System.out.println("strlen(\\"hello\\") = " + len);
}`,
    mark: ['Linker.nativeLinker()', 'Arena.ofConfined()'],
    title: 'Call C strlen directly from Java (Java 21 preview)',
    result: 'strlen("hello") = 5',
    say: 'Linker binds the native C symbol to a MethodHandle. Arena allocates off-heap memory and frees it when the try block exits.',
  },
  {
    name: 'after close',
    code: `MemorySegment seg;
try (Arena arena = Arena.ofConfined()) {
    seg = arena.allocate(ValueLayout.JAVA_INT, 42);
    System.out.println("inside: " + seg.get(ValueLayout.JAVA_INT, 0));
}
System.out.println("outside: " + seg.get(ValueLayout.JAVA_INT, 0));`,
    mark: ['Already closed'],
    title: 'Arena prevents use-after-free',
    result: `inside: 42
Exception in thread "main" java.lang.IllegalStateException: Already closed`,
    say: 'Unlike raw C pointers or sun.misc.Unsafe, MemorySegment checks whether its Arena is still open.',
  },
];
