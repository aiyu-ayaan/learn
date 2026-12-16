<script lang="ts">
  // Real outputs from go1.22.2 (gofmt, go vet, go doc).
  const tools = [
    {
      name: 'gofmt -d messy.go',
      out: `diff messy.go.orig messy.go
--- messy.go.orig
+++ messy.go
@@ -1,5 +1,7 @@
 package main
+
 import "fmt"
-func main(){
-fmt.Println(  "hi" )
+
+func main() {
+\tfmt.Println("hi")
 }`,
      say: 'gofmt -d shows the diff between your file and standard Go formatting. Use gofmt -w to rewrite the file.',
    },
    {
      name: 'go vet vetbad.go',
      out: `# command-line-arguments
# [command-line-arguments]
./vetbad.go:6:2: fmt.Printf format %d has arg "hello" of wrong type string`,
      say: 'go vet inspects code that compiles and catches likely bugs, such as a wrong fmt.Printf verb.',
    },
    {
      name: 'go doc fmt.Println',
      out: `package fmt // import "fmt"

func Println(a ...any) (n int, err error)
    Println formats using the default formats for its operands and writes to
    standard output. Spaces are always added between operands and a newline
    is appended. It returns the number of bytes written and any write error
    encountered.`,
      say: 'go doc prints documentation for any package, function, or type straight from the terminal.',
    },
  ];
  let at = $state(0);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Go tools">
    {#each tools as tool, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {tool.name}
      </button>
    {/each}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{tools[at].out}</pre>
  <p class="say" aria-live="polite">{tools[at].say}</p>
</div>

<style>
  pre {
    margin: 0;
  }
</style>
