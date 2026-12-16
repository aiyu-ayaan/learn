<script lang="ts">
  // Simulates encoding/json Marshal and Unmarshal with struct tags, omitempty, and pointers.
  let role = $state('');
  let scoreMode = $state<'nil' | 'zero' | 'ten'>('zero');
  let omitEmpty = $state(true);

  const encoded = $derived.by(() => {
    const obj: Record<string, unknown> = { name: 'Ada' };
    if (!omitEmpty || role !== '') obj.role = role;
    obj.score = scoreMode === 'nil' ? null : scoreMode === 'zero' ? 0 : 10;
    return JSON.stringify(obj);
  });

  const say = $derived.by(() => {
    if (scoreMode === 'zero' && omitEmpty && role === '') {
      return 'role is "" with omitempty, so it is omitted. score is *int pointing to 0, so it encodes as 0. unexported token is always skipped.';
    }
    if (scoreMode === 'nil') {
      return 'score is nil (*int), so JSON encodes null — distinct from a pointer to 0.';
    }
    if (!omitEmpty && role === '') {
      return 'Without omitempty, an empty string "" is still written to JSON.';
    }
    return 'Struct tags control the JSON key names; exported fields only.';
  });
</script>

<div class="board">
  <div class="row" role="group" aria-label="Role value">
    <button type="button" aria-pressed={role === ''} onclick={() => (role = '')}>Role: ""</button>
    <button type="button" aria-pressed={role === 'admin'} onclick={() => (role = 'admin')}>Role: "admin"</button>
    <button type="button" class="mono" aria-pressed={omitEmpty} onclick={() => (omitEmpty = !omitEmpty)}>
      omitempty: {omitEmpty ? 'on' : 'off'}
    </button>
  </div>

  <div class="row" role="group" aria-label="Score pointer">
    <button type="button" class="mono" aria-pressed={scoreMode === 'nil'} onclick={() => (scoreMode = 'nil')}>Score: nil</button>
    <button type="button" class="mono" aria-pressed={scoreMode === 'zero'} onclick={() => (scoreMode = 'zero')}>Score: &amp;0</button>
    <button type="button" class="mono" aria-pressed={scoreMode === 'ten'} onclick={() => (scoreMode = 'ten')}>Score: &amp;10</button>
  </div>

  <pre class="mono code">type User struct &#123;
    Name  string `json:"name"`
    Role  string `json:"role{omitEmpty ? ',omitempty' : ''}"`
    Score *int   `json:"score"`
    token string // unexported
&#125;</pre>

  <div class="out">
    <p class="label">json.Marshal output</p>
    <pre class="mono box paper">{encoded}</pre>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .code {
    padding: 0.75rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    color: var(--soft);
  }
  .label {
    color: var(--soft);
    font-size: 0.9rem;
    margin-bottom: 0.35rem;
  }
  .box {
    padding: 0.6rem 0.75rem;
    border-radius: var(--radius-s);
  }
</style>
