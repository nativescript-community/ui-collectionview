// JSX attributes of the swipemenu element, for @nativescript-community/svelte-native >= 5. Types only,
// loaded by the type re-export of ./index.ts.
// the swipemenu is a drawer: its attributes, events and `prop:` slots come from the drawer typings
import type {} from '@nativescript-community/ui-drawer/svelte5';

declare global {
    namespace svelteNative.JSX {
        interface SwipeMenuAttributes extends DrawerAttributes {}
        interface IntrinsicElements {
            swipemenu: SwipeMenuAttributes;
        }
    }
}

export type SwipeMenuAttributes = svelteNative.JSX.SwipeMenuAttributes;
