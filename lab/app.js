"use strict";

const content = document.getElementById("lab-content");
const labSearch = document.getElementById("lab-search");
const searchResults = document.getElementById("lab-search-results");
const labToc = document.getElementById("lab-toc");
const tocTrigger = document.getElementById("lab-toc-open");
const tocResults = document.getElementById("lab-toc-results");
const expandedLabChapters = new Set();
const labChapters = [
  { title: "基本操作と測定", docs: [0, 7] },
  { title: "顕微鏡と分子構造", docs: [16, 17, 34] },
  { title: "DNA・RNA・翻訳", docs: [1, 2, 3, 22] },
  { title: "タンパク質と細胞内の仕組み", docs: [4, 6, 12, 26, 27] },
  { title: "糖・エネルギー・アミノ酸代謝", docs: [5, 9, 10, 23, 25, 30, 31] },
  { title: "脂質と生体膜", docs: [11, 13, 14, 18, 19] },
  { title: "細胞シグナルと組織", docs: [15, 35] },
  { title: "ゲノム・疾患・栄養の研究", docs: [24, 28, 29, 32, 33] },
];
const alternateLabChapters = new Map([
  ["pancreatitis-gfp-lc3-acinar", 26],
  ["frap", 34],
  ["membrane-protein-frap", 34],
  ["membrane-protein-flip", 34],
]);
const labTopics = [
  ["実験の原理", [0]], ["分子生物学の基本手法", [7]],
  ["光学・蛍光顕微鏡", [34]], ["立体構造の解析", [16, 17]],
  ["DNAの複製と修復", [1]], ["転写と翻訳", [2, 3]], ["核酸の代謝", [22]],
  ["タンパク質・小器官・相分離", [4, 6]], ["酵素活性", [12]], ["細胞内の分解", [26, 27]],
  ["エネルギー産生", [5, 9, 10]], ["アミノ酸代謝", [23]], ["血糖・ホルモン・代謝調節", [25, 30, 31]],
  ["脂質の分離・定量・代謝", [11, 13, 14]], ["脂質メディエーター", [18, 19]],
  ["受容体と細胞応答", [15]], ["細胞外基質と組織", [35]],
  ["ゲノム解析と集団研究", [24, 28, 29]], ["がんのゲノム解析", [33]], ["栄養・食事調査", [32]],
];
const relatedPathways = new Map([
  ["gfp-fusion-imaging", ["protein-sorting", "タンパク質の選別と核内外輸送"]],
  ["autophagy-long-lived-protein-turnover", ["macroautophagy", "マクロオートファジーの仕組み"]],
  ["lplat-activity-and-phenotype-reading", ["phospholipid-acyl-selection/lplat3-dha-pa", "LPAからホスファチジン酸へのアシル基転移を見る"]],
  ["lipid-carrier-cryo-tem-reading", ["membrane-protein-transport/bilayer-organization", "脂質二重層の構造を確認する"]],
  ["sulfonamide-carbonic-anhydrase-pdb", ["folate-sulfur/folate-sulfanilamide-competition", "講義のPABA拮抗と炭酸脱水酵素の構造を照合する"]],
  ["pde-pdb-camp-linkages", ["nuc/nuc-camp-pde", "環状AMPを加水分解する反応を確認する"]],
  ["nucleotides-pdb-ligand-and-redox", ["purine/purine-glutamine-antagonists", "DONが作用する反応を確認する"]],
  ["neurospora-orotate-growth-rescue", ["pyr/pyr-orotate-growth-rescue", "オロト酸からUMPへ進む経路を確認する"]],
  ...["yeast-rna-autophagy-tem", "autophagy-rna-metabolomics"].map(id =>
    [id, ["nuc/nuc-autophagic-rna", "酵母のオートファジーとRNA分解の経路を見る"]]),
  ["rnase-p-component-assay", ["enzyme-kinetics/enzyme-ribozyme-examples", "二種類の触媒RNAの比較を見る"]],
  ["serum-fatty-acid-kumihama-gc", ["lipid-fates/lipid-epa-aa-populations", "血清EPA/AA比と地域の比較を確認する"]],
  ["platelet-fatty-acid-haemostasis", ["lipid-fates/lipid-epa-aa-populations", "血小板組成と血清脂肪酸の比較を見る"]],
  ["er-network-live-timelapse", ["er-protein-entry/er-tubule-network-dynamics", "管状の小胞体が再編成される仕組みを見る"]],
  ...["p-granule-polarity-particle-tracking", "p-granule-fusion"].map(id =>
    [id, ["biomolecular-condensate-concepts/condensate-observation-history", "P顆粒の観察から液滴の動きを調べた経緯を読む"]]),
  ...["ddx4-temperature-osmotic-imaging", "hnrnpa1-temperature-reversibility", "fib1-nucleolar-coarsening"].map(id =>
    [id, ["biomolecular-condensate-concepts/condensate-environment-response", "環境変化と液滴の形成・消失を比べる"]]),
  ...["vesicle-droplet-wetting-reconstitution", "p62-wipi2-droplet-wetting", "optn-mitophagy-wetting-imaging"].map(id =>
    [id, ["biomolecular-condensate-concepts/condensate-membrane-wetting", "膜が液滴に沿う形を断面で比べる"]]),
  ...["fus-rna-and-rnase", "atp-condensate-formation", "atp-nucleolar-shape-relaxation"].map(id =>
    [id, ["biomolecular-condensate-concepts/condensate-material-states", "液滴とゲルの形・流動性の違いを読む"]]),
  ["sh3-prm-droplet-valency", ["biomolecular-condensate-concepts/condensate-protein-regions", "結合部位の数と天然変性領域を比べる"]],
  ["fus-phosphorylation-condensation", ["biomolecular-condensate-concepts/condensate-posttranslational-control", "FUSの性質がリン酸化で変わる理由を読む"]],
  ["parallel-rna-protein-turnover", ["proteolysis-regulatory-outcomes/proteolysis-turnover-measurements", "mRNAとタンパク質の量を決める流れを読む"]],
  ["liver-slice-protein-turnover", ["proteolysis-regulatory-outcomes/proteolysis-turnover-measurements", "合成速度と分解速度の違いを読む"]],
  ["reticulocyte-atp-proteolysis", ["proteolysis-regulatory-outcomes/proteolysis-discovery", "ATP依存性の分解が見つかった経緯を読む"]],
  ["chip-chaperone-ubiquitination", ["proteolysis-regulatory-outcomes/proteolysis-chaperone-triage", "基質に付いたユビキチンとプロテアソームへの送り込みを見る"]],
  ["erad-cftr-proteasome-comparison", ["proteolysis-regulatory-outcomes/proteolysis-er-associated-degradation", "小胞体の基質が細胞質の分解装置へ向かう流れを読む"]],
  ...["yeast-vacuole-autophagic-body-observation", "yeast-autophagy-mutant-screen", "gfp-lc3-fasting-mouse-tissues"].map(id =>
    [id, ["autophagy-disease-and-degradation/autophagy-study-models", "酵母とマウスでオートファジー研究がどう進んだか読む"]]),
  ...["autophagy-rescue-motor", "autophagy-rescue-passive-avoidance", "autophagy-rescue-axon-tem"].map(id =>
    [id, ["autophagy-disease-and-degradation/autophagy-restored-neural-function", "神経の回復を異なる指標で調べる理由を読む"]]),
  ...["lenalidomide-ikzf-degradation", "dbet1-brd4-degradation"].map(id =>
    [id, ["autophagy-disease-and-degradation/targeted-degradation-e3", "分子糊とPROTACの違いを読む"]]),
  ["autophagy-flux", ["autophagy-disease-and-degradation/autophagy-lc3-lipidation", "LC3が膜に結合する仕組みを読む"]],
  ["atg5-variant-functional-comparison", ["autophagy-disease-and-degradation/autophagy-inherited-disorders", "オートファジー関連の遺伝性疾患を読む"]],
  ["autophagy-inhibitor-trial-outcomes", ["autophagy-disease-and-degradation/autophagy-therapeutic-hypotheses", "オートファジーを調節する研究の発想を読む"]],
  ["bortezomib-response-readouts", ["autophagy-disease-and-degradation/proteasome-bortezomib", "ボルテゾミブとプロテアソームの結合を見る"]],
  ["gpcr-ligand-baseline-dose-response", ["gpcr-structure-and-pharmacology/gpcr-ligand-pharmacology", "作動薬・拮抗薬・逆作動薬の濃度応答を読む"]],
  ["gpcr-surface-and-endosomal-signaling", ["gpcr-structure-and-pharmacology/gpcr-desensitization", "GRKとβ-アレスチンによる調節を見る"]],
  ["gpcr-structural-candidate-evidence", ["gpcr-structure-and-pharmacology/gpcr-structure-guided-discovery", "結合構造から機能評価へ進む流れを読む"]],
  ["gpcr-map-atomic-model-display", ["gpcr-structure-and-pharmacology/gpcr-map-model-views", "マップ・原子座標・表面の違いを読む"]],
  ["glp1r-tt-oad2-binding-structure", ["gpcr-structure-and-pharmacology/gpcr-tt-oad2", "GLP-1とTT-OAD2が結合する位置を比べる"]],
  ["gpcr-functional-assays", ["gpcr-structure-and-pharmacology/gpcr-tt-oad2", "構造と機能の観察を比較する"]],
  ["qtl-analysis", ["single-cell-disease-omics/cellomics-qtl", "組織ごとの発現と遺伝子型の関連を読む"]],
  ["rna-protein-qtl-and-reporter-evidence-review", ["single-cell-disease-omics/cellomics-protein-qtl", "ヒトのRNA量・タンパク質量と疾患を照合する"]],
  ["transcript-usage-genotype-comparison", ["single-cell-disease-omics/cellomics-splicing-twas", "sQTLとTWASで比べる値を区別する"]],
  ...["bulk-single-cell-expression-comparison","single-cell-rna-seq"].map(id =>
    [id, ["single-cell-disease-omics/cellomics-resolution", "組織全体と一細胞で読み取れる情報を比べる"]]),
  ...["single-cell-multiomics","single-cell-ligand-receptor"].map(id =>
    [id, ["single-cell-disease-omics/cellomics-multimodal", "同じ細胞で得た複数の情報を合わせる例を読む"]]),
  ...["dynamic-eqtl-by-cell-state","single-cell-pseudotime","single-cell-rna-velocity","single-cell-eqtl"].map(id =>
    [id, ["single-cell-disease-omics/cellomics-dynamics", "細胞状態の推定と状態別のeQTLを読む"]]),
  ["disease-gwas-single-cell-projection-directions", ["single-cell-disease-omics/cellomics-projection", "集団の結果と細胞型のつながりを読む"]],
  ["single-cell-x-inactivation-escape", ["single-cell-disease-omics/cellomics-x-escape", "X染色体ごとの発現を細胞型別に比べる"]],
  ["blood-mosaic-copy-number-and-loh", ["single-cell-disease-omics/cellomics-mosaic-blood", "クローン性造血の体細胞変異を見比べる"]],
  ["blood-clone-single-cell-projection", ["single-cell-disease-omics/cellomics-clonal-projection", "細胞型別に染色体変化を調べる研究例を読む"]],
  ...["spatial-transcriptome-sequencing","spatial-gwas-enrichment"].map(id =>
    [id, ["single-cell-disease-omics/cellomics-spatial", "疾患の関連を組織の位置に対応づける例を読む"]]),
  ["gwas-tissue-annotation-enrichment", ["multiomics-disease-networks/omics-enrichment", "疾患と関連する組織・細胞の例を読む"]],
  ["autoimmune-immune-cell-phenotyping", ["multiomics-disease-networks/omics-immunophenotype", "免疫細胞の分画を疾患間で比較する"]],
  ["genotype-additivity-dominance-comparison", ["multiomics-disease-networks/omics-genetic-models", "遺伝子型の効果と環境条件による違いを読む"]],
  ["shotgun-metagenomics", ["multiomics-disease-networks/omics-gut-observation", "動物の実験とヒトの関連研究を比較する"]],
  ["microbiome-host-metabolome-association", ["multiomics-disease-networks/omics-reference-catalogue", "腸内細菌叢と宿主のオミクスの対応を読む"]],
  ["omics-measurement-comparison", ["multiomics-disease-networks/omics-study-scale", "測定する分子と研究の規模を比べる"]],
  ["proteomics", ["multiomics-disease-networks/omics-proteoforms", "同じ遺伝子から生じる分子の多様性を読む"]],
  ["plasma-proximity-extension-assay", ["multiomics-disease-networks/omics-proximity-assay", "血漿タンパク質をDNAの信号で測る原理を読む"]],
  ...["prs-omics-stratification-review", "atopic-dermatitis-cross-tissue-transcriptomics", "atopic-dermatitis-longitudinal-transcriptomics"].map(id =>
    [id, ["genomics-risk-interpretation/riskgen-stratification", "臨床情報とオミクスを合わせる流れを読む"]]),
  ...["prs-cross-population-validation", "prs-bmi-stratified-validation", "prs-cross-trait-respiratory-metabolic", "scrna-gwas-disease-cell-enrichment"].map(id =>
    [id, ["genomics-risk-interpretation/riskgen-transfer", "集団と疾患サブタイプの違いを比較する"]]),
  ["prs-clinical-report-review", ["genomics-risk-interpretation/riskgen-return", "本人への結果説明までに必要な確認を読む"]],
  ...["time-updated-prediction-validation", "prs-simulation-ranking-agreement", "pgs-assortative-mating"].map(id =>
    [id, ["genomics-risk-interpretation/riskgen-longitudinal", "予測の更新と検証の条件を読む"]]),
  ...["genotype-population-pca-umap", "prs-observed-bmi"].map(id =>
    [id, ["genomics-risk-interpretation/riskgen-ml-input", "使用するデータと得られる結果を比べる"]]),
  ["human-promoter-prediction-result-reading", ["genomics-risk-interpretation/riskgen-regulatory", "ヒトの調節領域の予測と測定を区別する"]],
  ...["hla-imputation", "genotype-imputation-cnn-rnn"].map(id =>
    [id, ["genomics-risk-interpretation/riskgen-hla", "HLA型と疾患の関連を読む"]]),
  ["hla-tcr-repertoire-association", ["genomics-risk-interpretation/riskgen-repertoire", "抗原提示と受容体の関係を読む"]],
  ["human-single-cell-expression-rank-tokens", ["genomics-risk-interpretation/riskgen-cell-tokens", "一細胞発現をモデルの入力にする例を読む"]],
  ["pcsk9-carrier-outcome-comparison", ["genomics-drug-discovery/druggen-pcsk9", "遺伝的な機能低下と薬剤による阻害を比べる"]],
  ["drug-approval-genetic-evidence-classification", ["genomics-drug-discovery/druggen-genetic-evidence", "開発段階と承認済みの薬の集計を見比べる"]],
  ["patient-ipsc-compound-phenotype-comparison", ["genomics-drug-discovery/druggen-validation", "細胞実験と臨床で調べる内容を比較する"]],
  ...["ra-gwas-protein-interaction-targets", "grep-atc-drug-repositioning", "stroke-pqtl-mendelian-randomization", "trans-phar-twas-compound-profiles"].map(id =>
    [id, ["genomics-drug-discovery/druggen-prioritization", "創薬標的を探す三種類の解析を読む"]]),
  ...["psoriasis-wgs-rare-gene-association", "psoriasis-ifnlr1-long-read-deletion", "psoriasis-cercam-model-comparison"].map(id =>
    [id, ["genomics-drug-discovery/druggen-biobanks", "大規模バイオバンクと乾癬研究の関係を読む"]]),
  ["prs-genotype-weighted-score", ["genomics-drug-discovery/druggen-precision", "個別化医療で使う遺伝情報を見比べる"]],
  ["short-read-wgs", ["population-genome-analysis/popgen-wgs", "読み取りから変異候補までをたどる"]],
  ["popgen-hapmap-phase-comparison", ["population-genome-analysis/popgen-variants-hapmap", "個人差とHapMapの対象を読む"]],
  ["popgen-genotype-dosage-table", ["population-genome-analysis/popgen-genotype-counts", "数えるアレルと欠測を確認する"]],
  ["hardy-weinberg-genotype-qc", ["population-genome-analysis/popgen-hardy-weinberg", "観測割合と平衡時の期待値を比較する"]],
  ["popgen-allele-frequency-spectrum", ["population-genome-analysis/popgen-frequency-spectrum", "集団の頻度分布を読む"]],
  ["popgen-neutral-resampling", ["population-genome-analysis/popgen-drift-selection", "模式例の世代ごとの頻度を見る"]],
  ["ancient-genome-ancestry-comparison", ["population-genome-analysis/popgen-ancestry-history", "化石と古代DNAの証拠を読み分ける"]],
  ...["recent-selection-ancestry-sds", "y-chromosome-haplogroups-and-loy"].map(id =>
    [id, ["population-genome-analysis/popgen-genomic-signals", "集団ゲノムから読み取る指標を比べる"]]),
  ...["allele-frequency-case-control", "genotype-trend-test", "genotype-logistic-regression", "genotype-linear-regression", "cohort-versus-case-control"].map(id =>
    [id, ["population-genome-analysis/popgen-risk-association", "遺伝子型と疾患・形質の関連の意味を読む"]]),
  ...["gwas-human-trait-scan", "gwas-biobank-meta-analysis", "pheweb-gwas-result-lookup", "gwas-environment-interaction"].map(id =>
    [id, ["population-genome-analysis/popgen-gwas-scale", "全ゲノムの検索と研究間の統合を比べる"]]),
  ["genome-bdna-coordinate-reading", ["genome-chromosomes/genome-b-dna", "B型DNAの巻き方向と周期を確認する"]],
  ["genome-whole-duplication-synteny", ["genome-chromosomes/genome-doubling", "全ゲノム重複と重複後の違いを読む"]],
  ["genome-karyotype-band-review", ["genome-chromosomes/genome-chromosome-landmarks", "染色体の短腕・長腕とバンドを確認する"]],
  ["long-read-sequencing", ["genome-chromosomes/genome-chromosome-landmarks", "反復配列を含む染色体末端を確認する"]],
  ["genome-ra-family-linkage", ["genome-chromosomes/genome-family-linkage", "家系内で連鎖する領域を読む"]],
  ["genome-inheritance-pedigree-reading", ["genome-chromosomes/genome-inheritance-patterns", "四つの遺伝形式の組合せを比べる"]],
  ["genome-mtdna-haplogroup-and-ld", ["genome-chromosomes/genome-mtdna-population", "mtDNA変異の分類とLDを比べる"]],
  ["ntrk-case-response-table", ["cancer-genome-workflow/cgw-ntrk-response", "NTRKの分子所見と画像判定の関係を見る"]],
  ["believe-platform-trial-design", ["cancer-genome-workflow/cgw-believe-basket", "受け皿試験の共通計画と薬剤群を見る"]],
  ["allbreak-decentralized-basket-trial", ["cancer-genome-workflow/cgw-allbreak-basket", "ALK融合を共通条件にする理由を読む"]],
  ["hemodialysis-solute-and-fluid", ["dialysis-kidney-tumor/ackd-dialysis-context", "透析腎の嚢胞形成を調べた背景を読む"]],
  ["ackd-single-cell-trajectories", ["dialysis-kidney-tumor/ackd-proximal-origin", "近位尿細管由来を示唆する所見を読む"]],
  ["ackd-spatial-rna-met", ["dialysis-kidney-tumor/ackd-met-signaling", "HGFとリン酸化METの分布を照合する"]],
  ["ackd-cyst-exome", ["dialysis-kidney-tumor/ackd-somatic-clones", "嚢胞・腫瘍に見つかった変異を比較する"]],
  ...["tumor-sequencing-panel", "top-fusion-enrichment-comparison", "top-rna-expression-profile", "top-dna-copy-number-tmb"].map(id =>
    [id, ["cancer-genome-workflow/cgw-todai-panel", "腫瘍・正常DNAと腫瘍RNAの役割を確認する"]]),
  ["top-ros1-assay-discordance", ["cancer-genome-workflow/cgw-discordant-results", "検査結果を照合する講義図を見る"]],
  ["top-fusion-pathology-review", ["cancer-genome-workflow/cgw-top-reclassification", "融合所見で診断を見直した講義例を見る"]],
  ["ccat-register-clinical-information", ["cancer-genome-workflow/cgw-ccat-information", "検体とデータの行き先を確認する"]],
  ["ccat-evidence-and-trial-matching", ["cancer-genome-workflow/cgw-review-report", "検査報告書・C-CAT調査結果・専門家会議を見分ける"]],
  ...["ccat-portal-cohort-and-calico", "cancer-cohort-variant-comparison"].map(id =>
    [id, ["cancer-genome-workflow/cgw-data-reuse", "診療検索と研究利用の違いを確認する"]]),
  ["ccat-cgp-clinical-readouts", ["cancer-genome-workflow/cgw-clinical-outcomes", "提示・治療到達・全生存を見分ける"]],
  ...["eml4-alk-fusion-discovery", "eml4-alk-mouse-histology", "eml4-alk-mouse-serial-ct", "eml4-alk-prospective-pcr"].map(id =>
    [id, ["oncogenic-drivers/driver-eml4-alk", "融合でALKキナーゼ領域が残ることを確認する"]]),
  ...["crizotinib-response-waterfall", "af001jp-alectinib-response", "crown-alk-progression-free-survival"].map(id =>
    [id, ["oncogenic-drivers/driver-alk-inhibitors", "ALKに結合する阻害薬の構造を比べる"]]),
  ["alk-acquired-resistance-testing", ["oncogenic-drivers/driver-alk-resistance", "ALKの残基の変化と薬剤応答を照合する"]],
  ...["ros1-crizotinib-response", "ret-luret-fusion-waterfall"].map(id =>
    [id, ["oncogenic-drivers/driver-fusion-across-tumors", "ROS1・RET・ALKの融合相手を比べる"]]),
  ["nutrition-chocolate-study-design", ["human-nutrition-evidence/nutrition-chocolate-designs", "研究設計で摂取量とBMIの関係の見方が変わる理由を読む"]],
  ["nutrition-population-dietary-burden", ["human-nutrition-evidence/nutrition-diet-health", "食品群・食事全体・集団の疾病負担を比べる"]],
  ["nutrition-food-group-meta-analysis", ["human-nutrition-evidence/nutrition-diet-health", "食品群と食事全体の結果を読み分ける"]],
  ["nutrition-hei-japan-us", ["human-nutrition-evidence/nutrition-japan-diet", "日米で総得点と項目別得点を比べる"]],
  ["nutrition-usual-intake-distribution", ["human-nutrition-evidence/nutrition-usual-intake", "習慣的摂取の分布を確認する"]],
  ["diet-history-questionnaire", ["human-nutrition-evidence/nutrition-mdhq-summary", "MDHQ個人結果票の構成を読む"]],
  ["glycemic-index-test", ["control/concept-4", "消化・吸収から食後血糖応答を読む"]],
  ["dietary-gi-weighted-average", ["human-nutrition-evidence/nutrition-dietary-gi", "食品のGIと食事全体のGIを区別する"]],
  ["dietary-gi-prospective-cohort", ["human-nutrition-evidence/nutrition-gi-prospective", "食事と新規発症を時間順に追う"]],
  ["dietary-gi-meta-analysis-validity", ["human-nutrition-evidence/nutrition-gi-validity", "測り方の妥当性と疾患との関連を比べる"]],
  ["weighed-food-record", ["human-nutrition-evidence/nutrition-food-to-metabolism", "食品・食事・栄養素のつながりを見る"]],
  ...["food-record-meal-timing", "food-record-dish-clusters"].map(id =>
    [id, ["human-nutrition-evidence/nutrition-japan-diet", "食事全体の評価と食事別の測定を見る"]]),
  ...["dietary-recall", "duplicate-diet", "doubly-labeled-water", "urinary-recovery-biomarkers",
    "diet-observation-and-reporting-effects", "diet-energy-underreporting", "diet-app-validation"].map(id =>
    [id, ["human-nutrition-evidence/nutrition-intake-error", "食事調査の誤差と補完する方法を確認する"]]),
  ["agpat4-water-maze", ["phospholipid-acyl-selection/lplat-other-knockouts", "LPLAT4と他の酵素の欠損を比較する"]],
  ["lplat3-maternal-fetal-dha", ["lipid-fates/lipid-dha-forms", "DHAを含む脂質の構造を見る"]],
  ...["lpcat3-intestinal-oil-red-o", "lplat3-photoreceptor-disc-tem", "lplat3-sperm-morphology",
    "lplat3-offspring-behavior", "lpcat1-pulmonary-ventilation"].map(id =>
    [id, ["phospholipid-acyl-selection/lplat-tissue-phenotypes", "脂肪酸鎖の選択と臓器のはたらきを確認する"]]),
  ["ecm-tgfb-isoform-reporter", ["tgfb-tissue-response/tgfb-smad-outputs", "受容体から標的遺伝子への分岐を見る"]],
  ["ecm-emt-actin-marker-staining", ["tgfb-tissue-response/tgfb-epithelial-transition", "上皮間葉移行と浸潤を確認する"]],
  ["ecm-emt-tumor-readouts", ["tgfb-tissue-response/tgfb-epithelial-transition", "上皮間葉移行と転移の関係を確認する"]],
  ["ecm-endomt-reporter", ["tgfb-tissue-response/tgfb-partial-endomt", "部分的な内皮間葉移行の指標を見る"]],
  ["ecm-microvessel-dextran-permeability", ["tgfb-tissue-response/tgfb-partial-endomt", "血管の透過性と内皮細胞の変化を結びつける"]],
  ["ecm-partial-endomt-cd40", ["tgfb-tissue-response/tgfb-partial-endomt", "部分的な内皮間葉移行の概念図を見る"]],
  ["treg-foxp3-and-suppression", ["tgfb-tissue-response/tgfb-t-cell-fates", "サイトカインとT細胞の分化を見る"]],
  ["ecm-tumor-vessels-immunostaining", ["tgfb-tissue-response/tgfb-tumor-environment", "腫瘍細胞・血管・免疫の関係を見る"]],
  ["emt6-combination-growth", ["tgfb-tissue-response/tgfb-tumor-environment", "併用阻害の結果と腫瘍微小環境を結びつける"]],
  ["emt6-t-cell-localization", ["tgfb-tissue-response/tgfb-tumor-environment", "T細胞の分布と腫瘍の応答を見る"]],
  ["whole-body-protein-nitrogen-tracing", ["metabolic-overview/nutrient-protein-turnover", "タンパク質の合成・分解と窒素の収支"]],
  ["purine-isotope-tracing", ["base-degradation/R02107-xor2", "尿酸が作られる反応を見る"]],
  ["metabolomics", ["metabolic-overview/nutrient-metabolome", "代謝物量と経路のフラックス"]],
  ["fibronectin-rgds-attachment-test", ["matrix-and-cell-adhesion/ecm-integrin-signaling", "インテグリンとフィブロネクチンの関係を確認する"]],
  ["fibronectin-dimer-rgd-structure", ["matrix-and-cell-adhesion/ecm-integrin-signaling", "RGDを認識するインテグリンを見る"]],
  ["leukocyte-selectin-flow-assay", ["matrix-and-cell-adhesion/ecm-selectin-rolling", "ローリングと強い接着の違いを見る"]],
  ["cyclin-a-b-live-degradation", ["proteolysis-regulatory-outcomes/proteolysis-apc-mitosis", "APC/Cとサイクリンの分解時期"]],
  ["mhc-i-peptide-processing-assay", ["proteolysis-regulatory-outcomes/proteolysis-mhc-i", "プロテアソームからMHCクラスIへの流れ"]],
  ["erythrocyte-leaflet-classic-assay", ["membrane-protein-transport/membrane-phospholipid-leaflets", "膜リン脂質の外葉と内葉の分布を見る"]],
  ["lipid-immunoassay", ["prostanoids/pge-synthase", "測定するPGE₂の生成反応を見る"]],
  ...["lipid-elisa-lcms-comparison", "lipid-eae-targeted-lcms", "lipid-balf-eicosanoid-lcms",
    "lipid-nephropathy-urine-profile", "lipid-plasma-ion-mobility"].map(id =>
    [id, ["lipid-signaling-and-messengers/lipid-mediator-concentration", "測定する脂質と濃度の桁を見る"]]),
  ["membrane-protein-frap", ["membrane-protein-transport/membrane-lateral-diffusion", "膜上の側方拡散と退色領域を確認する"]],
  ["membrane-protein-flip", ["membrane-protein-transport/membrane-lateral-diffusion", "膜上の側方拡散と退色領域を確認する"]],
  ["pulmonary-surfactant-lamellar-lipids", ["phospholipid-acyl-selection/lplat8-dppc", "DPPCができる反応を確認する"]],
  ["corneal-basal-lamina-sem-reading", ["matrix-and-cell-adhesion/ecm-basement-membrane", "基底膜の成分と網目を見る"]],
  ["dna-fiber-diffraction", ["dna-structure/dna-base-pairing", "塩基組成と回折像から二重らせんの根拠を確認する"]],
  ["meselson-stahl-density", ["dna-replication/dna-semi-conservative", "半保存的複製を確認する"]],
  ["dna-sbs-mutational-signatures", ["dna-repair/dna-normal-tissue-mutations", "正常組織の体細胞変異について読む"]],
  ["lplat-family-tree-reading", ["phospholipid-acyl-selection/lplat-families", "Kennedy経路・Lands回路と酵素名を比べる"]],
  ["sms2-atherosclerosis-lesion", ["membrane/sms-knockout-phenotypes", "SMS1・SMS2欠損マウスの表現型を見る"]],
  ["hb-heme-xray-comparison", ["hemoglobin-allostery/hb-heme-coordination", "ヘム鉄への酸素の配位を見る"]],
  ["oxygen-saturation", ["hemoglobin-allostery/hb-saturation", "酸素飽和度とHill式を確認する"]],
  ["hb-bohr-oxygen-equilibrium", ["hemoglobin-allostery/hb-bohr", "末梢組織と肺でのボーア効果を見る"]],
  ["hb-bpg-oxygen-equilibrium", ["hemoglobin-allostery/hb-bpg", "2,3-BPGと胎児型ヘモグロビンを見る"]],
  ["enzyme-initial-rate", ["enzyme-kinetics/enzyme-rate-curve", "初速度と基質濃度の関係を図で見る"]],
  ["enzyme-double-reciprocal", ["enzyme-kinetics/enzyme-reciprocal-curve", "逆数プロットの切片と傾きの意味を見る"]],
  ["pfkl-regulation-assay", ["enzyme-kinetics/enzyme-pfkl-sigmoid", "肝型PFK-1の濃度応答と調節を見る"]],
  ["mitochondrial-oxygen-consumption", ["ox/ox-inhibitors", "呼吸鎖・ATP合成酵素の作用点を比較する"]],
  ["atp-synthase-proteoliposomes", ["ox/ox-chemiosmosis", "化学浸透説とプロトン駆動力"]],
  ...["paternal-mito-mouse-tracing", "paternal-mito-worm-allophagy", "paternal-mtdna-medaka-tweezers", "paternal-mtdna-fly-individualization"].map(id =>
    [id, ["ox/ox-maternal-mtdna", "ミトコンドリアDNAの母性遺伝を比較する"]]),
  ...["bovine-f1-crystallography", "chloroplast-atp-synthase-cryoem", "f1-single-molecule-rotation", "atp-synthase-7jg5-structure-reading"]
    .map(id => [id, ["ox/concept-5", "ATP合成酵素の回転とATP合成"]]),
  ["yeast-atp-synthase-nanodisc", ["ox/ox-inhibitors", "オリゴマイシンと酸化的リン酸化の阻害"]],
  ["enzyme-ec-pathway-mapping", ["tca/R00351-1", "クエン酸シンターゼの反応式と機構図"]],
  ["asprs-trna-recognition", ["trna-aminoacylation/trna-recognition", "tRNA認識とアミノアシル化の解説を見る"]],
  ["ilers-editing-assay", ["trna-aminoacylation/ilers-val-edit", "IleRSがValを除く転移後編集を見る"]],
  ["transcription-start-cage", ["chromatin-expression/chromatin-fantom-tissue-promoters", "細胞間で使われる転写開始点を比べる"]],
  ["reverse-transcription-pcr", ["rna-splicing/splicing-mature-rna-to-cdna", "成熟mRNAとcDNAのエクソン境界"]],
  ["polya-rna-seq", ["rna-3prime-polyadenylation/rna-polya-function", "ポリA尾部の形成と役割を見る"]],
  ["ace2-transcript-genome-browser", ["rna-splicing/splicing-alternative", "選択的スプライシングの5様式を見る"]],
  ["poly-u-cell-free-translation", ["translation-decoding/translation-codon-degeneracy", "同じアミノ酸を指定するコドンを見る"]],
  ["polysome-profiling-liver", ["translation-cycle/translation-ribosome-subunits", "リボソームのサブユニットの役割を見る"]],
  ["translation-ltn1-nonstop-quality-control", ["translation-quality-control/translation-nonstop", "終止コドンのない転写産物の品質管理を見る"]],
  ["frap", ["biomolecular-condensate-concepts/condensate-liquid-observation", "凝縮体の分子交換を確認する"]],
  ["llps-phase-diagram-reading", ["biomolecular-condensate-concepts/condensate-liquid-observation", "凝縮体の観察から分かることを見る"]],
  ["fus-aging-frap", ["biomolecular-condensate-concepts/condensate-material-states", "集合体の状態変化を確認する"]],
  ["starved-cell-autophagosome-tem", ["macroautophagy/autophagy-phagophore-curvature", "隔離膜が閉じるまでの形を比べる"]],
  ["lc3-tandem-acidic-compartment", ["macroautophagy/autophagy-cargo-topology", "リソソーム融合後の膜と荷物の行き先を見る"]],
  ["nucleosome-pol2-coordinate-reading", ["nuclear-transcription/transcription-pol2-elongation", "RNA鎖が伸びる反応を確認する"]],
  ["bisulfite-dna-methylation", ["chromatin-expression/chromatin-dnmt", "シトシンへのメチル基転移を確認する"]],
  ...["cox2-apc-polyp-count", "celecoxib-fap-endoscopic-polyp-trial", "rofecoxib-endoscopic-gastroduodenal-ulcer",
    "rofecoxib-approve-cardiovascular-events"]
    .map(id => [id, ["mediator/R01590-2", "COXがPGG₂を作る反応"]]),
  ...["cox-mast-cell-prostaglandin-timecourse", "pgd2-dp1-dp2-dye-extravasation"]
    .map(id => [id, ["prostanoids/pgd-synthase", "PGD₂の合成反応"]]),
  ...["mpges1-knockout-phenotype-readouts", "cox2-mpges1-lps-dexamethasone",
    "ep1-trpv1-current-sensitization", "ep1-trpv1-heat-withdrawal"]
    .map(id => [id, ["prostanoids/pge-synthase", "PGE₂の合成反応"]]),
  ["ep3-intracerebral-pge2-fever", ["prostanoid-receptors/pg-receptor-e", "PGE₂とEP3を介した発熱"]],
  ["ep1-trpv1-current-sensitization", ["prostanoid-receptors/pg-receptor-e", "PGE₂とEP1のシグナル"]],
  ["ep1-trpv1-heat-withdrawal", ["prostanoid-receptors/pg-receptor-e", "PGE₂とEP1のシグナル"]],
  ["ip-receptor-paw-edema-writhing", ["prostanoid-receptors/pg-receptor-i", "PGI₂とIPのシグナル"]],
  ["pgd2-dp1-dp2-dye-extravasation", ["prostanoid-receptors/pg-receptor-d", "PGD₂とDP1・DP2のシグナル"]],
  ["mast-cell-lat-ip", ["cytosolic-pla2/mast-fceri-lat", "抗原受容体とLATの経路図を確認する"]],
  ["pnpla6-retinal-localization-and-sws", ["pc-choline-recycling/pnpla6-retinal-evidence", "ヒト・マウス・ハエの証拠を照合する"]],
  ["urea-cycle-amino-acid-orotic-acid", ["urea/urea-deficiency-findings", "尿素回路異常症の検査所見と遺伝形式"]],
  ["newborn-screening-msms", ["urea/urea-deficiency-findings", "尿素回路異常症の検査所見と遺伝形式"]],
  ["newborn-scid-trec-screening", ["base-degradation/decay-ada-disease", "ADA欠損と免疫不全"]],
  ...["blt1-asthma-eosinophil-count", "blt1-eae-clinical-score", "blt1-psoriasis-gr1-histology",
    "blt1-contact-dermatitis-he", "blt1-spinal-injury-neutrophils"]
    .map(id => [id, ["leukotrienes/blt1-knockout-inflammation", "BLT1欠損と炎症細胞の集積"]]),
  ["blt1-nematode-eosinophil-imaging", ["leukotrienes/blt1-knockout-defense", "BLT1と線虫周囲への好酸球集積"]],
  ...["blt1-ovx-bone-mineral", "blt1-aorta-lipid-lesion-staining", "blt1-amd-cnv-isolectin"]
    .map(id => [id, ["leukotrienes/blt1-knockout-tissue", "BLT1欠損と骨・血管・眼の組織変化"]]),
  ["glucose-infusion-biphasic-insulin", ["control/concept-3", "膵β細胞の分泌"]],
  ["glucokinase-substrate-response-curve", ["control/glucokinase-sensing", "グルコキナーゼとヘキソキナーゼの基質応答"]],
  ["plant-ein3-glucose-stability", ["control/plant-glucose-ein3", "シロイヌナズナのグルコース感知とEIN3"]],
  ["blt1-biil260-crystallography", ["leukotrienes/blt1-biil260-structure", "BLT1の結晶構造とBIIL260の結合"]],
  ...["blt2-dss-colitis-histology", "blt2-intestinal-lesion-staining", "blt2-transepidermal-water-loss",
    "blt2-corneal-fluorescein-healing", "blt2-acute-lung-survival-curve"]
    .map(id => [id, ["leukotrienes/blt2-knockout-phenotypes", "BLT2欠損と上皮バリア・創傷治癒"]]),
  ["hht-clot-wound-lipidomics", ["prostanoids/tx-hht", "PGH₂からの12-HHT産生"]],
  ["sls-urine-ltb4-metabolites", ["leukotrienes/sls-ltb4-catabolism", "Sjögren–Larsson症候群とLTB₄の分解"]],
  ["blt2-keratinocyte-scratch-signaling", ["prostanoids/hht-keratinocyte-migration", "ケラチノサイトでBLT2が移動を促す"]],
  ["blt2-wound-planimetry", ["prostanoids/hht-blt2", "創傷部での12-HHTとBLT2"]],
  ["blt2-agonist-wound-comparison", ["prostanoids/hht-blt2-agonist", "BLT2作動薬とマウスの再上皮化"]],
  ["gpr30-estradiol-response-comparison", ["gpr30-bicarbonate-signaling/gpr30-estradiol-comparison", "エストラジオールへの応答比較"]],
  ["gpr30-ortholog-shedding", ["gpr30-bicarbonate-signaling/gpr30-species", "生物種ごとの重炭酸応答"]],
  ["gpr30-mural-cell-calcium", ["gpr30-bicarbonate-signaling/gpr30-vascular-location", "脳血管周囲の壁細胞での発現"]],
  ["gpr30-bicarbonate-calcium-screen", ["gpr30-bicarbonate-signaling/gpr30-discovery", "培地成分と重炭酸応答"]],
  ["gpr30-inositol-phosphate-response", ["gpr30-bicarbonate-signaling/gpr30-gq-response", "Gqを介する細胞応答"]],
  ["gpr30-vascular-reporter", ["gpr30-bicarbonate-signaling/gpr30-vascular-location", "脳血管周囲の壁細胞での発現"]],
  ["gpr30-ischemia-reperfusion", ["gpr30-bicarbonate-signaling/gpr30-reperfusion", "マウスでの再灌流後の応答"]],
  ["gpr30-reperfusion-mra", ["gpr30-bicarbonate-signaling/gpr30-reperfusion", "マウスでの再灌流後の応答"]],
  ["gpr30-cryo-em-bicarbonate", ["gpr30-bicarbonate-signaling/gpr30-structure-evidence", "GPR30–Gqの構造と候補結合部位"]],
  ["beta2-gs-crystal-structure", ["receptor-second-messengers/receptor-gpcr-gdp-exchange", "GPCRによるGタンパク質の活性化"]],
  ["alphafold-prediction-reading", ["protein-folding-and-observation/protein-alphafold", "AlphaFoldによる構造予測"]],
  ["structure-prediction", ["protein-folding-and-observation/protein-alphafold", "構造予測と局所信頼度の講義図"]],
  ["structural-method-selection", ["protein-folding-and-observation/protein-structure-measurements", "構造を求める三つの測定を比べる"]],
  ["cryo-em-initial-model-refinement", ["protein-folding-and-observation/protein-cryo-refinement-computation", "単粒子解析の反復計算と検証"]],
  ["ribosome-elongation-termination-coordinates", ["translation-cycle/translation-peptidyl-transfer", "翻訳伸長でペプチド結合ができる仕組み"]],
  ["protein-contact-map-reading", ["protein-folding-and-observation/protein-contact-covariation", "共変化と残基間の接触"]],
  ["er-golgi-cargo-fluorescence", ["er-protein-entry/er-transport-tracer", "折りたたみ状態による膜タンパク質の輸送"]],
  ["yeast-sec-secretion-complementation", ["vesicle-transport", "小胞輸送"]],
  ["ires-marker-readout-comparison", ["translation-regulation/translation-ires-readouts", "IRESを使う発現実験の指標"]],
  ["nfat-gfp-nuclear-translocation", ["protein-folding-and-observation/protein-nfat-visualization", "GFP標識したNFATの局在"]],
  ["alpha1-antitrypsin-lung-images", ["antitrypsin-er-phagy/atz-lung-loss", "肺でのα₁-アンチトリプシンの不足"]],
  ["alpha1-antitrypsin-pas", ["antitrypsin-er-phagy/atz-liver-gain", "肝細胞でのATZの蓄積"]],
  ["alpha1-antitrypsin-liver-em", ["antitrypsin-er-phagy/atz-liver-gain", "肝細胞でのATZの蓄積"]],
  ["atz-carbamazepine-liver-fibrosis", ["antitrypsin-er-phagy/atz-mouse-study", "モデルマウスのATZ蓄積と線維化"]],
  ["atz-family-pulse-chase", ["antitrypsin-er-phagy/atz-family-study", "同胞でのATZ分解の比較"]],
  ["liver-organelle-electron-micrographs", ["protein-sorting/sorting-golgi", "ゴルジ体の配置と選別輸送"]],
  ["copii-cage-single-particle", ["vesicle-transport/vesicle-bud", "COPII小胞の出芽"]],
  ["rough-er-electron-micrograph", ["er-protein-entry/er-translocon-classes", "リボソームと小胞体膜の複合体"]],
  ["multivesicular-body-em", ["endocytic-cargo-sorting/endocytosis-egfr-mvb", "受容体が多胞体の内側に入る経路"]],
  ["egfr-endosome-tracer", ["endocytic-cargo-sorting/endocytosis-egfr-mvb", "受容体が多胞体の内側に入る経路"]],
  ["c-peptide-immunoassay", ["insulin-processing/insulin-cosecretion", "成熟インスリンとCペプチドの共分泌"]],
  ["islet-pyruvate-paradox", ["control/beta-pyruvate-paradox", "膵β細胞のピルビン酸逆説"]],
  ["gck-graded-glucose-insulin-response", ["control/beta-gck-threshold", "グルコキナーゼ変異と分泌のセットポイント"]],
  ["hepatic-erk-beta-cell-comparison", ["interorgan-metabolic-signals/interorgan-beta-erk", "肝臓・脳・膵β細胞をつなぐ神経経路"]],
  ["visceral-fat-leptin-feeding", ["interorgan-metabolic-signals/interorgan-leptin-sensitivity", "内臓脂肪の神経入力とレプチン感受性"]],
  ["hepatic-pparg-resting-oxygen", ["interorgan-metabolic-signals/interorgan-resting-oxygen", "肝脂質と全身のエネルギー消費"]],
  ["hepatic-gck-bat-thermogenesis", ["interorgan-metabolic-signals/interorgan-bat-thermogenesis", "肝グルコキナーゼと褐色脂肪の熱産生"]],
  ["hepatic-mtor-adipose-lpl", ["interorgan-metabolic-signals/interorgan-lpl-triglycerides", "肝臓の栄養シグナルによる脂肪組織LPLの調節"]],
  ["hepatic-soluble-lepr-food-restriction", ["interorgan-metabolic-signals/interorgan-fasting-slepr", "飢餓時の肝インスリン作用と可溶性LepR"]],
  ["er-translocon-cryo-tomography", ["n-linked-glycosylation/ngly-ost", "OSTによるAsnへの糖鎖転移"]],
  ["translation-ltn1-nonstop-quality-control", ["ubiquitin-proteasome/ub-lys", "E3による標的のユビキチン化"]],
  ["spla2-iif-skin-lipid-rescue", ["secreted-pla2-ev/spla2-iif-plpe", "表皮のIIF型PLA₂"]],
  ["spla2-iif-substrate-comparison", ["secreted-pla2-ev/spla2-iif-plpe", "プラスマローゲンPEからのP-LPE生成"]],
  ["spla2-iie-neuron-lipid-readouts", ["secreted-pla2-ev/spla2-iie-neuron", "神経細胞のIIE型と15-HETrE"]],
  ["alcohol-variants-survival", ["human-ethanol-oxidation", "ヒトのエタノール酸化とADH1B・ALDH2"]],
  ...["blt1-subtraction-cloning", "blt1-cho-boyden", "blt1-gradient-tracking", "blt1-neutrophil-swarming"]
    .map(id => [id, ["leukotrienes/lt-receptors", "ロイコトリエンの受容体"]]),
  ["rheb-farnesylation-band-shift", ["chol", "コレステロール"]],
  ["adrenal-cortex-sections", ["steroid-hormones", "ステロイドホルモンの生合成と作用"]],
  ["atherosclerosis-tissue-comparison", ["sterol-homeostasis", "コレステロールの取り込みと細胞内調節"]],
  ["mrfit-serum-cholesterol-followup", ["sterol-homeostasis", "コレステロールの取り込みと細胞内調節"]],
  ["ebi2-transwell-migration", ["ebi2-oxysterol", "オキシステロールとEBI2による遊走"]],
  ["lipoprotein-electron-micrograph", ["lipoprotein-transport", "血漿リポタンパク質とコレステロール輸送"]],
  ["rheb-spine-and-context-analysis", ["chol", "コレステロール"]],
  ["erythrocyte-leaflet-lipidomics", ["chol", "コレステロール"]],
  ["erythrocyte-sterol-leaflet-fret", ["chol", "コレステロール"]],
  ["total-cholesterol-enzymatic-colorimetry", ["sterol-homeostasis", "コレステロールの取り込みと細胞内調節"]],
  ["triglyceride-enzymatic-colorimetry", ["lipoprotein-transport", "血漿リポタンパク質と脂質輸送"]],
  ["parkin-tomm20-ubiquitin-ladder", ["parkin-ubiquitination", "Parkinによるユビキチンの受け渡し"]],
  ["mpc1-fly-diet-survival", ["pdh", "ピルビン酸の酸化"]],
  ["pdh-pyruvate-uptake-assays", ["pdh/pdh-uptake-or-oxidation", "取り込みと酸化のどこが滞るかを図で確認する"]],
  ["yeast-carbon-respiration", ["yeast-fermentation", "酵母のエタノール発酵と酢酸の利用"]],
  ["neuron-pfkfb3-flux", ["neuron-glycolysis", "神経細胞の解糖とPFKFB3"]],
  ["neuron-pfkfb3-outcomes", ["neuron-glycolysis", "神経細胞の解糖とPFKFB3"]],
  ...[
    "lpcat3-tissue-arachidonate-lipidomics", "lpcat3-mtp-liposome-transfer",
    "lplat3-retina-lipidomics", "lplat3-retina-mass-imaging",
    "lpcat1-pulmonary-ventilation", "lpcat1-retinal-redox-degeneration",
  ].map((id) => [id, ["phospholipid-acyl-selection", "LPLATによるリン脂質のアシル鎖選択"]]),
]);

