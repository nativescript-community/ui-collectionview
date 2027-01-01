import {
    Builder,
    CSSType,
    ChangedData,
    ContentView,
    CoreTypes,
    ItemsSource,
    KeyedTemplate,
    Label,
    Length,
    Observable,
    ObservableArray,
    PercentLength,
    Property,
    ProxyViewContainer,
    Template,
    Trace,
    Utils,
    View,
    addWeakEventListener,
    booleanConverter,
    heightProperty,
    makeParser,
    makeValidator,
    profile,
    removeWeakEventListener,
    widthProperty
} from '@nativescript/core';
import { CollectionView as CollectionViewDefinition, CollectionViewItemEventData, Orientation } from '.';

export const CollectionViewTraceCategory = 'NativescriptCollectionView';

// iOS only
export enum ContentInsetAdjustmentBehavior {
    Always,
    Automatic,
    Never,
    ScrollableAxes
}

export enum CLogTypes {
    log = Trace.messageType.log,
    info = Trace.messageType.info,
    warning = Trace.messageType.warn,
    error = Trace.messageType.error
}

export const CLog = (type: CLogTypes, ...args) => {
    Trace.write(args.map((a) => (a && typeof a === 'object' ? a.toString() : a)).join(' '), CollectionViewTraceCategory, type);
};

const autoEffectiveRowHeight = 0;
const autoEffectiveColWidth = 0;

type CoreTypesLength = CoreTypes.dip | CoreTypes.LengthDipUnit | CoreTypes.LengthPxUnit | 'auto' | CoreTypes.LengthPercentUnit;

// export * from 'ui/core/view';

export enum ListViewViewTypes {
    ItemView
}

export namespace knownTemplates {
    export const itemTemplate = 'itemTemplate';
}

export namespace knownMultiTemplates {
    export const itemTemplates = 'itemTemplates';
}

export interface Plugin {
    onLayout?: Function;
    onMeasure?: Function;
}

function toDevicePixels(length: CoreTypesLength, auto: number = Number.NaN, parentAvailableWidth: number = Number.NaN): number {
    if (length === 'auto') {
        return auto;
    }
    if (typeof length === 'number') {
        return Math.floor(Utils.layout.toDevicePixels(length));
    }
    if (!length) {
        return auto;
    }
    switch (length.unit) {
        case 'px':
            return Math.floor(length.value);
        case '%':
            return Math.floor(parentAvailableWidth * length.value);
        case 'dip':
        default:
            return Math.floor(Utils.layout.toDevicePixels(length.value));
    }
}

/** The snap values, the same as `SnapPosition` of each platform. */
const SNAP_START = -1;
const SNAP_END = 1;
const SNAP_CENTER = 2;
export type InitialScrollSnap = 'start' | 'center' | 'end' | number;

interface PendingScroll {
    index: number;
    snap: number;
}

/**
 * The attributes of a `<collectionview>`: the JSX typings of the svelte bindings are built from this interface, so a
 * property is an element attribute when it is declared here. Merged into `CollectionViewBase` below.
 */
export interface CollectionViewProperties {
    isBounceEnabled: boolean;
    /**
     * Whether an item clips what it draws outside of its bounds (default true). Set it to false when an item draws outside of itself, like the shadow of a button:
     * iOS: the cell is not clipped (the views inside must not clip either: `clipToBounds` of a layout). Android: the list does not clip its children.
     */
    clipChildren: boolean;
    isScrollEnabled: boolean;
    reverseLayout: boolean;
    orientation: Orientation;
    rowHeight: CoreTypesLength;
    colWidth: CoreTypesLength;
    verticalSpacing: CoreTypes.LengthType;
    horizontalSpacing: CoreTypes.LengthType;
    spanSize: (item: any, index: number) => number;
    itemOverlap: (item: any, index: number) => [number, number, number, number];
    itemIdGenerator: (item: any, index: number, items: any) => number;
    loadMoreThreshold: number;
    scrollOffset: number;
    reorderEnabled: boolean;
    /** The index the list scrolls to, without animation, once its items are laid out. It happens each time `items` is replaced,
     * as soon as there are enough items to reach the index, and each time `initialScrollIndex` itself changes.
     * Scrolling to the first index shows the top padding.
     */
    initialScrollIndex: number;
    /** Where the item of `initialScrollIndex` goes: 'start' (default), 'center' or 'end'. The `SnapPosition` values are accepted too. */
    initialScrollSnap: InitialScrollSnap;
    /** Used on iOS to auto update cells size if the cell request a layout change (like image itemLoading).
     * Experimental and true by default
     */
    autoReloadItemOnLayout: boolean;
    reorderLongPressEnabled: boolean;
    scrollBarIndicatorVisible: boolean;
    layoutStyle: string;
    plugins: string[];
    /** Mac Catalyst only. What a horizontal collectionview does with the vertical mouse wheel:
     * 'always' scrolls horizontally, 'never' leaves it to the parent, 'auto' (default) scrolls horizontally
     * unless an ancestor scroll view can scroll vertically.
     */
    wheelScroll: WheelScrollMode;
    /** Mac Catalyst only. Scroll with click+drag, like a touch screen. True by default. */
    mouseDragScroll: boolean;
    /** Android and iOS: animate the changes of the items. */
    animateItemUpdate: boolean;
    /** Android only. */
    nestedScrollingEnabled: boolean;
    /** iOS only. */
    autoSize: boolean;
    /** iOS only. */
    contentInsetAdjustmentBehavior: ContentInsetAdjustmentBehavior;
    /** iOS only. */
    estimatedItemSize: boolean;
}
export interface CollectionViewBase extends CollectionViewProperties {}

