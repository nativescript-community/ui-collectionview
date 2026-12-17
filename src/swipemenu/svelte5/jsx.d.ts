// JSX attributes of the swipemenu element, for @nativescript-community/svelte-native >= 5. Types only,
// loaded by the type re-export of ./index.ts.
import type { DrawerEventData } from '@nativescript-community/ui-drawer';
import type { SwipeMenuProperties } from '..';
// brings in the `svelteNative.JSX` types declared below
import type {} from '@nativescript-community/svelte-native';

// the swipemenu element for svelte-check: the app only has to import this binding to get it.
declare global {
    namespace svelteNative.JSX {
        // a drawer is a child of the menu that says which slot it fills: `<gridlayout prop:leftDrawer>`
        interface ViewAttributes {
            'prop:bottomDrawer'?: boolean;
            'prop:leftDrawer'?: boolean;
            'prop:mainContent'?: boolean;
            'prop:rightDrawer'?: boolean;
            'prop:topDrawer'?: boolean;
        }
        interface SwipeMenuAttributes extends GridLayoutAttributes, Partial<SwipeMenuProperties> {
            'on:close'?: (args: DrawerEventData) => void;
            'on:end'?: (args: DrawerEventData) => void;
            'on:open'?: (args: DrawerEventData) => void;
            'on:start'?: (args: DrawerEventData) => void;
        }
        interface IntrinsicElements {
            swipemenu: SwipeMenuAttributes;
        }
    }
}

export type SwipeMenuAttributes = svelteNative.JSX.SwipeMenuAttributes;
