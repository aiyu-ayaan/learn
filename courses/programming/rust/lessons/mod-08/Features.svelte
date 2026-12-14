<script lang="ts">
  // The output was printed by a real package with these features, cargo 1.100.1 on Linux.
  let standard = $state(true);
  let sound = $state(false);
  const command = $derived(['cargo run', !standard && '--no-default-features', sound && '--features sound'].filter(Boolean).join(' '));
</script>
<div class="board">
  <div class="row">
    <button type="button" aria-pressed={standard} onclick={() => (standard = !standard)}>Default features</button>
    <button type="button" aria-pressed={sound} onclick={() => (sound = !sound)}>Feature sound</button>
  </div>
  <p class="mono command">{command}</p>
  <pre>[features]{'\n'}default = ["color"]{'\n'}color = []{'\n'}sound = []</pre>
  <pre aria-live="polite"><span class:gone={!standard}>#[cfg(feature = "color")]{'\n'}fn paint() {'{}'}</span>{'\n\n'}<span class:gone={!sound}>#[cfg(feature = "sound")]{'\n'}fn beep() {'{}'}</span>{'\n\n'}fn main() {'{}'}</pre>
  <p class="say" aria-live="polite">{standard && sound ? 'Both functions are in the program.' : standard ? 'beep is not compiled. For the compiler, these two lines do not exist.' : sound ? 'color was on only because of default. Now it is off, and paint does not exist.' : 'Only main is left. The program is as small as it can be.'}</p>
</div>
<style>
  .command { font-weight: 700; font-size: 1.1rem; overflow-wrap: anywhere; min-height: 3.2em; }
  .gone { color: var(--off); text-decoration: line-through; }
</style>
