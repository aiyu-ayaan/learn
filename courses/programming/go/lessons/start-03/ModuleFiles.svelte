<script lang="ts">
  const files = [
    {
      name: 'go.mod',
      cmd: 'go mod init example.com/greet',
      content: `module example.com/greet

go 1.22.2`,
      say: 'Created by go mod init. Names your module and records the Go version and direct dependencies.',
    },
    {
      name: 'go.sum',
      cmd: 'go get <module>  /  go mod tidy',
      content: `rsc.io/quote v1.5.2 h1:w5Bs...
rsc.io/quote v1.5.2/go.mod h1:LzX7...`,
      say: 'Created when you add a dependency. Stores cryptographic checksums so every build gets the exact same code.',
    },
    {
      name: 'main.go',
      cmd: 'go run .',
      content: `package main

import "fmt"

func main() {
\tfmt.Println("hi")
}`,
      say: 'With go.mod in the folder, go run . compiles the whole package in the current directory.',
    },
  ];
  let at = $state(0);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Module files">
    {#each files as file, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {file.name}
      </button>
    {/each}
  </div>
  <div class="panel">
    <p class="mono cmd">$ {files[at].cmd}</p>
    <pre>{files[at].content}</pre>
  </div>
  <p class="say" aria-live="polite">{files[at].say}</p>
</div>

<style>
  .panel {
    display: grid;
    gap: 0.4rem;
  }
  .cmd {
    color: var(--soft);
    margin: 0;
  }
  pre {
    margin: 0;
  }
</style>
