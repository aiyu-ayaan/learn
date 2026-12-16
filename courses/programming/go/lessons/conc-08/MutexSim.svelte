<script lang="ts">
  // Interactive Mutex vs RWMutex simulator: see exclusive Lock vs shared RLock.
  type Kind = 'mutex' | 'rwmutex';
  let kind = $state<Kind>('mutex');
  let holder = $state<'none' | 'writer' | 'readers'>('none');
  let readers = $state(0);
  let waiting = $state<string[]>([]);
  let say = $state('Mutex is unlocked. Either goroutine can call Lock().');

  function setKind(k: Kind) {
    kind = k;
    holder = 'none';
    readers = 0;
    waiting = [];
    say = k === 'mutex'
      ? 'Mutex is unlocked. Only one goroutine can hold Lock() at a time.'
      : 'RWMutex is unlocked. Multiple readers can hold RLock() together, or one writer can hold Lock().';
  }

  function acquireRead(name: string) {
    if (holder === 'writer') {
      if (!waiting.includes(name)) waiting = [...waiting, name];
      say = `${name} blocked on RLock() because a writer holds Lock().`;
      return;
    }
    holder = 'readers';
    readers += 1;
    say = `${name} acquired RLock(). Active readers: ${readers}.`;
  }

  function releaseRead(name: string) {
    if (readers <= 0) return;
    readers -= 1;
    if (readers === 0) {
      holder = 'none';
      const next = waiting[0];
      waiting = waiting.slice(1);
      say = next
        ? `${name} called RUnlock(). Readers = 0, so waiting ${next} can now proceed.`
        : `${name} called RUnlock(). Lock is free.`;
    } else {
      say = `${name} called RUnlock(). Active readers left: ${readers}.`;
    }
  }

  function acquireWrite(name: string) {
    if (holder !== 'none') {
      if (!waiting.includes(name)) waiting = [...waiting, name];
      say = `${name} blocked on Lock() because the lock is held by ${holder}.`;
      return;
    }
    holder = 'writer';
    say = `${name} acquired Lock(). No other reader or writer can enter until Unlock().`;
  }

  function releaseWrite(name: string) {
    if (holder !== 'writer') return;
    holder = 'none';
    const next = waiting[0];
    waiting = waiting.slice(1);
    say = next
      ? `${name} called Unlock(). Waiting ${next} can now acquire the lock.`
      : `${name} called Unlock(). Lock is free.`;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Lock kind">
    <button type="button" class="mono" aria-pressed={kind === 'mutex'} onclick={() => setKind('mutex')}>sync.Mutex</button>
    <button type="button" class="mono" aria-pressed={kind === 'rwmutex'} onclick={() => setKind('rwmutex')}>sync.RWMutex</button>
  </div>

  <div class="row">
    {#if kind === 'mutex'}
      <button type="button" class="mono" onclick={() => acquireWrite('G1')}>G1: Lock()</button>
      <button type="button" class="mono" onclick={() => releaseWrite('G1')}>G1: Unlock()</button>
      <button type="button" class="mono" onclick={() => acquireWrite('G2')}>G2: Lock()</button>
      <button type="button" class="mono" onclick={() => releaseWrite('G2')}>G2: Unlock()</button>
    {:else}
      <button type="button" class="mono" onclick={() => acquireRead('R1')}>R1: RLock()</button>
      <button type="button" class="mono" onclick={() => releaseRead('R1')}>R1: RUnlock()</button>
      <button type="button" class="mono" onclick={() => acquireRead('R2')}>R2: RLock()</button>
      <button type="button" class="mono" onclick={() => releaseRead('R2')}>R2: RUnlock()</button>
      <button type="button" class="mono" onclick={() => acquireWrite('W1')}>W1: Lock()</button>
      <button type="button" class="mono" onclick={() => releaseWrite('W1')}>W1: Unlock()</button>
    {/if}
    <button type="button" onclick={() => setKind(kind)}>Reset</button>
  </div>

  <div class="facts row mono" aria-live="polite">
    <span>state: <strong>{holder === 'none' ? 'unlocked' : holder === 'writer' ? 'locked (1 writer)' : `read-locked (${readers} readers)`}</strong></span>
    <span>waiting: <strong>{waiting.length ? waiting.join(', ') : 'none'}</strong></span>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .facts { gap: 1.5rem; }
</style>
