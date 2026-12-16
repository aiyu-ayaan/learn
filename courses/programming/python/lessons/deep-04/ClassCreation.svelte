<script lang="ts">
  const views = [
    {
      label: '1. class Dog:',
      say: 'Python runs the class body in a fresh namespace dict, then calls type("Dog", (), namespace) to build the class object.',
      creator: 'type("Dog", (), ns)',
      hook: 'No extra hook',
      result: 'Dog (type(Dog) is type)',
    },
    {
      label: '2. type("Cat", ...)',
      say: 'Calling type(name, bases, dict) with three arguments creates a class object directly at runtime.',
      creator: 'type("Cat", (), {"sound": "meow"})',
      hook: 'Direct call to type',
      result: 'Cat (same kind of class object)',
    },
    {
      label: '3. __init_subclass__',
      say: 'When class CsvPlugin(Plugin): finishes building, Python calls Plugin.__init_subclass__(CsvPlugin) automatically.',
      creator: 'type("CsvPlugin", (Plugin,), ns)',
      hook: 'Plugin.__init_subclass__(CsvPlugin)',
      result: 'CsvPlugin registered in Plugin.registry',
    },
    {
      label: '4. class Meta(type):',
      say: 'With metaclass=Meta, Python calls Meta(...) instead of type(...) so you can control __new__ and __init__ of the class itself.',
      creator: 'Meta("Model", (), ns)',
      hook: 'Meta.__new__ -> type.__new__',
      result: 'Model (type(Model) is Meta)',
    },
  ];

  let step = $state(0);
  const current = $derived(views[step]);
</script>

<div class="board">
  <div class="row">
    {#each views as v, i}
      <button type="button" class="mono" aria-pressed={step === i} onclick={() => (step = i)}>
        {v.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 150" width="100%" role="img" aria-label={current.say}>
    <rect x="16" y="24" width="172" height="54" rx="5" class="box" />
    <text x="28" y="45" class="hdr">1. Builder</text>
    <text x="28" y="65" class="code">{current.creator}</text>

    <line x1="188" y1="51" x2="220" y2="51" class="arrow" />
    <polygon points="220,47 228,51 220,55" class="tip" />

    <rect x="230" y="24" width="150" height="54" rx="5" class="box" />
    <text x="242" y="45" class="hdr">2. Hook</text>
    <text x="242" y="65" class="code-sm">{current.hook}</text>

    <line x1="380" y1="51" x2="404" y2="51" class="arrow" />
    <polygon points="404,47 412,51 404,55" class="tip" />

    <rect x="414" y="24" width="132" height="54" rx="5" class="paper-box" />
    <text x="424" y="45" class="hdr-dark">3. Class object</text>
    <text x="424" y="65" class="paper-code">{current.result.split(' ')[0]}</text>

    <rect x="16" y="96" width="530" height="36" rx="4" class="box" />
    <text x="28" y="119" class="code">{current.result}</text>
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .hdr { fill: var(--soft); font-size: 11px; font-family: var(--sans); }
  .hdr-dark { fill: var(--paper-ink); font-size: 11px; font-family: var(--sans); opacity: 0.75; }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 11.5px; }
  .code-sm { fill: var(--ink); font-family: var(--code); font-size: 10px; }
  .arrow { stroke: var(--ink); stroke-width: 1.5; }
  .tip { fill: var(--ink); }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 13px; font-weight: 700; }
</style>
