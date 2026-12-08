"use strict";

const FigureZoom = (() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const maxScale = 4;
  const platform = navigator.userAgentData?.platform || navigator.platform;
  const wheelNeedsControl = /^Mac/i.test(platform);

  // Track pointers without capturing taps on the controls inside the artwork.
  function gestures(surface, { pan, zoom, beginPinch, shouldPan = () => true, zoomWithPlainWheel = false }) {
    const touches = new Map();
    let touchStart;
    let pinch;
    let pinchFrame = 0;
    let afterPinch = false;
    let lastTouchEnd = -Infinity;
    let pointer;
    let nativeGesture;
    let moved = false;
    let suppressUntil = 0;
    const controller = new AbortController();
    const listener = { signal: controller.signal };
    const point = (event) => ({ x: event.clientX, y: event.clientY });
    const measure = () => {
      const [first, second] = touches.values();
      return second ? {
        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2,
        distance: Math.hypot(first.x - second.x, first.y - second.y),
      } : first;
    };
    function updateTouches(activeTouches) {
      for (const touch of activeTouches) {
        if (touches.has(touch.identifier)) touches.set(touch.identifier, point(touch));
      }
      return measure();
    }
    function suppressClick() {
      suppressUntil = performance.now() + 420;
    }
    function paintPinch() {
      pinchFrame = 0;
      if (!pinch?.next) return;
      const next = pinch.next;
      pinch.next = undefined;
      pinch.view.update(next.distance / pinch.distance, next);
    }
    function finishPinch() {
      if (!pinch) return;
      cancelAnimationFrame(pinchFrame);
      paintPinch();
      pinch.view.finish();
      pinch = undefined;
    }
    surface.addEventListener("dragstart", event => event.preventDefault(), listener);
    surface.addEventListener("selectstart", (event) => {
      if (pointer || touches.size) event.preventDefault();
    }, listener);
    surface.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" || event.button !== 0 || pointer || touches.size) return;
      moved = false;
      suppressUntil = 0;
      pointer = { id: event.pointerId, ...point(event) };
    }, listener);
    window.addEventListener("pointermove", (event) => {
      if (pointer?.id !== event.pointerId) return;
      const next = point(event);
      const dx = next.x - pointer.x;
      const dy = next.y - pointer.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved && event.isTrusted) surface.setPointerCapture(event.pointerId);
      if (!nativeGesture && shouldPan(event)) pan(dx, dy, event);
      moved = true;
      Object.assign(pointer, next);
    }, listener);
    function endPointer(event) {
      if (pointer?.id !== event.pointerId) return;
      pointer = undefined;
      if (moved) suppressClick();
    }
    window.addEventListener("pointerup", endPointer, listener);
    window.addEventListener("pointercancel", endPointer, listener);

    // A touchmove supplies both finger positions together in viewport coordinates.
    surface.addEventListener("touchstart", (event) => {
      if (pointer) return;
      if (!touches.size) {
        nativeGesture = undefined;
        moved = false;
        afterPinch = false;
        suppressUntil = 0;
      }
      for (const touch of event.changedTouches) {
        if (touches.size === 2) break;
        touches.set(touch.identifier, point(touch));
      }
      touchStart = updateTouches(event.touches);
      if (touches.size === 2) {
        if (!pinch && touchStart.distance) {
          pinch = { distance: touchStart.distance, view: beginPinch(touchStart) };
        }
        afterPinch = true;
        moved = true;
        event.preventDefault();
        suppressClick();
      }
    }, { ...listener, passive: false });
    surface.addEventListener("touchmove", (event) => {
      if (!touchStart) return;
      const next = updateTouches(event.touches);
      const dx = next.x - touchStart.x;
      const dy = next.y - touchStart.y;
      if (touches.size === 2) {
        if (!pinch && next.distance) pinch = { distance: next.distance, view: beginPinch(next) };
        if (pinch && next.distance) {
          pinch.next = next;
          if (!pinchFrame) pinchFrame = requestAnimationFrame(paintPinch);
        }
      } else if (!afterPinch && event.touches.length === 1) {
        if (!moved && Math.hypot(dx, dy) < 6) return;
        if (shouldPan(event)) pan(dx, dy, event);
      }
      event.preventDefault();
      moved = true;
      touchStart = next;
    }, { ...listener, passive: false });
    function endTouch(event) {
      let ended = false;
      for (const touch of event.changedTouches) ended = touches.delete(touch.identifier) || ended;
      if (!ended) return;
      if (afterPinch && event.cancelable) event.preventDefault();
      finishPinch();
      if (!touches.size) lastTouchEnd = performance.now();
      if (moved) suppressClick();
      touchStart = updateTouches(event.touches);
    }
    surface.addEventListener("touchend", endTouch, { ...listener, passive: false });
    surface.addEventListener("touchcancel", endTouch, listener);
    window.addEventListener("blur", () => {
      if (pointer && surface.hasPointerCapture(pointer.id)) surface.releasePointerCapture(pointer.id);
      pointer = undefined;
      touches.clear();
      touchStart = undefined;
      finishPinch();
      lastTouchEnd = performance.now();
      nativeGesture = undefined;
    }, listener);

    surface.addEventListener("wheel", (event) => {
      if (event.defaultPrevented || !event.cancelable || !event.deltaY) return;
      if (!zoomWithPlainWheel && !event.ctrlKey) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const factor = Math.exp(clamp(-event.deltaY * unit * .003, -.35, .35));
      const anchor = point(event);
      zoom(factor, anchor, anchor);
    }, { ...listener, passive: false });

    // Safari also sends GestureEvent for trackpad pinches.
    surface.addEventListener("gesturestart", (event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      if (touches.size || performance.now() - lastTouchEnd < 420) return;
      const { left, top, width, height } = surface.getBoundingClientRect();
      nativeGesture = {
        x: event.clientX ?? left + width / 2,
        y: event.clientY ?? top + height / 2,
        scale: 1,
      };
    }, { ...listener, passive: false });
    window.addEventListener("gesturechange", (event) => {
      if (!nativeGesture || touches.size) return;
      event.preventDefault();
      if (!Number.isFinite(event.scale) || event.scale <= 0) return;
      const next = {
        x: event.clientX ?? nativeGesture.x,
        y: event.clientY ?? nativeGesture.y,
        scale: event.scale,
      };
      zoom(next.scale / nativeGesture.scale, nativeGesture, next);
      suppressClick();
      nativeGesture = next;
    }, { ...listener, passive: false });
    window.addEventListener("gestureend", () => { nativeGesture = undefined; }, listener);
    surface.addEventListener("click", (event) => {
      if (event.detail && performance.now() < suppressUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, { ...listener, capture: true });
    return () => {
      finishPinch();
      controller.abort();
    };
  }

  function attach(viewport, stage, artwork, { width, height, continuous = false, isAtlas = false }) {
    let scale = 1;
    let fitted = true;
    let previousWidth = 0;
    let previousHeight = 0;
    let previousArtworkHeight = 0;
    let pinchScale;
    const reactionScroll = viewport.closest(".advanced-content, .course-mechanism")
      ?.closest(".reaction-content, .lecture-chapter-scroll");
    const pageScroll = continuous ? reactionScroll || viewport.closest(".lecture-chapter-scroll, #detail") : null;
    const outerScroll = pageScroll || reactionScroll;
    const fitScale = () => Math.min(viewport.clientWidth / width, 1);
    function resize(value) {
      scale = value;
      previousArtworkHeight = height();
      const stageHeight = Math.ceil(previousArtworkHeight * scale) + "px";
      artwork.style.transform = "scale(" + scale + ")";
      stage.style.width = Math.ceil(width * scale) + "px";
      stage.style.height = stageHeight;
      if (pageScroll) viewport.style.setProperty("--figure-stage-height", stageHeight);
      if (!isAtlas && (!continuous || reactionScroll)) {
        viewport.style.setProperty("--figure-fit-height", Math.ceil(previousArtworkHeight * fitScale()) + "px");
      }
    }
    function artworkPoint({ x, y }) {
      const rect = artwork.getBoundingClientRect();
      return { x: (x - rect.left) / scale, y: (y - rect.top) / scale };
    }
    function change(value, { x, y }, to) {
      if (!viewport.clientWidth) return;
      fitted = false;
      resize(clamp(value, fitScale(), maxScale));
      const rect = artwork.getBoundingClientRect();
      const dy = rect.top + y * scale - to.y;
      viewport.scrollTo(viewport.scrollLeft + rect.left + x * scale - to.x,
        viewport.scrollTop + (pageScroll && !reactionScroll ? 0 : dy));
      if (outerScroll) {
        const remaining = artwork.getBoundingClientRect().top + y * scale - to.y;
        if (Math.abs(remaining) > 1) outerScroll.scrollBy(0, remaining);
      }
      previousWidth = viewport.clientWidth;
      previousHeight = viewport.clientHeight;
    }
    function fit() {
      if (!viewport.clientWidth) return;
      fitted = true;
      resize(fitScale());
      viewport.scrollTo(0, 0);
    }
    function focus({ left, top, width: targetWidth, scale: targetScale }) {
      if (!viewport.clientWidth) return;
      fitted = false;
      resize(clamp(targetScale ?? viewport.clientWidth / targetWidth, fitScale(), maxScale));
      previousWidth = viewport.clientWidth;
      previousHeight = viewport.clientHeight;
      viewport.scrollTo(left * scale, top * scale);
    }
    const observer = new ResizeObserver(() => {
      if (!viewport.clientWidth || pinchScale !== undefined) return;
      if (viewport.clientWidth === previousWidth && viewport.clientHeight === previousHeight &&
        height() === previousArtworkHeight) return;
      if (fitted) resize(fitScale());
      else {
        const left = viewport.scrollLeft + (previousWidth || viewport.clientWidth) / 2;
        const top = viewport.scrollTop + (previousHeight || viewport.clientHeight) / 2;
        const oldScale = scale;
        resize(Math.max(scale, fitScale()));
        viewport.scrollTo(left * scale / oldScale - viewport.clientWidth / 2,
          top * scale / oldScale - viewport.clientHeight / 2);
      }
      previousWidth = viewport.clientWidth;
      previousHeight = viewport.clientHeight;
    });
    observer.observe(viewport);
    observer.observe(artwork);
    const gesture = gestures(viewport, {
      zoomWithPlainWheel: isAtlas && !wheelNeedsControl,
      pan: (dx, dy, event) => {
        if (pageScroll) {
          const top = viewport.scrollTop;
          viewport.scrollBy(-dx, reactionScroll ? -dy : 0);
          pageScroll.scrollBy(0, top - viewport.scrollTop - dy);
          return;
        }
        if (reactionScroll && event.type === "touchmove" && Math.abs(dy) > Math.abs(dx) &&
          viewport.scrollHeight <= viewport.clientHeight + 1) {
          reactionScroll.scrollBy(0, -dy);
          return;
        }
        viewport.scrollBy(-dx, -dy);
      },
      zoom: (factor, from, to) => change(scale * factor, artworkPoint(from), to),
      beginPinch: (from) => {
        const anchor = artworkPoint(from);
        const initialScale = scale;
        const origin = artwork.getBoundingClientRect();
        const viewWidth = viewport.clientWidth;
        const viewHeight = viewport.clientHeight;
        const contentLeft = viewport.getBoundingClientRect().left + viewport.clientLeft;
        const originalOuterTop = outerScroll?.scrollTop ?? 0;
        const contentTop = origin.top + viewport.scrollTop + originalOuterTop;
        const minScale = fitScale();
        const artworkHeight = height();
        const verticalOnPage = pageScroll && !reactionScroll;
        const visibleOuterHeight = outerScroll?.clientHeight ?? 0;
        const outerContentHeight = outerScroll?.scrollHeight ?? 0;
        let scrollTarget;
        pinchScale = initialScale;
        return {
          update(factor, to) {
            const value = clamp(initialScale * factor, minScale, maxScale);
            const artworkWidth = Math.ceil(width * value);
            const stageHeight = Math.ceil(artworkHeight * value);
            const rightLimit = contentLeft + Math.max(0, viewWidth - artworkWidth) / 2;
            const leftLimit = rightLimit - Math.max(0, artworkWidth - viewWidth);
            const innerRoom = verticalOnPage ? 0 : Math.max(0, stageHeight - viewHeight);
            const outerGrowth = verticalOnPage ? stageHeight - viewHeight : 0;
            const outerRoom = Math.max(0, outerContentHeight + outerGrowth - visibleOuterHeight);
            const left = clamp(to.x - anchor.x * value, leftLimit, rightLimit);
            const top = clamp(to.y - anchor.y * value, contentTop - innerRoom - outerRoom, contentTop);
            const combinedTop = contentTop - top;
            const outerTop = clamp(originalOuterTop, Math.max(0, combinedTop - innerRoom),
              Math.min(combinedTop, outerRoom));
            scrollTarget = { left: rightLimit - left, innerTop: combinedTop - outerTop, outerTop };
            pinchScale = value;
            // Keep the layout and scroll offsets stable while the two fingers move.
            artwork.style.transform =
              `translate(${left - origin.left}px, ${top - origin.top}px) scale(${value})`;
            viewport.dispatchEvent(new Event("figurezoom"));
          },
          finish() {
            const value = pinchScale;
            pinchScale = undefined;
            if (scrollTarget) {
              fitted = false;
              resize(value);
              viewport.scrollTo(scrollTarget.left, scrollTarget.innerTop);
              if (outerScroll) outerScroll.scrollTop = scrollTarget.outerTop;
              previousWidth = viewport.clientWidth;
              previousHeight = viewport.clientHeight;
            }
            viewport.dispatchEvent(new Event("figurezoom"));
          },
        };
      },
    });
    fit();
    return {
      fit,
      focus,
      scale: () => pinchScale ?? scale,
      pinching: () => pinchScale !== undefined,
      disconnect() { observer.disconnect(); gesture(); },
    };
  }
  return { attach, gestures };
})();