@CSSType('CollectionView')
export abstract class CollectionViewBase extends View implements CollectionViewDefinition {
    public static itemLoadingEvent = 'itemLoading';
    public static itemRecyclingEvent = 'itemRecycling';
    public static itemDisposingEvent = 'itemDisposing';
    public static bindedEvent = 'binded';
    public static scrollEvent = 'scroll';
    public static scrollStartEvent = 'scrollStart';
    public static scrollEndEvent = 'scrollEnd';
    public static itemTapEvent = 'itemTap';
    public static displayItemEvent = 'displayItem';
    public static itemReorderedEvent = 'itemReordered';
    public static itemReorderCheckEvent = 'itemReorderCheck';
    public static itemReorderStartingEvent = 'itemReorderStarting';
    public static itemReorderStartedEvent = 'itemReorderStarted';
    public static loadMoreItemsEvent = 'loadMoreItems';
    public static dataPopulatedEvent = 'dataPopulated';
    /** Triggered once the items are laid out: the list can be scrolled and its visible range read. It happens again after each replacement of `items`. */
    public static layoutReadyEvent = 'layoutReady';
    public static knownFunctions = ['itemTemplateSelector', 'itemIdGenerator', 'spanSize']; // See component-builder.ts isKnownFunction

    public allowCssPropagation: boolean;
    public itemTemplate: string | Template;
    public itemTemplates: string | KeyedTemplate[];
    public itemTemplateSelector: string | ((item: any, index: number, items: any) => string);
    public isItemsSourceIn: boolean;
    public _innerWidth: number = 0;
    public _innerHeight: number = 0;
    public _effectiveRowHeight: number;
    public _effectiveColWidth: number;

    private mInitialScrollPending = false;
    private mLayoutReady = false;
    private mPendingScroll: PendingScroll = null;

    /** True once the items are laid out: the list can be scrolled. It is false again each time `items` is replaced, until the new items are laid out. */
    public get isLayoutReady() {
        return this.mLayoutReady;
    }

    /** True while the platform has something to do the next time the list is laid out. */
    public get hasPendingLayoutWork() {
        return !this.mLayoutReady || this.mInitialScrollPending || !!this.mPendingScroll;
    }

    /** Called by the platform each time the list is laid out with items. */
    public applyInitialScroll() {
        if (!this.nativeViewProtected) {
            // a callback posted by the platform can run after the native view is gone: it must not mark the list ready
            return;
        }
        if (this._isDataDirty) {
            // the list still shows the previous items
            return;
        }
        const firstLayout = !this.mLayoutReady;
        this.mLayoutReady = true;
        const count = this.items?.length ?? 0;
        // a scroll asked before the layout is applied last: it was asked explicitly, `initialScrollIndex` is a default
        const pending = this.mPendingScroll;
        this.mPendingScroll = null;
        const index = this.initialScrollIndex;
        if (this.mInitialScrollPending && index >= 0 && count > index) {
            this.mInitialScrollPending = false;
            this.scrollToIndex(index, false, this.initialScrollSnap as number);
        }
        // an index the items do not reach is dropped: it would scroll a later, unrelated, data
        if (pending && pending.index >= 0 && pending.index < count) {
            this.scrollToIndex(pending.index, false, pending.snap);
        }
        if (firstLayout) {
            this.notify({ eventName: CollectionViewBase.layoutReadyEvent });
        }
    }

