"use strict";

const FigureZoom = (() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const maxScale = 4;
  const platform = navigator.userAgentData?.platform || navigator.platform;
  const wheelNeedsControl = /^Mac/i.test(platform);

  // Track pointers without capturing taps on the controls inside the artwork.
  function gestures(surface, { pan, zoom, shouldPan = () => true, zoomWithPlainWheel = false }) {
    const points = new Map();
    let start;
    let nativeGesture;
    let moved = false;
    let suppressUntil = 0;
    const controller = new AbortController();
    const listener = { signal: controller.signal };
    const measure = () => {
      const [first, second] = points.values();
      return second ? {
        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2,
        distance: Math.hypot(first.x - second.x, first.y - second.y),
      } : first;
    };
    function keepPointers(event) {
      if (!event.isTrusted) return;
      for (const id of points.keys()) {
        if (!surface.hasPointerCapture(id)) surface.setPointerCapture(id);
      }
    }
    surface.addEventListener("dragstart", event => event.preventDefault(), listener);
    surface.addEventListener("selectstart", (event) => {
      if (points.size) event.preventDefault();
    }, listener);
    surface.addEventListener("pointerdown", (event) => {
      if ((event.pointerType !== "touch" && event.button !== 0) || points.size >= 2) return;
      if (!points.size) {
        moved = false;
        suppressUntil = 0;
      }
      points.set(event.pointerId, { x: event.clientX, y: event.clientY });
      start = measure();
      if (points.size === 2) keepPointers(event);
    }, listener);
    window.addEventListener("pointermove", (event) => {
      if (!points.has(event.pointerId)) return;
      points.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const next = measure();
      if (nativeGesture && points.size < 2) {
        start = next;
        return;
      }
      const dx = next.x - start.x;
      const dy = next.y - start.y;
      if (next.distance && start.distance) {
        zoom(next.distance / start.distance, start, next);
      } else {
        if (!moved && Math.hypot(dx, dy) < 6) return;
        if (!moved) keepPointers(event);
        if (shouldPan(event)) pan(dx, dy, event);
      }
      moved = true;
      start = next;
    }, listener);
    function end(event) {
      if (!points.delete(event.pointerId)) return;
      if (moved) suppressUntil = performance.now() + 420;
      start = measure();
    }
    window.addEventListener("pointerup", end, listener);
    window.addEventListener("pointercancel", end, listener);
    window.addEventListener("blur", () => {
      for (const id of points.keys()) {
        if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
      }
      points.clear();
      nativeGesture = undefined;
    }, listener);

    surface.addEventListener("wheel", (event) => {
      if (event.defaultPrevented || !event.cancelable || !event.deltaY) return;
      if (!zoomWithPlainWheel && !event.ctrlKey) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const factor = Math.exp(clamp(-event.deltaY * unit * .003, -.35, .35));
      const point = { x: event.clientX, y: event.clientY };
      zoom(factor, point, point);
    }, { ...listener, passive: false });

    // Safari also supplies scale changes through GestureEvent, including trackpad pinches.
    surface.addEventListener("gesturestart", (event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      const { left, top, width, height } = surface.getBoundingClientRect();
      nativeGesture = {
        x: event.clientX ?? left + width / 2,
        y: event.clientY ?? top + height / 2,
        scale: 1,
      };
    }, listener);
    window.addEventListener("gesturechange", (event) => {
      if (!nativeGesture) return;
      event.preventDefault();
      if (!Number.isFinite(event.scale) || event.scale <= 0) return;
      const next = {
        x: event.clientX ?? nativeGesture.x,
        y: event.clientY ?? nativeGesture.y,
        scale: event.scale,
      };
      if (points.size < 2) {
        zoom(next.scale / nativeGesture.scale, nativeGesture, next);
        suppressUntil = performance.now() + 420;
      }
      nativeGesture = next;
    }, { ...listener, passive: false });
    window.addEventListener("gestureend", () => { nativeGesture = undefined; }, listener);
    surface.addEventListener("click", (event) => {
      if (event.detail && performance.now() < suppressUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, { ...listener, capture: true });
    return () => controller.abort();
  }

  function attach(viewport, stage, artwork, { width, height, continuous = false, isAtlas = false }) {
    let scale = 1;
    let fitted = true;
    let previousWidth = 0;
    let previousHeight = 0;
    const reactionScroll = viewport.closest(".advanced-content, .course-mechanism")
      ?.closest(".reaction-content, .lecture-chapter-scroll");
    const pageScroll = continuous ? reactionScroll || viewport.closest(".lecture-chapter-scroll, #detail") : null;
    const fitScale = () => Math.min(viewport.clientWidth / width, 1);
    function resize(value) {
      scale = value;
      const stageHeight = Math.ceil(height() * scale) + "px";
      artwork.style.transform = "scale(" + scale + ")";
      stage.style.width = Math.ceil(width * scale) + "px";
      stage.style.height = stageHeight;
      if (reactionScroll || pageScroll) viewport.style.setProperty("--figure-stage-height", stageHeight);
    }
    function change(value, from, to = from) {
      if (!viewport.clientWidth) return;
      fitted = false;
      const oldRect = artwork.getBoundingClientRect();
      const x = (from.x - oldRect.left) / scale;
      const y = (from.y - oldRect.top) / scale;
      resize(clamp(value, fitScale(), maxScale));
      const rect = artwork.getBoundingClientRect();
      const dy = rect.top + y * scale - to.y;
      viewport.scrollBy(rect.left + x * scale - to.x, pageScroll ? 0 : dy);
      if (pageScroll) pageScroll.scrollBy(0, dy);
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
      if (!viewport.clientWidth) return;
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
          viewport.scrollBy(-dx, 0);
          pageScroll.scrollBy(0, -dy);
          return;
        }
        if (reactionScroll && event.pointerType === "touch" && Math.abs(dy) > Math.abs(dx) &&
          viewport.scrollHeight <= viewport.clientHeight + 1) {
          reactionScroll.scrollBy(0, -dy);
          return;
        }
        viewport.scrollBy(-dx, -dy);
      },
      zoom: (factor, from, to) => change(scale * factor, from, to),
    });
    fit();
    return { fit, focus, scale: () => scale, disconnect() { observer.disconnect(); gesture(); } };
  }
  return { attach, gestures };
})();
