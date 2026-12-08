(() => {
  for (const counter of document.querySelectorAll("[data-access-count]")) {
    fetch(counter.dataset.accessCount, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).then(response => {
      if (response.ok) return response.json();
    }).then(data => {
      if (typeof data?.count !== "string" || !/^\d+(?:[,. '\u00a0\u202f]\d{3})*$/.test(data.count)) return;
      const count = Number(data.count.replace(/\D/g, ""));
      if (!Number.isSafeInteger(count)) return;
      counter.append(count.toLocaleString("ja-JP"), "回");
      counter.hidden = false;
    }).catch(() => {
      // Leave the counter hidden when the service is unavailable.
    });
  }
})();