    /** Arms `initialScrollIndex` again: used when it changes, or when `items` is replaced. */
    public armInitialScroll() {
        this.mInitialScrollPending = this.initialScrollIndex >= 0;
        if (this.mInitialScrollPending && this.mLayoutReady) {
            this.applyInitialScroll();
        }
    }

    /** To be called first by the platform `scrollToIndex`. Before the items are laid out a scroll is lost: it is kept, with its snap,
     * and applied (without animation) when they are. Only the last one is kept, any scroll asked once laid out drops it.
     * @returns true when the scroll was kept for later: the platform has nothing to do.
     */
    protected deferScrollToIndex(index: number, snap: number) {
        if (this.mLayoutReady) {
            this.mPendingScroll = null;
            return false;
        }
        this.mPendingScroll = { index, snap };
        return true;
    }

    disposeNativeView() {
        this.mLayoutReady = false;
        super.disposeNativeView();
    }

    public layoutStyle: string = 'grid';
    public plugins: string[] = [];
    protected _dataUpdatesSuspended = false;
    public static plugins: { [k: string]: Plugin } = {};
    public static registerPlugin(key: string, plugin: Plugin) {
        this.plugins[key] = plugin;
    }
    public static layoutStyles: { [k: string]: { createLayout: Function; createDelegate?: Function } } = {};
    public static registerLayoutStyle(style: string, generator: { createLayout: Function; createDelegate?: Function }) {
        this.layoutStyles[style] = generator;
    }

    protected _itemTemplatesInternal: Map<string, KeyedTemplate>;
    protected _defaultTemplate: KeyedTemplate;
    protected _templateRowHeights: Map<string, CoreTypes.PercentLengthType>;

    constructor() {
        super();
        this._templateRowHeights = new Map();
        this._defaultTemplate = {
            key: 'default',
            createView: () => {
                if (this.itemTemplate) {
                    return Builder.parse(this.itemTemplate, this);
                }
                return undefined;
            }
        };
        this._itemTemplatesInternal = new Map();
        this._itemTemplatesInternal.set(this._defaultTemplate.key, this._defaultTemplate);
    }

    public setTemplateRowHeight(key: string, value: any) {
        const templateKey = (key || this._defaultTemplate.key).toLowerCase();
        if (value === undefined || value === null || value === '') {
            this._templateRowHeights.delete(templateKey);
        } else {
            this._templateRowHeights.set(templateKey, PercentLength.parse(value));
        }
    }

    public getEffectiveRowHeightForIndex(index: number) {
        const selector = this._itemTemplateSelector;
        let templateKey = this._defaultTemplate.key;
        if (selector) {
            templateKey = selector.call(this, this.getItemAtIndex(index), index, this.items);
        }
        const perTemplate = this._templateRowHeights.get((templateKey || this._defaultTemplate.key).toLowerCase());
        if (perTemplate) {
            return toDevicePixels(perTemplate as any, autoEffectiveRowHeight, this._innerHeight);
        }
        return this._effectiveRowHeight;
    }
    notifyForItemAtIndex(eventName: string, view: View, index: number, bindingContext?: any, native?: any) {
        throw new Error('Method not implemented.');
    }

    public abstract refresh();
    public abstract eachChildAsync(callback);
    public abstract refreshVisibleItems();
    public abstract isItemAtIndexVisible(index: number);
    public abstract findFirstVisibleItemIndex(): number;
    public abstract findLastVisibleItemIndex(): number;
    public abstract scrollToIndex(index: number, animated?: boolean, snap?: number);
    public abstract scrollToOffset(value: number, animated?: boolean): any;

