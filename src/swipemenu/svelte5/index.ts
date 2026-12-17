// Single entry of the swipemenu for Svelte 5 apps: the element (same as ../svelte) and the JSX attributes.
// The type re-export is what loads ./jsx.d.ts: the declaration emit drops an empty `import type {}`.
export type { SwipeMenuAttributes } from './jsx';
export { default } from '../svelte';