const relatedMethods = {
  centrifugation: ["rna-extraction-agpc", "rna-extraction-membrane"],
  "microscopy-comparison": ["microscopy-resolution", "epifluorescence", "confocal-microscopy"],
  "lplat-activity-and-phenotype-reading": ["lipidomics", "lplat3-retina-lipidomics"],
  "lipid-carrier-cryo-tem-reading": ["cryo-em-specimen", "atp-synthase-proteoliposomes"],
  "omics-measurement-comparison": ["short-read-wgs", "bulk-rna-seq", "single-cell-rna-seq", "proteomics", "metabolomics", "lipidomics"],
  "msi-breast-tissue-pi": ["imaging-ms", "msi-paclitaxel-distribution"],
  "msi-paclitaxel-distribution": ["imaging-ms", "msi-breast-tissue-pi"],
  "yeast-sec-secretion-complementation": ["er-golgi-cargo-fluorescence", "copii-cage-single-particle"],
  "er-golgi-cargo-fluorescence": ["yeast-sec-secretion-complementation"],
  "super-resolution-method-comparison": ["sted", "sim-microscopy", "palm-storm"],
  "sted": ["super-resolution-method-comparison"],
  "sim-microscopy": ["super-resolution-method-comparison"],
  "palm-storm": ["super-resolution-method-comparison", "tirf"],
  "tirf": ["palm-storm", "confocal-microscopy"],
  "yeast-rna-autophagy-tem": ["autophagy-rna-metabolomics"],
  "autophagy-rna-metabolomics": ["yeast-rna-autophagy-tem"],
  "er-network-live-timelapse": ["gfp-fusion-imaging", "intracellular-imaging-method-selection", "confocal-microscopy"],
  "microscope-light-path-and-resolution": ["microscope-objective-selection", "phase-contrast", "intracellular-imaging-method-selection"],
  "microscope-objective-selection": ["microscope-light-path-and-resolution", "intracellular-imaging-method-selection"],
  "fluorophore-excitation-emission-selection": ["multicolor-mitotic-fluorescence", "epifluorescence"],
  "multicolor-mitotic-fluorescence": ["fluorophore-excitation-emission-selection", "epifluorescence"],
  "intracellular-imaging-method-selection": ["microscope-light-path-and-resolution", "er-network-live-timelapse", "clem", "confocal-microscopy"],
  "epifluorescence": ["fluorophore-excitation-emission-selection", "multicolor-mitotic-fluorescence"],
  "erythrocyte-leaflet-classic-assay": ["erythrocyte-leaflet-lipidomics"],
  "mass-spectrometry-ionization": ["ei-ci-fatty-acid-spectrum", "mass-analyzer-principles", "maldi-tof"],
  "ei-ci-fatty-acid-spectrum": ["mass-spectrometry-ionization", "mass-analyzer-principles", "lipid-gc-ms"],
  "mass-analyzer-principles": ["mass-spectrometry-ionization", "ei-ci-fatty-acid-spectrum", "maldi-tof", "msms-srm"],
  "lipid-gc-ms": ["ei-ci-fatty-acid-spectrum", "gc-fid"],
  "gc-fid": ["lipid-gc-ms", "two-dimensional-tlc", "lipid-nmr"],
  "thin-layer-chromatography": ["two-dimensional-tlc", "rice-phospholipid-labeling-tlc"],
  "two-dimensional-tlc": ["thin-layer-chromatography", "rice-phospholipid-labeling-tlc"],
  "rice-phospholipid-labeling-tlc": ["thin-layer-chromatography", "two-dimensional-tlc"],
  "enzymatic-lipid-assay": ["total-cholesterol-enzymatic-colorimetry", "triglyceride-enzymatic-colorimetry"],
  "total-cholesterol-enzymatic-colorimetry": ["enzymatic-lipid-assay", "triglyceride-enzymatic-colorimetry"],
  "triglyceride-enzymatic-colorimetry": ["enzymatic-lipid-assay", "total-cholesterol-enzymatic-colorimetry", "gc-fid"],
  "maldi-tof": ["mass-analyzer-principles", "mass-spectrometry-ionization", "imaging-ms"],
  "msms-srm": ["phospholipid-class-msms-scan", "phospholipid-scheduled-srm"],
  "purine-isotope-tracing": ["whole-body-protein-nitrogen-tracing"],
  "whole-body-protein-nitrogen-tracing": ["purine-isotope-tracing"],
  "phospholipid-class-msms-scan": ["msms-srm", "phospholipid-scheduled-srm"],
  "phospholipid-scheduled-srm": ["phospholipid-class-msms-scan", "msms-srm", "lc-ms-lipid"],
  "lipid-elisa-lcms-comparison": ["lipid-immunoassay", "lc-ms-lipid", "lipid-eae-targeted-lcms"],
  "lipid-immunoassay": ["lipid-elisa-lcms-comparison", "elisa-competitive"],
  "lipid-vibrational-spectroscopy": ["raman-microscopy", "lipid-nmr", "lipid-uv-spectroscopy"],
  "lipid-nmr": ["lipid-vibrational-spectroscopy", "gc-fid", "nmr-structure"],
  "raman-microscopy": ["lipid-vibrational-spectroscopy"],
  "lipid-eae-targeted-lcms": ["lipid-elisa-lcms-comparison", "lipid-balf-eicosanoid-lcms"],
  "lipid-balf-eicosanoid-lcms": ["lipid-eae-targeted-lcms"],
  "lipid-nephropathy-urine-profile": ["lipid-plasma-ion-mobility", "lc-ms-lipid"],
  "lipid-plasma-ion-mobility": ["lipid-nephropathy-urine-profile", "lc-ms-lipid"],
  "lc-ms-lipid": ["lipid-elisa-lcms-comparison", "lipid-eae-targeted-lcms", "lipid-balf-eicosanoid-lcms",
    "lipid-nephropathy-urine-profile", "lipid-plasma-ion-mobility"],
  "membrane-protein-frap": ["membrane-protein-flip", "frap"],
  "membrane-protein-flip": ["membrane-protein-frap"],
  "hepatic-erk-beta-cell-comparison": ["vagal-optogenetic-response"],
  "visceral-fat-leptin-feeding": ["paired-circulation-leptin", "hepatic-soluble-lepr-food-restriction"],
  "hepatic-pparg-resting-oxygen": ["hepatic-gck-bat-thermogenesis"],
  "hepatic-gck-bat-thermogenesis": ["hepatic-pparg-resting-oxygen", "hepatic-soluble-lepr-food-restriction"],
  "hepatic-mtor-adipose-lpl": ["hepatic-pparg-resting-oxygen"],
  "hepatic-soluble-lepr-food-restriction": ["visceral-fat-leptin-feeding", "hepatic-gck-bat-thermogenesis"],
  "islet-pyruvate-paradox": ["gck-graded-glucose-insulin-response"],
  "gck-graded-glucose-insulin-response": ["c-peptide-immunoassay", "islet-pyruvate-paradox"],
  "emt6-combination-growth": ["emt6-t-cell-localization"],
  "emt6-t-cell-localization": ["emt6-combination-growth", "immunohistochemistry"],
  "prs-observed-bmi": ["genotype-population-pca-umap", "prs-cross-population-validation"],
  "genotype-population-pca-umap": ["prs-observed-bmi"],
  "hla-tcr-repertoire-association": ["single-cell-vdj-repertoire", "hla-imputation"],
  "single-cell-vdj-repertoire": ["hla-tcr-repertoire-association"],
  "genotype-imputation-cnn-rnn": ["hla-imputation"],
  "hla-imputation": ["genotype-imputation-cnn-rnn", "hla-tcr-repertoire-association"],
  "pgs-assortative-mating": ["prs-genotype-weighted-score", "prs-cross-population-validation"],
  "prs-genotype-weighted-score": ["pgs-assortative-mating", "prs-cross-population-validation"],
  "corneal-basal-lamina-sem-reading": ["laminin-cross-electron-microscopy", "fibronectin-dimer-rgd-structure"],
  "pulmonary-surfactant-lamellar-lipids": ["lpcat1-pulmonary-ventilation"],
  "lpcat1-pulmonary-ventilation": ["pulmonary-surfactant-lamellar-lipids", "lpcat1-retinal-redox-degeneration"],
  "mouse-plaat3-lens-transparency": ["autophagy-selective-substrate-abundance"],
  "aggrecan-aggregate-electron-microscopy": ["collagen-fibril-electron-microscopy"],
  "fibronectin-dimer-rgd-structure": ["fibronectin-rgds-attachment-test", "laminin-cross-electron-microscopy", "structure-model-inspection"],
  "fibronectin-rgds-attachment-test": ["fibronectin-dimer-rgd-structure"],
  "gap-junction-plaque-connexin-structure": ["ecm-freeze-fracture-junction", "x-ray-crystallography"],
  "crown-alk-progression-free-survival": ["crizotinib-response-waterfall"],
  "ret-luret-fusion-waterfall": ["crizotinib-response-waterfall", "top-fusion-enrichment-comparison"],
  "ccat-cgp-clinical-readouts": ["tumor-sequencing-panel", "top-dna-copy-number-tmb"],
  "idh-variant-frequency-table": ["tumor-sequencing-panel", "cancer-cohort-variant-comparison"],
  "apoferritin-atomic-cryoem": ["cryo-em-instrument-workflow", "cryo-em-electron-counting", "cck1r-cryoem-map-resolution"],
  "calcitonin-receptor-phase-plate": ["cryo-em-single-particle", "cryo-em-defocus-ctf"],
  "glp1r-peptide-3d-variability": ["cryo-em-heterogeneity", "glp1r-pdb-6x18"],
  "cgrp-receptor-apo-peptide-structures": ["cryo-em-single-particle", "glp1r-peptide-3d-variability"],
  "cck1r-cryoem-map-resolution": ["cryo-em-fsc-resolution", "structure-model-inspection"],
  "llps-phase-diagram-reading": ["ddx4-temperature-osmotic-imaging", "hnrnpa1-temperature-reversibility", "rna-binding-protein-droplet-threshold"],
  "ciliary-ruler-structure-comparison": ["structure-prediction", "cryo-tomography-microed", "cryo-em-single-particle"],
  "structure-prediction": ["protein-contact-map-reading", "alphafold-prediction-reading", "ciliary-ruler-structure-comparison"],
  "protein-contact-map-reading": ["structure-prediction", "alphafold-prediction-reading"],
  "alphafold-prediction-reading": ["structure-prediction", "protein-contact-map-reading"],
  "structure-model-inspection": ["pkd-complex-structure-reading", "pkd-variant-structure-mapping"],
  "pkd-case-variant-and-structure": ["pkd-complex-structure-reading", "pkd-variant-structure-mapping"],
  "pkd-complex-structure-reading": ["structure-model-inspection", "pkd-case-variant-and-structure", "pkd-variant-structure-mapping"],
  "pkd-variant-structure-mapping": ["pkd-complex-structure-reading", "pkd-case-variant-and-structure"],
  "ddx4-nuclear-body-staining": ["immunocytochemistry", "ddx4-temperature-osmotic-imaging"],
  "cancer-cohort-variant-comparison": ["tumor-sequencing-panel"],
  "laminin-cross-electron-microscopy": ["collagen-fibril-electron-microscopy", "elastin-network-microscopy"],
  "structural-method-selection": ["nmr-structure", "x-ray-crystallography", "cryo-em-specimen", "cryo-em-single-particle", "cryo-tomography-microed"],
  "nmr-structure": ["structural-method-selection", "lipid-nmr"],
  "x-ray-crystallography": ["structural-method-selection", "alk-inhibitor-pose-comparison"],
  "nucleosome-pol2-coordinate-reading": ["structure-model-inspection", "cryo-em-single-particle"],
  "ribosome-elongation-termination-coordinates": ["structure-model-inspection", "x-ray-crystallography"],
  "asprs-trna-recognition": ["structure-model-inspection", "ilers-editing-assay"],
  "ilers-editing-assay": ["asprs-trna-recognition"],
  "alk-inhibitor-pose-comparison": ["x-ray-crystallography", "structure-model-inspection"],
  "bovine-f1-crystallography": ["f1-single-molecule-rotation", "yeast-atp-synthase-nanodisc"],
  "f1-single-molecule-rotation": ["bovine-f1-crystallography", "f1-mechanical-atp-synthesis"],
  "yeast-atp-synthase-nanodisc": ["chloroplast-atp-synthase-cryoem", "atp-synthase-proteoliposomes"],
  "chloroplast-atp-synthase-cryoem": ["yeast-atp-synthase-nanodisc", "cryo-em-single-particle", "atp-synthase-7jg5-structure-reading"],
  "atp-synthase-7jg5-structure-reading": ["f1-single-molecule-rotation", "chloroplast-atp-synthase-cryoem", "structure-model-inspection"],
  "numt-read-alignment": ["short-read-wgs"],
  "short-read-wgs": ["numt-read-alignment", "omics-measurement-comparison"],
  "enzyme-ec-pathway-mapping": ["enzyme-initial-rate"],
  "enzyme-initial-rate": ["enzyme-double-reciprocal", "pfkl-regulation-assay"],
  "enzyme-double-reciprocal": ["enzyme-initial-rate"],
  "oxygen-saturation": ["hb-heme-xray-comparison", "hb-bohr-oxygen-equilibrium", "hb-bpg-oxygen-equilibrium"],
  "hb-bohr-oxygen-equilibrium": ["oxygen-saturation", "hb-bpg-oxygen-equilibrium"],
  "hb-bpg-oxygen-equilibrium": ["oxygen-saturation", "hb-bohr-oxygen-equilibrium"],
  "dynein-microtubule-cryo-em": ["cryo-em-single-particle", "nmr-structure"],
  "cryo-em-specimen": ["structural-method-selection", "cryo-em-grid-screening", "cryo-em-defocus-ctf", "cryo-em-single-particle"],
  "cryo-em-grid-screening": ["cryo-em-specimen", "cryo-em-defocus-ctf"],
  "cryo-em-instrument-workflow": ["cryo-em-electron-counting", "cryo-tomography-microed", "apoferritin-atomic-cryoem"],
  "cryo-em-electron-counting": ["cryo-em-instrument-workflow", "apoferritin-atomic-cryoem", "cryo-em-single-particle"],
  "microed-continuous-rotation": ["cryo-tomography-microed", "x-ray-crystallography"],
  "cryo-em-defocus-ctf": ["cryo-em-grid-screening", "cryo-em-single-particle"],
  "cryo-em-single-particle": ["cryo-em-defocus-ctf", "cryo-em-two-dimensional-classification", "cryo-em-initial-model-refinement",
    "trpv1-cryo-em-particle-to-map", "cryo-em-fsc-resolution", "cryo-em-heterogeneity", "dynein-microtubule-cryo-em"],
  "cryo-em-two-dimensional-classification": ["cryo-em-single-particle", "cryo-em-initial-model-refinement", "trpv1-cryo-em-particle-to-map"],
  "cryo-em-initial-model-refinement": ["cryo-em-single-particle", "cryo-em-two-dimensional-classification", "cryo-em-fsc-resolution"],
  "trpv1-cryo-em-particle-to-map": ["cryo-em-single-particle", "cryo-em-two-dimensional-classification", "structure-model-inspection"],
  "cryo-em-fsc-resolution": ["cryo-em-single-particle", "cryo-em-heterogeneity"],
  "gpcr-purification": ["gpcr-functional-assays", "cryo-em-specimen"],
  "gpcr-functional-assays": ["gpcr-purification", "glp1r-pdb-6x18", "glp1r-tt-oad2-binding-structure"],
  "glp1r-pdb-6x18": ["gpcr-functional-assays", "cryo-em-single-particle", "gpcr-map-atomic-model-display"],
  "glp1r-tt-oad2-binding-structure": ["gpcr-functional-assays", "glp1r-pdb-6x18"],
  "microbiome-host-metabolome-association": ["shotgun-metagenomics", "metabolomics", "gwas-human-trait-scan"],
  "gwas-environment-interaction": ["gwas-human-trait-scan", "gwas-biobank-meta-analysis"],
  "gwas-biobank-meta-analysis": ["gwas-environment-interaction"],
  "shotgun-metagenomics": ["microbiome-host-metabolome-association"],
  "skin-community-metagenomics": ["skin-model-epidermal-thickness", "shotgun-metagenomics"],
  "skin-model-epidermal-thickness": ["skin-community-metagenomics"],
  "blt1-subtraction-cloning": ["northern-blot", "leukotriene-radioligand-binding", "blt1-cho-boyden"],
  "single-cell-x-inactivation-escape": ["single-cell-rna-seq", "single-cell-eqtl"],
  "single-cell-rna-seq": ["single-cell-x-inactivation-escape", "single-cell-eqtl", "microarray"],
  "food-record-meal-timing": ["weighed-food-record", "food-record-dish-clusters"],
  "food-record-dish-clusters": ["weighed-food-record", "food-record-meal-timing"],
  "weighed-food-record": ["food-record-meal-timing", "food-record-dish-clusters", "diet-observation-and-reporting-effects", "diet-app-validation"],
  "diet-observation-and-reporting-effects": ["weighed-food-record", "dietary-recall", "diet-energy-underreporting"],
  "diet-energy-underreporting": ["dietary-recall", "diet-observation-and-reporting-effects", "diet-app-validation"],
  "diet-app-validation": ["weighed-food-record", "dietary-recall", "diet-observation-and-reporting-effects"],
  "cox-mast-cell-prostaglandin-timecourse": ["mast-cell-eicosanoid-release", "cox2-mpges1-lps-dexamethasone"],
  "cox2-apc-polyp-count": ["celecoxib-fap-endoscopic-polyp-trial", "cpla-apc-intestinal-polyps"],
  "celecoxib-fap-endoscopic-polyp-trial": ["cox2-apc-polyp-count", "rofecoxib-approve-cardiovascular-events"],
  "rofecoxib-endoscopic-gastroduodenal-ulcer": ["rofecoxib-approve-cardiovascular-events"],
  "rofecoxib-approve-cardiovascular-events": ["rofecoxib-endoscopic-gastroduodenal-ulcer", "celecoxib-fap-endoscopic-polyp-trial"],
  "mpges1-knockout-phenotype-readouts": ["cox2-mpges1-lps-dexamethasone"],
  "ep3-intracerebral-pge2-fever": ["lipid-temperature-response"],
  "ep1-trpv1-current-sensitization": ["ep1-trpv1-heat-withdrawal"],
  "ep1-trpv1-heat-withdrawal": ["ep1-trpv1-current-sensitization", "ip-receptor-paw-edema-writhing"],
  "ip-receptor-paw-edema-writhing": ["ep1-trpv1-heat-withdrawal"],
  "pgd2-dp1-dp2-dye-extravasation": ["mast-cell-eicosanoid-release", "ev-mast-fibroblast-signaling"],
  "cox2-mpges1-lps-dexamethasone": ["northern-blot", "cox-mast-cell-prostaglandin-timecourse"],
  "bulk-rna-seq": ["polya-rna-seq", "small-rna-library-selection"],
  "polya-rna-seq": ["bulk-rna-seq", "reverse-transcription-pcr", "small-rna-library-selection", "transcription-start-cage"],
  "small-rna-library-selection": ["polya-rna-seq", "transcription-start-cage"],
  "transcription-start-cage": ["polya-rna-seq", "ace2-transcript-genome-browser"],
  "ace2-transcript-genome-browser": ["transcription-start-cage", "bulk-rna-seq"],
  "bisulfite-dna-methylation": ["methylation-sensitive-restriction"],
  "methylation-sensitive-restriction": ["bisulfite-dna-methylation"],
  "gtex-tissue-interaction-eqtl": ["bulk-rna-seq", "single-cell-eqtl", "bbaj-brain-biobank-integration"],
  "single-cell-eqtl": ["gtex-tissue-interaction-eqtl", "single-cell-rna-seq"],
  "bbaj-brain-biobank-integration": ["gtex-tissue-interaction-eqtl"],
  "pcr": ["agarose-electrophoresis", "reverse-transcription-pcr", "rt-qpcr"],
  "cloning-overview": ["ta-cloning-gfp-subcloning", "restriction-digest", "sanger-sequencing"],
  "ta-cloning-gfp-subcloning": ["cloning-overview", "gfp-fusion-imaging", "sanger-sequencing"],
  "tissue-clearing": ["light-sheet-microscopy"],
  "light-sheet-microscopy": ["tissue-clearing"],
  "gfp-fusion-imaging": ["microtubule-gfp-time-lapse"],
  "microtubule-gfp-time-lapse": ["gfp-fusion-imaging"],
  "rna-extraction-agpc": ["rna-extraction-membrane", "reverse-transcription-pcr"],
  "rna-extraction-membrane": ["rna-extraction-agpc", "reverse-transcription-pcr"],
  "reverse-transcription-pcr": ["rna-extraction-agpc", "pcr", "rt-qpcr", "agarose-electrophoresis"],
  "rt-qpcr": ["rna-extraction-agpc", "reverse-transcription-pcr", "qpcr-intercalator", "qpcr-hydrolysis-probe"],
  "qpcr-intercalator": ["rt-qpcr", "qpcr-hydrolysis-probe"],
  "qpcr-hydrolysis-probe": ["rt-qpcr", "qpcr-intercalator"],
  "agarose-electrophoresis": ["agarose-gel-dna-extraction", "pcr"],
  "agarose-gel-dna-extraction": ["agarose-electrophoresis"],
  "sds-page": ["western-blot"],
  "western-blot": ["sds-page", "immunoprecipitation"],
  "immunocytochemistry": ["immunohistochemistry"],
  "immunohistochemistry": ["immunocytochemistry", "emt6-t-cell-localization"],
  "elisa": ["elisa-direct", "elisa-indirect", "elisa-sandwich", "elisa-competitive"],
  "elisa-direct": ["elisa"],
  "elisa-indirect": ["elisa"],
  "elisa-sandwich": ["elisa", "elisa-competitive"],
  "elisa-competitive": ["elisa", "elisa-sandwich", "lipid-immunoassay"],
  "immunoprecipitation": ["sds-page", "western-blot", "mast-cell-lat-ip"],
  "mast-cell-lat-ip": ["immunoprecipitation"],
  "flow-cytometry": ["fluorescence-cell-sorting"],
  "fluorescence-cell-sorting": ["flow-cytometry"],
  "microarray": ["single-cell-rna-seq"],
  "proteomics": ["lipidomics", "imaging-ms"],
  "lipidomics": ["proteomics", "imaging-ms"],
  "imaging-ms": ["msi-rat-brain-isotope-patterns", "lipidomics", "maldi-tof", "msi-breast-tissue-pi", "msi-paclitaxel-distribution", "lplat3-retina-mass-imaging"],
  "msi-rat-brain-isotope-patterns": ["imaging-ms", "mass-analyzer-principles"],
};
const node = (tag, value, className) => {
  const element = document.createElement(tag);
  if (value) element.textContent = value;
  if (className) element.className = className;
  return element;
};
const load = async (file) => {
  const response = await fetch(file, { cache: "no-cache" });
  if (!response.ok) throw new Error("データを取得できなかった");
  return response.json();
};
function importanceLabel(item) {
  if (!item) return node("p", "学習優先度 未評価", "importance");
  const details = node("details", "", "importance");
  const stars = item.studyStars ?? item.stars;
  details.append(node("summary", "学習優先度 " + "★".repeat(stars) + "☆".repeat(5 - stars)));
  const reason = window.studySearch.priorityReason(item);
  if (reason) details.append(node("p", reason));
  for (const line of window.studySearch.priorityEvidence(item)) details.append(node("p", line));
  return details;
}