    protected updateInnerSize() {
        const lastInnerWidth = this._innerWidth;
        const lastInnerHeight = this._innerHeight;
        const width = this.getMeasuredWidth();
        const height = this.getMeasuredHeight();
        if (width === 0 || height === 0) {
            return false;
        }
        this._innerWidth = width - this.effectivePaddingLeft - this.effectivePaddingRight;
        if (this.colWidth) {
            let newValue = toDevicePixels(this.colWidth, autoEffectiveColWidth, this._innerWidth); // We cannot use 0 for auto as it throws for android.
            if (__ANDROID__) {
                newValue = Math.floor(newValue);
            }
            if (newValue !== this._effectiveColWidth) {
                this._effectiveColWidth = newValue;
            }
        }

        this._innerHeight = height - this.effectivePaddingTop - this.effectivePaddingBottom;
        if (this.rowHeight) {
            let newValue = toDevicePixels(this.rowHeight, autoEffectiveRowHeight, this._innerHeight);
            if (__ANDROID__) {
                newValue = Math.floor(newValue);
            }
            if (newValue !== this._effectiveRowHeight) {
                this._effectiveRowHeight = newValue;
            }
        }
        return lastInnerWidth !== this._innerWidth || lastInnerHeight !== this._innerHeight;
    }
    public onMeasure(widthMeasureSpec: number, heightMeasureSpec: number) {
        super.onMeasure(widthMeasureSpec, heightMeasureSpec);
        this.updateInnerSize();
    }
    items: any[] | ItemsSource;

    @profile
    public _prepareItem(view: View, index: number) {
        const context = this.getItemAtIndex(index);
        if (view) {
            // we check old bindingContext to see if properties disappeared.
            // if so we set them to null for the View to update
            if (view.bindingContext && view.bindingContext !== context && typeof context === 'object') {
                Object.keys(view.bindingContext).forEach((k) => {
                    if (!context.hasOwnProperty(k)) {
                        context[k] = null;
                    }
                });
                view.bindingContext = context;
            }
        }
        return context;
    }

    @profile
    public notifyLoading(args) {
        this.notify(args);
    }

    // a refresh deferred to the end of a layout pass keeps the data that pass started with,
    // or it would be asked for items the new value does not have anymore
    _frozenItems: any;
    _replacedItems: any;
    get currentItems() {
        return this._frozenItems || this.items;
    }
    public getItemAtIndex(index: number): any {
        // will be overriden in onItemsChangedInternal
        const thisItems = this.currentItems as ItemsSource;
        return thisItems.getItem ? thisItems.getItem(index) : thisItems[index];
    }
    public isHorizontal() {
        return this.orientation === 'horizontal';
    }
    computeSpanCount() {
        let spanCount = 1;
        if (this.isHorizontal()) {
            if (this._effectiveRowHeight) {
                spanCount = Math.max(Math.floor(this._innerHeight / this._effectiveRowHeight), 1) || 1;
            }
        } else {
            if (this._effectiveColWidth) {
                spanCount = Math.max(Math.floor(this._innerWidth / this._effectiveColWidth), 1) || 1;
            }
        }
        return spanCount;
    }
    public _onRowHeightPropertyChanged(oldValue: CoreTypes.PercentLengthType, newValue: CoreTypes.PercentLengthType) {
        this.refresh();
    }
    public _onColWidthPropertyChanged(oldValue: CoreTypes.PercentLengthType, newValue: CoreTypes.PercentLengthType) {
        this.refresh();
    }
    onItemViewLoaderChanged() {}
    _itemViewLoader;

    get itemViewLoader() {
        return this._itemViewLoader;
    }
    set itemViewLoader(value) {
        if (this._itemViewLoader !== value) {
            this._itemViewLoader = value;
            this.onItemViewLoaderChanged();
        }
    }
    get padding(): string | CoreTypes.LengthType {
        return this.style.padding;
    }
    set padding(value: string | CoreTypes.LengthType) {
        this.style.padding = value;
    }

    get paddingTop(): CoreTypes.LengthType {
        return this.style.paddingTop;
    }
    set paddingTop(value: CoreTypes.LengthType) {
        this.style.paddingTop = value;
    }

    get paddingRight(): CoreTypes.LengthType {
        return this.style.paddingRight;
    }
    set paddingRight(value: CoreTypes.LengthType) {
        this.style.paddingRight = value;
    }

    get paddingBottom(): CoreTypes.LengthType {
        return this.style.paddingBottom;
    }
    set paddingBottom(value: CoreTypes.LengthType) {
        this.style.paddingBottom = value;
    }

