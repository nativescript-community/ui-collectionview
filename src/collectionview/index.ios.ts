import {
    ChangeType,
    ChangedData,
    ContentView,
    CoreTypes,
    EventData,
    KeyedTemplate,
    Length,
    Observable,
    Property,
    ProxyViewContainer,
    TouchGestureEventData,
    Trace,
    Utils,
    View,
    ViewBase,
    booleanConverter,
    paddingBottomProperty,
    paddingLeftProperty,
    paddingRightProperty,
    paddingTopProperty,
    profile
} from '@nativescript/core';
import { Pointer } from '@nativescript/core/ui/gestures';
import {
    CollectionViewItemDisplayEventData,
    CollectionViewItemEventData,
    Orientation,
    reorderLongPressEnabledProperty,
    reorderingEnabledProperty,
    reverseLayoutProperty,
    scrollBarIndicatorVisibleProperty
} from '.';
import {
    CLog,
    CLogTypes,
    CollectionViewBase,
    ListViewViewTypes,
    clipChildrenProperty,
    isBounceEnabledProperty,
    isScrollEnabledProperty,
    itemTemplatesProperty,
    mouseDragScrollProperty,
    orientationProperty,
    wheelScrollProperty
} from './index-common';

export * from './index-common';
declare module '@nativescript/core/ui/core/view' {
    interface ViewCommon {
        isLayoutRequested: boolean;
        isLayoutRequired: boolean;
    }
}

const infinity = Utils.layout.makeMeasureSpec(0, Utils.layout.UNSPECIFIED);
const isMacCatalyst = !!NSProcessInfo.processInfo.macCatalystApp;

export enum ContentInsetAdjustmentBehavior {
    Always = UIScrollViewContentInsetAdjustmentBehavior.Always,
    Automatic = UIScrollViewContentInsetAdjustmentBehavior.Automatic,
    Never = UIScrollViewContentInsetAdjustmentBehavior.Never,
    ScrollableAxes = UIScrollViewContentInsetAdjustmentBehavior.ScrollableAxes
}

function parseContentInsetAdjustmentBehavior(value: string | number) {
    if (typeof value === 'string') {
        switch (value) {
            case 'always':
                return ContentInsetAdjustmentBehavior.Always;
            case 'never':
                return ContentInsetAdjustmentBehavior.Never;
            case 'scrollableAxes':
                return ContentInsetAdjustmentBehavior.ScrollableAxes;
            default:
            case 'automatic':
                return ContentInsetAdjustmentBehavior.Automatic;
        }
    } else {
        return value;
    }
}
export const contentInsetAdjustmentBehaviorProperty = new Property<CollectionView, ContentInsetAdjustmentBehavior>({
    name: 'contentInsetAdjustmentBehavior',
    valueConverter: parseContentInsetAdjustmentBehavior,
    defaultValue: ContentInsetAdjustmentBehavior.Automatic
});

export const estimatedItemSizeProperty = new Property<CollectionView, boolean>({
    name: 'estimatedItemSize',
    defaultValue: true,
    valueConverter: booleanConverter
});

// false: the cell of an updated item is redrawn in place instead of cross-fading
export const animateItemUpdateProperty = new Property<CollectionView, boolean>({
    name: 'animateItemUpdate',
    defaultValue: true,
    valueConverter: booleanConverter
});

export const autoSizeProperty = new Property<CollectionView, boolean>({
    name: 'autoSize',
    defaultValue: false,
    valueConverter: booleanConverter
});

export enum SnapPosition {
    START = -1, // = androidx.recyclerview.widget.LinearSmoothScroller.SNAP_TO_START,
    END = 1, // = androidx.recyclerview.widget.LinearSmoothScroller.SNAP_TO_END
    CENTER = 2
}

export class CollectionView extends CollectionViewBase {
    //TODO: remove as it needs to be added after TS 5.7 change https://github.com/microsoft/TypeScript/pull/59860
    [key: symbol]: (...args: any[]) => any | void;

    _layout: UICollectionViewLayout;
    _dataSource: CollectionViewDataSource;
    _delegate: UICollectionViewDelegateImpl | UICollectionViewDelegateFixedSizeImpl;
    private _preparingCell: boolean = false;
    private _refreshingVisible: boolean = false;
    private layoutWorkQueued = false;
    // private _sizes: number[][];
    private _map: Map<CollectionViewCell, ItemView>;
    _measureCellMap: Map<string, { cell: CollectionViewCell; view: View }>;
    _lastLayoutKey: string;

    autoSize = false;

    reorderLongPressGesture: UILongPressGestureRecognizer;
    reorderLongPressHandler: ReorderLongPressImpl;
    wheelScrollGesture: UIPanGestureRecognizer;
    wheelScrollHandler: WheelScrollImpl;
    mouseDragGesture: UIPanGestureRecognizer;
    mouseDragHandler: MouseDragScrollImpl;
    reorderStartingRow = -1;
    reorderEndingRow = -1;

    manualDragging = false;
    scrollEnabledBeforeDragging = true;
    estimatedItemSize = true;
    animateItemUpdate = true;
    draggingStartDelta: [number, number];

    nativeViewProtected: UICollectionView;
    // dragDelegate: UICollectionViewDragDelegateImpl;
    // dropDelegate: UICollectionViewDropDelegateImpl;

    constructor() {
        super();
        this._map = new Map<CollectionViewCell, View>();
        // this._sizes = new Array<number[]>();
    }

    public createNativeView() {
        let layout: UICollectionViewLayout;
        if (CollectionViewBase.layoutStyles[this.layoutStyle]) {
            layout = this._layout = CollectionViewBase.layoutStyles[this.layoutStyle].createLayout(this);
        } else {
            layout = this._layout = UICollectionViewFlowLayoutImpl.initWithOwner(this);
            // layout = this._layout = UICollectionViewFlowLayout.new();
        }
        if (layout instanceof UICollectionViewFlowLayout) {
            layout.minimumLineSpacing = 0;
            layout.minimumInteritemSpacing = 0;
        }
        // const view = UICollectionViewImpl.initWithFrameCollectionViewLayout(CGRectMake(0, 0, 0, 0), layout) as UICollectionViewImpl;

        const view = (isMacCatalyst ? UICollectionViewCatalystImpl : UICollectionViewImpl).initWithOwner(this, layout);
        view.backgroundColor = UIColor.clearColor;
        this._itemTemplatesInternal.forEach((t) => {
            view.registerClassForCellWithReuseIdentifier(CollectionViewCell.class(), t.key.toLowerCase());
        });
        view.autoresizesSubviews = false;
        view.autoresizingMask = UIViewAutoresizing.None;
        this.lastContentOffset = view.contentOffset;

        return view;
    }

    onTemplateAdded(t) {
        super.onTemplateAdded(t);
        if (this.nativeViewProtected) {
            this.nativeViewProtected.registerClassForCellWithReuseIdentifier(CollectionViewCell.class(), t.key.toLowerCase());
        }
    }

    public initNativeView() {
        super.initNativeView();

        const nativeView = this.nativeViewProtected;
        this._dataSource = CollectionViewDataSource.initWithOwner(this);
        nativeView.dataSource = this._dataSource;

        // this.dragDelegate = nativeView.dragDelegate = UICollectionViewDragDelegateImpl.initWithOwner(this);
        // this.dropDelegate = nativeView.dropDelegate = UICollectionViewDropDelegateImpl.initWithOwner(this);

        // delegate will be set in first onLayout because we need computed _effectiveColWidth and _effectiveRowHeight

        this._measureCellMap = new Map<string, { cell: CollectionViewCell; view: View }>();

        // waterfall requires the delegate to be set as soon as possible
        // but default delegates need _effectiveRowHeight and _effectiveColWidth
        // so we need to wait
        const layoutStyle = CollectionViewBase.layoutStyles[this.layoutStyle];
        if (layoutStyle && layoutStyle.createDelegate) {
            this._delegate = layoutStyle.createDelegate(this);
            this.nativeViewProtected.delegate = this._delegate;
        } else if (this.autoSize) {
            this._delegate = UICollectionViewDelegateImpl.initWithOwner(this);
            this.nativeViewProtected.delegate = this._delegate;
        }

        // UIKit's own drag-to-reorder is on by default on Mac Catalyst: it starts from anywhere on a movable
        // cell and never reaches handleReorderEnd (no itemReordered). Reordering goes through
        // startDragging / reorderLongPress, as on iOS.
        if (isMacCatalyst) {
            nativeView.dragInteractionEnabled = false;
        }

        this._setNativeClipToBounds();
        // property defaults never go through setNative
        this.updateMouseDragScroll(this.mouseDragScroll);
    }

    public disposeNativeView() {
        if (Trace.isEnabled()) {
            CLog(CLogTypes.log, 'disposeNativeView');
        }
        const nativeView = this.nativeViewProtected;
        nativeView.delegate = null;
        // nativeView.dragDelegate = null;
        // nativeView.dropDelegate = null;
        this._delegate = null;
        nativeView.dataSource = null;
        this._dataSource = null;
        this._layout = null;
        this.reorderLongPressHandler = null;
        this.reorderLongPressGesture = null;
        this.wheelScrollHandler = null;
        this.wheelScrollGesture = null;
        this.mouseDragHandler = null;
        this.mouseDragGesture = null;
        this.clearRealizedCells();
        super.disposeNativeView();
    }

    // _onSizeChanged() {
    //     super._onSizeChanged();
    //     this.onSizeChanged(this.getMeasuredWidth(), this.getMeasuredHeight());
    // }

    get _childrenCount(): number {
        return this._map.size;
    }
    onLoaded() {
        super.onLoaded();
        // if some items were updated while unloaded they wont re layout
        // after this (because we are not a Layout view).
        // We dont use refreshVisibleItems as reloading the cells (on each app resume)
        // makes a reused cell show for a moment the image of its previous item
        this.relayoutVisibleItems();
    }
    eachChild(callback: (child: ViewBase) => boolean) {
        // used for css updates (like theme change)
        this._map.forEach((view) => {
            if (view.parent instanceof CollectionView) {
                callback(view);
            } else {
                // in some cases (like item is unloaded from another place (like angular) view.parent becomes undefined)
                if (view.parent) {
                    callback(view.parent);
                }
            }
        });
        // we need to call on measure cells too
        // otherwise they would not get notified of some css changes
        // like fontScale change
        this._measureCellMap?.forEach((view) => {
            callback(view.view);
        });
    }