function labPriorityBadge(rating) {
  const stars = rating?.studyStars;
  if (!stars) return null;
  const badge = node("span", `★${stars}`, "lab-list-priority");
  badge.setAttribute("aria-label", `学習優先度 ${stars}つ星`);
  badge.setAttribute("role", "img");
  return badge;
}
function labFigure(step, preview = false) {
  const figure = node("figure");
  const image = node("img");
  image.alt = step.alt;
  image.loading = "lazy";
  image.width = 720;
  image.height = 332;
  figure.append(image);
  if (!/^lab\/figures\/[a-z0-9-]+\.svg$/.test(step.image)) return figure;
  image.src = step.image;
  if (/^lab\/figures\/[a-z0-9-]+\.svg$/.test(step.compactImage || "")) {
    const picture = node("picture");
    const source = node("source");
    source.media = "(max-width: 540px)";
    source.srcset = step.compactImage;
    image.replaceWith(picture);
    picture.append(source, image);
  }
  if (preview) figure.append(FigureZoom.previewButton(image, step.state || step.purpose || ""));
  return figure;
}

function groupLabMethods(methods) {
  const groups = new Map(labChapters.map(chapter => [chapter.title, new Map()]));
  const fallback = "その他の実験・解析";
  groups.set(fallback, new Map());
  for (const item of methods) {
    const doc = alternateLabChapters.get(item.id) ?? item.source.doc ?? 0;
    const chapter = labChapters.find(chapter => chapter.docs.includes(doc))?.title ?? fallback;
    const topic = labTopics.find(([, docs]) => docs.includes(doc))?.[0] ?? "関連する手法と研究例";
    const topics = groups.get(chapter);
    if (!topics.has(topic)) topics.set(topic, []);
    topics.get(topic).push(item);
  }
  return groups;
}