    get paddingLeft(): CoreTypes.LengthType {
        return this.style.paddingLeft;
    }
    set paddingLeft(value: CoreTypes.LengthType) {
        this.style.paddingLeft = value;
    }
    resolveTemplateView(template) {
        return Builder.parse(template, this);
    }
    _getDefaultItemContent() {
        const lbl = new Label();
        lbl['defaultItemView'] = true;
        lbl.bind({
            targetProperty: 'text',
            sourceProperty: '$value'
        });
        return lbl;
    }
    getTemplateFromSelector(templateKey) {
        const key = templateKey.toLowerCase();
        if (this._itemTemplatesInternal.has(key)) {
            return this._itemTemplatesInternal.get(key);
        }
        return this._itemTemplatesInternal.get('default');
    }
    getViewForViewType(viewType: ListViewViewTypes, templateKey: string) {
        let newView;
        if (templateKey) {
            const template = this.getTemplateFromSelector(templateKey);
            newView = template.createView();
        }
        if (!newView && this._itemViewLoader !== undefined) {
            newView = this._itemViewLoader(templateKey);
        }
        if (newView) {
            return newView;
        }
        let templateString;
        switch (viewType) {
            case ListViewViewTypes.ItemView:
                templateString = this.itemTemplate;
                if (templateString === undefined) {
                    return undefined;
                    // return this._getDefaultItemContent();
                }
                break;
        }
        return templateString === undefined ? undefined : this.resolveTemplateView(templateString);
    }
    private _itemTemplateSelectorBindable;
    _itemTemplateSelector: Function;
    onItemTemplateSelectorChanged(oldValue, newValue) {
        if (typeof newValue === 'string') {
            if (!this._itemTemplateSelectorBindable) {
                this._itemTemplateSelectorBindable = new ProxyViewContainer();
            }
            this._itemTemplateSelectorBindable.bind({
                sourceProperty: null,
                targetProperty: 'templateKey',
                expression: newValue
            });
            this._itemTemplateSelector = function (item, index, items) {
                item['$index'] = index;
                this._itemTemplateSelectorBindable.bindingContext = item;
                return this._itemTemplateSelectorBindable.get('templateKey');
            };
        } else if (typeof newValue === 'function') {
            this._itemTemplateSelector = newValue;
        }
    }
    private _itemIdGeneratorBindable;
    // public _itemIdGenerator: (item: any, index: number, items: any) => number = (_item: any, index: number) => index;
    public _itemIdGenerator: (item: any, index: number, items: any) => number = null;

    @profile
    onItemIdGeneratorChanged(oldValue, newValue) {
        if (typeof newValue === 'string') {
            if (!this._itemIdGeneratorBindable) {
                this._itemIdGeneratorBindable = new ProxyViewContainer();
            }
            this._itemIdGeneratorBindable.bind({
                sourceProperty: null,
                targetProperty: 'itemId',
                expression: newValue
            });
            this._itemIdGenerator = function (item, index, items) {
                item['$index'] = index;
                this._itemIdGeneratorBindable.bindingContext = item;
                return this._itemIdGeneratorBindable.get('itemId');
            };
        } else if (typeof newValue === 'function') {
            this._itemIdGenerator = newValue;
        }
    }
    onTemplateAdded(t) {}
    onTemplateRemoved(key) {}
    addTemplate(key, t) {
        if (!t.key) {
            t.key = t._key;
            delete t._key;
        }
        this._itemTemplatesInternal.set(t.key.toLowerCase(), t);
        this.onTemplateAdded(t);
    }
    removeTemplate(key) {
        const didDelete = this._itemTemplatesInternal.delete(key.toLowerCase());
        if (didDelete) {
            this.onTemplateRemoved(key);
        }
    }

    @profile
    onItemTemplatesChanged(oldValue, newValue) {
        this._itemTemplatesInternal = new Map();
        if (newValue) {
            newValue.forEach((t) => {
                if (!t.key) {
                    t.key = t._key;
                    delete t._key;
                }
                this._itemTemplatesInternal.set(t.key.toLowerCase(), t);
            });
        }
        if (!this._itemTemplatesInternal.has(this._defaultTemplate.key)) {
            this._itemTemplatesInternal.set(this._defaultTemplate.key, this._defaultTemplate);
        }
    }
    onItemTemplateChanged(oldValue, newValue) {}
    // onItemTemplateSelectorPropertyChanged(oldValue, newValue) {
    //     this.onItemTemplateSelectorChanged(oldValue, newValue);
    // }

