<script lang="ts">
  const stages = [
    {
      name: '1. Source (Main.java)',
      command: 'Main.java (127 bytes)',
      preview: 'public class Main {\n    public static void main(String[] args) {\n        int a = 2 + 3;\n        System.out.println(a);\n    }\n}',
      say: 'Human-readable Java text you edit. The JVM does not read .java files directly.',
    },
    {
      name: '2. Compile (javac)',
      command: '$ javac Main.java',
      preview: 'Main.java  -->  javac  -->  Main.class (384 bytes)',
      say: 'javac checks types and syntax, then writes Main.class containing JVM bytecode.',
    },
    {
      name: '3. Bytecode (Main.class)',
      command: '$ javap -c Main',
      preview: '  public static void main(java.lang.String[]);\n    Code:\n       0: iconst_5\n       1: istore_1\n       2: getstatic     #7\n       5: iload_1\n       6: invokevirtual #13\n       9: return',
      say: 'Bytecode is platform-independent instructions for the JVM. Notice 2 + 3 became iconst_5.',
    },
    {
      name: '4. Run (JVM)',
      command: '$ java Main',
      preview: '5',
      say: 'The java launcher starts the JVM, loads Main.class by class name (no .class suffix), and runs main.',
    },
  ];
  let at = $state(0);
  const now = $derived(stages[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Compilation stages">
    {#each stages as stage, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{stage.name}</button>
    {/each}
  </div>
  <p class="mono cmd" aria-live="polite">{now.command}</p>
  <pre aria-live="polite">{now.preview}</pre>
  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .cmd { color: var(--soft); margin: 0; }
  pre { min-height: 12.5em; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
