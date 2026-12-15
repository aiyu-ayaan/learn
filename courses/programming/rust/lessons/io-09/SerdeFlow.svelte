<script lang="ts">
  // Results from real runs with rustc 1.100.1, serde 1.0.230, and serde_json 1.0.157.
  // Shows the Rust value, the serde derive/attributes layer, and the JSON text or error.
  type Example = {
    name: string;
    direction: 'Rust ──► JSON ──► Rust' | 'JSON ──► Rust' | 'Rust ──► JSON' | 'JSON ──► Error';
    rustDef: string;
    serdeLayer: string;
    jsonText: string;
    outcome: string;
    ok: boolean;
    say: string;
  };

  const examples: Example[] = [
    {
      name: 'Round-trip',
      direction: 'Rust ──► JSON ──► Rust',
      rustDef: `#[derive(Serialize, Deserialize)]
struct Config {
    host: String,
    port: u16,
}`,
      serdeLayer: 'serde_json::to_string(&cfg)? / from_str(&json)?',
      jsonText: `{"host":"127.0.0.1","port":8080}`,
      outcome: 'roundtrip equal: true',
      ok: true,
      say: 'The derive macros generate Serialize and Deserialize for Config. serde describes the fields generically; serde_json turns that description into JSON text and parses it back.',
    },
    {
      name: 'Extra field',
      direction: 'JSON ──► Rust',
      rustDef: `struct Config {
    host: String,
    port: u16,
}`,
      serdeLayer: 'serde_json::from_str::<Config>(extra)',
      jsonText: `{"host":"localhost","port":8080,"debug":true}`,
      outcome: 'Ok(Config { host: "localhost", port: 8080 })',
      ok: true,
      say: 'By default, serde ignores unknown fields like "debug". Add #[serde(deny_unknown_fields)] on the struct if extra keys must be rejected.',
    },
    {
      name: 'Attributes',
      direction: 'JSON ──► Rust',
      rustDef: `#[serde(rename_all = "camelCase")]
struct UserRecord {
    user_name: String,
    #[serde(default)]
    retries: u32,
    #[serde(skip_serializing_if = "Option::is_none")]
    note: Option<String>,
}`,
      serdeLayer: 'from_str -> UserRecord -> to_string',
      jsonText: `in:  {"userName":"ada"}
out: {"userName":"ada","retries":0}`,
      outcome: 'UserRecord { user_name: "ada", retries: 0, note: None }',
      ok: true,
      say: 'rename_all maps snake_case to camelCase; #[serde(default)] fills in 0 for missing retries; skip_serializing_if omits note when it is None.',
    },
    {
      name: 'Enum',
      direction: 'Rust ──► JSON',
      rustDef: `#[derive(Serialize, Deserialize)]
enum Event {
    Ping,
    Login { user: String },
}`,
      serdeLayer: 'serde_json::to_string(&events)?',
      jsonText: `["Ping",{"Login":{"user":"ada"}}]`,
      outcome: 'externally tagged by default',
      ok: true,
      say: 'Unit variants like Ping become a JSON string. Struct variants like Login become a single-key JSON object whose key is the variant name.',
    },
    {
      name: 'Wrong type',
      direction: 'JSON ──► Error',
      rustDef: `struct Config {
    host: String,
    port: u16,
}`,
      serdeLayer: 'serde_json::from_str::<Config>(bad)',
      jsonText: `{"host":"localhost","port":"8080"}`,
      outcome: 'invalid type: string "8080", expected u16 at line 1 column 33',
      ok: false,
      say: 'JSON distinguishes strings ("8080") from numbers (8080). serde_json rejects the mismatch and pinpoints the exact line and column.',
    },
  ];

  let at = $state(0);
  const now = $derived(examples[at]);
</script>

<div class="board">
  <p>Choose a case to trace how <code>serde</code> and <code>serde_json</code> map between Rust types and JSON.</p>
  <div class="row" role="group" aria-label="Serialisation case">
    {#each examples as ex, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{ex.name}</button>
    {/each}
  </div>

  <p class="dir mono" aria-live="polite">{now.direction}</p>

  <div class="pipeline" aria-live="polite">
    <div class="stage">
      <p class="head">1. Rust type</p>
      <pre>{now.rustDef}</pre>
    </div>

    <div class="stage mid">
      <p class="head">2. serde + serde_json</p>
      <pre>{now.serdeLayer}</pre>
    </div>

    <div class="stage">
      <p class="head">3. JSON</p>
      <pre>{now.jsonText}</pre>
    </div>
  </div>

  <div class="outcome" class:err={!now.ok} aria-live="polite">
    <span class="head">{now.ok ? 'Result' : 'Error'}</span>
    <span class="mono">{now.outcome}</span>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .dir { color: var(--good); font-weight: 700; font-size: 0.95rem; }
  .pipeline { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.65rem; }
  .stage { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.7rem 0.9rem; display: grid; gap: 0.35rem; align-content: start; min-width: 0; }
  .stage.mid { background: var(--raised); border-color: var(--soft); }
  .head { color: var(--soft); font-size: 0.85rem; font-weight: 600; }
  .stage pre { font-size: 0.9rem; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
  .outcome { display: grid; gap: 0.2rem; padding: 0.65rem 0.85rem; background: var(--panel); border-left: 4px solid var(--good); border-radius: var(--radius-s); }
  .outcome.err { border-left-color: var(--mut-on-mat); }
  .outcome .mono { font-size: 0.92rem; overflow-wrap: anywhere; }
</style>
