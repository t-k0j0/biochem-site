(() => {
  "use strict";

  const selector = 'a[href]:not(:is(.site-nav, .reaction-tabs, .site-copyright, [role="tablist"]) a, [role="tab"])';
  const prefix = "biochem-visited-link:";
  const visited = new Map();

  function linkKey(link) {
    const href = link.getAttribute("href");
    if (!href?.trim()) return null;
    try {
      const url = new URL(href, document.baseURI);
      if (url.protocol !== "http:" && url.protocol !== "https:") return null;
      if (url.origin === location.origin && url.pathname.endsWith("/index.html")) {
        url.pathname = url.pathname.slice(0, -"index.html".length);
      }
      return prefix + url.href;
    } catch {
      return null;
    }
  }

  function isVisited(key) {
    if (!visited.has(key)) {
      let stored = false;
      try { stored = localStorage.getItem(key) === "1"; } catch {}
      visited.set(key, stored);
    }
    return visited.get(key);
  }

  function updateLink(link) {
    const key = link.matches(selector) && linkKey(link);
    link.toggleAttribute("data-link-visited", Boolean(key && isVisited(key)));
  }

  function markVisited(event) {
    // Capture the URL before handlers replace the link or change the fragment.
    const link = event.target.closest?.(selector);
    const key = link && linkKey(link);
    if (!key) return;
    visited.set(key, true);
    try { localStorage.setItem(key, "1"); } catch {}
    document.querySelectorAll(selector).forEach(candidate => {
      if (linkKey(candidate) === key) candidate.setAttribute("data-link-visited", "");
    });
  }

  document.querySelectorAll(selector).forEach(updateLink);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === "attributes") {
        if (record.target.localName === "a") updateLink(record.target);
        continue;
      }
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(selector)) updateLink(node);
        node.querySelectorAll(selector).forEach(updateLink);
      }
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });

  document.addEventListener("click", markVisited, true);
  document.addEventListener("auxclick", event => { if (event.button === 1) markVisited(event); }, true);
  window.addEventListener("storage", event => {
    if (event.key !== null && !event.key.startsWith(prefix)) return;
    if (event.storageArea !== localStorage) return;
    if (event.key === null) visited.clear();
    else visited.set(event.key, event.newValue === "1");
    document.querySelectorAll(selector).forEach(updateLink);
  });
})();
