(() => {
  "use strict";

  const formulas = new Map(Object.entries(window.studyMathCatalog));
  const compactTex = tex => tex.replace(/\s+/g, "").replaceAll("=", "\\eq")
    .replaceAll("[S]", "\\br{S}").replaceAll("\\max", "\\text{max}");
  const canonicalTex = new Map([...formulas.keys()].map(tex => [compactTex(tex), tex]));
  const aliases = new Map([...formulas].flatMap(([tex, [, , , names]]) =>
    names.map(name => [name, tex])));
  const escapePattern = text => text.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&");
  const legacy = [...aliases.keys()].sort((a, b) => b.length - a.length)
    .map(label => {
      const start = /^[a-z0-9]/i.test(label) ? "(?<![a-zA-Z0-9_])" : "";
      const end = /[a-z0-9]$/i.test(label) ? "(?![a-zA-Z0-9_])" : "";
      return start + escapePattern(label) + end;
    });
  const markup = /\\\((.+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  const pattern = new RegExp([markup.source, ...legacy].filter(Boolean).join("|"), "g");
  const svgNS = "http://www.w3.org/2000/svg";
  const excluded = "script, style, template, textarea, code, pre, svg, [contenteditable], .study-math";

  function accessibleText(tex, aliases) {
    return aliases[0] ?? ({
      "P_i": "Pᵢ",
      "\\text{H}_3\\text{PO}_4": "H₃PO₄",
      "\\text{H}_2\\text{PO}_4^{-}": "H₂PO₄⁻",
      "\\text{HPO}_4^{2-}": "HPO₄²⁻",
      "v\\eq\\frac{V_{\\text{max}}}{2}": "v = Vmax の半分",
      "k_{\\text{cat}}\\eq\\frac{V_{\\text{max}}}{\\br{E}_0}": "kcat = Vmax を活性部位のモル濃度で割った値",
      "v\\eq\\frac{V_{\\text{max}}\\br{S}}{K_m+\\br{S}}": "初速度 v は、Vmax と基質濃度の積を、Km と基質濃度の和で割った値",
    }[tex] ?? tex);
  }

  function extract(match) {
    const [raw, inline, display] = match;
    const source = inline ?? display;
    const tex = source === undefined ? aliases.get(raw) : canonicalTex.get(compactTex(source));
    const formula = formulas.get(tex);
    return formula ? {tex, formula, display: display !== undefined} : null;
  }

  function imageFor({tex, formula, display}) {
    const [asset, width, height, names] = formula;
    const image = document.createElement("img");
    image.className = "study-math" + (display ? " study-math-display" : "");
    image.src = asset;
    image.alt = accessibleText(tex, names);
    image.style.width = width + "em";
    image.style.aspectRatio = width + " / " + height;
    return image;
  }

  function appendMath(value, prose, formula) {
    let offset = 0;
    for (const match of value.matchAll(pattern)) {
      const expression = extract(match);
      if (!expression) continue;
      prose(value.slice(offset, match.index));
      formula(match[0], imageFor(expression));
      offset = match.index + match[0].length;
    }
    prose(value.slice(offset));
    return offset !== 0;
  }

  function renderText(node) {
    const value = node.data;
    if (value.search(pattern) < 0 || !node.parentElement || node.parentElement.closest(excluded)) return;
    const result = document.createDocumentFragment();
    if (appendMath(value, text => result.append(text), (_, image) => result.append(image))) node.replaceWith(result);
  }

  function render(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      renderText(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(excluded)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const pending = [];
    while (walker.nextNode()) pending.push(walker.currentNode);
    for (const text of pending) renderText(text);
  }

  function svgLabel(source, x, y, anchor, size) {
    const tex = aliases.get(source) ?? source;
    const entry = formulas.get(tex);
    if (!entry) return null;
    const [asset, relativeWidth, relativeHeight, names] = entry;
    const width = size * relativeWidth;
    const height = size * relativeHeight;
    const node = document.createElementNS(svgNS, "image");
    node.setAttribute("href", asset);
    node.setAttribute("x", x - width * ({start: 0, middle: .5, end: 1}[anchor] ?? .5));
    node.setAttribute("y", y - height * .74);
    node.setAttribute("width", width);
    node.setAttribute("height", height);
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", accessibleText(tex, names));
    return node;
  }

  window.studyMath = {
    render,
    append: appendMath,
    display: tex => imageFor({tex, formula: formulas.get(tex), display: true}),
    svgLabel,
    plainText: value => value.replace(markup, (raw, inline, display) => {
      const expression = extract([raw, inline, display]);
      return expression ? accessibleText(expression.tex, expression.formula[3]) : raw;
    }),
  };
})();