    getItemSourceAtIndex(index: number) {
        return (this.currentItems as ItemsSource).getItem(index);
    }
    getItemArrayAtIndex(index: number) {
        return this.currentItems[index];
    }
    @profile
    onItemsChanged(oldValue, newValue) {
        const getItem = newValue && (newValue as ItemsSource).getItem;
        this.isItemsSourceIn = typeof getItem === 'function';
        // we override the method to prevent the test on every getItem
        this.getItemAtIndex = this.isItemsSourceIn ? this.getItemSourceAtIndex.bind(this) : this.getItemArrayAtIndex.bind(this);
        if (oldValue instanceof Observable) {
            removeWeakEventListener(oldValue, ObservableArray.changeEvent, this.onSourceCollectionChangedInternal, this);
        }

        if (newValue instanceof Observable) {
            addWeakEventListener(newValue, ObservableArray.changeEvent, this.onSourceCollectionChangedInternal, this);
        }
        this.mLayoutReady = false;
        this.armInitialScroll();
        // refresh can defer itself: it then freezes `oldValue` until it actually runs
        this._replacedItems = oldValue;
        this.refresh();
        this._replacedItems = null;
    }
    onSpanSizeChanged = (oldValue, newValue) => {
        this.spanSize = newValue;
        this.refresh();
    };
    onItemOverlapChanged = (oldValue, newValue) => {
        this.itemOverlap = newValue;
        this.refresh();
    };
    _isDataDirty = false;
    onLoaded() {
        super.onLoaded();
        if (this._isDataDirty && this._effectiveColWidth !== undefined && this._effectiveRowHeight !== undefined) {
            this.refresh();
        }
    }
    @profile
    onSourceCollectionChanged(event: ChangedData<any>) {
        this.refresh();
    }
    @profile
    onSourceCollectionChangedInternal(event: ChangedData<any>) {
        if (this._dataUpdatesSuspended === false) {
            this.onSourceCollectionChanged(event);
            if (this.mLayoutReady && !(this.items?.length > 0)) {
                // emptied in place: nothing is laid out any more, `layoutReady` is for the next items
                this.mLayoutReady = false;
            }
        }
    }
    // onItemsChanged(oldValue, newValue) {
    //     this.onItemsChangedInternal(oldValue, newValue);
    // }

    [widthProperty.getDefault]() {
        return '100%';
    }
    [heightProperty.getDefault]() {
        return '100%';
    }
    public suspendUpdates() {
        this._dataUpdatesSuspended = true;
    }
    public updatesSuspended(): boolean {
        return this._dataUpdatesSuspended;
    }
    public resumeUpdates(refresh: boolean) {
        this._dataUpdatesSuspended = false;
        if (refresh === true) {
            this.refresh();
        }
    }
    abstract getViewForItemAtIndex(index: number): View;
    abstract startDragging(index: number);
    draggingView: View;
    _callItemReorderedEvent(oldPosition, newPosition, item) {
        const args = {
            eventName: CollectionViewBase.itemReorderedEvent,
            object: this,
            index: oldPosition,
            item,
            data: { targetIndex: newPosition },
            view: this.draggingView
        } as CollectionViewItemEventData;
        this.notify(args);
        this.draggingView = null;
    }
    _canReorderToPosition(oldPosition, newPosition, item) {
        const args = {
            returnValue: true,
            eventName: CollectionViewBase.itemReorderCheckEvent,
            object: this,
            index: oldPosition,
            item,
            data: { targetIndex: newPosition },
            view: this.draggingView
        } as CollectionViewItemEventData & { returnValue: boolean };
        this.notify(args);
        return args.returnValue;
    }
    _reorderItemInSource(oldPosition: number, newPosition: number, callEvents = true) {
        this.suspendUpdates();
        const ownerSource = this.items as any;
        const item = this.getItemAtIndex(oldPosition);
        ownerSource.splice(oldPosition, 1);
        ownerSource.splice(newPosition, 0, item);

        this.resumeUpdates(false);
        if (callEvents) {
            this._callItemReorderedEvent(oldPosition, newPosition, item);
        }
    }

    shouldMoveItemAtIndex(index: number) {
        // On iOS this also answers `collectionView:canMoveItemAtIndexPath:`. Answering yes
        // unconditionally lets UIKit install its own drag-to-reorder interaction wherever
        // `dragInteractionEnabled` is on — the default for the iPad idiom, and therefore for
        // Mac Catalyst: cells of lists that never opted into reordering lift under the pointer
        // and get reordered on drop. Both flags are checked so that enabling only
        // `reorderLongPressEnabled` keeps working (see 0fc0e91).
        if (!this.reorderEnabled && !this.reorderLongPressEnabled) {
            return false;
        }
        const item = this.getItemAtIndex(index);
        const view = (this.draggingView = this.getViewForItemAtIndex(index));
        let args = {
            returnValue: true,
            eventName: CollectionViewBase.itemReorderStartingEvent,
            object: this,
            index,
            item,
            view
        };
        this.notify(args);
        if (!args.returnValue) {
            return false;
        }
        args = {
            eventName: CollectionViewBase.itemReorderStartedEvent,
            object: this,
            index,
            item,
            view
        } as any;
        this.notify(args);
        return true;
    }
}