    async eachChildAsync(callback) {
        // used for css updates (like theme change)
        const children = [...this._map.values()];
        for (let index = 0; index < children.length; index++) {
            const view = children[index];
            if (view.parent instanceof CollectionView) {
                await callback(view);
            } else {
                // in some cases (like item is unloaded from another place (like angular) view.parent becomes undefined)
                if (view.parent) {
                    await callback(view.parent);
                }
            }
        }
    }
    public getViewForItemAtIndex(index: number): View {
        let result: View;
        if (this.nativeViewProtected) {
            // when the collectionview is not loaded anymore, cellForItemAtIndexPath wont return
            // then we use our cached map to get the view
            const cell = this.nativeViewProtected.cellForItemAtIndexPath(NSIndexPath.indexPathForRowInSection(index, 0)) as CollectionViewCell;
            if (cell) {
                return cell?.view;
            } else {
                for (const [cell, view] of this._map) {
                    if (cell.currentIndex === index) {
                        return view;
                    }
                }
            }
        }

        return result;
    }
    public startDragging(index: number, pointer?: Pointer) {
        if (this.reorderEnabled && this.nativeViewProtected) {
            this.manualDragging = true;
            this.draggingStartDelta = null;
            if (pointer) {
                const view = this.getViewForItemAtIndex(index);
                if (view) {
                    const size = view.nativeViewProtected.bounds.size;
                    const point = (pointer.ios as UITouch).locationInView(view.nativeViewProtected);
                    this.draggingStartDelta = [point.x - size.width / 2, point.y - size.height / 2];
                }
            }
            this.nativeViewProtected.beginInteractiveMovementForItemAtIndexPath(NSIndexPath.indexPathForRowInSection(index, 0));
            this.scrollEnabledBeforeDragging = this.isScrollEnabled;
            this.nativeViewProtected.scrollEnabled = false;
        }
    }
    onReorderingTouch(event: TouchGestureEventData) {
        if (!this.manualDragging) {
            return;
        }
        const collectionView = this.nativeViewProtected;
        const pointer = event.getActivePointers()[0];
        switch (event.action) {
            case 'move':
                let x = pointer.getX();
                let y = pointer.getY();
                if (this.draggingStartDelta) {
                    x -= this.draggingStartDelta[0];
                    y -= this.draggingStartDelta[1];
                }
                collectionView.updateInteractiveMovementTargetPosition(CGPointMake(x, y));
                break;
            case 'up':
                this.manualDragging = false;
                collectionView && collectionView.endInteractiveMovement();
                this.nativeViewProtected.scrollEnabled = this.scrollEnabledBeforeDragging;
                this.handleReorderEnd();
                break;
            case 'cancel':
                this.manualDragging = false;
                collectionView && collectionView.cancelInteractiveMovement();
                this.nativeViewProtected.scrollEnabled = this.scrollEnabledBeforeDragging;
                this.handleReorderEnd();
                break;
        }
    }
    handleReorderEnd() {
        if (!this.draggingStartDelta) {
            return;
        }
        // we call all events from here because the delegate
        // does not handle the case start dragging => cancel or
        // start dragging => end over the same item
        if (!this.reorderEndingRow) {
            this.reorderEndingRow = this.reorderStartingRow;
        }
        const item = this.getItemAtIndex(this.reorderStartingRow);
        this._callItemReorderedEvent(this.reorderStartingRow, this.reorderEndingRow, item);
        this.reorderEndingRow = -1;
        this.reorderEndingRow = -1;
        this.draggingStartDelta = null;
    }
    onReorderLongPress(gesture: UILongPressGestureRecognizer) {
        const collectionView = this.nativeViewProtected;
        if (!collectionView) {
            return;
        }
        switch (gesture.state) {
            case UIGestureRecognizerState.Began: {
                let point = gesture.locationInView(collectionView);
                const selectedIndexPath = collectionView.indexPathForItemAtPoint(point);
                if (selectedIndexPath) {
                    const view = this.getViewForItemAtIndex(selectedIndexPath.row);
                    if (view) {
                        const size = view.nativeViewProtected.bounds.size;
                        point = gesture.locationInView(view.nativeViewProtected);
                        this.draggingStartDelta = [point.x - size.width / 2, point.y - size.height / 2];
                    }
                    collectionView.beginInteractiveMovementForItemAtIndexPath(selectedIndexPath);
                } else {
                    // disable and enable to cancel the current gesture
                    gesture.enabled = false;
                    gesture.enabled = true;
                }

                break;
            }
            case UIGestureRecognizerState.Changed: {
                const point = gesture.locationInView(collectionView);
                let x = point.x;
                let y = point.y;
                if (this.draggingStartDelta) {
                    x -= this.draggingStartDelta[0];
                    y -= this.draggingStartDelta[1];
                }
                collectionView.updateInteractiveMovementTargetPosition(CGPointMake(x, y));
                break;
            }
            case UIGestureRecognizerState.Ended:
                collectionView.endInteractiveMovement();
                this.handleReorderEnd();
                break;
            default:
                collectionView.cancelInteractiveMovement();
                this.handleReorderEnd();
                break;
        }
    }

    [contentInsetAdjustmentBehaviorProperty.setNative](value: ContentInsetAdjustmentBehavior) {
        this.nativeViewProtected.contentInsetAdjustmentBehavior = value as any;
    }

    [paddingTopProperty.setNative](value: CoreTypes.LengthType) {
        this._setPadding({ top: Utils.layout.toDeviceIndependentPixels(this.effectivePaddingTop) });
    }

    [paddingRightProperty.setNative](value: CoreTypes.LengthType) {
        this._setPadding({ right: Utils.layout.toDeviceIndependentPixels(this.effectivePaddingRight) });
    }

    [paddingBottomProperty.setNative](value: CoreTypes.LengthType) {
        this._setPadding({ bottom: Utils.layout.toDeviceIndependentPixels(this.effectivePaddingBottom) });
    }

    [paddingLeftProperty.setNative](value: CoreTypes.LengthType) {
        this._setPadding({ left: Utils.layout.toDeviceIndependentPixels(this.effectivePaddingLeft) });
    }

    [orientationProperty.setNative](value: Orientation) {
        const layout = this._layout;
        if (layout instanceof UICollectionViewFlowLayout) {
            if (value === 'horizontal') {
                layout.scrollDirection = UICollectionViewScrollDirection.Horizontal;
            } else {
                layout.scrollDirection = UICollectionViewScrollDirection.Vertical;
            }
        }
        this.updateScrollBarVisibility(this.scrollBarIndicatorVisible);
        this.updateWheelScroll(value === 'horizontal');
    }
    // a mouse wheel only sends vertical deltas, which a horizontal scroll view ignores on Mac Catalyst
    protected updateWheelScroll(horizontal: boolean = this.orientation === 'horizontal') {
        if (!isMacCatalyst) {
            return;
        }
        const enabled = horizontal && this.wheelScroll !== 'never';
        if (enabled && !this.wheelScrollGesture) {
            this.wheelScrollHandler = WheelScrollImpl.initWithOwner(new WeakRef(this));
            const gesture = UIPanGestureRecognizer.alloc().initWithTargetAction(this.wheelScrollHandler, 'scroll');
            gesture.delegate = this.wheelScrollHandler;
            gesture.allowedScrollTypesMask = UIScrollTypeMask.All;
            // scroll events only, touches keep the native pan
            gesture.maximumNumberOfTouches = 0;
            this.nativeViewProtected.addGestureRecognizer(gesture);
            this.wheelScrollGesture = gesture;
        }
        if (this.wheelScrollGesture) {
            this.wheelScrollGesture.enabled = enabled;
        }
    }
    [wheelScrollProperty.setNative]() {
        this.updateWheelScroll();
    }
    // the native pan of a scroll view ignores the mouse on Mac Catalyst: click+drag needs its own recognizer
    protected updateMouseDragScroll(enabled: boolean) {
        if (!isMacCatalyst) {
            return;
        }
        if (enabled && !this.mouseDragGesture) {
            this.mouseDragHandler = MouseDragScrollImpl.initWithOwner(new WeakRef(this));
            const gesture = UIPanGestureRecognizer.alloc().initWithTargetAction(this.mouseDragHandler, 'drag');
            gesture.delegate = this.mouseDragHandler;
            gesture.maximumNumberOfTouches = 1;
            this.nativeViewProtected.addGestureRecognizer(gesture);
            this.mouseDragGesture = gesture;
        }
        if (this.mouseDragGesture) {
            this.mouseDragGesture.enabled = enabled;
        }
    }
    [mouseDragScrollProperty.setNative](value: boolean) {
        this.updateMouseDragScroll(value);
    }
    // true when a parent scroll view could use a vertical wheel scroll
    hasVerticalScrollableAncestor() {
        let ancestor = this.nativeViewProtected.superview;
        while (ancestor) {
            if (ancestor instanceof UIScrollView && ancestor.scrollEnabled) {
                const inset = ancestor.adjustedContentInset;
                if (ancestor.contentSize.height + inset.top + inset.bottom > ancestor.bounds.size.height) {
                    return true;
                }
            }
            ancestor = ancestor.superview;
        }
        return false;
    }
    onWheelScroll(recognizer: UIPanGestureRecognizer) {
        const view = this.nativeViewProtected;
        const translation = recognizer.translationInView(view);
        recognizer.setTranslationInView(CGPointZero, view);
        this.scrollBy(-translation.y);
    }
    onMouseDragScroll(recognizer: UIPanGestureRecognizer) {
        const view = this.nativeViewProtected;
        const translation = recognizer.translationInView(view);
        recognizer.setTranslationInView(CGPointZero, view);
        this.scrollBy(-(this.isHorizontal() ? translation.x : translation.y));
    }
    // scrolls along the scroll direction, without going past the content
    protected scrollBy(delta: number) {
        const view = this.nativeViewProtected;
        const inset = view.adjustedContentInset;
        if (this.isHorizontal()) {
            const minX = -inset.left;
            const maxX = Math.max(view.contentSize.width + inset.right - view.bounds.size.width, minX);
            view.contentOffset = CGPointMake(Math.min(Math.max(view.contentOffset.x + delta, minX), maxX), view.contentOffset.y);
        } else {
            const minY = -inset.top;
            const maxY = Math.max(view.contentSize.height + inset.bottom - view.bounds.size.height, minY);
            view.contentOffset = CGPointMake(view.contentOffset.x, Math.min(Math.max(view.contentOffset.y + delta, minY), maxY));
        }
    }
    [isScrollEnabledProperty.setNative](value: boolean) {
        this.nativeViewProtected.scrollEnabled = value;
        this.scrollEnabledBeforeDragging = value;
    }
    [clipChildrenProperty.setNative](value: boolean) {
        const cells = this.nativeViewProtected.visibleCells;
        for (let index = 0; index < cells.count; index++) {
            cells.objectAtIndex(index).clipsToBounds = value;
        }
    }

    [isBounceEnabledProperty.setNative](value: boolean) {
        this.nativeViewProtected.bounces = value;
        // this.nativeViewProtected.alwaysBounceHorizontal = value;
    }

