<script lang="ts">
  interface PatchCase {
    name: string;
    weatherImport: string;
    patchCall: string;
    netBinding: string;
    weatherBinding: string;
    outcome: string;
    say: string;
  }

  const cases: PatchCase[] = [
    {
      name: 'Patch net (fails)',
      weatherImport: 'from net import fetch_temp',
      patchCall: 'monkeypatch.setattr(net, "fetch_temp", fake)',
      netBinding: 'net.fetch_temp  -->  fake',
      weatherBinding: 'weather.fetch_temp  -->  ORIGINAL fetch_temp',
      outcome: 'FAILED: RuntimeError: tried to reach real network for Oslo',
      say: 'from net import fetch_temp bound a second name in weather. Patching net does not rebind weather.fetch_temp.'
    },
    {
      name: 'Patch weather (works)',
      weatherImport: 'from net import fetch_temp',
      patchCall: 'monkeypatch.setattr(weather, "fetch_temp", fake)',
      netBinding: 'net.fetch_temp  -->  ORIGINAL fetch_temp',
      weatherBinding: 'weather.fetch_temp  -->  fake',
      outcome: 'PASSED: weather.report("Oslo") == "Oslo: 12C"',
      say: 'weather.report looks up fetch_temp in the weather module, so patching weather.fetch_temp intercepts the call.'
    },
    {
      name: 'Import module',
      weatherImport: 'import net  # calls net.fetch_temp(city)',
      patchCall: 'monkeypatch.setattr(net, "fetch_temp", fake)',
      netBinding: 'net.fetch_temp  -->  fake',
      weatherBinding: 'weather.net  -->  net module (reads net.fetch_temp)',
      outcome: 'PASSED: weather.report("Oslo") == "Oslo: 12C"',
      say: 'When weather looks up net.fetch_temp at call time, patching net.fetch_temp works.'
    },
    {
      name: 'Mock + assert',
      weatherImport: 'from net import fetch_temp',
      patchCall: 'fake = Mock(return_value=12); monkeypatch.setattr(weather, "fetch_temp", fake)',
      netBinding: 'net.fetch_temp  -->  ORIGINAL fetch_temp',
      weatherBinding: 'weather.fetch_temp  -->  Mock(return_value=12)',
      outcome: 'PASSED + fake.assert_called_once_with("Oslo") succeeds',
      say: 'unittest.mock.Mock records every call so your test can check both the return value and the arguments passed.'
    }
  ];

  let at = $state(0);
  const current = $derived(cases[at]);
</script>

<div class="board">
  <div class="row">
    {#each cases as c, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {c.name}
      </button>
    {/each}
  </div>

  <div class="grid">
    <div class="card">
      <span class="label">In weather.py</span>
      <p class="mono">{current.weatherImport}</p>
    </div>
    <div class="card">
      <span class="label">In test_weather.py</span>
      <p class="mono">{current.patchCall}</p>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <span class="label">net namespace</span>
      <p class="mono">{current.netBinding}</p>
    </div>
    <div class="card">
      <span class="label">weather namespace</span>
      <p class="mono">{current.weatherBinding}</p>
    </div>
  </div>

  <div class="result">
    <span class="label">Test result</span>
    <pre class="mono">{current.outcome}</pre>
  </div>
  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.65rem;
  }
  .card {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .label {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.25rem;
  }
  .card p {
    margin: 0;
  }
  pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .result {
    border-top: 1px solid var(--line);
    padding-top: 0.75rem;
  }
</style>
