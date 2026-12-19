package com.nativescript.collectionview;

import android.content.Context;
import android.view.View;
import android.view.ViewGroup;
import android.util.Log;
import androidx.recyclerview.widget.LinearSmoothScroller;
// import jp.wasabeef.recyclerview.animators.FadeInAnimator;
// import jp.wasabeef.recyclerview.animators.BaseItemAnimator;
// import android.view.animation.OvershootInterpolator;
import androidx.recyclerview.widget.SimpleItemAnimator;

public class RecyclerView extends androidx.recyclerview.widget.RecyclerView {
    static final String TAG = "RecyclerView";
    public SizeChangedListener sizeChangedListener = null;
    protected com.nativescript.collectionview.SmoothScroller smoothScroller;
    // public FadeInAnimator animator;
    public RecyclerView(Context context) {
        this(context, null);
    }
    public RecyclerView(Context context, android.util.AttributeSet attrs) {
        super(context, attrs);
        smoothScroller = new com.nativescript.collectionview.SmoothScroller(context);
        setHorizontalScrollBarEnabled(true);
        setVerticalScrollBarEnabled(true);
        setHasFixedSize(true);
        setFocusable(true);
        setDescendantFocusability(ViewGroup.FOCUS_AFTER_DESCENDANTS);


        // animator = new FadeInAnimator();
        // animator.setInterpolator(new OvershootInterpolator());
        // animator.setMoveDuration(200);
        // setItemAnimator(animator);
      // Change animations are enabled by default since support-v7-recyclerview v22.
        // Need to disable them when using animation indicator.
        // animator.setSupportsChangeAnimations(false);
        ((SimpleItemAnimator) getItemAnimator()).setSupportsChangeAnimations(false);
    }

    static public RecyclerView createRecyclerView(Context context) {
        RecyclerView result = new RecyclerView(context);
        return result;
    }

    static public View inflate (Context context) {
            return  android.view.LayoutInflater.from(context).inflate(R.layout.collectionview, null, false);
    }

    // @Override
    // protected void onSizeChanged(int w, int h, int oldw, int oldh) {
    //     if (sizeChangedListener != null) {
    //         sizeChangedListener.onSizeChanged(w, h, oldw, oldh);
    //     }
    // }
    @Override
    protected void onMeasure(int widthMeasureSpec, 
                int heightMeasureSpec) {
        super.onMeasure(widthMeasureSpec, heightMeasureSpec);
        if (sizeChangedListener != null) {
            sizeChangedListener.onMeasure(widthMeasureSpec, heightMeasureSpec);
        }
    }
    @Override
    protected void onLayout(boolean changed, int l, int t, int r, int b) {
        super.onLayout(changed, l, t, r, b);
        if (sizeChangedListener != null) {
            sizeChangedListener.onLayout(changed, l, t, r, b);
        }
    }
    
    @Override
    public void smoothScrollToPosition(int position) {
        this.smoothScrollToPosition(position, LinearSmoothScroller.SNAP_TO_START);
    }
    public void smoothScrollToPosition(int position, int snapPosition) {
        scrollToPosition(position, snapPosition, false);
    }
    // not animated: scrollToPosition keeps the side the list was scrolled from, the item ends at the end when going forward.
    // The smooth scroller snaps as asked, and instantly
    public void scrollToPositionSnapped(int position, int snapPosition) {
        scrollToPosition(position, snapPosition, true);
    }
    private void scrollToPosition(int position, int snapPosition, boolean instant) {
        LayoutManager layoutManager = getLayoutManager();
        if (layoutManager == null) {
            return;
        }
        if (instant && snapPosition == LinearSmoothScroller.SNAP_TO_START && layoutManager instanceof androidx.recyclerview.widget.LinearLayoutManager) {
            // exact where a scroller estimates the sizes of the items it passes over
            ((androidx.recyclerview.widget.LinearLayoutManager) layoutManager).scrollToPositionWithOffset(position, 0);
            return;
        }
        smoothScroller.snapPreference = snapPosition;
        smoothScroller.instant = instant;
        smoothScroller.setTargetPosition(position);
        layoutManager.startSmoothScroll(smoothScroller);
    }
}