    [itemTemplatesProperty.getDefault](): KeyedTemplate[] {
        return null;
    }
    [reverseLayoutProperty.setNative](value: boolean) {
        this.nativeViewProtected.transform = value ? CGAffineTransformMakeRotation(-Math.PI) : null;
    }
    [reorderLongPressEnabledProperty.setNative](value: boolean) {
        if (value) {
            if (!this.reorderLongPressGesture) {
                this.reorderLongPressHandler = ReorderLongPressImpl.initWithOwner(new WeakRef(this));
                this.reorderLongPressGesture = UILongPressGestureRecognizer.alloc().initWithTargetAction(this.reorderLongPressHandler, 'longPress');
                this.nativeViewProtected.addGestureRecognizer(this.reorderLongPressGesture);
            } else {
                this.reorderLongPressGesture.enabled = true;
            }
        } else {
            if (this.reorderLongPressGesture) {
                this.reorderLongPressGesture.enabled = false;
            }
        }
    }
    [reorderingEnabledProperty.setNative](value: boolean) {
        if (value) {
            this.on('touch', this.onReorderingTouch, this);
        } else {
            this.off('touch', this.onReorderingTouch, this);
        }
    }
    [scrollBarIndicatorVisibleProperty.getDefault](): boolean {
        return true;
    }
    [scrollBarIndicatorVisibleProperty.setNative](value: boolean) {
        this.updateScrollBarVisibility(value);
    }
    protected updateScrollBarVisibility(value) {
        if (!this.nativeViewProtected) {
            return;
        }
        if (this.orientation === 'horizontal') {
            this.nativeViewProtected.showsHorizontalScrollIndicator = value;
        } else {
            this.nativeViewProtected.showsVerticalScrollIndicator = value;
        }
    }
    public eachChildView(callback: (child: View) => boolean): void {
        this._map.forEach((view, key) => {
            callback(view);
        });
    }
    public onLayout(left: number, top: number, right: number, bottom: number) {
        super.onLayout(left, top, right, bottom);

        const layoutView = this.nativeViewProtected?.collectionViewLayout;
        if (!layoutView) {
            return;
        }
        const p = CollectionViewBase.plugins[this.layoutStyle];
        if (p && p.onLayout) {
            p.onLayout(this, left, top, right, bottom);
        }
        this.plugins.forEach((k) => {
            const p = CollectionViewBase.plugins[k];
            p.onLayout && p.onLayout(this, left, top, right, bottom);
        });

        this.setupLayout();
    }

    /** Gives the list its delegate and the items: needs the size of the list, known once it is measured. */
    private setupLayout() {
        if (!this._delegate) {
            const layoutStyle = CollectionViewBase.layoutStyles[this.layoutStyle];
            if (layoutStyle && layoutStyle.createDelegate) {
                this._delegate = layoutStyle.createDelegate(this);
            } else {
                // if we use fixed col and row size we want a delegate
                // without collectionViewLayoutSizeForItemAtIndexPath
                // because it is not needed and faster
                if (this._effectiveColWidth && this._effectiveRowHeight && (!this._templateRowHeights || this._templateRowHeights.size === 0)) {
                    this._delegate = UICollectionViewDelegateFixedSizeImpl.initWithOwner(this);
                } else {
                    this._delegate = UICollectionViewDelegateImpl.initWithOwner(this);
                }
            }
            // this._delegate._owner = new WeakRef(this);
            this.nativeViewProtected.delegate = this._delegate;
        }
        this.updateRowColSize();

        // there is no need to call refresh if it was triggered before with same size.
        // this refresh is just to handle size change
        const layoutKey = this._innerWidth + '_' + this._innerHeight;
        if (this._lastLayoutKey !== layoutKey) {
            this.refresh();
        }
    }

    public onMeasure(widthMeasureSpec: number, heightMeasureSpec: number) {
        super.onMeasure(widthMeasureSpec, heightMeasureSpec);
        // measured after it was loaded but not laid out by NativeScript (a tab of a Mac Catalyst window): `onLayout` never comes, and without it the list has neither its delegate nor its items
        if (this.isLoaded && !this._lastLayoutKey && this._innerWidth > 0 && this._innerHeight > 0 && this.nativeViewProtected?.collectionViewLayout) {
            this.setupLayout();
        }
    }

    updateRowColSize() {
        const layoutView = this.nativeViewProtected?.collectionViewLayout;
        if (layoutView instanceof UICollectionViewFlowLayout) {
            if (this._effectiveRowHeight && this._effectiveColWidth && (!this._templateRowHeights || this._templateRowHeights.size === 0)) {
                layoutView.itemSize = CGSizeMake(Utils.layout.toDeviceIndependentPixels(this._effectiveColWidth), Utils.layout.toDeviceIndependentPixels(this._effectiveRowHeight));
            } else if (this.estimatedItemSize && !this.autoSize) {
                // an estimate with a zero side (no fixed row height) makes UIKit center a lone cell: the delegate gives the sizes anyway
                const width = Utils.layout.toDeviceIndependentPixels(this._effectiveColWidth);
                const height = Utils.layout.toDeviceIndependentPixels(this._effectiveRowHeight);
                layoutView.estimatedItemSize = width && height ? CGSizeMake(width, height) : CGSizeZero;
            }
            layoutView.invalidateLayout();
        }
    }

    _onRowHeightPropertyChanged(oldValue, newValue) {
        this.updateRowColSize();
        this.refresh();
    }
    _onColWidthPropertyChanged(oldValue, newValue) {
        this.updateRowColSize();
        this.refresh();
    }

    public isHorizontal() {
        return this.orientation === 'horizontal';
    }

    public clearCachedSize(...indexes: number[]) {
        const sizes: NSMutableArray<NSValue> = this._delegate instanceof UICollectionViewDelegateImpl ? this._delegate.cachedSizes : null;
        if (sizes) {
            indexes.forEach((index) => {
                if (index < sizes.count) {
                    sizes.replaceObjectAtIndexWithObject(index, NSValue.valueWithCGSize(CGSizeZero));
                }
            });
        }
    }
    public getItemOverlapOffsets() {
        const count = this.items?.length || 0;
        const offsets: { x: number; y: number }[] = [];
        let currentDeltaX = 0;
        let currentDeltaY = 0;
        for (let row = 0; row < count; row++) {
            const itemOverlap = this.itemOverlap(this.getItemAtIndex(row), row);
            currentDeltaX += Utils.layout.toDeviceIndependentPixels(Length.toDevicePixels(itemOverlap[1], 0) + Length.toDevicePixels(itemOverlap[3], 0));
            currentDeltaY += Utils.layout.toDeviceIndependentPixels(Length.toDevicePixels(itemOverlap[0], 0) + Length.toDevicePixels(itemOverlap[2], 0));
            offsets.push({ x: currentDeltaX, y: currentDeltaY });
        }
        return offsets;
    }

    public onSourceCollectionChanged(event: ChangedData<any>) {
        const view = this.nativeViewProtected;
        if (!this.isLoaded) {
            this._isDataDirty = true;
            return;
        }
        if (!view || this._dataUpdatesSuspended || !this._lastLayoutKey) {
            return;
        }
        if (Trace.isEnabled()) {
            CLog(CLogTypes.log, 'onItemsChanged', ChangeType.Update, event.action, event.index, event.addedCount, event.removed && event.removed.length);
        }

        // we need to clear stored cell sizes and it wont be correct anymore
        // this.clearCellSize();

        const sizes: NSMutableArray<NSValue> = this._delegate instanceof UICollectionViewDelegateImpl ? this._delegate.cachedSizes : null;
        const performBatchUpdatesCompletion = (c) => {
            // if we are not "presented" (viewController hidden) then performBatchUpdatesCompletion would crash
            const viewIsLoaded = !!this.page?.viewController ? !!this.page.viewController.view.window : true;
            if (viewIsLoaded) {
                view.performBatchUpdatesCompletion(c, null);
            } else {
                this.refresh();
            }
        };

        switch (event.action) {
            case ChangeType.Delete: {
                const indexes = NSMutableArray.new<NSIndexPath>();
                for (let index = 0; index < event.addedCount; index++) {
                    indexes.addObject(NSIndexPath.indexPathForRowInSection(event.index + index, 0));
                    if (sizes) {
                        sizes.removeObjectAtIndex(event.index);
                    }
                }
                // this._sizes.splice(event.index, event.addedCount);
                this.unbindUnusedCells(event.removed);
                if (Trace.isEnabled()) {
                    CLog(CLogTypes.info, 'deleteItemsAtIndexPaths', indexes.count);
                }
                performBatchUpdatesCompletion(() => {
                    view.deleteItemsAtIndexPaths(indexes);
                });
                return;
            }
            case ChangeType.Update: {
                const indexes = NSMutableArray.new<NSIndexPath>();
                indexes.addObject(NSIndexPath.indexPathForRowInSection(event.index, 0));
                if (sizes && event.index < sizes.count) {
                    sizes.replaceObjectAtIndexWithObject(event.index, NSValue.valueWithCGSize(CGSizeZero));
                }
                // this._sizes[event.index] = null;
                if (Trace.isEnabled()) {
                    CLog(CLogTypes.info, 'reloadItemsAtIndexPaths', event.index, indexes.count);
                }

                const reload = () =>
                    performBatchUpdatesCompletion(() => {
                        view.reloadItemsAtIndexPaths(indexes);
                    });
                if (this.animateItemUpdate) {
                    reload();
                } else {
                    UIView.performWithoutAnimation(reload);
                }
                return;
            }
            case ChangeType.Add: {
                const indexes = NSMutableArray.new<NSIndexPath>();
                for (let index = 0; index < event.addedCount; index++) {
                    indexes.addObject(NSIndexPath.indexPathForRowInSection(event.index + index, 0));
                    if (sizes && event.index < sizes.count) {
                        sizes.insertObjectAtIndex(NSValue.valueWithCGSize(CGSizeZero), event.index);
                    }
                    // this._sizes.splice(index, 0, null);
                }
                if (Trace.isEnabled()) {
                    CLog(CLogTypes.info, 'insertItemsAtIndexPaths', indexes.count);
                }
                performBatchUpdatesCompletion(() => {
                    view.insertItemsAtIndexPaths(indexes);
                });
                return;
            }
            case ChangeType.Splice: {
                performBatchUpdatesCompletion(() => {
                    const added = event.addedCount;
                    const removed = (event.removed && event.removed.length) || 0;
                    if (added > 0 && added === removed) {
                        const indexes = NSMutableArray.new<NSIndexPath>();
                        for (let index = 0; index < added; index++) {
                            indexes.addObject(NSIndexPath.indexPathForRowInSection(event.index + index, 0));
                            if (sizes && event.index + index < sizes.count) {
                                sizes.replaceObjectAtIndexWithObject(event.index + index, NSValue.valueWithCGSize(CGSizeZero));
                            }
                            // this._sizes[event.index + index] = null;
                        }
                        if (this.animateItemUpdate) {
                            view.reloadItemsAtIndexPaths(indexes);
                        } else {
                            UIView.performWithoutAnimation(() => view.reloadItemsAtIndexPaths(indexes));
                        }
                    } else {
                        if (event.removed && event.removed.length > 0) {
                            const indexes = NSMutableArray.new<NSIndexPath>();
                            for (let index = 0; index < event.removed.length; index++) {
                                indexes.addObject(NSIndexPath.indexPathForItemInSection(event.index + index, 0));
                                if (sizes && event.index < sizes.count) {
                                    sizes.removeObjectAtIndex(event.index);
                                }
                            }
                            // this._sizes.splice(event.index, event.removed.length);
                            this.unbindUnusedCells(event.removed);
                            if (Trace.isEnabled()) {
                                CLog(CLogTypes.info, 'deleteItemsAtIndexPaths', indexes.count);
                            }
                            view.deleteItemsAtIndexPaths(indexes);
                        }
                        if (event.addedCount > 0) {
                            const indexes = NSMutableArray.alloc<NSIndexPath>().init();
                            for (let index = 0; index < event.addedCount; index++) {
                                indexes.addObject(NSIndexPath.indexPathForItemInSection(event.index + index, 0));
                                if (sizes && event.index < sizes.count) {
                                    sizes.insertObjectAtIndex(NSValue.valueWithCGSize(CGSizeZero), event.index);
                                }
                                // this._sizes.splice(event.index, 0, null);
                            }
                            if (Trace.isEnabled()) {
                                CLog(CLogTypes.info, 'insertItemsAtIndexPaths', indexes.count);
                            }
                            view.insertItemsAtIndexPaths(indexes);
                        }
                    }
                    // view.collectionViewLayout.invalidateLayout();
                });
                return;
            }
        }
        this.refresh();
    }