const defaultRowHeight: CoreTypes.LengthType = 'auto';
export const rowHeightProperty = new Property<CollectionViewBase, CoreTypes.PercentLengthType>({
    name: 'rowHeight',
    defaultValue: defaultRowHeight,
    equalityComparer: PercentLength.equals,
    valueConverter: PercentLength.parse,
    valueChanged: (target, oldValue, newValue) => {
        if (target._innerHeight !== 0) {
            target._effectiveRowHeight = PercentLength.toDevicePixels(newValue, autoEffectiveRowHeight, target._innerHeight);
            target._onRowHeightPropertyChanged(oldValue, newValue);
        }
    }
});
rowHeightProperty.register(CollectionViewBase);

const defaultColWidth: CoreTypes.PercentLengthType = { unit: '%', value: 1 };
export const colWidthProperty = new Property<CollectionViewBase, CoreTypes.PercentLengthType>({
    name: 'colWidth',
    defaultValue: defaultColWidth,
    equalityComparer: PercentLength.equals,
    valueConverter: PercentLength.parse,
    valueChanged: (target, oldValue, newValue) => {
        if (target._innerWidth !== 0) {
            target._effectiveColWidth = PercentLength.toDevicePixels(newValue, autoEffectiveColWidth, target._innerWidth);
            target._onColWidthPropertyChanged(oldValue, newValue);
        }
    }
});
colWidthProperty.register(CollectionViewBase);

const converter = makeParser<Orientation>(makeValidator('horizontal', 'vertical'));
export const orientationProperty = new Property<CollectionViewBase, Orientation>({
    name: 'orientation',
    defaultValue: 'vertical',
    affectsLayout: true,
    valueChanged: (target: CollectionViewBase, oldValue: Orientation, newValue: Orientation) => {
        target.refresh();
    },
    valueConverter: converter
});
orientationProperty.register(CollectionViewBase);

export const itemTemplateProperty = new Property<CollectionViewBase, string | Template>({
    name: 'itemTemplate',
    valueChanged(target, oldValue, newValue) {
        target.onItemTemplateChanged(oldValue, newValue);
    }
});
itemTemplateProperty.register(CollectionViewBase);

export const itemTemplatesProperty = new Property<CollectionViewBase, KeyedTemplate[]>({
    name: 'itemTemplates',
    valueConverter: (value) => {
        if (typeof value === 'string') {
            return Builder.parseMultipleTemplates(value, undefined);
        }

        return value;
    },
    valueChanged(target, oldValue, newValue) {
        target.onItemTemplatesChanged(oldValue, newValue);
    }
});
itemTemplatesProperty.register(CollectionViewBase);

export const itemTemplateSelectorProperty = new Property<CollectionViewBase, string | ((item: any, index: number, items: any) => string)>({
    name: 'itemTemplateSelector',
    defaultValue: undefined,
    valueChanged(target, oldValue, newValue) {
        target.onItemTemplateSelectorChanged(oldValue, newValue);
    }
});
itemTemplateSelectorProperty.register(CollectionViewBase);
export const itemIdGeneratorProperty = new Property<CollectionViewBase, Function>({
    name: 'itemIdGenerator',
    defaultValue: undefined,
    valueChanged(target, oldValue, newValue) {
        target.onItemIdGeneratorChanged(oldValue, newValue);
    }
});
itemIdGeneratorProperty.register(CollectionViewBase);

export const itemsProperty = new Property<CollectionViewBase, Function>({
    name: 'items',
    defaultValue: undefined,
    valueChanged(target, oldValue, newValue) {
        target.onItemsChanged(oldValue, newValue);
    }
});
itemsProperty.register(CollectionViewBase);

export const spanSizeProperty = new Property<CollectionViewBase, Function>({
    name: 'spanSize',
    defaultValue: undefined,
    valueChanged(target, oldValue, newValue) {
        target.onSpanSizeChanged(oldValue, newValue);
    }
});
spanSizeProperty.register(CollectionViewBase);