function setupLabSearch(methods, lessons, importance) {
  const { labRecord, tokens, score } = window.studySearch;
  const toolbar = labSearch.closest(".toolbar");
  const index = methods.map(item => ({
    item,
    record: labRecord(item, [
      relatedPathways.get(item.id)?.[1],
      lessons[item.id]?.overview,
      lessons[item.id]?.example,
      lessons[item.id]?.principle,
      lessons[item.id]?.result,
      lessons[item.id]?.additionalExample?.example,
      ...(item.id === "microscopy-comparison" ? ["顕微鏡の分解能", "倍率"] : []),
    ]),
  }));
  function showResults() {
    const query = tokens(labSearch.value);
    searchResults.hidden = !query.length;
    searchResults.replaceChildren();
    if (!query.length) return;
    const matches = index.map(({ item, record }) => ({ item, score: score(record, query) }))
      .filter(match => match.score)
      .sort((a, b) => b.score - a.score);
    for (const { item } of matches) {
      const link = node("a");
      link.append(node("span", item.title, "match-title"));
      link.href = "#" + item.id;
      window.studySearch.setStudyStars(link, importance[item.id]?.studyStars);
      const badge = labPriorityBadge(importance[item.id]);
      if (badge) link.append(badge);
      searchResults.append(link);
    }
    if (!matches.length) {
      const empty = node("p", "一致する手法がない。");
      empty.setAttribute("role", "status");
      searchResults.append(empty);
    }
    searchResults.scrollTop = 0;
  }
  labSearch.addEventListener("input", showResults);
  labSearch.addEventListener("focus", showResults);
  labSearch.addEventListener("click", () => {
    if (searchResults.hidden && labSearch.value) showResults();
  });
  toolbar.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Escape" && !searchResults.hidden) {
      event.preventDefault();
      labSearch.focus({ preventScroll: true });
      searchResults.hidden = true;
    }
    if (event.target === labSearch && event.key === "Enter") {
      event.preventDefault();
      if (searchResults.hidden) showResults();
      searchResults.querySelector("a")?.click();
    }
  });
  toolbar.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !toolbar.contains(event.relatedTarget)) searchResults.hidden = true;
  });
  document.addEventListener("pointerdown", (event) => {
    if (!toolbar.contains(event.target)) searchResults.hidden = true;
  });
}