    onItemTemplatesChanged(oldValue, newValue) {
        super.onItemTemplatesChanged(oldValue, newValue);
        if (!this.nativeViewProtected) {
            return;
        }
        const view = this.nativeViewProtected;
        this._itemTemplatesInternal.forEach((t) => {
            view.registerClassForCellWithReuseIdentifier(CollectionViewCell.class(), t.key.toLowerCase());
        });
    }

    private unbindUnusedCells(removedDataItems) {
        this._map.forEach((view, nativeView, map) => {
            if (!view || !view.bindingContext) {
                return;
            }
            if (removedDataItems.indexOf(view.bindingContext) !== -1) {
                view.bindingContext = undefined;
            }
        }, this);
    }

    private clearCachedSizes(indexPaths: NSArray<NSIndexPath>) {
        const sizes: NSMutableArray<NSValue> = this._delegate instanceof UICollectionViewDelegateImpl ? this._delegate.cachedSizes : null;
        if (sizes) {
            Array.from<NSIndexPath>(indexPaths).forEach((value) => {
                if (value.row < sizes.count) {
                    sizes.replaceObjectAtIndexWithObject(value.row, NSValue.valueWithCGSize(CGSizeZero));
                }
            });
        }
    }

    // lays the visible cells out again where they are: unlike refreshVisibleItems the cells are not swapped
    private relayoutVisibleItems() {
        const view = this.nativeViewProtected;
        if (!view || view.indexPathsForVisibleItems.count <= 0) {
            return;
        }
        this.clearCachedSizes(view.indexPathsForVisibleItems);
        Array.from<UICollectionViewCell>(view.visibleCells).forEach((cell) => cell.contentView.subviews.objectAtIndex(0)?.setNeedsLayout());
        view.collectionViewLayout.invalidateLayout();
    }

    refreshVisibleItems() {
        const view = this.nativeViewProtected;
        if (!view) {
            return;
        }
        this._refreshingVisible = true;
        const visibles = view.indexPathsForVisibleItems;
        if (visibles.count <= 0) {
            return;
        }
        this.clearCachedSizes(visibles);

        UIView.performWithoutAnimation(() => {
            view.performBatchUpdatesCompletion(
                () => {
                    view.reloadItemsAtIndexPaths(visibles);
                },
                () => {
                    this._refreshingVisible = false;
                }
            );
        });
    }
    public isItemAtIndexVisible(itemIndex: number): boolean {
        const view = this.nativeViewProtected;
        if (!view) {
            return false;
        }
        const indexes: NSIndexPath[] = Array.from(view.indexPathsForVisibleItems);

        return indexes.some((visIndex) => visIndex.row === itemIndex);
    }
    public findFirstVisibleItemIndex() {
        const view = this.nativeViewProtected;
        if (!view) {
            return -1;
        }

        return this.getRowIndexPath(view)[0] ?? -1;
    }
    public findLastVisibleItemIndex() {
        const view = this.nativeViewProtected;
        if (!view) {
            return -1;
        }
        return this.getRowIndexPath(view).at(-1) ?? -1;
    }

    private getRowIndexPath(view: UICollectionView) {
        return Array.from<NSIndexPath>(view.indexPathsForVisibleItems)
            .map((e) => e.row)
            .sort((a, b) => a - b);
    }

    @profile
    public refresh() {
        if (!this.isLoaded || !this.nativeView) {
            this._isDataDirty = true;
            return;
        }
        this._isDataDirty = false;
        this._lastLayoutKey = this._innerWidth + '_' + this._innerHeight;
        if (Trace.isEnabled()) {
            CLog(CLogTypes.info, 'refresh');
        }
        // we need to clear stored cell sizes and it wont be correct anymore
        // this.clearCellSize();
        const sizes: NSMutableArray<NSValue> = this._delegate instanceof UICollectionViewDelegateImpl ? this._delegate.cachedSizes : null;
        if (sizes) {
            sizes.removeAllObjects();
        }

        // clear bindingContext when it is not observable because otherwise bindings to items won't reevaluate
        this._map.forEach((view, nativeView, map) => {
            if (!(view.bindingContext instanceof Observable)) {
                view.bindingContext = null;
            }
        });

        this.nativeViewProtected.reloadData();
        this.notify({ eventName: CollectionViewBase.dataPopulatedEvent });
    }
    //@ts-ignore
    get scrollOffset() {
        const view = this.nativeViewProtected;
        return (this.isHorizontal() ? view?.contentOffset.x : view?.contentOffset.y) || 0;
    }
    get verticalOffsetX() {
        return this.nativeViewProtected?.contentOffset.x || 0;
    }
    get verticalOffsetY() {
        return this.nativeViewProtected?.contentOffset.y || 0;
    }
    /** Before the items are laid out the scroll is kept and applied, without animation, when they are. */
    public scrollToIndex(index: number, animated: boolean = true, snap: SnapPosition = SnapPosition.START) {
        if (this.deferScrollToIndex(index, snap)) {
            return;
        }
        const nativeView = this.nativeViewProtected;
        if (!nativeView) {
            return;
        }
        const nbItems = nativeView.numberOfSections > 0 ? nativeView.numberOfItemsInSection(0) : 0;
        if (nbItems > 0 && index < nbItems) {
            if (index === 0 && snap === SnapPosition.START) {
                // the padding at the start is part of the content: the first item goes to its place under it, not to the edge
                const inset = nativeView.adjustedContentInset;
                const { x, y } = nativeView.contentOffset;
                nativeView.setContentOffsetAnimated(this.orientation === 'vertical' ? CGPointMake(x, -inset.top) : CGPointMake(-inset.left, y), animated);
                return;
            }
            let scrollPosition = UICollectionViewScrollPosition.Top;
            if (this.orientation === 'vertical') {
                scrollPosition =
                    snap === SnapPosition.CENTER
                        ? UICollectionViewScrollPosition.CenteredVertically
                        : snap === SnapPosition.START
                          ? UICollectionViewScrollPosition.Top
                          : UICollectionViewScrollPosition.Bottom;
            } else {
                scrollPosition =
                    snap === SnapPosition.CENTER
                        ? UICollectionViewScrollPosition.CenteredHorizontally
                        : snap === SnapPosition.START
                          ? UICollectionViewScrollPosition.Left
                          : UICollectionViewScrollPosition.Right;
            }
            nativeView.scrollToItemAtIndexPathAtScrollPositionAnimated(NSIndexPath.indexPathForItemInSection(index, 0), scrollPosition, animated);
        }
    }

    scrollToOffset(value, animated) {
        const view = this.nativeViewProtected;
        if (view && this.isScrollEnabled) {
            const { height, width } = view.bounds.size;
            let rect: CGRect;
            if (this.orientation === 'vertical') {
                rect = CGRectMake(0, value, width, height);
            } else {
                rect = CGRectMake(value, 0, width, height);
            }
            if (rect) {
                view.scrollRectToVisibleAnimated(rect, animated);
            }
        }
    }

    public requestLayout(): void {
        // When preparing cell don't call super - no need to invalidate our measure when cell desiredSize is changed.
        if (!this._preparingCell) {
            super.requestLayout();
        }
    }

