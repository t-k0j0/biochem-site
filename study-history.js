(() => {
  "use strict";

  const site = new URL("./", location.href);
  const key = "biochem:study-document-link";

  function pageLabel(url) {
    if (url.origin !== site.origin || !url.pathname.startsWith(site.pathname)) return;
    switch (url.pathname.slice(site.pathname.length)) {
      case "":
      case "index.html":
        return "前のページ";
      case "lab.html":
        return url.searchParams.get("view") === "reference" ? "講義の研究例・補足" : "実験手法";
      case "glycolysis-review.html":
        return "解糖系の連続図";
      case "copyright.html":
        return "著作権・利用条件";
    }
  }

  function clickedLink(event) {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    const target = link?.getAttribute("target");
    if (!link || link.hasAttribute("download") || (target && target !== "_self")) return;
    try {
      return new URL(link.getAttribute("href"), document.baseURI);
    } catch {
      return undefined;
    }
  }

  function remember(destination, label) {
    if (!pageLabel(destination)) return;
    const from = new URL(location.href);
    if (from.pathname === destination.pathname && from.search === destination.search) return;
    from.hash = "";
    try {
      sessionStorage.setItem(key, JSON.stringify({ from: from.href, to: destination.href, label }));
    } catch {}
  }

  function previousLabel() {
    if (history.length < 2 || !document.referrer ||
        performance.getEntriesByType("navigation")[0]?.type !== "navigate") return;
    const referrer = new URL(document.referrer);
    referrer.hash = "";
    try {
      const entry = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (entry?.from === referrer.href && entry.to === location.href) return entry.label;
    } catch {}
    return pageLabel(referrer);
  }

  function track(label) {
    document.addEventListener("click", event => {
      const destination = clickedLink(event);
      if (destination && pageLabel(destination)) remember(destination, label());
    });
  }

  function saveView(entry, view) {
    try {
      sessionStorage.setItem("biochem:study-view:" + entry, JSON.stringify(view));
    } catch {}
  }

  function savedView(entry) {
    if (!entry) return;
    try {
      return JSON.parse(sessionStorage.getItem("biochem:study-view:" + entry));
    } catch {
      return undefined;
    }
  }

  function bindBackLink(link) {
    if (!history.state?.studyDocumentBackLabel) {
      const label = previousLabel();
      if (label) history.replaceState({ ...history.state, studyDocumentBackLabel: label }, "");
    }
    const label = history.state?.studyDocumentBackLabel;
    if (!label) return;
    link.textContent = "← " + label + "に戻る";
    link.addEventListener("click", event => {
      if (!clickedLink(event)) return;
      event.preventDefault();
      history.back();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const link = document.getElementById("copyright-return");
    if (link) {
      bindBackLink(link);
      track(() => "著作権・利用条件");
    }
  });
  window.studyHistory = { clickedLink, previousLabel, remember, saveView, savedView, track };
})();