function labContents(methods, importance) {
  const { setStudyGroupHeading } = window.studySearch;
  const lecture = node("select", "", "lab-lecture-filter");
  lecture.append(new Option("すべての出典", ""));
  const labels = new Map(methods.map(method => [method.source.doc ?? 0,
    method.source.doc ? method.source.label : "原理と基本操作"]));
  for (const [doc, label] of [...labels].sort(([a], [b]) => a - b)) {
    lecture.append(new Option(doc ? `資料${doc} · ${label}` : label, String(doc)));
  }
  const filterLabel = node("label", "出典で絞り込む", "lab-filter-label");
  filterLabel.append(lecture);
  const matchCount = node("p", "", "lab-list-summary");
  matchCount.setAttribute("role", "status");
  const chapters = node("div", "", "lab-chapters");
  const filters = node("div", "", "lab-filters");
  filters.append(filterLabel, matchCount);
  function refresh() {
    const source = lecture.value;
    const matches = methods.filter(item => !source || String(item.source.doc ?? 0) === source);
    matchCount.textContent = `${matches.length}件の手法`;
    chapters.replaceChildren();
    for (const [chapter, topics] of groupLabMethods(matches)) {
      if (!topics.size) continue;
      const count = [...topics.values()].reduce((sum, items) => sum + items.length, 0);
      const chapterPanel = node("details", "", "lab-chapter");
      chapterPanel.open = Boolean(source) || expandedLabChapters.has(chapter);
      if (!source) {
        chapterPanel.addEventListener("toggle", () => {
          if (chapterPanel.open) expandedLabChapters.add(chapter);
          else expandedLabChapters.delete(chapter);
        });
      }
      const summary = node("summary", "", "lab-chapter-summary");
      summary.append(node("span", chapter, "lab-chapter-title"),
        node("span", `${count}件`, "lab-chapter-count"));
      chapterPanel.append(summary);
      for (const [topic, methodsForTopic] of topics) {
        const section = node("section", "", "lab-topic");
        const list = node("ul", "", "lab-list");
        for (const item of methodsForTopic) {
          const link = node("a", item.title);
          link.href = "#" + item.id;
          if (location.hash === link.hash) link.setAttribute("aria-current", "location");
          const entry = node("li");
          window.studySearch.setStudyStars(entry, importance[item.id]?.studyStars);
          entry.append(link);
          const badge = labPriorityBadge(importance[item.id]);
          if (badge) entry.append(badge);
          list.append(entry);
        }
        const topicHeading = node("h3", topic);
        setStudyGroupHeading(topicHeading, list.children);
        section.append(topicHeading, list);
        chapterPanel.append(section);
      }
      setStudyGroupHeading(summary, chapterPanel.querySelectorAll(".lab-list > li"));
      chapters.append(chapterPanel);
    }
    if (!matches.length) chapters.append(node("p", "該当する手法はない。"));
  }
  lecture.addEventListener("change", refresh);
  tocResults.replaceChildren(filters, chapters);
  refresh();
}

function openLabToc() {
  if (!labToc.open) labToc.show();
  tocTrigger.setAttribute("aria-expanded", "true");
  tocTrigger.setAttribute("aria-label", "目次を閉じる");
  tocTrigger.title = "目次を閉じる";
}

function closeLabToc() {
  labToc.close();
  tocTrigger.setAttribute("aria-expanded", "false");
  tocTrigger.setAttribute("aria-label", "目次を開く");
  tocTrigger.title = "目次を開く";
}

function renderLabDocument(methods, byId, importance, referenceView, lessons) {
  const { labNotes, setStudyGroupHeading } = window.studySearch;
  const title = referenceView ? "講義の研究例・補足" : "実験手法";
  const label = referenceView ? "実験手法を見る" : "講義の研究例・補足を見る";
  document.title = title + "｜生化学";
  document.getElementById("lab-toc-title").textContent = title + "の目次";
  const scopeLink = node("a", label);
  scopeLink.href = referenceView ? "lab.html" : "lab.html?view=reference";
  const page = document.createDocumentFragment();
  const heading = node("header", "", "study-controls-heading");
  const filter = node("details", "", "study-priority-filter");
  filter.dataset.priorityFilter = "";
  const guide = node("details", "", "study-guide-toggle");
  guide.dataset.priorityGuideCopy = "";
  guide.append(node("div", "学習優先度の基準を読み込み中", "study-popover"));
  heading.append(node("h2", title), filter, guide);
  page.append(heading);
  if (!referenceView) {
    page.append(node("p", "生化学・栄養学の講義で原理や使用法を扱った実験・解析手法を掲載する。"));
  }
  const scope = node("p", "", "lab-scope-link");
  scope.append(scopeLink);
  page.append(scope);
  for (const [chapter, topics] of groupLabMethods(methods)) {
    if (!topics.size) continue;
    const section = node("section", "", "lab-document-chapter");
    const chapterHeading = node("h3", chapter);
    section.append(chapterHeading);
    for (const [topic, entries] of topics) {
      const group = node("section", "", "lab-document-topic");
      const topicHeading = node("h4", topic);
      group.append(topicHeading);
      for (const method of entries) {
        const article = renderLabMethod(method, byId, importance, referenceView, lessons[method.id]);
        for (const [noteId, parentId] of Object.entries(labNotes)) {
          if (parentId !== method.id || !byId.has(noteId)) continue;
          const note = byId.get(noteId);
          const panel = node("details", "", "lab-method-note");
          const summary = node("summary", "補足 · " + note.title);
          window.studySearch.setStudyStars(summary, importance[noteId]?.studyStars);
          panel.append(summary, renderLabMethod(note, byId, importance, referenceView));
          article.append(panel);
        }
        group.append(article);
      }
      setStudyGroupHeading(topicHeading, group.querySelectorAll(".lab-method"));
      section.append(group);
    }
    setStudyGroupHeading(chapterHeading, section.querySelectorAll(".lab-method"));
    page.append(section);
  }
  content.replaceChildren(page);
}