    public _setNativeClipToBounds() {
        this.nativeView.clipsToBounds = true;
    }
    notifyForItemAtIndex(eventName: string, view: View, index: number, bindingContext?, native?: any) {
        const args = { eventName, object: this, index, view, ios: native, bindingContext };
        this.notify(args);
        return args as any;
    }
    _getItemTemplateType(indexPath) {
        const selector = this._itemTemplateSelector;
        let type = this._defaultTemplate.key;
        if (selector) {
            type = selector.call(this, this.getItemAtIndex(indexPath.item), indexPath.item, this.items);
        }
        const result = typeof type === 'string' ? type.toLowerCase() : type;
        if (this._itemTemplatesInternal.has(result)) {
            return result;
        }
        return 'default';
    }
    getItemTemplateContent(index, templateType) {
        return this.getViewForViewType(ListViewViewTypes.ItemView, templateType);
    }
    public _prepareCell(cell: CollectionViewCell, indexPath: NSIndexPath, templateType: string, notForCellSizeComp = true) {
        let cellSize: [number, number];
        try {
            this._preparingCell = true;
            const firstRender = !cell.view;
            let view = cell.view;
            const index = indexPath.row;
            if (!view) {
                view = this.getItemTemplateContent(index, templateType);
            }
            const bindingContext = this._prepareItem(view, index);

            if (Trace.isEnabled()) {
                CLog(CLogTypes.log, '_prepareCell', index, templateType, !!cell.view, !!view, cell.view !== view, notForCellSizeComp);
            }
            const args = this.notifyForItemAtIndex(CollectionViewBase.itemLoadingEvent, view, indexPath.row, bindingContext, cell);
            view = args.view;
            if (firstRender) {
                view['iosIgnoreSafeArea'] = true;
            }
            view.bindingContext = bindingContext;

            if (view instanceof ProxyViewContainer) {
                const sp = new ContentView();
                sp.content = view;
                view = sp;
            }

            if (!cell.view) {
                cell.owner = new WeakRef(view);
            } else if (cell.view !== view) {
                this._removeContainer(cell);
                if (cell.view.nativeViewProtected) {
                    cell.view.nativeViewProtected.removeFromSuperview();
                }
                cell.owner = new WeakRef(view);
            }
            cell.currentIndex = indexPath.row;

            if (notForCellSizeComp) {
                this._map.set(cell, view);
            }

            if (view && !view.parent) {
                if (this.allowCssPropagation) {
                    this._addView(view);
                } else {
                    view.parent = this;
                    view._setupAsRootView(this._context);
                    view._isAddedToNativeVisualTree = true;
                    view.callLoaded();
                }
                const innerView = NSCellView.new() as NSCellView;
                innerView.autoresizingMask = UIViewAutoresizing.FlexibleWidth | UIViewAutoresizing.FlexibleHeight;
                innerView.view = new WeakRef(view);
                innerView.owner = new WeakRef(this);
                if (notForCellSizeComp && this.autoReloadItemOnLayout) {
                    // for a cell to update correctly on cell layout change we need
                    // to do it ourself instead of "propagating it"
                    view['performLayout'] = () => {
                        if (view['inPerformLayout'] || view['relayoutPending']) {
                            return;
                        }
                        // In a task of its own: a content the framework draws right after the cell was bound is drawn while UIKit is
                        // still laying the list out, which ignores a batch update started there: the cell kept its first size
                        view['relayoutPending'] = true;
                        setTimeout(() => {
                            view['relayoutPending'] = false;
                            // for now we dont check _refreshingVisible as in some cases it prevents correct rendering
                            // like image needing layout after load
                            if (this.isLoaded && !this._preparingCell /*  && !this._refreshingVisible */ && cell.view === view) {
                                this.reloadCellSize(cell, view);
                            }
                        });
                    };
                } else if (notForCellSizeComp) {
                    // layout requests from the cell content (css or property changes) end on the collection view, which ignores them:
                    // forward them to the native cell container, whose layoutSubviews lays the content out
                    const defaultPerformLayout = view['performLayout'].bind(view);
                    view['performLayout'] = (...args) => {
                        // not guarded by _preparingCell: it is set for any cell being prepared, and a framework flush
                        // run by that preparation updates the other cells too, whose requests would be lost
                        innerView.setNeedsLayout();
                        defaultPerformLayout(...args);
                    };
                }
                innerView.addSubview(view.nativeViewProtected);
                cell.contentView.addSubview(innerView);
            }
            cellSize = this.measureCell(cell, view, indexPath.row);
            if (notForCellSizeComp) {
                // a re-bound cell can keep its size: UIKit then skips layoutSubviews
                cell.contentView.subviews.objectAtIndex(0)?.setNeedsLayout();
                view.notify({ eventName: CollectionViewBase.bindedEvent });
            }

            if (Trace.isEnabled()) {
                CLog(CLogTypes.log, '_prepareCell done', index, cellSize);
            }
        } finally {
            this._preparingCell = false;
        }
        return cellSize;
    }
    private reloadCellSize(cell: CollectionViewCell, view: View) {
        view['inPerformLayout'] = true;
        const index = cell.currentIndex;
        const sizes: NSMutableArray<NSValue> = this._delegate instanceof UICollectionViewDelegateImpl ? this._delegate.cachedSizes : null;
        if (sizes && index < sizes.count) {
            sizes.replaceObjectAtIndexWithObject(index, NSValue.valueWithCGSize(CGSizeZero));
        }

        this.nativeViewProtected.performBatchUpdatesCompletion(() => {
            // a reload clears the binding context of the realized cells and prepares them again: there is nothing to update before that.
            // Notifying a null item makes templates throw, which aborts the flush of the framework and leaves their cells stale
            if (!view.bindingContext) {
                return;
            }
            // the cell can have been reused for another row since this view was first prepared
            const currentIndex = cell.currentIndex;
            this.notifyForItemAtIndex(CollectionViewBase.itemLoadingEvent, view, currentIndex, view.bindingContext, cell);
            // the order is important because measureCell will set layout as requested and notifyForItemAtIndex would call requestLayout => endless loop
            this.measureCell(cell, view, currentIndex);
            cell.contentView.subviews.objectAtIndex(0)?.layoutSubviews();
        }, null);
        view['inPerformLayout'] = false;
    }
    public getCellSize(index: number) {
        // let result = this._sizes[index];
        let result;
        // CLog(CLogTypes.log, 'getCellSize', index, result, this._effectiveColWidth, this._effectiveRowHeight, this.getMeasuredWidth(), this.getMeasuredHeight());
        if (!result) {
            let width = this._effectiveColWidth;
            let height = this.getEffectiveRowHeightForIndex(index);
            if (this.spanSize) {
                const dataItem = this.getItemAtIndex(index);
                const spanSize = this.spanSize(dataItem, index);
                const horizontal = this.isHorizontal();
                if (horizontal) {
                    height *= spanSize;
                } else {
                    width *= spanSize;
                }
            }
            if (width && height) {
                result = [width, height];
            } else if (height && this.orientation === 'vertical') {
                result = [this.getMeasuredWidth(), height];
            } else if (width && this.orientation === 'horizontal') {
                result = [width, this.getMeasuredHeight()];
            }
        }

        // return undefined;
        return result;
    }
    // public storeCellSize(index: number, value) {
    //     this._sizes[index] = value;
    // }
    // public clearCellSize() {
    //     this._sizes = new Array<number[]>();
    // }
    measureCell(cell: CollectionViewCell, cellView: View, position: number): [number, number] {
        if (cellView) {
            let width = this._effectiveColWidth;
            let height = this.getEffectiveRowHeightForIndex(position);
            const horizontal = this.isHorizontal();
            if (this.spanSize) {
                const dataItem = this.getItemAtIndex(position);
                const spanSize = this.spanSize(dataItem, position);
                if (horizontal) {
                    height *= spanSize;
                } else {
                    width *= spanSize;
                }
            }

            const widthMeasureSpec = width ? Utils.layout.makeMeasureSpec(width, Utils.layout.EXACTLY) : horizontal ? infinity : Utils.layout.makeMeasureSpec(this._innerWidth, Utils.layout.EXACTLY);
            const heightMeasureSpec = height
                ? Utils.layout.makeMeasureSpec(height, Utils.layout.EXACTLY)
                : horizontal
                  ? Utils.layout.makeMeasureSpec(this._innerHeight, Utils.layout.EXACTLY)
                  : infinity;
            if (Trace.isEnabled()) {
                CLog(CLogTypes.log, 'measureCell', position, width, height, this._innerWidth, this._innerHeight, widthMeasureSpec, heightMeasureSpec);
            }
            const measuredSize = View.measureChild(this, cellView, widthMeasureSpec, heightMeasureSpec);
            const result: [number, number] = [measuredSize.measuredWidth, measuredSize.measuredHeight];

            // this.storeCellSize(index.row, result);
            return result;
        }
        return undefined;
    }
    layoutCell(index: number, cell: CollectionViewCell, cellView: View): any {
        // const cellSize = this.getCellSize(index);
        const size = cell.bounds.size;
        View.layoutChild(this, cellView, 0, 0, Utils.layout.toDevicePixels(size.width), Utils.layout.toDevicePixels(size.height));
        if (Trace.isEnabled()) {
            CLog(CLogTypes.log, 'layoutCell', index, cellView.getMeasuredWidth(), cellView.getMeasuredHeight());
        }
    }

    private clearRealizedCells() {
        this._map.forEach((value, key: CollectionViewCell) => {
            this._removeContainer(key);
            this._clearCellViews(key);
        });
        this._map.clear();
    }

    private _clearCellViews(cell: CollectionViewCell) {
        if (cell && cell.view) {
            if (cell.view.nativeViewProtected) {
                cell.view.nativeViewProtected.removeFromSuperview();
            }

            cell.owner = undefined;
        }
    }

    private _removeContainer(cell: CollectionViewCell): void {
        const view = cell.view;
        if (!view || !view.parent) {
            this._map.delete(cell);
            return;
        }
        this.notifyForItemAtIndex(CollectionViewBase.itemDisposingEvent, view, cell.currentIndex, view.bindingContext, cell);
        // This is to clear the StackLayout that is used to wrap ProxyViewContainer instances.
        if (!(view.parent instanceof CollectionView)) {
            this._removeView(view.parent);
        }
        // No need to request layout when we are removing cells.
        const preparing = this._preparingCell;
        this._preparingCell = true;
        view.parent._removeView(view);
        this._preparingCell = preparing;
        this._map.delete(cell);
    }

    private _setPadding(newPadding: { top?: number; right?: number; bottom?: number; left?: number }) {
        const layout = this._layout;
        const padding = {
            top: layout['sectionInset'].top,
            right: layout['sectionInset'].right,
            bottom: layout['sectionInset'].bottom,
            left: layout['sectionInset'].left
        };
        // tslint:disable-next-line:prefer-object-spread
        const newValue = Object.assign(padding, newPadding);
        layout['sectionInset'] = newValue;
    }

    numberOfSectionsInCollectionView(collectionView: UICollectionView) {
        if (!this._lastLayoutKey) {
            return 0;
        }
        return 1;
    }

    collectionViewNumberOfItemsInSection(collectionView: UICollectionView, section: number) {
        return this.items?.length || 0;
    }

    collectionViewCellForItemAtIndexPath(collectionView: UICollectionView, indexPath: NSIndexPath): UICollectionViewCell {
        const templateType = this._getItemTemplateType(indexPath);
        let cell = collectionView.dequeueReusableCellWithReuseIdentifierForIndexPath(templateType, indexPath) as CollectionViewCell;

        if (!cell) {
            cell = CollectionViewCell.new() as CollectionViewCell;
        }
        if (this.itemOverlap) {
            // should we force clipsToBounds? not doing so allows more complex layouts like overlapping
            // we set zPosition to allow overlap. Should we make it an option?
            cell.layer.zPosition = indexPath.row;
        }
        cell.clipsToBounds = this.clipChildren;
        const firstRender = !cell.view;
        if (Trace.isEnabled()) {
            CLog(CLogTypes.log, 'collectionViewCellForItemAtIndexPath', indexPath.row, templateType, !!cell.view, cell);
        }
        this._prepareCell(cell, indexPath, templateType);

        // the cell layout will be called from NSCellView layoutSubviews
        const cellView: View = cell.view;
        if (!firstRender && cellView['isLayoutRequired']) {
            this.layoutCell(indexPath.row, cell, cellView);
        }
        // if the cell view is a canvas we need to ensure redraw is called
        ((cellView as ContentView).content || cellView).nativeViewProtected.setNeedsDisplay();
        return cell;
    }
    collectionViewWillDisplayCellForItemAtIndexPath(collectionView: UICollectionView, cell: UICollectionViewCell, indexPath: NSIndexPath) {
        if (isMacCatalyst && this.hasPendingLayoutWork && !this.layoutWorkQueued) {
            // `UICollectionViewCatalystImpl` has no `layoutSubviews` to say that the list was laid out with items: the cells are what says it
            this.layoutWorkQueued = true;
            setTimeout(() => {
                this.layoutWorkQueued = false;
                this.applyInitialScroll();
            });
        }
        if (this.reverseLayout) {
            cell.transform = CGAffineTransformMakeRotation(-Math.PI);
        }
        if (this.items) {
            const loadMoreItemIndex = this.items.length - this.loadMoreThreshold;
            if (indexPath.row === loadMoreItemIndex && this.hasListeners(CollectionViewBase.loadMoreItemsEvent)) {
                this.notify<EventData>({
                    eventName: CollectionViewBase.loadMoreItemsEvent,
                    object: this
                });
            }
        }
        if (this.hasListeners(CollectionViewBase.displayItemEvent)) {
            this.notify<CollectionViewItemDisplayEventData>({
                eventName: CollectionViewBase.displayItemEvent,
                index: indexPath.row,
                object: this
            });
        }

        if (cell.preservesSuperviewLayoutMargins) {
            cell.preservesSuperviewLayoutMargins = false;
        }

        if (cell.layoutMargins) {
            cell.layoutMargins = UIEdgeInsetsZero;
        }
    }
    collectionViewDidSelectItemAtIndexPath(collectionView: UICollectionView, indexPath: NSIndexPath) {
        const cell = collectionView.cellForItemAtIndexPath(indexPath) as CollectionViewCell;
        const position = indexPath.row;
        this.notify<CollectionViewItemEventData>({
            eventName: CollectionViewBase.itemTapEvent,
            object: this,
            item: this.getItemAtIndex(position),
            index: position,
            view: cell.view
        });

        cell.highlighted = false;

        return indexPath;
    }
    collectionViewLayoutSizeForItemAtIndexPath(collectionView: UICollectionView, collectionViewLayout: UICollectionViewLayout, indexPath: NSIndexPath) {
        const row = indexPath.row;
        let measuredSize = this.getCellSize(row);
        if (!measuredSize) {
            if (Trace.isEnabled()) {
                CLog(CLogTypes.log, 'collectionViewLayoutSizeForItemAtIndexPath', row);
            }
            const templateType = this._getItemTemplateType(indexPath);
            if (templateType) {
                const measureData: any = this._measureCellMap.get(templateType);
                let cell: any = measureData && measureData.cell;
                let needsSet = false;
                if (!cell) {
                    cell = CollectionViewCell.new();
                    needsSet = true;
                } else if (!cell.view) {
                    cell.owner = new WeakRef(measureData.view);
                    needsSet = true;
                }

                measuredSize = this._prepareCell(cell, indexPath, templateType, false);

                // Cell preparation may have replaced the view with a new one if collection view listens to itemLoading event
                // so check if cell view changed and update measure cell cache
                if (needsSet || (measureData && cell && measureData.view !== cell.view)) {
                    this._measureCellMap.set(templateType, { cell, view: cell.view });
                }
            }
        }
        if (Trace.isEnabled()) {
            CLog(CLogTypes.log, 'collectionViewLayoutSizeForItemAtIndexPath', row, measuredSize);
        }
        if (measuredSize) {
            return CGSizeMake(Utils.layout.toDeviceIndependentPixels(measuredSize[0]), Utils.layout.toDeviceIndependentPixels(measuredSize[1]));
        }
        return CGSizeZero;
    }

