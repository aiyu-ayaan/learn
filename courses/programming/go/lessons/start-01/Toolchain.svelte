<script lang="ts">
  const tools = [
    {
      name: 'go version',
      role: 'Check install',
      cmd: 'go version',
      out: 'go version go1.22.2 linux/amd64',
      say: 'Prints the installed Go version, operating system, and CPU architecture.',
    },
    {
      name: 'go run / build',
      role: 'Compile and run',
      cmd: 'go run main.go',
      out: 'Hello, world!',
      say: 'Compiles your code. go run executes it right away; go build saves a binary.',
    },
    {
      name: 'gofmt',
      role: 'Format code',
      cmd: 'gofmt -w main.go',
      out: '(rewrites main.go in standard Go style)',
      say: 'Formats every Go file the same way so teams do not argue over tabs or braces.',
    },
    {
      name: 'go vet',
      role: 'Catch mistakes',
      cmd: 'go vet .',
      out: '(reports suspicious code that still compiles)',
      say: 'Scans for likely bugs such as mismatched Printf verbs or unreachable code.',
    },
    {
      name: 'go test',
      role: 'Run tests',
      cmd: 'go test ./...',
      out: 'ok  \texample.com/greet\t0.002s',
      say: 'Runs test functions in *_test.go files. No separate test framework needed.',
    },
    {
      name: 'gopls',
      role: 'Editor support',
      cmd: 'go install golang.org/x/tools/gopls@latest',
      out: '(powers autocomplete, go-to-definition, and inline errors)',
      say: 'The official Go language server. Editor extensions such as VS Code Go use it.',
    },
  ];
  let at = $state(0);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Toolchain parts">
    {#each tools as tool, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {tool.name}
      </button>
    {/each}
  </div>
  <div class="panel">
    <p class="role">{tools[at].role}</p>
    <pre class="mono">$ {tools[at].cmd}
{tools[at].out}</pre>
  </div>
  <p class="say" aria-live="polite">{tools[at].say}</p>
</div>

<style>
  .panel {
    display: grid;
    gap: 0.4rem;
  }
  .role {
    color: var(--soft);
    font-size: 0.9rem;
    margin: 0;
  }
  pre {
    margin: 0;
    color: var(--ink);
  }
</style>