const methodResources = {
    "genome-editing": [
      ["細菌の防御とCas9の認識を調べた研究", "https://www.nature.com/articles/nature13011"],
    ],
    "microscopy-resolution": [
      ["蛍光像の横方向の分解能とレイリーの基準（Nikon）", "https://www.microscope.healthcare.nikon.com/microtools/resolution-calculator/"],
    ],
    "microscopy-comparison": [
      ["同じ細胞の蛍光像と電子顕微鏡像を対応づけた原著", "https://doi.org/10.1038/ncb1630"],
      ["格子付き培養皿で同じ細胞を探す手法の原著", "https://pubmed.ncbi.nlm.nih.gov/20961484/"],
      ["透過電子顕微鏡でミトコンドリアのクリステを観察した原著", "https://pubmed.ncbi.nlm.nih.gov/32567732/"],
      ["顕微鏡で見える大きさ（Albertsほか）", "https://www.ncbi.nlm.nih.gov/books/NBK26880/"],
      ["細胞内の構造の大きさをまとめた論文（表2）", "https://journals.iucr.org/s/issues/2018/05/00/yn5026/index.html"],
      ["ミトコンドリアの膜の寸法をまとめた総説", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11008732/"],
    ],
    "intracellular-imaging-method-selection": [["生細胞の撮影で露光によるぶれを比較した原著", "https://doi.org/10.1242/jcs.242834"]],
    "epifluorescence": [["GFP用フィルターの中心波長・帯域幅・境界波長（Semrock、GFP-3035D）", "https://www.idex-hs.com/docs/default-source/catalogs/semrock-high-performance-optical-filter-catalog.pdf#page=13"],
      ["細胞の自家蛍光を観察した原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10549745/"]],
    "gfp-fusion-imaging": [["酵母でGFPを付ける末端と局在を比較した原著", "https://weizmann.esploro.exlibrisgroup.com/esploro/outputs/journalArticle/Assessment-of-GFP-Tag-Position-on/993267915803596"]],
    "hepatic-erk-beta-cell-comparison": [["肝ERK、迷走神経とβ細胞のFoxM1（原著、図1）", "https://doi.org/10.1038/s41467-017-01869-7"]],
    "visceral-fat-leptin-feeding": [["内臓脂肪からの神経入力とレプチン感受性（原著）", "https://doi.org/10.1016/j.cmet.2006.02.001"]],
    "hepatic-pparg-resting-oxygen": [["安静時酸素消費と肝迷走神経（原著、図1G・表1）", "https://pubmed.ncbi.nlm.nih.gov/16778057/"]],
    "hepatic-gck-bat-thermogenesis": [["肝グルコキナーゼと褐色脂肪の適応熱産生（原著）", "https://pubmed.ncbi.nlm.nih.gov/23217261/"]],
    "hepatic-mtor-adipose-lpl": [["肝mTORC1–S6Kと脂肪組織LPL（原著）", "https://doi.org/10.1038/ncomms8940"]],
    "hepatic-soluble-lepr-food-restriction": [["肝の可溶性レプチン受容体と食餌制限（原著）", "https://pubmed.ncbi.nlm.nih.gov/37116488/"]],
    "islet-pyruvate-paradox": [["単離ラット膵島のMCT1とピルビン酸応答（原著、図5）", "https://www.jci.org/articles/view/7515"]],
    "gck-graded-glucose-insulin-response": [["GCK変異群の分泌応答（原著）", "https://www.jci.org/articles/view/117064"]],
    "emt6-combination-growth": [["EMT6腫瘍の体積曲線と完全奏効（原著、図4a・拡張データ図5）", "https://doi.org/10.1038/nature25501"]],
    "emt6-t-cell-localization": [["腫瘍切片上のCD3陽性細胞の分布（原著、図4f–h）", "https://doi.org/10.1038/nature25501"]],
    "prs-observed-bmi": [["BMIのPRS・実測値と時系列の比較（原著、図4）", "https://doi.org/10.1038/s41467-020-15194-z"]],
    "hla-tcr-repertoire-association": [["細胞型別のHLAとTCRの関連（原著、図3）", "https://doi.org/10.1038/s41588-025-02266-3"]],
    "genotype-imputation-cnn-rnn": [["DEEP*HLA（原著）", "https://doi.org/10.1038/s41467-021-21975-x"], ["RNN-IMP（原著）", "https://doi.org/10.1371/journal.pcbi.1008207"]],
    "pgs-assortative-mating": [["バイオバンク・ジャパンの奇数・偶数染色体スコアによる検討（原著）", "https://doi.org/10.1038/s41562-022-01438-z"]],
    "corneal-basal-lamina-sem-reading": [["ニワトリ胚角膜の基底膜を走査電子顕微鏡で調べた原著", "https://pubmed.ncbi.nlm.nih.gov/6489613/"]],
    "pulmonary-surfactant-lamellar-lipids": [["肺胞II型細胞の層板小体と肺胞腔を示した原著（図7 L–O）", "https://www.jci.org/articles/view/38061"]],
    "mouse-plaat3-lens-transparency": [["水晶体での小器官分解と透明度を調べた原著（図1・4）", "https://doi.org/10.1038/s41586-021-03439-w"]],
    "aggrecan-aggregate-electron-microscopy": [["講義図の出典（Roseman）", "https://doi.org/10.1074/jbc.R100053200"], ["軟骨のプロテオグリカン凝集体を電子顕微鏡で観察した原著", "https://pubmed.ncbi.nlm.nih.gov/163258/"]],
    "fibronectin-dimer-rgd-structure": [["フィブロネクチンの電顕像の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2112785/"], ["RGDを含むフィブロネクチン断片 PDB 1FNF", "https://www.rcsb.org/structure/1FNF"]],
    "gap-junction-plaque-connexin-structure": [["ギャップ結合の膜内粒子を観察した原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2111026/"], ["コネキシン26チャネルの結晶構造の原著", "https://www.nature.com/articles/nature07869"], ["コネキシン26チャネル PDB 2ZW3", "https://www.rcsb.org/structure/2ZW3"]],
    "crown-alk-progression-free-survival": [["CROWN試験の7年追跡の原著", "https://doi.org/10.1016/j.annonc.2026.05.692"]],
    "eml4-alk-prospective-pcr": [["多重RT-PCRを用いたALCAS研究の原著", "https://aacrjournals.org/clincancerres/article/18/20/5682/77684/A-Prospective-PCR-Based-Screening-for-the-EML4-ALK"]],
    "af001jp-alectinib-response": [["AF-001JPの初回報告", "https://pubmed.ncbi.nlm.nih.gov/23639470/"], ["初回奏効の内訳を確認できる追跡報告", "https://doi.org/10.1200/JCO.2016.70.5749"]],
    "ros1-crizotinib-response": [["ROS1の拡大コホートの原著（図1）", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4264527/#F1"]],
    "ret-luret-fusion-waterfall": [["RET融合肺がんのLURET試験の原著", "https://pubmed.ncbi.nlm.nih.gov/27825616/"]],
    "genome-bdna-coordinate-reading": [["B型DNAの立体構造（PDB 1BNA）", "https://www.rcsb.org/structure/1BNA"], ["溶液中のDNAらせん周期を測った原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC382905/"]],
    "popgen-hapmap-phase-comparison": [["HapMap第I期の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1880871/"], ["HapMap第II期の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2689609/"]],
    "popgen-genotype-dosage-table": [["ゲノム変異の保存形式（VCF）の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3137218/"]],
    "popgen-allele-frequency-spectrum": [["デンマークの200人のエクソーム解析の原著", "https://www.nature.com/articles/ng.680"]],
    "popgen-neutral-resampling": [["分子進化の中立性を提案した論文", "https://www.nature.com/articles/217624a0"]],
    "genome-whole-duplication-synteny": [["キンギョのゲノムと重複遺伝子の原著", "https://pubmed.ncbi.nlm.nih.gov/31249862/"]],
    "genome-karyotype-band-review": [["染色体の数・構造の変化（NHGRI）", "https://www.genome.gov/about-genomics/fact-sheets/Chromosome-Abnormalities-Fact-Sheet"]],
    "genome-ra-family-linkage": [["PLB1を候補とした家系解析の原著", "https://doi.org/10.1371/journal.pone.0087645"]],
    "genome-inheritance-pedigree-reading": [["遺伝形式（米国国立医学図書館）", "https://medlineplus.gov/genetics/understanding/inheritance/inheritancepatterns/"]],
    "genome-mtdna-haplogroup-and-ld": [["日本人集団のmtDNAの原著（図1・3）", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7058612/"]],
    "ccat-cgp-clinical-readouts": [["CGPの実臨床データを解析した原著", "https://doi.org/10.1038/s41591-025-04086-8"]],
    "ntrk-case-response-table": [["別集団のNTRK融合陽性腫瘍の試験報告", "https://pubmed.ncbi.nlm.nih.gov/29466156/"]],
    "believe-platform-trial-design": [["BELIEVEの原著（図1）", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10808137/"], ["試験の登録情報", "https://jrct.mhlw.go.jp/latest-detail/jRCTs031190104"]],
    "allbreak-decentralized-basket-trial": [["ALLBREAKの試験設計", "https://pubmed.ncbi.nlm.nih.gov/41985019/"], ["試験の登録情報", "https://jrct.mhlw.go.jp/en-latest-detail/jRCT2041210148"]],
    "hemodialysis-solute-and-fluid": [["血液透析のしくみ（米国国立糖尿病・消化器・腎疾病研究所）", "https://www.niddk.nih.gov/health-information/kidney-disease/kidney-failure/hemodialysis"]],
    "ackd-single-cell-trajectories": [["単一細胞発現を調べた原著", "https://doi.org/10.1158/2159-8290.CD-25-0472"]],
    "ackd-spatial-rna-met": [["空間発現とリン酸化METを調べた原著", "https://doi.org/10.1158/2159-8290.CD-25-0472"]],
    "ackd-cyst-exome": [["嚢胞と腫瘍の変異を調べた原著", "https://doi.org/10.1158/2159-8290.CD-25-0472"]],
    "top-fusion-pathology-review": [["軟部血管線維腫の組織所見と融合を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/26845637/"]],
    "ccat-register-clinical-information": [["C-CAT情報基盤の原著（図1）", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9762342/"], ["国立がん研究センターの登録データの説明", "https://for-patients.c-cat.ncc.go.jp/knowledge/c_cat/data.html"]],
    "ccat-evidence-and-trial-matching": [["C-CAT調査結果の位置づけ（国立がん研究センター）", "https://pod.ncc.go.jp/jp/c_cat/news/20210422100659.html"]],
    "ccat-portal-cohort-and-calico": [["診療検索と利活用システム（国立がん研究センター）", "https://www.ncc.go.jp/jp/c_cat/use/portal/index.html"], ["C-CAT CALICOの公式説明", "https://www.ncc.go.jp/jp/c_cat/use/calico/index.html"]],
    "idh-variant-frequency-table": [["講義表の出典（Losman・Kaelin、表1）", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3650222/"], ["グリオーマのIDH変異の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2820383/"], ["急性骨髄性白血病のIDH変異の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2881719/"]],
    "apoferritin-atomic-cryoem": [["大学の初期試験例（東京大学広報、図2）", "https://www.u-tokyo.ac.jp/content/400148351.pdf#page=26"], ["単粒子クライオ電顕の原子分解能の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7611073/"], ["アポフェリチン PDB 7A4M", "https://www.rcsb.org/structure/7A4M"], ["アポフェリチンの密度マップ EMD-11638", "https://www.ebi.ac.uk/emdb/EMD-11638"]],
    "calcitonin-receptor-phase-plate": [["位相板を用いた受容体解析の原著", "https://pubmed.ncbi.nlm.nih.gov/28437792/"], ["カルシトニン受容体複合体 PDB 5UZ7", "https://www.rcsb.org/structure/5UZ7"], ["カルシトニン受容体複合体の密度マップ EMD-8623", "https://www.ebi.ac.uk/emdb/EMD-8623"]],
    "glp1r-peptide-3d-variability": [["GLP-1受容体の構造と変動の原著", "https://pubmed.ncbi.nlm.nih.gov/34260945/"], ["セマグルチド結合型 PDB 7KI0", "https://www.rcsb.org/structure/7KI0"], ["タスポグルチド結合型 PDB 7KI1", "https://www.rcsb.org/structure/7KI1"]],
    "cgrp-receptor-apo-peptide-structures": [["CGRP受容体の構造比較の原著", "https://pubmed.ncbi.nlm.nih.gov/33602864/"], ["未結合型 PDB 7KNT", "https://www.rcsb.org/structure/7KNT"], ["結合型 PDB 7KNU", "https://www.rcsb.org/structure/7KNU"], ["未結合型マップ EMD-22962", "https://www.ebi.ac.uk/emdb/EMD-22962"], ["結合型マップ EMD-22963", "https://www.ebi.ac.uk/emdb/EMD-22963"]],
    "cck1r-cryoem-map-resolution": [["CCK1受容体の構造解析の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8208569/"], ["CCK1受容体・Gs複合体 PDB 7MBX", "https://www.rcsb.org/structure/7MBX"], ["密度マップ EMD-23749", "https://www.ebi.ac.uk/emdb/EMD-23749"]],
    "llps-phase-diagram-reading": [["DDX4の相境界を測った原著 · Nottら 図4A", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4352761/"]],
    "ciliary-ruler-structure-comparison": [["繊毛の分子定規を調べたトモグラフィーの原著", "https://pubmed.ncbi.nlm.nih.gov/25395538/"], ["二連微小管を単粒子解析した原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6936269/"], ["内部48 nmの再構成密度 · EMD-20631", "https://www.ebi.ac.uk/emdb/EMD-20631"]],
    "pkd-variant-structure-mapping": [["PKD1・PKD2複合体 · PDB 6A70", "https://www.rcsb.org/structure/6A70"], ["PKD2 p.Asp511Valの登録 · ClinVar", "https://www.ncbi.nlm.nih.gov/clinvar/variation/13524/"], ["PKD1・PKD2複合体を報告した原著", "https://pubmed.ncbi.nlm.nih.gov/30093605/"]],
    "ddx4-nuclear-body-staining": [["DDX4凝縮体と核内マーカーの比較 · Nottら 図1C", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4352761/"], ["マーカーと抗体の詳細 · 原著補足", "https://baldwinlab.chem.ox.ac.uk/publications/2015TimBlobsSupp.pdf#page=15"]],
    "cancer-cohort-variant-comparison": [["がんドライバー変異のコホート比較（Horieら、2024）", "https://pubmed.ncbi.nlm.nih.gov/38276885/"]],
    "laminin-cross-electron-microscopy": [["電子顕微鏡によるラミニンの分子形態の解析（Engelら、1981）", "https://doi.org/10.1016/0022-2836(81)90326-0"]],
    "structural-method-selection": [
      ["大きな分子のNMRを可能にするTROSYの原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC24947/"],
      ["単粒子クライオ電顕で原子分解能に達した測定例", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7611073/"],
    ],
    "nucleosome-pol2-coordinate-reading": [
      ["RNAポリメラーゼIIとヌクレオソームの構造 · PDB 6A5L", "https://www.rcsb.org/structure/6A5L"],
      ["6A5Lの3Dビューア", "https://www.rcsb.org/3d-view/6A5L"],
    ],
    "ribosome-elongation-termination-coordinates": [
      ["70SとmRNA・tRNAの座標 · PDB 4W2F", "https://www.rcsb.org/structure/4W2F"],
      ["哺乳類リボソームとeRF1の座標 · PDB 5LZU", "https://www.rcsb.org/structure/5LZU"],
      ["4W2Fの3Dビューア", "https://www.rcsb.org/3d-view/4W2F"],
      ["5LZUの3Dビューア", "https://www.rcsb.org/3d-view/5LZU"],
    ],
    "alk-inhibitor-pose-comparison": [
      ["結合部位の比較と親和性測定の原著", "https://www.nejm.org/doi/full/10.1056/NEJMoa1508887"],
      ["C1156Y・クリゾチニブ · 5AAC", "https://www.rcsb.org/structure/5AAC"],
      ["C1156Y・ロルラチニブ · 5A9U", "https://www.rcsb.org/structure/5A9U"],
      ["二重変異・クリゾチニブ · 5AAB", "https://www.rcsb.org/structure/5AAB"],
      ["二重変異・ロルラチニブ · 5AA8", "https://www.rcsb.org/structure/5AA8"],
      ["L1198F・クリゾチニブ · 5AAA", "https://www.rcsb.org/structure/5AAA"],
      ["L1198F・ロルラチニブ · 5AA9", "https://www.rcsb.org/structure/5AA9"],
    ],
    "lplat-family-tree-reading": [
      ["哺乳類のLPLATの命名提案", "https://doi.org/10.1016/j.jbc.2021.101470"],
    ],
    "sms2-atherosclerosis-lesion": [
      ["Fanらの大動脈弓と基部の比較（図3）", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3426833/#F3"],
    ],
    "pfkl-regulation-assay": [
      ["原著の図4・表1と活性測定法", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11345425/#Fig4"],
    ],
    "enzyme-ec-pathway-mapping": [
      ["クエン酸シンターゼ · KEGG ENZYME 2.3.3.1", "https://www.kegg.jp/entry/2.3.3.1"],
      ["TCA回路の参照経路 · KEGG map00020", "https://www.kegg.jp/pathway/map00020"],
      ["酵素の測定値と条件の項目 · BRENDA", "https://www.brenda-enzymes.org/datafields.php"],
    ],
    "dynein-microtubule-cryo-em": [
      ["微小管とダイニンの結合構造を比較した原著", "https://doi.org/10.1038/s41467-020-14842-8"],
      ["DTTなしの密度と座標 · EMD-9996", "https://www.ebi.ac.uk/emdb/EMD-9996"],
      ["DTTありの密度と座標 · EMD-9997", "https://www.ebi.ac.uk/emdb/EMD-9997"],
    ],
    "microbiome-host-metabolome-association": [
      ["腸内細菌叢・ゲノム・代謝物の統合解析の原著", "https://doi.org/10.1016/j.celrep.2023.113324"],
    ],
    "cox-mast-cell-prostaglandin-timecourse": [
      ["COX-1・COX-2欠損細胞を比較した原著", "https://doi.org/10.1006/bbrc.1999.1658"],
      ["IgE刺激後のPGD₂産生の遅延相を解析した原著", "https://pubmed.ncbi.nlm.nih.gov/7594606/"],
    ],
    "cox2-apc-polyp-count": [
      ["Apc変異マウスでCOX-2の効果を調べた原著", "https://pubmed.ncbi.nlm.nih.gov/8945508/"],
    ],
    "celecoxib-fap-endoscopic-polyp-trial": [
      ["家族性大腸腺腫症の内視鏡試験", "https://www.nejm.org/doi/full/10.1056/NEJM200006293422603"],
    ],
    "rofecoxib-endoscopic-gastroduodenal-ulcer": [
      ["胃・十二指腸の内視鏡試験", "https://pubmed.ncbi.nlm.nih.gov/10500058/"],
    ],
    "rofecoxib-approve-cardiovascular-events": [
      ["APPROVe試験の心血管イベント解析", "https://www.nejm.org/doi/full/10.1056/NEJMoa050493"],
    ],
    "mpges1-knockout-phenotype-readouts": [
      ["mPGES-1欠損の疼痛と関節炎モデル", "https://pubmed.ncbi.nlm.nih.gov/12835414/"],
      ["mPGES-1欠損の腫瘍モデル", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2825730/"],
      ["mPGES-1欠損の大腸炎モデル", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8725565/"],
    ],
    "ep3-intracerebral-pge2-fever": [
      ["EP3欠損と発熱を比較した原著", "https://www.nature.com/articles/26233"],
    ],
    "ep1-trpv1-current-sensitization": [
      ["EP1とTRPV1の電流応答を測った原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1074353/"],
    ],
    "ep1-trpv1-heat-withdrawal": [
      ["TRPV1欠損マウスの潜時を比較した原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1074353/"],
    ],
    "ip-receptor-paw-edema-writhing": [
      ["IP欠損マウスの行動と炎症を比較した原著", "https://pubmed.ncbi.nlm.nih.gov/9262402/"],
    ],
    "pgd2-dp1-dp2-dye-extravasation": [
      ["DP1・DP2を比較した原著の図5と補足図6", "https://www.nature.com/articles/ni.2586"],
    ],
    "cox2-mpges1-lps-dexamethasone": [
      ["COX-2とmPGESの誘導を調べた原著", "https://pubmed.ncbi.nlm.nih.gov/10869354/"],
    ],
    "polya-rna-seq": [
      ["オリゴdTによるポリA付きRNAの濃縮 · Illumina", "https://knowledge.illumina.com/library-preparation/rna-library-prep/library-preparation-rna-library-prep-faq-list/000003151"],
    ],
    "small-rna-library-selection": [
      ["短鎖RNA用のライブラリー作製 · Illumina", "https://www.illumina.com/products/by-type/sequencing-kits/library-prep-kits/truseq-small-rna.html"],
    ],
    "transcription-start-cage": [
      ["CAGEによる哺乳類のプロモーター地図 · FANTOM5", "https://doi.org/10.1038/nature13182"],
      ["細胞ごとのB4GALT1の転写開始点の違い · 原著図1", "https://www.nature.com/articles/nature13182/figures/1"],
    ],
    "ace2-transcript-genome-browser": [
      ["ヒト参照ゲノムhs1の選択と検索 · UCSC Genome Browser", "https://genome.ucsc.edu/goldenPath/help/hgTracksHelp.html"],
      ["転写産物の注釈トラックの説明 · UCSC", "https://genome.ucsc.edu/FAQ/FAQgenes.html"],
    ],
    "bisulfite-dna-methylation": [
      ["バイサルファイト法の原著", "https://doi.org/10.1073/pnas.89.5.1827"],
    ],
    "methylation-sensitive-restriction": [
      ["HpaIIとMspIのメチル化感受性 · NEB", "https://www.neb.com/en/products/epigenetics/methylation-analysis/methylation-restriction-enzymes-epigenetics"],
    ],
    "gtex-tissue-interaction-eqtl": [
      ["GTExの組織別eQTLの原著", "https://pubmed.ncbi.nlm.nih.gov/32913098/"],
      ["GTExの細胞型との交互作用を調べた原著", "https://doi.org/10.1126/science.aaz8528"],
    ],
    "bbaj-brain-biobank-integration": [
      ["BBJとBBARの共同研究 · バイオバンク・ジャパン", "https://biobankjp.org/en/researchers/2025"],
    ],
    "single-cell-rna-seq": [
      ["分子情報と細胞型を対応づけるHuman Cell Atlasの原著", "https://elifesciences.org/articles/27041"],
    ],
    "blt1-subtraction-cloning": [
      ["LTB₄受容体の同定 · 原著図1", "https://www.nature.com/articles/42506"],
    ],
    "single-cell-x-inactivation-escape": [
      ["scLinaXで不活性X染色体由来の発現を比較した原著", "https://doi.org/10.1016/j.xgen.2024.100625"],
    ],
    "food-record-meal-timing": [
      ["8日間の食事記録を用いた原著", "https://doi.org/10.1017/S1368980021000975"],
    ],
    "food-record-dish-clusters": [
      ["料理群による朝食・昼食・夕食の分類の原著", "https://doi.org/10.3390/nu13010067"],
    ],
    "agarose-gel-dna-extraction": [
      ["ゲル抽出とシリカ膜を用いた回収 · Bio-Rad", "https://www.bio-rad.com/sites/default/files/webroot/web/pdf/lsr/literature/M1652976B.pdf#page=12"],
    ],
    "western-blot": [
      ["講義に掲載されたβ-アクチンの検出例 · ナカライテスク", "https://www.nacalai.co.jp/products/19/"],
    ],
    "immunohistochemistry": [
      ["皮膚のフィラグリン・TSLP・CD3の染色比較の原著", "https://doi.org/10.2340/00015555-2272"],
      ["大動脈で単球・マクロファージを追うGFPレポーターの原著", "https://doi.org/10.1161/ATVBAHA.116.308367"],
    ],
    "rna-extraction-agpc": [
      ["相分離とRNAの回収 · ニッポンジーン", "https://www.nippongene.com/siyaku/product/extraction/isogen/isogen.html"],
    ],
    "rna-extraction-membrane": [
      ["講義で紹介されたRNA精製カラム · Cytiva", "https://www.cytivalifesciences.co.jp/catalog/1159.html"],
      ["シリカ膜のRNA精製原理 · QIAGEN", "https://www.qiagen.com/us/products/discovery-and-translational-research/dna-rna-purification/rna-purification/total-rna/rneasy-kits"],
    ],
    "rt-qpcr": [
      ["リアルタイムPCRの原理 · タカラバイオ", "https://catalog.takara-bio.co.jp/product/basic_info.php?unitid=U100009037"],
    ],
    "qpcr-intercalator": [
      ["融解曲線とプライマーダイマーの例 · Thermo Fisher Scientific", "https://documents.thermofisher.com/TFS-Assets/LSG/manuals/MAN1000089-ThermoSYBRGreenqPCRMasterMix-UG-RUO.pdf#page=23"],
    ],
    "qpcr-hydrolysis-probe": [
      ["リアルタイムPCRの検出法 · タカラバイオ", "https://catalog.takara-bio.co.jp/product/basic_info.php?unitid=U100009037"],
    ],
    "elisa": [
      ["ELISAの原理と方法 · MBL", "https://ruo.mbl.co.jp/bio/support/method/elisa.html"],
    ],
    "elisa-sandwich": [
      ["標準品を使う比色サンドイッチELISA · Thermo Fisher Scientific", "https://www.thermofisher.com/us/en/home/references/protocols/cell-and-tissue-analysis/elisa-protocol/general-elisa-protocol/basic-sandwich-elisa-protocol.html"],
    ],
    "elisa-competitive": [
      ["固定した抗体を試料抗原と標識抗原が取り合う方式 · Thermo Fisher Scientific", "https://documents.thermofisher.com/TFS-Assets/LSG/Application-Notes/TR0065-ELISA-guide.pdf#page=12"],
    ],
    "mast-cell-lat-ip": [
      ["LAT欠損マスト細胞のリン酸化・脱顆粒を比較した原著", "https://doi.org/10.1016/S1074-7613(00)80204-6"],
    ],
    "flow-cytometry": [
      ["CD45・CD3・CD4・CD8を使ったゲーティングの例 · BD", "https://www.bdbiosciences.com/content/dam/bdb/products/instruments/flow-cytometers/research-cell-analyzers/accuri-c6/BD_Accuri_CSampler_Software_User_Guide.pdf#page=135"],
    ],
    "imaging-ms": [
      ["組織切片の質量分析イメージングの原著", "https://doi.org/10.1021/ac970888i"],
      ["講義で示された質量顕微鏡と測定ピッチの比較", "https://www.jst.go.jp/pdf/pc201305_shimadzu.pdf#page=5"],
    ],
    "newborn-screening-msms": [
      ["高フェニルアラニン血症の鑑別 · 小児慢性特定疾病情報センター", "https://www.shouman.jp/disease/instructions/08_01_001/"],
      ["新生児スクリーニング対象疾患の診療指針 · 日本先天代謝異常学会", "https://www.jsimd.net/gicg.html"],
    ],
    "urea-cycle-amino-acid-orotic-acid": [
      ["尿素サイクル異常症の検査 · 日本先天代謝異常学会", "https://jsimd.net/iof/iof_06.html"],
    ],
    "newborn-scid-trec-screening": [
      ["講義で紹介された名古屋大学病院の事例", "https://www.med.nagoya-u.ac.jp/hospital/news/press-release/2021/10/21112352.html"],
    ],
    "blt1-biil260-crystallography": [
      ["BLT1–BIIL260複合体の座標 · PDB 5X33", "https://www.rcsb.org/structure/5X33"],
      ["X線結晶構造解析とドッキングの原著", "https://doi.org/10.1038/nchembio.2547"],
    ],
    "gpr30-cryo-em-bicarbonate": [
      ["GPR30–Gq複合体の公開構造 · PDB 9X74", "https://www.rcsb.org/structure/9X74"],
      ["候補部位を検討した論文の正式版", "https://doi.org/10.7554/eLife.99874.4"],
    ],
    "beta2-gs-crystal-structure": [
      ["受容体–Gsの座標 · RCSB PDB 3SN6", "https://www.rcsb.org/structure/3SN6"],
      ["構造解析の原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3184188/"],
    ],
    "alphafold-prediction-reading": [
      ["ヒトミオグロビンの予測モデル（P02144）", "https://alphafold.ebi.ac.uk/entry/P02144"],
      ["AlphaFold DBの信頼度の説明", "https://alphafold.ebi.ac.uk/faq"],
    ],
    "protein-contact-map-reading": [
      ["座標の出典 · RCSB PDB 3RGK", "https://www.rcsb.org/structure/3RGK"],
      ["残基の共変化と構造を照合した原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3241805/"],
    ],
};

function labProcedure(steps, preview = false) {
  const list = node("ol", "", "lab-steps");
  for (const step of steps) {
    const entry = node("li", "", "lab-step");
    entry.append(node("h6", step.title));
    if (step.equipment) {
      const setup = node("dl", "", "lab-setup");
      setup.append(node("dt", "器具"), node("dd", step.equipment));
      entry.append(setup);
    }
    entry.append(node("p", step.action, "lab-action"), labFigure(step, preview));
    const explanation = node("dl", "", "lab-step-explanation");
    if (step.purpose) explanation.append(node("dt", "目的"), node("dd", step.purpose, "lab-purpose"));
    if (step.state) explanation.append(node("dt", "操作後に見ること"), node("dd", step.state, "lab-observation"));
    entry.append(explanation);
    list.append(entry);
  }
  return list;
}

function labComparisonTable(caption, headings, entries) {
  const table = node("table", "", "organ-fuel-table");
  table.append(node("caption", caption));
  const header = node("tr");
  for (const label of headings) {
    const cell = node("th", label);
    cell.scope = "col";
    header.append(cell);
  }
  const head = node("thead");
  head.append(header);
  table.append(head);
  const rows = node("tbody");
  for (const [name, ...values] of entries) {
    const row = node("tr");
    const cell = node("th", name);
    cell.scope = "row";
    row.append(cell, ...values.map(value => node("td", value)));
    rows.append(row);
  }
  table.append(rows);
  return table;
}

function microscopyComparison() {
  const section = node("section");
  const table = labComparisonTable("顕微鏡の使い分け", ["手法", "利点と限界"], [
    ["通常の光学", "生きた細胞の変化を追いやすい。通常の光学顕微鏡では、像が重なるほど近い構造を別々に見分けにくい。"],
    ["超解像（光学）", "通常の光学顕微鏡より近い構造を識別できる。生細胞への適用は手法や撮影条件による。"],
    ["電子", "通常の光学顕微鏡より細かい構造を区別できる。透過電子顕微鏡（TEM）では薄い試料を通った電子で像を作る。一般的な試料の固定や凍結では、生きた状態での時間変化を追えない。"],
  ]);
  table.classList.add("lab-method-comparison", "lab-microscopy-comparison");
  const scaleGuide = node("p", "見たい細部の幅や間隔を、装置の分解能と比べる。通常の光学顕微鏡で別々に見分けられる間隔は、条件が良いときで約0.2 µm（200 nm）が目安になる。透過電子顕微鏡では、生体試料でも数nm程度の間隔を見分けられる場合がある。実際に読み取れる細部は、試料の調製や像のコントラストにも左右される。", "lab-method-summary");
  const sizes = labComparisonTable("観察対象の大きさの目安", ["観察対象", "大きさの例"], [
    ["動物細胞の直径", "約10〜20 µm"],
    ["微小管の直径", "約25 nm"],
    ["リボソームの直径", "約20〜25 nm"],
    ["ミトコンドリアの膜の厚さ", "約6〜8 nm"],
  ]);
  sizes.classList.add("lab-method-comparison");
  const distinction = node("p", "構造がある場所を検出することと、その幅を測ることでは必要な分解能が異なる。例えば、蛍光標識した微小管の位置は通常の光学顕微鏡でも追える。幅25 nmを測るには、さらに細かい間隔を区別できる条件が必要である。", "lab-method-summary");
  section.append(table, scaleGuide, sizes, distinction);
  return section;
}


function microscopyResolutionEstimate() {
  const section = node("section");
  section.append(
    node("h6", "波長と開口数から二点を見分ける目安を求める"),
    node("p", "同じ明るさの二つの点を通常の蛍光顕微鏡で観察するとき、レイリーの基準では、見分けられる最小間隔の目安は、検出する蛍光の波長を0.61倍し、対物レンズの開口数（NA）で割って求める。開口数は対物レンズが光を取り込む能力を表す。波長が短いほど、また開口数が大きいほど、この間隔は小さくなる。", "lab-method-summary"),
  );
  const estimate = labComparisonTable("同じ波長520 nmで対物レンズの開口数を変えた例", ["開口数（NA）", "見分けられる最小間隔の目安"], [
    ["0.60", "約529 nm（0.53 µm）"],
    ["1.20", "約264 nm（0.26 µm）"],
  ]);
  estimate.classList.add("lab-method-comparison");
  section.append(estimate, node("p", "下の模式図では、二点の間隔を0.50 µmにそろえている。この間隔はNAが0.60のときの目安より小さく、NAが1.20のときの目安より大きい。どちらの条件なら二点が分かれて見えるかは、このように試料上の間隔と計算値を同じ単位で比べる。計算は理想的な条件での目安であり、実際の像ではピント、明るさの差、ノイズも影響する。", "lab-method-summary"));
  return section;
}

function pcrProductLength() {
  const table = labComparisonTable("両端がそろった増幅産物ができるまで", ["サイクル", "図から追える鎖の長さ"], [
    ["1回目", "元の鋳型上で、プライマーの位置が新生鎖の5′側を決める。鋳型が続いているため、伸長は目的区間の外まで進みうる。"],
    ["2回目", "1回目の新生鎖が鋳型になる。伸長がその鋳型の端に届くと、二つのプライマーの位置で両端が決まった一本鎖ができる。"],
    ["3回目", "2回目にできた目的の長さの一本鎖も鋳型になり、両鎖が同じ目的の長さにそろった二本鎖ができる。"],
  ]);
  table.classList.add("lab-method-comparison");
  const explanation = node("p", "二つのプライマーは別々の鋳型鎖に結合し、伸びる側の3′末端が目的区間を向く。DNAポリメラーゼはプライマーの3′末端にヌクレオチドを加え、5′側から3′側へ新生鎖を伸ばす。表は目的区間の外まで続く元の二本鎖から始めた模式例である。", "lab-method-summary");
  const section = node("section");
  section.append(explanation, table);
  return section;
}

function genomeEditReadouts() {
  const table = labComparisonTable("同じ細胞群で配列と蛍光を比べる", ["観察するもの", "読み取る内容"], [
    ["GFP領域のDNA配列", "もとの配列とそろえて、変化が残った場所と、塩基が増えたか減ったかを読む。"],
    ["細胞の緑色の蛍光", "比較用の細胞群と同じ撮影条件で、蛍光を出す細胞や明るさがどう変わったかを読む。"],
  ]);
  table.classList.add("lab-method-comparison");
  const summary = node("p", "DNA配列は遺伝子に残った変化を示し、蛍光は細胞に現れた変化を示す。蛍光が弱くなる原因には撮影条件や細胞の状態も関わるため、同じ条件で比較し、GFP領域の配列とも照合する。", "lab-method-summary");
  const section = node("section");
  section.append(table, summary);
  return section;
}

const labMethodComparisons = new Map([
  ["elisa", [
    "ウェルに固定するものと、信号の出方",
    ["方式", "ウェルに固定", "検出と読み方"],
    [
      ["直接法", "抗原", "酵素標識した一次抗体で検出する。"],
      ["間接法", "抗原", "一次抗体に結合する、酵素標識した二次抗体で検出する。"],
      ["サンドイッチ法", "捕捉抗体", "抗原を捕捉抗体と検出抗体で挟む。講義例では抗原が多いほど発色が強い。"],
      ["競合法", "講義例では抗体", "試料抗原と標識抗原が競合する。試料抗原が多いほど発色が弱い。"],
    ],
  ]],
  ["structural-method-selection", [
    "試料と知りたいことから構造解析法を選ぶ",
    ["手法", "試料・測定信号", "選ぶ目安"],
    [
      ["NMR", "溶液中の試料の核磁気共鳴", "溶液中の構造や動きを知りたい。一般に大きな分子ほど測定・解析が難しい。"],
      ["X線結晶解析", "結晶によるX線回折", "良質な結晶を作れ、原子レベルの構造を調べたい。"],
      ["単粒子クライオ電顕", "薄い氷に閉じ込めた粒子の電子線投影像", "結晶化せずに大きな複合体を調べたい。異なる構造状態を分けられる場合もある。"],
    ],
  ]],
  ["super-resolution-method-comparison", [
    "近接した構造をどこで分けるか",
    ["手法", "取得する信号", "像ができる仕組み"],
    [
      ["STED", "走査した各点の蛍光", "環状の抑制光で、各点で蛍光を出す範囲を狭める。"],
      ["SIM", "照明の縞を変えて撮った複数の画像", "縞と試料が作るパターンから細かい構造の情報を取り出して合成する。"],
      ["PALM・STORM", "少数の分子ずつ発光する連続像", "各分子の位置を推定し、多数の位置を重ねて像を作る。"],
    ],
  ]],
  ["intracellular-imaging-method-selection", [
    "見たい対象に合わせて撮り方を選ぶ",
    ["見たいこと", "候補", "判断の軸"],
    [
      ["生きた細胞内での移動", "蛍光標識とタイムラプス撮影", "一枚の露光時間で像がぶれないか、撮影間隔で変化の途中を捉えられるかを確認する。"],
      ["厚みのある試料の内部", "共焦点顕微鏡・光シート顕微鏡", "深さごとに像を記録し、立体的な分布を読む。"],
      ["近くに並んだ微細構造", "超解像顕微鏡", "区別したい距離と、観察中に対象が動く速さを考える。"],
    ],
  ]],
  ["phase-contrast", [
    "透明な細胞を染めずに見る場合",
    ["手法", "像に現れる違い", "得意な試料"],
    [
      ["明視野", "試料を通る光の強さや色の差", "染色切片など、透過光に十分な差がある試料。"],
      ["位相差", "試料を通った光の位相のずれを明暗に変換", "無染色の生細胞など、透過光量の差が小さい試料。"],
    ],
  ]],
  ["cryo-tomography-microed", [
    "試料を傾けて記録する二つの手法",
    ["手法", "試料・記録", "得られる構造情報"],
    [
      ["クライオ電子線トモグラフィー", "凍結試料の傾斜投影像", "細胞や粒子の元の位置関係を含む三次元像。"],
      ["MicroED", "微小結晶の電子回折像", "結晶中の規則的な配列に基づく分子構造。"],
    ],
  ]],
  ["mass-analyzer-principles", [
    "質量分析部が質量電荷比（m/z）を見分ける仕組み",
    ["方式", "何を使ってイオンを区別するか"],
    [
      ["四重極", "電場の中で軌道が安定し、四重極を通り抜けられるイオンを選ぶ。"],
      ["イオントラップ", "電場で捕捉したイオンを、条件を変えて順に放出する。"],
      ["飛行時間型（TOF）", "一定の距離を飛んで検出器に到達するまでの時間を測る。"],
      ["フーリエ変換型（FT）", "イオンの周期運動が生む信号を周波数に分ける。"],
    ],
  ]],
  ["lipid-elisa-lcms-comparison", [
    "脂質の定量法を目的に合わせて選ぶ",
    ["手法", "標的を見分ける信号", "確認すること"],
    [
      ["競合ELISA", "抗体への競合結合を発色で読む。講義例ではPGE₂が多いほど信号が弱い。", "抗体の交差反応と、標準曲線の範囲。"],
      ["LC–MS/MS", "保持時間と、前駆イオン・断片イオンの組で脂質を識別する。", "脂質ごとの標準品と検量範囲。複数種を一度に調べられる。"],
    ],
  ]],
  ["bulk-single-cell-expression-comparison", [
    "同じ組織でも、結果に何の内訳が残るか",
    ["手法", "測定値の単位", "解釈できること"],
    [
      ["バルクRNA-seq", "組織試料ごとの遺伝子発現量", "組織全体を比べる。発現差には細胞型の割合と細胞ごとの発現の両方が影響する。"],
      ["単一細胞RNA-seq", "細胞ごとの遺伝子発現量", "どの細胞型で発現するかを調べられる。参加者間を比べるときの独立標本は参加者。"],
    ],
  ]],
  ["omics-measurement-comparison", [
    "何を測り、どんなデータを得るか",
    ["分類", "対象", "結果の例"],
    [
      ["ゲノミクス", "DNA", "塩基配列・変異"],
      ["トランスクリプトミクス", "RNA", "遺伝子ごとの発現量・転写産物"],
      ["プロテオミクス", "タンパク質", "検出されたタンパク質の種類・量"],
      ["メタボロミクス", "低分子代謝物", "代謝物を反映するピークの強度・同定結果"],
    ],
  ]],
  ["allele-frequency-case-control", [
    "症例群と対照群でアレルを数える（例）",
    ["群", "Gの個数", "Tの個数", "G対Tのオッズ"],
    [["症例群", "120", "80", "1.5"], ["対照群", "100", "100", "1.0"]],
    "GGはGを2個、GTはGとTを1個ずつ数える。この例のアレルオッズ比は (120 ÷ 80) ÷ (100 ÷ 100) ＝ 1.5。",
  ]],
  ["genotype-trend-test", [
    "Gを持つ本数で並べた症例・対照の人数（例）",
    ["群", "TT（0本）", "GT（1本）", "GG（2本）"],
    [["症例群", "16", "48", "36"], ["対照群", "25", "50", "25"], ["症例の割合", "39%", "49%", "59%"]],
    "0、1、2という順序を使って、症例の割合に傾向があるかを検定する。この割合は集めた症例と対照の内訳であり、一般集団の発症率には対応しない。",
  ]],
  ["dietary-gi-weighted-average", [
    "利用可能炭水化物量で重み付けする（計算例）",
    ["食品", "GI", "利用可能炭水化物", "GI × 炭水化物量"],
    [["パン", "70", "40 g", "2,800"], ["果物", "40", "20 g", "800"], ["合計", "—", "60 g", "3,600"]],
    "食事全体の推定GIは 3,600 ÷ 60 ＝ 60。重み付けには食品全体の重量ではなく、利用可能炭水化物の量を使う。",
  ]],
]);

const labPrincipleFigures = new Map([
  ["genome-bdna-coordinate-reading", {
    asset: "bdna-1bna-backbones",
    compactAsset: "bdna-1bna-backbones-stacked",
    alt: "1BNAを横から、らせん軸の端から見た図。青い鎖の同じ糖を1、2、3で示す。端から見ると、1から3は手前から奥へ進みながら時計回りに並ぶ。",
    caption: "横から見た図の下側に目を置き、らせん軸に沿って奥を見る。端から見た図では、1から3へ奥に進むにつれて時計回りに回るため、右巻きと読める。青と茶の線は糖の位置を結んだ骨格の目印。灰色の線は塩基対の位置を表す。",
  }],
  ["epifluorescence", {
    asset: "epifluorescence-light-path", size: [480, 432],
    alt: "光源からの励起光は励起フィルターを通り、ダイクロイックミラーで反射して試料に届く。試料からの蛍光は同じミラーと蛍光フィルターを透過して検出器に届く。下段はGFP用フィルターの通過帯域の目安。",
    caption: "励起と蛍光の帯域は、中心波長に帯域幅の半分を足し引きして求めた目安である。GFP用の仕様例では励起が中心472 nm・幅30 nm、蛍光が中心520 nm・幅35 nmである。",
  }],
  ["gfp-fusion-imaging", {
    asset: "gfp-fusion-background-control", size: [500, 236],
    alt: "タグなしの対照とGFP融合体を同じ条件で撮影した模式像。両方に弱い背景があり、融合体の像では細胞の縁に沿って蛍光が強い。",
    caption: "模式像。タグなしの対照で、細胞自身が出す弱い蛍光などの背景を確認する。この例では融合体に由来すると考えられる信号が細胞の縁に集まっている。標識前のタンパク質も同じ場所にあるかは、抗体による局在の測定など、別の方法で照らし合わせる。",
  }],
  ["long-read-sequencing", {
    asset: "long-read-repeat-alignment", size: [500, 248],
    alt: "短いリードは反復領域の複数箇所に一致する。両側の固有配列を含む長いリードでは反復領域をまたいで位置を特定できる。",
    caption: "同じ配列の繰り返しだけに収まる短いリードは、元の位置を決めにくい。長いリードが反復をまたぎ、固有配列まで届くと、位置と配列のつながりを確認しやすくなる。",
  }],
  ["pcr", {
    asset: "pcr-cycle-overview", size: [510, 275],
    alt: "変性で二本鎖が離れ、アニーリングでプライマーが結合し、伸長で新生鎖を作る。できた二本鎖は次の周期の鋳型になる。",
    caption: "変性で鋳型の二本鎖DNAを分け、アニーリングで標的の両側にプライマーを結合させ、伸長でプライマーから新しいDNA鎖を作る。各周期で生じた二本鎖も次の鋳型になり、標的領域のコピーが増える。",
  }],
]);

const labResultFigures = new Map([
  ["genome-editing", [
    [1, "GFP領域のDNAの切れ目を細胞が修復した後、一部の塩基が失われた模式例。"],
    [2, "同じ培養細胞から分けた二群で、GFP領域の配列と緑色の蛍光を比べる。"],
  ]],
  ["viral-vector-concept", [[1, "運搬を担う粒子と、その粒子が運ぶ核酸の役割を区別する。"]]],
  ["enzyme-double-reciprocal", [
    [1, "元の測定値と、逆数にした値の対応を確かめる。"],
    [2, "同じ反応液の値から作った直線。縦軸は初速度の逆数、横軸は基質濃度の逆数。縦切片は1/Vmax、横切片は−1/Km。"],
  ]],
  ["oxygen-saturation", [
    [0, "縦軸は酸素飽和度、横軸は酸素分圧。ミオグロビンの双曲線とヘモグロビンのS字曲線を見比べる。"],
    [1, "同じ飽和度に必要な酸素分圧を比べる。右方移動は酸素親和性の低下を示す。"],
  ]],
  ["flow-cytometry", [
    [0, "血液由来の細胞を一つずつ測り、細胞ごとの散乱光と蛍光を取得する。"],
    [1, "散布図の1点は一つのイベント。ヒストグラムでは、蛍光強度ごとのイベント数を読む。"],
    [2, "散乱光からリンパ球の候補を選ぶ。"],
    [3, "単一で生きている細胞に絞る。"],
    [4, "絞り込んだ集団からT細胞を選び、CD4とCD8の分布を読む。"],
  ]],
  ["genotype-population-pca-umap", [[1, "左のPCAと右のUMAPで、どの点が近くに集まるかを比較する。軸の値や集団間の距離は、両図で直接対応しない。"]]],
  ["enzyme-initial-rate", [[1, "生成物量と時間の関係から、反応初期の傾き v₀ を取る。基質濃度を横軸、v₀ を縦軸にとると、曲線の上限が Vmax、v₀ がその半分になる濃度が Km になる。"]]],
  ["glycemic-index-test", [[2, "試験食品とブドウ糖で利用可能炭水化物量をそろえる。食前値より上の部分の面積をそれぞれ求め、試験食品の面積をブドウ糖の面積で割って100を掛ける。"]]],
  ["cryo-em-fsc-resolution", [[1, "粒子を二つの群に分け、独立に再構成したマップを空間周波数ごとに比較する。模式図でFSCが0.143になる周波数を読み、その逆数を全体の分解能として示す。"]]],
  ["fluorophore-excitation-emission-selection", [
    [0, "蛍光分子は励起光を吸収し、一部のエネルギーを失ってから蛍光を出す。"],
    [1, "色素の励起スペクトルに合う照明と、発光スペクトルに合う検出帯域を選ぶ。"],
  ]],
  ["single-cell-pseudotime", [[1, "各点は別々の細胞。発現の類似性から細胞の並びを推定し、起点からの順序を読む。擬似時間は実際の経過時間や確定した系譜を示さない。"]]],
  ["single-cell-rna-velocity", [[1, "未スプライスRNAとスプライス済みRNAの量をもとに、発現状態が変化する方向を推定する。矢印が表すのは発現状態の変化で、細胞が空間内を動いた方向とは異なる。"]]],
  ["dna-sbs-mutational-signatures", [
    [0, "置換された中央の塩基と、両隣の塩基を記録する。図の例は G[C>A]A。"],
    [1, "6種類の置換をそれぞれ前後の塩基16通りに分け、96分類のスペクトルを作る。山の高さと並びから変異の特徴を読む。"],
  ]],
  ["crizotinib-response-waterfall", [[1, "1本の棒が1人の標的病変の変化率を表す。棒の高さ・向きで個人差を読み、奏効率の集計と区別する。"]]],
]);

function labStudyFigure(drawing, caption, size) {
  const figure = labFigure(drawing);
  figure.classList.add("lab-study-figure");
  const image = figure.firstElementChild;
  if (size) [image.width, image.height] = size;
  if (drawing.compactAsset) {
    const picture = node("picture");
    const source = node("source");
    source.media = "(max-width: 540px)";
    source.srcset = "lab/figures/" + drawing.compactAsset + ".svg";
    image.before(picture);
    picture.append(source, image);
  }
  figure.append(FigureZoom.previewButton(image, caption), node("figcaption", caption));
  return figure;
}

function cohortDesignComparison(method) {
  const section = node("section");
  section.append(labComparisonTable("参加者を選ぶ時点と比較する結果", ["研究", "出発点", "見方"], [
    ["コホート研究", "追跡する集団を定める", "曝露あり・なしの群を追い、発症リスクを比較する。"],
    ["症例対照研究", "発症した症例と対照を選ぶ", "過去の曝露を両群で比べ、オッズ比を求める。"],
  ]));
  const timeline = node("div", "", "lab-study-comparison");
  timeline.append(
    labStudyFigure(method.steps[0], "コホート研究では、選んだ集団の発症を追う。"),
    labStudyFigure(method.steps[1], "症例対照研究では、発症の有無から集めて過去の曝露を比べる。"),
  );
  section.append(timeline);
  return section;
}

function labLinkItem(label, href) {
  const entry = node("li");
  const link = node("a", label);
  link.href = href;
  entry.append(link);
  return entry;
}

function labLinkDisclosure(title, list) {
  const disclosure = node("details", "", "link-disclosure");
  disclosure.append(node("summary", title), list);
  return disclosure;
}

function labLessonParagraph(label, value, className) {
  const paragraph = node("p", "", "lab-method-summary " + className);
  paragraph.append(node("strong", label), " ", value);
  return paragraph;
}

function renderLabMethod(method, byId, importance, referenceView, lesson) {
  const article = node("article", "", "lab-method");
  article.id = method.id;
  const heading = node("h5", method.title);
  heading.tabIndex = -1;
  const priority = importanceLabel(importance[method.id]);
  window.studySearch.setStudyStars(article, importance[method.id]?.studyStars);
  article.append(heading, priority);
  if (lesson) {
    article.append(
      labLessonParagraph("概要・用途", lesson.overview ?? method.summary, "lab-lesson-overview"),
      labLessonParagraph("使用例", lesson.example, "lab-lesson-example"),
    );
    if (lesson.advanced) {
      article.append(labLinkDisclosure("発展 · 原理",
        node("p", lesson.principle, "lab-method-summary lab-lesson-principle")));
    } else {
      article.append(labLessonParagraph("原理", lesson.principle, "lab-lesson-principle"));
    }
  }
  const comparison = labMethodComparisons.get(method.id);
  if (method.id === "microscopy-comparison") {
    article.append(microscopyComparison(), labProcedure(method.steps, true));
  } else if (method.id === "microscopy-resolution") {
    article.append(node("p", "分解能は、二点を別々に識別できる最小距離を指す。画像の表示倍率だけを上げても、撮影時に区別できなかった二点は分離しない。", "lab-method-summary"),
      microscopyResolutionEstimate(), labProcedure(method.steps, true));
  } else if (method.id === "glucokinase-substrate-response-curve") {
    if (!lesson) article.append(node("p", method.summary, "lab-method-summary"));
    article.append(labProcedure(method.steps, true));
  } else if (method.id === "cohort-versus-case-control") {
    article.append(cohortDesignComparison(method));
  } else if (comparison) {
    const [caption, columns, rows, explanation] = comparison;
    const table = labComparisonTable(caption, columns, rows);
    table.classList.add("lab-method-comparison");
    article.append(table);
    if (explanation) article.append(node("p", explanation, "lab-method-summary"));
    if (method.id === "intracellular-imaging-method-selection") {
      article.append(labProcedure(method.steps, true));
    } else {
      const examples = node("div", "", "lab-study-comparison lab-method-illustrations");
      for (const step of method.steps) {
        if (step.image) examples.append(labStudyFigure(step, step.title));
      }
      if (examples.childElementCount) article.append(examples);
    }
  } else if (labPrincipleFigures.has(method.id)) {
    const { asset, alt, caption, size, compactAsset } = labPrincipleFigures.get(method.id);
    article.append(labStudyFigure({ image: "lab/figures/" + asset + ".svg", alt, compactAsset }, caption, size));
    if (method.id === "gfp-fusion-imaging") {
      article.append(
        node("h6", "細胞の内側で見える網目を読む"),
        labStudyFigure({
          image: "lab/figures/gfp-fusion-er-network.svg",
          alt: "小胞体の管が核の外膜につながる。下段では緑の融合体の網目に、青の点線で描いた小胞体の参照標識が重なる枝を示す。",
        }, "模式図。上は細胞内の小胞体と核膜の位置を示す。下は同じ視野で撮った融合体の蛍光と小胞体の参照標識を重ねた例である。", [500, 342]),
        node("p", "網目状の蛍光が見えたら、緑と青の両方の信号がある枝や分岐を探す。右下の例では、中央の分岐とその周囲の枝で信号が重なる。片方だけが見える部分も確かめ、どの範囲まで局在が一致するかを読む。", "lab-method-summary"),
        Object.assign(node("a", "蛍光で小胞体の網目と核膜を観察した研究"), {
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2719565/",
        }),
      );
    }
    if (method.id === "pcr") article.append(pcrProductLength(), labProcedure(method.steps));
    if (method.id === "epifluorescence") {
      article.append(labStudyFigure({
        ...method.steps[1],
        alt: "標識ありの同じ視野の輪郭像と蛍光像、別の標識なしの対照像。蛍光像は同じ条件。中央の破線は細胞と核の輪郭で、核の外側に強い点が見える。対照には弱い背景が見える。",
      }, "中央の破線は左から重ねた細胞と核の輪郭である。中央と右は同じ露光、カメラ感度、明るさの表示範囲で比べる。"));
    }
  } else if (labResultFigures.has(method.id)) {
    if (method.id === "genome-editing") {
      article.append(labStudyFigure({
        image: "lab/figures/cas9-recognition-overview.svg",
        alt: "DNA上のPAMをCas9が認識し、ガイドRNAがDNAの対応する区間と対を作る概念図。",
      }, "橙色のPAMは、Cas9がDNA上で認識する目印。緑色のガイドRNAは、DNAの対応する区間と対を作る。続く図では、DNAが切れたあとに起こる修復と、蛍光像で見える変化を示す。", [520, 350]));
    }
    for (const [index, caption] of labResultFigures.get(method.id)) {
      article.append(labStudyFigure(method.steps[index], caption));
    }
    if (method.id === "genome-editing") article.append(genomeEditReadouts());
  } else {
    if (!lesson) article.append(node("p", method.summary, "lab-method-summary"));
    const additional = lesson?.additionalExample;
    const steps = additional ? method.steps.slice(0, additional.startIndex) : method.steps;
    const previewProcedures = [
      "stroke-pqtl-mendelian-randomization",
      "qtl-analysis",
      "genome-karyotype-band-review",
      "atp-synthase-proteoliposomes",
    ];
    if (method.id === "atp-synthase-proteoliposomes") {
      article.append(labStudyFigure({
        image: "lab/figures/atp-proteoliposome-driving-force-comparison.svg",
        alt: "上段は光で水素イオンを内側に集めるモデル。下段は外液を替えてpH差と膜電位を作る実験。どちらも水素イオンがATP合成酵素を外向きに通る。",
      }, "模式図。二つの系はH⁺がATP合成酵素を通る向きをそろえて描いた。上段と下段で、勾配を作る操作とATP合成を検出する指標をそれぞれ比べる。", [500, 490]));
      article.append(Object.assign(node("a", "光駆動の再構成系で酵素を用いてATP合成を追った原著"), {
        href: "https://www.jbc.org/article/S0021925818902127/fulltext",
      }));
    }
    article.append(labProcedure(steps, previewProcedures.includes(method.id)));
  }
  if (lesson) {
    article.append(labLessonParagraph("分かること", lesson.result, "lab-lesson-result"));
    const additional = lesson.additionalExample;
    if (additional) {
      const body = node("div", "", "lab-additional-example");
      body.append(
        node("p", additional.example, "lab-method-summary"),
        labProcedure(method.steps.slice(additional.startIndex)),
        labLessonParagraph("分かること", additional.result, "lab-lesson-result"),
      );
      article.append(labLinkDisclosure("別の使用例 · " + additional.title, body));
    }
  }
  const pathways = [relatedPathways.get(method.id)].filter(Boolean);
  if (method.id === "purine-isotope-tracing") {
    pathways.push(
      ["purine/R04325-4", "8位の炭素をGARへ渡す反応"],
      ["purine/R04560-10", "2位の炭素をAICARへ渡す反応"],
    );
  }
  if (method.id === "nucleotides-pdb-ligand-and-redox") {
    pathways.push(["nuc/nuc-thioredoxin-rnr", "チオレドキシンのジスルフィド交換を確認する"]);
  }
  if (method.id === "structure-prediction") {
    pathways.push(["protein-folding-and-observation/protein-structure-records", "配列と登録構造の対応を確かめる"]);
  }
  if (method.id === "transcription-start-cage") {
    pathways.push(["rna-5prime-capping/rna-cap-recognition", "5′キャップの役割を見る"]);
  }
  if (method.id === "newborn-screening-msms") {
    pathways.push(
      ["phenylalanine-tyrosine/hgd-fah-disorders", "フェニルケトン尿症とビオプテリン異常症の所見"],
      ["leucine-degradation/leu-msud", "メープルシロップ尿症の障害箇所"],
      ["leucine-degradation/leu-iva", "イソ吉草酸血症の障害箇所"],
      ["leucine-degradation/leu-mcg", "3-メチルクロトニルグリシン尿症の障害箇所"],
    );
  }
  if (method.id === "er-translocon-cryo-tomography") {
    pathways.push(["er-protein-entry/er-translocon-classes", "リボソームと小胞体膜の複合体"]);
  }
  if (method.id === "prs-genotype-weighted-score") {
    pathways.push(["genomics-risk-interpretation/riskgen-score", "スコアで推定したリスクを読み取る"]);
  }
  const relatedLinks = pathways.map(([route, title]) => ({
    id: route.split("/")[0], title, href: "./#" + route, area: "講義・経路の解説",
  }));
  const related = (relatedMethods[method.id] || []).map(id => byId.get(id)).filter(Boolean);
  for (const item of related) {
    const destination = window.studySearch.labMethodUrl(item.id);
    const targetInReference = destination.startsWith("lab.html?");
    const href = targetInReference === referenceView ? "#" + item.id : destination;
    relatedLinks.push({
      id: item.id, title: item.title, href, area: targetInReference ? "研究例・補足" : "実験手法",
    });
  }
  if (method.id === "pheweb-gwas-result-lookup") {
    const resources = node("p");
    const portal = node("a", "PheWeb.jpで検索する");
    portal.href = "https://pheweb.jp/";
    const downloads = node("a", "公開されている集計データを見る");
    downloads.href = "https://pheweb.jp/downloads";
    resources.append(portal, " / ", downloads);
    article.append(resources);
  }
  const courseSource = labBasicCourseSources[method.id];
  const sources = [method.source, courseSource, ...(method.additionalSources || [])].filter(Boolean);
  const annotations = document.createDocumentFragment();
  const slides = sources.filter(source => source.doc);
  if (slides.length) {
    const section = node("section", "", "lab-lecture-slides");
    const list = node("ul", "", "refs");
    section.append(node("h6", "講義スライド"), list);
    for (const { doc, label, pages } of slides) {
      const entry = node("li");
      entry.append(window.lectureSlideCitation(doc, label, pages));
      list.append(entry);
    }
    if (list.querySelector("span")) {
      const fallback = node("p");
      fallback.append(window.lectureDriveLink(), " / ", window.lectureCourseLink());
      section.append(fallback);
    }
    annotations.append(section);
  }
  const bibliography = node("ul", "", "refs");
  for (const [label, url] of methodResources[method.id] || []) {
    bibliography.append(labLinkItem(label, url));
  }
  for (const { doc, label, url, pages } of sources) {
    if (doc) continue;
    const title = label + (pages ? " · p. " + pages : "");
    if (url && /^https:\/\//.test(url)) {
      const entry = labLinkItem(title, url);
      const link = entry.firstElementChild;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      bibliography.append(entry);
    } else {
      bibliography.append(node("li", title));
    }
  }
  const relatedSection = window.studySearch.relatedStudySection(relatedLinks, importance, "h6");
  if (relatedSection) priority.after(relatedSection);
  if (bibliography.childElementCount) annotations.append(node("h6", "参考文献"), bibliography);
  if (annotations.childElementCount) article.append(labLinkDisclosure("注釈・出典", annotations));
  return article;
}
const labBasicCourseSources = {
  centrifugation: { doc: 7, label: "分子生物学実験入門（RNA精製での遠心）", pages: "8" },
  "microscopy-comparison": { doc: 34, label: "細胞内分子の可視化法", pages: "6-10" },
  "genome-editing": { doc: 7, label: "分子生物学実験入門", pages: "51" },
  transfection: { doc: 7, label: "分子生物学実験入門", pages: "45" },
};

Promise.all([
  load("lab/methods.json?v=grade-targets-microscopy-same-cell-stacked-steps-glucokinase-curve-ticks-exposure-and-epi-readout"),
  load("importance.json?v=20261209-foundations-coverage").catch(() => ({})),
  load("lab/method-lessons.json?v=20261209-foundations-coverage-gfp-background-bdna-compact-microscopy-same-cell-cas9-roles-exposure-and-epi-readout"),
])
  .then(([{ methods }, { items = {}, coreCoverage }, lessons]) => {
    const { labMethodScope, labMethodUrl, labNotes } = window.studySearch;
    const byId = new Map(methods.map(method => [method.id, method]));
    const isReference = id => labMethodScope(labNotes[id] || id) === "reference";
    const initialMethod = location.hash.slice(1);
    const url = new URL(location.href);
    const referenceView = byId.has(initialMethod) ? isReference(initialMethod)
      : url.searchParams.get("view") === "reference";
    const pageLabel = referenceView ? "講義の研究例・補足" : "実験手法";
    const currentLabLabel = () => byId.get(location.hash.slice(1))?.title || pageLabel;
    if (!history.state?.labBackLabel) {
      const label = studyHistory.previousLabel();
      if (label) history.replaceState({ ...history.state, labBackLabel: label }, "");
    }
    const pageReturn = node("div", "", "page-return");
    const backButton = node("button");
    backButton.type = "button";
    backButton.addEventListener("click", () => {
      saveLabView();
      history.back();
    });
    pageReturn.append(backButton);
    if (byId.has(initialMethod) && referenceView !== (url.searchParams.get("view") === "reference")) {
      if (referenceView) url.searchParams.set("view", "reference");
      else url.searchParams.delete("view");
      history.replaceState(history.state, "", url);
    }
    const scope = referenceView ? "reference" : "course";
    const visible = methods.filter(({ id }) => labMethodScope(id) === scope);
    labContents(visible, items);
    setupLabSearch(visible, lessons, items);
    const header = document.querySelector(".atlas-header");
    const sizeHeader = () => document.body.style.setProperty("--lab-header-height", header.offsetHeight + "px");
    new ResizeObserver(sizeHeader).observe(header);
    sizeHeader();
    tocTrigger.disabled = false;
    tocTrigger.addEventListener("click", () => {
      if (labToc.open) closeLabToc();
      else openLabToc();
    });
    const closeToc = () => {
      closeLabToc();
      tocTrigger.focus({ preventScroll: true });
    };
    document.getElementById("lab-toc-close").addEventListener("click", closeToc);
    labToc.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeToc();
      }
    });
    let labEntrySequence = 0;
    let displayedEntry;
    const labViews = new Map();
    const disclosures = () => [...content.querySelectorAll(".lab-method-note, .lab-method details")];
    const rememberedLabView = entry => labViews.get(entry) ?? studyHistory.savedView(entry) ?? history.state;
    function saveLabView() {
      if (!displayedEntry) return;
      const view = {
        labScrollY: window.scrollY,
        labDisclosures: disclosures().map(details => details.open),
      };
      labViews.set(displayedEntry, view);
      studyHistory.saveView(displayedEntry, view);
      if (displayedEntry === history.state?.labEntry) history.replaceState({ ...history.state, ...view }, "");
    }
    function restoreLabView(view) {
      const panels = disclosures();
      view.labDisclosures?.forEach((open, index) => {
        if (panels[index]) panels[index].open = open;
      });
      if (view.labScrollY !== undefined) window.scrollTo(0, view.labScrollY);
    }
    function syncCurrentMethod() {
      const id = location.hash.slice(1);
      if (byId.has(id) && isReference(id) !== referenceView) {
        location.replace(labMethodUrl(id));
        return;
      }
      if (!history.state?.labEntry) history.replaceState({
        ...history.state, labEntry: performance.timeOrigin + ":" + ++labEntrySequence,
      }, "");
      if (displayedEntry === history.state.labEntry) return;
      saveLabView();
      displayedEntry = history.state.labEntry;
      for (const link of tocResults.querySelectorAll(".lab-list a")) {
        if (link.hash === location.hash) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      const target = document.getElementById(id);
      pageReturn.remove();
      const label = history.state.labBackLabel;
      if (label) {
        backButton.textContent = "← " + label + "に戻る";
        (target?.classList.contains("lab-method") ? target : content.firstElementChild).prepend(pageReturn);
      }
      if (target?.classList.contains("lab-method")) {
        const note = target.closest(".lab-method-note");
        if (note) note.open = true;
        target.scrollIntoView();
      }
      else window.scrollTo(0, 0);
      restoreLabView(rememberedLabView(displayedEntry));
    }
    function selectMethod(event) {
      const link = studyHistory.clickedLink(event);
      if (!link) return;
      if (link.origin !== url.origin || link.pathname !== url.pathname || link.search !== url.search) return;
      const id = link.hash.slice(1);
      if (id && (!byId.has(id) || isReference(id) !== referenceView)) return;
      event.preventDefault();
      closeLabToc();
      if (searchResults.contains(event.target)) {
        labSearch.value = "";
        searchResults.hidden = true;
      }
      if (location.hash !== link.hash) {
        saveLabView();
        history.pushState({ labBackLabel: currentLabLabel() }, "", link);
      }
      syncCurrentMethod();
      const target = document.getElementById(id);
      target?.querySelector("h5")?.focus({ preventScroll: true });
    }
    document.addEventListener("click", selectMethod);
    studyHistory.track(currentLabLabel);
    renderLabDocument(visible, byId, items, referenceView, lessons);
    window.studySearch.setupPriorityFilters();
    const guide = content.querySelector("[data-priority-guide-copy]");
    fetch("index.html").then(response => {
      if (!response.ok) throw new Error("Priority guide unavailable");
      return response.text();
    }).then(html => {
      const page = new DOMParser().parseFromString(html, "text/html");
      const source = page.querySelector("#atlas-guide [data-study-guide-content]");
      if (!source) throw new Error("Priority guide missing");
      window.studySearch.copyPriorityGuide(source);
      if (coreCoverage) window.studySearch.showCoreCoverage(coreCoverage);
    }).catch(() => {
      const link = node("a", "代謝経路図で学習優先度の基準を見る");
      link.href = "./";
      guide.querySelector("div").replaceChildren(link);
    });
    requestAnimationFrame(syncCurrentMethod);
    window.addEventListener("popstate", syncCurrentMethod);
    window.addEventListener("hashchange", syncCurrentMethod);
    history.scrollRestoration = "manual";
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      const entry = history.state?.labEntry;
      setTimeout(() => {
        if (entry === history.state?.labEntry) restoreLabView(rememberedLabView(entry));
      }, 0);
    });
    window.addEventListener("pagehide", saveLabView);
  })
  .catch(error => {
    console.error(error);
    content.replaceChildren(node("p", "実験手法データを読み込めなかった。"));
  });
