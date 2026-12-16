<script lang="ts">
  // Interactive context cancellation & deadline tree simulator.
  let rootCancelled = $state(false);
  let childCancelled = $state(false);
  let reason = $state<'none' | 'canceled' | 'deadline'>('none');
  let say = $state('Parent and child contexts are active. Cancel the parent, cancel the child, or expire the deadline.');

  function cancelParent() {
    rootCancelled = true;
    childCancelled = true;
    reason = 'canceled';
    say = 'Parent cancel() closed parent.Done() AND propagated to child.Done().';
  }

  function expireDeadline() {
    rootCancelled = true;
    childCancelled = true;
    reason = 'deadline';
    say = 'Parent deadline expired: ctx.Err() is context.DeadlineExceeded on both parent and child.';
  }

  function cancelChild() {
    childCancelled = true;
    say = rootCancelled
      ? 'Child is already cancelled.'
      : 'Child cancel() closed child.Done() only. Parent stays active!';
  }

  function reset() {
    rootCancelled = false;
    childCancelled = false;
    reason = 'none';
    say = 'Parent and child contexts are active. Cancel the parent, cancel the child, or expire the deadline.';
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" class="mono" onclick={cancelParent}>parent cancel()</button>
    <button type="button" class="mono" onclick={expireDeadline}>timeout expires</button>
    <button type="button" class="mono" onclick={cancelChild}>child cancel()</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="tree">
    <div class="node">
      <p class="name mono">parent ctx</p>
      <p class="mono state" aria-live="polite">
        {rootCancelled ? (reason === 'deadline' ? 'Done() closed · DeadlineExceeded' : 'Done() closed · Canceled') : 'active (Err() == nil)'}
      </p>
    </div>
    <div class="node">
      <p class="name mono">child ctx (derived from parent)</p>
      <p class="mono state" aria-live="polite">
        {childCancelled ? (reason === 'deadline' ? 'Done() closed · DeadlineExceeded' : 'Done() closed · Canceled') : 'active (Err() == nil)'}
      </p>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .tree { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
  .node { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem 1rem; display: grid; gap: 0.35rem; }
  .name { color: var(--soft); font-size: 0.9rem; }
  .state { font-weight: 700; }
</style>
