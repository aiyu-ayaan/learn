<script lang="ts">
  // Build behaviour verified with go1.22.2 on linux/amd64 and GOOS=windows GOARCH=amd64.
  const targets = [
    {
      name: 'linux / amd64',
      cmd: 'GOOS=linux GOARCH=amd64 go build -o app .',
      files: [
        { file: 'main.go', included: true, why: 'always compiled' },
        { file: 'greet.txt', included: true, why: 'embedded via //go:embed greet.txt' },
        { file: 'platform_linux.go', included: true, why: 'matches //go:build linux' },
        { file: 'platform_other.go', included: false, why: 'skipped: //go:build !linux' },
      ],
      output: 'linux: hello from embedded file',
      say: 'On Linux, platform_linux.go is compiled and platform_other.go is skipped. greet.txt is baked into the binary.',
    },
    {
      name: 'windows / amd64',
      cmd: 'GOOS=windows GOARCH=amd64 go build -o app.exe .',
      files: [
        { file: 'main.go', included: true, why: 'always compiled' },
        { file: 'greet.txt', included: true, why: 'embedded via //go:embed greet.txt' },
        { file: 'platform_linux.go', included: false, why: 'skipped: //go:build linux' },
        { file: 'platform_other.go', included: true, why: 'matches //go:build !linux' },
      ],
      output: 'other: hello from embedded file',
      say: 'Setting GOOS=windows GOARCH=amd64 builds a Windows .exe on Linux without extra tools. platform_other.go is selected.',
    },
    {
      name: 'darwin / arm64',
      cmd: 'GOOS=darwin GOARCH=arm64 go build -o app .',
      files: [
        { file: 'main.go', included: true, why: 'always compiled' },
        { file: 'greet.txt', included: true, why: 'embedded via //go:embed greet.txt' },
        { file: 'platform_linux.go', included: false, why: 'skipped: //go:build linux' },
        { file: 'platform_other.go', included: true, why: 'matches //go:build !linux' },
      ],
      output: 'other: hello from embedded file',
      say: 'Setting GOOS=darwin GOARCH=arm64 cross-compiles for Apple Silicon Macs using the same pure-Go toolchain.',
    },
  ];

  let at = $state(0);
  const now = $derived(targets[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Target platform">
    {#each targets as t, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{t.name}</button>
    {/each}
  </div>

  <pre class="cmd">$ {now.cmd}</pre>

  <div class="files">
    {#each now.files as f}
      <div class="file" class:skipped={!f.included}>
        <span class="mono name" class:paper={f.included}>{f.file}</span>
        <span class="why">{f.why}</span>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .cmd { font-size: 0.9rem; color: var(--good); }
  .files { display: grid; gap: 0.45rem; }
  .file { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; padding: 0.45rem 0.7rem; background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); }
  .file.skipped { border-style: dashed; opacity: 0.6; }
  .name { padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.88rem; }
  .why { color: var(--soft); font-size: 0.9rem; }
</style>
