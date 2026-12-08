(async () => {
  if (location.origin !== "https://t-k0j0.github.io" ||
      !location.pathname.startsWith("/biochem-site/")) return;

  const {measurementId, page} = document.currentScript.dataset;
  const preferenceKey = "biochem-site:ga4-opt-out";
  const isExcluded = () => localStorage.getItem(preferenceKey) === "1";

  const disableKey = "ga-disable-" + measurementId;
  const enrollmentDigest = "9a6f6b96149be32d4f1dc5af08141c196d4c540442698d3cb54416e748fd27fa";
  const enrollmentCode = location.hash.slice(1);
  if (location.pathname === "/biochem-site/index.html" && /^[A-Za-z0-9_-]{43}$/.test(enrollmentCode)) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(enrollmentCode));
    const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    if (hex === enrollmentDigest) {
      window[disableKey] = true;
      try { localStorage.setItem(preferenceKey, "1"); } catch {}
      history.replaceState(history.state, "", "/biochem-site/");
      return;
    }
  }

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
