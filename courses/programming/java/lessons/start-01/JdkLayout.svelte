<script lang="ts">
  const parts = [
    {
      name: 'JDK',
      title: 'Java Development Kit',
      items: ['javac (compiler)', 'jshell (REPL)', 'javap (disassembler)', 'JRE: JVM + standard library'],
      say: 'You install the JDK to write and build Java. It holds the developer tools plus everything needed to run.',
    },
    {
      name: 'JVM + Library',
      title: 'Java Runtime (inside the JDK)',
      items: ['java (launcher)', 'JVM (runs bytecode)', 'Standard library (String, List, Math, ...)'],
      say: 'The JVM runs compiled bytecode on your machine. A server that only runs already-built programs needs only this part.',
    },
    {
      name: 'LTS releases',
      title: 'Java 17, 21, 25',
      items: ['New release every 6 months', 'LTS every 2 years (17, 21, 25)', 'Pick the newest LTS for new work'],
      say: 'Short releases get updates for six months. Long-term support (LTS) releases get security fixes for years.',
    },
    {
      name: 'Vendors',
      title: 'Same OpenJDK source',
      items: ['Eclipse Temurin (Adoptium)', 'Oracle JDK / OpenJDK', 'Amazon Corretto, Azul Zulu'],
      say: 'All major vendors build from OpenJDK and pass the same compatibility tests. Pick any free LTS build such as Temurin.',
    },
  ];
  let at = $state(0);
  const now = $derived(parts[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="JDK topics">
    {#each parts as part, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{part.name}</button>
    {/each}
  </div>
  <p class="title" aria-live="polite">{now.title}</p>
  <ul class="items" aria-live="polite">
    {#each now.items as item}
      <li class="mono">{item}</li>
    {/each}
  </ul>
  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .title { font-size: 1.25rem; font-weight: 700; margin: 0; }
  .items { margin: 0; padding-left: 1.3rem; display: grid; gap: 0.35rem; }
</style>
