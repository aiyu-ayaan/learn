<script lang="ts" module>
  // One family: 24 px grid, 1.8 px round strokes.
  const paths = {
    back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7',
    check: 'M5 12.5l4.5 4.5L19 7.5', map: 'M4 12h5m0 0c4 0 2-6 6-6h4M9 12c4 0 2 6 6 6h4M9 12h10',
    trace: 'M4 6h9M4 12h5M4 18h9M14 9l5 3-5 3z', simulator: 'M4 7h9m4 0h3M4 17h3m4 0h9M15 4.5v5M9 14.5v5',
    drawing: 'M4 5h6v6H4zM14 13h6v6h-6zM10 8h7v5', clip: 'M4 5h16v14H4zM10 9l5 3-5 3z',
    code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14', project: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  };
  export type IconName = keyof typeof paths;
</script>
<script lang="ts">
  let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>
<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
<style>svg { flex: none; }</style>