    private computeScrollEventData(scrollView: UIScrollView, eventName: string, dx?: number, dy?: number) {
        const horizontal = this.isHorizontal();
        const safeAreaInsetsTop = this.iosIgnoreSafeArea ? 0 : scrollView.safeAreaInsets.top;
        const offset = horizontal ? scrollView.contentOffset.x : scrollView.contentOffset.y + safeAreaInsetsTop;
        const size = horizontal ? scrollView.contentSize.width - scrollView.bounds.size.width : scrollView.contentSize.height - scrollView.bounds.size.height + safeAreaInsetsTop;
        return {
            object: this,
            eventName,
            scrollOffset: offset,
            scrollSize: size,
            scrollOffsetPercentage: offset / size,
            dx,
            dy: dy + safeAreaInsetsTop
        };
    }
    lastContentOffset: CGPoint;
    needsScrollStartEvent = false;
    isScrolling = false;
    scrollViewWillBeginDragging(scrollView: UIScrollView): void {
        this.lastContentOffset = scrollView.contentOffset;
        this.needsScrollStartEvent = true;
        this.isScrolling = true;
    }
    scrollViewDidScroll(scrollView: UIScrollView): void {
        const contentOffset = scrollView.contentOffset;
        const dx = contentOffset.x - this.lastContentOffset.x;
        const dy = contentOffset.y - this.lastContentOffset.y;
        this.lastContentOffset = scrollView.contentOffset;
        if (this.needsScrollStartEvent) {
            this.needsScrollStartEvent = false;
            if (this.hasListeners(CollectionViewBase.scrollStartEvent)) {
                this.notify(this.computeScrollEventData(scrollView, CollectionViewBase.scrollStartEvent, dx, dy));
            }
        }
        this.notify(this.computeScrollEventData(scrollView, CollectionViewBase.scrollEvent, dx, dy));
    }
    stopScrolling(scrollView: UIScrollView) {
        if (this.isScrolling) {
            this.isScrolling = false;
            this.notify(this.computeScrollEventData(scrollView, CollectionViewBase.scrollEndEvent));
        }
    }
    scrollViewDidEndDecelerating(scrollView: UIScrollView) {
        this.stopScrolling(scrollView);
    }
    scrollViewWillEndDraggingWithVelocityTargetContentOffset?(scrollView: UIScrollView, velocity: CGPoint, targetContentOffset: interop.Pointer | interop.Reference<CGPoint>): void {
        this.stopScrolling(scrollView);
    }
    scrollViewDidEndDraggingWillDecelerate(scrollView: UIScrollView, decelerate: boolean): void {
        this.stopScrolling(scrollView);
    }

    scrollViewDidEndScrollingAnimation(scrollView: UIScrollView): void {
        this.stopScrolling(scrollView);
    }
}
contentInsetAdjustmentBehaviorProperty.register(CollectionView);
estimatedItemSizeProperty.register(CollectionView);
animateItemUpdateProperty.register(CollectionView);
autoSizeProperty.register(CollectionView);

interface ViewItemIndex {}

type ItemView = View & ViewItemIndex;

@NativeClass
class NSCellView extends UIView {
    view: WeakRef<View>;
    owner: WeakRef<CollectionView>;
    layoutSubviews() {
        super.layoutSubviews();
        const view = this.view && this.view.get();
        if (!view) {
            return;
        }
        this.frame = this.superview.bounds;
        const size = this.bounds.size;
        const width = Utils.layout.toDevicePixels(size.width);
        const height = Utils.layout.toDevicePixels(size.height);
        if (view.isLayoutRequested && !view.isLayoutRequired) {
            // a view only lays out its children (and redraws their backgrounds) when it was measured since its layout was requested.
            // Measure with the specs of the cell preparation: our bounds can be stale and would break the children measures
            const owner = this.owner?.get();
            const cell = this.superview?.superview as CollectionViewCell;
            if (owner && cell) {
                owner.measureCell(cell, view, cell.currentIndex);
            }
        }
        View.layoutChild(null, view, 0, 0, width, height);
    }
}

@NativeClass
class CollectionViewCell extends UICollectionViewCell {
    owner: WeakRef<ItemView>;
    currentIndex: number;

    get view(): ItemView {
        return this.owner ? this.owner.get() : null;
    }
}

/** The size of the list when it fits its content (`autoSize`), undefined when UIKit answers. */
function fittingContentSize(view: UICollectionView, owner: CollectionView | undefined): CGSize | undefined {
    if (!owner?.autoSize) {
        return undefined;
    }
    if (view.superview) {
        view.superview?.layoutIfNeeded();
    }
    const horizontal = owner.orientation === 'horizontal';
    // Calculate the total size based on the cells' sizes
    let width = 0;
    let height = 0;
    const dataSource = owner._dataSource;
    const delegate = owner._delegate as UICollectionViewDelegateFlowLayout;
    if (dataSource && delegate) {
        const numberOfItems = dataSource.collectionViewNumberOfItemsInSection(view, 0);
        for (let index = 0; index < numberOfItems; index++) {
            const indexPath = NSIndexPath.indexPathForItemInSection(index, 0);
            const estimatedSize = delegate.collectionViewLayoutSizeForItemAtIndexPath(view, owner._layout, indexPath) ?? CGSizeZero;
            if (horizontal) {
                width = Math.max(width, estimatedSize.width);
                height += estimatedSize.height;
            } else {
                height = Math.max(height, estimatedSize.height);
                width += estimatedSize.width;
            }
        }
        return CGSizeMake(width, height);
    }
    return undefined;
}

@NativeClass
class UICollectionViewImpl extends UICollectionView {
    _owner: WeakRef<CollectionView>;
    layoutSubviews() {
        super.layoutSubviews();
        if (this.bounds.size.height > 0 && this.bounds.size.width > 0 && this.numberOfSections > 0 && this.numberOfItemsInSection(0) > 0) {
            this._owner?.get()?.applyInitialScroll();
        }
    }
    sizeThatFits(size: CGSize): CGSize {
        return fittingContentSize(this, this._owner?.get()) ?? super.sizeThatFits(size);
    }
    static initWithOwner(owner: CollectionView, layout) {
        const view = UICollectionViewImpl.alloc().initWithFrameCollectionViewLayout(CGRectMake(0, 0, 0, 0), layout) as UICollectionViewImpl;
        view._owner = new WeakRef(owner);
        return view;
    }
}

/**
 * The list on Mac Catalyst. AppKit observes (KVO) the scroll view it takes for the one under the titlebar, from a moment after the window is shown: the class of the
 * view then is a runtime subclass of ours, and the NativeScript runtime, which finds a `super` call by the name of that class, takes our override for the
 * implementation of the super class: a `super.layoutSubviews()` calls the override again until the stack is exhausted. UIKit never gets to lay the list out, and the
 * cells of the rows scrolled to (or reloaded) are not made until the observation ends (the app is put in the background and back). So this class overrides
 * no method that calls `super`: `layoutSubviews` is left to UIKit (the list tells that it was laid out from `collectionViewWillDisplayCellForItemAtIndexPath`) and
 * `sizeThatFits` answers what UIKit does, the size of the view. It does not extend `UICollectionViewImpl`: the runtime finds the `super` of an instance by its class.
 */
@NativeClass
class UICollectionViewCatalystImpl extends UICollectionView {
    _owner: WeakRef<CollectionView>;
    sizeThatFits(size: CGSize): CGSize {
        return fittingContentSize(this, this._owner?.get()) ?? this.bounds.size;
    }
    static initWithOwner(owner: CollectionView, layout) {
        const view = UICollectionViewCatalystImpl.alloc().initWithFrameCollectionViewLayout(CGRectMake(0, 0, 0, 0), layout) as UICollectionViewCatalystImpl;
        view._owner = new WeakRef(owner);
        return view;
    }
}

