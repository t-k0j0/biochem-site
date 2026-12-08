"use strict";

const FigureZoom = (() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const maxScale = 4;
  const platform = navigator.userAgentData?.platform || navigator.platform;
  const wheelNeedsControl = /^Mac/i.test(platform);

  // Track pointers without capturing taps on the controls inside the artwork.
  function gestures(surface, { pan, zoom, shouldPan = () => true }) {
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
      if (wheelNeedsControl && !event.ctrlKey) return;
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

  function controls(container, { fit, fitScale, scale, change, grouped, scaleSlider }) {
    const output = document.createElement("output");
    output.setAttribute("aria-label", "倍率");
    function control(text, label, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.setAttribute("aria-label", label);
      button.addEventListener("click", action);
      return button;
    }
    const zoomOut = control("−", "縮小", () => change(scale() / 1.25));
    const zoomIn = control("＋", "拡大", () => change(scale() * 1.25));
    const fitWidth = control("幅に合わせる", "幅に合わせる", fit);
    const actualSize = control("原寸", "原寸", () => change(1));
    let slider;
    const sliderSteps = 1000;
    if (grouped) {
      const scaleControls = document.createElement("div");
      scaleControls.className = "map-scale-controls";
      scaleControls.append(zoomOut);
      if (scaleSlider) {
        slider = document.createElement("input");
        slider.type = "range";
        slider.min = "0";
        slider.max = String(sliderSteps);
        slider.setAttribute("aria-label", "地図の拡大率");
        slider.addEventListener("input", () => {
          const min = fitScale();
          change(min * (maxScale / min) ** (slider.valueAsNumber / sliderSteps));
        });
        scaleControls.append(slider);
      }
      scaleControls.append(output, zoomIn);
      const presets = document.createElement("div");
      presets.className = "map-scale-presets";
      presets.append(fitWidth, actualSize);
      container.append(scaleControls, presets);
    } else {
      container.append(zoomOut, fitWidth, actualSize, zoomIn, output);
    }
    return (value) => {
      output.value = Math.round(value * 100) + "%";
      if (slider) {
        const min = fitScale();
        slider.valueAsNumber = Math.round(sliderSteps * Math.log(value / min) / Math.log(maxScale / min));
        slider.setAttribute("aria-valuetext", output.value);
      }
    };
  }

  function attach(viewport, stage, artwork, toolbar, {
    width, height, groupedControls = false, scaleSlider = false, preserveVerticalOnFit = false, continuous = false,
  }) {
    let scale = 1;
    let fitted = true;
    let previousWidth = 0;
    let previousHeight = 0;
    const reactionScroll = viewport.closest(".advanced-content, .course-mechanism")
      ?.closest(".reaction-content, .lecture-chapter-scroll");
    const pageScroll = continuous ? reactionScroll : null;
    const fitScale = () => Math.min(viewport.clientWidth / width, 1);
    const center = () => {
      const rect = viewport.getBoundingClientRect();
      if (pageScroll) {
        const page = pageScroll.getBoundingClientRect();
        const top = Math.max(rect.top, page.top);
        const bottom = Math.max(top, Math.min(rect.bottom, page.bottom));
        return { x: rect.left + viewport.clientWidth / 2, y: (top + bottom) / 2 };
      }
      return { x: rect.left + viewport.clientWidth / 2, y: rect.top + viewport.clientHeight / 2 };
    };
    function resize(value) {
      scale = value;
      const stageHeight = Math.ceil(height() * scale) + "px";
      artwork.style.transform = "scale(" + scale + ")";
      stage.style.width = Math.ceil(width * scale) + "px";
      stage.style.height = stageHeight;
      if (reactionScroll) viewport.style.setProperty("--figure-stage-height", stageHeight);
      display(scale);
    }
    function change(value, from = center(), to = from) {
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
    function fitMapWidth() {
      const top = viewport.scrollTop / scale;
      fit();
      viewport.scrollTop = top * scale;
    }
    function fitSeriesWidth() {
      change(fitScale());
      fitted = true;
      viewport.scrollLeft = 0;
    }
    const display = controls(toolbar, {
      fit: pageScroll ? fitSeriesWidth : preserveVerticalOnFit ? fitMapWidth : fit,
      fitScale, scale: () => scale, change, grouped: groupedControls, scaleSlider,
    });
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
