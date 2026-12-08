"use strict";

(() => {
  const aliases = {
    pcr: ["polymerase chain reaction", "ポリメラーゼ連鎖反応", "DNA増幅", "サーマルサイクラー"],
    "rt-qpcr": ["qPCR", "リアルタイム定量PCR", "quantitative PCR", "Ct値", "Cq値"],
    "reverse-transcription-pcr": ["RT-PCR", "reverse transcription PCR", "cDNA合成"],
    "northern-blot": ["Northern blotting", "RNAブロット", "RNAの検出", "ハイブリダイゼーション"],
    "southern-blot": ["Southern blotting", "DNAブロット", "DNAの検出"],
    "western-blot": ["Western blotting", "ウエスタンブロット", "免疫ブロット", "immunoblot", "WB"],
    "sds-page": ["SDSポリアクリルアミドゲル電気泳動", "タンパク質電気泳動"],
    "agarose-electrophoresis": ["agarose gel electrophoresis", "DNA電気泳動", "DNAラダー"],
    "thin-layer-chromatography": ["TLC", "thin layer chromatography", "シリカゲル板", "Rf値"],
    "lc-ms-lipid": ["LCMS", "liquid chromatography mass spectrometry", "液クロ質量分析", "質量電荷比"],
    "gc-fid": ["ガスクロ", "gas chromatography", "水素炎イオン化検出器", "FAME"],
    "lipid-uv-spectroscopy": ["UV-Vis", "紫外可視分光光度計", "石英セル", "吸光度"],
    "mass-spectrometry-ionization": ["マルディ", "エレクトロスプレー", "質量分析", "MALDI", "ESI"],
    "nmr-structure": ["核磁気共鳴", "nuclear magnetic resonance", "NMR分光計"],
    "x-ray-crystallography": ["XRD", "X線回折", "X線結晶学", "回折斑点"],
    "confocal-microscopy": ["共焦点", "confocal", "ピンホール", "スピニングディスク", "ニプコー円盤"],
    "cryo-em-instrument-workflow": ["cryoEM", "クライオ電子顕微鏡", "FIB-SEM", "薄片加工"],
    "flow-cytometry": ["flow cytometry", "フローサイトメーター", "FCM", "ゲート"],
    "fluorescence-cell-sorting": ["fluorescence activated cell sorting", "セルソーター", "FACS"],
    immunohistochemistry: ["IHC", "免疫組織化学", "病理染色", "ミクロトーム"],
    immunocytochemistry: ["ICC", "免疫細胞化学", "細胞の蛍光抗体染色"],
    immunoprecipitation: ["IP", "Co-IP", "共免疫沈降", "抗体ビーズ", "pull-down"],
    elisa: ["enzyme linked immunosorbent assay", "酵素免疫測定法", "酵素免疫測定", "イライザ"],
    "elisa-sandwich": ["sandwich ELISA", "捕捉抗体", "サンドイッチ酵素免疫測定"],
    frap: ["fluorescence recovery after photobleaching", "光退色後蛍光回復", "光褪色", "側方拡散"],
    "membrane-protein-flip": ["fluorescence loss in photobleaching", "蛍光消失", "反復退色", "反復漂白"],
    "sanger-sequencing": ["Sanger sequencing", "ジデオキシ法", "鎖終結法", "サンガーシーケンス"],
    "single-cell-rna-seq": ["scRNA-seq", "single cell RNA sequencing", "シングルセルRNA"],
    "cohort-versus-case-control": ["cohort study", "case control study", "前向き研究", "症例対照研究"],
    "enzyme-kinetics": ["enzyme kinetics", "ミカエリス・メンテン", "Michaelis Menten", "Km", "Vmax"],
    gly: ["glycolysis", "EMP経路", "エムデン・マイヤーホフ経路"],
    neo: ["gluconeogenesis", "糖新生"],
    tca: ["Krebs cycle", "クレブス回路", "クエン酸回路", "citric acid cycle"],
    ox: ["oxidative phosphorylation", "OXPHOS", "呼吸鎖", "電子伝達系"],
    ppp: ["pentose phosphate pathway", "HMPシャント", "五炭糖リン酸経路"],
    beta: ["beta oxidation", "ベータ酸化", "β酸化"],
    urea: ["urea cycle", "オルニチン回路"],
    lactate: ["Cori cycle", "コリ回路", "乳酸回路"],
    "nuclear-transcription": ["transcription", "RNAポリメラーゼ"],
    "rna-3prime-polyadenylation": ["polyadenylation", "polyA tail", "ポリアデニル化"],
    macroautophagy: ["macroautophagy", "自食作用", "オートファジー", "隔離膜"],
    C00022: ["pyruvate", "pyruvic acid", "ピルビン酸"],
    C00009: ["リン酸", "燐酸", "phosphate", "orthophosphate"],
    C00031: ["glucose", "dextrose", "ブドウ糖", "グルコース"],
    C00024: ["acetyl-CoA", "acetyl coenzyme A", "アセチル補酵素A"],
    C00186: ["lactate", "lactic acid", "乳酸"],
    C00158: ["citrate", "citric acid", "クエン酸"],
    C00036: ["oxaloacetate", "オキサロ酢酸", "オキサロアセテート"],
    C00042: ["succinate", "コハク酸"],
  };
  // Readings for biochemical terms and common alternate spellings used in the course.
  const readings = {
    リン酸: "リンサン", 燐酸: "リンサン", 酸: "サン",
    リン酸化: "リンサンカ", 燐酸化: "リンサンカ",
    脱リン酸化: "ダツリンサンカ", 脱燐酸化: "ダツリンサンカ",
    酸化的リン酸化: "サンカテキリンサンカ", 酸化的燐酸化: "サンカテキリンサンカ",
    酢酸: "サクサン", 乳酸: "ニュウサン", 酸素: "サンソ", 水素: "スイソ",
    二酸化炭素: "ニサンカタンソ", 炭素: "タンソ", 窒素: "チッソ", 無機: "ムキ",
    解糖系: "カイトウケイ", 解糖: "カイトウ", 糖新生: "トウシンセイ",
    糖: "トウ", 果糖: "カトウ", ブドウ糖: "ブドウトウ", 葡萄糖: "ブドウトウ",
    代謝: "タイシャ", 回路: "カイロ", 経路: "ケイロ", 反応: "ハンノウ",
    尿素回路: "ニョウソサイクル", ニョウソカイロ: "ニョウソサイクル", 尿素: "ニョウソ",
    tca回路: "クエンサンカイロ", tcaカイロ: "クエンサンカイロ",
    スクシニル: "サクシニル",
    脂肪: "シボウ", 脂質: "シシツ", 遊離: "ユウリ", 脂肪滴: "シボウテキ",
    中性: "チュウセイ", 胆汁: "タンジュウ", 消化: "ショウカ", 吸収: "キュウシュウ",
    細胞: "サイボウ", 組織: "ソシキ", 膜: "マク", 小胞体: "ショウホウタイ",
    核: "カク", 遺伝子: "イデンシ", 発現: "ハツゲン", 遺伝: "イデン",
    転写: "テンシャ", 翻訳: "ホンヤク", 複製: "フクセイ", 修復: "シュウフク",
    酵素: "コウソ", 触媒: "ショクバイ", 活性: "カッセイ", 基質: "キシツ",
    酸化: "サンカ", 還元: "カンゲン", 脱水素: "ダツスイソ", 加水分解: "カスイブンカイ",
    電子: "デンシ", 伝達: "デンタツ", 呼吸鎖: "コキュウサ", 合成: "ゴウセイ",
    分解: "ブンカイ", 発酵: "ハッコウ", 解離: "カイリ", 結合: "ケツゴウ",
    タンパク質: "タンパクシツ", 蛋白質: "タンパクシツ", タン白質: "タンパクシツ",
    受容体: "ジュヨウタイ", 抗体: "コウタイ", 抗原: "コウゲン", 免疫: "メンエキ",
    電気泳動: "デンキエイドウ", 電気: "デンキ", 泳動: "エイドウ",
    遠心: "エンシン", 染色: "センショク", 染色体: "センショクタイ",
    蛍光: "ケイコウ", 螢光: "ケイコウ", 顕微鏡: "ケンビキョウ", 定量: "テイリョウ",
    観察: "カンサツ", 測定: "ソクテイ", 解析: "カイセキ", 増幅: "ゾウフク",
    抽出: "チュウシュツ", 精製: "セイセイ", 質量: "シツリョウ", 分析: "ブンセキ",
    構造: "コウゾウ", 速度: "ソクド", 阻害: "ソガイ", 調節: "チョウセツ",
    アルファ: "alpha", ベータ: "beta", ウエスタン: "ウェスタン",
  };
  const readingPattern = new RegExp(Object.keys(readings).sort((a, b) => b.length - a.length).join("|"), "g");
  const greek = {α: "alpha", β: "beta", γ: "gamma", δ: "delta", μ: "micro", ω: "omega"};
  function normalize(value) {
    return value.normalize("NFKC").toLowerCase()
      .replace(/[ぁ-ゖ]/g, char => String.fromCharCode(char.charCodeAt(0) + 0x60))
      .replace(/[αβγδμω]/g, char => greek[char])
      .replace(/[^\p{Letter}\p{Number}+]/gu, "");
  }
  function readingOf(value) {
    return value.replace(readingPattern, word => readings[word]);
  }
  function tokens(value) {
    return value.trim().split(/\s+/u).map(normalize).filter(Boolean)
      .map(literal => ({ literal, reading: readingOf(literal) }));
  }
  function makeRecord(id, titles, context = []) {
    const preferred = [...titles, ...(aliases[id] ?? [])].filter(Boolean).map(normalize).filter(Boolean);
    const contextual = context.filter(Boolean).map(normalize).filter(Boolean);
    return {
      preferred,
      context: contextual,
      preferredReadings: preferred.map(readingOf),
      contextReadings: contextual.map(readingOf),
    };
  }
  function score(record, query) {
    if (!query.length) return 1;
    let total = 0;
    for (const { literal, reading } of query) {
      if (record.preferred.includes(literal)) total += 8;
      else if (record.preferredReadings.includes(reading)) total += 7;
      else if (record.preferred.some(value => value.includes(literal))) total += 4;
      else if (record.preferredReadings.some(value => value.includes(reading))) total += 3;
      else if (record.context.some(value => value.includes(literal)) ||
        record.contextReadings.some(value => value.includes(reading))) total += 1;
      else return 0;
    }
    return total;
  }
  function labRecord(method, related = []) {
    return makeRecord(method.id, [method.title, method.id],
      [method.summary, method.source?.label, ...related,
       ...method.steps.flatMap(step => [step.title, step.equipment, step.input, step.action, step.purpose, step.state])]);
  }
  const labExamEvidence = Object.freeze({
    "microscopy-comparison": "2023年度本試験 大問5・問2、2025年度追試験 大問6、2025年度プール 第76問",
    pcr: "2024年度本試験 大問2・問2、2024年度追試験 大問5、2025年度プール 第73問",
    "genome-editing": "2023年度追試験 大問5、2025年度プール 第72問",
    "viral-vector-concept": "2025年度プール 第74問",
    epifluorescence: "2024年度本試験 大問4・問1（励起光と蛍光を分ける光学系）",
    "gfp-fusion-imaging": "2024年度本試験 大問4・問2–3（蛍光像の解釈とGFPを付ける位置）",
    "long-read-sequencing": "2022年度本試験 問題F・問12（セントロメアの反復配列を読み取る用途）",
    "omics-measurement-comparison": "2025年度プール 第69問（RNA・タンパク質・代謝物を対象とするオミクスの比較）",
    "qtl-analysis": "2022年度本試験 問題F・問15、2023年度本試験 大問2・問5、2024年度本試験 大問2・問11（eQTL・pQTLなどの区別）",
    "stroke-pqtl-mendelian-randomization": "2023年度本試験 大問2・問6（メンデルランダム化の用途。脳卒中は講義の例）",
    "tumor-sequencing-panel": "2024年度本試験 大問2・問13（がん遺伝子パネル検査が調べる範囲）",
  });
  const labNotes = Object.freeze({ "microscopy-resolution": "microscopy-comparison" });
  // Entries whose method is taught in the lecture material. Exam evidence is independent.
  const labCourseMethods = new Set(`
    centrifugation microscopy-comparison pcr genome-editing transfection northern-blot
    rna-extraction-agpc reverse-transcription-pcr rt-qpcr agarose-electrophoresis sds-page
    western-blot immunocytochemistry immunohistochemistry elisa cloning-overview
    restriction-digest ligation transformation insert-check plasmid-purification
    sanger-sequencing reporter-assay immunoprecipitation flow-cytometry
    lipofection-electroporation viral-vector-concept rna-interference conditional-knockout
    microarray single-cell-rna-seq proteomics lipidomics variant-comparison southern-blot
    genomic-pcr-genotype fluorescence-cell-sorting 16s-amplicon-community elisa-direct
    elisa-indirect elisa-sandwich elisa-competitive rna-extraction-membrane qpcr-intercalator
    qpcr-hydrolysis-probe agarose-gel-dna-extraction polya-rna-seq small-rna-library-selection
    transcription-start-cage bisulfite-dna-methylation methylation-sensitive-restriction
    omics-measurement-comparison

    thin-layer-chromatography gc-fid mass-spectrometry-ionization msms-srm imaging-ms
    lipid-extraction two-dimensional-tlc maldi-tof lc-ms-lipid oil-red-o enzymatic-lipid-assay
    lipid-immunoassay lipid-vibrational-spectroscopy lipid-gc-ms lipid-uv-spectroscopy lipid-nmr
    lipid-fluorescent-probe newborn-screening-msms lipid-elisa-lcms-comparison
    phospholipid-class-msms-scan phospholipid-scheduled-srm ei-ci-fatty-acid-spectrum
    mass-analyzer-principles total-cholesterol-enzymatic-colorimetry
    triglyceride-enzymatic-colorimetry

    clem phase-contrast he-staining epifluorescence calcium-imaging gfp-fusion-imaging
    confocal-microscopy multiphoton-microscopy tissue-clearing fret sted sim-microscopy
    palm-storm tirf raman-microscopy afm frap microscope-objective-selection
    differential-interference-contrast darkfield-microscopy multicolor-mitotic-fluorescence
    mitotracker-localization light-sheet-microscopy scanning-electron-microscopy
    membrane-protein-frap membrane-protein-flip fluorophore-excitation-emission-selection
    intracellular-imaging-method-selection super-resolution-method-comparison

    nmr-structure x-ray-crystallography cryo-em-specimen cryo-em-single-particle
    cryo-tomography-microed gpcr-purification gpcr-functional-assays cryo-em-heterogeneity
    structure-model-inspection structure-prediction cryo-em-electron-counting
    microed-continuous-rotation cryo-em-grid-screening cryo-em-defocus-ctf cryo-em-fsc-resolution
    structural-method-selection cryo-em-two-dimensional-classification
    cryo-em-initial-model-refinement cryo-em-instrument-workflow

    enzyme-initial-rate oxygen-saturation autophagy-flux enzyme-double-reciprocal
    lc3-tandem-acidic-compartment lc3-internal-control-flux lc3-conversion-immunoblot
    lc3-lysosomal-turnover autophagy-selective-substrate-abundance gfp-lc3-free-gfp-cleavage
    autophagy-long-lived-protein-turnover fucci-cell-cycle-imaging
    translation-protein-rna-turnover

    short-read-wgs shotgun-metagenomics metabolomics long-read-sequencing snp-genotyping-array
    bulk-rna-seq single-cell-multiomics qtl-analysis hla-imputation tumor-sequencing-panel
    single-cell-vdj-repertoire single-cell-ligand-receptor single-cell-pseudotime
    single-cell-rna-velocity single-cell-eqtl spatial-transcriptome-sequencing
    prs-genotype-weighted-score genotype-population-pca-umap hardy-weinberg-genotype-qc
    allele-frequency-case-control genotype-trend-test genotype-logistic-regression
    genotype-linear-regression cohort-versus-case-control gwas-human-trait-scan
    gwas-biobank-meta-analysis dna-sbs-mutational-signatures genome-karyotype-band-review
    plasma-proximity-extension-assay bulk-single-cell-expression-comparison

    duplicate-diet weighed-food-record dietary-recall food-frequency-questionnaire
    diet-history-questionnaire doubly-labeled-water urinary-recovery-biomarkers
    glycemic-index-test dietary-gi-weighted-average
  `.trim().split(/\s+/));
  function labMethodScope(id) {
    if (Object.hasOwn(labNotes, id)) return "note";
    return labCourseMethods.has(id) ? "course" : "reference";
  }
  function labMethodUrl(id) {
    const query = labMethodScope(labNotes[id] || id) === "reference" ? "?view=reference" : "";
    return `lab.html${query}#${id}`;
  }
  function setStudyStars(item, ...ratings) {
    const stars = [...new Set(ratings.filter(value => [1, 2, 3, 4, 5].includes(value)))];
    if (!stars.length) {
      delete item.dataset.studyStars;
      item.style.removeProperty("--study-item-opacity");
      return;
    }
    item.dataset.studyStars = stars.join(" ");
    const opacities = stars.map(value => `var(--study-star-${value}-opacity)`);
    item.style.setProperty("--study-item-opacity",
      stars.length === 1 ? opacities[0] : `max(${opacities.join(", ")})`);
  }

  function copyPriorityGuide(source) {
    for (const guide of document.querySelectorAll("[data-priority-guide-copy]")) {
      guide.querySelector("div")?.remove();
      const panel = source.cloneNode(true);
      panel.classList.add("study-popover");
      guide.append(panel);
    }
  }

  function setStudyGroupHeading(heading, items) {
    const ratings = Array.from(items, item => item.dataset.studyStars);
    const stars = ratings.every(Boolean) ? ratings.flatMap(rating => rating.split(" ").map(Number)) : [];
    setStudyStars(heading, ...stars);
  }

  function showCoreCoverage({ main, retake }) {
    const range = exams => {
      const percentages = exams.map(({ covered, total }) => covered * 100 / total);
      return `${Math.min(...percentages).toFixed(1)}〜${Math.max(...percentages).toFixed(1)}%`;
    };
    const text = `過去問を根拠とする★5の解答欄カバー率は、本試験5回で各年${range(main)}、確認済みの再試験4回で${range(retake)}。`;
    for (const summary of document.querySelectorAll("[data-core-study-coverage]")) {
      summary.textContent = text;
      summary.hidden = false;
    }
  }

  function setupPriorityFilters() {
    const levels = ["5", "4", "3", "2", "1"];
    const storageKey = "biochem-study-priority-selection-v2";
    let saved = "";
    try { saved = sessionStorage.getItem(storageKey) || ""; } catch {}
    const savedLevels = levels.filter(level => saved.split(" ").includes(level));
    const selected = new Set(saved === "none" || savedLevels.length ? savedLevels : levels);
    const filters = [...document.querySelectorAll("[data-priority-filter]")].map(filter => {
      const choices = document.createElement("fieldset");
      const legend = document.createElement("legend");
      legend.textContent = "表示設定";
      const options = document.createElement("div");
      options.className = "study-priority-options";
      choices.append(legend, options);
      const inputs = levels.map(level => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = level;
        const stars = document.createElement("span");
        stars.textContent = "★" + level;
        label.append(input, stars);
        options.append(label);
        input.addEventListener("change", () => {
          if (input.checked) selected.add(level);
          else selected.delete(level);
          apply();
          try {
            if (selected.size === levels.length) sessionStorage.removeItem(storageKey);
            else sessionStorage.setItem(storageKey, levels.filter(level => selected.has(level)).join(" ") || "none");
          } catch {}
        });
        return input;
      });
      const summary = document.createElement("summary");
      const svgNamespace = "http://www.w3.org/2000/svg";
      const icon = document.createElementNS(svgNamespace, "svg");
      icon.setAttribute("class", "study-priority-icon");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("aria-hidden", "true");
      const outline = document.createElementNS(svgNamespace, "path");
      outline.setAttribute("d", "M4 5h16l-6 7v7l-4-2v-5L4 5Z");
      outline.setAttribute("fill", "none");
      outline.setAttribute("stroke", "currentColor");
      outline.setAttribute("stroke-width", "1.65");
      outline.setAttribute("stroke-linejoin", "round");
      icon.append(outline);
      summary.append(icon);
      const panel = document.createElement("div");
      panel.className = "study-popover";
      panel.append(choices);
      filter.replaceChildren(summary, panel);
      return { filter, summary, inputs };
    });
    const menus = filters.map(({ filter }) => filter);
    for (const guide of document.querySelectorAll(".study-guide-toggle")) {
      const summary = document.createElement("summary");
      const label = guide.dataset.guideLabel || "学習優先度の基準と成績の目安";
      summary.setAttribute("aria-label", label);
      summary.title = label;
      summary.innerHTML = `<svg class="study-guide-icon" viewBox="0 0 24 24" aria-hidden="true"
        fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="M9.7 9.3a2.3 2.3 0 1 1 3.6 1.9c-.9.6-1.3 1-1.3 2.2M12 16.5h.01"></path>
      </svg>`;
      guide.prepend(summary);
      menus.push(guide);
    }
    document.addEventListener("click", event => {
      const clicked = event.composedPath();
      for (const menu of menus) {
        if (menu.open && !clicked.includes(menu)) menu.open = false;
      }
    }, { capture: true });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const menu = menus.find(menu => menu.open && menu.contains(event.target));
      if (!menu) return;
      event.preventDefault();
      menu.open = false;
      menu.querySelector("summary").focus();
    });
    function apply() {
      const active = levels.filter(level => selected.has(level));
      const dimmed = levels.filter(level => !selected.has(level));
      document.documentElement.dataset.studyDim = dimmed.join(" ");
      const range = dimmed.length ? active.map(level => "★" + level).join("・") || "選択なし" : "すべて";
      for (const { summary, inputs } of filters) {
        const label = "表示設定（学習優先度 " + range + "）";
        summary.setAttribute("aria-label", label);
        summary.title = label;
        for (const input of inputs) input.checked = selected.has(input.value);
      }
    }
    apply();
  }

  function updateRelatedPriorities(root, ratings) {
    for (const badge of root.querySelectorAll("[data-related-study-id]")) {
      const stars = ratings[badge.dataset.relatedStudyId]?.studyStars;
      setStudyStars(badge.parentElement, stars);
      badge.hidden = !stars;
      if (!stars) continue;
      badge.dataset.stars = stars;
      badge.textContent = `★${stars}`;
      badge.setAttribute("aria-label", `学習優先度 ${stars}つ星`);
    }
    const sections = root.matches?.(".study-related") ? [root] : root.querySelectorAll(".study-related");
    for (const section of sections) {
      setStudyGroupHeading(section.firstElementChild, section.querySelectorAll("li"));
      const more = section.querySelector(":scope > details");
      if (more) setStudyGroupHeading(more.querySelector("summary"), more.querySelectorAll("li"));
    }
  }

  function relatedStudySection(links, ratings, headingLevel = "h3") {
    const byHref = new Map();
    for (const link of links) {
      if (!byHref.has(link.href)) byHref.set(link.href, link);
    }
    const unique = [...byHref.values()];
    if (!unique.length) return null;
    const section = document.createElement("section");
    section.className = "study-related";
    const heading = document.createElement(headingLevel);
    heading.textContent = "関連項目";
    section.append(heading);
    const list = (entries) => {
      const items = document.createElement("ul");
      for (const { href, title, id, note, area } of entries) {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = href;
        link.textContent = title;
        item.append(link);
        if (id) {
          const badge = document.createElement("span");
          badge.className = "lecture-priority";
          badge.dataset.relatedStudyId = id;
          badge.setAttribute("role", "img");
          item.append(badge);
        }
        if (area || note) {
          const caption = document.createElement("small");
          caption.textContent = [area, note].filter(Boolean).join(" · ");
          item.append(caption);
        }
        items.append(item);
      }
      return items;
    };
    section.append(list(unique.slice(0, 3)));
    if (unique.length > 3) {
      const more = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = `ほか${unique.length - 3}件`;
      more.append(summary, list(unique.slice(3)));
      section.append(more);
    }
    updateRelatedPriorities(section, ratings);
    return section;
  }

  function priorityEvidence(rating) {
    if (!rating?.years) return ["設問単位の出題集計は未確認。講義での位置付けを表示する。"];
    const dateRange = `${rating.years[0]}〜${rating.years.at(-1)}年度`;
    const complete = rating.examAuditComplete !== false;
    const rate = rating.rate == null ? "未集計"
      : `${rating.rate.toFixed(1)}%${complete ? "" : "（確認分）"}`;
    const pool = rating.poolQuestions?.length
      ? rating.poolQuestions.map(number => `第${number}問`).join("・")
      : { true: "該当あり", false: "該当なし" }[rating.inPool] ?? "該当設問の確認なし";
    return [
      rating.currentExamReason && `2026年度の重点　${rating.currentExamReason}`,
      `${complete ? "出題評価" : "確認分の出題評価"} ★${rating.stars}`,
      `加重出題率 ${rate}（${dateRange}の過去問）`,
      rating.examRefs ? `過去問の設問番号 ${rating.examRefs}`
        : complete && "過去問 該当設問なし（照合範囲内）",
      `${rating.poolYear}年度プールの直接出題 ${pool}`,
    ].filter(Boolean);
  }
  window.studySearch = {
    tokens, makeRecord, score, labRecord, labExamEvidence, labNotes, labMethodScope, labMethodUrl, priorityEvidence,
    relatedStudySection, updateRelatedPriorities, setStudyStars, setStudyGroupHeading,
    setupPriorityFilters, copyPriorityGuide, showCoreCoverage,
  };
})();