export const isScrollEnabledProperty = new Property<CollectionViewBase, boolean>({
    name: 'isScrollEnabled',
    defaultValue: true,
    valueConverter: booleanConverter
});
isScrollEnabledProperty.register(CollectionViewBase);
export const isBounceEnabledProperty = new Property<CollectionViewBase, boolean>({
    name: 'isBounceEnabled',
    defaultValue: true,
    valueConverter: booleanConverter
});
isBounceEnabledProperty.register(CollectionViewBase);
export const clipChildrenProperty = new Property<CollectionViewBase, boolean>({
    name: 'clipChildren',
    defaultValue: true,
    valueConverter: booleanConverter
});
clipChildrenProperty.register(CollectionViewBase);
export const reverseLayoutProperty = new Property<CollectionViewBase, boolean>({
    name: 'reverseLayout',
    defaultValue: false,
    valueConverter: booleanConverter
});
reverseLayoutProperty.register(CollectionViewBase);

export const loadMoreThresholdProperty = new Property<CollectionViewBase, number>({
    name: 'loadMoreThreshold',
    defaultValue: 1,
    valueConverter: (v) => parseInt(v, 10)
});
loadMoreThresholdProperty.register(CollectionViewBase);
export const reorderingEnabledProperty = new Property<CollectionViewBase, boolean>({
    name: 'reorderEnabled',
    defaultValue: false,
    valueConverter: booleanConverter
});
reorderingEnabledProperty.register(CollectionViewBase);
export const reorderLongPressEnabledProperty = new Property<CollectionViewBase, boolean>({
    name: 'reorderLongPressEnabled',
    defaultValue: false,
    valueConverter: booleanConverter
});
reorderLongPressEnabledProperty.register(CollectionViewBase);

export type WheelScrollMode = 'auto' | 'always' | 'never';
export const wheelScrollProperty = new Property<CollectionViewBase, WheelScrollMode>({
    name: 'wheelScroll',
    defaultValue: 'auto'
});
wheelScrollProperty.register(CollectionViewBase);
export const mouseDragScrollProperty = new Property<CollectionViewBase, boolean>({
    name: 'mouseDragScroll',
    defaultValue: true,
    valueConverter: booleanConverter
});
mouseDragScrollProperty.register(CollectionViewBase);

export const scrollBarIndicatorVisibleProperty = new Property<CollectionViewBase, boolean>({
    name: 'scrollBarIndicatorVisible',
    defaultValue: true,
    valueConverter: booleanConverter
});
scrollBarIndicatorVisibleProperty.register(CollectionViewBase);

export const autoReloadItemOnLayoutProperty = new Property<CollectionViewBase, boolean>({
    name: 'autoReloadItemOnLayout',
    defaultValue: false,
    valueConverter: booleanConverter
});
autoReloadItemOnLayoutProperty.register(CollectionViewBase);

export const initialScrollIndexProperty = new Property<CollectionViewBase, number>({
    name: 'initialScrollIndex',
    defaultValue: -1,
    valueConverter: (value) => parseInt(value, 10),
    valueChanged: (target: CollectionViewBase, oldValue: number, newValue: number) => {
        target.armInitialScroll();
    }
});
initialScrollIndexProperty.register(CollectionViewBase);

export const initialScrollSnapProperty = new Property<CollectionViewBase, InitialScrollSnap>({
    name: 'initialScrollSnap',
    defaultValue: SNAP_START,
    valueConverter: (value: any) => {
        if (typeof value === 'string') {
            value = /^\s*-?\d+\s*$/.test(value) ? parseInt(value, 10) : value.trim().toLowerCase();
        }
        switch (value) {
            case 'center':
            case SNAP_CENTER:
                return SNAP_CENTER;
            case 'end':
            case SNAP_END:
                return SNAP_END;
            default:
                return SNAP_START;
        }
    }
});
initialScrollSnapProperty.register(CollectionViewBase);

export const allowCssPropagationProperty = new Property<CollectionViewBase, boolean>({
    name: 'allowCssPropagation',
    defaultValue: false,
    valueConverter: booleanConverter
});
allowCssPropagationProperty.register(CollectionViewBase);

export const itemOverlapProperty = new Property<CollectionViewBase, Function>({
    name: 'itemOverlap',
    defaultValue: undefined,
    valueChanged(target, oldValue, newValue) {
        target.onItemOverlapChanged(oldValue, newValue);
    }
});
itemOverlapProperty.register(CollectionViewBase);
