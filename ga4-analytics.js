(() => {
  if (location.origin !== "https://t-k0j0.github.io" ||
      !location.pathname.startsWith("/biochem-site/")) return;

  const {measurementId, page} = document.currentScript.dataset;
  const preferenceKey = "biochem-site:ga4-opt-out";
  const isExcluded = () => localStorage.getItem(preferenceKey) === "1";

  if (page === "copyright.html") {
    const panel = document.getElementById("analytics-opt-out");
    const button = document.getElementById("analytics-preference");
    const status = document.getElementById("analytics-preference-status");
    if (!panel || !button || !status) return;

    function updatePreferencePanel() {
      panel.hidden = location.hash !== "#analytics-opt-out";
      if (panel.hidden) return;
      try {
        const excluded = isExcluded();
        button.textContent = excluded ? "このブラウザーの計測を再開する" : "このブラウザーで計測しない";
        status.textContent = excluded ? "このブラウザーは集計対象外です。" : "このブラウザーは集計対象です。";
      } catch {
        button.disabled = true;
        status.textContent = "このブラウザーでは設定を保存できません。";
      }
    }

    button.addEventListener("click", () => {
      try {
        if (isExcluded()) localStorage.removeItem(preferenceKey);
        else localStorage.setItem(preferenceKey, "1");
      } catch {
        status.textContent = "このブラウザーでは設定を保存できません。";
        return;
      }
      updatePreferencePanel();
    });
    window.addEventListener("hashchange", updatePreferencePanel);
    updatePreferencePanel();
    return;
  }

  const disableKey = "ga-disable-" + measurementId;
  function updateExclusion() {
    try { window[disableKey] = isExcluded(); } catch {}
  }
  window.addEventListener("storage", event => {
    if (event.key === preferenceKey || event.key === null) updateExclusion();
  });
  window.addEventListener("pageshow", updateExclusion);
  updateExclusion();
  if (window[disableKey]) return;

  const sections = new Map([
    ["map-nav-link", "/map"],
    ["review-nav-link", "/review"],
    ["advanced-nav-link", "/advanced"],
    ["progress-nav-link", "/progress"],
  ]);
  const siteUrl = "https://t-k0j0.github.io/biochem-site";
  window.dataLayer ??= [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", measurementId, {
    send_page_view: false,
    page_location: siteUrl + "/",
    page_referrer: "",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
  tag.referrerPolicy = "no-referrer";
  document.head.append(tag);

  let previousSection;

  function record(section) {
    if (window[disableKey] || !section || section === previousSection) return;
    previousSection = section;
    gtag("event", "page_view", {
      page_location: siteUrl + section,
      page_referrer: "",
    });
  }

  if (page === "index.html") {
    const navigation = document.getElementById("map-nav-link")?.closest("nav");
    if (!navigation) return;
    function recordCurrentSection() {
      const current = navigation.querySelector('a[aria-current="page"]');
      record(sections.get(current?.id));
    }
    new MutationObserver(recordCurrentSection).observe(navigation, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-current"],
    });
    recordCurrentSection();
  } else if (page === "lab.html") {
    record("/lab");
  } else if (page === "glycolysis-review.html") {
    record("/glycolysis-review");
  }
})();