@NativeClass
class UICollectionViewFlowLayoutImpl extends UICollectionViewFlowLayout {
    _owner: WeakRef<CollectionView>;
    static initWithOwner(owner: CollectionView) {
        const layout = UICollectionViewFlowLayoutImpl.new() as UICollectionViewFlowLayoutImpl;
        layout._owner = new WeakRef(owner);
        return layout;
    }
    invalidationContextForInteractivelyMovingItemsWithTargetPositionPreviousIndexPathsPreviousPosition(
        targetIndexPaths: NSArray<NSIndexPath>,
        targetPosition: CGPoint,
        previousIndexPaths: NSArray<NSIndexPath>,
        previousPosition: CGPoint
    ): UICollectionViewLayoutInvalidationContext {
        const owner = this._owner?.get();
        if (owner && targetIndexPaths.count) {
            owner.clearCachedSize(targetIndexPaths.objectAtIndex(0).row, previousIndexPaths.objectAtIndex(0).row);
        }
        return super.invalidationContextForInteractivelyMovingItemsWithTargetPositionPreviousIndexPathsPreviousPosition(targetIndexPaths, targetPosition, previousIndexPaths, previousPosition);
    }
    _overlapOffsets: { x: number; y: number }[];
    getOverlapOffsets(owner: CollectionView) {
        if (!this._overlapOffsets) {
            this._overlapOffsets = owner.getItemOverlapOffsets();
        }
        return this._overlapOffsets;
    }
    private overlapAttributes(attributes: UICollectionViewLayoutAttributes, offsets: { x: number; y: number }[]) {
        // the layout hands out its cached attributes: shift a copy, never the original
        const shifted: UICollectionViewLayoutAttributes = attributes.copy();
        const row = attributes.indexPath.row;
        shifted.zIndex = row;
        shifted.center = CGPointMake(attributes.center.x + offsets[row].x, attributes.center.y + offsets[row].y);
        return shifted;
    }
    prepareLayout() {
        this._overlapOffsets = null;
        super.prepareLayout();
    }
    // @ts-ignore a native property is overridden with an accessor, which has no super: the native getter is called from its descriptor
    get collectionViewContentSize(): CGSize {
        const size: CGSize = Object.getOwnPropertyDescriptor(UICollectionViewLayout.prototype, 'collectionViewContentSize').get.call(this);
        const owner = this._owner?.get();
        const last = owner?.itemOverlap ? this.getOverlapOffsets(owner).at(-1) : null;
        return last ? CGSizeMake(Math.max(size.width + last.x, 0), Math.max(size.height + last.y, 0)) : size;
    }
    layoutAttributesForItemAtIndexPath(indexPath: NSIndexPath) {
        const attributes = super.layoutAttributesForItemAtIndexPath(indexPath);
        const owner = this._owner?.get();
        if (!attributes || !owner?.itemOverlap) {
            return attributes;
        }
        const offsets = this.getOverlapOffsets(owner);
        return offsets[indexPath.row] ? this.overlapAttributes(attributes, offsets) : attributes;
    }
    layoutAttributesForElementsInRect(rect: CGRect) {
        const owner = this._owner?.get();
        if (!owner?.itemOverlap) {
            return super.layoutAttributesForElementsInRect(rect);
        }
        // UIKit asks for the rect of the cells without their overlap: look the visible rows up from their shifted position
        const offsets = this.getOverlapOffsets(owner);
        const horizontal = this.scrollDirection === UICollectionViewScrollDirection.Horizontal;
        const rectStart = horizontal ? rect.origin.x : rect.origin.y;
        const rectEnd = rectStart + (horizontal ? rect.size.width : rect.size.height);
        const shiftedRange = (row: number) => {
            const frame = super.layoutAttributesForItemAtIndexPath(NSIndexPath.indexPathForItemInSection(row, 0)).frame;
            const start = horizontal ? frame.origin.x + offsets[row].x : frame.origin.y + offsets[row].y;
            return { start, end: start + (horizontal ? frame.size.width : frame.size.height) };
        };
        // the shifted rows keep their order: the first visible one ends after the rect start, the last one starts before the rect end
        const findRow = (isBefore: (row: number) => boolean) => {
            let low = 0;
            let high = offsets.length;
            while (low < high) {
                const middle = (low + high) >> 1;
                if (isBefore(middle)) {
                    low = middle + 1;
                } else {
                    high = middle;
                }
            }
            return low;
        };
        const firstRow = findRow((row) => shiftedRange(row).end < rectStart);
        const endRow = findRow((row) => shiftedRange(row).start <= rectEnd);
        const result = NSMutableArray.new<UICollectionViewLayoutAttributes>();
        for (let row = firstRow; row < endRow; row++) {
            result.addObject(this.overlapAttributes(super.layoutAttributesForItemAtIndexPath(NSIndexPath.indexPathForItemInSection(row, 0)), offsets));
        }
        return result;
    }
    shouldInvalidateLayoutForBoundsChange(newBounds: CGRect) {
        const owner = this._owner?.get();
        if (owner?.itemOverlap) {
            return true;
        }
        return super.shouldInvalidateLayoutForBoundsChange(newBounds);
    }
}
@NativeClass
class CollectionViewDataSource extends NSObject implements UICollectionViewDataSource {
    _owner: WeakRef<CollectionView>;
    public static ObjCProtocols = [UICollectionViewDataSource];

    static initWithOwner(owner: CollectionView) {
        const delegate = CollectionViewDataSource.new() as CollectionViewDataSource;
        delegate._owner = new WeakRef(owner);
        return delegate;
    }
    numberOfSectionsInCollectionView(collectionView: UICollectionView) {
        const owner = this._owner.get();
        if (owner) {
            return owner.numberOfSectionsInCollectionView(collectionView);
        }
        return 0;
    }

    collectionViewNumberOfItemsInSection(collectionView: UICollectionView, section: number) {
        const owner = this._owner.get();
        if (owner) {
            return owner.collectionViewNumberOfItemsInSection(collectionView, section);
        }
        return 0;
    }

    collectionViewCellForItemAtIndexPath(collectionView: UICollectionView, indexPath: NSIndexPath): UICollectionViewCell {
        const owner = this._owner.get();
        if (owner) {
            return owner.collectionViewCellForItemAtIndexPath(collectionView, indexPath);
        }
        return null;
    }
    collectionViewMoveItemAtIndexPathToIndexPath(collectionView: UICollectionView, sourceIndexPath: NSIndexPath, destinationIndexPath: NSIndexPath) {
        const owner = this._owner.get();
        if (owner) {
            owner.reorderStartingRow = sourceIndexPath.row;
            owner.reorderEndingRow = destinationIndexPath.row;
            // owner._reorderItemInSource(sourceIndexPath.row, destinationIndexPath.row, false);
        }
    }
    collectionViewTargetIndexPathForMoveFromItemAtIndexPathToProposedIndexPath?(collectionView: UICollectionView, originalIndexPath: NSIndexPath, proposedIndexPath: NSIndexPath): NSIndexPath {
        const owner = this._owner.get();
        if (owner) {
            owner.reorderEndingRow = proposedIndexPath.row;
        }
        return proposedIndexPath;
    }
    collectionViewCanMoveItemAtIndexPath(collectionView: UICollectionView, indexPath: NSIndexPath) {
        const owner = this._owner.get();
        if (owner) {
            const result = owner.shouldMoveItemAtIndex(indexPath.row);
            if (result) {
                owner.reorderStartingRow = indexPath.row;
            }
            return result;
        }
        return false;
    }
}
// @NativeClass
// class UICollectionViewDragDelegateImpl extends NSObject implements UICollectionViewDragDelegate {
//     public static ObjCProtocols = [UICollectionViewDragDelegate];

//     _owner: WeakRef<CollectionView>;
//     static initWithOwner(owner: CollectionView) {
//         const delegate = UICollectionViewDragDelegateImpl.new() as UICollectionViewDragDelegateImpl;
//         delegate._owner = new WeakRef(owner);
//         return delegate;
//     }
//     // collectionViewDragPreviewParametersForItemAtIndexPath?(collectionView: UICollectionView, indexPath: NSIndexPath): UIDragPreviewParameters {
//     //     throw new Error('Method not implemented.');
//     // }
//     // collectionViewDragSessionAllowsMoveOperation?(collectionView: UICollectionView, session: UIDragSession): boolean {
//     //     console.log('collectionViewDragSessionAllowsMoveOperation', session, session.items.objectAtIndex(0))
//     //     return true;
//     // }
//     // collectionViewDragSessionDidEnd?(collectionView: UICollectionView, session: UIDragSession): void {
//     //     throw new Error('Method not implemented.');
//     // }
//     // collectionViewDragSessionIsRestrictedToDraggingApplication?(collectionView: UICollectionView, session: UIDragSession): boolean {
//     //     throw new Error('Method not implemented.');
//     // }
//     // collectionViewDragSessionWillBegin?(collectionView: UICollectionView, session: UIDragSession): void {
//     //     throw new Error('Method not implemented.');
//     // }
//     // collectionViewItemsForAddingToDragSessionAtIndexPathPoint?(collectionView: UICollectionView, session: UIDragSession, indexPath: NSIndexPath, point: CGPoint): NSArray<UIDragItem> {
//     //     throw new Error('Method not implemented.');
//     // }
//     collectionViewItemsForBeginningDragSessionAtIndexPath(collectionView: UICollectionView, session: UIDragSession, indexPath: NSIndexPath): NSArray<UIDragItem> {
//         let owner = this._owner?.get();
//         if (owner) {
//             const result = owner.shouldMoveItemAtIndex(indexPath.row);
//             console.log('collectionViewItemsForBeginningDragSessionAtIndexPath', indexPath.row, result)
//             if (result) {
//                 let item  = owner.getItemAtIndex(indexPath.row)
//                 let itemProvider = NSItemProvider.alloc().initWithObject(NSString.stringWithString(indexPath.row + ''))
//                 let dragItem = UIDragItem.alloc().initWithItemProvider(itemProvider)
//                 dragItem.localObject = item;
//                 return NSArray.arrayWithObject(dragItem);
//             }
//         }
//             }
// }

// @NativeClass
// class UICollectionViewDropDelegateImpl extends NSObject implements UICollectionViewDropDelegate {

//     public static ObjCProtocols = [UICollectionViewDropDelegate];

//     _owner: WeakRef<CollectionView>;
//     static initWithOwner(owner: CollectionView) {
//         const delegate = UICollectionViewDropDelegateImpl.new() as UICollectionViewDropDelegateImpl;
//         delegate._owner = new WeakRef(owner);
//         return delegate;
//     }

//     // collectionViewCanHandleDropSession?(collectionView: UICollectionView, session: UIDropSession): boolean {
//     //     throw new Error('Method not implemented.');
//     // }
//     // collectionViewDropPreviewParametersForItemAtIndexPath?(collectionView: UICollectionView, indexPath: NSIndexPath): UIDragPreviewParameters {
//     //     throw new Error('Method not implemented.');
//     // }
//     // collectionViewDropSessionDidEnd?(collectionView: UICollectionView, session: UIDropSession): void {
//     //     throw new Error('Method not implemented.');
//     // }
//     // collectionViewDropSessionDidEnter?(collectionView: UICollectionView, session: UIDropSession): void {
//     //     throw new Error('Method not implemented.');
//     // }
//     // collectionViewDropSessionDidExit?(collectionView: UICollectionView, session: UIDropSession): void {
//     //     throw new Error('Method not implemented.');
//     // }
//     collectionViewDropSessionDidUpdateWithDestinationIndexPath?(collectionView: UICollectionView, session: UIDropSession, destinationIndexPath: NSIndexPath): UICollectionViewDropProposal {
//         let owner = this._owner?.get();
//         if (!owner || !destinationIndexPath) {
//             return UICollectionViewDropProposal.alloc().initWithDropOperation(UIDropOperation.Forbidden);
//         }
//         const startPosition = (session.items.objectAtIndex(0).localObject as NSNumber).intValue;
//         const endPosition = destinationIndexPath.row;
//         if (owner) {
//             if (!collectionView.hasActiveDrag || !owner._canReorderToPosition(startPosition, endPosition, endPosition)) {
//                 return UICollectionViewDropProposal.alloc().initWithDropOperation(UIDropOperation.Forbidden);
//             }
//         }
//         owner._reorderItemInSource(startPosition, endPosition);
//         return UICollectionViewDropProposal.alloc().initWithDropOperationIntent(UIDropOperation.Move, UICollectionViewDropIntent.InsertAtDestinationIndexPath);
//     }
//     collectionViewPerformDropWithCoordinator(collectionView: UICollectionView, coordinator: UICollectionViewDropCoordinator): void {
//        let owner = this._owner?.get();
//        if (owner) {
//         const item  =coordinator.items.objectAtIndex(0);
//         if (item) {

