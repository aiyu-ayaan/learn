// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'reflection',
    code: `Method m = Greeter.class.getMethod("greet", String.class);
System.out.println("reflect: " + m.invoke(g, "ada"));`,
    mark: ['getMethod', 'm.invoke'],
    title: 'Inspect and invoke by name at run time',
    result: 'reflect: hi, ada',
    say: 'Reflection looks up the method by name and parameter types, boxes arguments into Object[], and checks access on invoke.',
  },
  {
    name: 'MethodHandle',
    code: `MethodHandles.Lookup lookup = MethodHandles.lookup();
MethodHandle mh = lookup.findVirtual(
    Greeter.class, "greet",
    MethodType.methodType(String.class, String.class)
);
System.out.println("handle: " + (String) mh.invokeExact(g, "ada"));`,
    mark: ['findVirtual', 'invokeExact'],
    title: 'Typed, JIT-friendly invocation',
    result: 'handle: hi, ada',
    say: 'Access is checked once at lookup time. invokeExact matches the exact signature, so the JIT can inline through it.',
  },
  {
    name: 'private access',
    code: `Method priv = Greeter.class.getDeclaredMethod("secret", String.class);
priv.setAccessible(true);
System.out.println("private: " + priv.invoke(g, "ada"));`,
    mark: ['getDeclaredMethod', 'setAccessible(true)'],
    title: 'Declared members in your own or open packages',
    result: 'private: hello, ada',
    say: 'getDeclaredMethod finds non-public methods on the class. Module rules govern when setAccessible(true) is allowed.',
  },
];
