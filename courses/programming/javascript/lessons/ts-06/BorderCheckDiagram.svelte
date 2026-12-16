<script lang="ts">
  let validJson = $state(false);
  let useGuard = $state(false);

  const payload = $derived(validJson ? '{"name":"Ada","age":36}' : '{"name":42}');

  const compileText = $derived(
    useGuard
      ? 'tsc: OK — data is unknown, narrowed by isUser(data)'
      : 'tsc: OK — as User trusts you without checking'
  );

  const runtimeText = $derived.by(() => {
    if (!useGuard) {
      return validJson
        ? 'Node: prints "ADA"'
        : 'Node: TypeError: raw.name.toUpperCase is not a function';
    }
    return validJson
      ? 'Node: isUser(data) is true → prints "ADA"'
      : 'Node: isUser(data) is false → prints "Invalid user data"';
  });

  const crashed = $derived(!validJson && !useGuard);

  const say = $derived.by(() => {
    if (!useGuard && !validJson) {
      return 'as User is erased at compile time. When bad JSON arrives, raw.name is 42 and crashes later.';
    }
    if (!useGuard && validJson) {
      return 'as User appears to work when the JSON happens to match, but nothing actually checked the shape.';
    }
    if (useGuard && !validJson) {
      return 'isUser(data) runs in JavaScript at the border, rejects {"name":42}, and prevents the crash.';
    }
    return 'isUser(data) verifies both name and age at runtime, and narrows unknown to User for TypeScript.';
  });
</script>

<div class="board">
  <div class="row" role="group" aria-label="Border data and check">
    <button type="button" aria-pressed={validJson} onclick={() => (validJson = !validJson)}>
      {validJson ? 'Payload: valid JSON' : 'Payload: {"name":42}'}
    </button>
    <button type="button" aria-pressed={useGuard} onclick={() => (useGuard = !useGuard)}>
      {useGuard ? 'Border: isUser(data) guard' : 'Border: as User assertion'}
    </button>
  </div>

  <div class="flow">
    <div class="stage">
      <span class="lbl">1. External JSON</span>
      <code class="mono">{payload}</code>
    </div>
    <div class="stage">
      <span class="lbl">2. At the border</span>
      <code class="mono">{useGuard ? 'if (isUser(data))' : 'JSON.parse(...) as User'}</code>
    </div>
    <div class="stage">
      <span class="lbl">3. Compile &amp; runtime</span>
      <span class="mono">{compileText}</span>
      <span class="mono result" class:bad={crashed}>{runtimeText}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .flow {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.75rem;
  }
  .stage {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    background: var(--panel);
    display: grid;
    gap: 0.4rem;
    align-content: start;
    overflow-wrap: anywhere;
  }
  .lbl {
    font-size: 0.8rem;
    color: var(--soft);
  }
  .result {
    padding: 0.35rem 0.55rem;
    border-radius: 5px;
    border: 1.5px solid var(--good);
    font-size: 0.88rem;
  }
  .result.bad {
    border-color: #f08c7e;
  }
</style>