//             const destinationIndexPath  = coordinator?.destinationIndexPath ?? {row:(collectionView.numberOfItemsInSection(0) -1), section:0} as NSIndexPath;
//             console.log('dropItem', item, item.performSelector('sourceIndexPath'));
//             const sourceIndexPath = item.performSelector('sourceIndexPath');
//             console.log('collectionViewPerformDropWithCoordinator', destinationIndexPath, sourceIndexPath);
//         // UIView.performWithoutAnimation(() => {
//             collectionView.performBatchUpdatesCompletion(() => {
//                 owner._reorderItemInSource(sourceIndexPath.row, destinationIndexPath.row, false);
//                 owner._callItemReorderedEvent(sourceIndexPath.row, destinationIndexPath, owner.getItemAtIndex(sourceIndexPath.row));
//                 collectionView.deleteItemsAtIndexPaths(NSArray.arrayWithObject(sourceIndexPath));
//                 collectionView.insertItemsAtIndexPaths(NSArray.arrayWithObject(destinationIndexPath));
//             }, null);
//         // });
//         coordinator.dropItemToItemAtIndexPath(item.performSelector('dragItem'), destinationIndexPath);

//         }

//        }
//     }
// }
@NativeClass
class UICollectionViewDelegateImpl extends UICollectionViewCacheDelegateFlowLayout implements UICollectionViewDelegate {
    _owner: WeakRef<CollectionView>;
    public static ObjCProtocols = [UICollectionViewDelegate, UICollectionViewDelegateFlowLayout];

    static initWithOwner(owner: CollectionView) {
        const delegate = UICollectionViewDelegateImpl.new() as UICollectionViewDelegateImpl;
        delegate._owner = new WeakRef(owner);
        return delegate;
    }
    collectionViewWillDisplayCellForItemAtIndexPath(collectionView: UICollectionView, cell: UICollectionViewCell, indexPath: NSIndexPath) {
        const owner = this._owner.get();
        if (owner) {
            owner.collectionViewWillDisplayCellForItemAtIndexPath(collectionView, cell, indexPath);
        }
    }
    collectionViewDidSelectItemAtIndexPath(collectionView: UICollectionView, indexPath: NSIndexPath) {
        const owner = this._owner.get();
        if (owner) {
            return owner.collectionViewDidSelectItemAtIndexPath(collectionView, indexPath);
        }
        return indexPath;
    }
    collectionViewLayoutComputedSizeForItemAtIndexPath(collectionView: UICollectionView, collectionViewLayout: UICollectionViewLayout, indexPath: NSIndexPath) {
        const owner = this._owner.get();
        if (owner) {
            return owner.collectionViewLayoutSizeForItemAtIndexPath(collectionView, collectionViewLayout, indexPath);
        }
        return CGSizeZero;
    }
    scrollViewDidScroll(scrollView: UIScrollView): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewDidScroll(scrollView);
        }
    }
    scrollViewWillBeginDragging(scrollView: UIScrollView): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewWillBeginDragging(scrollView);
        }
    }
    scrollViewDidEndDecelerating(scrollView: UIScrollView) {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewDidEndDecelerating(scrollView);
        }
    }
    scrollViewWillEndDraggingWithVelocityTargetContentOffset?(scrollView: UIScrollView, velocity: CGPoint, targetContentOffset: interop.Pointer | interop.Reference<CGPoint>): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewWillEndDraggingWithVelocityTargetContentOffset(scrollView, velocity, targetContentOffset);
        }
    }
    scrollViewDidEndDraggingWillDecelerate(scrollView: UIScrollView, decelerate: boolean): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewDidEndDraggingWillDecelerate(scrollView, decelerate);
        }
    }

    scrollViewDidEndScrollingAnimation(scrollView: UIScrollView): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewDidEndScrollingAnimation(scrollView);
        }
    }
    collectionViewTargetIndexPathForMoveFromItemAtIndexPathToProposedIndexPath(collectionView: UICollectionView, currentIndexPath: NSIndexPath, proposedIndexPath: NSIndexPath): NSIndexPath {
        if (currentIndexPath === proposedIndexPath) {
            return proposedIndexPath;
        }
        const owner = this._owner?.get();
        if (owner && !owner._canReorderToPosition(currentIndexPath.row, proposedIndexPath.row, owner.getItemAtIndex(proposedIndexPath.row))) {
            return currentIndexPath;
        }
        owner._reorderItemInSource(currentIndexPath.row, proposedIndexPath.row, false);
        owner.clearCachedSize(currentIndexPath.row, proposedIndexPath.row);

        return proposedIndexPath;
    }
}

@NativeClass
class UICollectionViewDelegateFixedSizeImpl extends NSObject implements UICollectionViewDelegate, UICollectionViewDelegateFlowLayout {
    _owner: WeakRef<CollectionView>;
    public static ObjCProtocols = [UICollectionViewDelegate, UICollectionViewDelegateFlowLayout];

    static initWithOwner(owner: CollectionView) {
        const delegate = UICollectionViewDelegateFixedSizeImpl.new() as UICollectionViewDelegateFixedSizeImpl;
        delegate._owner = new WeakRef(owner);
        return delegate;
    }
    collectionViewWillDisplayCellForItemAtIndexPath(collectionView: UICollectionView, cell: UICollectionViewCell, indexPath: NSIndexPath) {
        const owner = this._owner.get();
        if (owner) {
            owner.collectionViewWillDisplayCellForItemAtIndexPath(collectionView, cell, indexPath);
        }
    }
    collectionViewDidSelectItemAtIndexPath(collectionView: UICollectionView, indexPath: NSIndexPath) {
        const owner = this._owner.get();
        if (owner) {
            return owner.collectionViewDidSelectItemAtIndexPath(collectionView, indexPath);
        }
        return indexPath;
    }
    scrollViewDidScroll(scrollView: UIScrollView): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewDidScroll(scrollView);
        }
    }
    scrollViewWillBeginDragging(scrollView: UIScrollView): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewWillBeginDragging(scrollView);
        }
    }
    scrollViewDidEndDecelerating(scrollView: UIScrollView) {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewDidEndDecelerating(scrollView);
        }
    }
    scrollViewWillEndDraggingWithVelocityTargetContentOffset?(scrollView: UIScrollView, velocity: CGPoint, targetContentOffset: interop.Pointer | interop.Reference<CGPoint>): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewWillEndDraggingWithVelocityTargetContentOffset(scrollView, velocity, targetContentOffset);
        }
    }
    scrollViewDidEndDraggingWillDecelerate(scrollView: UIScrollView, decelerate: boolean): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewDidEndDraggingWillDecelerate(scrollView, decelerate);
        }
    }

    scrollViewDidEndScrollingAnimation(scrollView: UIScrollView): void {
        const owner = this._owner.get();
        if (owner) {
            owner.scrollViewDidEndScrollingAnimation(scrollView);
        }
    }
    collectionViewTargetIndexPathForMoveFromItemAtIndexPathToProposedIndexPath(collectionView: UICollectionView, currentIndexPath: NSIndexPath, proposedIndexPath: NSIndexPath): NSIndexPath {
        if (currentIndexPath === proposedIndexPath) {
            return proposedIndexPath;
        }
        const owner = this._owner?.get();
        if (owner && !owner._canReorderToPosition(currentIndexPath.row, proposedIndexPath.row, owner.getItemAtIndex(proposedIndexPath.row))) {
            return currentIndexPath;
        }
        owner._reorderItemInSource(currentIndexPath.row, proposedIndexPath.row, false);
        owner.clearCachedSize(currentIndexPath.row, proposedIndexPath.row);

        return proposedIndexPath;
    }
}

@NativeClass
class WheelScrollImpl extends NSObject implements UIGestureRecognizerDelegate {
    private _owner: WeakRef<CollectionView>;

    public static initWithOwner(owner: WeakRef<CollectionView>): WheelScrollImpl {
        const handler = WheelScrollImpl.new() as WheelScrollImpl;
        handler._owner = owner;
        return handler;
    }

    // only take over vertical wheel scrolls, and leave them to a scrollable parent in 'auto' mode
    gestureRecognizerShouldBegin(recognizer: UIPanGestureRecognizer) {
        const owner = this._owner?.get();
        const translation = recognizer.translationInView(recognizer.view);
        if (!owner || Math.abs(translation.y) <= Math.abs(translation.x)) {
            return false;
        }
        return owner.wheelScroll === 'always' || !owner.hasVerticalScrollableAncestor();
    }

    public scroll(recognizer: UIPanGestureRecognizer): void {
        this._owner?.get()?.onWheelScroll(recognizer);
    }

    public static ObjCProtocols = [UIGestureRecognizerDelegate];
    public static ObjCExposedMethods = {
        scroll: { returns: interop.types.void, params: [interop.types.id] }
    };
}

@NativeClass
class MouseDragScrollImpl extends NSObject implements UIGestureRecognizerDelegate {
    private _owner: WeakRef<CollectionView>;

    public static initWithOwner(owner: WeakRef<CollectionView>): MouseDragScrollImpl {
        const handler = MouseDragScrollImpl.new() as MouseDragScrollImpl;
        handler._owner = owner;
        return handler;
    }

    // only drags along the scroll direction, not while an item is being reordered
    gestureRecognizerShouldBegin(recognizer: UIPanGestureRecognizer) {
        const owner = this._owner?.get();
        if (!owner || owner.manualDragging) {
            return false;
        }
        // the first event can have a null velocity
        const velocity = recognizer.velocityInView(recognizer.view);
        const translation = recognizer.translationInView(recognizer.view);
        const deltaX = Math.abs(velocity.x) || Math.abs(translation.x);
        const deltaY = Math.abs(velocity.y) || Math.abs(translation.y);
        return owner.isHorizontal() ? deltaX >= deltaY : deltaY >= deltaX;
    }

    public drag(recognizer: UIPanGestureRecognizer): void {
        this._owner?.get()?.onMouseDragScroll(recognizer);
    }

    public static ObjCProtocols = [UIGestureRecognizerDelegate];
    public static ObjCExposedMethods = {
        drag: { returns: interop.types.void, params: [interop.types.id] }
    };
}

@NativeClass
class ReorderLongPressImpl extends NSObject {
    private _owner: WeakRef<CollectionView>;

    public static initWithOwner(owner: WeakRef<CollectionView>): ReorderLongPressImpl {
        const handler = ReorderLongPressImpl.new() as ReorderLongPressImpl;
        handler._owner = owner;
        return handler;
    }

    public longPress(recognizer: UILongPressGestureRecognizer): void {
        const owner = this._owner && this._owner.get();
        if (owner) {
            owner.onReorderLongPress(recognizer);
        }
    }

    public static ObjCExposedMethods = {
        longPress: { returns: interop.types.void, params: [interop.types.id] }
    };
}
