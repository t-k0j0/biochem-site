"use strict";

const FigureZoom = (() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const maxScale = 4;
  const platform = navigator.userAgentData?.platform || navigator.platform;
  const wheelNeedsControl = /^Mac/i.test(platform);

  function scrollPan(horizontal, vertical) {
    let fractionX = 0;
    let fractionY = 0;
    return (dx, dy) => {
      const x = fractionX - dx;
      const y = fractionY - dy;
      const pixelsX = Math.round(x);
      let remainingY = Math.round(y);
      fractionX = x - pixelsX;
      fractionY = y - remainingY;
      if (pixelsX) horizontal.scrollLeft += pixelsX;
      for (const element of vertical) {
        if (!remainingY) break;
        const before = element.scrollTop;
        const limit = Math.max(0, element.scrollHeight - element.clientHeight);
        const target = clamp(before + remainingY, 0, limit);
        if (target === before) continue;
        element.scrollTop = target;
        remainingY -= target - before;
      }
    };
  }

  // Track pointers without capturing taps on the controls inside the artwork.
  function gestures(surface, { beginPan, zoom, beginPinch, zoomWithPlainWheel = false }) {
    const touches = new Map();
    let touchStart;
    let pinch;
    let pinchFrame = 0;
    let afterPinch = false;
    let pan;
    let panFrame = 0;
    let panX = 0;
    let panY = 0;
    let lastTouchEnd = -Infinity;
    let pointer;
    let nativeGesture;
    let moved = false;
    let suppressUntil = 0;
    const controller = new AbortController();
    const listener = { signal: controller.signal };
    const point = (event) => ({ x: event.clientX, y: event.clientY });
    const touchPoint = (touch) => ({ ...point(touch), target: touch.target });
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
        if (touches.has(touch.identifier)) touches.set(touch.identifier, touchPoint(touch));
      }
      return measure();
    }
    function suppressClick() {
      suppressUntil = performance.now() + 420;
    }
    function paintPan() {
      panFrame = 0;
      if (panX || panY) pan(panX, panY);
      panX = panY = 0;
    }
    function finishPan() {
      cancelAnimationFrame(panFrame);
      paintPan();
      pan = undefined;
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
      if (!nativeGesture) {
        pan ??= beginPan();
        pan(dx, dy);
      }
      moved = true;
      Object.assign(pointer, next);
    }, listener);
    function endPointer(event) {
      if (pointer?.id !== event.pointerId) return;
      pointer = undefined;
      finishPan();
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
        touches.set(touch.identifier, touchPoint(touch));
      }
      touchStart = updateTouches(event.touches);
      if (touches.size === 2) {
        finishPan();
        if (!pinch && touchStart.distance) {
          pinch = { distance: touchStart.distance, view: beginPinch(touchStart) };
        }
        afterPinch = true;
        moved = true;
        event.preventDefault();
        suppressClick();
      }
    }, { ...listener, passive: false });
    window.addEventListener("touchmove", (event) => {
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
      } else if (event.touches.length === 1) {
        const threshold = afterPinch ? 12 : moved ? 0 : 6;
        const distance = Math.hypot(dx, dy);
        if (distance <= threshold) {
          if (afterPinch && event.cancelable) event.preventDefault();
          return;
        }
        // A normal drag catches up to the finger once it is distinct from a tap.
        const ratio = afterPinch ? (distance - threshold) / distance : 1;
        afterPinch = false;
        pan ??= beginPan();
        panX += dx * ratio;
        panY += dy * ratio;
        if (!panFrame) panFrame = requestAnimationFrame(paintPan);
      }
      event.preventDefault();
      moved = true;
      touchStart = next;
    }, { ...listener, capture: true, passive: false });
    function endTouch(event) {
      let ended = false;
      for (const touch of event.changedTouches) ended = touches.delete(touch.identifier) || ended;
      if (!ended) return;
      if (afterPinch && event.cancelable) event.preventDefault();
      finishPan();
      finishPinch();
      if (!touches.size) lastTouchEnd = performance.now();
      if (moved) suppressClick();
      touchStart = updateTouches(event.touches);
    }
    window.addEventListener("touchend", endTouch, { ...listener, capture: true, passive: false });
    window.addEventListener("touchcancel", endTouch, { ...listener, capture: true });
    window.addEventListener("blur", () => {
      if (pointer && surface.hasPointerCapture(pointer.id)) surface.releasePointerCapture(pointer.id);
      pointer = undefined;
      touches.clear();
      touchStart = undefined;
      finishPan();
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
    return {
      touchTarget: () => touchStart?.target ?? null,
      disconnect() {
        finishPan();
        finishPinch();
        controller.abort();
      },
    };
  }

  function attach(viewport, stage, artwork, { width, height, continuous = false, isAtlas = false, showControls = false, restorePageOnFit = false }) {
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
    let pagePositionBeforeZoom;
    function rememberPagePosition() {
      if (!restorePageOnFit || !outerScroll || !fitted || pagePositionBeforeZoom) return;
      pagePositionBeforeZoom = {
        detailTop: outerScroll.scrollTop,
        windowX: window.scrollX,
        windowY: window.scrollY,
      };
    }
    function fitAndRestorePage() {
      const saved = pagePositionBeforeZoom;
      fit();
      if (saved) {
        outerScroll.scrollTop = saved.detailTop;
        window.scrollTo({ left: saved.windowX, top: saved.windowY, behavior: "instant" });
      }
    }
    const fitScale = () => Math.min(viewport.clientWidth / width, 1);
    const toolbar = showControls ? document.createElement("div") : null;
    const scaleLabel = toolbar ? document.createElement("output") : null;
    if (toolbar) {
      toolbar.className = "figure-preview-controls";
      toolbar.setAttribute("role", "group");
      toolbar.setAttribute("aria-label", "図の倍率");
      scaleLabel.className = "figure-preview-status";
      const button = (label, action) => {
        const control = document.createElement("button");
        control.type = "button";
        control.textContent = label;
        control.addEventListener("click", action);
        return control;
      };
      const scaleBy = (factor) => {
        const target = clamp(scale * factor, fitScale(), maxScale);
        if (target === scale) return;
        if (restorePageOnFit && target === fitScale()) {
          fitAndRestorePage();
          return;
        }
        const rect = viewport.getBoundingClientRect();
        const center = { x: rect.left + viewport.clientWidth / 2, y: rect.top + viewport.clientHeight / 2 };
        change(target, artworkPoint(center), center);
      };
      toolbar.append(button("幅に合わせる", fitAndRestorePage), button("縮小", () => scaleBy(1 / 1.35)),
        button("拡大", () => scaleBy(1.35)), scaleLabel);
    }
    function reportScale(value) {
      if (scaleLabel) scaleLabel.textContent = Math.round(value * 100) + "%";
    }
    function resize(value) {
      scale = value;
      reportScale(value);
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
      if (pagePositionBeforeZoom && value <= fitScale()) {
        fitAndRestorePage();
        return;
      }
      if (value > fitScale()) rememberPagePosition();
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
      pagePositionBeforeZoom = undefined;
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
      beginPan: () => {
        if (isAtlas) return scrollPan(viewport, [viewport]);
        const scrollers = pageScroll && !reactionScroll ? [] : [viewport];
        for (let parent = viewport.parentElement; parent; parent = parent.parentElement) {
          const overflow = getComputedStyle(parent).overflowY;
          if (parent === document.scrollingElement || /^(auto|scroll|overlay)$/.test(overflow)) {
            scrollers.push(parent);
          }
        }
        return scrollPan(viewport, scrollers);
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
            if (value > minScale) rememberPagePosition();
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
            reportScale(value);
            // Keep the layout and scroll offsets stable while the two fingers move.
            artwork.style.transform =
              `translate(${left - origin.left}px, ${top - origin.top}px) scale(${value})`;
            viewport.dispatchEvent(new Event("figurezoom"));
          },
          finish() {
            const value = pinchScale;
            pinchScale = undefined;
            if (scrollTarget && pagePositionBeforeZoom && value <= fitScale()) {
              fitAndRestorePage();
            } else if (scrollTarget) {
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
      toolbar,
      fit,
      focus,
      view() {
        return { fitted, scale, left: viewport.scrollLeft / scale, top: viewport.scrollTop / scale };
      },
      restore(view) {
        if (view.fitted) {
          fit();
          viewport.scrollTo(view.left * scale, view.top * scale);
        } else focus(view);
      },
      scale: () => pinchScale ?? scale,
      pinching: () => pinchScale !== undefined,
      touchTarget: gesture.touchTarget,
      disconnect() { observer.disconnect(); gesture.disconnect(); },
    };
  }
  function previewButton(source, description = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "figure-preview-button";
    button.textContent = "図を拡大";
    const figureName = source.alt.trim();
    if (figureName) button.setAttribute("aria-label", `図を拡大（${figureName}）`);
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", () => openImagePreview(source, button, description));
    return button;
  }

  function openImagePreview(source, trigger, description) {
    const dialog = document.createElement("dialog");
    dialog.className = "figure-preview-dialog";
    dialog.setAttribute("aria-label", source.alt || "教材の図");
    const title = document.createElement("h2");
    title.textContent = "図の拡大表示";
    const control = (label, onClick) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", onClick);
      return button;
    };
    const header = document.createElement("header");
    header.className = "dialog-top";
    header.append(title, control("閉じる", () => dialog.close()));
    const status = document.createElement("p");
    status.className = "figure-preview-status";
    status.setAttribute("role", "status");
    status.textContent = "図を読み込み中";
    dialog.append(header);
    let followedFigureLink = false;
    if (description) {
      const caption = document.createElement("p");
      caption.id = "figure-preview-description";
      caption.className = "figure-preview-description";
      if (typeof description === "string") {
        caption.textContent = description;
      } else {
        caption.append(...Array.from(description.childNodes, node => node.cloneNode(true)));
        caption.addEventListener("click", event => {
          const link = event.target.closest('a[href^="#"]');
          if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          followedFigureLink = true;
          dialog.close();
        });
      }
      dialog.setAttribute("aria-describedby", caption.id);
      dialog.append(caption);
    }
    dialog.append(status);
    document.body.append(dialog);
    dialog.showModal();

    let viewer;
    dialog.addEventListener("close", () => {
      viewer?.disconnect();
      dialog.remove();
      if (!followedFigureLink && trigger.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });

    const image = new Image();
    image.src = source.currentSrc || source.src;
    image.alt = source.alt;
    image.decode().then(() => {
      if (!dialog.open) return;
      const frame = document.createElement("section");
      frame.className = "zoomable-panel";
      const viewport = document.createElement("div");
      viewport.className = "figure-viewport";
      viewport.tabIndex = 0;
      viewport.setAttribute("role", "region");
      viewport.setAttribute("aria-label", "拡大した図の表示範囲");
      const stage = document.createElement("div");
      stage.className = "figure-stage";
      const artwork = document.createElement("div");
      artwork.className = "figure-artwork";
      const vector = /\.svg(?:$|[?#])/i.test(image.src);
      const width = Math.max(image.naturalWidth, vector ? 720 : 1);
      artwork.style.width = width + "px";
      artwork.append(image);
      stage.append(artwork);
      viewport.append(stage);
      frame.append(viewport);

      status.replaceWith(frame);
      viewer = attach(viewport, stage, artwork, {width, height: () => artwork.offsetHeight, showControls: true});
      frame.before(viewer.toolbar);
    }, () => {
      if (dialog.open) status.textContent = "図を読み込めませんでした。";
    });
  }

  return { attach, gestures, scrollPan, previewButton };
})();
