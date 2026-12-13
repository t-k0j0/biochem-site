"use strict";

const data = window.metabolismData;
const compoundCatalog = {
  ...data.compounds,
  C00125: {id: "C00125", name: "Ferricytochrome c"},
  C00126: {id: "C00126", name: "Ferrocytochrome c"},
  C00182: {id: "C00182", name: "Glycogen"},
  "pubchem-447347": {id: "pubchem-447347", name: "β-D-リボフラノース", image: "mechanisms/authored-review-ribofuranose-1.svg", sourceUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/447347"},
  "pubchem-439576": {id: "pubchem-439576", name: "2-デオキシ-β-D-リボフラノース", image: "mechanisms/authored-review-deoxyribofuranose-1.svg", sourceUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/439576"},
  "pubchem-12599": {id: "pubchem-12599", name: "デオキシアデノシン5′-一リン酸（dAMP）", image: "mechanisms/authored-review-damp-1.svg", sourceUrl: "https://www.rcsb.org/ligand/DA"},
};
const byId = new Map(data.pathways.map((path) => [path.id, path]));
const circularPathIds = new Set(["tca", "lactate", "glyoxylate-cycle", "urea", "glucose-alanine",
  "glutathione-cycle", "nucleotide-cycle", "choline-methyl-cycle", "pc-choline-recycling", "folate-sulfur",
  "shuttles", "carnitine-shuttle", "bile-acids", "vitamin-a", "vitamin-k"]);
const lectureReviewGroups = [
  ["生体分子と酵素", [
    "enzyme-kinetics", "hemoglobin-allostery", "water-molecular-interactions",
    "protein-folding-and-observation", "proteoglycan-branches",
  ]],
  ["DNA・染色体・遺伝", [
    "dna-structure", "genome-chromosomes", "dna-replication", "dna-telomere", "dna-repair",
    "ox/ox-maternal-mtdna", "ox/ox-mitochondrial-origin", "ox/ox-mitosome", "ox/ox-introns-nuclear-origin",
  ]],
  ["遺伝子発現と翻訳", [
    "nuclear-transcription", "chromatin-expression", "mirna-posttranscription", "rna-5prime-capping",
    "rna-3prime-polyadenylation", "rna-splicing", "rrna-snrna-modification", "translation-decoding", "translation-cycle",
    "translation-quality-control", "translation-regulation",
  ]],
  ["細胞の構造・輸送・応答", [
    "biomolecular-condensate-concepts", "membrane-protein-transport", "protein-sorting", "er-protein-entry",
    "vesicle-transport", "endocytic-cargo-sorting", "matrix-and-cell-adhesion", "stem-cell-self-renewal",
    "antitrypsin-er-phagy", "macroautophagy", "autophagy-disease-and-degradation", "proteolysis-regulatory-outcomes",
    "prostanoid-receptors", "free-fatty-acid-receptors", "ebi2-oxysterol",
    "gpr30-bicarbonate-signaling", "receptor-second-messengers", "gpcr-structure-and-pharmacology",
    "tgfb-tissue-response",
  ]],
  ["ゲノム解析と疾患", [
    "population-genome-analysis", "genomics-drug-discovery", "genomics-risk-interpretation",
    "multiomics-disease-networks", "single-cell-disease-omics", "oncogenic-drivers", "cancer-genome-workflow",
    "dialysis-kidney-tumor",
  ]],
  ["栄養学", ["human-nutrition-evidence", "insulin-analog-formulations"]],
];
const lectureReviewRoutes = new Set(lectureReviewGroups.flatMap(([, routes]) => routes));
const lectureChapters = new Map(Object.entries(window.lectureReviewChapters));
const lectureSections = new Set([...lectureChapters].flatMap(([id, [, , , sections]]) =>
  sections.map(([sectionId]) => id + "/" + sectionId)));
const atlasPathways = data.pathways.filter(path => path.steps.some(step => step.substrates || step.flow));
const pathDetailMaps = new Map([
  ["lipid-signaling-and-messengers", lipidSignalingMap],
  ["membrane-protein-transport", membraneTransportMap],
  ["receptor-second-messengers", receptorSignalingMap],
]);

function isLectureReview(pathId, stepRoute) {
  return lectureReviewRoutes.has(pathId) || lectureReviewRoutes.has(stepRoute);
}
const sources = new Map(data.sources.map((doc) => [doc.id, doc]));
const get = (id) => document.getElementById(id);
const svgNS = "http://www.w3.org/2000/svg";
const { width, height } = atlasSize;
const names = {
  C00053: "PAPS", C00054: "PAP", C00059: "無機硫酸",
  C03090: "5-ホスホリボシルアミン", C03794: "アデニロコハク酸",
  C03838: "5′-ホスホリボシルグリシンアミド",
  C04376: "5′-ホスホリボシル-N-ホルミルグリシンアミド",
  C04677: "5-アミノイミダゾール-4-カルボキサミドリボヌクレオチド（AICAR）",
  C04734: "5-ホルムアミドイミダゾール-4-カルボキサミドリボヌクレオチド（FAICAR）",
  C00147: "アデニン", C00415: "ジヒドロ葉酸（DHF）",
  C00440: "5-メチルテトラヒドロ葉酸", C00234: "10-ホルミルテトラヒドロ葉酸",
  C00143: "5,10-メチレンテトラヒドロ葉酸",
  C05272: "trans-2-ヘキサデセノイルCoA", C05258: "(S)-3-ヒドロキシパルミトイルCoA",
  C05259: "3-オキソパルミトイルCoA", C02593: "ミリストイルCoA",
  C00318: "L-カルニチン", C02990: "L-パルミトイルカルニチン",
  C03939: "アセチルACP", C05744: "アセトアセチルACP",
  C04618: "(3R)-3-ヒドロキシブタノイルACP", C04246: "クロトニルACP",
  C05745: "ブチリルACP", C05764: "パルミトイルACP",
  C03594: "7α-ヒドロキシコレステロール",
  C00051: "グルタチオン", C00575: "環状AMP（cAMP）",
  C01245: "イノシトール1,4,5-三リン酸（IP₃）",
  C00355: "L-ドーパ（L-DOPA）", C03758: "ドーパミン",
  C00547: "ノルアドレナリン", C00788: "アドレナリン",
  C00643: "5-ヒドロキシ-L-トリプトファン", C00780: "セロトニン",
  C00388: "ヒスタミン", C00334: "γ-アミノ酪酸（GABA）",
  C00342: "還元型チオレドキシン", C00343: "酸化型チオレドキシン",
  C00028: "電子受容体", C00030: "還元型電子受容体", C00205: "光（hν）",
  C00662: "還元型アドレノドキシン（FDX1）", C00667: "酸化型アドレノドキシン（FDX1）",
  C03024: "還元型P450還元酵素（POR）", C03161: "酸化型P450還元酵素（POR）",
  C00427: "PGH₂", C00584: "PGE₂", C00639: "PGF₂α", C00696: "PGD₂",
  C00909: "LTA₄", C01312: "PGI₂", C02165: "LTB₄", C02166: "LTC₄", C02198: "TXA₂",
  C04853: "20-OH-LTB₄", "pubchem-6449839": "20-CHO-LTB₄", C05950: "20-COOH-LTB₄", C05356: "5(S)-HPETE", C05949: "12-oxo-LTB₄",
  C16162: "α-リノレノイルCoA（18:3）", C16163: "ステアリドノイルCoA（18:4）",
  C16164: "n-3 20:4-CoA", C16165: "EPA-CoA（20:5）",
  C02050: "リノレオイルCoA（18:2）", C03035: "γ-リノレノイルCoA（18:3）",
  C03595: "ジホモγ-リノレノイルCoA（20:3）",
  C06428: "エイコサペンタエン酸（EPA）", C06429: "ドコサヘキサエン酸（DHA）",
  C06439: "PGE₃", C13802: "PGD₃", C06476: "PGF₃α", C18177: "18R-HEPE",
  C18171: "レゾルビンE1（RvE1）", C18173: "レゾルビンE2（RvE2）", C18178: "レゾルビンD1（RvD1）",
  C03974: "2-アシルLPA", C04233: "2-アシルLPC", C04317: "リゾPAF",
  C00021: "SAH", C00155: "L-ホモシステイン", C00307: "CDP-コリン",
  C00576: "ベタインアルデヒド", C00670: "グリセロホスホコリン（GPC）",
  C00719: "ベタイン", C01026: "ジメチルグリシン", C01241: "モノメチルPE",
  C01996: "アセチルコリン", C04308: "ジメチルPE",
  C00033: "酢酸", C00163: "プロピオン酸", C00246: "酪酸", C01595: "リノール酸",
  C06427: "α-リノレン酸",
  C05965: "12(S)-HpETE", C14777: "12(S)-HETE",
  C00043: "UDP-GlcNAc", C00167: "UDP-グルクロン酸", C00190: "UDP-キシロース",
  C04598: "PAF", C05212: "アルキルPC（代表）", C06124: "スフィンゴシン1-リン酸（S1P）",
  C06123: "trans-2-ヘキサデセナール", C00346: "ホスホエタノールアミン",
  C01885: "1-モノアシルグリセロール", C00060: "脂肪酸のカルボン酸イオン",
  C05951: "LTD₄", C05952: "LTE₄", C05963: "TXB₂", C19440: "マロンジアルデヒド", C20388: "12(S)-HHT",
  C00001: "水", C00002: "ATP", C00003: "NAD⁺", C00004: "NADH", C00005: "NADPH",
  C00006: "NADP⁺", C00007: "酸素", C00008: "ADP", C00009: "無機リン酸", C00010: "CoA",
  C00011: "二酸化炭素", C00013: "ピロリン酸", C00014: "アンモニア", C00015: "UDP",
  C00016: "FAD", C00019: "SAM", C00020: "AMP", C00022: "ピルビン酸", C00024: "アセチルCoA",
  C00025: "L-グルタミン酸", C00026: "α-ケトグルタル酸", C00027: "過酸化水素", C00029: "UDP-グルコース",
  C00031: "D-グルコース", C00035: "GDP", C00036: "オキサロ酢酸", C00037: "グリシン",
  C00040: "アシルCoA", C00041: "L-アラニン", C00042: "コハク酸", C00044: "GTP",
  C00049: "L-アスパラギン酸", C00052: "UDP-ガラクトース", C00055: "CMP", C00058: "ギ酸", C00061: "FMN", C00062: "L-アルギニン", C00063: "CTP",
  C00064: "L-グルタミン", C00065: "L-セリン", C00073: "L-メチオニン", C00074: "ホスホエノールピルビン酸",
  C00075: "UTP", C00077: "L-オルニチン", C00078: "L-トリプトファン", C00079: "L-フェニルアラニン", C00080: "H⁺",
  C00082: "L-チロシン", C00083: "マロニルCoA", C00085: "フルクトース6-リン酸", C00086: "尿素",
  C00091: "サクシニルCoA", C00092: "グルコース6-リン酸", C00093: "グリセロール3-リン酸", C00095: "D-フルクトース",
  C00097: "L-システイン", C00099: "β-アラニン", C00101: "THF", C00103: "グルコース1-リン酸", C00105: "UMP", C00106: "ウラシル",
  C00111: "ジヒドロキシアセトンリン酸",
  C00114: "コリン", C00117: "リボース5-リン酸", C00118: "グリセルアルデヒド3-リン酸", C00119: "PRPP",
  C00122: "フマル酸", C00125: "シトクロムc（酸化型）", C00126: "シトクロムc（還元型）", C00129: "IPP", C00130: "IMP", C00135: "L-ヒスチジン", C00144: "GMP", C00149: "L-リンゴ酸", C00152: "L-アスパラギン",
  C00153: "ニコチンアミド", C00154: "パルミトイルCoA", C00157: "ホスファチジルコリン", C00158: "クエン酸",
  C00164: "アセト酢酸", C00169: "カルバモイルリン酸", C00178: "チミン", C00182: "グリコーゲン", C00186: "L-乳酸", C00187: "コレステロール",
  C00195: "セラミド（N-アシルスフィンゴシン）", C00197: "3-ホスホグリセリン酸", C00199: "リブロース5-リン酸", C00207: "アセトン",
  C00212: "アデノシン", C00214: "チミジン", C00219: "アラキドン酸", C00229: "アシルキャリアタンパク質（ACP）", C00231: "キシルロース5-リン酸",
  C00236: "1,3-ビスホスホグリセリン酸", C00242: "グアニン", C00249: "パルミチン酸", C00253: "ニコチン酸", C00255: "リボフラビン（ビタミンB₂）",
  C00262: "ヒポキサンチン", C00267: "α-D-グルコース", C00279: "エリトロース4-リン酸",
  C00288: "重炭酸イオン", C00294: "イノシン", C00295: "オロト酸", C00299: "ウリジン",
  C00311: "イソクエン酸", C00319: "スフィンゴシン",
  C00390: "ユビキノール", C00399: "ユビキノン", C00327: "L-シトルリン", C00328: "L-キヌレニン", C00332: "アセトアセチルCoA", C00345: "6-ホスホグルコン酸", C00350: "ホスファチジルエタノールアミン",
  C00354: "フルクトース1,6-ビスリン酸", C00356: "HMG-CoA", C00366: "尿酸", C00385: "キサンチン",
  C00416: "ホスファチジン酸",
  C00162: "遊離脂肪酸", C00165: "ジアシルグリセロール（総称）", C02112: "2-モノアシルグリセロール",
  C00417: "cis-アコニット酸", C00418: "メバロン酸", C00422: "トリアシルグリセロール",
  C00624: "N-アセチル-L-グルタミン酸", C00665: "β-D-フルクトース2,6-ビスリン酸", C05345: "β-D-フルクトース6-リン酸",
  C01005: "O-ホスホ-L-セリン", C01087: "(R)-2-ヒドロキシグルタル酸",
  C01164: "7-デヒドロコレステロール", C01189: "ラトステロール", C01724: "ラノステロール",
  C00280: "アンドロステンジオン", C00410: "プロゲステロン", C00468: "エストロン", C00535: "テストステロン",
  C00735: "コルチゾール", C00951: "エストラジオール", C01124: "18-ヒドロキシコルチコステロン",
  C01176: "17α-ヒドロキシプロゲステロン", C01227: "デヒドロエピアンドロステロン",
  C01780: "アルドステロン", C01953: "プレグネノロン", C02140: "コルチコステロン",
  C02373: "4-メチルペンタナール", C03205: "デオキシコルチコステロン", C03917: "ジヒドロテストステロン",
  C04295: "アンドロステンジオール", C05138: "17α-ヒドロキシプレグネノロン",
  C05141: "エストリオール", C05488: "11-デオキシコルチゾール",
  C05501: "20α,22R-ジヒドロキシコレステロール", C05502: "22R-ヒドロキシコレステロール",
  C01802: "デスモステロール", C03845: "ザイモステノール", C05107: "7-デヒドロデスモステロール",
  C05108: "T-MAS", C05109: "24,25-ジヒドロラノステロール", C05437: "ザイモステロール",
  C05439: "デヒドロラトステロール", C11455: "FF-MAS", C15915: "ジヒドロT-MAS",
  C03232: "3-ホスホヒドロキシピルビン酸",
  C00429: "5,6-ジヒドロウラシル", C00446: "ガラクトース1-リン酸", C00455: "ニコチンアミドモノヌクレオチド（NMN）", C00475: "シチジン",
  C00550: "スフィンゴミエリン", C00577: "D-グリセルアルデヒド", C00588: "ホスホコリン", C00620: "α-D-リボース1-リン酸",
  C00631: "2-ホスホグリセリン酸", C00632: "3-ヒドロキシアントラニル酸", C00641: "ジアシルグリセロール", C00655: "XMP",
  C00668: "α-D-グルコース6-リン酸", C00681: "リゾホスファチジン酸", C00962: "β-D-ガラクトース", C00984: "α-D-ガラクトース",
  C00836: "スフィンガニン", C00857: "ニコチン酸アデニンジヌクレオチド（NaAD）", C00996: "酸化型シトクロムb₅", C00999: "還元型シトクロムb₅",
  C01089: "D-β-ヒドロキシ酪酸", C01094: "フルクトース1-リン酸", C01172: "β-D-グルコース6-リン酸",
  C01185: "ニコチン酸モノヌクレオチド（NaMN）", C01205: "(R)-β-アミノイソ酪酸", C01209: "マロニルACP",
  C01236: "6-ホスホグルコノラクトン", C01352: "FADH₂", C02427: "L-ホモシトルリン", C03406: "アルギニノコハク酸",
  C02642: "3-ウレイドプロピオン酸", C02700: "N-ホルミル-L-キヌレニン", C02737: "ホスファチジルセリン", C02934: "3-ケトスフィンガニン", C03227: "3-ヒドロキシ-L-キヌレニン", C03722: "キノリン酸",
  C04230: "リゾホスファチジルコリン", C04409: "2-アミノ-3-カルボキシムコン酸セミアルデヒド", C05382: "セドヘプツロース7-リン酸", C12126: "ジヒドロセラミド", C15602: "キノン", C15603: "還元型キノン",
  C21028: "(R)-5,6-ジヒドロチミン", C21029: "(R)-3-ウレイドイソ酪酸",
  C00047: "L-リシン", C00123: "L-ロイシン", C00233: "α-ケトイソカプロン酸",
  C00322: "2-オキソアジピン酸", C00449: "サッカロピン", C00527: "グルタリルCoA",
  C00877: "クロトニルCoA", C00956: "L-2-アミノアジピン酸", C01144: "(S)-3-ヒドロキシブチリルCoA",
  C02411: "グルタコニルCoA", C02939: "イソバレリルCoA", C03069: "3-メチルクロトニルCoA",
  C03231: "3-メチルグルタコニルCoA", C04076: "L-2-アミノアジピン酸6-セミアルデヒド",
  C00407: "L-イソロイシン", C00183: "L-バリン", C00671: "(S)-3-メチル-2-オキソペンタン酸",
  C00140: "N-アセチル-D-グルコサミン",
  C00141: "3-メチル-2-オキソ酪酸", C15980: "(S)-2-メチルブチリルCoA", C00630: "イソブチリルCoA",
  C03345: "チグリルCoA", C03460: "メタクリリルCoA", C04405: "(2S,3S)-3-ヒドロキシ-2-メチルブチリルCoA",
  C06000: "(S)-3-ヒドロキシイソブチリルCoA", C03344: "2-メチルアセトアセチルCoA",
  C06001: "(S)-3-ヒドロキシイソ酪酸", C06002: "(S)-メチルマロン酸セミアルデヒド",
  C00148: "L-プロリン", C00188: "L-トレオニン", C03508: "2-アミノ-3-オキソ酪酸",
  C00084: "アセトアルデヒド", C00283: "硫化水素", C00469: "エタノール", C01165: "グルタミン酸5-セミアルデヒド",
  C03912: "(S)-ピロリン5-カルボン酸", C00166: "フェニルピルビン酸",
  C00068: "チアミン二リン酸（ThDP）", C00248: "リポアミド（酸化型）",
  C00579: "ジヒドロリポアミド（還元型）",
};
const primarySources = {
  "アスパラギン酸やピルビン酸から合成する": ["植物のアスパラギン酸経路を調べた原著・図1", "https://academic.oup.com/plphys/article-pdf/99/4/1285/35654690/plphys_v99_4_1285.pdf#page=2"],
  "コリスミ酸とPRPPから合成する": ["植物のヒスチジン合成の開始反応を調べた原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC58927/"],
  "ニトロゲナーゼが窒素分子を還元する": ["ニトロゲナーゼの窒素還元を調べた原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4374740/"],
  "固定された窒素をグルタミンとグルタミン酸に移す": ["ダイズ根粒で固定された窒素を追った原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1092024/"],
  "TET2がDNAの5-メチルシトシンを酸化する": ["2-ヒドロキシグルタル酸によるTET阻害の実験", "https://pubmed.ncbi.nlm.nih.gov/21251613/"],
  "KDM4CがヒストンH3のリシンからメチル基を外す": ["2-ヒドロキシグルタル酸によるKDM4C阻害の実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3090014/"],
  "遊離脂肪酸の供給とリゾホスファチジン酸（LPA）": ["MAGLと遊離脂肪酸・LPAを測定した原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2885975/"],
  "15-PGDHによるPGE₂の脱水素": ["15-PGDHによるPGE₂酸化の登録反応式", "https://www.kegg.jp/entry/R02580"],
  "β酸化・ω酸化と尿中tetranor-PGEM": ["尿中PGE-Mの同定と定量法", "https://doi.org/10.1016/j.ab.2004.08.019"],
  "リガンドと細胞内シグナルで受容体を比べる": ["受容体・リガンドの公式分類 · IUPHAR/BPS", "https://www.guidetopharmacology.org/GRAC/FamilyDisplayForward?familyId=58"],
  "キヌレニナーゼ": ["細菌キヌレニナーゼの反応速度と同位体置換の原著", "https://pubmed.ncbi.nlm.nih.gov/9477966/"],
  "講義図の8–9：2-オキソアジピン酸への区間": ["哺乳類組織でトリプトファンの芳香環由来代謝物を追った研究", "https://pubmed.ncbi.nlm.nih.gov/14275129/"],
  "講義図の10–16：アセト酢酸に至るケト原性の枝": ["ヒト2-オキソアジピン酸脱水素酵素複合体の基質・生成物測定", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9367764/"],
  "メープルシロップ尿症": ["メープルシロップ尿症の診療指針 · 日本先天代謝異常学会", "https://www.jsimd.net/gicg.html"],
  "イソ吉草酸血症": ["イソ吉草酸血症の診療ガイドライン · 日本先天代謝異常学会", "https://jsimd.net/pdf/guideline/MS/7_ms2025.pdf#page=1"],
  "3-メチルクロトニルグリシン尿症": ["MCC欠損88例の生化学検査", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3495011/"],
  "サッカロピンを酸化して切断する": ["AASSの2活性を比較したモデル実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6363459/"],
  "非ケトーシス型高グリシン血症": ["非ケトーシス型高グリシン血症の診断基準 · 厚生労働省", "https://www.mhlw.go.jp/content/10900000/001627091.pdf#page=88"],
  "ヒスチジン血症": ["ヒスチジン血症の新生児期からの追跡研究", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1511463/"],
  "急性リンパ芽球性白血病とアスパラギナーゼ": ["白血病細胞のアスパラギン依存性とアスパラギナーゼへの応答", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1821067/"],
  "フェニルケトン尿症（PAH欠損）": ["フェニルケトン尿症の診断基準 · 厚生労働省", "https://www.mhlw.go.jp/stf/newpage_53881.html"],
  "フェニルピルビン酸が生じる分岐": ["フェニルケトン尿症で測定した血中・尿中のアミノ基転移産物", "https://pubmed.ncbi.nlm.nih.gov/1583868/"],
  "テトラヒドロビオプテリン（BH₄）の合成異常": ["高フェニルアラニン血症の診断の手引き", "https://www.shouman.jp/disease/instructions/08_01_001/"],
  "アルカプトン尿症": ["HGD遺伝子と尿中ホモゲンチジン酸を調べた患者コホート", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6777518/"],
  "遺伝性高チロシン血症I型": ["高チロシン血症1型の診断基準 · 厚生労働省", "https://www.mhlw.go.jp/content/10900000/001626885.pdf#page=666"],
  "尿素サイクル異常症の検査所見と遺伝形式": ["尿素サイクル異常症の診療ガイドライン", "https://jsimd.net/pdf/guideline/MS/20_ms2025.pdf"],
  "カルグルミン酸によるCPS Iの活性化": ["カルグルミン酸の添付文書 · PMDA", "https://www.pmda.go.jp/PmdaSearch/rdDetail/iyaku/3999041X1026_2?user=1"],
  "フェニル酪酸から尿へ窒素を運ぶ別経路": ["フェニル酪酸ナトリウムの資料 · PMDA", "https://www.pmda.go.jp/PmdaSearch/rdDetail/iyaku/3999032D1020_1?user=1"],
  "炎症の時間経過とメディエーターの構造比較": ["マクロファージ由来マレシン1の構造と活性の比較", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3316905/"],
  "分泌型ホスホリパーゼA₂の型と活性の違い": ["酵素活性を欠くPLA2G12Bとリポタンパク質の形成", "https://www.nature.com/articles/s41467-024-46102-4"],
  "脂肪組織のV型・IIE型・IID型": ["脂肪組織のPLA2G5とPLA2G2Eの比較", "https://pubmed.ncbi.nlm.nih.gov/24910243/"],
  "リンパ節のIID型と炎症の収束": ["IID型とリンパ節の脂質の比較", "https://pubmed.ncbi.nlm.nih.gov/23690440/"],
  "精巣上体のIII型と受精時のX型": ["III型と精子成熟時の膜脂質", "https://www.jci.org/articles/view/40494"],
  "表皮のIIF型と大腸のX型・III型": ["IIF型による表皮脂質の変化", "https://doi.org/10.1084/jem.20141904"],
  "神経細胞のIIE型と15-HETrE": ["IIE型と虚血周辺の神経脂質の変化", "https://doi.org/10.1016/j.neuron.2023.06.024"],
  "リン脂質への脂肪酸の組込み": ["MBOAT1/2によるMUFAの導入と膜脂質の測定", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10330611/"],
  "ミトコンドリアでDHODHがユビキノールを供給する": ["ミトコンドリア内膜のDHODHとフェロトーシス", "https://www.nature.com/articles/s41586-021-03539-7"],
  "HMG-CoA還元酵素を阻害するスタチンの構造": ["ヒトHMG-CoA還元酵素とスタチンの複合体構造", "https://pubmed.ncbi.nlm.nih.gov/11349148/"],
  "膜コレステロールと脂質ラフト": ["コレステロール・スフィンゴミエリン領域の膜モデル", "https://pubmed.ncbi.nlm.nih.gov/11509362/"],
  "ミエリンのコレステロールと跳躍伝導": ["マウスの中枢髄鞘形成とコレステロールの実験", "https://www.nature.com/articles/nn1426"],
  "ステロール合成中間体によるフェロトーシスの抑制": ["7-DHC・7-DHDの細胞実験", "https://www.nature.com/articles/s41586-023-06983-9"],
  "リガンドがないときのPTCH1によるSMOの抑制": ["PTCH1の構造と膜内葉のステロール活性の測定", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6326742/"],
  "Hedgehog結合でSMOの抑制が解除される": ["膜コレステロールが利用できる量とHedgehog応答の測定", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7872078/"],
  "活性化SMOとGLI活性型による転写": ["SMOとPKAの結合がGLIに及ぼす作用", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8096101/"],
  "核内受容体FXRと胆汁酸合成の負の調節": ["ヒトの胆汁酸とFGF19の測定", "https://doi.org/10.1111/j.1365-2796.2006.01731.x"],
  "膜受容体TGR5とGLP-1分泌": ["TGR5と胆汁酸によるGLP-1分泌の実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2739652/"],
  "腸内細菌の7α脱水酸化（リトコール酸）": ["講義p.16のリトコール酸とAMPKの実験", "https://www.nature.com/articles/s41586-024-08329-5"],
  "7α,25-ジヒドロキシコレステロールとEBI2による遊走": ["EBI2を介するT細胞の遊走と移動の実験", "https://pubmed.ncbi.nlm.nih.gov/28147280/"],
  "APOBEC1によるApoB mRNA編集": ["ApoB mRNAの編集実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1440697/"],
  "LCATによるHDL上でのコレステロールのエステル化": ["ヒトLCATのアシル中間体を模した複合体の構造", "https://pubmed.ncbi.nlm.nih.gov/30479275/"],
  "NPC1L1による小腸での取り込み": ["NPC1L1とエゼチミブ誘導体の構造", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7304964/"],
  "LDL受容体とクラスリンによる取り込み": ["LDL受容体を介した取り込みの実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC383819/"],
  "PCSK9結合後のLDL受容体分解": ["PCSK9結合後のLDL受容体の追跡", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3413232/"],
  "Asterによる膜間輸送": ["Asterによる細胞膜から小胞体への輸送実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6469685/"],
  "ステロール不足時のSCAP・SREBPの輸送": ["SCAPとCOPIIの結合とINSIGによる調節", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1851663/"],
  "ステロールが多いときの小胞体への保持": ["SCAP・INSIGの構造とステロール結合", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8277531/"],
  "ラノステロールによるHMG-CoA還元酵素の分解": ["ラノステロールを加えたときの還元酵素のユビキチン化", "https://pubmed.ncbi.nlm.nih.gov/16054061/"],
  "オキシステロールによるLXR活性化と排出": ["オキシステロールとLXRによるABCA1の調節", "https://pmc.ncbi.nlm.nih.gov/articles/PMC17300/"],
  "LXRが誘導するIDOLとLDL受容体": ["IDOL依存的なLDL受容体のユビキチン化", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2777523/"],
  "酸化LDL・スカベンジャー受容体・泡沫細胞": ["CD36と酸化LDL取り込みの実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC300829/"],
  "PLCβがPIP₂を加水分解してDAGを作る": ["海馬ニューロンでのPLCβ1と逆行性シグナル", "https://pubmed.ncbi.nlm.nih.gov/15664177/"],
  "(8Z,11Z)-イコサジエノイルCoA（20:2 n-9）まで伸長する": ["ミード酸合成とELOVL5の検証", "https://pubmed.ncbi.nlm.nih.gov/24184513/"],
  "オルニチンとシトルリンがミトコンドリア内膜を越える": ["ヒトのオルニチン輸送体を再構成して輸送を測定した原著", "https://pubmed.ncbi.nlm.nih.gov/12807890/"],
  "神経細胞のPFKFB3を増やしたマウスで測る": ["神経細胞の解糖を増やしたマウスの原著", "https://www.nature.com/articles/s42255-024-01049-0"],
  "ワールブルグ効果と細胞質のNAD⁺再生": ["増殖細胞でのNADHシャトルの飽和と乳酸産生", "https://www.sciencedirect.com/science/article/pii/S1097276522007031"],
  "(R)-2-ヒドロキシグルタル酸が2-オキソグルタル酸依存酵素に影響する": ["(R)-2HGによるEGLN活性の条件依存性", "https://www.nature.com/articles/nature10898"],
  "アシルPAFとエーテル型PAFの構造比較": ["アシルPAFによるPAF受容体応答の比較", "https://www.jlr.org/article/S0022-2275%2820%2930907-X/fulltext"],
  "PAF-AH2による酸化リン脂質からの17,18-EpETE遊離": ["Shimanakaほか · PAF-AH2に依存する脂肪酸エポキシドの産生", "https://pubmed.ncbi.nlm.nih.gov/29035365/"],
  "創傷部で12-HHTがBLT2に作用": ["Liuほか · 12-HHTとBLT2を介する表皮の再生", "https://doi.org/10.1084/jem.20132063"],
  "ロイコトリエンの受容体": ["Okunoほか · 12-HHTによるBLT2の活性化", "https://doi.org/10.1084/jem.20072329"],
  "ピルビン酸デヒドロゲナーゼ複合体": ["複合体全体とリポイル基の受け渡し · Nature Communications (2021)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8421416/"],
  "ATP合成酵素": ["Noji et al., Nature (1997) · 単離F₁の回転を直接観察", "https://doi.org/10.1038/386299a0"],
  "変異IDH": ["Dang et al., Nature (2009) · 変異IDH1の2-HG生成を実証", "https://doi.org/10.1038/nature08617"],
  "多価不飽和脂肪酸をリン脂質へ組み込む": ["膜リン脂質の組成とACSL4の関与", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5610546/"],
  "酸素付加と脂質ラジカルの連鎖": ["酸化されたリン脂質種の測定", "https://www.nature.com/articles/nchembio.2238"],
  "ビタミンEと還元型ビタミンKによる連鎖の抑制": ["FSP1によるビタミンKの還元とラジカル捕捉", "https://www.nature.com/articles/s41586-022-05022-3"],
};
let selected = "";
let selectedLecture = false;
let panelZoom;
const stepZooms = [];
let stepOrigin;
let currentReaction = "";
let importanceData = {};
const { setStudyStars, setStudyGroupHeading, setupPriorityFilters, copyPriorityGuide, showCoreCoverage } = window.studySearch;
setupPriorityFilters();
copyPriorityGuide(get("atlas-guide").querySelector("[data-study-guide-content]"));
const importanceReady = Promise.resolve(window.biochemImportance ?? {})
  .then(({ items, coreCoverage }) => {
    importanceData = items || {};
    for (const item of document.querySelectorAll("[data-study-detail]")) {
      updateStudyDetailStars(item);
    }
    const badge = get("detail").querySelector(".path-heading .importance");
    if (badge) badge.replaceWith(importanceBadge(selected));
    if (importanceData[selected]?.examAuditComplete) get("detail").querySelector(".exam-evidence")?.remove();
    showAtlasImportance();
    if (coreCoverage) showCoreCoverage(coreCoverage);
    renderLectureReview();
    const chapterIntro = get("detail").querySelector(".lecture-chapter-intro");
    if (chapterIntro) fillLecturePriority(chapterIntro, selected);
    if (!get("atlas-supplements").hidden && !location.hash.startsWith("#advanced/figure/")) {
      saveStudyView();
      renderAtlasSupplements(location.hash.split("/")[1], false);
      restoreStudyView(rememberedStudyView(renderedStudyEntry));
    }
    const reactionBadge = get("reaction-view").querySelector("[data-path-priority]");
    if (reactionBadge) fillPathPriority(reactionBadge, reactionBadge.dataset.pathPriority);
    window.studySearch.updateRelatedPriorities(document, importanceData);
  }).catch(() => {});

function updateStudyDetailStars(item) {
  const { studyDetail, studyDetailFallback } = item.dataset;
  setStudyStars(item, atlasItemStars(studyDetail) ?? Number(studyDetailFallback));
}

function markStudyDetail(item, id, fallback) {
  item.dataset.studyDetail = id;
  if (fallback) item.dataset.studyDetailFallback = fallback;
  updateStudyDetailStars(item);
}

function importanceBadge(id, caption = "学習優先度") {
  const value = importanceData[id];
  const label = element("small", caption + " 未評価", "importance");
  if (!value) return label;
  const stars = value.studyStars ?? value.stars;
  label.textContent = caption + " " + "★".repeat(stars) + "☆".repeat(5 - stars);
  const details = element("details", "", "importance");
  const summary = element("summary", label.textContent);
  details.append(summary);
  const reason = window.studySearch.priorityReason(value);
  if (reason) details.append(element("p", reason));
  for (const line of window.studySearch.priorityEvidence(value)) details.append(element("p", line));
  return details;
}

const stepKey = (step, index) => step.id || `${step.reaction || "concept"}-${index + 1}`;
const stageRoute = (path, index) => `${path.id}/${stepKey(path.steps[index], index)}`;

const atlasExamSteps = new Map(Object.entries(atlasExamScope).map(([id,entry]) =>
  [id,new Set(entry.steps.split(" "))]));
// Topics with a detail page and no dedicated frame on the overview map.
// A null entry keeps the complete pathway on its regular detail page.
const additionalStudySteps = new Map(Object.entries({
  "lipid-digestion": "emulsion R02250-pancreatic-tag R02688-pancreatic-dag mixed-micelle R01368-mgat R02251-intestinal-dgat chylomicron",
  "glutamate-amino-acids": "glu-aa-arginase glu-aa-oat glu-aa-prodh glu-aa-p5c glu-aa-aldh4 glu-aa-gls glu-aa-hal glu-aa-uroc glu-aa-amdhd glu-aa-ftcd glu-aa-glud",
  "trna-aminoacylation": "trna-recognition ilers-ile-activate ilers-val-activate ilers-ile-transfer ilers-val-transfer ilers-val-edit",
  "phosphoinositide-isomer-cycles": "pip-vps34 pip-mtm-pi3p pip-sac1 pip-pikfyve pip-fig4 pip-mtmr3 pip-class-ii pip-inpp4 pip-tpip pip-pip4k pip-ocrl pip-4-phosphatases pip-ship",
  "protein-posttranslational-modifications": "ptm-phosphorylation ptm-acetylation ptm-methylation ptm-hydroxylation ptm-n-glycosylation ptm-o-glycosylation ptm-myristoylation ptm-farnesylation ptm-ubiquitination ptm-cleavage ptm-disulfide",
  "metabolic-overview": "nutrient-energy-capture nutrient-carbon-hubs nutrient-carbon-direction nutrient-essential-amino-acids nutrient-protein-turnover",
  "ubiquitin-proteasome": "ub-e1 ub-e2 ub-lys ub-linkages ub-19s-recognition ub-rpn11 ub-atpase ub-20s",
  "er-fatty-elongation": null,
  "glucose-alanine": null,
  "hif-oxygen-sensing": null,
}).map(([id, steps]) => [id, steps === null ? null : new Set(steps.split(" "))]));
const atlasExamPathways = atlasPathways.filter(path => atlasExamSteps.has(path.id));
const isAtlasExamStep = (path,index) => atlasExamSteps.get(path.id)?.has(stepKey(path.steps[index],index)) ?? false;
const examIndices = path => [...path.steps.keys()].filter(index => isAtlasExamStep(path,index));
function isAtlasSupplement(path, index) {
  if (!atlasPathways.includes(path) || isLectureReview(path.id, index >= 0 ? stageRoute(path, index) : undefined)) {
    return false;
  }
  const studySteps = atlasExamSteps.get(path.id) ?? additionalStudySteps.get(path.id);
  if (studySteps === null) return false;
  return index >= 0 ? !studySteps?.has(stepKey(path.steps[index], index)) : !studySteps;
}

function supplementStars(path, index = -1) {
  if (index < 0 && !isAtlasSupplement(path, -1)) return 1;
  const id = index >= 0 ? stageRoute(path, index) : path.id;
  const rating = importanceData[id];
  const stars = rating?.studyStars ?? rating?.stars;
  return stars === 2 ? 2 : 1;
}

function supplementRelatedLinks(links) {
  return links.filter(link => {
    const rating = importanceData[link.id];
    const stars = rating?.studyStars ?? rating?.stars;
    return stars === 1 || stars === 2;
  });
}

const atlasMapEdges = atlasEdges.filter(([, ,id,step]) => {
  if (!atlasExamSteps.has(id)) return false;
  if (step == null) return true;
  const route = atlasRoute(id,step);
  return atlasExamSteps.get(id).has(route.split("/")[1]);
});
const atlasMapKeys = new Set(atlasMapEdges.flatMap(([a,b]) => [a,b]));
const atlasMapNodes = atlasNodes.filter(([key]) => atlasMapKeys.has(key));


function element(tag, label, className) {
  const result = document.createElement(tag);
  if (label) result.textContent = label;
  if (className) result.className = className;
  return result;
}

function svgElement(tag, attrs) {
  const item = document.createElementNS(svgNS, tag);
  Object.entries(attrs).forEach(([key, value]) => item.setAttribute(key, value));
  return item;
}

const structureMeasurements = new Map();

function measureStructure(id) {
  if (atlasMolecularFormulas[id]) return;
  if (structureMeasurements.has(id)) return structureMeasurements.get(id);
  const drawing = window.structureVectors[id];
  if (!drawing?.paths.length) return;

  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  const bondLengths = new Map();
  for (const path of drawing.paths) {
    // RDKit uses commas in bond lines and spaces in the atom glyph outlines.
    const coordinates = (path.d.match(/-?(?:\d+(?:\.\d+)?|\.\d+)/g) || []).map(Number);
    for (let i = 0; i + 1 < coordinates.length; i += 2) {
      const [x, y] = [coordinates[i], coordinates[i + 1]];
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
    const bond = path.class?.match(/^bond-\d+/)?.[0];
    if (bond && coordinates.length === 4) {
      const [x1, y1, x2, y2] = coordinates;
      const length = Math.hypot(x2 - x1, y2 - y1);
      bondLengths.set(bond, Math.max(length, bondLengths.get(bond) || 0));
    }
  }
  if (!Number.isFinite(left)) return;
  const lengths = [...bondLengths.values()].sort((a, b) => a - b);
  const bounds = {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    width: right - left,
    height: bottom - top,
    // Prefer longer representative segments because labels can shorten individual bond lines.
    bond: lengths[Math.floor(lengths.length * .65)] || Math.max(bottom - top, 1) * 1.25,
  };
  structureMeasurements.set(id, bounds);
  return bounds;
}

function centerStructure(drawing, bounds, width, height) {
  drawing.setAttribute("viewBox", [bounds.x - width / 2, bounds.y - height / 2, width, height].join(" "));
}

function fitStructureBox(drawing, id, width, height, bondSize = 15) {
  const bounds = measureStructure(id);
  if (!bounds) return;
  const scale = Math.min(bondSize / bounds.bond, width / (bounds.width + 28), height / (bounds.height + 28));
  centerStructure(drawing, bounds, width / scale, height / scale);
  drawing.style.setProperty("--structure-stroke-scale", Math.max(1,.5 / scale));
}

function structureSvg(id, label, depiction) {
  const formula = atlasMolecularFormulas[id];
  if (formula && !depiction) return molecularFormulaGraphic(formula,{width:196,height:58,decorative:!label});
  const drawing = depiction || window.structureVectors[id];
  if (!drawing) return svgElement("svg", { viewBox: "0 0 390 240", "aria-hidden": "true" });
  const attrs = {viewBox:drawing.viewBox, class:"structure-drawing"};
  if (label) {
    attrs.role = "img";
    attrs["aria-label"] = label;
  } else {
    attrs["aria-hidden"] = "true";
  }
  const svg = svgElement("svg", attrs);
  for (const { style, ...properties } of drawing.paths) {
    const shape = svgElement("path", properties);
    // Existing RDKit data stores presentation properties in a CSS declaration.
    for (const declaration of (style || "").split(";").filter(Boolean)) {
      const separator = declaration.indexOf(":");
      if (separator < 0) continue;
      const property = declaration.slice(0, separator).trim();
      const value = declaration.slice(separator + 1).trim();
      shape.style.setProperty(property, property === "stroke-width"
        ? `calc(${value} * var(--structure-stroke-scale, 1))`
        : value);
    }
    svg.append(shape);
  }
  return svg;
}

function markCarbons(drawing, points) {
  if (!Array.isArray(points)) return drawing;
  const marks = svgElement("g", { class: "carbon-marks", "aria-hidden": "true" });
  for (const [cx, cy, group] of points) {
    marks.append(svgElement("circle", { cx, cy, r: 12,
      class: group === "gap" ? "carbon-mark-gap" : "carbon-mark-donor" }));
  }
  drawing.prepend(marks);
  return drawing;
}

function atlasStructure(id, x, y, width, height) {
  const formula = atlasMolecularFormulas[id];
  if (formula) return molecularFormulaGraphic(formula,{x,y,width,height,decorative:true});
  const record = data.compounds[id];
  if (!record?.image) return svgElement("g",{"aria-hidden":"true"});
  return svgElement("image", {x,y,width,height,href:record.image,
    preserveAspectRatio:"xMidYMid meet","aria-hidden":"true"});
}

const atlasMolecularFormulas = {
  C00001:"H₂O", C00007:"O₂", C00009:"Pi", C00011:"CO₂", C00013:"PPi",
  C00014:"NH₃ / NH₄⁺", C00027:"H₂O₂", C00080:"H⁺", C00282:"H₂", C00288:"HCO₃⁻",
};

const formulaScripts = {
  "₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9",
  "₊":"+","₋":"−","ₙ":"n",
  "⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9",
  "⁺":"+","⁻":"−",
};
const formulaJapaneseMetrics = document.createElement("canvas").getContext("2d");
const formulaJapaneseFont = getComputedStyle(document.documentElement).fontFamily;
const formulaJapaneseFontReady = document.fonts.load(`16px ${formulaJapaneseFont}`, "日本語")
  .catch(() => []).then(() => document.fonts.ready);

function formulaOutline(value,size) {
  const group = svgElement("g",{"data-formula-outline":value,"aria-hidden":"true"});
  let width = 0;
  for (const char of value) {
    const glyph = formulaGlyphs[formulaScripts[char] || char];
    const subscript = /[₀-₉₊₋ₙ]/u.test(char);
    const scale = size/1000 * (formulaScripts[char] ? .66 : 1);
    const offset = formulaScripts[char] ? size*(subscript ? .19 : -.38) : 0;
    if (glyph.path) {
      group.append(svgElement("path",{d:glyph.path,transform:`translate(${width} ${offset}) scale(${scale})`,
        stroke:"none"}));
    }
    width += glyph.advance*scale;
  }
  return {group,width};
}

function molecularFormulaGraphic(value,{x=0,y=0,width=260,height=82,size=24,decorative=false}={}) {
  const svg = svgElement("svg",{x,y,width,height,viewBox:`0 0 ${width} ${height}`,
    class:"molecular-formula-graphic",...(decorative ? {"aria-hidden":"true"} : {role:"img","aria-label":value})});
  const {group,width:inkWidth} = formulaOutline(value,size);
  const ratio = Math.min(1,(width-4)/inkWidth);
  group.setAttribute("transform",`translate(${(width-inkWidth*ratio)/2} ${height*.57}) scale(${ratio})`);
  svg.append(group);
  return svg;
}

// Draw chemistry symbols at the same baseline as the adjoining Japanese text.
function chemistrySvgLabel(terms,{x,y,size,anchor="start",className=""}) {
  const label = svgElement("g",{class:className,"aria-label":terms.map(({value}) => value).join("")});
  const pieces = terms.map(({value,link}) => {
    const piece = link || svgElement("g",{});
    const runs = [];
    for (const char of value.replaceAll("＋","+").replaceAll("／","/")) {
      const vector = Object.hasOwn(formulaGlyphs,formulaScripts[char] || char);
      if (runs.at(-1)?.vector === vector) runs.at(-1).value += char;
      else runs.push({vector,value:char});
    }
    const segments = runs.map(run => {
      if (run.vector) {
        const outline = formulaOutline(run.value, size);
        piece.append(outline.group);
        return outline;
      }
      const text = svgElement("text", {y:0, "font-size":size, "xml:space":"preserve"});
      text.textContent = run.value;
      piece.append(text);
      return { text };
    });
    const underline = link && svgElement("path", {class:"chemistry-label-underline", "aria-hidden":"true"});
    if (underline) piece.append(underline);
    label.append(piece);
    return { segments, underline };
  });
  const font = `${size}px ${formulaJapaneseFont}`;
  const layout = () => {
    let width = 0;
    formulaJapaneseMetrics.font = font;
    for (const {segments, underline} of pieces) {
      const start = width;
      for (const segment of segments) {
        if (segment.text) {
          segment.text.setAttribute("x", width);
          width += formulaJapaneseMetrics.measureText(segment.text.textContent).width;
        } else {
          segment.group.setAttribute("transform", `translate(${width} 0)`);
          width += segment.width;
        }
      }
      if (underline) underline.setAttribute("d", `M${start} 2 H${width}`);
    }
    label.setAttribute("transform", `translate(${x-(anchor==="middle" ? width/2 : anchor==="end" ? width : 0)} ${y})`);
  };
  layout();
  if (!document.fonts.check(font, "日本語")) formulaJapaneseFontReady.then(layout);
  return label;
}

function atlasCompoundMarkup({id,label,x,y,core=false,ring=false,compact=false,inlineStructure=false,linked=true,highlighted=false}) {
  const route = linked && compoundRoute(id);
  const group = route
    ? svgElement("a",{href:"#"+route,class:"atlas-compound-link","aria-label":label})
    : svgElement("g",{});
  const half = compact ? 56 : ring ? 58 : 73;
  const imageHeight = compact || ring ? 72 : 88;
  const pepLabel = label === atlasPepLabel;
  const needsWiderName = pepLabel || core && id === "C00014";
  const maxLabelWidth = needsWiderName ? 212 : compact ? 168 : core && label.length < 13 ? 176 : 226;
  const textWidth = [...label].reduce((width,char) => width+(char.charCodeAt(0)<128 ? 9 : 17),0);
  const labelWidth = highlighted ? Math.min(maxLabelWidth,Math.max(2*half+4,textWidth+8)) : maxLabelWidth;
  const labelTop = y+(ring ? 28 : 36);
  const isGlucan = id === "C00182";
  const structureId = isGlucan ? glucanEndModels.get("(n)")[0] : id;
  const imageTop = y-(compact || ring ? 45 : 54);
  const frameTop = highlighted
    ? (data.compounds[structureId]?.image ? imageTop : labelTop-3) : y-55;
  const labelHeight = highlighted && textWidth+4<=labelWidth && !isGlucan ? 22 : 40;
  const name = svgElement("foreignObject",{
    x:x-labelWidth/2,y:labelTop,width:labelWidth,height:labelHeight,
  });
  const caption = element("div",pepLabel ? label.slice(0,label.indexOf("（")) : label,"atlas-compound-name");
  if (pepLabel) caption.append(document.createElement("br"),label.slice(label.indexOf("（")));
  name.append(caption);
  const focus = svgElement("rect",{x:x-labelWidth/2,y:frameTop,width:labelWidth,
    height:labelTop+labelHeight-frameTop,rx:8,
    class:highlighted ? "atlas-compound-target atlas-key-compound-frame" : "atlas-compound-target",
    "aria-hidden":"true"});
  const drawInline = () => {
    const drawing = structureSvg(structureId);
    for (const [key,value] of Object.entries({x:x-half,y:imageTop,width:2*half,height:imageHeight})) {
      drawing.setAttribute(key,value);
    }
    return drawing;
  };
  const hasVector = () => window.structureVectors?.[structureId]?.paths.length;
  const formula = atlasMolecularFormulas[id];
  const structure = formula ? molecularFormulaGraphic(formula,{x:x-half,y:y-29,width:2*half,height:40,decorative:linked})
    : inlineStructure && hasVector() ? drawInline()
    : atlasStructure(structureId,x-half,imageTop,2*half,imageHeight);
  if (inlineStructure && structure.localName==="image") {
    structure.addEventListener("error",() => {
      loadDetailVectors().then(() => {
        if (hasVector()) structure.replaceWith(drawInline());
      }).catch(() => {});
    },{once:true});
  }
  if (isGlucan) name.firstChild.append(element("small","鎖末端の例","atlas-glucan-note"));
  group.append(focus,structure,name);
  return group;
}

const atlasAmbient = new Set(["C00001","C00007","C00011","C00080","C00288"]);
const atlasGlycolysisPartners = new Set(["C00001","C00080"]);
const atlasShowPartner = (pathId,id) => !atlasAmbient.has(id) ||
  (pathId === "gly" && atlasGlycolysisPartners.has(id));
// Free carriers and leaving groups stay beside their own reaction. Their
// conjugates (such as acetyl-CoA and acyl-ACP) can connect pathway steps.
const atlasAccessoryPartners = new Set(["C00009","C00010","C00013","C00072","C00229","C00268","C00272","C05422"]);
const atlasLocalPartner = id => commonPartners.has(id) || atlasAccessoryPartners.has(id);

function atlasBackbone(ids) {
  const principal = ids.filter(id => !atlasLocalPartner(id));
  if (principal.length) return [...new Set(principal)];
  // ATP and AMP, for example, are the principal species in cAMP synthesis
  // and adenine salvage. A phosphate leaving group is still a side branch.
  return [...new Set(ids.filter(id => !atlasAccessoryPartners.has(id)))];
}

const mapCofactors = {
  C00010:["CoA","補酵素A","coenzyme A"],
  C00003:["NAD⁺","ニコチンアミドアデニンジヌクレオチド（酸化型）","nicotinamide adenine dinucleotide"],
  C00004:["NADH","ニコチンアミドアデニンジヌクレオチド（還元型）","reduced nicotinamide adenine dinucleotide"],
  C00002:["ATP","アデノシン三リン酸","adenosine triphosphate"],
  C00075:["UTP","ウリジン三リン酸","uridine triphosphate"],
  C00125:["Cyt c（酸化型）","シトクロムc（酸化型）","ferricytochrome c"],
  C00126:["Cyt c（還元型）","シトクロムc（還元型）","ferrocytochrome c"],
  C00008:["ADP","アデノシン二リン酸","adenosine diphosphate"],
  C00020:["AMP","アデノシン一リン酸","adenosine monophosphate"],
  C00044:["GTP","グアノシン三リン酸","guanosine triphosphate"],
  C00035:["GDP","グアノシン二リン酸","guanosine diphosphate"],
  C00016:["FAD","フラビンアデニンジヌクレオチド","flavin adenine dinucleotide"],
  C01352:["FADH₂","フラビンアデニンジヌクレオチド（還元型）","reduced flavin adenine dinucleotide"],
  C00009:["Pi","無機リン酸","inorganic phosphate"],
  C00013:["PPi","無機二リン酸（ピロリン酸）","inorganic pyrophosphate"],
  C00001:["H₂O","水","water"],
  C00007:["O₂","酸素分子","molecular oxygen"],
  C00011:["CO₂","二酸化炭素","carbon dioxide"],
  C00288:["HCO₃⁻","炭酸水素イオン","bicarbonate"],
  C00006:["NADP⁺","ニコチンアミドアデニンジヌクレオチドリン酸（酸化型）","nicotinamide adenine dinucleotide phosphate"],
  C00005:["NADPH","ニコチンアミドアデニンジヌクレオチドリン酸（還元型）","reduced nicotinamide adenine dinucleotide phosphate"],
  C00399:["Q","ユビキノン（酸化型の補酵素Q）","ubiquinone"],
  C00390:["QH₂","ユビキノール（還元型の補酵素Q）","ubiquinol"],
  C00229:["ACP","アシル基運搬タンパク質","acyl carrier protein"],
  C00342:["還元型Trx","還元型チオレドキシン","reduced thioredoxin"],
  C00343:["酸化型Trx","酸化型チオレドキシン","oxidized thioredoxin"],
  C00272:["BH₄","テトラヒドロビオプテリン","tetrahydrobiopterin"],
  C00268:["BH₂","ジヒドロビオプテリン","dihydrobiopterin"],
  C00101:["THF","テトラヒドロ葉酸","tetrahydrofolate"],
  C00415:["DHF","ジヒドロ葉酸","dihydrofolate"],
  C00143:["5,10-メチレンTHF","5,10-メチレンテトラヒドロ葉酸","5,10-methylenetetrahydrofolate"],
};

const specificCofactorRoles = {
  "gly/R01061-6": {
    C00009:"無機リン酸（Pi）が、酵素上の中間体と反応する。このリン酸基は、生成する1,3-ビスホスホグリセリン酸の1位に入る。",
  },
  "neo/R00303-4": {
    C00009:"グルコース6-リン酸を加水分解すると、6位のリン酸基が無機リン酸（Pi）として外れる。",
  },
  "neo/R00762-3": {
    C00009:"フルクトース1,6-ビスリン酸を加水分解すると、1位のリン酸基が無機リン酸（Pi）として外れる。",
  },
  "glycogen/R06050-4": {
    C00009:"無機リン酸（Pi）がグリコーゲン末端の結合を切る反応に使われ、外れたグルコースに付いてグルコース1-リン酸になる。",
  },
  "ox/concept-1": {
    C00004:"NADHが複合体Iに電子2個を渡してNAD⁺に戻る。電子は複合体Iを経てユビキノン（Q）に渡る。",
    C00003:"複合体Iに電子を渡したNADHが酸化され、NAD⁺として再生される。",
  },
  "pdh/R00209-1": {
    C00010:"遊離CoAがピルビン酸の酸化的脱炭酸で生じたアセチル基を受け取り、アセチルCoAになる。",
  },
  "isoleucine-valine-degradation/ile-thiolase": {
    C00010:"遊離CoAを基質にチオラーゼが炭素鎖を切断し、アセチルCoAとプロピオニルCoAが1分子ずつ生じる。",
  },
  "ox/concept-4": {
    C00007:"酸素は呼吸鎖の最終電子受容体である。複合体IVで電子とプロトンを受け取って水になる。",
    C00001:"複合体IVで酸素が電子とプロトンを受け取ってできる生成物である。",
  },
  "ox/concept-3": {
    C00390:"QH₂は複合体IIIで酸化され、電子を渡す。Qサイクルを経てユビキノン（Q）に戻る。",
    C00399:"ユビキノール（QH₂）が酸化されて生じる、酸化型の補酵素Qである。",
  },
  "gly/R01786-1": {
    C00002:"ATPが末端のリン酸基をグルコースの6位に渡し、グルコース6-リン酸を作る。",
    C00008:"リン酸基をグルコースに1個渡したATPが、ADPになる。",
  },
  "gly/R00756-3": {
    C00002:"ATPが末端のリン酸基をフルクトース6-リン酸の1位に渡し、フルクトース1,6-ビスリン酸を作る。",
    C00008:"リン酸基をフルクトース6-リン酸に1個渡したATPが、ADPになる。",
  },
  "gly/R01512-7": {
    C00008:"ADPが1,3-ビスホスホグリセリン酸からリン酸基を受け取り、ATPになる。",
    C00002:"1,3-ビスホスホグリセリン酸のリン酸基がADPに移り、ATPが生じる。",
  },
  "gly/R00200-10": {
    C00008:"ADPがホスホエノールピルビン酸（PEP）からリン酸基を受け取り、ATPになる。",
    C00002:"ホスホエノールピルビン酸（PEP）のリン酸基がADPに移り、ATPが生じる。",
  },
  "ox/concept-5": {
    C00009:"ATP合成酵素が無機リン酸（Pi）をADPと結合させる。そのリン酸基は生成したATPの末端に入る。",
    C00008:"ADPが無機リン酸と結合する基質である。ATP合成酵素は膜を横切るH⁺の流れを利用して、この反応を進める。",
    C00002:"ATP合成酵素がH⁺の流れを利用し、ADPと無機リン酸からATPを作る。",
  },
  "beta/R01280-1": {
    C00002:"ATPが脂肪酸にAMP部分を渡し、アシルAMPを作って脂肪酸を活性化する。このとき二リン酸も外れる。",
    C00020:"CoAがアシルAMPからアシル基を受け取ると、アシルCoAができ、AMPが放出される。",
    C00013:"脂肪酸にATPのAMP部分が移る段階で二リン酸（PPi）が外れる。PPiの加水分解は脂肪酸の活性化を進みやすくする。",
  },
  "beta/R01279-2": {
    C00016:"酵素に結合したFADがアシルCoAから電子を受け取り、炭素鎖のα位とβ位の間にtrans二重結合ができる。",
    C01352:"酵素に結合したFADが還元された形である。次に電子を電子伝達フラボタンパク質（ETF）へ渡し、FADに戻る。",
  },
  tca: {
    C00024:"アセチルCoAがオキサロ酢酸にアセチル基を渡し、クエン酸を作る。回路1周あたり1分子を消費する。",
    C00003:"イソクエン酸、α-ケトグルタル酸、リンゴ酸を酸化する3段階で、それぞれNAD⁺が電子を受け取る。",
    C00004:"イソクエン酸、α-ケトグルタル酸、リンゴ酸を酸化する3段階で、NADHが1分子ずつ生じる。",
    C00009:"サクシニルCoAシンテターゼがADPまたはGDPをリン酸化するときに、無機リン酸を1分子使う。",
    C00010:"クエン酸合成とコハク酸生成で遊離CoAが1分子ずつ生じる。α-ケトグルタル酸の酸化で1分子を使うため、正味の生成は1分子である。",
  },
  "tca/R02164-7": {
    C00016:"コハク酸デヒドロゲナーゼ（複合体II）に結合したFADが、コハク酸の酸化で電子を受け取る。コハク酸はフマル酸になる。",
    C01352:"酵素に結合したFADが一時的に還元された形である。電子は複合体II内の鉄硫黄中心を経てユビキノン（Q）に渡り、QH₂が生じる。",
  },
  "tca/R00432-6": {
    C00035:"サクシニルCoAのチオエステル結合に由来するエネルギーを使い、GDPがリン酸化されてGTPになる。",
    C00044:"GTP型サクシニルCoAシンテターゼが、サクシニルCoAをコハク酸に変えるのと共役してGDPからGTPを作る。",
  },
  "tca/tca-scs-atp": {
    C00008:"ATP型サクシニルCoAシンテターゼが、サクシニルCoAのチオエステル結合に由来するエネルギーを使い、ADPをリン酸化する。",
    C00002:"ATP型サクシニルCoAシンテターゼが、サクシニルCoAをコハク酸に変えるのと共役してADPからATPを作る。",
  },
  "neo/R00431-2": {
    C00044:"GTPがリン酸基を供給する。オキサロ酢酸の脱炭酸と共役して、ホスホエノールピルビン酸（PEP）ができる。",
    C00035:"ホスホエノールピルビン酸（PEP）の生成にリン酸基を供給したGTPが、GDPになる。",
  },
};

const participantAliases = {"pubchem-5281915":"C00399","pubchem-9962735":"C00390"};

function participantDetails(id) {
  if (id === "C00080") return undefined;
  const record = compoundCatalog[id];
  if (!record) return undefined;
  return mapCofactors[participantAliases[id] || id] ||
    [atlasSideText({compound:id,count:"1"}),termName({compound:id}),record.name];
}

function markCofactorLink(link, id, side, route) {
  link.setAttribute("data-cofactor", id);
  if (route) link.setAttribute("data-cofactor-route", route);
  link.setAttribute("data-cofactor-side", side);
  return link;
}

function cofactorLabelTerm(value, id, side, route) {
  const details = route && participantDetails(id);
  if (!details) return {value};
  const link = svgElement("a", {href:"#"+compoundRoute(id), class:"atlas-cofactor-link",
    "aria-label":details[0]+"の詳細"});
  return {value, link:markCofactorLink(link, id, side, route)};
}

function appendAtlasPartners(group,inputs,outputs,junction,tangent,normal,options={}) {
  const point = (along,away) => junction.map((v,i) => v+tangent[i]*along+normal[i]*away);
  const horizontal = Math.abs(normal[0]) < .5;
  const inputText = inputs.map(atlasSideText).join(" + ");
  const outputText = outputs.map(atlasSideText).join(" + ");
  const spread = options.partnerSpread ?? (horizontal ? Math.max(24,(inputText.length+outputText.length)*4+4) : 16);
  const reach = options.partnerReach ?? (horizontal ? 28 : 48);
  const inputNudge = options.partnerInputNudge ?? [0,0];
  const inputPoint = (along,away) => point(along,away).map((value,index) => value+inputNudge[index]);
  const entry = inputPoint(-spread,reach);
  const exit = point(spread,reach);
  const tangentToTrunk = options.partnerContactGap !== undefined;
  const gap = inputText && outputText ? (options.partnerContactGap ?? 0) : 0;
  const merge = point(-gap/2,0);
  const split = point(gap/2,0);
  // Bias the handle toward the branch side so curved main arrows do not
  // cross a cofactor line immediately before or after the junction.
  const inputControl = point(-gap/2-spread*.45,tangentToTrunk ? 0 : 4);
  const outputControl = point(gap/2+spread*.45,tangentToTrunk ? 0 : 4);
  let d = inputText ? `M${entry} C${inputPoint(-spread,reach*.45)} ${inputControl} ${merge}` : `M${junction}`;
  if (gap) d += ` L${split}`;
  if (outputText) d += ` C${outputControl} ${point(spread,reach*.45)} ${exit}`;
  const curve = svgElement("path",{d,class:"atlas-side-arrow","aria-hidden":"true"});
  if (outputText) curve.setAttribute("marker-end",options.partnerMarker ?? "url(#atlas-network-arrow)");
  group.append(curve);
  for (const [terms,along,side] of [[inputs,-spread,"input"],[outputs,spread,"output"]]) {
    if (!terms.length) continue;
    const [endX,endY] = side === "input" ? entry : exit;
    const outward = horizontal && options.partnerLabelsOutward ? Math.sign(along*tangent[0]) : 0;
    const anchor = horizontal
      ? (outward < 0 ? "end" : outward > 0 ? "start" : "middle")
      : (normal[0] < 0 ? "end" : "start");
    const x = endX + (horizontal ? outward*6 : 12*Math.sign(normal[0]));
    const y = endY + (horizontal ? normal[1]>0 ? 20 : -9 : 4);
    const parts = [];
    terms.forEach((term,index) => {
      if (index) parts.push({value:" + "});
      parts.push(cofactorLabelTerm(atlasSideText(term),term.compound,side,options.route));
    });
    if (options.showPartnerRoles) parts.push({value:side === "input" ? "を消費" : "を生成"});
    group.append(chemistrySvgLabel(parts,{x,y,size:14,anchor,className:"atlas-branch-name"}));
  }
}

function atlasStraightPathPoints(d) {
  if (!/^[MLHV\d.,eE+\-\s]+$/.test(d)) return [];
  const points = [];
  let x = 0, y = 0;
  for (const [,command,coordinates] of d.matchAll(/([MLHV])([^MLHV]+)/g)) {
    const [u,v] = coordinates.trim().split(/[\s,]+/).map(Number);
    x = command==="V" ? x : u;
    y = command==="H" ? y : command==="V" ? u : v;
    if (points.at(-1)?.[0]!==x || points.at(-1)?.[1]!==y) points.push([x,y]);
  }
  return points;
}

function atlasCurveBranch(d,incoming,tangent,onTrunk) {
  const points = atlasStraightPathPoints(d);
  if (points.length<2) return {d};
  const index = incoming ? points.length-1 : 0;
  const origin = points[index];
  const neighbor = points[incoming ? index-1 : 1];
  const delta = neighbor.map((value,i) => value-origin[i]);
  const length = Math.hypot(...delta);
  if (length<2) return {d};
  const point = (vector,distance) => origin.map((value,i) => value+vector[i]*distance);
  const flow = incoming ? -1 : 1;
  const branch = delta.map(value => value/length);
  const alignment = flow*(branch[0]*tangent[0]+branch[1]*tangent[1]);
  // Give branches that turn across the reaction more room to change direction.
  const reach = Math.min(length,onTrunk ? 112 : 48);
  const offset = -flow*reach*(onTrunk ? .22+.28*(1-alignment) : .38);
  const join = onTrunk ? onTrunk(offset) : point(tangent,offset);
  const tip = point(branch,reach);
  if (onTrunk) {
    const ahead = onTrunk(offset+.5);
    const behind = onTrunk(offset-.5);
    const direction = ahead.map((value,i) => value-behind[i]);
    const magnitude = Math.hypot(...direction);
    if (magnitude) tangent = direction.map(value => value/magnitude);
  }
  const handle = Math.hypot(tip[0]-join[0],tip[1]-join[1])*.32;
  const branchControl = point(branch,reach-Math.min(handle,reach*.45));
  const trunkControl = join.map((value,i) =>
    value+tangent[i]*flow*handle);
  if (incoming) {
    const lines = points.slice(0,-1).map((p,i) => (i ? "L" : "M")+p).join(" ");
    const approach = reach<length ? ` L${tip}` : "";
    return {d:`${lines}${approach} C${branchControl} ${trunkControl} ${join}`,offset};
  }
  const tail = points.slice(reach<length ? 1 : 2).map(p => ` L${p}`).join("");
  return {d:`M${join} C${trunkControl} ${branchControl} ${tip}${tail}`,offset};
}

function drawAtlasLeader(layer,boxes,arrow,occupied,frames,branches) {
  const total = arrow.getTotalLength();
  let best;
  const crosses = (x,y,point,gap) => {
    const near = ({left,right,top,bottom},padding) =>
      Math.min(x,point.x)<=right+padding && Math.max(x,point.x)>=left-padding &&
      Math.min(y,point.y)<=bottom+padding && Math.max(y,point.y)>=top-padding;
    const text = occupied.filter(box => near(box,2));
    const strokes = branches.filter(box => near(box,0));
    const steps = Math.ceil(gap/(strokes.length ? 1 : 3));
    for (let i=0;i<=steps;i++) {
      const ax = x + (point.x-x)*i/steps;
      const ay = y + (point.y-y)*i/steps;
      if (text.some(({left,right,top,bottom}) =>
        ax>=left-2 && ax<=right+2 && ay>=top-2 && ay<=bottom+2)) return true;
      if (strokes.some(({path,left,right,top,bottom}) =>
        ax>=left && ax<=right && ay>=top && ay<=bottom &&
        path.isPointInStroke(new DOMPoint(ax,ay)))) return true;
    }
    return false;
  };
  function findLeader({left,right,top,bottom}, fine) {
    const owners = frames.filter(frame => frame.x<=left && frame.x+frame.width>=right &&
      frame.y<=top && frame.y+frame.height>=bottom);
    const margin = fine ? Math.min(8,total*.15) : total*.15;
    const samples = fine ? Math.ceil((total-2*margin)/4) : 14;
    for (let step=0; step<=samples; step++) {
      const point = arrow.getPointAtLength(margin+(total-2*margin)*step/samples);
      const x = Math.max(left-6,Math.min(right+6,point.x));
      const y = Math.max(top-6,Math.min(bottom+6,point.y));
      if (!owners.some(frame => Math.min(x,point.x)>=frame.x+2 &&
          Math.max(x,point.x)<=frame.x+frame.width-2 && Math.min(y,point.y)>=frame.y+2 &&
          Math.max(y,point.y)<=frame.y+frame.height-2)) continue;
      const gap = Math.hypot(x-point.x,y-point.y);
      if (gap < (fine ? 4 : 8) || gap > (fine ? 120 : 100) || (best && gap >= best.gap)) continue;
      if (!crosses(x,y,point,gap)) best = {x,y,point,gap};
    }
  }
  for (const box of boxes) findLeader(box,false);
  if (!best) for (const box of boxes) findLeader(box,true);
  if (!best) return;
  const {x,y,point} = best;
  const leader = svgElement("path",{d:`M${x},${y} L${point.x},${point.y}`,class:"atlas-label-leader",
    "data-leader-for":arrow.dataset.chemicalRoute});
  markAtlasStudyItem(leader, ...arrow.dataset.atlasStudyPaths.split(" "));
  layer.append(leader);
}

function drawAtlasOverviewDiagrams(svg, supplement) {
  function label(x,y,value,className,anchor="start") {
    const text = svgElement("text",{x,y,class:className,"text-anchor":anchor});
    text.textContent = value;
    return text;
  }
  function diagram(id,title,x,y) {
    if (!atlasExamSteps.has(id)) return;
    const group = svgElement("g",{class:"atlas-overview-diagram",role:"group","aria-label":title,
      "data-topic":id});
    group.append(atlasOverviewLink(label(x,y,title,"atlas-summary-title"),title,id));
    svg.append(group);
    return group;
  }
  function arrow(d,reversible=false) {
    const path = svgElement("path",{d,class:"atlas-overview-arrow","aria-hidden":"true",
      "marker-end":"url(#atlas-network-arrow)"});
    if (reversible) path.setAttribute("marker-start","url(#atlas-network-arrow)");
    return path;
  }
  function reactionLink(route,caption,x,y) {
    const lines = caption.split("\n");
    const link = svgElement("a",{href:"#"+figureReactionRoute(route),class:"atlas-overview-reaction","aria-label":lines.join(""),
      "data-atlas-route":route});
    const text = label(x,y,"","atlas-overview-label","middle");
    lines.forEach((line,index) => {
      const row = svgElement("tspan",{x,y:y+(index-lines.length+1)*19});
      row.textContent = line;
      text.append(row);
    });
    link.append(text);
    return link;
  }
  function pathwayCase(x,y,width,height,caption,state,priorityPath,stateRoute) {
    const panel = svgElement("g",{transform:`translate(${x} ${y})`,class:"atlas-overview-case",
      role:"group","aria-label":[state,caption].filter(Boolean).join("・")});
    if (state) panel.dataset.state = state;
    panel.append(svgElement("rect",{width,height,rx:10,class:"atlas-overview-case-frame"}),
      svgElement("path",{d:`M24 53 H${width-24}`,class:"atlas-overview-case-divider"}));
    if (state) panel.append(stateRoute ? reactionLink(stateRoute,state,51,35)
      : label(24,35,state,"atlas-overview-state"));
    panel.append(atlasOverviewLink(
      label(state ? 117 : 24,35,caption,"atlas-overview-caption"),caption,priorityPath));
    return panel;
  }

  const fedLayout = atlasFedLayout;
  const fed = !supplement && diagram("control","摂食・絶食時の血糖調節",fedLayout.x,fedLayout.top-30);
  let fedTop = fedLayout.top;
  if (fed) for (const row of atlasFedFastedRows) {
    const {state,label:caption,priorityPath,compounds,reactions,continuation,stateRoute,uptake} = row;
    const panelHeight = fedLayout.height+(continuation ? 18 : 0);
    const panel = pathwayCase(fedLayout.x,fedTop,fedLayout.width,panelHeight,caption,state,priorityPath,stateRoute);
    if (uptake) {
      panel.append(label(512,39,"血中グルコース","atlas-overview-state","middle"),
        arrow("M587 32 H666"),
        reactionLink(uptake,"GLUT4",626,22),
        label(745,39,"筋・脂肪細胞","atlas-overview-state","middle"));
    }
    const {y} = atlasFedCompoundLayout;
    const occurrences = atlasFedOccurrences.get(row);
    const position = index => occurrences[index].x-atlasGraph.coreLeft-fedLayout.x;
    const arrowPort = index => {
      const {id} = occurrences[index];
      return id === "C00074" ? 108 : atlasHighlightedCompounds.has(id) ? 88 : 65;
    };
    reactions.forEach(([route,name,reversible],index) => {
      const x = position(index);
      const labelX = (x+position(index+1))/2;
      const labelY = y-53;
      panel.append(arrow(`M${x+arrowPort(index)} ${y} H${position(index+1)-arrowPort(index+1)}`,reversible),
        svgElement("path",{d:`M${labelX} ${labelY+8} V${y}`,
          class:"atlas-label-leader","aria-hidden":"true"}),
        reactionLink(route,name,labelX,labelY));
    });
    for (const occurrence of occurrences) {
      const {id,label,x} = occurrence;
      const compound = atlasCompoundMarkup({id,label,x:x-atlasGraph.coreLeft-fedLayout.x,y,
        compact:true,highlighted:atlasHighlightedCompounds.has(id)});
      compound.dataset.compoundId = id;
      compound.dataset.atlasOccurrence = occurrence.occurrence;
      panel.append(compound);
    }
    if (continuation) {
      const pepX = position(compounds.length-1);
      const arrowX = pepX-101;
      const continuationArrow = arrow(`M${arrowX-24} ${y+88} H${arrowX+4}`);
      continuationArrow.classList.add("atlas-summary-arrow");
      const continuationLink = atlasRatedLink("map/"+continuation,"PEPからグルコースへ",
        continuation,arrowX+12,y+94);
      continuationLink.classList.add("atlas-overview-continuation");
      panel.append(continuationArrow,continuationLink);
    }
    for (const item of panel.children) {
      if (!item.querySelector("[data-heading-priority], [data-related-priority]")) {
        markAtlasStudyItem(item, priorityPath);
      }
    }
    fed.append(panel);
    fedTop += panelHeight+fedLayout.gap;
  }

  if (supplement) {
    const {id,title,sections=[],boundaries=[],arrows,nodes,labels=[],links=[]} = supplement;
    const group = svgElement("g",{class:"atlas-overview-diagram",role:"group","aria-label":title,"data-topic":id});
    for (const [x,y,caption] of sections) {
      group.append(label(x,y,caption,"atlas-overview-state"));
    }
    for (const [d,x,y,name] of boundaries) {
      group.append(svgElement("path",{d,class:"atlas-overview-membrane","aria-hidden":"true"}),
        label(x,y,name,"atlas-overview-state","middle"));
    }
    for (const [d,x,y,name,route,options={}] of arrows) {
      const path = arrow(d);
      path.dataset.panelArrow = options.summary ? "summary" : options.transport ? "transport"
        : options.signal ? "signal" : "reaction";
      if (options.summary || options.transport) path.classList.add("atlas-summary-arrow");
      if (options.signal) path.classList.add("atlas-cell-signal");
      group.append(path);
      const length = path.getTotalLength();
      const along = length*(options.partnerAt ?? .5);
      const junction = path.getPointAtLength(along);
      if (options.inputs || options.outputs) {
        const before = path.getPointAtLength(along-1);
        const after = path.getPointAtLength(along+1);
        const span = Math.hypot(after.x-before.x,after.y-before.y);
        const tangent = [(after.x-before.x)/span,(after.y-before.y)/span];
        const sign = options.partnerSide ?? 1;
        const terms = entries => (entries || []).map(entry =>
          typeof entry === "string" ? {compound:entry,count:"1"} : {count:"1",...entry});
        appendAtlasPartners(group,terms(options.inputs),terms(options.outputs),
          [junction.x,junction.y],tangent,[-tangent[1]*sign,tangent[0]*sign],
          {route,partnerReach:options.partnerReach ?? 88,partnerSpread:options.partnerSpread ?? 48,
            partnerLabelsOutward:options.partnerLabelsOutward});
      }
      if (name) {
        const lines = name.split("\n");
        const linkX = options.transport ? junction.x : x;
        const linkY = options.transport ? junction.y + 5 - 10 * (lines.length - 1) : y;
        const link = reactionLink(route,name,linkX,linkY);
        link.classList.add("atlas-overview-detail");
        if (options.summary || options.transport) {
          const width = Math.max(...lines.map(line =>
            [...line].reduce((sum,char) => sum+(char.charCodeAt(0)<128 ? 10 : 18),16)));
          link.prepend(svgElement("rect",{x:linkX-width/2,y:linkY-15,width,height:23+20*(lines.length-1),class:"atlas-overview-summary-bg",
            "aria-hidden":"true"}));
        } else {
          let point = junction;
          for (let offset = 0; offset <= length; offset += 8) {
            const candidate = path.getPointAtLength(offset);
            if (Math.hypot(candidate.x-x,candidate.y-y)<Math.hypot(point.x-x,point.y-y)) point = candidate;
          }
          group.append(svgElement("path",{d:`M${x} ${y+6} L${point.x} ${point.y}`,
            class:"atlas-label-leader","aria-hidden":"true"}));
        }
        group.append(link);
      }
    }
    for (const [x,y,name,compoundId] of nodes) {
      const compound = atlasCompoundMarkup({id:compoundId,label:name,x,y,compact:true,
        highlighted:atlasHighlightedCompounds.has(compoundId)});
      compound.dataset.compoundId = compoundId;
      group.append(compound);
    }
    for (const [x,y,name] of labels) {
      group.append(chemistrySvgLabel([{value:name}],{x,y,size:18,anchor:"middle",className:"atlas-overview-state"}));
    }
    for (const [x,y,name,href] of links) {
      const link = reactionLink(href.slice(1),name,x,y);
      link.classList.add("atlas-overview-detail");
      group.append(link);
    }
    svg.append(group);
    return;
  }
  const amines = reactionLink("biogenic-amines","その他の生理活性アミン",-2,3309);
  markAtlasStudyItem(amines, "biogenic-amines");
  amines.classList.add("atlas-overview-detail");
  svg.append(amines);
}

function atlasRatedLink(route,label,priority,x,y,anchor="start") {
  const link = svgElement("a",{href:"#"+figureReactionRoute(route),
    class:"atlas-overview-reaction atlas-overview-detail","aria-label":label});
  const text = svgElement("text",{x,y,"text-anchor":anchor,class:"atlas-overview-label"});
  text.textContent = label;
  return atlasRatedLabel(text,link,"data-related-priority",[priority]);
}

function atlasFrameHeading(id,label,x,y) {
  const title = svgElement("text",{x,y,class:"atlas-heading","data-topic":id});
  title.textContent = label;
  return atlasOverviewLink(title,label,...(id === "gly" ? [id,"neo"] : [id]));
}

function atlasOverviewLink(title,label,...priorities) {
  const id = pathwayOverviewByTitle.get(label);
  const link = id ? svgElement("a",{href:"#pathway/"+id,class:"atlas-frame-link","aria-label":label+"の解説"}) : null;
  if (link) title.classList.add("atlas-frame-label");
  return atlasRatedLabel(title,link,"data-heading-priority",priorities);
}

function atlasRatedLabel(text,link,priorityAttribute,priorities) {
  const anchor = text.getAttribute("text-anchor") || "start";
  const group = svgElement("g",{class:"atlas-rated-label","data-label-anchor":anchor});
  text.setAttribute("text-anchor","start");
  if (link) {
    link.append(svgElement("rect",{class:"atlas-rated-link-hit","aria-hidden":"true"}),text);
  }
  group.append(link || text);
  for (const id of priorities) {
    const badge = svgElement("text",{y:text.getAttribute("y"),class:"atlas-heading-stars",[priorityAttribute]:id});
    group.append(badge);
  }
  return group;
}

function positionAtlasRatedLabels() {
  if (get("overview").hidden) return;
  function setRect(rect,x,y,width,height) {
    rect.setAttribute("x",x);
    rect.setAttribute("y",y);
    rect.setAttribute("width",width);
    rect.setAttribute("height",height);
  }
  for (const group of get("diagram").querySelectorAll(".atlas-rated-label")) {
    const text = group.querySelector("text");
    const {x,y,width,height} = text.getBBox();
    const hit = group.querySelector(".atlas-rated-link-hit");
    if (hit) setRect(hit,x,y,width,height);
    let right = x + width;
    for (const badge of group.querySelectorAll(".atlas-heading-stars[data-stars]")) {
      badge.setAttribute("x",right+10);
      const bounds = badge.getBBox();
      right = bounds.x + bounds.width;
      if (badge.dataset.stars !== "5") continue;
      if (!badge.starBackground) {
        badge.starBackground = svgElement("rect",{rx:4,class:"atlas-star-background","aria-hidden":"true"});
        group.insertBefore(badge.starBackground,badge);
      }
      setRect(badge.starBackground,bounds.x-3,bounds.y,bounds.width+6,bounds.height);
    }
    const anchor = group.dataset.labelAnchor;
    if (anchor !== "start") {
      const offset = (right-x) / (anchor === "middle" ? 2 : 1);
      group.setAttribute("transform",`translate(${-offset} 0)`);
    }
  }
}

function atlasCitrateBalance() {
  const [x,y] = atlasCitrateRing.center;
  const balance = svgElement("g",{class:"atlas-citrate-balance",transform:`translate(${x-119} ${y-43})`});
  const title = svgElement("text",{x:119,y:16,"text-anchor":"middle",class:"atlas-balance-heading"});
  title.textContent = "1周あたりの分子数";
  balance.append(title);
  const sides = [
    ["消費",[["アセチルCoA",1],["NAD⁺",3],["FAD",1],["ADP／GDP",1],["Pi",1],["H₂O",2]]],
    ["生成",[["CO₂",2],["NADH",3],["FADH₂",1],["ATP／GTP",1],["CoA",1],["H⁺",2]]],
  ];
  const rolesByCompound = {
    アセチルCoA:["C00024","tca"], "NAD⁺":["C00003","tca"], NADH:["C00004","tca"],
    Pi:["C00009","tca"], CoA:["C00010","tca"],
    FAD:["C00016","tca/R02164-7"], "FADH₂":["C01352","tca/R02164-7"],
    ADP:["C00008","tca/tca-scs-atp"], ATP:["C00002","tca/tca-scs-atp"],
    GDP:["C00035","tca/R00432-6"], GTP:["C00044","tca/R00432-6"],
  };
  for (const [index,[heading,rows]] of sides.entries()) {
    const side = svgElement("g",{class:"atlas-balance-side","data-balance-role":heading,
      transform:`translate(${index*124} 28)`});
    const background = svgElement("rect",{width:114,height:150,rx:6});
    const header = svgElement("text",{x:9,y:22,class:"atlas-balance-heading"});
    header.textContent = heading;
    side.append(background,header,svgElement("line",{x1:9,x2:106,y1:30,y2:30}));
    for (const [row,[compound,count]] of rows.entries()) {
      const y = 48+row*18;
      const parts = [];
      const number = svgElement("text",{x:106,y,"text-anchor":"end",class:"atlas-balance-count"});
      for (const [termIndex,term] of compound.split("／").entries()) {
        if (termIndex) parts.push({value:"/"});
        const [id,route] = rolesByCompound[term] || [];
        parts.push(cofactorLabelTerm(term,id,index === 0 ? "input" : "output",route));
      }
      number.textContent = count;
      side.append(chemistrySvgLabel(parts,{x:9,y,size:13}),number);
    }
    balance.append(side);
  }
  return balance;
}

function atlasRelatedMarkup({id,x,y,items,stacked=false}) {
  const group = element("div","","atlas-related");
  if (stacked) group.classList.add("atlas-related-stacked");
  group.dataset.relatedTo = id;
  group.setAttribute("role","group");
  group.setAttribute("aria-label","関連項目");
  group.style.left = x + "px";
  group.style.top = y + "px";
  group.append(element("span","関連項目","atlas-related-heading"));
  for (const [path,step,label,destination] of items) {
    const item = element("span","","atlas-related-item");
    const target = atlasRoute(path,step);
    const route = destination === "figure" ? "advanced/figure/"+path : target;
    const link = element("a",label,"atlas-link atlas-overview-detail");
    link.href = "#" + figureReactionRoute(route);
    link.dataset.atlasRoute = route;
    const badge = element("small","","atlas-star");
    badge.dataset.relatedPriority = path;
    item.append(link,badge);
    group.append(item);
  }
  return group;
}

const mainCofactorReactions = {
  nadh:["input","ox/concept-1"],
  nad:["output","ox/concept-1"],
  adp:["input","ox/concept-5"],
  atp:["output","ox/concept-5"],
  "ox-quinol":["input","ox/concept-3"],
  "ox-quinone":["output","ox/concept-3"],
};

function drawMap() {
  const board = element("div", "", "atlas-core");
  board.style.width = width + "px";
  board.style.height = height + "px";
  const svg = svgElement("svg", {width, height, viewBox: `0 0 ${width} ${height}`, role:"group", "aria-label":"構造式と反応矢印でつないだ代謝全体図"});
  for (const [id,left,top,right,bottom] of atlasCoreFrames) {
    svg.append(atlasTopicFrame(id,[left,top,right,bottom]));
  }
  svg.append(atlasRatedLink("neo","PEPからグルコース合成へ","neo",1926,1562));
  const leaderTargets = [];
  const strokeByPath = new Map();
  function atlasButton(id,step,x,y,label,d,options) {
    const item = element("div", "", "atlas-map-item");
    const line = strokeByPath.get(d);
    if (options?.summary) {
      const point = line.getPointAtLength(line.getTotalLength()*(options.summaryAt ?? .5));
      x = point.x;
      y = point.y;
      item.classList.add("atlas-summary-label");
    }
    const ring = atlasRings[options?.ring || id];
    const ringLabel = !options?.summary && ring?.labels.includes(label);
    const button = element("button", "", ringLabel ? "atlas-link atlas-ring-enzyme" : "atlas-link");
    if (ringLabel && ring.labelWidth) button.style.width = ring.labelWidth + "px";
    const caption = element("span",label,"atlas-link-text");
    caption.dataset.reactionLabel = "";
    if (step == null && !options?.transport) caption.classList.add("atlas-pathway-label");
    button.append(caption);
    button.dataset.pathway = id;
    markAtlasStudyItem(button, ...line.dataset.atlasStudyPaths.split(" "));
    if (options?.main) button.dataset.studyMain = "major";
    const route = atlasRoute(id, step);
    button.dataset.atlasRoute = route;
    item.style.left = x + "px";
    item.style.top = y + "px";
    if (options?.centerLabel && !options.summary) item.classList.add("atlas-centered-label");
    button.addEventListener("click", () => {
      if (options?.summary && !options.detail?.startsWith("map/")) openAtlasReaction(options.detail || route);
      else if (options?.detail) navigate(options.detail);
      else if (route === id) navigate("map/" + id);
      else openAtlasReaction(route);
    });
    item.append(button);
    board.append(item);
    if (d && !options?.summary) leaderTargets.push([caption,line]);
  }
  const arrows = new Map();
  const branchStrokes = [];
  for (const edge of atlasMapEdges) {
    const [from,to,id,step,d,,,label,reversible,options] = edge;
    const line = svgElement("path", {d,class:"atlas-core-arrow",
      "data-chemical-route":atlasRoute(id,step),"data-from":from,"data-to":to});
    markAtlasStudyItem(line, ...atlasCoreEdgePaths.get(edge));
    if (options?.summary) line.classList.add("atlas-summary-arrow");
    if (options?.main) line.dataset.studyMain = "major";
    if (options?.end !== false) line.setAttribute("marker-end","url(#atlas-network-arrow)");
    if (reversible && !options?.forwardArrows) line.setAttribute("marker-start","url(#atlas-network-arrow)");
    svg.append(line);
    if (!label && step != null) {
      const joinsAtEnd = options?.end === false;
      branchStrokes.push({line,joinsAtEnd});
    }
    strokeByPath.set(d,line);
    if (label && (step != null || options?.inputs?.length || options?.outputs?.length)) {
      const route = atlasRoute(id,step);
      // Some core products are drawn as a separate leg of the same reaction.
      if (!arrows.has(route)) arrows.set(route,{line,options});
    }
  }
  const forks = svgElement("g",{class:"atlas-core-forks"});
  const leaders = svgElement("g",{class:"atlas-label-leaders","aria-hidden":"true"});
  svg.append(leaders);
  for (const [,,id,step,d,x,y,label,,options] of atlasMapEdges) {
    if (label) atlasButton(id,step,x,y,label,d,options);
  }
  for (const group of atlasRelatedGroups) board.append(atlasRelatedMarkup(group));
  for (const [x,y,label,route] of atlasYeastPyruvateLinks) {
    const link = svgElement("a",{href:"#"+route,class:"atlas-overview-reaction"});
    markAtlasStudyItem(link, "yeast-fermentation");
    const caption = svgElement("text",{x,y,class:"atlas-overview-label","text-anchor":"start"});
    caption.textContent = label;
    link.append(caption);
    svg.append(link);
  }
  for (const [key, id, label, x, y] of atlasMapNodes) {
    const owners = atlasCoreCompoundPaths.get(key);
    if (id == null) {
      const caption = chemistrySvgLabel([{value:label}],{x,y:y-3,size:18,anchor:"middle",className:"atlas-carrier-name"});
      caption.dataset.compound = key;
      markAtlasStudyItem(caption, ...owners);
      svg.append(caption);
      continue;
    }
    const compound = atlasCompoundId(id);
    const occurrence = atlasOccurrencesByCompound.get(compound)?.find(node => node.key === key);
    const node = svgElement("g", {"data-compound":key, "data-compound-id":compound,
      "data-atlas-occurrence":occurrence?.occurrence,class:"atlas-node"});
    markAtlasStudyItem(node, ...owners);
    const artwork = atlasCompoundMarkup({id:compound,label,x,y,core:true,highlighted:atlasHighlightedCompounds.has(compound),
      inlineStructure:x>=atlasLipidPanels[0][2],
      ring:Object.values(atlasRings).some(({nodes}) => nodes.includes(key))});
    const cofactorRoute = mainCofactorReactions[key];
    if (cofactorRoute) {
      const [side,route] = cofactorRoute;
      markCofactorLink(artwork, compound, side, route);
    }
    node.append(artwork);
    svg.append(node);
  }
  // Cofactor links take precedence over the invisible compound hit areas.
  svg.append(forks);
  // Give the visible titles priority where a compound's hit area extends under them.
  for (const [id,label,x,y] of atlasPathwayHeadings) {
    svg.append(atlasFrameHeading(id,label,x,y));
  }
  for (const [ringId,membrane] of [
    ["aspartateShuttle","ミトコンドリア内膜"],
    ["glycerolShuttle","ミトコンドリア外膜"],
  ]) {
    const [x,y] = atlasRings[ringId].center;
    const text = svgElement("text",{x,y:y-39,"text-anchor":"middle",class:"atlas-shuttle-compartment"});
    text.textContent = membrane;
    markAtlasStudyItem(text, "shuttles");
    svg.append(text);
  }
  drawAtlasOverviewDiagrams(svg);
  const balance = atlasCitrateBalance();
  markAtlasStudyItem(balance, "tca");
  svg.append(balance);
  for (const [x,y,label,source] of atlasUreaNitrogen.sources) {
    const marker = svgElement("text",{x,y,class:"atlas-urea-nitrogen","data-topic":"urea"});
    markAtlasStudyItem(marker, "urea");
    marker.textContent = label;
    const origin = svgElement("tspan",{x,dy:20});
    origin.textContent = source;
    marker.append(origin);
    svg.append(marker);
  }
  const [nitrogenX,nitrogenY,nitrogenLabel] = atlasUreaNitrogen.product;
  const [excretionX,excretionY,excretionLabel,excretionRoute] = atlasUreaNitrogen.excretion;
  for (const [route,label,x,y,anchor] of [
    [atlasUreaNitrogen.detail,nitrogenLabel,nitrogenX,nitrogenY,"start"],
    [excretionRoute,excretionLabel,excretionX,excretionY,"middle"],
  ]) {
    const item = atlasRatedLink(route,label,"nitrogen-transport",x,y,anchor);
    item.querySelector("a").dataset.atlasRoute = route;
    svg.append(item);
  }
  board.prepend(svg);
  // SVG path length is available on the attached figure. The branch starts
  // on the actual main arrow, including when that arrow is curved.
  requestAnimationFrame(() => {
    restoreAtlasCrossingBridges();
    const frames = [...svg.querySelectorAll(":scope > [data-topic-frame]")].map(frame => frame.getBBox());
    const updateLeaders = () => {
      leaders.replaceChildren();
      const bounds = svg.getBoundingClientRect();
      const scale = bounds.width/width;
      if (!scale) return;
      const rectangles = node => [...node.getClientRects()].filter(rect => rect.width && rect.height)
        .map(({left,right,top,bottom}) => ({
          left:(left-bounds.left)/scale, right:(right-bounds.left)/scale,
          top:(top-bounds.top)/scale, bottom:(bottom-bounds.top)/scale,
        }));
      const occupied = [...board.querySelectorAll(
        ".atlas-link-text,.atlas-star,.atlas-compound-name,.atlas-key-compound-frame,.atlas-compound-link :is(image,.structure-drawing),svg text",
      )].flatMap(rectangles);
      const branches = [...svg.querySelectorAll(".atlas-side-arrow,path[data-branch-direction]")].map(path => {
        const {x,y,width,height} = path.getBBox();
        return {path,left:x-1,right:x+width+1,top:y-1,bottom:y+height+1};
      });
      for (const [label,arrow] of leaderTargets) {
        drawAtlasLeader(leaders,rectangles(label),arrow,occupied,frames,branches);
      }
    };
    // Keep main-arrow contacts in reaction order before drawing small cofactor branches.
    const branchContacts = new Map();
    for (const {line,joinsAtEnd} of branchStrokes) {
      const trunk = arrows.get(line.dataset.chemicalRoute)?.line;
      if (!trunk) continue;
      const point = line.getPointAtLength(joinsAtEnd ? line.getTotalLength() : 0);
      const length = trunk.getTotalLength();
      let closest = 2;
      let junctionDistance;
      for (let distance=0;distance<=length;distance+=1) {
        const sample = trunk.getPointAtLength(distance);
        const gap = Math.hypot(point.x-sample.x,point.y-sample.y);
        if (gap>=closest) continue;
        closest = gap;
        junctionDistance = distance;
      }
      if (junctionDistance===undefined) continue;
      const before = trunk.getPointAtLength(junctionDistance-2);
      const after = trunk.getPointAtLength(junctionDistance+2);
      const tangent = [after.x-before.x,after.y-before.y];
      const norm = Math.hypot(...tangent);
      if (!norm) continue;
      const onTrunk = offset => {
        const distance = Math.max(0,Math.min(length,junctionDistance+offset));
        const {x,y} = trunk.getPointAtLength(distance);
        return [x,y];
      };
      const curve = atlasCurveBranch(line.getAttribute("d"),joinsAtEnd,tangent.map(v => v/norm),onTrunk);
      const route = line.dataset.chemicalRoute;
      const contact = Math.max(0,Math.min(length,junctionDistance+(curve.offset ?? 0)));
      const contacts = branchContacts.get(route) || {inputs:[],outputs:[]};
      (joinsAtEnd ? contacts.inputs : contacts.outputs).push(contact);
      branchContacts.set(route,contacts);
      line.setAttribute("d",curve.d);
      line.dataset.branchDirection = joinsAtEnd ? "inflow" : "outflow";
      atlasCrossingGeometry.delete(line);
    }
    for (const [route,{line,options}] of arrows) {
      const [id,key] = route.split("/");
      const path = byId.get(id);
      const step = path.steps.find((record,index) => stepKey(record,index) === key);
      const drawn = atlasGraph.stepPositions.get(route)?.coreIds || new Set();
      const ring = id === "tca"
        ? atlasEdges.find(([from, to, pathId, edgeStep]) => pathId === id &&
            atlasCitrateRing.nodes.includes(from) && atlasCitrateRing.nodes.includes(to) &&
            atlasRoute(pathId, edgeStep) === route)
        : null;
      const sideTerms = (explicit,terms) => explicit
        ? explicit.map(term => typeof term === "string" ? {compound:term,count:"1"} : term)
        : (terms || []).filter(term => atlasShowPartner(id,term.compound) &&
          (atlasLocalPartner(term.compound) ||
            (drawn.size && !drawn.has(atlasCompoundId(term.compound)) &&
              !(drawn.has("C00031") && term.compound === "C00267"))));
      const cycleYieldCompounds = ["C00004","C00044","C01352","C00390"];
      const products = sideTerms(options?.outputs,step?.products)
        .filter(term => !ring || cycleYieldCompounds.includes(term.compound));
      const inputs = ring && !options?.inputs ? [] : sideTerms(options?.inputs,step?.substrates);
      if (!products.length && !inputs.length) continue;
      const length = line.getTotalLength();
      let junction = options?.partnerFromEnd == null
        ? length*(options?.partnerPosition ?? (ring || id === "lactate" ? .50 : .48))
        : Math.max(0,length-options.partnerFromEnd);
      const contacts = branchContacts.get(route);
      if (contacts) {
        const afterInputs = Math.max(2,...contacts.inputs.map(point => point+18));
        const beforeOutputs = Math.min(length-2,...contacts.outputs.map(point => point-18));
        if (products.length && !inputs.length) junction = Math.max(junction,afterInputs);
        if (inputs.length && !products.length) junction = Math.min(junction,beforeOutputs);
        junction = Math.max(2,Math.min(length-2,junction));
      }
      const at = line.getPointAtLength(junction);
      const before = line.getPointAtLength(junction-1);
      const after = line.getPointAtLength(junction+1);
      const norm = Math.hypot(after.x-before.x,after.y-before.y);
      if (!norm) continue;
      const tangent = [(after.x-before.x)/norm,(after.y-before.y)/norm];
      let normal = [-tangent[1],tangent[0]];
      if (options?.partnerSide === "opposite" || (!options?.partnerSide && id === "neo" && options?.main)) {
        normal = normal.map(v => -v);
      }
      if (ring) {
        const [cx,cy] = atlasCitrateRing.center;
        const outward = normal[0]*(at.x-cx)+normal[1]*(at.y-cy) >= 0;
        if (outward === (options?.partnerSide === "inward")) normal = normal.map(v => -v);
      }
      const direct = ["gly","pdh","ox","lactate","urea","shuttles","aa"].includes(id) ||
        (id === "neo" && options?.main) || Boolean(ring) || options?.principalPartners;
      const group = svgElement("g",{class:"atlas-core-fork","data-fork-path":id,
        "data-atlas-route":route,"data-principal-fork":direct ? "true" : "false"});
      markAtlasStudyItem(group, ...line.dataset.atlasStudyPaths.split(" "));
      appendAtlasPartners(group,inputs,products,[at.x,at.y],tangent,normal,{...options,route});
      forks.append(group);
    }
    updateAtlasCoreForks(atlasWorld.dataset.pathSelection);
    updateAtlasCrossings();
    updateLeaders();
    document.fonts?.ready.then(updateLeaders);
    new ResizeObserver(updateLeaders).observe(svg);
  });
  return board;
}

function openAtlasReaction(route) {
  navigate(figureReactionRoute(route), { mapBack: true });
}

function figureReactionRoute(route) {
  const [id, slug, tab] = route.split("/");
  if (!tab && (lectureChapters.has(id) || isLectureReview(id, route)) &&
      byId.get(id)?.steps.some((step, index) => stepKey(step, index) === slug)) {
    return route + "/reaction";
  }
  return route;
}

function atlasRoute(id, step) {
  const path = byId.get(id);
  const index = typeof step === "string"
    ? path.steps.findIndex((item, i) => stepKey(item, i) === step) : step;
  return Number.isInteger(index) && path.steps[index] ? stageRoute(path, index) : id;
}

function currentPageLabel() {
  if (visibleMapRoute) return "全体図";
  if (!get("lecture-review").hidden) return "講義の復習";
  if (!get("study-progress").hidden) return "学習の進捗";
  if (!get("atlas-supplements").hidden) return get("atlas-supplements-title").textContent;
  const section = visibleLectureFragment ? document.getElementById(visibleLectureFragment) : null;
  return ((!get("reaction-view").hidden && get("reaction-title")) || section?.querySelector("h3") ||
    get("detail").querySelector(".path-heading h2"))?.textContent || "前のページ";
}

function navigate(fragment, state = null) {
  const hash = fragment ? "#" + fragment : "";
  if (location.hash === hash && (fragment === "map" || fragment.startsWith("map/"))) {
    history.replaceState({ ...history.state, atlasCamera: null }, "");
    focusAtlas(fragment.slice(4) || "index");
    return;
  }
  if (location.hash === hash && fragment === visibleLectureFragment) {
    jumpToLectureSection(fragment);
    return;
  }
  if (location.hash !== hash) {
    saveStudyView();
    const url = new URL(location.href);
    url.hash = fragment;
    history.pushState({ mapBack: state?.mapBack, figureBack: state?.figureBack,
      studyBackLabel: currentPageLabel() }, "", url);
  }
  routeFromHash();
}

function zoomable(content, width = 780, { continuous = false, showControls = false, restorePageOnFit = false } = {}) {
  const panel = element("section", "", "zoomable-panel");
  panel.classList.toggle("continuous-mechanism", continuous);
  const viewport = element("div", "", "figure-viewport");
  if (showControls) {
    viewport.tabIndex = 0;
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", "機構図の表示範囲");
  }
  const stage = element("div", "", "figure-stage");
  const artwork = element("div", "", "figure-artwork");
  artwork.style.width = width + "px";
  artwork.append(content);
  stage.append(artwork);
  viewport.append(stage);
  panel.append(viewport);
  return {
    panel,
    replaceArtwork: (drawing) => artwork.replaceChildren(drawing),
    attach: () => {
      const view = FigureZoom.attach(viewport, stage, artwork, {
        width, height: () => artwork.offsetHeight, continuous, showControls, restorePageOnFit,
      });
      if (view.toolbar) panel.prepend(view.toolbar);
      return view;
    },
  };
}

function termName(term) {
  return term.label || names[term.compound] || compoundCatalog[term.compound]?.name || term.compound;
}

function compoundRoute(id) {
  return Object.hasOwn(compoundCatalog, id) ? "compound/" + id : "";
}

function linkedCompoundDrawing(id, label, ...parts) {
  const route = compoundRoute(id);
  const group = route
    ? svgElement("a", {href: "#" + route, class: "compound-detail-link", "aria-label": label})
    : svgElement("g", {});
  group.append(...parts);
  return group;
}

function sideText(side) {
  return side.map((term) => (term.count === "1" ? "" : term.count + " ") + termName(term)).join(" ＋ ");
}

function flowText(step) {
  if (step.flow) return step.flow;
  return sideText(step.substrates) + (step.reversible ? " ⇄ " : " → ") + sideText(step.products);
}

function lectureLink(doc, pages) {
  return window.lectureSlideCitation(doc.id, doc.title, pages, doc.publicUrl);
}

function references(path, { includeAccess = true } = {}) {
  const list = element("ul", "", "refs");
  path.refs.forEach(({ doc, pages }) => {
    const row = element("li");
    row.append(lectureLink(sources.get(doc), pages));
    list.append(row);
  });
  if (includeAccess && path.refs.length) {
    const row = element("li");
    row.append(window.lectureDriveLink(), " / ", window.lectureCourseLink());
    list.append(row);
  }
  return list;
}

function annotationDisclosure(...content) {
  const details = element("details", "", "study-notes");
  details.append(element("summary", "注釈・出典"), ...content);
  return details;
}

const supplementalPathIds = new Set(["fructose", "galactose"]);
const supplementalPathNotice = "発展 · 講義では糖の名称が挙がる。以下は解糖系につながる反応の補足。";

const detailAbbreviations = [
  ...Object.values(mapCofactors).map(([label,name,english]) => [label,name,english]),
  ["NAD","ニコチンアミドアデニンジヌクレオチド","nicotinamide adenine dinucleotide"],
  ["FMN","フラビンモノヌクレオチド","flavin mononucleotide"],
  ["TPP","チアミン二リン酸","thiamine pyrophosphate"],
  ["GAP","グリセルアルデヒド3-リン酸","glyceraldehyde 3-phosphate"],
  ["GAPDH","グリセルアルデヒド3-リン酸デヒドロゲナーゼ","glyceraldehyde 3-phosphate dehydrogenase"],
  ["G6PD","グルコース6-リン酸デヒドロゲナーゼ","glucose 6-phosphate dehydrogenase"],
  ["G6Pase","グルコース6-ホスファターゼ","glucose 6-phosphatase"],
  ["PFK","ホスホフルクトキナーゼ","phosphofructokinase"],
  ["PEPCK","ホスホエノールピルビン酸カルボキシキナーゼ","phosphoenolpyruvate carboxykinase"],
  ["G6P","グルコース6-リン酸","glucose 6-phosphate"],
  ["DHAP","ジヒドロキシアセトンリン酸","dihydroxyacetone phosphate"],
  ["PEP","ホスホエノールピルビン酸","phosphoenolpyruvate"],
  ["PRPP","5-ホスホリボシル1-二リン酸","5-phosphoribosyl 1-pyrophosphate"],
  ["TAG","トリアシルグリセロール","triacylglycerol"],
  ["DAG","ジアシルグリセロール","diacylglycerol"],
  ["TCA","トリカルボン酸","tricarboxylic acid"],
  ["DNA","デオキシリボ核酸","deoxyribonucleic acid"],
  ["RNA","リボ核酸","ribonucleic acid"],
  ["mRNA","メッセンジャーRNA","messenger RNA"],
  ["tRNA","転移RNA","transfer RNA"],
  ["rRNA","リボソームRNA","ribosomal RNA"],
  ["DHFR","ジヒドロ葉酸レダクターゼ","dihydrofolate reductase"],
  ["PCR","ポリメラーゼ連鎖反応","polymerase chain reaction"],
  ["PDH","ピルビン酸デヒドロゲナーゼ","pyruvate dehydrogenase"],
  ["LDH","乳酸デヒドロゲナーゼ","lactate dehydrogenase"],
  ["ALT","アラニンアミノ基転移酵素","alanine aminotransferase"],
  ["AST","アスパラギン酸アミノ基転移酵素","aspartate aminotransferase"],
  ["BCAT","分岐鎖アミノ基転移酵素","branched-chain amino acid aminotransferase"],
  ["BCKDH","分岐鎖α-ケト酸デヒドロゲナーゼ複合体","branched-chain α-keto acid dehydrogenase complex"],
  ["CPT1","カルニチンパルミトイルトランスフェラーゼ1","carnitine palmitoyltransferase 1"],
  ["CPT2","カルニチンパルミトイルトランスフェラーゼ2","carnitine palmitoyltransferase 2"],
  ["CACT","カルニチン–アシルカルニチントランスロカーゼ","carnitine–acylcarnitine translocase"],
  ["FASN","脂肪酸合成酵素","fatty acid synthase"],
  ["MDH1","リンゴ酸デヒドロゲナーゼ1","malate dehydrogenase 1"],
  ["MDH2","リンゴ酸デヒドロゲナーゼ2","malate dehydrogenase 2"],
  ["GOT1","グルタミン酸オキサロ酢酸トランスアミナーゼ1","glutamate–oxaloacetate transaminase 1"],
  ["GOT2","グルタミン酸オキサロ酢酸トランスアミナーゼ2","glutamate–oxaloacetate transaminase 2"],
].map(([label,name,english]) => {
  const literal = label.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const prefix = label === "CoA" ? "" : "(?<![A-Za-z0-9])";
  return {label,name,english,pattern:new RegExp(prefix+literal+(label === "NAD" ? "(?![A-Za-z0-9⁺+])" : "(?![A-Za-z0-9])"))};
});

function abbreviationDetails(...parts) {
  const text = parts.filter(Boolean).join(" ");
  const matches = detailAbbreviations.filter(({pattern}) => pattern.test(text));
  if (!matches.length) return;
  const section = element("section", "", "detail-abbreviations");
  const terms = element("dl");
  for (const {label,name,english} of matches) {
    terms.append(element("dt",label),element("dd",name+"（"+english+"）"));
  }
  section.append(element("h3","略語の正式名"),terms);
  return section;
}

const relatedPaths = {
  gly: ["fructose", "galactose", "yeast-fermentation", "neuron-glycolysis", "enzyme-kinetics"],
  "enzyme-kinetics": ["gly", "serine-proteases", "hemoglobin-allostery"],
  "hemoglobin-allostery": ["enzyme-kinetics", "heme-biosynthesis"],
  "yeast-fermentation": ["gly", "lactate", "shuttles", "cancer", "human-ethanol-oxidation"],
  "human-ethanol-oxidation": ["yeast-fermentation", "shuttles"],
  fructose: ["gly"],
  galactose: ["gly", "glycogen"],
  mediator: ["cytosolic-pla2", "secreted-pla2-ev", "prostanoids", "leukotrienes", "lysophosphatidic-acid", "platelet-activating-factor",
    "sphingosine-phosphate", "omega3-mediators", "omega3-prostanoids", "endocannabinoid",
    "gut-unsaturated-lipids", "free-fatty-acid-receptors"],
  "gut-unsaturated-lipids": ["free-fatty-acid-receptors", "omega3-mediators", "lipid-digestion"],
  "free-fatty-acid-receptors": ["gut-unsaturated-lipids", "control"],
  "lysophosphatidic-acid": ["cytosolic-pla2", "mediator", "membrane"],
  "cytosolic-pla2": ["secreted-pla2-ev", "prostanoids", "leukotrienes", "lysophosphatidic-acid", "endocannabinoid", "phospholipid-acyl-selection"],
  "secreted-pla2-ev": ["cytosolic-pla2", "lysophosphatidic-acid", "prostanoids", "cancer"],
  "platelet-activating-factor": ["mediator", "lysophosphatidic-acid"],
  "sphingosine-phosphate": ["mediator", "membrane", "ceramide-branches"],
  prostanoids: ["mediator", "prostanoid-inactivation", "prostanoid-receptors", "leukotrienes", "omega3-prostanoids"],
  "prostanoid-inactivation": ["prostanoids", "prostanoid-receptors"],
  "prostanoid-receptors": ["prostanoids", "prostanoid-inactivation", "adipocyte-lipolysis"],
  "omega3-prostanoids": ["prostanoids", "omega3-mediators"],
  "omega3-mediators": ["omega3-prostanoids", "mediator", "platelet-activating-factor",
    "epa-leukotrienes", "lipoxins", "epete-metabolites"],
  leukotrienes: ["mediator", "prostanoids", "epa-leukotrienes", "lipoxins"],
  "epa-leukotrienes": ["leukotrienes", "lipoxins", "omega3-mediators"],
  lipoxins: ["leukotrienes", "epa-leukotrienes", "omega3-mediators"],
  "epete-metabolites": ["omega3-mediators", "platelet-activating-factor"],
  endocannabinoid: ["mediator", "cytosolic-pla2"],
  acylceramide: ["membrane", "fa"],
  membrane: ["membrane-protein-transport", "ceramide-branches", "cdp-dag-phospholipids", "phospholipid-ethanolamine", "phospholipid-acyl-selection", "pc-choline-recycling", "choline-methyl-cycle", "acylceramide", "lipid-digestion", "ferroptosis", "ubiquitin-pe"],
  "membrane-protein-transport": ["membrane", "er-protein-entry", "control"],
  "lipid-signaling-and-messengers": ["phosphoinositide-isomer-cycles", "membrane-protein-transport", "receptor-second-messengers", "endocannabinoid", "lipoprotein-transport", "prostanoids", "omega3-mediators", "vesicle-transport"],
  "phosphoinositide-isomer-cycles": ["lipid-signaling-and-messengers", "receptor-second-messengers", "cdp-dag-phospholipids"],
  "cdp-dag-phospholipids": ["membrane", "phospholipid-ethanolamine", "phospholipid-acyl-selection", "ox"],
  "phospholipid-ethanolamine": ["membrane", "pc-choline-recycling", "choline-methyl-cycle", "phospholipid-acyl-selection"],
  "ceramide-branches": ["membrane", "sphingosine-phosphate"],
  "phospholipid-acyl-selection": ["membrane", "cytosolic-pla2", "lipid-fates"],
  "pc-choline-recycling": ["membrane", "choline-methyl-cycle"],
  "choline-methyl-cycle": ["pc-choline-recycling", "membrane", "aa"],
  "human-nutrition-evidence": ["metabolic-overview", "control", "lipid-digestion"],
  "metabolic-overview": ["gly", "neo", "glycogen", "ppp", "pdh", "tca", "fa", "beta", "ketone", "aa", "urea", "control", "human-nutrition-evidence"],
  aa: ["metabolic-overview", "plant-microbial-amino-acid-synthesis", "nitrogen-transport", "pyruvate-amino-acids", "glutamate-amino-acids", "isoleucine-valine-degradation", "leucine-degradation", "lysine-degradation", "phenylalanine-tyrosine", "biogenic-amines", "glutathione-cycle", "asparagine-metabolism", "tryptophan-degradation", "heme-biosynthesis", "ubiquitin-proteasome",
    "glucose-alanine", "folate-sulfur", "choline-methyl-cycle", "urea", "collagen-maturation", "serine-proteases"],
  "plant-microbial-amino-acid-synthesis": ["aa", "metabolic-overview", "glutamate-amino-acids", "purine"],
  "serine-proteases": ["aa", "ubiquitin-proteasome"],
  "leucine-degradation": ["isoleucine-valine-degradation", "lysine-degradation", "aa", "ketone"],
  "pyruvate-amino-acids": ["glutamate-amino-acids", "glucose-alanine", "folate-sulfur", "aa"],
  "glutamate-amino-acids": ["pyruvate-amino-acids", "nitrogen-transport", "urea", "folate-sulfur", "tca", "aa"],
  "nitrogen-transport": ["glucose-alanine", "urea", "glutamate-amino-acids", "neo"],
  urea: ["nitrogen-transport", "glucose-alanine", "tca"],
  "isoleucine-valine-degradation": ["leucine-degradation", "folate-sulfur", "tca", "aa"],
  "lysine-degradation": ["leucine-degradation", "aa", "ketone"],
  ketone: ["leucine-degradation", "lysine-degradation"],
  "ubiquitin-proteasome": ["proteolysis-regulatory-outcomes", "parkin-ubiquitination", "hif-oxygen-sensing", "ubiquitin-pe", "aa", "macroautophagy", "autophagy-disease-and-degradation"],
  "proteolysis-regulatory-outcomes": ["ubiquitin-proteasome", "er-protein-entry", "antitrypsin-er-phagy", "endocytic-cargo-sorting", "macroautophagy"],
  "ubiquitin-pe": ["ubiquitin-proteasome", "membrane"],
  "parkin-ubiquitination": ["ubiquitin-proteasome", "macroautophagy"],
  macroautophagy: ["aa", "ubiquitin-proteasome", "parkin-ubiquitination", "endocytic-cargo-sorting", "autophagy-disease-and-degradation"],
  "autophagy-disease-and-degradation": ["macroautophagy", "ubiquitin-proteasome", "endocytic-cargo-sorting", "proteolysis-regulatory-outcomes"],
  "hif-oxygen-sensing": ["ubiquitin-proteasome", "cancer"],
  "oncogenic-drivers": ["cancer", "cancer-genome-workflow", "receptor-second-messengers", "lipid-signaling-and-messengers"],
  "cancer-genome-workflow": ["oncogenic-drivers", "cancer", "dialysis-kidney-tumor"],
  "dialysis-kidney-tumor": ["cancer-genome-workflow", "cancer", "urea"],
  cancer: ["oncogenic-drivers", "cancer-genome-workflow", "dialysis-kidney-tumor", "gly", "lactate", "shuttles", "yeast-fermentation", "ppp", "tca", "fa", "glutathione-cycle", "hif-oxygen-sensing"],
  "heme-biosynthesis": ["heme-degradation", "aa", "tca", "ox", "cellular-iron"],
  "cellular-iron": ["heme-biosynthesis", "ferroptosis", "endocytic-cargo-sorting"],
  "endocytic-cargo-sorting": ["cellular-iron", "sterol-homeostasis", "ubiquitin-proteasome", "vesicle-transport"],
  "vesicle-transport": ["er-protein-entry", "endocytic-cargo-sorting", "sterol-homeostasis"],
  "er-protein-entry": ["protein-posttranslational-modifications", "antitrypsin-er-phagy", "protein-sorting", "n-linked-glycosylation", "insulin-processing", "vesicle-transport"],
  "protein-posttranslational-modifications": ["protein-folding-and-observation", "er-protein-entry", "n-linked-glycosylation", "collagen-maturation", "insulin-processing", "ubiquitin-proteasome", "chol"],
  "protein-folding-and-observation": ["er-protein-entry", "receptor-second-messengers", "protein-posttranslational-modifications", "protein-sorting"],
  "receptor-second-messengers": ["gpcr-structure-and-pharmacology", "lipid-signaling-and-messengers", "gpr30-bicarbonate-signaling", "glycogen", "control", "endocannabinoid", "protein-posttranslational-modifications", "steroid-hormones", "tgfb-tissue-response"],
  "gpcr-structure-and-pharmacology": ["receptor-second-messengers", "endocytic-cargo-sorting", "gpr30-bicarbonate-signaling", "genomics-drug-discovery"],
  "gpr30-bicarbonate-signaling": ["receptor-second-messengers", "endocannabinoid", "protein-folding-and-observation"],
  "antitrypsin-er-phagy": ["er-protein-entry", "protein-sorting", "serine-proteases"],
  "protein-sorting": ["er-protein-entry", "vesicle-transport", "endocytic-cargo-sorting"],
  "heme-degradation": ["heme-biosynthesis", "aa"],
  "asparagine-metabolism": ["aa", "tryptophan-degradation", "urea", "shuttles", "n-linked-glycosylation"],
  "tryptophan-degradation": ["aa", "cofactors", "asparagine-metabolism", "biogenic-amines", "ketone"],
  cofactors: ["tryptophan-degradation"],
  "glucose-alanine": ["nitrogen-transport", "aa", "gly", "neo", "urea"],
  "glutathione-cycle": ["aa", "folate-sulfur", "ferroptosis"],
  "phenylalanine-tyrosine": ["aa", "biogenic-amines", "tca", "ketone"],
  "biogenic-amines": ["aa", "phenylalanine-tyrosine", "tryptophan-degradation"],
  "folate-sulfur": ["aa", "choline-methyl-cycle", "purine", "pyr"],
  glycogen: ["galactose", "matrix-glycans"],
  "matrix-and-cell-adhesion": ["collagen-maturation", "proteoglycan-branches", "matrix-glycans", "tgfb-tissue-response"],
  "tgfb-tissue-response": ["matrix-and-cell-adhesion", "receptor-second-messengers", "collagen-maturation"],
  "collagen-maturation": ["aa", "matrix-glycans", "matrix-and-cell-adhesion"],
  "matrix-glycans": ["glycogen", "galactose", "collagen-maturation", "proteoglycan-branches", "n-linked-glycosylation"],
  "n-linked-glycosylation": ["matrix-glycans", "asparagine-metabolism", "er-protein-entry"],
  "insulin-processing": ["control", "insulin-analog-formulations", "diabetes-molecular-pathophysiology"],
  "insulin-analog-formulations": ["insulin-processing", "control"],
  "proteoglycan-branches": ["matrix-glycans", "collagen-maturation", "matrix-and-cell-adhesion"],
  chol: ["sterol-maturation", "steroid-hormones", "bile-acids", "hedgehog-lipids", "lipoprotein-transport", "sterol-homeostasis", "ebi2-oxysterol", "lipid-digestion", "vitamin-d", "ferroptosis"],
  "bile-acids": ["chol", "lipid-digestion", "lipoprotein-transport", "ebi2-oxysterol"],
  "steroid-hormones": ["chol", "bile-acids", "vitamin-d"],
  "hedgehog-lipids": ["chol", "sterol-homeostasis"],
  "sterol-maturation": ["chol", "sterol-homeostasis", "vitamin-d"],
  "sterol-homeostasis": ["chol", "sterol-maturation", "lipoprotein-transport", "lipid-digestion", "ubiquitin-proteasome", "endocytic-cargo-sorting"],
  "lipoprotein-transport": ["chol", "lipid-digestion", "sterol-homeostasis"],
  "ebi2-oxysterol": ["chol", "sterol-homeostasis"],
  "vitamin-d": ["chol", "vitamin-a"],
  "vitamin-a": ["vitamin-d"],
  "vitamin-k": ["ferroptosis"],
  ferroptosis: ["lipid-autoxidation", "glutathione-cycle", "phospholipid-acyl-selection", "sterol-maturation", "vitamin-k", "pyr", "cellular-iron"],
  "lipid-autoxidation": ["ferroptosis"],
  "lipid-digestion": ["adipocyte-lipolysis", "chol", "beta", "ketone", "vitamin-a", "vitamin-d", "vitamin-k"],
  "adipocyte-lipolysis": ["lipid-digestion", "prostanoid-receptors", "beta", "neo"],
  control: ["metabolic-overview", "human-nutrition-evidence", "lipid-digestion", "exercise-glucose", "neuron-glycolysis", "nitrogen-transport", "insulin-processing", "insulin-analog-formulations", "interorgan-metabolic-signals", "diabetes-molecular-pathophysiology"],
  "diabetes-molecular-pathophysiology": ["control", "insulin-processing", "interorgan-metabolic-signals"],
  "interorgan-metabolic-signals": ["control", "exercise-glucose", "adipocyte-lipolysis", "lipoprotein-transport"],
  "neuron-glycolysis": ["control", "gly", "ppp", "ubiquitin-proteasome"],
  neo: ["lactate", "glucose-alanine", "exercise-glucose"],
  "lipid-fates": ["beta", "fa", "lipid-digestion", "adipocyte-lipolysis", "phospholipid-acyl-selection", "pufa-n3", "pufa-n6", "acylceramide", "hedgehog-lipids"],
  beta: ["carnitine-shuttle", "beta-unsaturated", "fa", "lipid-fates"],
  fa: ["er-fatty-elongation", "carnitine-shuttle", "beta"],
  "er-fatty-elongation": ["fa", "saturated-mono-chain", "pufa-n3", "pufa-n6", "beta-unsaturated", "membrane", "acylceramide"],
  "saturated-mono-chain": ["er-fatty-elongation", "pufa-n3", "pufa-n6", "acylceramide"],
  "pufa-n3": ["pufa-n6", "er-fatty-elongation", "omega3-mediators", "phospholipid-acyl-selection"],
  "pufa-n6": ["pufa-n3", "er-fatty-elongation", "prostanoids", "leukotrienes"],
  "carnitine-shuttle": ["beta", "fa"],
  "beta-unsaturated": ["beta", "isoleucine-valine-degradation", "tca"],
  pdh: ["gly", "tca", "glyoxylate-cycle", "neo"],
  tca: ["pdh", "glyoxylate-cycle", "ox", "fa", "glutamate-amino-acids"],
  "glyoxylate-cycle": ["tca", "neo", "yeast-fermentation"],
  lactate: ["exercise-glucose", "yeast-fermentation", "shuttles"],
  "exercise-glucose": ["control", "lactate", "neo"],
  ppp: ["gly", "purine", "ferroptosis"],
  nuc: ["base-degradation", "nucleotide-cycle", "dna-structure", "dna-replication", "rna-5prime-capping", "rna-3prime-polyadenylation"],
  "dna-structure": ["dna-replication", "nuc", "genome-chromosomes"],
  "genome-chromosomes": ["dna-structure", "dna-telomere", "population-genome-analysis", "oncogenic-drivers"],
  "population-genome-analysis": ["genome-chromosomes", "human-ethanol-oxidation", "genomics-drug-discovery", "cancer-genome-workflow"],
  "genomics-drug-discovery": ["genomics-risk-interpretation", "population-genome-analysis", "sterol-homeostasis", "base-degradation", "cancer-genome-workflow"],
  "genomics-risk-interpretation": ["genomics-drug-discovery", "population-genome-analysis", "multiomics-disease-networks", "proteolysis-regulatory-outcomes"],
  "multiomics-disease-networks": ["single-cell-disease-omics", "genomics-risk-interpretation", "population-genome-analysis", "rna-splicing", "carnitine-shuttle"],
  "single-cell-disease-omics": ["multiomics-disease-networks", "genome-chromosomes", "rna-splicing", "genomics-risk-interpretation"],
  "dna-replication": ["dna-structure", "dna-telomere", "dna-repair", "nuclear-transcription"],
  "dna-telomere": ["dna-replication", "dna-repair"],
  "dna-repair": ["dna-replication", "dna-telomere"],
  "nuclear-transcription": ["chromatin-expression", "rna-5prime-capping", "rna-splicing", "mirna-posttranscription"],
  "chromatin-expression": ["nuclear-transcription", "dna-structure"],
  "mirna-posttranscription": ["nuclear-transcription", "rna-3prime-polyadenylation", "translation-regulation"],
  "rna-5prime-capping": ["rna-3prime-polyadenylation", "rna-splicing", "nuclear-transcription", "nuc"],
  "rna-3prime-polyadenylation": ["rna-5prime-capping", "rna-splicing", "nuc"],
  "rna-splicing": ["rna-5prime-capping", "rna-3prime-polyadenylation"],
  "trna-aminoacylation": ["translation-decoding", "translation-cycle"],
  "translation-decoding": ["trna-aminoacylation", "translation-cycle"],
  "translation-cycle": ["translation-decoding", "translation-quality-control", "translation-regulation"],
  "translation-quality-control": ["translation-cycle", "rna-splicing", "ubiquitin-proteasome"],
  "translation-regulation": ["translation-cycle", "rna-5prime-capping"],
  "water-molecular-interactions": ["biomolecular-condensate-concepts", "membrane"],
  "biomolecular-condensate-concepts": ["water-molecular-interactions", "membrane", "rna-splicing", "macroautophagy", "protein-posttranslational-modifications"],
  purine: ["nucleotide-cycle", "base-degradation"],
  pyr: ["nuc", "base-degradation"],
  "nucleotide-cycle": ["tca"],
};

const studySuggestions = {
  gly: [["pdh", "ピルビン酸がアセチルCoAになる"], ["neo", "解糖と糖新生の分岐を比べる"], ["lactate", "乳酸の行き先を追う"]],
  pdh: [["gly", "ピルビン酸ができる経路"], ["tca", "生成したアセチルCoAの行き先"], ["cofactors", "反応に使う補酵素を確認する"]],
  tca: [["pdh", "アセチルCoAの供給"], ["ox", "NADHからATP合成につながる"], ["urea", "フマル酸を介した接続"]],
  ox: [["tca", "電子伝達に使うNADHの供給"], ["lab/mitochondrial-oxygen-consumption", "酸素消費で電子伝達を調べる", "呼吸による酸素消費測定"], ["lab/atp-synthase-proteoliposomes", "膜を挟んだ勾配でATPができる条件を確かめる", "リポソームを使ったATP合成実験"]],
  neo: [["gly", "可逆反応とバイパスを比べる"], ["lactate", "乳酸を使って肝臓で糖を作る"], ["control", "絶食時に血糖を保つ"]],
  lactate: [["gly", "ピルビン酸とNADHの供給"], ["neo", "肝臓で乳酸から糖へ戻す"]],
  urea: [["nitrogen-transport", "アミノ酸由来の窒素を肝臓へ運ぶ"], ["tca", "フマル酸からつながる経路"], ["lab/urea-cycle-amino-acid-orotic-acid", "検査所見から回路の異常を見分ける", "血中アミノ酸と尿中オロト酸の比較"]],
  beta: [["carnitine-shuttle", "長鎖脂肪酸がミトコンドリアへ入る"], ["ketone", "生じたアセチルCoAの行き先"], ["fa", "脂肪酸の分解と合成を比べる"]],
  "adipocyte-lipolysis": [["beta", "遊離した脂肪酸を利用する経路"], ["control", "摂食と絶食で脂肪の動員が変わる"]],
  "enzyme-kinetics": [["lab/enzyme-initial-rate", "基質濃度と初速度を実測する", "酵素の初速度測定"], ["hemoglobin-allostery", "S字曲線を使って協同性を読む"], ["gly", "解糖の流量が調節される例"]],
  "hemoglobin-allostery": [["lab/oxygen-saturation", "酸素飽和曲線を読む", "酸素飽和度の測定"], ["heme-biosynthesis", "酸素と結合するヘムができる経路"]],
  "water-molecular-interactions": [["protein-folding-and-observation", "疎水性側鎖が折りたたみに関わる"], ["membrane-protein-transport", "脂質二重層が形成される理由"]],
  "protein-folding-and-observation": [["water-molecular-interactions", "疎水性相互作用の基礎"], ["er-protein-entry", "小胞体で折りたたみを監視する"]],
  "proteoglycan-branches": [["matrix-and-cell-adhesion", "細胞外基質の中での役割を確認する"]],
  "dna-structure": [["dna-replication", "相補的な鎖が複製の鋳型になる"], ["chromatin-expression", "DNAがヒストンに巻き付いて収まる"]],
  "genome-chromosomes": [["lab/genome-karyotype-band-review", "染色体の本数とバンドを読み取る", "核型の染色体を並べて本数とバンドを読む"], ["dna-telomere", "線状染色体の末端を維持する"]],
  "dna-replication": [["dna-structure", "塩基対とDNA鎖の向きを確認する"], ["dna-repair", "複製時の誤りがどう修正されるか"], ["dna-telomere", "線状染色体の末端に特有の問題"]],
  "dna-telomere": [["dna-replication", "通常のDNA複製との違い"], ["genome-chromosomes", "染色体上の位置を確認する"]],
  "dna-repair": [["dna-replication", "校正の前提となるDNA複製"], ["oncogenic-drivers", "変異が細胞増殖に影響する例"]],
  "nuclear-transcription": [["chromatin-expression", "DNAへのアクセスが転写に影響する"], ["rna-splicing", "転写産物から成熟mRNAへ"]],
  "chromatin-expression": [["dna-structure", "ヒストンに巻き付くDNAの構造"], ["nuclear-transcription", "クロマチンの状態と遺伝子発現をつなぐ"]],
  "mirna-posttranscription": [["translation-cycle", "タンパク質合成のどの段階に影響するか"], ["rna-3prime-polyadenylation", "mRNAの安定性に関わる末端加工"]],
  "rna-5prime-capping": [["rna-3prime-polyadenylation", "5′末端と3′末端の加工を比べる"], ["translation-regulation", "キャップを介した翻訳開始"]],
  "rna-3prime-polyadenylation": [["rna-5prime-capping", "mRNAの両端の働きを比べる"], ["mirna-posttranscription", "mRNAの安定性が調節される例"]],
  "rna-splicing": [["nuclear-transcription", "加工前のRNAが作られる過程"], ["rna-5prime-capping", "成熟mRNAに必要な別の加工"], ["single-cell-disease-omics", "スプライシングの違いと遺伝子型をつなぐ"]],
  "translation-decoding": [["trna-aminoacylation", "tRNAにアミノ酸を結合する"], ["translation-cycle", "コドンを読む仕組みを翻訳全体の中で追う"]],
  "translation-cycle": [["translation-decoding", "コドンとtRNAの対応"], ["translation-quality-control", "翻訳が途中で止まったときの対処"], ["translation-regulation", "翻訳を始める頻度を調節する"]],
  "translation-quality-control": [["translation-cycle", "通常の翻訳の流れを確認する"], ["proteolysis-regulatory-outcomes", "異常なタンパク質が除去される経路"]],
  "translation-regulation": [["translation-cycle", "翻訳開始が全体のどこにあるか"], ["rna-5prime-capping", "翻訳開始因子が認識する構造"]],
  "biomolecular-condensate-concepts": [["membrane-protein-transport", "膜で仕切る区画との違い"], ["protein-folding-and-observation", "タンパク質の構造と分子間相互作用"]],
  "membrane-protein-transport": [
    ["membrane-protein-transport/bilayer-organization", "", "脂質二重層の表と裏"],
    ["membrane-protein-transport/membrane-protein-association", "", "膜タンパク質と二重層の結合様式"],
    ["membrane-protein-transport/membrane-carrier-coupling", "", "単輸送・共輸送・逆輸送の比較"],
    ["water-molecular-interactions", "水と脂質の性質から膜を理解する"],
    ["vesicle-transport", "膜そのものを使って物質を運ぶ"],
  ],
  "protein-sorting": [["er-protein-entry", "小胞体に入るタンパク質の選別"], ["vesicle-transport", "小胞に積み込まれた後の行き先"], ["lab/gfp-fusion-imaging", "蛍光像でタンパク質の行き先を確認する", "GFP融合タンパク質の観察"]],
  "er-protein-entry": [["protein-sorting", "小胞体と他の区画への輸送を比べる"], ["proteolysis-regulatory-outcomes", "折りたたみ不良のタンパク質を分解する"]],
  "vesicle-transport": [["protein-sorting", "運ぶタンパク質を選ぶ"], ["endocytic-cargo-sorting", "取り込んだ受容体の再利用と分解"]],
  "endocytic-cargo-sorting": [["vesicle-transport", "取り込みと膜融合の基礎"], ["gpcr-structure-and-pharmacology", "受容体が取り込まれた後の応答"]],
  "matrix-and-cell-adhesion": [["proteoglycan-branches", "細胞外基質を構成する糖鎖"], ["membrane-protein-transport", "細胞膜を介した細胞内外のつながり"]],
  macroautophagy: [["proteolysis-regulatory-outcomes", "リソソームとプロテアソームによる分解を比べる"], ["lab/autophagy-long-lived-protein-turnover", "タンパク質の減少から分解を測る", "長寿命タンパク質の分解測定"]],
  "proteolysis-regulatory-outcomes": [["macroautophagy", "細胞内成分をまとめて分解する仕組み"], ["er-protein-entry", "小胞体の品質管理と分解の接続"]],
  "receptor-second-messengers": [
    ["receptor-second-messengers/receptor-signal-modes", "", "細胞間シグナルの伝わり方"],
    ["lipid-signaling-and-messengers", "PLCβ・PI3Kの基質と生成物を構造式で追う"],
    ["receptor-second-messengers/receptor-galpha-hydrolysis", "", "GαのGTP加水分解とGDP型への復帰"],
    ["phosphoinositide-isomer-cycles", "PI4KとPIP5KによるPI(4,5)P₂の合成を追う"],
    ["receptor-second-messengers/receptor-mapk-convergence", "", "Ras–MAPK経路への合流"],
    ["gpcr-structure-and-pharmacology", "GPCRへの結合で応答がどう変わるか"],
    ["control", "ホルモンのシグナルが血糖に反映される例"],
    ["oncogenic-drivers", "増殖シグナルが持続する例"],
  ],
  "gpcr-structure-and-pharmacology": [["receptor-second-messengers", "Gタンパク質と二次メッセンジャーの基礎"], ["endocytic-cargo-sorting", "取り込まれた受容体の行き先"]],
  "population-genome-analysis": [["genomics-risk-interpretation", "GWASの結果を個人のリスク推定に使う"], ["single-cell-disease-omics", "集団で見つけた関連を細胞型まで調べる"]],
  "genomics-risk-interpretation": [["population-genome-analysis", "スコアの元になる遺伝的関連を確認する"]],
  "multiomics-disease-networks": [["single-cell-disease-omics", "一細胞単位で複数の情報を組み合わせる"], ["lab/proteomics", "タンパク質を網羅的に測定する", "プロテオミクス"]],
  "single-cell-disease-omics": [["population-genome-analysis", "遺伝子型と形質の関連を読む"], ["lab/single-cell-rna-seq", "一細胞ごとのRNA量を得る方法", "一細胞RNAシーケンス"], ["multiomics-disease-networks", "RNA以外の測定対象を比べる"]],
  "oncogenic-drivers": [["receptor-second-messengers", "増殖シグナルの基礎"], ["cancer-genome-workflow", "がん細胞に生じた変異を調べる"]],
  "cancer-genome-workflow": [["oncogenic-drivers", "検出された変異が増殖に関わる仕組み"], ["lab/tumor-sequencing-panel", "検査する範囲と検出結果を読む", "がん遺伝子パネル検査の手法"]],
  "human-nutrition-evidence": [["lab/dietary-recall", "前日の摂取内容を聞き取る", "24時間思い出し法"], ["lab/diet-history-questionnaire", "一定期間の普段の食事を推定する", "食事歴質問票"]],
};

function studyRoute(route) {
  const [id, section, tab] = route.split("/");
  const path = byId.get(id);
  const index = path?.steps.findIndex((step, number) => stepKey(step, number) === section) ?? -1;
  if (!tab && index >= 0 && isLectureReview(id, route) && !lectureSections.has(route)) return route + "/reaction";
  return route;
}

function pathwayStudyLink(route, title, note) {
  const [id, section] = route.split("/");
  const chapter = lectureChapters.get(id);
  const href = "#" + studyRoute(route);
  if (chapter) return { id, href, title: title ?? chapter[0], note, area: "講義の復習" };
  const path = byId.get(id);
  if (!path) return null;
  const index = section ? path.steps.findIndex((step, i) => stepKey(step, i) === section) : -1;
  const area = isAtlasSupplement(path, index) ? "発展" : "代謝経路図";
  return { id, href, title: title ?? path.title, note, area };
}

function labStudyLink(id, title, note) {
  const { labMethodScope, labMethodUrl } = window.studySearch;
  const area = labMethodScope(id) === "reference" ? "研究例・補足" : "実験手法";
  return { id, href: labMethodUrl(id), title, note, area };
}

function studyLinksForPath(id) {
  const suggestions = (studySuggestions[id] ?? []).map(([route, note, title]) =>
    route.startsWith("lab/") ? labStudyLink(route.slice(4), title, note) : pathwayStudyLink(route, title, note));
  const existing = (relatedPaths[id] ?? [])
    .filter(target => !isLectureReview(target) || lectureChapters.has(target))
    .map(target => pathwayStudyLink(target));
  return [...suggestions, ...existing].filter(Boolean);
}

function pathwayIntroduction(id, path) {
  const [location, role] = pathwayIntroductions[id] ?? [path.location, path.summary];
  const intro = element("dl", "", "pathway-introduction");
  for (const [title, text] of [["概要", role], ["主な部位", location]]) {
    const description = element("dd");
    appendStudyText(description, text);
    intro.append(element("dt", title), description);
  }
  return intro;
}

const overviewCycleFigures = {
  tca: citrateCycleMap, urea: ureaCycleMap, lactate: coriCycleMap,
  "folate-sulfur": folateCycleMaps, "carnitine-shuttle": carnitineCycleMap,
};

const overviewFlowCompounds = new Map([
  ["グルコース","C00031"], ["ピルビン酸","C00022"], ["PEP","C00074"],
  ["乳酸","C00186"], ["グルコース6-リン酸","C00092"], ["グルコース1-リン酸","C00103"],
  ["グリセロール","C00116"], ["グリセロール3-リン酸","C00093"], ["フルクトース6-リン酸","C00085"],
  ["ジヒドロキシアセトンリン酸","C00111"], ["UDP-グルコース","C00029"], ["グリコーゲン","C00182"],
  ["アセチルCoA","C00024"], ["NADPH","C00005"], ["NADH","C00004"], ["NAD⁺","C00003"],
  ["ATP","C00002"], ["尿素","C00086"], ["チロシン","C00082"], ["L-DOPA","C00355"],
  ["ドーパミン","C03758"], ["アラキドン酸","C00219"], ["コレステロール","C00187"],
  ["リノール酸","C01595"], ["IMP","C00130"], ["dUMP","C00365"], ["dTMP","C00364"],
  ["UTP","C00075"], ["UMP","C00105"], ["メチオニン","C00073"], ["オキサロ酢酸","C00036"],
]);

function pathwaySummaryFigure(flow, caption) {
  const figure = element("figure", "", "lecture-visual pathway-summary-figure");
  figure.append(element("figcaption", caption));
  for (const row of flow.split(" ／ ")) {
    const titleEnd = row.indexOf("：");
    const line = element("div", "", "pathway-summary-row");
    if (titleEnd !== -1) figure.append(element("p", row.slice(0,titleEnd), "pathway-summary-label"));
    const parts = row.slice(titleEnd + 1).split(/\s+(→|⇄)\s+/);
    for (const [index, label] of parts.entries()) {
      if (index % 2) {
        const arrow = element("span", label, "pathway-summary-arrow");
        arrow.setAttribute("aria-label", label === "⇄" ? "可逆" : "次へ");
        line.append(arrow);
      } else {
        const box = element("span", "", "pathway-summary-stage");
        for (const [i, name] of label.split(" ＋ ").entries()) {
          if (i) box.append(" ＋ ");
          const route = compoundRoute(overviewFlowCompounds.get(name));
          if (route) {
            const link = element("a", name);
            link.href = "#" + route;
            box.append(link);
          } else box.append(name);
        }
        line.append(box);
      }
    }
    figure.append(line);
  }
  return figure;
}

function nadhShuttleComparison() {
  const routes = lectureComparison("細胞質NADHの電子が呼吸鎖に入る二つの経路", [
    ["リンゴ酸–アスパラギン酸シャトル",
      "細胞質で、NADHの電子を受け取ったオキサロ酢酸がリンゴ酸になる。",
      "リンゴ酸が内膜を越え、ミトコンドリア基質でNADHを生じる。",
      "基質のNADHから複合体Iへ電子を渡す。"],
    ["グリセロール3-リン酸シャトル",
      "細胞質で、NADHの電子を受け取ったジヒドロキシアセトンリン酸がグリセロール3-リン酸になる。",
      "内膜の膜間腔側で、GPD2の酵素結合FADが電子を受け取る。",
      "GPD2から内膜のユビキノン（Q）へ電子を渡す。"],
  ], "解糖などで生じた細胞質のNADH");
  const note = lectureText("p", "どちらの経路でも、細胞質のNADHは同じ区画でNAD⁺に戻り、電子が別の分子へ順に渡る。");
  note.append(" ", externalLink("二つのシャトルの反応を再構成した実験", "https://pubmed.ncbi.nlm.nih.gov/225221/"));
  routes.append(note);
  return routes;
}

function pathwayCompoundPreview(compound, label) {
  const structure = new Image();
  structure.src = "structures/" + compound + ".svg";
  structure.alt = label + "の構造式";
  const preview = FigureZoom.previewButton(structure);
  preview.textContent = structure.alt + "を拡大";
  preview.removeAttribute("aria-label");
  return preview;
}

function pathwayLandingStudy(id) {
  const section = element("section", "", "pathway-landing-study");
  section.dataset.pathwayStudy = id;
  if (id === "aa") {
    const pyridoxal = window.pyridoxalComparisonVectors;
    const pyridoxalStructures = pyridoxal && lectureChemicalFigure("アミノ基を受け取る前後の補酵素", {
      compounds: [
        {compound: "C00018", label: "ピリドキサール5′-リン酸（PLP）", depiction: pyridoxal.C00018,
          marks: [pyridoxal.C00018.site], detail: "橙の炭素にアルデヒド基がある。"},
        {compound: "C00647", label: "ピリドキサミン5′-リン酸（PMP）", depiction: pyridoxal.C00647,
          marks: [pyridoxal.C00647.site], detail: "同じ炭素にアミノ基が結合する。"},
      ],
      note: "遊離型の登録構造を同じ向き・縮尺で示す。ピリジン環とリン酸基の共通部分はそのまま残る。",
      references: [["PLPの登録構造", "https://www.kegg.jp/entry/C00018"],
        ["PMPの登録構造", "https://www.kegg.jp/entry/C00647"],
        ["PMPが結合したアスパラギン酸アミノ基転移酵素の構造", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9430417/"]],
    });
    pyridoxalStructures?.classList.add("aa-pyridoxal-structures");
    section.append(
      element("h3", "炭素骨格と窒素を分けて追う"),
      lectureText("p", "アミノ基転移では、アミノ酸の窒素が別の炭素骨格へ移る。脱アミノでは、アミノ酸から外れた窒素が遊離する。表で比べる二つの反応は、図の両矢印が示すように可逆である。表には、窒素を渡す向きと窒素を遊離させる向きを示す。"),
      lectureTable("アミノ基転移と酸化的脱アミノの比較", [
        ["反応", "炭素骨格の行き先", "窒素の行き先"],
        [
          [["アミノ基転移（アラニンアミノトランスフェラーゼ、ALT）"], ["アラニンの3炭素はピルビン酸に、α-ケトグルタル酸の5炭素はグルタミン酸になる。"], ["アラニンのアミノ基がα-ケトグルタル酸へ移り、グルタミン酸に残る。"]],
          [["酸化的脱アミノ（グルタミン酸デヒドロゲナーゼの例）"], ["グルタミン酸の5炭素はα-ケトグルタル酸に戻る。NAD⁺またはNADP⁺が電子を受け取る。"], ["窒素はアンモニアとして遊離し、生理的なpHでは主にアンモニウムイオン（NH₄⁺）になる。"]],
        ], "アスパラギン酸の4炭素は、アミノ基転移でオキサロ酢酸になる。ピルビン酸やα-ケトグルタル酸、オキサロ酢酸は糖やクエン酸回路の代謝につながる。肝臓では、遊離したアンモニウムの窒素を尿素合成に使える。",
        [["アラニンアミノ基転移の登録反応", "https://iubmb.qmul.ac.uk/enzyme/EC2/6/1/2.html"],
         ["ヒトのグルタミン酸デヒドロゲナーゼの反応", "https://reactome.org/content/detail/R-HSA-70589"]],
      ], true),
      element("h3", "PLPはアミノ基を一時的に受け取る"),
      lectureText("p", "ピリドキサール5′-リン酸（PLP）はビタミンB₆に由来し、アミノ基転移酵素の中で働く。受け取った窒素を次の分子へ渡すため、PLPとピリドキサミン5′-リン酸（PMP）の二つの形を行き来する。"),
      ...(pyridoxalStructures ? [pyridoxalStructures] : []),
      lectureFlow([
        "酵素に結合した補酵素の変化（ALTの例）",
        "アラニンがピルビン酸になる。PLPはアラニンからアミノ基を受け取り、PMPになる",
        "PMPがアミノ基をα-ケトグルタル酸へ渡す。グルタミン酸ができ、PLPが再生する",
      ], "再生したPLPは、酵素の中で次のアミノ基転移に使われる。"),
      annotationDisclosure(externalLink("アミノ基転移酵素の二つの反応とPLP・PMP", "https://pubmed.ncbi.nlm.nih.gov/35697072/")),
      element("h3", "アミノ酸の代謝が滞ると何が変わるか"),
      lectureText("p", "酵素の活性が下がっても材料が供給され続けると、反応の手前にある物質がたまりやすくなる。一方、その反応から供給される産物は減りうる。ほかの経路でも同じ産物を作れるか、同じ酵素や補酵素を使う反応がいくつあるかを確かめる。"),
      lectureComparison("酵素や補酵素を共有すると影響が広がる", [
        ["一つの酵素複合体を共有",
          "ロイシン、イソロイシン、バリンは、アミノ基を渡してそれぞれ別の分岐鎖α-ケト酸になる。",
          "三つのケト酸を処理する分岐鎖α-ケト酸脱水素酵素複合体（BCKDH）の働きが低下すると、ケト酸も、その手前のアミノ酸もたまりやすくなる。"],
        ["異なる酵素で同じ補酵素を共有",
          "補酵素とは酵素の反応を助ける分子で、テトラヒドロビオプテリン（BH₄）は複数のアミノ酸の水酸化に使われる。",
          "フェニルアラニン水酸化酵素（PAH）の働きが落ちると、フェニルアラニンからチロシンへの変換が滞る。BH₄の供給や再生が落ちると、その反応に加えて、ドーパミンやセロトニンを作る経路にも影響しうる。"],
      ], "酸化や水酸化を担う反応が進みにくくなる"),
      lectureText("p", "食事からの流入を調節すると、分解しにくい物質がたまる負担を減らせる。必須アミノ酸も体には必要なので、必要量を確保する。下流で作りにくくなった物質への対応は、流入の調節とは作用する場所が違う。"),
      annotationDisclosure(
        externalLink("分岐鎖アミノ酸の分解障害と蓄積", "https://www.ncbi.nlm.nih.gov/books/NBK1319/"),
        externalLink("BH₄を使う酵素と補酵素の異常", "https://doi.org/10.1186/s13023-020-01379-8"),
      ),
    );
  }
  if (id === "glutamate-amino-acids") {
    section.append(
      element("h3", "グルタミン酸に集まる炭素と窒素を分けて追う"),
      lectureText("p", "炭素骨格は分子内で炭素同士がつながった部分である。オルニチンとプロリンの炭素5個は、グルタミン酸5-セミアルデヒドで合流する。このセミアルデヒドの側鎖末端が酸化されるとグルタミン酸になる。一方、オルニチンの側鎖のアミノ基は、別の5炭素分子である2-オキソグルタル酸に移ってグルタミン酸を作る。"),
      lectureTable("反応ごとの炭素骨格と窒素の行き先", [
        ["反応", "炭素骨格", "窒素の行き先"],
        [
          [["オルニチンのアミノ基転移"], ["オルニチンの炭素5個はセミアルデヒドに、受け手の2-オキソグルタル酸の炭素5個はグルタミン酸に残る。"], ["側鎖末端のδ-アミノ基は移り、受け手からできるグルタミン酸のα-アミノ基になる。カルボキシ基の隣にあるα-アミノ基はセミアルデヒドに残る。"]],
          [["グルタミンの加水分解"], ["炭素5個はグルタミン酸に残る。"], ["側鎖末端のアミドの窒素が遊離する。α-アミノ基はグルタミン酸に残る。"]],
          [["グルタミン酸の酸化的脱アミノ"], ["炭素5個が2-オキソグルタル酸（α-ケトグルタル酸）になり、クエン酸回路につながる。"], ["α-アミノ基の窒素が遊離する。体内では主にアンモニウムイオン（NH₄⁺）として存在する。"]],
        ], "転移では窒素を別の分子へ渡す。脱アミノでは窒素が遊離する。グルタミナーゼで遊離する窒素は側鎖のアミドにあり、グルタミン酸脱水素酵素で遊離する窒素はα-アミノ基にある。",
        [["ヒトのオルニチンアミノトランスフェラーゼの基質選択性", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9136103/"],
         ["ヒトのグルタミナーゼの反応", "https://reactome.org/content/detail/R-HSA-70609"],
         ["ヒトのグルタミン酸脱水素酵素の反応", "https://reactome.org/content/detail/R-HSA-70589"]],
      ], true),
      lectureText("p", "図の酸化的脱アミノでは、水を使い、NAD⁺またはNADP⁺が電子を受け取る。肝臓のミトコンドリアでは、遊離した窒素の一部がカルバモイルリン酸に入り、尿素サイクルにつながる。尿素のもう一方の窒素はアスパラギン酸から入る。ヒスチジンの経路では、出発物質のα-アミノ基が初めに遊離し、後の段階でホルムイミノ基（炭素と窒素を含む基）がテトラヒドロ葉酸（THF）に渡る。"),
      annotationDisclosure(
        externalLink("2-オキソグルタル酸がクエン酸回路で使われる反応", "https://reactome.org/content/detail/R-HSA-9853506"),
        externalLink("ヒトの肝臓で遊離窒素を尿素へつなぐ反応", "https://reactome.org/content/detail/R-HSA-9955698"),
        externalLink("ヒトのヒスチジン分解の段階", "https://reactome.org/content/detail/R-HSA-70921"),
      ),
    );
  }
  if (id === "phenylalanine-tyrosine") {
    section.append(
      element("h3", "フェニルアラニンが増える二つの理由"),
      lectureText("p", "フェニルアラニン水酸化酵素（PAH）は、酸素とテトラヒドロビオプテリン（BH₄）を使い、フェニルアラニンの芳香環に水酸基を付けてチロシンに変える。PAH自体の働きが弱い場合と、反応を助けるBH₄の供給・再生に異常がある場合の両方で、血中フェニルアラニンが上がることがある。"),
      lectureComparison("フェニルアラニン以外にも影響が及ぶか", [
        ["PAHの働きが弱い場合",
          "フェニルアラニンの処理が遅れ、高値が続くと脳の発達に影響しうる。",
          "食事療法では必須アミノ酸として必要な量を確保しつつ、体に入るフェニルアラニンの量を調節する。"],
        ["BH₄の供給や再生が低下する場合",
          "チロシン水酸化酵素とトリプトファン水酸化酵素もBH₄を使う。BH₄が不足すると、L-DOPAを経るドーパミン合成と、5-ヒドロキシトリプトファンを経るセロトニン合成の両方が低下しうる。",
          "フェニルアラニンの管理に加え、病型に応じて補酵素の補充や、神経伝達物質の前駆体を補う対応を考える。"],
      ], "フェニルアラニンをチロシンに変える反応が滞る"),
      lectureText("p", "フェニルアラニンの濃度だけでは、PAHとBH₄のどちらに原因があるかを区別できない。BH₄の代謝に関わる物質や酵素活性の測定が、異常の位置を見分ける手掛かりになる。"),
      element("h3", "チロシンの先でどの物質がたまるか"),
      lectureText("p", "ホモゲンチジン酸1,2-ジオキシゲナーゼ（HGD）が十分に働かないとホモゲンチジン酸が増える。この物質を多く含む尿は、空気に触れて酸化が進むと黒っぽくなる。フマリルアセト酢酸ヒドラーゼ（FAH）の働きが弱い場合は、別の段階でフマリルアセト酢酸が処理されにくくなり、サクシニルアセトンなども生じる。"),
      lectureText("p", "FAHが働くとフマル酸とアセト酢酸が同時にできる。フマル酸はクエン酸回路を経て糖新生に使える骨格になり、アセト酢酸はケトン体である。"),
      annotationDisclosure(
        externalLink("フェニルアラニン水酸化酵素欠損症の解説", "https://www.ncbi.nlm.nih.gov/books/NBK1504/"),
        externalLink("BH₄欠乏症の機構と診断・治療の国際指針", "https://doi.org/10.1186/s13023-020-01379-8"),
        externalLink("ヒトのフェニルアラニン・チロシン分解と障害される反応", "https://www.kegg.jp/network/nt06016%2BN00708"),
      ),
    );
  }
  if (id === "cancer") {
    section.append(
      element("h3", "乳酸ができる経路と増殖に使う炭素を追う"),
      lectureText("p", "ワールブルグ効果では、酸素がある条件でもグルコースを多く取り込み、解糖でできたピルビン酸の一部を乳酸にする。乳酸デヒドロゲナーゼ（LDH）がNAD⁺を再生し、解糖を続けられる。ミトコンドリアでの呼吸や、増殖に使う分子の合成も並行して起こりうる。"),
      lectureText("p", "条件によって、グルタミンの炭素からできた2-オキソグルタル酸にCO₂を加え、NADPHを使ってイソクエン酸へ変換する。これが還元的カルボキシル化である。その先でクエン酸を作り、脂質合成の材料を得られる。"),
      lectureText("p", "一部の変異型イソクエン酸デヒドロゲナーゼ（IDH）は、同じ2-オキソグルタル酸をNADPHで還元して（R）-2-ヒドロキシグルタル酸を作る。この産物は、DNAやヒストンの修飾を変える酵素など、2-オキソグルタル酸を使う酵素の働きに影響する。"),
      annotationDisclosure(
        externalLink("変異型IDH1が作る2-ヒドロキシグルタル酸の原著", "https://pubmed.ncbi.nlm.nih.gov/19935646/"),
        externalLink("還元的カルボキシル化でクエン酸を作る条件を調べた原著", "https://pubmed.ncbi.nlm.nih.gov/22101431/")
      ),
    );
  }
  if (id === "base-degradation") {
    section.append(
      element("h3", "環が残る分解と環を開く分解"),
      lectureText("p", "プリンヌクレオチドでは、リン酸基と糖が外れた後、ヒポキサンチンやグアニンなどからキサンチンに合流する。キサンチン酸化還元酵素（XOR）はヒポキサンチンからキサンチン、キサンチンから尿酸への二つの酸化を担う。ヒトの経路では二つの環が残り、尿酸が最終産物になる。"),
      lectureText("p", "ピリミジンでは、ウラシルとチミンの環の二重結合を還元してから、水を使って環を開く。さらに分解すると、ウラシルの枝ではβ-アラニン、チミンの枝ではメチル基が一つ多いβ-アミノイソ酪酸ができる。この二つの枝は、さらに進むとアセチルCoAとプロピオニルCoAに分かれる。"),
      annotationDisclosure(
        externalLink("ヒトのプリン代謝経路", "https://www.kegg.jp/pathway/hsa00230"),
        externalLink("ヒトのピリミジン代謝経路", "https://www.kegg.jp/pathway/hsa00240")
      ),
    );
  }
  if (id === "ppp") {
    section.append(
      element("h3", "酸化段階と非酸化段階で何を取り出すか"),
      lectureText("p", "グルコース6-リン酸を酸化するとラクトンができる。ラクトンは水で開環して6-ホスホグルコン酸になり、次の酸化で炭素が一つ二酸化炭素として離れる。残った5炭素はリブロース5-リン酸に入り、二つの酸化反応でNADP⁺を計2分子還元する。"),
      lectureText("p", "細胞が核酸の材料を必要とするとき、リブロース5-リン酸からリボース5-リン酸を作る。NADPHを多く使う状況では、余った五炭糖リン酸をフルクトース6-リン酸とグリセルアルデヒド3-リン酸に変え、解糖系につなげられる。五炭糖が必要な場合は、図の非酸化段階の反応を逆向きに使うこともできる。"),
    );
  }
  if (id === "pdh") {
    section.append(
      element("h3", "三つの酵素で炭素と電子を受け渡す"),
      lectureText("p", "ピルビン酸デヒドロゲナーゼ複合体（PDH）は、ミトコンドリア基質でピルビン酸を酸化的に脱炭酸する。脱炭酸で元の3炭素のうち1個を放出し、残る2個をアセチル基として補酵素A（CoA）に渡す。"),
      lectureTable("ピルビン酸デヒドロゲナーゼ複合体の分担", [
        ["構成酵素", "反応で起こること"],
        [
          [["E1（ピルビン酸デヒドロゲナーゼ）"], ["チアミン二リン酸（TPP）を使って二酸化炭素を外す。残る部分を酸化しながら、アセチル基をE2のリポアミドに渡す。"]],
          [["E2（ジヒドロリポアミドアセチルトランスフェラーゼ）"], ["アセチル基をリポアミドからCoAへ移し、アセチルCoAを作る。"]],
          [["E3（ジヒドロリポアミドデヒドロゲナーゼ）"], ["還元されたリポアミドから、FADを経てNAD⁺に電子を渡す。NADHが生じ、リポアミドを再び使える。"]],
        ], "最終的に炭素は二酸化炭素とアセチルCoAに分かれ、電子はNADHに移る。",
        [["ヒトのピルビン酸デヒドロゲナーゼ複合体の反応", "https://reactome.org/content/detail/R-HSA-9861559"]],
      ], true),
      element("h3", "取り込みと酸化を別々に調べる"),
      lectureText("p", "細胞質でできたピルビン酸は、ミトコンドリア内膜の担体（MPC）を通って基質に入る。内膜を越える量が減っても、基質内のPDHの活性が落ちても、アセチルCoAの供給は減りうる。どの段階で滞るかを知るには、ミトコンドリアへの取り込みと、ピルビン酸を直接酵素に供給したときの活性を別々に調べる。"),
    );
  }
  if (id === "lactate") {
    section.append(
      element("h3", "乳酸の炭素とATP収支を追う"),
      lectureText("p", "筋や赤血球では、乳酸デヒドロゲナーゼ（LDH）がピルビン酸を乳酸に還元し、NADHをNAD⁺に戻す。肝では同じ反応が逆向きに進み、乳酸がピルビン酸になって糖新生に入る。"),
      lectureText("p", "血中グルコース1分子から乳酸2分子を作ると、筋や赤血球でATPが正味2分子増える。肝が乳酸2分子からグルコース1分子を再生する過程では、ATP4分子とGTP2分子を使う。全体ではATP換算で4分子分を消費する。"),
    );
  }
  if (id === "metabolic-overview") {
    section.append(
      element("h3", "脂肪とアミノ酸から糖へ入る炭素を分ける"),
      lectureText("p", "脂肪を分解すると、グリセロールと脂肪酸ができる。グリセロールは肝でグリセロール3-リン酸を経てジヒドロキシアセトンリン酸になり、糖新生に入る。糖原性アミノ酸も、ピルビン酸やオキサロ酢酸などを経て糖に炭素を渡せる。"),
      lectureText("p", "ヒトではアセチルCoAをピルビン酸に戻す経路がない。アセチルCoAをクエン酸回路に入れても、1周の収支では入った2炭素と同じ数がCO₂として出る。そのため、偶数鎖脂肪酸が供給するアセチルCoAから糖を正味で増やすことはできない。奇数鎖脂肪酸の末端で生じるプロピオニルCoAはスクシニルCoAを経て糖新生に炭素を渡せる。"),
      annotationDisclosure(externalLink("糖新生に炭素を供給する物質", "https://www.ncbi.nlm.nih.gov/books/NBK544346/")),
    );
  }
  if (id === "cytosolic-pla2") {
    section.append(
      element("h3", "リン脂質のどの結合が変わるか"),
      lectureText("p", "グリセロールのsn-1とsn-2は、別々の炭素に付いた脂肪鎖の位置を表す。図のホスファチジルコリン（PC）は、sn-1にパルミトイル基、sn-2にアラキドノイル基を持つ。脂肪鎖が一本残ったPCを、リゾホスファチジルコリン（LPC）と呼ぶ。"),
      lectureTable("細胞質ホスホリパーゼA₂各型で追う生成物", [
        ["型", "図で追う結合と生成物"],
        [
          [["α"], ["sn-2のエステル結合を加水分解し、アラキドン酸を放す。sn-1のパルミトイル基はLPCに残る。"]],
          [["δ"], ["図ではsn-1のエステル結合を切る。sn-2のアラキドノイル基がLPCに残る。"]],
          [["β"], ["LPCに残った脂肪鎖を外すと、グリセロホスホコリン（GPC）が生じる。"]],
          [["ε"], ["PCの脂肪鎖の一つをホスファチジルエタノールアミン（PE）の窒素へ移す。窒素にアシル基を持つNAPEと、脂肪鎖が一本残ったLPCが生じる。"]],
          [["γ"], ["図ではNAPEから酸素に結合した脂肪鎖が外れる。窒素に結合した鎖が残った中間体から、N-アシルエタノールアミン（NAE）を作れる。"]],
          [["ζ"], ["PCやPEを加水分解し、基質に応じてアラキドン酸やドコサヘキサエン酸（DHA）などを放す。"]],
        ], "NAEには鎖の違いによる複数の分子種がある。図はパルミトイル基を持つPEAの例を示す。",
        [["ε型のアシル基転移を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/29447909/"]],
      ], true),
    );
  }
  if (id === "lipid-signaling-and-messengers") {
    section.append(
      element("h3", "膜に残る脂質と細胞質へ広がる分子"),
      lectureText("p", "PLCβがPI(4,5)P₂を加水分解すると、脂肪鎖を持つジアシルグリセロール（DAG）が膜面に残り、イノシトール1,4,5-三リン酸（IP₃）は細胞質に広がる。IP₃が小胞体の受容体に結合すると、Ca²⁺が細胞質へ出る。図のCa²⁺依存性プロテインキナーゼC（PKC）には、DAGとCa²⁺の両方が作用する。"),
      element("h3", "イノシトール環の3位にリン酸を付ける経路"),
      lectureText("p", "PI3KはPI(4,5)P₂の環の3位にリン酸基を付ける。PI(3,4,5)P₃は膜でAktを引き寄せ、活性化に必要なリン酸化を受けやすくする。PTENは3位のリン酸基を外してPI(4,5)P₂に戻す。"),
      lectureFigure("lipid-inositol-positions", "イノシトール環のリン酸位置によるホスホイノシチドの分類",
        "環の3・4・5位のうち、どこがリン酸化されるかによって分類する。",
        [["ホスホイノシチドが膜タンパク質を制御する仕組み", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4485992/"]],
        "mechanisms/authored-lipid-inositol-positions-1.svg"),
    );
  }
  if (id === "leukotrienes") {
    section.append(
      element("h3", "LTA₄から分かれる二つの行き先"),
      lectureText("p", "5-リポキシゲナーゼはアラキドン酸の5位に酸素を取り込み、続いて5位と6位をつなぐエポキシ環を作る。LTA₄加水分解酵素が環を開くとLTB₄になる。もう一方では、グルタチオンのシステインの硫黄がLTA₄に結合し、LTC₄になる。"),
      lectureText("p", "LTC₄からグルタミン酸が外れるとLTD₄になり、グリシンが外れるとLTE₄になる。三つともシステイン由来の部分が残る。LTB₄はBLT1などに作用して好中球の遊走に関わる。LTC₄などのシステイニルロイコトリエンは別の受容体を介して気道の収縮などに関わる。"),
      annotationDisclosure(externalLink("ヒトのロイコトリエン合成", "https://reactome.org/content/detail/R-HSA-2142691")),
    );
  }
  if (id === "adipocyte-lipolysis") {
    section.append(
      element("h3", "脂肪滴の貯蔵脂質から脂肪酸を外す"),
      lectureText("p", "脂肪滴を覆うペリリピンは、分解酵素が貯蔵脂質に近づくのを調節する。βアドレナリン受容体が刺激されると、細胞内のサイクリックAMP（cAMP）が増え、プロテインキナーゼA（PKA）が働く。PKAはペリリピンやホルモン感受性リパーゼ（HSL）をリン酸化し、脂肪酸を動員しやすくする。"),
      lectureText("p", "脂肪組織トリグリセリドリパーゼ（ATGL）、HSL、モノアシルグリセロールリパーゼ（MGL）の順に、エステル結合を水で一つずつ切る。トリアシルグリセロール1分子から、脂肪酸3分子とグリセロール1分子ができる。血液に出た脂肪酸はアルブミンに結合して運ばれ、グリセロールは肝臓などで利用される。"),
      annotationDisclosure(externalLink("脂肪細胞の三段階の脂肪分解とその制御", "https://pubmed.ncbi.nlm.nih.gov/24577718/")),
    );
  }
  if (id === "lipid-fates") {
    section.append(
      element("h3", "同じ脂肪酸が貯蔵と膜に分かれる"),
      lectureText("p", "図のパルミトイルCoAはパルミチン酸を反応に使える形にしたものである。脂肪酸の鎖は、グリセロールにエステル結合でつながる。トリアシルグリセロール（TAG）は脂肪酸の鎖を3本持って脂肪滴にたまり、ホスファチジルコリン（PC）は鎖を2本と水になじむリン酸・コリンの頭部を持って膜の材料になる。"),
      lectureText("p", "別の脂肪酸であるアラキドン酸は、膜のリン脂質から外れて遊離すると、シクロオキシゲナーゼ（COX）の経路に入り、プロスタグランジンE₂などの局所で働く分子になる。図の下段はこの経路を独立して示す。"),
      element("h3", "炭素を増やす反応と二重結合を増やす反応"),
      lectureText("p", "伸長はカルボキシ基側に炭素を2個加える。不飽和化は鎖に二重結合を一つ加える。Δはカルボキシ基側から数えた二重結合の位置、n（ω）はメチル末端に一番近い二重結合の位置である。例えば18:2 Δ9,12は18炭素の脂肪酸で、二重結合が2個あり、n-6系列に属する。"),
      lectureText("p", "ヒトでは、脂肪酸の伸長と不飽和化は主に小胞体の膜で進む。長鎖脂肪酸の不飽和化では、膜にある酵素が酸素を使ってアシルCoAの炭素鎖に二重結合を入れる。例えばステアロイルCoA不飽和化酵素（SCD）は、ステアロイルCoAの9位に二重結合を入れてオレオイルCoAにする。"),
      lectureTable("ヒトでの多価不飽和脂肪酸の二つの系列", [
        ["系列", "食事から得る出発物質", "体内での変換の例"],
        [
          [["n-6"], ["リノール酸（18:2 Δ9,12）"], ["Δ6不飽和化で18:3、伸長で20:3、Δ5不飽和化でアラキドン酸（20:4）になる。"]],
          [["n-3"], ["α-リノレン酸（18:3 Δ9,12,15）"], ["同じ順序でEPA（20:5）まで進む。その後、伸長と不飽和化でできた24炭素の脂肪酸をペルオキシソームで短くするとDHA（22:6）になる。"]],
        ], "ヒトには18炭素の脂肪酸にΔ12・Δ15の二重結合を入れる酵素がないため、出発物質のリノール酸とα-リノレン酸を食事から得る。各系列の下流産物は、体内での変換量や発達段階も踏まえて食事からの供給を考える。",
        [["哺乳類の脂質合成と不飽和化","https://pmc.ncbi.nlm.nih.gov/articles/PMC8578989/"],
         ["脂肪酸を不飽和化する酵素と細胞内の位置","https://pmc.ncbi.nlm.nih.gov/articles/PMC3540860/"],
         ["DHA合成で起こる伸長と短縮","https://www.jlr.org/article/S0022-2275%2820%2931264-5/fulltext"]],
      ], true),
    );
  }
  if (id === "trna-aminoacylation") {
    section.append(
      element("h3", "アミノ酸を付ける部位と校正する部位"),
      lectureText("p", "イソロイシルtRNA合成酵素（IleRS）は、ATPを使ってアミノ酸をAMPにつなぎ、活性化する。その後、アミノ酸をtRNAの3′末端にあるアデノシン（A76）へ移す。図の正しい枝では、イソロイシンを持つtRNAができる。"),
      lectureText("p", "バリンはイソロイシンより側鎖が小さく、活性化の部位に入ることがある。誤ってバリンがtRNAに付いた場合、校正部位でアミノ酸とA76をつなぐエステル結合に水を加え、バリンを外す。このtRNAは次の反応で再び使える。"),
      annotationDisclosure(externalLink("IleRSの活性化と校正の部位を比べた構造解析", "https://doi.org/10.1126/science.280.5363.578")),
    );
  }
  if (id === "protein-posttranslational-modifications") {
    section.append(
      element("h3", "同じリシンに付く二種類の基"),
      lectureChemicalFigure("リシン側鎖のアセチル化とメチル化", {
        compounds: [
          {compound:"literature-1308203", depiction:window.studyRegisteredLectureComparisonVectors?.["literature-1308203"], label:"修飾前のリシン", detail:"側鎖末端にアミノ基がある。"},
          {compound:"literature-1308204", depiction:window.studyRegisteredLectureComparisonVectors?.["literature-1308204"], label:"アセチル化したリシン", detail:"側鎖の窒素にアセチル基が付き、アミドになる。"},
          {compound:"literature-1308205", depiction:window.studyRegisteredLectureComparisonVectors?.["literature-1308205"], label:"メチル化したリシン", detail:"側鎖の窒素にメチル基が付く。"},
        ],
        note:"構造式には、タンパク質のうちリシンの側鎖を含む部分を示す。アセチル化とメチル化を比べるときは、同じ側鎖の末端に追加された基を追う。",
        references:[["ヒストンでのアセチル化・メチル化と電荷の変化","https://pmc.ncbi.nlm.nih.gov/articles/PMC3193420/"]],
      }),
      lectureText("p", "糖鎖のN型とO型は、タンパク質側にある結合原子から区別できる。N型はアスパラギンの側鎖にある窒素につながり、O型の代表例ではセリンやトレオニンの側鎖にある酸素につながる。"),
    );
  }
  if (id === "membrane") {
    section.append(
      element("h3", "貯蔵脂質と膜脂質で骨格を比べる"),
      lectureText("p", "グリセロール3-リン酸にアシル基を二つ付けるとホスファチジン酸になる。リン酸を外してできたジアシルグリセロール（DAG）にアシル基をもう一つ付けると、中性脂肪になる。ホスホコリンを付けると、極性の頭部を持つホスファチジルコリンになる。"),
      lectureText("p", "セラミドはセリンとパルミトイルCoAから作られる。スフィンガニンに別のアシル基をアミド結合で付けてから二重結合を入れる。セラミドにホスファチジルコリンのホスホコリンを移すと、スフィンゴミエリンとDAGができる。この二つの膜脂質は同じ頭部を持ち、結合する骨格が異なる。"),
      annotationDisclosure(
        externalLink("ヒトのグリセロリン脂質合成", "https://reactome.org/content/detail/R-HSA-1483206"),
        externalLink("セラミドへのホスホコリン転移", "https://reactome.org/content/detail/R-HSA-429798"),
      ),
    );
  }
  if (id === "beta" || id === "fa") {
    section.append(
      element("h3", "β酸化と脂肪酸合成の1周を比べる"),
      lectureText("p", "担体はアシル基を反応の間に保持する分子である。β酸化ではCoAを使い、脂肪酸合成では酵素複合体のアシルキャリアタンパク質（ACP）を使う。カルボニル炭素を1番と数えると、隣の炭素が2番、その次がβ位の3番にあたる。"),
      fattyAcidRedoxComparison(),
    );
  }
  if (id === "beta") {
    section.append(
      element("h3", "1周とパルミチン酸1分子の内訳"),
      lectureText("p", "最初の酸化でFADが電子を受け取る。水和でできた3位の水酸基は次の酸化でケト基に変わり、NADHが生じる。最後にCoAを使って切断し、カルボニル側の2炭素をアセチルCoAとして取り出す。16炭素のパルミチン酸では最後の4炭素が二つのアセチルCoAになるため、7周でアセチルCoAが8分子できる。"),
      lectureText("p", "脂肪酸を最初に活性化するとATPはAMPとピロリン酸になり、高エネルギーリン酸結合2個分を消費する。長鎖のアシル基を基質まで運ぶときはカルニチンに一時的に移し、内膜を越えた側でCoAに戻す。"),
      annotationDisclosure(externalLink("ヒトのパルミトイルCoAの最初のβ酸化", "https://reactome.org/content/detail/R-HSA-77305")),
    );
  }
  if (id === "fa") {
    section.append(
      element("h3", "マロニルCoAの使い道と伸長に必要な量"),
      lectureText("p", "細胞質ではクエン酸からアセチルCoAを取り出す。アセチルCoAカルボキシラーゼ（ACC）がビオチンを介して炭素を一つ付け、ATPを使ってマロニルCoAを作る。マロニル基は脂肪酸合成酵素のACPへ移り、縮合のときに付けた炭素がCO₂として外れる。"),
      lectureText("p", "最初のアセチル基は2炭素である。縮合・還元・脱水・還元を1回行うごとにマロニル基由来の2炭素が増え、NADPHを2分子使う。7回繰り返すと16炭素に達するため、マロニルCoAは7分子、NADPHは14分子必要になる。マロニルCoAは長鎖アシル基の取り込みを担うCPT Iにも作用し、ミトコンドリアでのβ酸化への流入を抑える。"),
      annotationDisclosure(externalLink("ヒトの脂肪酸合成でパルミチン酸を作る反応", "https://reactome.org/content/detail/R-HSA-75872")),
    );
  }
  if (id === "ketone") {
    section.append(
      element("h3", "肝臓で作り、肝外で使う理由"),
      lectureText("p", "絶食時には脂肪組織から脂肪酸が供給され、肝ではβ酸化でアセチルCoAが増える。糖新生に炭素が使われる状態ではクエン酸回路へ回る量に制約がかかり、アセチルCoAの一部はケトン体の合成に向かう。アセト酢酸をβ-ヒドロキシ酪酸に変えるときは、NADHを使う。アセト酢酸の一部は脱炭酸してアセトンになる。"),
      lectureText("p", "肝外ではβ-ヒドロキシ酪酸を酸化してアセト酢酸に戻す。SCOTはスクシニルCoAからアセト酢酸にCoAを移す酵素で、生じたアセトアセチルCoAは二つのアセチルCoAに分かれる。肝細胞ではSCOTがほとんど発現せず、自分で作ったケトン体を同じ経路で利用しにくい。"),
      annotationDisclosure(externalLink("肝臓と肝外組織でのケトン体の合成・利用", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8922216/")),
    );
  }
  if (id === "nitrogen-transport") {
    section.append(
      element("h3", "アラニンとグルタミンに窒素が入る場所"),
      lectureText("p", "アラニンが運ぶ窒素は、カルボキシ基の隣にあるα-アミノ基にある。グルタミンは、グルタミン酸にあったα-アミノ基の窒素に加え、側鎖末端のアミドにも窒素を一つ持つ。アミドはカルボニル基に窒素が結合した構造で、図ではこの窒素を橙で示す。"),
      lectureTable("組織ごとに炭素と窒素の行き先を追う", [
        ["場所", "反応", "炭素と窒素の行き先"],
        [
          [["骨格筋から肝臓へ"], ["アラニンアミノトランスフェラーゼ（ALT）が、グルタミン酸のアミノ基をピルビン酸に移す。"], ["ピルビン酸の炭素3個と移った窒素がアラニンになる。肝臓では逆向きに進み、炭素は糖新生に使えるピルビン酸に、窒素はグルタミン酸に入る。"]],
          [["末梢組織から肝臓や腎臓へ"], ["グルタミン合成酵素（GS）がATPを使い、グルタミン酸にアンモニウム由来の窒素を付ける。"], ["炭素5個とα-アミノ基はそのままグルタミンに残り、付け加わった窒素が側鎖のアミドに入る。"]],
          [["肝臓と腎臓でのグルタミン分解"], ["グルタミナーゼがアミドを加水分解してアンモニウムを放出する。残ったグルタミン酸からも、グルタミン酸脱水素酵素が別の窒素を遊離させうる。"], ["肝臓では遊離した窒素を尿素合成に使える。腎臓では生じたアンモニウムの一部が尿に排泄され、体内の酸を除くのに役立つ。"]],
        ], "図の肝臓への経路と、表の腎臓でのアンモニウム排泄を区別する。尿素は肝臓で合成され、血液で腎臓に運ばれて尿に出る。",
        [["臓器間のアラニン・グルタミン代謝", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11241752/"],
         ["腎臓でのグルタミン輸送とアンモニウム生成", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4919214/"]],
      ], true),
    );
  }
  if (id === "leucine-degradation") {
    section.append(
      element("h3", "三つの分岐鎖アミノ酸に共通する分解段階"),
      lectureText("p", "ロイシン、イソロイシン、バリンはいずれも炭素鎖に枝がある必須アミノ酸である。最初に分岐鎖アミノ基転移酵素（BCAT）がアミノ基を移し、それぞれに対応するα-ケト酸を作る。次の段階では同じ分岐鎖α-ケト酸脱水素酵素複合体（BCKDH）が、各ケト酸を酸化しながら二酸化炭素を外し、別々のアシルCoAに変える。"),
      lectureComparison("三つの基質がそれぞれ異なる産物になる", [
        ["ロイシン", "α-ケトイソカプロン酸になる", "BCKDHでイソバレリルCoAになる"],
        ["イソロイシン", "α-ケト-β-メチル吉草酸になる", "BCKDHで2-メチルブチリルCoAになる"],
        ["バリン", "α-ケトイソ吉草酸になる", "BCKDHでイソブチリルCoAになる"],
      ], "最初はアミノ基転移。その次に同じ酵素複合体が働く"),
      element("h3", "炭素骨格が行き着く物質"),
      lectureText("p", "ロイシンの分解では、脱炭酸で炭素が一つ減った後、メチルクロトニルCoAカルボキシラーゼ（MCC）が重炭酸から炭素を一つ加える。水が加わってできるHMG-CoAは、HMG-CoAリアーゼによってアセチルCoAとアセト酢酸に分かれる。"),
      lectureTable("分岐鎖アミノ酸の分解で生じる物質", [
        ["アミノ酸", "分解で行き着く物質", "糖原性とケト原性"],
        [
          [["ロイシン"], ["アセチルCoAとアセト酢酸"], ["ケト原性"]],
          [["イソロイシン"], ["アセチルCoAとスクシニルCoA"], ["糖原性とケト原性"]],
          [["バリン"], ["スクシニルCoA"], ["糖原性"]],
        ], "スクシニルCoAの炭素はクエン酸回路を経て糖新生に利用できる。アセチルCoAとアセト酢酸からは、ヒトの細胞でグルコースを正味に作ることはできない。",
        [["ヒトでの分岐鎖アミノ酸の分解", "https://reactome.org/content/detail/R-HSA-70895"]],
      ], true),
      lectureText("p", "メープルシロップ尿症ではBCKDHの活性が低く、分岐鎖α-ケト酸と対応するアミノ酸がたまりやすい。とくに血中ロイシンの上昇は脳への影響と関係する。食事管理は分解しにくいアミノ酸の流入を調節するもので、成長やタンパク質合成に必要な量は確保する。"),
      annotationDisclosure(
        externalLink("分解段階、代謝異常と食事管理", "https://www.ncbi.nlm.nih.gov/books/NBK1319/"),
        externalLink("新生児期から診療を受けた患者群の血中ロイシンの分析", "https://pubmed.ncbi.nlm.nih.gov/33300147/"),
      ),
    );
  }
  if (id === "chol") {
    const comparison = lectureChemicalFigure("ラノステロールとコレステロールの四環", {
      compounds: [
        {compound:"C01724", label:"ラノステロール（C30）", depiction:window.pathwayComparisonVectors?.C01724},
        {compound:"C00187", label:"コレステロール（C27）", depiction:window.pathwayComparisonVectors?.C00187},
      ],
      note:"左からA、B、C、D環を同じ向きと縮尺で示す。ラノステロールから複数の反応を経て、環の4位に付いた二つのメチル基と14位に付いた一つのメチル基が外れる。二重結合の位置や側鎖の結合も変わる。",
      references:[["ヒトのコレステロール合成経路", "https://www.kegg.jp/entry/hsa00100"]],
    });
    comparison.classList.add("sterol-skeleton-comparison");
    section.append(comparison);
  }
  if (id === "steroid-hormones") {
    section.append(
      lectureTable("代表的なステロイドホルモンが働く受容体", [
        ["ホルモン", "主な受容体", "作用の例"],
        [
          [["コルチゾール（C21）"], ["グルココルチコイド受容体（GR）"], ["肝などで糖やアミノ酸の代謝に関わる遺伝子の発現を調節する。"]],
          [["アルドステロン（C21）"], ["ミネラルコルチコイド受容体（MR）"], ["腎臓の遠位ネフロンでNa⁺の再吸収を促す。"]],
          [["テストステロン（C19）"], ["アンドロゲン受容体（AR）"], ["標的組織でアンドロゲンに応答する遺伝子の発現を調節する。"]],
          [["エストラジオール（C18）"], ["エストロゲン受容体（ER）"], ["標的組織でエストロゲンに応答する遺伝子の発現を調節する。"]],
        ], "表は細胞内の受容体を介した転写調節の例を示す。標的細胞にどの受容体があるかによって応答が変わる。腎臓の一部では、酵素がコルチゾールをコルチゾンに変え、アルドステロンによるMRの調節を助ける。",
        [["ステロイドホルモン受容体と転写（Reactome）", "https://reactome.org/content/detail/R-HSA-3371497"],
         ["MRの作用が組織で異なる理由を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/2902493/"]],
      ], true),
    );
  }
  if (id === "lipoprotein-transport") {
    section.append(
      lectureTable("粒子の目印と、脂質や粒子を受け取る相手", [
        ["粒子または成分", "受け渡しを担う分子", "何が移るか"],
        [
          [["LDL"], ["LDL上のApoB-100と細胞のLDL受容体"], ["肝や末梢の細胞に粒子ごと入り、細胞内でコレステロールが取り出される。"]],
          [["IDLなどのレムナント（脂質を渡した後の粒子）"], ["粒子上のApoEと肝のLDL受容体など"], ["粒子の一部が肝に回収される。血液中に残るIDLの一部からLDLが生じる。"]],
          [["脂質の少ないApoA-IからできるHDL"], ["末梢細胞のABCA1、HDL上で働くLCAT、肝のSR-BI"], ["末梢細胞が脂質を渡し、HDL上でコレステロールがエステル化される。肝のSR-BIはエステルを粒子から選択的に取り込む。"]],
        ], "細胞への入口で粒子ごと取り込む場合と、粒子から脂質を受け取る場合がある。LPLは粒子中のトリアシルグリセロールを分解する酵素であり、細胞が粒子を受け取る受容体とは役割が異なる。",
        [["ヒトのリポタンパク質と受容体（Endotext）", "https://www.ncbi.nlm.nih.gov/books/NBK305896/"],
         ["SR-BIがHDLから脂質を受け取ることを示した実験", "https://pubmed.ncbi.nlm.nih.gov/8560269/"]],
      ], true),
      element("h3", "動脈壁にたまる脂質と、組織からの回収"),
      lectureText("p", "LDLは血液中でコレステロールを運ぶ粒子である。動脈の内皮を越えて内膜に入った粒子の一部が、周囲の細胞外基質に結合してとどまる。粒子の脂質やタンパク質が酸化などで変わると、内膜のマクロファージが取り込む経路にも入る。"),
      lectureComparison("コレステロールが移る場所と向き", [
        ["血液から動脈内膜へ",
          "内膜に残ったLDLが酸化などの変化を受ける",
          "マクロファージがCD36などのスカベンジャー受容体で修飾された粒子を取り込む",
          "コレステロールエステルの脂肪滴がたまり、泡沫細胞になる。泡沫細胞や炎症、組織の変化が重なってプラークが形成される"],
        ["組織から血液と肝臓へ",
          "末梢組織の細胞がABCA1などを介して、遊離コレステロールをアポA-Iなどに渡す",
          "HDLが血液中を移動し、運んだコレステロールを肝臓に渡す",
          "肝臓から胆汁へ出たコレステロールや胆汁酸のうち、小腸で再吸収されずに便へ出た分が、体外への排出につながる"],
      ], "コレステロールは粒子や輸送体を介して移る"),
      lectureText("p", "LDL受容体による細胞の通常の取り込みもある。内膜で修飾LDLを取り込んで泡沫細胞になる経路を区別すると、血液中の運搬と、動脈壁で起こる蓄積をつなげて理解できる。HDLに含まれるコレステロール量と、細胞から肝へ実際に運ばれる速さも別の指標である。"),
      annotationDisclosure(
        externalLink("内膜でのLDLの滞留を調べたマウスの実験", "https://www.nature.com/articles/nature00804"),
        externalLink("マクロファージが修飾LDLを取り込む仕組みを調べた実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC300829/"),
        externalLink("ヒト細胞でABCA1を介したコレステロールの排出を調べた実験", "https://pubmed.ncbi.nlm.nih.gov/14747463/"),
        externalLink("マウスで組織からのコレステロールの回収と排出を追った実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1236682/"),
      ),
    );
  }
  if (id === "biogenic-amines") {
    section.append(
      element("h3", "チロシンから神経伝達物質と皮膚の色素へ"),
      lectureText("p", "神経細胞では、チロシン水酸化酵素（TH）がL-チロシンに水酸基を付けてL-DOPAを作る。そこから脱炭酸酵素が二酸化炭素を外し、ドーパミンを作る。皮膚の色素細胞では、チロシナーゼ（TYR）がL-チロシンの水酸化とL-DOPAの酸化を担い、メラニンの合成につながる。"),
      lectureFigure("tyrosine-branches",
        "チロシンとL-DOPAの共通骨格をそろえた。神経細胞では脱炭酸でドーパミン、色素細胞では酸化でL-ドーパキノンへ進む。",
        "図は主な分子の構造変化を示す。アミノ酸は双性イオン、ドーパミンはアミノ基に正電荷がある形で描いた。ドーパキノンから先には複数の反応があり、多様なメラニン色素ができる。",
        [["ヒトでのドーパミン合成経路", "https://release.reactome.org/content/detail/R-ALL-209849"],
          ["哺乳類のチロシナーゼが触媒する反応", "https://pubmed.ncbi.nlm.nih.gov/6810464/"],
          ["ヒトのチロシナーゼと色素", "https://medlineplus.gov/genetics/gene/tyr/"]],
        "mechanisms/authored-tyrosine-branches.svg",
        "mechanisms/authored-tyrosine-branches-compact.svg"),
      lectureText("p", "皮膚の色が薄くなる理由を考えるときは、色素細胞1個が作るメラニンの量と、色素細胞の数を分けて考える。チロシナーゼの活性が低いと色素合成が進みにくい。尋常性白斑では、色の抜けた皮膚で色素細胞が減っていることが観察されている。"),
      annotationDisclosure(
        externalLink("白斑の皮膚で色素細胞の数を調べた研究", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8686160/"),
      ),
    );
  }
  if (id === "mediator") {
    section.append(
      element("h3", "膜から遊離したアラキドン酸が二つの経路へ進む"),
      lectureText("p", "図の膜リン脂質では、アラキドン酸はグリセロール骨格の2番目の位置（sn-2）に結合している。細胞質型ホスホリパーゼA₂α（cPLA₂α）が水を使ってこの結合を切ると、遊離アラキドン酸と、sn-1の脂肪酸が残ったリゾホスファチジルコリン（LPC）ができる。図は、膜のリン脂質の一つであるホスファチジルコリン（PC）の例を示す。"),
      lectureText("p", "遊離したアラキドン酸では、カルボキシ基の炭素を1位と数える。図では、比較する5分子の1〜4位を同じ向き・縮尺で描いた。シクロオキシゲナーゼ（COX）は酸素分子2個を使い、五員環を作って9位と11位を過酸化結合（–O–O–）でつなぎ、15位にヒドロペルオキシ基（–OOH）を加えてPGG₂を作る。同じ酵素のペルオキシダーゼ活性で15位がヒドロキシ基（–OH）に変わり、末端の酸素は水に移る。9位と11位をつなぐ酸素はPGH₂にも残る。"),
      lectureText("p", "5-リポキシゲナーゼ（5-LOX）は酸素分子1個を使い、5位に–OOHがついた5(S)-HPETEを作る。続いて水が外れると、5位と6位を一つの酸素がつなぐ三員環（エポキシド）ができる。これがロイコトリエンA₄（LTA₄）で、LTA₄からはロイコトリエンが、PGH₂からはプロスタノイドが作られる。"),
      annotationDisclosure(
        externalLink("ヒトのホスホリパーゼA₂による膜リン脂質の加水分解", "https://reactome.org/content/detail/R-HSA-111883"),
        externalLink("ヒトのCOX-2が行う酸素付加と過酸化物の還元", "https://www.uniprot.org/uniprotkb/P35354/entry"),
        externalLink("ヒトの5-LOXによる酸素付加", "https://reactome.org/content/detail/R-HSA-265296"),
        externalLink("ヒトの5-LOXによるLTA₄の形成", "https://reactome.org/content/detail/R-HSA-266051"),
      ),
    );
  }
  if (id === "glycogen") {
    section.append(
      element("h3", "直鎖を伸ばして枝を作る"),
      lectureText("p", "グリコーゲンの直鎖では、あるグルコースの1位が次のグルコースの4位につながる。これをα1→4結合と呼ぶ。枝の付け根では、枝側のグルコースの1位が別のグルコースの6位につながり、α1→6結合を作る。鎖を伸ばしたり短くしたりする反応は、芯から離れた側の鎖端（非還元末端）で起こる。枝が増えると、この末端も増える。"),
      lectureText("p", "合成では、グルコース6-リン酸からグルコース1-リン酸を作る。これがUTP（ウリジン三リン酸）と反応してUDP-グルコースになり、ピロリン酸が離れる。グリコーゲニンが初めの短い鎖を作る。グリコーゲンシンターゼがUDP-グルコースからグルコースを鎖端へ1残基ずつ加えると、UDP（ウリジン二リン酸）が離れる。"),
      lectureTable("合成と分解で変わる結合", [
        ["反応", "結合の変化", "使う物質・生成物"],
        [
          [["鎖を伸ばす"], ["グリコーゲンシンターゼが鎖端にα1→4結合を作る。"], ["UDP-グルコースを使い、UDPが離れる。"]],
          [["枝を作る"], ["分枝酵素が鎖端側のかたまりを移し、付け根にα1→6結合を作る。"], ["すでに鎖にあるグルコース残基を移す。"]],
          [["鎖を短くする"], ["グリコーゲンホスホリラーゼが鎖端のα1→4結合を切る。"], ["無機リン酸を使い、グルコース1-リン酸を放出する。"]],
          [["枝を外す"], ["脱分枝酵素が先端の3残基を移し、残ったα1→6結合を切る。"], ["付け根の加水分解では水を使い、グルコースを放出する。"]],
        ], "無機リン酸を使って結合を切る反応を加リン酸分解という。",
        [["ヒトのグリコーゲン合成", "https://reactome.org/content/detail/R-HSA-3322077"],
         ["ヒトのグリコーゲン分解", "https://reactome.org/content/detail/R-HSA-70221"]],
      ], true),
      element("h3", "枝の付け根は脱分枝酵素が外す"),
      lectureFigure("glycogen-debranching",
        "グリコーゲンの脱分枝。橙色は3残基の移動でつなぎ替える結合、青色は次に加水分解する枝の根元の結合。",
        "ホスホリラーゼで枝を短くすると、枝にはグルコースが4残基残る。脱分枝酵素は、枝の先にある3残基をひとまとまりで別の鎖の端に移す。橙色はこのときにつなぎ替えるα1→4結合を示す。青色は枝の根元に残るα1→6結合で、次に水を使って切る。切れた直後の糖は、リン酸が付いていないβ-D-グルコースとして観測されている。",
        [["ヒトの脱分枝酵素の構造と二つの働きを調べた実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12219210/"],
          ["放出直後の糖の立体配置を調べたNMR実験", "https://pubmed.ncbi.nlm.nih.gov/1991122/"]],
        "mechanisms/authored-glycogen-debranching.svg"),
      element("h3", "分解でできた糖リン酸を解糖系へつなぐ"),
      lectureText("p", "グリコーゲンホスホリラーゼは、グリコーゲンの鎖の端からグルコース1-リン酸を切り出す。ホスホグルコムターゼは、これをグルコース6-リン酸に変える。肝臓ではグルコース6-リン酸からリン酸基を外して血液に糖を供給でき、骨格筋では主に解糖系に入ってATPの産生に使われる。"),
      lectureFigure("pgm-phosphate-comparison",
        "同じ向きと縮尺で並べたグルコース1-リン酸、グルコース1,6-ビスリン酸、グルコース6-リン酸の構造式。1位のリン酸基は橙、6位のリン酸基は緑。",
        "ホスホグルコムターゼは、自身のセリン残基から糖の6位へリン酸基を渡す。この段階では糖の1位と6位にリン酸基がある。次に、糖の1位から酵素のセリン残基へリン酸基が戻り、糖には6位のリン酸基が残る。図の橙色は1位、緑色は6位のリン酸基を示す。糖はα型で、リン酸基はイオン化した形で描いた。合成時には逆向きに進む。",
        [["基質と生成物が結合したヒトの酵素の構造", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7101342/"],
          ["リン原子まわりの標識を使って二段階の受け渡しを確かめた実験", "https://doi.org/10.1042/bj1990693"]],
        "mechanisms/authored-pgm-phosphate-comparison.svg",
        "mechanisms/authored-pgm-phosphate-comparison-compact.svg"),
    );
  }
  if (id === "hif-oxygen-sensing") {
    section.append(
      element("h3", "酸素の不足に応答する細胞と、信号を受け取る血管"),
      lectureText("p", "酸素が少ないと、HIF-1αを水酸化する酵素の反応が進みにくい。分解されにくくなったHIF-1αはHIF-1βと組になり、DNA上の低酸素応答配列（HRE）に結合する。どの遺伝子の働きが変わるかによって、同じ細胞の代謝が変わる場合と、近くの細胞へ信号が伝わる場合がある。"),
      lectureComparison("低酸素応答が働く場所", [
        ["酸素の不足を感知した細胞", "ピルビン酸脱水素酵素キナーゼ1（PDK1）の産生が増える", "PDK1がピルビン酸脱水素酵素をリン酸化して抑える", "ピルビン酸からミトコンドリアのクエン酸回路へ入る炭素が減り、呼吸による酸素の消費が抑えられる"],
        ["近くの血管内皮細胞", "低酸素を感知した細胞が血管内皮増殖因子A（VEGF-A）を作り、細胞外へ出す", "血管の内側を覆う内皮細胞が、膜の受容体VEGFR2でVEGF-Aを受け取る", "内皮細胞の移動と増殖が促され、新しい血管が伸びる過程につながる"],
      ], "低酸素を感知した細胞でHIF-1が転写を調節する"),
      annotationDisclosure(
        externalLink("HIF-1がPDK1の発現を増やす実験", "https://pubmed.ncbi.nlm.nih.gov/16517405/"),
        externalLink("VEGF遺伝子へのHIF-1の作用を調べた実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC231459/"),
        externalLink("VEGFを受け取った細胞の移動と増殖を調べた実験", "https://pubmed.ncbi.nlm.nih.gov/7929439/"),
      ),
    );
  }
  if (id === "ferroptosis") {
    const structures = element("div", "", "lab-study-comparison");
    structures.append(
      lectureFigure("ferro-gpx4-lipid-before",
        "15(S)-HpETE-PEの全構造。脂肪酸鎖の15位にあるO–O結合を橙色で示す。",
        "反応前。リン脂質に結合した脂肪酸の15位に、酸素が2個つながるヒドロペルオキシ基（–OOH）がある。"),
      lectureFigure("ferro-gpx4-lipid-after",
        "15(S)-HETE-PEの全構造。共通する原子は反応前と同じ位置にあり、ヒドロキシ基を緑色で示す。",
        "反応後。15位にヒドロキシ基（–OH）が残る。脂肪酸鎖とリン脂質をつなぐエステル結合は保たれる。"),
    );
    section.append(
      element("h3", "脂質が過酸化されたときに変わる結合"),
      lectureText("p", "図ではアラキドン酸を含むホスファチジルエタノールアミン（PE）を例にする。上の経路図では、3種類のPEの頭部と脂肪酸鎖の共通部分を同じ向き・縮尺で並べた。下の拡大図では、グルタチオンペルオキシダーゼ4（GPX4）の反応前後で、脂肪酸鎖の15位に結合した酸素を比べる。"),
      lectureText("p", "膜の脂肪酸鎖から水素原子が抜けると、脂質ラジカルが生じる。脂質ラジカルに酸素が加わると脂質ペルオキシラジカルになる。これが別の脂質から水素原子を受け取ると、ヒドロペルオキシ基（–OOH）ができると同時に別の脂質がラジカルになり、反応が連鎖する。二価鉄は、脂質のO–O結合を切って別のラジカルを生じさせる反応に関わる。こうした反応で酸化脂質がたまると、鉄に依存する細胞死であるフェロトーシスにつながる。"),
      structures,
      lectureTable("膜で酸化脂質が蓄積するのを抑える仕組み", [
        ["働く分子", "作用する場所と変わるもの"],
        [
          [["GPX4"], ["グルタチオンペルオキシダーゼ4。できた脂質ヒドロペルオキシドを還元する。還元型グルタチオン（GSH）2分子を使い、酸化型（GSSG）と水が生じる"]],
          [["FSP1"], ["補酵素Q（CoQ）を還元してユビキノールを再生する。ユビキノールが脂質のペルオキシラジカルを捕捉し、隣の脂質に連鎖が広がりにくくなる"]],
          [["iPLA₂β"], ["リン脂質に働くホスホリパーゼ。過酸化された脂肪酸鎖とリン脂質をつなぐエステル結合を加水分解し、鎖を切り離す"]],
        ],
        "図の2構造はGPX4による反応の一例。各図の下には、同じ骨格の15位付近を同じ倍率で切り出した。変化した酸素のつながりを比べられる。",
        [["リン脂質ヒドロペルオキシドを還元するGPX4の測定", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7150527/"],
         ["FSP1と補酵素Qによるラジカルの捕捉", "https://www.nature.com/articles/s41586-019-1707-0"],
         ["過酸化されたリン脂質をiPLA₂βが加水分解する実験", "https://pubmed.ncbi.nlm.nih.gov/33542532/"]],
      ], true),
    );
  }
  if (id === "ubiquitin-proteasome") {
    const structures = element("div", "", "lab-study-comparison");
    structures.append(
      lectureFigure("proteasome-6msb",
        "6MSBで19Sの外側に結合したユビキチンを赤紫で示す。下に青い20Sコアがある。",
        "ユビキチンを認識した状態（6MSB）。19Sの周辺で、分解の目印になるユビキチンが見える。",
        [["6MSBの構造座標", "https://www.rcsb.org/structure/6MSB"]]),
      lectureFigure("proteasome-6msk",
        "6MSKで19Sの緑のATPase環を貫く基質鎖を赤紫で示す。環の下に青い20Sコアがつながる。",
        "基質を送り込んでいる状態（6MSK）。伸びた基質鎖が、緑のATPase環の中央から青い20Sの入口に達している。",
        [["6MSKの構造座標", "https://www.rcsb.org/structure/6MSK"]]),
    );
    section.append(
      element("h3", "プロテアソームの中で基質が通る場所"),
      lectureText("p", "二つの構造を、青い20Sコアを基準に同じ向きと縮尺で示す。上側が19S調節粒子で、緑はATPを使うATPase環、橙はユビキチン鎖を外すRpn11である。"),
      structures,
      lectureText("p", "分解の目印が付いたタンパク質を19Sが認識する。Rpn11がユビキチン鎖を外し、ATPase環がATPのエネルギーを使って基質をほどきながら20Sへ引き込む。20Sの内部ではβリングの酵素が基質のペプチド結合を切り、短いペプチドを作る。図は低温電子顕微鏡で捉えた別々の二状態の構造座標から、タンパク質の主鎖をたどって描いた。"),
      externalLink("基質を取り込むヒト26Sプロテアソームの構造を調べた原著", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6370054/"),
      lectureVisual(cellularDegradationComparison),
    );
  }
  if (id === "control") {
    section.append(
      element("h3", "肝臓と膵β細胞でのグルコキナーゼの働き"),
      lectureText("p", "ヘキソキナーゼとグルコキナーゼは、どちらもグルコースの6位をリン酸化する。ヘキソキナーゼI〜III型は低い濃度で最大速度に近づき、生成したグルコース6-リン酸で働きが抑えられる。グルコキナーゼ（IV型）は、より高い濃度まで反応速度が増え、生理的な濃度のグルコース6-リン酸では同じような生成物阻害を受けにくい。"),
      lectureFigure("glucokinase-substrate-response-curve-2",
        "グルコース濃度に対するI〜III型とグルコキナーゼの初速度。IV型は半最大速度に達する濃度が高い",
        "縦軸は各酵素の最大速度を100％とした割合である。曲線から、どちらの酵素がどの濃度域でグルコース濃度の変化に応答しやすいかを読み取れる。半最大速度に達する濃度には、I〜III型の典型例ではKₘ、グルコキナーゼではK₀.₅を用いる。",
        [["骨格筋のヘキソキナーゼに対する生成物阻害の測定", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1265209/"]],
        "lab/figures/glucokinase-substrate-response-curve-2.svg"),
      lectureTable("同じリン酸化が臓器で果たす役割", [
        ["臓器", "リン酸化に続く変化", "働きが弱いときに着目する指標"],
        [
          [["膵β細胞"], ["糖の代謝でATP/ADP比が上がり、K⁺チャネルが閉じる。脱分極でCa²⁺が流入し、インスリン放出が増える"], ["グルコース濃度に対するインスリン分泌の応答"]],
          [["肝臓"], ["グルコース6-リン酸を作り、食後に糖をグリコーゲン合成や解糖へ回す"], ["食後に肝臓が取り込む糖や、グリコーゲンとして貯める量"]],
        ], "臓器の働きを実験で比べるときは、血糖だけでなく、分泌の応答と肝臓での糖利用を分けて見る。",
        [["マウスで膵β細胞と肝細胞のグルコキナーゼの働きを分けた実験", "https://pubmed.ncbi.nlm.nih.gov/9867845/"]],
      ], true),
      lectureText("p", "血液から膵β細胞に入ったグルコースをグルコキナーゼがリン酸化する。ラットでは取り込みを担う輸送体としてGLUT2が多く、成人ヒトの膵β細胞ではGLUT1が主に見られる。"),
      annotationDisclosure(
        externalLink("ヒトとラットの膵β細胞で糖輸送体を比べた実験", "https://pubmed.ncbi.nlm.nih.gov/7593639/"),
        externalLink("成人ヒトの膵島でGLUT1の働きを調べた実験", "https://pubmed.ncbi.nlm.nih.gov/38775784/"),
      ),
      element("h3", "インスリン刺激で筋・脂肪細胞に糖が入る"),
      lectureText("p", "インスリンが受容体に結合すると、細胞内のIRSを介してPI3Kが働く。PI3Kは膜脂質PIP₂のイノシトール環の3位にリン酸を付け、PIP₃を作る。続いてAktが働き、GLUT4を含む小胞が細胞膜へ移る。細胞膜のGLUT4が増えると、グルコースが細胞内に入りやすくなる。"),
      lectureFigure("insulin-glut4-translocation-1",
        "インスリンの信号でGLUT4を含む小胞が細胞膜へ移り、グルコースが細胞外から細胞内に入る",
        "刺激前はGLUT4の多くが細胞内の小胞にある。刺激後は、受容体の信号に続いてAktがTBC1D4をリン酸化し、小胞の膜移行が進む。細胞膜のGLUT4が増えると、グルコースが細胞外から細胞内に入りやすくなる。",
        [["脂肪細胞の実験でPI3Kの働きとGLUT4の膜移行を確認", "https://pubmed.ncbi.nlm.nih.gov/8663595/"],
         ["脂肪細胞でTBC1D4のリン酸化とGLUT4の膜移行を調べた原著", "https://pubmed.ncbi.nlm.nih.gov/12637568/"]],
        "mechanisms/authored-insulin-glut4-translocation-1.svg?v=20261210-glut4-membrane"),
    );
  }
  if (id === "nuc") {
    section.append(
      element("h3", "葉酸の再生を止める薬剤と細胞の応答"),
      lectureText("p", "dTMPを作る反応でテトラヒドロ葉酸の誘導体を使うと、ジヒドロ葉酸（DHF）が生じる。ジヒドロ葉酸還元酵素（DHFR）はNADPHを使い、DHFをテトラヒドロ葉酸（THF）へ戻す。再生されたTHFは一炭素単位を受け取って5,10-メチレンTHFになり、再びdTMPの合成に使われる。メトトレキサートは哺乳類の細胞でもDHFRに結合してこの還元を抑える。トリメトプリムは哺乳類のDHFRより細菌のDHFRに強く結合するため、細菌の葉酸回路を選択的に阻害しやすい。"),
      lectureFigure("nuc-dhfr-inhibition-1",
        "DHFとTHFを同じ向きで並べた構造式。葉酸環のN5とC6の間が二重結合から単結合へ変わる。NADPHはNADP⁺になる。",
        "ジヒドロ葉酸還元酵素（DHFR）が行う反応の前後を示す。青は葉酸環の5位の窒素（N5）と6位の炭素（C6）の間の結合である。NADPHはニコチンアミド環の4位から葉酸側のC6に水素化物イオンを渡す。DHFRが阻害されるとTHFの再生が滞り、dTMP合成に使うTHF誘導体の供給が減る。",
        [["ヒトDHFRで水素化物移動を調べた速度論実験", "https://pubmed.ncbi.nlm.nih.gov/33876533/"],
         ["DHFとTHFを含む登録反応", "https://www.kegg.jp/entry/R00939"],
         ["ヒトDHFRとメトトレキサートの複合体", "https://www.rcsb.org/structure/1U72"],
         ["大腸菌DHFRとトリメトプリムの複合体", "https://www.rcsb.org/structure/7NAE"],
         ["細菌・脊椎動物のDHFRで葉酸拮抗薬の結合を比べた研究", "https://www.sciencedirect.com/science/article/pii/0167483894900531"]],
        "mechanisms/authored-nuc-dhfr-inhibition-1.svg?v=20261210-folate-redox"),
      lectureTable("同じ薬剤濃度でも阻害の効き方が変わる要因", [
        ["変わる要因", "細胞で起きる変化", "阻害への影響"],
        [
          [["標的酵素の量"], ["DHFRの遺伝子コピーが増え、酵素が多くなる場合がある"], ["阻害を免れた酵素の量が増える"]],
          [["薬剤と標的の結合"], ["酵素の性質が変わり、メトトレキサートが結合しにくくなる場合がある"], ["薬剤で占められる酵素の割合が下がる"]],
          [["細胞内に届く薬剤の量"], ["取り込みの低下や排出の増加で薬剤が細胞内にたまりにくくなる場合がある"], ["細胞外の薬剤濃度が同じでも、標的に届く量が減る"]],
        ], "同じ標的が阻害される系でも、酵素の量、結合、細胞内濃度のどこが変わったかで理由が異なる。",
        [["ヒトがん細胞で酵素量と輸送の変化を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/6201865/"],
         ["標的と薬剤輸送を比較した研究", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2953780/"]],
      ], true),
    );
  }
  if (id === "ox") {
    const cofactors = lectureChemicalFigure("NAD⁺とNADHの構造式", {
      compounds: [
        {compound: "C00003", label: "NAD⁺（酸化型）", detail: "ニコチンアミド環の窒素に正電荷がある。"},
        {compound: "C00004", label: "NADH（還元型）", detail: "環の4位の炭素に水素が加わり、環の二重結合の配置が変わる。"},
      ],
      note: "両方ともニコチンアミド環を左、アデニンを右にそろえた。NAD⁺はニコチンアミド環の4位で水素化物イオン（H⁻、水素原子核と電子2個）を受け取り、NADHになる。",
      references: [["NAD⁺の登録構造", "https://www.kegg.jp/entry/C00003"], ["NADHの登録構造", "https://www.kegg.jp/entry/C00004"]],
    });
    cofactors.classList.add("cofactor-redox-structures");
    const ringDetail = element("div", "", "nad-ring-detail");
    ringDetail.append(element("h4", "ニコチンアミド環の拡大"));
    const ringPair = element("div", "", "nad-ring-pair");
    for (const [id, name, description] of [
      ["C00003", "NAD⁺", "窒素に正電荷があり、4位には水素が1個ある"],
      ["C00004", "NADH", "窒素の正電荷が消え、4位には水素が2個ある"],
    ]) {
      const item = element("div");
      const ring = structureSvg(id, name + "のニコチンアミド環。" + description);
      // The site and crop use the common coordinates of the aligned structures.
      ring.setAttribute("viewBox", "9 84 108 108");
      markCarbons(ring, [[49.7, 154.2]]);
      const c4 = svgElement("text", {x:27, y:179, "text-anchor":"middle", class:"nad-ring-carbon-label"});
      c4.textContent = "C4";
      ring.append(c4);
      item.append(element("strong", name), ring);
      ringPair.append(item);
    }
    ringDetail.append(ringPair, lectureText("p", "橙の印は環の4位（C4）。この炭素に付くHは、NAD⁺では1個、NADHでは2個である。炭素に付くHは図では省いた。呼吸鎖ではNADHが電子を渡してNAD⁺に戻る。"));
    const fullStructures = cofactors.querySelector(".lecture-structure-comparison");
    fullStructures.before(ringDetail);
    for (const drawing of fullStructures.querySelectorAll(".structure-drawing")) {
      drawing.closest(".molecule").after(FigureZoom.previewButton(drawing));
    }
    section.append(
      cofactors,
      lectureFlow(["NADHから渡された電子の経路", "NADH → 複合体I", "ユビキノン（Q） → 複合体III", "シトクロムc → 複合体IV", "酸素を還元して水を作る"]),
      lectureText("p", "コハク酸を酸化すると、複合体IIに結合しているFADを介して電子がユビキノン（Q）へ渡る。膜間腔側から複合体IVに電子が2個届くと、基質側のH⁺2個を使って酸素から水を1分子作る。水の生成に使うH⁺2個は、同じ反応で膜間腔へ移るH⁺2個と分けて数える。膜間腔から基質へH⁺が戻る流れをATP合成酵素が使う。"),
      annotationDisclosure(externalLink("複合体IVで水をつくるH⁺と膜を移るH⁺の研究", "https://pmc.ncbi.nlm.nih.gov/articles/PMC23610/")),
      nadhShuttleComparison(),
      element("h3", "グルコースの酸化で得られるATPを見積もる"),
      lectureText("p", "この見積もりでは、ATP合成と、ADP・無機リン酸の取り込みやATPの搬出にかかるエネルギーを合わせ、ATP1分子あたりH⁺約4個分として数える。電子2個が膜間腔へのH⁺移動にどれだけ寄与するかを、入口ごとに比べる。"),
      lectureComparison("電子2個あたりに膜間腔へ移るH⁺とATPの目安", [
        ["複合体Iから入る", "複合体Iで4個、IIIで4個、IVで2個。合計10個。", "10 ÷ 4 ≈ 2.5 ATP"],
        ["Qから入る", "複合体IIを経る場合、IIでの移動は0個。IIIで4個、IVで2個。合計6個。", "6 ÷ 4 ≈ 1.5 ATP"],
      ]),
      lectureTable("グルコース1分子から直接得られるATPと、呼吸鎖へ渡す電子", [
        ["段階", "直接得られるATP相当", "電子を渡す補酵素"],
        [
          [["解糖系"], ["ATPが正味2分子"], ["細胞質でNADHが2分子"]],
          [["ピルビン酸の酸化"], ["直接には作らない"], ["基質でNADHが2分子"]],
          [["クエン酸回路を2周"], ["GTPまたはATPが2分子"], ["基質でNADHが6分子。コハク酸からは2回、複合体IIを経て電子がQへ渡る"]],
        ], "ミトコンドリア基質に生じたNADHは複合体Iに電子を渡す。細胞質で生じたNADHの電子はシャトルの種類によって入口が変わる。",
        [["電子の入口とATPの換算を比較した総説", "https://pubmed.ncbi.nlm.nih.gov/15620362/"]],
      ], true),
      lectureText("p", "この換算では、直接得られる4 ATP相当、基質で生じた8 NADHからの約20 ATP、複合体IIを経る分の約3 ATPを足す。さらに細胞質に生じた2 NADHについて、リンゴ酸–アスパラギン酸シャトルなら約5 ATP、グリセロール3-リン酸シャトルなら約3 ATPを足す。合計はそれぞれ約32 ATP、約30 ATPになる。これらは換算係数を使った見積もりで、実際の収量は条件に依存する。"),
      element("h3", "炭素の結合から還元当量を考える"),
      lectureText("p", "有機物を完全に酸化すると、炭素は二酸化炭素となり、酸化数は＋4になる。炭素と水素の結合が多いほど、炭素の酸化数は低くなりやすい。酸素との結合が多い炭素は、すでに酸化が進んでいる。炭素数をそろえると、より還元された物質ほど、完全酸化で電子を多く渡せる。"),
      lectureChemicalFigure("同じ2炭素でも酸素との結合の数が違う", {
        compounds: [
          {compound: "C00469", label: "エタノール", detail: "炭素の平均酸化数は−2。二酸化炭素まで酸化すると、炭素1個当たり6電子を渡す。"},
          {compound: "C00033", label: "酢酸", detail: "炭素の平均酸化数は0。二酸化炭素まで酸化すると、炭素1個当たり4電子を渡す。"},
        ],
        note: "炭素が放出する電子数は、完全酸化前の炭素の平均酸化数と、二酸化炭素中の＋4との差に等しい。",
        references: [["炭水化物と脂質の酸化を比較した教科書", "https://www.ncbi.nlm.nih.gov/books/NBK9903/"]],
      }),
      lectureText("p", "代謝で受け取った電子は、NADHやFADを経由して呼吸鎖に渡る。同じ炭素数で比べると、炭化水素鎖の長い脂肪酸は糖より還元されており、酸化に伴って呼吸鎖へ供給できる電子が多い。ATP収量を数えるときは、電子が呼吸鎖のどの位置から入るかも考える。"),
    );
  }
  if (id === "urea") {
    const structures = window.ureaNitrogenSites && lectureChemicalFigure("反応をたどって尿素の窒素を見分ける", {
      compounds: [
        {compound: "C00327", label: "シトルリン", depiction: window.pathwayComparisonVectors.C00327, marks: ureaNitrogenMarks("C00327"),
          detail: "橙はアンモニウムから入った窒素である。"},
        {compound: "C03406", label: "アルギニノコハク酸", depiction: window.pathwayComparisonVectors.C03406, marks: ureaNitrogenMarks("C03406"),
          detail: "橙の窒素が残り、青緑の窒素がアスパラギン酸から加わる。"},
        {compound: "C00062", label: "アルギニン", depiction: window.pathwayComparisonVectors.C00062, marks: ureaNitrogenMarks("C00062"),
          detail: "フマル酸が外れた後、尿素に入る二つの窒素を橙で示す。"},
      ],
      note: "オルニチンに由来する骨格を同じ向き・縮尺で並べた。最後にアルギナーゼ1が水を使ってアルギニンから尿素を切り出し、オルニチンが再生する。",
      references: [["尿素サイクルの各反応", "https://reactome.org/content/detail/R-HSA-70635"],
        ["アルギニンを尿素とオルニチンに分ける反応", "https://reactome.org/content/detail/R-HSA-70569"]],
    });
    structures?.classList.add("urea-nitrogen-structures");
    section.append(
      element("h3", "尿素の二つの窒素が入る段階"),
      lectureText("p", "尿素には窒素が二つある。最初の窒素はミトコンドリア基質でアンモニア・アンモニウムから入り、もう一つは細胞質でアスパラギン酸のアミノ基から入る。ミトコンドリア基質はミトコンドリアの内膜に囲まれた区画である。"),
      lectureTable("窒素を取り込む二つの反応とATP", [
        ["区画・酵素", "窒素の行き先", "ATPの変化"],
        [
          [["ミトコンドリア基質・カルバモイルリン酸合成酵素1（CPS1）"], ["アンモニウム由来の窒素がカルバモイルリン酸に入る。カルバモイル基がオルニチンに移り、シトルリンになる。"], ["ATP 2分子を使い、ADP 2分子と無機リン酸ができる。"]],
          [["細胞質・アルギニノコハク酸合成酵素1（ASS1）"], ["アスパラギン酸のアミノ基がシトルリンに加わり、アルギニノコハク酸になる。"], ["ATP 1分子を使い、AMPとピロリン酸（PPᵢ）ができる。"]],
        ], "尿素の炭素は炭酸水素イオン（HCO₃⁻）に由来する。反応列では、これと平衡にある二酸化炭素と水を使って全体を表す。尿素1分子あたりATPを計3分子使う。PPᵢをさらに加水分解するところまで数えると、ATPをADPにする反応4回分に相当する。アルギニノコハク酸からフマル酸が外れた後も、二つの窒素はアルギニンに残り、最後に尿素として外れる。",
        [["ヒトの尿素サイクル", "https://reactome.org/content/detail/R-HSA-70635"],
         ["CPS1の反応", "https://reactome.org/content/detail/R-HSA-70555"],
         ["ASS1の反応", "https://www.kegg.jp/entry/R01954"]],
      ], true),
      ...(structures ? [structures] : []),
      element("h3", "反応や輸送が滞ったときの読み方"),
      lectureText("p", "止まった矢印の前後で、使われにくくなる物質と作られにくくなる物質を見分ける。輸送が滞った場合は、同じ物質でも膜の手前と向こう側で濃度の変化が異なる。"),
      lectureTable("尿素サイクルのどこで流れが滞るか", [
        ["働きが低下する箇所", "矢印の手前で起きる変化", "矢印の先で起きる変化"],
        [
          [["カルバモイルリン酸合成酵素I（CPS I）"], ["アンモニアの窒素を取り込みにくい"], ["カルバモイルリン酸とシトルリンの産生が減る"]],
          [["オルニチントランスカルバミラーゼ（OTC）"], ["余ったカルバモイルリン酸の一部がピリミジン合成に流れ、尿中のオロト酸が増えやすい"], ["シトルリンの産生が減る"]],
          [["アルギナーゼ1（ARG1）"], ["反応物のアルギニンがたまりやすい"], ["アルギニンから尿素を作り、オルニチンを再生する流れが弱くなる"]],
          [["オルニチンの輸送体（ORNT1）"], ["細胞質や血中にオルニチンがたまりやすい"], ["ミトコンドリア基質に届くオルニチンが少なく、シトルリンを作りにくい"]],
        ], "検査値を読むときは、どの物質をどの場所で測ったかを確認する。",
        [["尿素サイクル異常で変動する代謝物", "https://www.ncbi.nlm.nih.gov/books/NBK1217/"],
         ["ミトコンドリアへのオルニチン輸送が低下する病態", "https://www.ncbi.nlm.nih.gov/books/NBK97260/"]],
      ], true),
      lectureText("p", "アルギナーゼ1の働きが弱い場合、アルギニンを増やしても尿素へ流れる経路の詰まりは解消しにくい。輸送が滞る場合は、血中で多い物質も必要な区画では不足しうる。オルニチンの輸送を経ずに下流の反応に入れるシトルリンを使うと、どの段階を迂回できるか考えられる。"),
      element("h3", "肝臓の窒素処理が脳に及ぼす影響"),
      lectureFlow(["肝臓・血液・脳で起きる変化", "肝臓で窒素を尿素にしにくくなる", "血中のアンモニアが増えやすくなる", "脳のアストロサイトでグルタミンが増える", "グルタミンが過剰に蓄積すると細胞の浸透圧や脳の働きに影響する"]),
      lectureText("p", "アストロサイトは神経細胞を支える細胞で、グルタミンを作るときにアンモニアの窒素を取り込む。回路の働きが回復して肝臓でアンモニアを処理できるようになると、血中アンモニアを介した脳への負荷も下がると考えられる。"),
      externalLink("アンモニアの代謝と脳への影響の総説", "https://www.ncbi.nlm.nih.gov/books/NBK28036/"),
      element("h3", "回路のどこが滞るかで補う物質が変わる"),
      lectureTable("アルギナーゼ1欠損症とHHH症候群で異なる栄養管理", [
        ["病態", "回路で滞る場所", "負荷を減らすときの考え方"],
        [
          [["アルギナーゼ1欠損症"], ["アルギニンから尿素を作る反応"], ["アルギニンがたまりやすいため、アルギニンの追加補充は行わない。食事で窒素負荷を抑えながら、必要な必須アミノ酸を確保する"]],
          [["HHH症候群"], ["細胞質からミトコンドリアへのオルニチン輸送"], ["長期管理ではたんぱく質の摂取を調整し、下流で使われるシトルリンなどを補う。オルニチンを補った過去の報告はあるが、現在の総説では標準の補充として推奨されていない"]],
        ], "同じ尿素サイクルの異常でも、上流にたまる物質と下流で不足する物質が異なる。窒素源を減らす場合にも、成長とたんぱく質の合成に必要な栄養を確保する。",
        [["アルギナーゼ1欠損症の栄養管理", "https://www.ncbi.nlm.nih.gov/books/NBK1159/"],
         ["尿素サイクル異常症のガイドライン", "https://doi.org/10.1002/jimd.12100"],
         ["HHH症候群での補充の報告と位置付け", "https://doi.org/10.1186/s13023-015-0242-9"]],
      ], true),
      element("h3", "窒素の負荷を下げる方法と肝臓の働きを補う方法"),
      lectureTable("尿素サイクルの前後で見る窒素処理", [
        ["方法", "作用する場所", "何が変わるか"],
        [
          [["食事で窒素負荷を調整"], ["回路に入る前"], ["分解されるアミノ酸に由来する窒素の量を調整する"]],
          [["窒素排泄を促す薬"], ["尿素を作る経路の外"], ["窒素を含む別の化合物として尿へ出す経路を使う"]],
          [["肝移植"], ["回路が働く肝細胞"], ["移植された肝臓にある酵素が働き、アンモニアの窒素を尿素として処理できるようになる"]],
        ], "肝臓での窒素処理が改善したかと、脳に残っている影響が改善したかは、別々に評価する。",
        [["尿素サイクル異常での窒素処理に関するガイドライン", "https://doi.org/10.1002/jimd.12100"],
         ["移植後の代謝の安定と神経認知を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/38054409/"]],
      ], true),
    );
  }
  if (id === "neo") {
    section.append(
      element("h3", "ピルビン酸からPEPまでの炭素の変化"),
      lectureText("p", "ミトコンドリアの内膜に囲まれた区画を基質という。基質でピルビン酸カルボキシラーゼはATPを使い、3炭素のピルビン酸に炭酸水素イオン（HCO₃⁻）由来の炭素を1個加える。こうしてできる4炭素のオキサロ酢酸は、図の経路ではリンゴ酸になって内膜を越える。細胞質でオキサロ酢酸に戻ると、PEPカルボキシキナーゼがGTPを使ってCO₂を放出し、3炭素のホスホエノールピルビン酸（PEP）を作る。"),
      annotationDisclosure(
        externalLink("ピルビン酸カルボキシラーゼの登録反応", "https://www.kegg.jp/entry/R00344"),
        externalLink("PEPカルボキシキナーゼの登録反応", "https://www.kegg.jp/entry/R00431"),
      ),
      element("h3", "細胞質でNADHができる反応"),
      lectureTable("リンゴ酸を介した細胞質への還元当量の移動", [
        ["場所", "物質の変化", "NADH・NAD⁺の変化"],
        [
          [["ミトコンドリア基質（MDH2）"], ["オキサロ酢酸 → リンゴ酸"], ["NADH → NAD⁺"]],
          [["細胞質（MDH1）"], ["リンゴ酸 → オキサロ酢酸"], ["NAD⁺ → NADH"]],
        ], "基質のMDH2と細胞質のMDH1は、それぞれの区画で働くリンゴ酸デヒドロゲナーゼである。内膜を越えるのはリンゴ酸である。細胞質のNADHは、1,3-ビスホスホグリセリン酸をグリセルアルデヒド3-リン酸に還元するときに使う。",
        [["ヒトの糖新生の経路と細胞内の区画", "https://reactome.org/content/detail/R-HSA-70263"]],
      ], true),
      lectureText("p", "肝細胞では、乳酸デヒドロゲナーゼ（LDH）が乳酸をピルビン酸に酸化するときにも細胞質でNADHができる。アラニンをピルビン酸に変えるアラニンアミノ基転移酵素（ALT）の反応ではアミノ基を移すので、その段階ではNADHを生じない。細胞質でNADHを確保できる場合には、基質側のPEPカルボキシキナーゼで作ったPEPを細胞質へ運ぶ経路も使われる。"),
      annotationDisclosure(externalLink("ミトコンドリア型PEPカルボキシキナーゼを調べた研究", "https://pubmed.ncbi.nlm.nih.gov/24497630/")),
      element("h3", "どこでATP・GTP・NADHを使うか"),
      lectureTable("ピルビン酸1分子あたりに使うATP・GTP・NADH", [
        ["消費するもの", "図で該当する段階"],
        [
          [["ATP 2分子"], ["ピルビン酸カルボキシラーゼとホスホグリセリン酸キナーゼで各1分子"]],
          [["GTP 1分子"], ["PEPカルボキシキナーゼで1分子"]],
          [["細胞質のNADH 1分子"], ["グリセルアルデヒド3-リン酸デヒドロゲナーゼ（GAPDH）の還元反応で1分子"]],
        ], "グルコース1分子は炭素を6個含む。ピルビン酸から作る場合は、3炭素分の各反応を2回ずつ数える。グリセロールは途中のジヒドロキシアセトンリン酸（DHAP）から合流するため、ピルビン酸から数えた収支はそのまま使えない。",
        [["ヒトの糖新生の反応一覧", "https://reactome.org/content/detail/R-HSA-70263"]],
      ], true),
      element("h3", "小胞体で作ったグルコースの行き先"),
      lectureText("p", "細胞質でできたグルコース6-リン酸は、小胞体の内腔に取り込まれる。グルコース6-ホスファターゼが水を使ってリン酸基を外すと、グルコースと無機リン酸が生じる。肝細胞では、内腔から細胞質へ戻ったグルコースを血液へ放出できる。"),
    );
  }
  if (id === "tca") {
    const backbone = window.metabolicBackboneVectors?.tca;
    const comparison = lectureChemicalFigure("コハク酸からオキサロ酢酸までの構造式", {
      compounds: [
        {compound: "C00042", label: "コハク酸", depiction: backbone?.C00042, marks: backbone?.C00042?.carbonPositions.slice(1, 3)},
        {compound: "C00122", label: "フマル酸", depiction: backbone?.C00122, marks: backbone?.C00122?.carbonPositions.slice(1, 3)},
        {compound: "C00149", label: "L-リンゴ酸", depiction: backbone?.C00149, marks: backbone?.C00149?.carbonPositions.slice(1, 3)},
        {compound: "C00036", label: "オキサロ酢酸", depiction: backbone?.C00036, marks: backbone?.C00036?.carbonPositions.slice(1, 3)},
      ],
      note: "橙は4炭素の骨格の中央にある二つの炭素を示す。コハク酸からフマル酸になると中央に二重結合ができる。水が付加するとL-リンゴ酸になり、そのOHが付いた炭素が酸化されるとオキサロ酢酸になる。",
      references: [["ヒトのクエン酸回路と各反応", "https://www.reactome.org/content/detail/R-HSA-71403"]],
    });
    comparison.classList.add("tca-carbon-structures");
    section.append(
      element("h3", "円形図でCO₂の放出とオキサロ酢酸の再生を追う"),
      lectureText("p", "クエン酸シンターゼ（CS）が、4炭素のオキサロ酢酸にアセチルCoAの2炭素をつないで6炭素のクエン酸を作る。アコニターゼは炭素数を保ったままクエン酸をイソクエン酸へ変える。続く2回の脱炭酸で1炭素ずつ外れ、後半の反応で4炭素のオキサロ酢酸が再生する。"),
      lectureTable("反応の矢印と物質の変化", [
        ["円形図の反応名", "その段階で起こること"],
        [
          [["IDH（イソクエン酸デヒドロゲナーゼ3）"], ["イソクエン酸（炭素6個）からα-ケトグルタル酸（炭素5個）ができ、CO₂を1分子放出する。"]],
          [["α-KGDH（α-ケトグルタル酸デヒドロゲナーゼ複合体）"], ["α-ケトグルタル酸の炭素のうち4個がサクシニルCoAのサクシニル基に入り、CO₂をもう1分子放出する。"]],
          [["SCS（サクシニルCoAシンテターゼ）"], ["サクシニルCoAからコハク酸とCoAが生じる。GTP型はGDPと無機リン酸（Pi）を使ってGTPを作る。ATP型はADPと無機リン酸を使ってATPを作る。"]],
          [["SDH（コハク酸デヒドロゲナーゼ、複合体II）"], ["コハク酸から水素を取り除くと、中央の炭素間に二重結合ができ、フマル酸になる。"]],
          [["フマラーゼ、MDH（リンゴ酸デヒドロゲナーゼ）"], ["フマラーゼがフマル酸に水を加えてL-リンゴ酸を作る。MDHがL-リンゴ酸を酸化するとオキサロ酢酸に戻り、次の周回でアセチルCoAと反応できる。"]],
        ], "SCSではサクシニルCoAの結合のエネルギーを使ってGTPまたはATPを直接作る。この作り方を基質レベルのリン酸化という。",
        [["ヒトのクエン酸回路と各反応", "https://www.reactome.org/content/detail/R-HSA-71403"],
         ["GTP型の反応", "https://www.reactome.org/content/detail/R-HSA-71775"],
         ["ATP型の反応", "https://www.reactome.org/content/detail/R-HSA-70997"],
         ["複合体IIがコハク酸の電子をユビキノンに渡す反応", "https://reactome.org/content/detail/R-HSA-70994"]],
      ], true),
      comparison,
      lectureText("p", "1周で直接できるのはGTPまたはATPの1分子である。呼吸鎖でNADHから約2.5 ATP、QH₂から約1.5 ATPを得る換算を使うと、NADH 3分子とQH₂ 1分子はそれぞれ約7.5 ATPと約1.5 ATPに相当する。直接できる1分子分を合わせると、回路1周で約10 ATP相当になる。"),
      annotationDisclosure(externalLink("ミトコンドリアでのATP収量の換算を調べた総説", "https://pubmed.ncbi.nlm.nih.gov/15620362/")),
    );
  }
  if (id === "gly") {
    const gapdhStructures = lectureChemicalFigure("GAPDHの反応前後の構造式", {
      compounds: [
        {compound: "C00118", label: "グリセルアルデヒド3-リン酸（GAP）", depiction: window.metabolicBackboneVectors?.gly?.C00118,
          marks: window.metabolicBackboneVectors?.gly?.C00118?.carbonPositions.slice(0, 1),
          detail: "橙の1位にアルデヒド基がある。"},
        {compound: "C00236", label: "1,3-ビスホスホグリセリン酸", depiction: window.metabolicBackboneVectors?.gly?.C00236,
          marks: window.metabolicBackboneVectors?.gly?.C00236?.carbonPositions.slice(0, 1),
          detail: "酸化された1位に無機リン酸が結合する。"},
      ],
      note: "2つの構造式は共通の炭素骨格を同じ向き・縮尺で示す。グリセルアルデヒド3-リン酸デヒドロゲナーゼ（GAPDH）の反応では、GAPの酸化に伴ってNAD⁺が電子を受け取り、NADHになる。",
      references: [["GAPDHの登録反応", "https://www.kegg.jp/entry/R01061"]],
    });
    gapdhStructures.classList.add("gly-gapdh-structures");
    section.append(
      pathwayCompoundPreview("C00022", "ピルビン酸"),
      element("h3", "解糖系でATPを使う段階と作る段階"),
      lectureTable("グルコース1分子あたりのATPの出入り", [
        ["段階", "リン酸基の移動", "ATPの数"],
        [
          [["ヘキソキナーゼ"], ["ATPからグルコースへ"], ["1分子を使う"]],
          [["ホスホフルクトキナーゼ1（PFK-1）"], ["ATPからフルクトース6-リン酸へ"], ["1分子を使う"]],
          [["ホスホグリセリン酸キナーゼ"], ["1,3-ビスホスホグリセリン酸の1位からADPへ"], ["2分子を作る"]],
          [["ピルビン酸キナーゼ"], ["ホスホエノールピルビン酸からADPへ"], ["2分子を作る"]],
        ], "前半で炭素6個の糖が二つの三炭糖に分かれる。ジヒドロキシアセトンリン酸（DHAP）もグリセルアルデヒド3-リン酸（GAP）に変わるため、後半の反応は二組分進む。前半に使う2分子を、後半にできる4分子から引くとATPは正味2分子増える。ホスホグリセリン酸キナーゼの反応後は、糖の3位にリン酸基が残る。",
        [["ヒトの解糖系の反応一覧", "https://reactome.org/content/detail/R-HSA-70171"],
         ["ホスホグリセリン酸キナーゼの基質結合構造", "https://pubmed.ncbi.nlm.nih.gov/9521762/"],
         ["ピルビン酸キナーゼの基質を用いた実験", "https://pubmed.ncbi.nlm.nih.gov/3878724/"]],
      ], true),
      element("h3", "GAPの酸化とNAD⁺の再生"),
      gapdhStructures,
      lectureFlow([
        "細胞質で繰り返し使うNAD⁺",
        "GAPDHがGAPを酸化すると、NAD⁺がNADHになる",
        "乳酸デヒドロゲナーゼ（LDH）がピルビン酸を乳酸へ還元すると、NADHからNAD⁺が再生する",
      ], "同じ細胞質で再生したNAD⁺を、GAPDHが次のGAPの酸化に使う。"),
      lectureText("p", "酸素の利用が制約されるときや、ミトコンドリアを持たない赤血球では、乳酸を作る反応がNAD⁺を補い、解糖を続けることができる。LDHの反応でNAD⁺が再生し、ATPは解糖の後半に生じる。"),
      lectureText("p", "ミトコンドリアを持つ細胞では、細胞質のNADHの電子を別の分子へ渡す仕組み（シャトル）でもNAD⁺が再生する。細胞質でNADHができる速さがシャトルの処理を上回ると、酸素がある状態でも乳酸を作る反応がNAD⁺の再生を補うことがある。"),
      annotationDisclosure(
        externalLink("乳酸デヒドロゲナーゼの登録反応", "https://www.kegg.jp/entry/R00703"),
        externalLink("ヒトのピルビン酸代謝", "https://reactome.org/content/detail/R-HSA-70268"),
        externalLink("酸素がある状態で乳酸生成とシャトルを測った実験", "https://pubmed.ncbi.nlm.nih.gov/35973426/"),
      ),
      element("h3", "解糖の流れを調節する段階"),
      lectureText("p", "ホスホフルクトキナーゼ1（PFK-1）は、フルクトース6-リン酸にATPのリン酸基を移して、フルクトース1,6-ビスリン酸を作る。この反応は細胞内では逆向きに進みにくく、糖を解糖に送り込む主な調節点である。経路全体の流れには、ほかの酵素や糖の取り込みも関わる。"),
      lectureTable("PFK-1の活性を変える分子", [
        ["調節分子", "何を反映するか", "PFK-1への作用"],
        [
          [["ATP・クエン酸"], ["ATPが十分にあることや、クエン酸回路の中間体が豊富なこと"], ["ATP濃度が高いと調節部位への結合で活性が低下する。クエン酸はこの抑制を強める"]],
          [["AMP"], ["ATPが使われ、細胞のエネルギー状態が低いこと"], ["ATPによる抑制を弱め、解糖へ糖が流れやすくなる"]],
          [["フルクトース2,6-ビスリン酸"], ["肝臓で糖を分解する側へ調節が働くこと"], ["PFK-1の活性を高め、糖新生のフルクトース1,6-ビスホスファターゼを抑える"]],
        ], "ATPはこの反応でリン酸基を渡す基質であり、濃度が高いと活性を抑える調節分子としても働く。",
        [["解糖とPFK-1の調節", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8091952/"]],
      ], true),
    );
  }
  if (id === "folate-sulfur") {
    const folates = window.folateCycleComparisonVectors;
    const comparison = folates && lectureChemicalFigure("THFが受け取った一炭素単位の行き先", {
      compounds: [
        {compound: "C00101", label: "テトラヒドロ葉酸（THF）", depiction: folates.C00101,
          detail: "5位と10位の窒素で、一炭素単位を受け取る。"},
        {compound: "C00143", label: "5,10-メチレンTHF", depiction: folates.C00143,
          marks: [folates.C00143.oneCarbonSite], detail: "橙の炭素が5位と10位の窒素をつなぐ。"},
        {compound: "C00440", label: "5-メチルTHF", depiction: folates.C00440,
          marks: [folates.C00440.oneCarbonSite], detail: "橙の炭素は、還元されて5位の窒素に付いたメチル基になる。"},
      ],
      note: "共通の骨格を同じ向き・縮尺で示す。THF誘導体には、グルタミン酸側の立体配置を指定していない登録構造も使っている。",
      references: [["ヒトSHMT1の反応", "https://reactome.org/content/detail/R-HSA-200735"],
        ["メチレンTHF還元酵素の反応", "https://reactome.org/content/detail/R-HSA-200676"]],
    });
    comparison?.classList.add("folate-carbon-structures");
    section.append(
      element("h3", "セリンの炭素をTHFが受け取る"),
      lectureText("p", "セリンヒドロキシメチルトランスフェラーゼ（SHMT）は、セリンの側鎖にある炭素1個（3位）をテトラヒドロ葉酸（THF）に渡す。渡された炭素はメチレン基（–CH₂–）となってTHFの5位と10位の窒素をつなぐ。セリンの残りの2炭素はグリシンの骨格になる。メチレンTHF還元酵素（MTHFR）がこの一炭素単位を還元すると、5-メチルTHFになる。"),
      ...(comparison ? [comparison] : []),
      lectureTable("ホモシステインから分かれる反応と補酵素", [
        ["行き先", "移るもの", "補酵素"],
        [
          [["メチオニンに戻る"], ["5-メチルTHFのメチル基がホモシステインの硫黄に付き、THFが再生する。"], ["ビタミンB₁₂がメチオニンシンターゼ（MTR）の中でメチル基を受け取り、ホモシステインへ渡す。"]],
          [["システインを作る"], ["セリンの炭素骨格にホモシステイン由来の硫黄が入り、シスタチオニンを経てシステインになる。"], ["ビタミンB₆由来のピリドキサール5′-リン酸（PLP）が、シスタチオニンを作るCBSと、それを切るCTHの両方で働く。"]],
        ], "セリンからTHFに一炭素単位を渡すSHMTでも、ビタミンB₆由来のPLPが働く。",
        [["ヒトSHMT1の反応", "https://reactome.org/content/detail/R-HSA-200735"],
         ["ヒトMTRのメチル基転移", "https://reactome.org/content/detail/R-HSA-3149539"],
         ["ヒトCBSの基質と補酵素", "https://www.uniprot.org/uniprotkb/P35520/entry"],
         ["ヒトCTHの反応", "https://reactome.org/content/detail/R-HSA-1614583"]],
      ], true),
      element("h3", "ホモシステインからシステインへ"),
      lectureText("p", "ホモシステインはメチオニンに戻る反応と、システインの合成に使われる反応に分かれる。後者では、シスタチオニンβ-シンターゼ（CBS）がホモシステインとセリンをつなぐ。シスタチオニンγ-リアーゼ（CTH）がそのシスタチオニンを切断すると、システイン、2-オキソ酪酸、アンモニアが生じる。システインの炭素骨格はセリンから、硫黄はホモシステインから来る。"),
      element("h3", "葉酸の再生とDNA合成"),
      lectureText("p", "メチオニンシンターゼは、ビタミンB₁₂を使って5-メチルTHFのメチル基をホモシステインに移す。この反応でメチオニンとテトラヒドロ葉酸（THF）ができる。ビタミンB₁₂が不足して反応が滞ると、葉酸が5-メチルTHFの形に偏り、ほかの反応に使えるTHFが減る。これをメチル葉酸トラップと呼ぶ。"),
      lectureFlow(["ビタミンB₁₂の不足が造血に影響するまで", "メチオニンシンターゼの働きが低下", "5-メチルTHFからTHFを再生しにくくなる", "5,10-メチレンTHFを使うdTMP合成が進みにくくなる", "骨髄の造血細胞でDNA合成と細胞分裂に影響する"]),
      lectureText("p", "葉酸が不足した場合も、dTMP合成に使える葉酸誘導体が減る。どちらの場合も、赤血球の前駆細胞では核の成熟が遅れ、巨赤芽球性貧血につながることがある。"),
      lectureText("p", "食事に含まれるビタミンB₁₂の主な吸収経路では、胃の壁細胞が分泌する内因子が必要になる。自己免疫性胃炎で内因子が不足し、B₁₂の吸収が低下して貧血を起こす場合を悪性貧血と呼ぶ。"),
      externalLink("ビタミンB₁₂と葉酸を介したdTMP合成を調べた細胞実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5441772/"),
      externalLink("ビタミンB₁₂の吸収と内因子", "https://ods.od.nih.gov/factsheets/VitaminB12-HealthProfessional/"),
    );
  }
  if (id === "genomics-drug-discovery") {
    section.append(
      element("h3", "人の遺伝的な違いから薬の標的を考える"),
      lectureText("p", "プロタンパク質転換酵素サブチリシン／ケキシン9型（PCSK9）は、血中の低密度リポタンパク質（LDL）を取り込む受容体の量を調節する。"),
      lectureFlow(["PCSK9を例に、関連の発見から薬の効果の評価へ", "人の集団で、PCSK9の働きが弱くなる変化と血中LDLコレステロールの低さが関連する", "細胞で、PCSK9がLDL受容体の分解を促し、膜への再利用を減らすことを確認する", "PCSK9の働きを抑えると、膜に戻るLDL受容体が増えて血中LDLを取り込みやすくなると予測する", "介入した群と対照群で、LDLコレステロールだけでなく心血管イベントや有害事象も比較する"]),
      lectureText("p", "遺伝的な違いと形質の関連は、どの分子にどちら向きの変化を起こすかを考える手掛かりになる。生まれつきの変化が一生にわたって及ぼす作用と、薬を一定期間使ったときに得られる効果には、作用が続く時間、投与量、測る結果の違いがある。薬で期待する効果と有害事象は、介入後にそれぞれ確かめる。"),
      lectureTable("PCSK9の遺伝的な観察と薬の比較試験", [
        ["対象・期間と結果"],
        [
          "ヒト集団の観察",
          [["ARIC研究では、黒人参加者のうちPCSK9のナンセンス変異を持つ人は、持たない人に比べて平均LDLコレステロールが28%低かった。15年間の冠動脈疾患のハザード比は0.11（95%信頼区間0.02–0.81）だった。"]],
          "薬の比較試験",
          [["FOURIER試験では、スタチン治療中の動脈硬化性心血管疾患患者をエボロクマブ群とプラセボ群に無作為に割り付けた。追跡期間の中央値は2.2年で、心筋梗塞や脳卒中などを含む複合評価項目を経験した人の割合は9.8%と11.3%だった。ハザード比は0.85（95%信頼区間0.79–0.92）だった。"]],
        ],
        "ハザード比は、追跡中の各時点でまだその事象を経験していない人の間で、事象が起こる速さの比を表す。この2研究は対象集団・追跡期間・評価項目が異なる。",
      ]),
      externalLink("PCSK9の遺伝的変化とLDL・冠動脈疾患との関連", "https://doi.org/10.1056/NEJMoa054013"),
      externalLink("PCSK9によるLDL受容体の分解を調べた実験", "https://pubmed.ncbi.nlm.nih.gov/18753623/"),
      externalLink("PCSK9を阻害する介入の比較試験", "https://pubmed.ncbi.nlm.nih.gov/28304224/"),
    );
  }
  if (id === "sterol-homeostasis") {
    section.append(
      lectureFlow(["LDLと受容体の取り込みから再利用まで",
        "細胞表面のLDL受容体が血中のLDLを結合する",
        "取り込まれたLDLは、酸性のエンドソームで受容体から離れる",
        "受容体は細胞表面に戻り、LDLはリソソームへ向かう",
        "LDL由来のコレステロールが細胞内で利用できるようになる"]),
      lectureComparison("小胞体にあるコレステロールの量とSREBPの働き", [
        ["少ないとき", "SCAPがSREBPを小胞体からゴルジ体へ運ぶ", "S1PとS2Pが順に切断し、SREBPの一部が核へ移る", "LDL受容体やコレステロール合成酵素の遺伝子の転写が増える"],
        ["多いとき", "INSIGがSCAPに結合し、SCAPとSREBPを小胞体にとどめる", "ゴルジ体での切断が減り、核に届くSREBPが少なくなる"],
      ], "細胞は、取り込みと合成の両方を調節してコレステロールの量を保つ。"),
      externalLink("LDL受容体の取り込みとSREBPによる調節の総説", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11989972/"),
    );
  }
  if (id === "prostanoids") {
    section.append(
      element("h3", "血管内皮と血小板で分かれる働き"),
      lectureText("p", "COXが作ったPGH₂を共通の出発物質として、血管内皮ではプロスタサイクリン合成酵素（PGIS）がPGI₂を作り、血小板ではトロンボキサン合成酵素（TXS）がTXA₂を作る。PGI₂は血小板が集まる凝集を抑え、血管を拡張させる。TXA₂は凝集を促し、血管を収縮させる。"),
      lectureText("p", "分岐図の矢印は、PGH₂がそれぞれの合成酵素の基質になることを示す。どの産物をどの程度作るかは、その細胞で働く下流の酵素や、PGH₂の供給によって決まる。COXは分岐に共通し、合成酵素は分岐ごとに異なる。"),
      annotationDisclosure(
        externalLink("血管由来のPGI₂と血小板由来のTXA₂の作用", "https://pubmed.ncbi.nlm.nih.gov/369254/"),
        externalLink("動脈から得た酵素と血小板凝集を調べた実験", "https://pubmed.ncbi.nlm.nih.gov/802670/"),
      ),
      element("h3", "分娩に向けて変わる子宮の働き"),
      lectureTable("子宮筋と子宮頸部で働くプロスタグランジン", [
        ["働く場所", "主な物質", "分娩に向けた変化"],
        [
          [["子宮筋"], ["PGF₂α"], ["子宮筋が収縮する方向に働く"]],
          [["子宮頸部"], ["PGE₂"], ["頸部が軟らかくなり、開きやすくなる（頸管熟化）"]],
        ], "分岐図のどちらの産物もPGH₂から作られる。上流のCOXの働きが弱まると、PGH₂が減って両方の産生に影響しうる。",
        [["ヒトの分娩でPGE₂とPGF₂αの働きを比較した総説", "https://www.sciencedirect.com/science/article/pii/S0143400420304653"]],
      ], true),
      element("h3", "COXを阻害したときに変わる組織の働き"),
      lectureTable("胃粘膜・血小板・血管で作られるプロスタノイド", [
        ["場所", "主な物質と働き", "COX-2選択阻害後"],
        [
          [["胃粘膜"], ["PGE₂などが粘液や重炭酸の分泌、粘膜の血流を支える"], ["両方の型を阻害する場合より、COX-1による粘膜保護が残りやすい"]],
          [["血小板"], ["主にCOX-1を経て作るトロンボキサンA₂（TXA₂）が血小板の凝集を促す"], ["血小板のCOX-1が比較的保たれ、TXA₂による凝集の促進も残りやすい"]],
          [["血管壁など"], ["プロスタサイクリン（PGI₂）は血管を拡張し、血小板の凝集を抑える"], ["COX-2に由来するPGI₂が減る場合、血小板の凝集を抑える作用が弱まる"]],
        ], "どの型のCOXが主に働くかは組織や条件で異なる。胃粘膜での保護と血管での血栓形成への影響は、別の指標で評価する。",
        [["胃粘膜を守るプロスタノイドの働き", "https://pubmed.ncbi.nlm.nih.gov/18549814/"],
         ["ヒトでPGI₂と血小板TXA₂への影響を比較した研究", "https://pubmed.ncbi.nlm.nih.gov/9874808/"],
         ["上部消化管の事象を比較した臨床試験", "https://pubmed.ncbi.nlm.nih.gov/11087881/"],
         ["血栓性の心血管事象を比較したプラセボ対照試験", "https://pubmed.ncbi.nlm.nih.gov/15713943/"]],
      ], true),
      lectureText("p", "同じ阻害でも、胃粘膜の保護に関わる経路と、血小板の凝集を調節する経路では影響が異なる。PGI₂による抑制が弱まり、TXA₂の作用が残ると、血小板の凝集が起こりやすい側に傾きうる。これは血栓性の事象を説明する仕組みの一つで、事象が実際に増えたかは対照群のある試験で判断する。"),
    );
  }
  return section.childElementCount ? section : null;
}

function renderPathwayOverview(id, panel) {
  const [title, flow, explanation, diagrams] = pathwayOverviews[id];
  const header = element("header", "", "path-heading");
  header.append(element("h2",title));
  const scroll = element("div","","path-scroll");
  const article = element("article","","pathway-overview");
  article.append(pathwayIntroduction(id));
  const cycle = overviewCycleFigures[id];
  const zoom = cycle ? zoomable(cycle(byId.get(id)), 760, {continuous: true}) : null;
  article.append(zoom?.panel ?? pathwaySummaryFigure(flow, "主な物質の流れ"));
  for (const text of explanation.split("\n")) {
    const paragraph = element("p");
    appendStudyText(paragraph, text);
    article.append(paragraph);
  }
  article.append(element("h3","経路図で詳しく見る"));
  const list = element("ul");
  const paths = diagrams.map(id => byId.get(id));
  for (const path of paths) {
    const item = element("li");
    const link = element("a",path.title);
    link.href = "#" + path.id;
    link.addEventListener("click",event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(path.id);
    });
    item.append(link);
    list.append(item);
  }
  article.append(list);
  const primary = paths[0];
  if (primary.refs.length) article.append(annotationDisclosure(element("h3","参照スライド"),references(primary)));
  scroll.append(article);
  panel.replaceChildren(header,scroll);
  if (zoom) panelZoom = zoom.attach();
}

function select(id, lecture = false) {
  if (selected === id && id && selectedLecture === lecture) return;
  panelZoom?.disconnect();
  panelZoom = undefined;
  selected = id;
  selectedLecture = lecture;
  get("overview").hidden = Boolean(id);
  const panel = get("detail");
  panel.hidden = !id;
  panel.scrollTop = 0;
  if (!id) {
    panel.replaceChildren();
    return;
  }
  if (id.startsWith("pathway/")) {
    renderPathwayOverview(id.slice("pathway/".length),panel);
    return;
  }
  if (id.startsWith("compound/")) {
    const compound = id.split("/")[1];
    const header = element("header", "", "path-heading");
    header.append(element("h2", termName({ compound })));
    panel.replaceChildren(header);
    const scroll = element("div", "", "path-scroll");
    scroll.append(compoundOverview(compound));
    const network = compoundFigure(compound);
    const locations = compoundAtlasLocations(compound);
    if (locations) scroll.append(locations);
    if (network.links.childElementCount) {
      scroll.append(element("h3", "関連反応", "compound-reactions-heading"), network.panel, network.links);
    }
    panel.append(scroll);
    if (network.links.childElementCount) panelZoom = network.attach();
    return;
  }
  const path = byId.get(id);
  if (lecture) {
    renderLectureChapter(path, panel);
    return;
  }
  const header = element("header", "", "path-heading");
  const supplemental = isAtlasSupplement(path,-1);
  header.append(element("h2", path.title), importanceBadge(id));
  if (supplemental) header.append(element("span", "発展", "scope-badge"));
  if (supplementalPathIds.has(id)) header.append(element("p", supplementalPathNotice, "path-scope"));
  const abbreviations = abbreviationDetails(path.title,path.summary);
  const relatedLinks = studyLinksForPath(id);
  function addRelated(title, href) {
    const link = href.startsWith("#") && pathwayStudyLink(href.slice(1), title);
    relatedLinks.push(link || { title, href, area: href.startsWith("#advanced/") ? "発展" : undefined });
  }
  if (["gly", "tca", "ox"].includes(id)) {
    addRelated("細胞質NADHの2つのシャトル", "#shuttles");
  }
  if (["gly", "ox", "nuc", "ppp"].includes(id)) {
    addRelated("NAD・FADなどの補酵素の合成", "#cofactors");
  }
  if (["trna-aminoacylation", "isoleucine-valine-degradation"].includes(id)) {
    const route = id === "trna-aminoacylation" ? "trna-aminoacylation/trna-recognition" : "trna-aminoacylation";
    const label = id === "trna-aminoacylation" ? "tRNAの選択と末端の確認" : "tRNAへのアミノ酸の結合と校正";
    addRelated(label, "#" + route);
  }
  if (id === "fa" || id === "beta") {
    addRelated("β酸化と脂肪酸合成の1周を比べる", "#enzyme-kinetics/enzyme-fatty-acid-redox");
  }

  const scroll = element("div", "", supplemental ? "path-scroll supplemental-path" : "path-scroll");
  if (id === "control") scroll.append(organFuelComparison());
  if (id === "phospholipid-ethanolamine" || id === "phospholipid-acyl-selection") {
    const [stepId, label] = id === "phospholipid-ethanolamine"
      ? ["phospholipid-headgroup-comparison", "PC・PE・PSの頭部を比べる"]
      : ["lplat-families", "Kennedy経路・Lands回路と酵素の対応表"];
    addRelated(label, "#" + id + "/" + stepId);
  }
  if (id === "ox") {
    for (const [target, label] of [
      ["ox-yield", "グルコース1分子のATP収支"],
      ["ox-chemiosmosis", "化学浸透説"],
      ["ox-atpase-types", "F型・A型・V型ATPase"],
      ["ox-energy-modes", "生物のエネルギー獲得法"],
    ]) {
      addRelated(label, "#ox/" + target);
    }
  }
  if (id === "prostanoid-receptors") {
    scroll.append(prostanoidReceptorTable());
  }
  if (id === "phenylalanine-tyrosine") {
    addRelated("障害される段階と4疾患の所見を比較", "#phenylalanine-tyrosine/hgd-fah-disorders");
  }
  if (id === "urea") {
    addRelated("尿素サイクル異常症の検査所見を比較", "#urea/urea-deficiency-findings");
    const compartments = lectureFlow([
      "ミトコンドリア基質と細胞質をつなぐ尿素サイクル",
      "基質での反応。CPS1がカルバモイルリン酸を作り、オルニチントランスカルバミラーゼ（OTC）がカルバモイル基をオルニチンに移してシトルリンを作る",
      "内膜を越える輸送。シトルリンが基質から細胞質へ移る",
      "細胞質での反応。アルギニノコハク酸合成酵素1（ASS1）とアルギニノコハク酸リアーゼ（ASL）が順に働いてアルギニンができ、アルギナーゼ1が尿素とオルニチンに分ける",
    ], "戻る矢印は内膜を越える輸送を示す。内膜のオルニチン輸送体（ORNT1）が、細胞質のオルニチンを基質から出るシトルリンと交換する。");
    scroll.append(compartments, annotationDisclosure(externalLink("オルニチンとシトルリンを交換するヒトの輸送反応", "https://reactome.org/content/detail/R-HSA-70634")));
  }
  const exam = atlasExamScope[path.id];
  const additionalSteps = additionalStudySteps.get(id);
  const scopeLimited = Boolean(exam || additionalSteps);
  const lipidSignal = id === "lipid-signaling-and-messengers";
  const detailMap = pathDetailMaps.get(id);
  const used = exam ? examIndices(path) : [...path.steps.keys()].filter(index =>
    !additionalSteps || additionalSteps.has(stepKey(path.steps[index], index)));
  if (id === "folate-sulfur" && exam) {
    for (const stepId of ["sulfur-cbs", "sulfur-cth"]) {
      const index = path.steps.findIndex(step => step.id === stepId);
      if (index >= 0 && !used.includes(index)) used.push(index);
    }
  }
  const supplementalSteps = !supplemental && path.steps.some((step,index) => isAtlasSupplement(path,index));
  if (supplementalSteps) {
    addRelated("この経路の発展", "#advanced/" + path.id);
  }
  const detailedDiagram = scopeLimited && !detailMap ? scopedPathwayDiagram(path) : null;
  const drawnEvents = new Set([...(detailedDiagram?.course.querySelectorAll("[data-diagram-event]") ?? [])]
    .map(link => link.getAttribute("href").slice(1)));
  const figure = detailMap ? detailMap(path)
    : scopeLimited ? flowFigure(path,used.filter(index => !drawnEvents.has(studyRoute(stageRoute(path,index)))))
      : pathwayFigure(path, { includeLecture: isLectureReview(id) && !lectureChapters.has(id) });
  if (detailedDiagram?.supplemental.childElementCount) {
    addRelated("経路構造の補足図", "#advanced/" + path.id);
  }
  const cycle = exam && {
    tca: citrateCycleMap, urea: ureaCycleMap, lactate: coriCycleMap,
    shuttles: shuttleMap, "folate-sulfur": folateCycleMaps,
    "carnitine-shuttle": carnitineCycleMap,
  }[id];
  if (detailedDiagram?.course.childElementCount) figure.prepend(detailedDiagram.course);
  else if (cycle) figure.prepend(cycle(path));
  const pathNote = {
    aa: "セリンと葉酸の反応では、葉酸の二つの窒素をつなぐメチレン基が増える。5,10-メチレンTHFの図は、グルタミン酸側の立体配置を指定していないKEGG登録構造を使う。",
    prostanoids: "PGH₂から、トロンボキサン合成酵素（TXS）はTXA₂を作る。TXA₂は水と反応して環の一部が開き、炭素20個のTXB₂になる。同じ酵素には、PGH₂の炭素20個の骨格を切り、炭素17個の12(S)-HHTと炭素3個のマロンジアルデヒドを生じる分岐もある。",
    tca: "アセチルCoA 1分子を受け入れるごとに、回路はCO₂を2分子放出し、NAD⁺ 3分子をNADHに変える。コハク酸の酸化で複合体IIに結合したFADが還元される。電子はユビキノン（Q）に渡り、ユビキノール（QH₂）が1分子できる。無機リン酸とGDPまたはADPから、GTPまたはATPが1分子できる。",
    urea: "尿素の窒素はアンモニアとアスパラギン酸に1つずつ由来する。CPS IとOTCはミトコンドリア基質、ASS1・ASL・アルギナーゼは細胞質で働く。",
    "isoleucine-valine-degradation": "イソロイシンは糖原性・ケト原性、バリンは糖原性である。",
    "leucine-degradation": "ロイシンはケト原性である。",
  }[id];
  if (pathNote) figure.prepend(element("p",pathNote,"path-summary"));
  if (id === "chol" && !supplemental) {
    const [, flow, explanation] = pathwayOverviews.chol;
    const summary = pathwaySummaryFigure(flow, "コレステロールになるまでの炭素数");
    summary.append(element("p", explanation));
    const source = element("p");
    source.append(externalLink("FPPの二量化を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/24531458/"));
    summary.append(source);
    scroll.append(summary);
  }
  const width = circularPathIds.has(id) ? Math.max(780, Math.min(1050, window.innerWidth - 45)) : 780;
  const hasPathwayZoomControls = [
    "ox", "neo", "tca", "mediator", "aa", "glycogen", "urea", "nuc", "prostanoids",
    "glutamate-amino-acids", "leucine-degradation", "phenylalanine-tyrosine", "ppp", "pdh", "lactate",
    "receptor-second-messengers", "folate-sulfur", "ubiquitin-proteasome", "ferroptosis", "nitrogen-transport",
    "base-degradation", "cancer", "hif-oxygen-sensing", "biogenic-amines",
    "membrane", "beta", "fa", "ketone",
    "adipocyte-lipolysis", "lipid-fates", "trna-aminoacylation", "protein-posttranslational-modifications",
    "lipoprotein-transport", "sterol-homeostasis",
    "metabolic-overview", "cytosolic-pla2", "lipid-signaling-and-messengers", "leukotrienes",
  ].includes(id);
  const textOnlyControl = id === "control" && !supplemental &&
    Array.from(figure.children).every(child => child.classList.contains("conceptual-step"));
  const diagram = textOnlyControl ? null : zoomable(figure, width, {
    continuous: true,
    showControls: hasPathwayZoomControls,
    restorePageOnFit: hasPathwayZoomControls,
  });
  if (textOnlyControl) figure.classList.add("control-signal-flow");
  if (id === "nuc") {
    const guide = element("div", "", "pathway-landing-study");
    guide.append(
      lectureText("p", "経路図は上段を右へ進み、dUTPからdUMPへ下り、下段を左へ進む。橙の印は糖の2′位にあり、UDPのOHがdUDPでHになる。炭素に付くHは構造式では省いている。青緑の印は塩基の5位にあり、dUMPからdTMPになるとメチル基が付く。"),
      lectureText("p", "リン酸基がつながる位置は糖の5′位である。MP、DP、TPはそれぞれリン酸基が1個、2個、3個であることを表す。dUTPからdUMPになるときは糖に最も近いリン酸基が残り、先端の2個は結合したままピロリン酸（PPᵢ）として離れる。"),
    );
    scroll.append(guide);
  }
  scroll.append(diagram?.panel ?? figure);
  const study = pathwayLandingStudy(id);
  if (id === "steroid-hormones") scroll.append(steroidCarbonOverview());
  if (study) scroll.append(study);
  if (abbreviations) {
    abbreviations.classList.add("pathway-abbreviations");
    scroll.append(abbreviations);
  }
  if (path.refs.length) scroll.append(annotationDisclosure(references(path)));
  if (id === "gly") {
    addRelated("解糖系の連続図", "glycolysis-review.html");
  }
  if (lipidSignal) {
    const mechanisms = used.filter(index => hasAdvanced(path, index)).map(index => ({
      title: path.steps[index].title,
      href: "#" + stageRoute(path, index) + "/advanced",
      area: "機構図（発展）",
    }));
    relatedLinks.unshift(
      pathwayStudyLink(id + "/lipid-inositol-positions", "ホスホイノシチドのリン酸位置"),
      pathwayStudyLink(id + "/lipid-phospholipase-sites", "ホスホリパーゼの切断位置"),
      ...mechanisms,
    );
  }
  const related = window.studySearch.relatedStudySection(
    supplemental ? supplementRelatedLinks(relatedLinks) : relatedLinks, importanceData);
  if (related) {
    if (detailMap) diagram.panel.after(related);
    else scroll.prepend(related);
  }
  const introduction = pathwayIntroduction(id, path);
  scroll.prepend(introduction);
  if (Object.hasOwn(pathwayIntroductions, id)) {
    const detail = element("details", "", "pathway-explanation-detail");
    detail.append(element("summary", "反応の要点"), element("p", path.summary));
    introduction.after(detail);
  }
  if (path.steps.length > 1 && !detailMap) {
    const stages = element("select", "", "pathway-stage-select");
    stages.setAttribute("aria-label", "反応段階へ移動");
    const placeholder = element("option", "反応段階へ移動");
    placeholder.value = "";
    stages.append(placeholder);
    used.forEach((index) => {
      const step = path.steps[index];
      if (isLectureReview(id, stageRoute(path, index))) return;
      const option = element("option", `(${index + 1}) ${step.title}`);
      option.value = String(index);
      stages.append(option);
    });
    stages.addEventListener("change", () => {
      if (stages.value !== "") showStep(path, Number(stages.value), stages);
      stages.value = "";
    });
    introduction.after(stages);
  }
  markStudyDetail(header.querySelector("h2"), id);
  markStudyDetail(scroll, id);
  panel.replaceChildren(header, scroll);
  panelZoom = diagram?.attach();
  if (id === "tca") {
    panelZoom.toolbar.append(pathwayCompoundPreview("C00091", "サクシニルCoA"));
  }
}

function lecturePriority(stars) {
  const badge = element("span", "★" + stars, "lecture-priority");
  badge.dataset.stars = stars;
  badge.setAttribute("aria-label", "学習優先度 " + stars + "つ星");
  badge.setAttribute("role", "img");
  return badge;
}

function fillPathPriority(label, id) {
  const stars = importanceData[id]?.studyStars;
  label.hidden = !stars;
  if (stars) label.replaceChildren("経路全体の学習優先度 ", lecturePriority(stars));
}

function fillLecturePriority(intro, id) {
  const [, foundation, reason] = lectureChapters.get(id);
  const rating = importanceData[id];
  const stars = rating?.studyStars ?? foundation;
  const summary = element("summary", "学習優先度 " + "★".repeat(stars) + "☆".repeat(5 - stars));
  intro.replaceChildren(summary, element("p", window.studySearch.priorityReason(rating) ?? reason));
  if (rating) for (const line of window.studySearch.priorityEvidence(rating)) {
    intro.append(element("p", line));
  }
}

const studyProgressPrefix = "biochem-reviewed:";
const unsavedStudyProgress = new Map();

function isStudyComplete(route) {
  if (unsavedStudyProgress.has(route)) return unsavedStudyProgress.get(route);
  try { return localStorage.getItem(studyProgressPrefix + route) === "1"; }
  catch { return false; }
}

function saveStudyCompletion(route, complete) {
  const key = studyProgressPrefix + route;
  try {
    if (complete) localStorage.setItem(key, "1");
    else localStorage.removeItem(key);
    unsavedStudyProgress.delete(route);
  } catch {
    unsavedStudyProgress.set(route, complete);
  }
  get("study-progress-warning").hidden = !unsavedStudyProgress.size;
}

function updateLectureProgress(checklist, progress) {
  const complete = [...checklist].filter(check => check.checked).length;
  progress.textContent = "復習済み " + complete + " / " + checklist.length;
}

const studyInlineLink = /\[([^\]\n]+)\]\(([a-zA-Z0-9-]+(?:\/[a-zA-Z0-9-]+)*)\)/g;
const lectureTermRoutes = new Map(Object.entries(window.lectureTermRoutes)
  .flatMap(([route, terms]) => terms.map(term => [term, route])));
const lectureTermPattern = new RegExp([...lectureTermRoutes.keys()]
  .sort((a, b) => b.length - a.length)
  .map(term => {
    const before = /^[A-Za-z0-9]/.test(term) ? "(?<![A-Za-z0-9])" : "";
    const after = /[A-Za-z0-9]$/.test(term) ? "(?![A-Za-z0-9])" : "";
    const literal = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return before + literal + after;
  }).join("|"), "g");

function appendStudyText(container, text, linkLectureTerms = false) {
  function appendLink(label, route) {
    const link = element("a", label);
    link.href = route.startsWith("lab/")
      ? window.studySearch.labMethodUrl(route.slice(4))
      : "#" + studyRoute(route);
    container.append(link);
  }
  function appendPlainText(chunk) {
    if (!linkLectureTerms) {
      container.append(chunk);
      return;
    }
    let start = 0;
    for (const {0: term, index} of chunk.matchAll(lectureTermPattern)) {
      container.append(chunk.slice(start, index));
      appendLink(term, lectureTermRoutes.get(term));
      start = index + term.length;
    }
    container.append(chunk.slice(start));
  }
  let offset = 0;
  for (const match of text.matchAll(studyInlineLink)) {
    const [markup, label, route] = match;
    appendPlainText(text.slice(offset, match.index));
    appendLink(label, route);
    offset = match.index + markup.length;
  }
  appendPlainText(text.slice(offset));
}

function lectureText(tag, text, className) {
  const node = element(tag, "", className);
  appendStudyText(node, text, true);
  return node;
}

function lectureFlow([caption, ...stages], returnLabel) {
  const figure = element("figure", "", "lecture-flow");
  const list = element("ol", "", "lecture-flow-stages");
  list.setAttribute("role", "list");
  for (const stage of stages) {
    const item = element("li");
    item.append(lectureText("span", stage));
    list.append(item);
  }
  figure.append(lectureText("figcaption", caption), list);
  if (returnLabel) {
    list.classList.add("lecture-loop-stages");
    figure.append(lectureText("p", returnLabel, "lecture-loop-caption"));
  }
  return figure;
}

function lectureAsset(asset, label, imagePath = "mechanisms/authored-" + asset + ".svg") {
  const image = element("img", "", "lecture-diagram");
  image.src = imagePath;
  image.alt = label;
  image.loading = "lazy";
  return image;
}

function lectureFigure(asset, label, caption, sources = [], imagePath, compactPath) {
  const figure = element("figure", "", "lecture-asset-figure");
  const image = lectureAsset(asset, label, imagePath);
  const details = caption ? lectureText("figcaption", caption, "subtle") : null;
  if (details) {
    for (const [title, url] of sources) details.append(" ", externalLink(title, url));
  }
  if (["telomere-end-replication-1", "telomerase-extension-course-1", "glycogen-debranching", "lecture-k-filter-coordination",
    "lecture-tight-junction-routes", "intestine-glucose-transport-1",
    "rna-splicing-sites-1", "rna-splicing-lariat-1"].includes(asset)) {
    const hint = element("p", "図は左右にスクロールできます。", "lecture-wide-diagram-hint");
    const frame = element("div", "", "lecture-wide-diagram");
    frame.tabIndex = 0;
    frame.setAttribute("role", "region");
    frame.setAttribute("aria-label", image.alt);
    frame.append(image);
    figure.append(hint, frame);
  } else if (compactPath) {
    const picture = element("picture");
    const source = element("source");
    source.media = "(max-width: 540px)";
    source.srcset = compactPath;
    picture.append(source, image);
    figure.append(picture);
  } else {
    figure.append(image);
  }
  figure.append(FigureZoom.previewButton(image, details));
  if (details) figure.append(details);
  return figure;
}

function lectureTable(caption, [columns, rows, note, sources = []], comparison = false) {
  const figure = element("figure", "", "lecture-visual lecture-table");
  const title = lectureText("figcaption", caption);
  const table = element("table");
  table.setAttribute("aria-label", title.textContent);
  const head = table.createTHead();
  const heading = head.insertRow();
  let body = table.createTBody();
  const compactComparison = comparison && columns.length === 3 &&
    rows.every(row => row.length === 3 && row.every(([, span = 1]) => span === 1));
  if (compactComparison) {
    table.classList.add("lecture-compact-comparison");
    table.setAttribute("role", "table");
    head.setAttribute("role", "rowgroup");
    body.setAttribute("role", "rowgroup");
    heading.setAttribute("role", "row");
  }
  for (const label of columns) {
    const cell = lectureText("th", label);
    cell.scope = "col";
    if (compactComparison) cell.setAttribute("role", "columnheader");
    heading.append(cell);
  }
  for (const row of rows) {
    if (typeof row === "string") {
      if (body.rows.length) body = table.createTBody();
      const groupHeading = lectureText("th", row, "lecture-table-group");
      groupHeading.scope = "rowgroup";
      groupHeading.colSpan = columns.length;
      body.insertRow().append(groupHeading);
      continue;
    }
    const track = body.insertRow();
    if (compactComparison) track.setAttribute("role", "row");
    for (const [index, [text, span = 1]] of row.entries()) {
      const rowHeading = comparison && index === 0;
      const cell = lectureText(rowHeading ? "th" : "td", text, text && !rowHeading ? "lecture-table-entry" : "");
      if (rowHeading) cell.scope = "row";
      if (compactComparison) {
        cell.setAttribute("role", rowHeading ? "rowheader" : "cell");
        if (!rowHeading) {
          const columnLabel = element("span", heading.cells[index].textContent, "lecture-compact-column-label");
          columnLabel.setAttribute("aria-hidden", "true");
          cell.prepend(columnLabel);
        }
      }
      if (span > 1) cell.colSpan = span;
      track.append(cell);
    }
  }
  const explanation = lectureText("p", note, "subtle");
  for (const [name, url] of sources) explanation.append(" ", externalLink(name, url));
  figure.append(title, table, explanation);
  return figure;
}


function lectureComparison(caption, groups, start) {
  const figure = element("figure", "", "lecture-visual");
  figure.append(lectureText("figcaption", caption));
  if (start) figure.append(lectureText("div", start, "lecture-visual-start"));
  const grid = element("ul", "", "lecture-visual-grid");
  for (const [title, ...stages] of groups) {
    const item = element("li", "", "lecture-visual-group");
    const list = element(start ? "ol" : "ul");
    for (const stage of stages) {
      list.append(lectureText("li", stage));
    }
    item.append(lectureText("strong", title), list);
    grid.append(item);
  }
  figure.append(grid);
  return figure;
}

function lectureTree(caption, root) {
  function branch([label, children]) {
    const item = element("li");
    item.append(lectureText(children ? "strong" : "span", label));
    if (children) {
      const list = element("ul");
      list.append(...children.map(branch));
      item.append(list);
    }
    return item;
  }
  const figure = element("figure", "", "lecture-visual lecture-tree");
  const tree = element("ul");
  tree.append(branch(root));
  figure.append(lectureText("figcaption", caption), tree);
  return figure;
}

const lectureCurveModels = {
  michaelis: ["基質濃度 [S] / Km", "初速度 v₀ / Vmax", 4,
    [["ミカエリス・メンテン式", 1, 1]], .5, 1],
  cooperativity: ["基質濃度／半最大速度に達する濃度", "初速度／最大速度", 4,
    [["双曲線型", 1, 1], ["正の協同性の例", 1, 2.8]], .5, 1],
  hemoglobin: ["酸素分圧（mmHg）", "酸素飽和度（%）", 100,
    [["ミオグロビン", 3, 1], ["ヘモグロビン", 26, 2.8]], .5],
  bohr: ["酸素分圧（mmHg）", "酸素飽和度（%）", 100,
    [["基準のpH", 26, 2.8], ["pH低下時", 34, 2.8]], .5],
};

function lectureCurve(caption, kind) {
  const [xLabel, yLabel, xMax, lines, yGuide, xGuide] = lectureCurveModels[kind];
  const oxygen = kind === "hemoglobin" || kind === "bohr";
  const percent = xMax === 100;
  const figure = element("figure", "", "lecture-visual lecture-curve");
  figure.append(lectureText("figcaption", caption));
  const alt = yLabel + "を縦軸、" + xLabel + "を横軸にした模式グラフ。" + caption + "。";
  const graph = svgElement("svg", {viewBox: "0 0 480 280", role: "img", "aria-label": alt});
  const x = value => 59 + 397 * value / xMax;
  const y = value => 228 - 180 * value;
  const draw = (tag, attrs) => graph.append(svgElement(tag, attrs));
  const label = (value, atX, atY, anchor = "middle") => {
    const node = svgElement("text", {x: atX, y: atY, "text-anchor": anchor, fill: "currentColor"});
    node.textContent = value;
    graph.append(node);
  };
  for (const tick of [0, .25, .5, .75, 1]) {
    draw("line", {x1: x(0), x2: x(xMax), y1: y(tick), y2: y(tick), class: "lecture-curve-grid"});
    label(percent ? tick * 100 : tick, x(0) - 9, y(tick) + 5, "end");
  }
  for (let tick = 0; tick <= 4; tick++) label(tick * xMax / 4, x(tick * xMax / 4), 250);
  draw("path", {d: "M59 48V228H456", class: "lecture-curve-axis"});
  if (yGuide) draw("line", {x1: x(0), x2: x(xGuide ?? xMax), y1: y(yGuide), y2: y(yGuide), class: "lecture-curve-guide"});
  if (xGuide) draw("line", {x1: x(xGuide), x2: x(xGuide), y1: y(0), y2: y(yGuide), class: "lecture-curve-guide"});
  const legend = element("ul", "", "lecture-curve-legend");
  for (const [index, [name, midpoint, slope]] of lines.entries()) {
    const points = Array.from({length: 101}, (_, i) => {
      const concentration = xMax * i / 100;
      const value = concentration ** slope / (midpoint ** slope + concentration ** slope);
      return x(concentration).toFixed(2) + "," + y(value).toFixed(2);
    });
    const lineClass = "lecture-curve-line-" + index;
    if (oxygen) draw("line", {
      x1: x(midpoint), x2: x(midpoint), y1: y(.5), y2: y(0),
      class: lineClass, "stroke-opacity": .75, "stroke-width": 1.5, "stroke-dasharray": "3 3",
    });
    draw("polyline", {points: points.join(" "), class: "lecture-curve-line " + lineClass});
    if (oxygen) draw("circle", {
      cx: x(midpoint), cy: y(.5), r: 4.75, class: lineClass, fill: "white", "stroke-width": 2,
    });
    const item = element("li", "", lineClass);
    item.append(lectureText("span", oxygen ? name + "（P₅₀ " + midpoint + " mmHg）" : name));
    legend.append(item);
  }
  if (xGuide !== undefined) {
    draw("circle", {cx: x(xGuide), cy: y(yGuide), r: 4.75, class: "kinetics-point"});
  }
  label(yLabel, 12, 26, "start");
  label(xLabel, 257, 273);
  let note = percent ? "酸素分圧と飽和度の関係を表した模式例。" : "式に基づく模式曲線。";
  if (oxygen || kind === "michaelis" || kind === "cooperativity") {
    const plot = zoomable(graph, 480, {showControls: true});
    plot.panel.querySelector(".figure-viewport").setAttribute("aria-label", alt);
    figure.append(plot.panel);
    requestAnimationFrame(() => {
      if (plot.panel.isConnected) plot.attach();
    });
    if (oxygen) {
      note = "模式曲線。縦軸の50%から横に進み、各曲線との交点から横軸へ下ろすと、その曲線のP₅₀を読める。";
    } else note = kind === "michaelis"
      ? "両軸は比で、単位はない。横軸の1と縦軸の0.5の交点は、基質濃度がKmのときに初速度が最大速度の半分になることを示す。"
      : "横軸は各曲線の半最大速度に達する濃度を1、縦軸は各曲線の最大速度を1とした比である。1の前後ではS字型の曲線の傾きが大きい。";
  } else {
    figure.append(graph);
  }
  figure.append(legend, element("p", note, "subtle"));
  return figure;
}

function lectureSugar(id) {
  const figure = element("figure", "", "lecture-structure");
  const link = element("a", "", "lecture-sugar-link");
  link.href = "#" + compoundRoute(id);
  link.setAttribute("aria-label", termName({compound:id}) + "の詳細");
  const label = id === "pubchem-439576" ? "2′位をCH₂で示した構造式" : "2′位のOHを示した構造式";
  const image = element("img", "", "structure-drawing");
  image.src = compoundCatalog[id].image;
  image.alt = termName({compound:id}) + "。" + label;
  image.loading = "lazy";
  link.append(image);
  const caption = element("figcaption", termName({compound:id}));
  figure.append(link, caption);
  return figure;
}

function lectureCompoundStructure(id, label, asset, alt, {depiction, marks} = {}) {
  const route = compoundRoute(id);
  const card = element(route ? "a" : "div", "", "molecule");
  if (route) card.href = "#" + route;
  const description = alt || label + "の構造";
  if (depiction) {
    card.append(markCarbons(structureSvg(id, description, depiction), marks));
  } else {
    const image = element("img", "", "structure-drawing");
    image.src = asset ? "mechanisms/authored-" + asset + ".svg" : compoundCatalog[id].image;
    image.alt = description;
    card.append(image);
  }
  card.append(element("span", label));
  return card;
}

function lectureNucleotides() {
  const block = element("div", "", "lecture-nucleotides");
  const bases = element("figure", "", "lecture-visual");
  bases.append(lectureText("figcaption", "核酸塩基の環と糖の結合位置"));
  const sources = element("ul", "", "refs");
  for (const [group, nitrogen, members] of [
    ["プリン塩基", "N9", [["アデニン（A）","C00147","adenine",16708], ["グアニン（G）","C00242","guanine",16235]]],
    ["ピリミジン塩基", "N1", [["チミン（T）","C00178","thymine",17821], ["ウラシル（U）","C00106","uracil",17568], ["シトシン（C）","pubchem-597","cytosine",16040]]],
  ]) {
    const heading = element("h4", group, "lecture-base-family");
    const structures = element("div", "", "lecture-structure-grid lecture-base-structures");
    if (nitrogen === "N9") structures.classList.add("lecture-purine-structures");
    for (const [name, id, asset, chebi] of members) {
      structures.append(lectureCompoundStructure(id, name, "review-base-" + asset + "-1",
        name + "の構造。青色は糖の1′位に結合する" + nitrogen + "。"));
      const item = element("li");
      item.append(externalLink(name + "の登録構造", "https://www.ebi.ac.uk/chebi/CHEBI:" + chebi));
      sources.append(item);
    }
    bases.append(heading, structures);
  }
  bases.append(lectureText("p", "青色で示した窒素に糖の1′位が結合する。プリン塩基ではN9、ピリミジン塩基ではN1である。チミンはウラシルの5位にメチル基が付いた構造である。RNAでは通常、チミンの代わりにウラシルを使う。"),
    annotationDisclosure(sources));

  const sugars = element("figure", "", "lecture-visual");
  const pair = element("div", "", "lecture-sugar-pair");
  pair.append(lectureSugar("pubchem-447347"), lectureSugar("pubchem-439576"));
  sugars.append(lectureText("figcaption", "RNAとDNAに含まれる糖を同じ向きで比較"), pair,
    lectureText("p", "色を付けた2′位には、RNAのリボースではOH、DNAの2-デオキシリボースではHがある。"));

  const nucleotide = element("figure", "", "lecture-visual lecture-nucleotide-example");
  nucleotide.append(lectureText("figcaption", "ヌクレオチドの例"),
    lectureCompoundStructure("pubchem-12599", "デオキシアデノシン5′-一リン酸（dAMP）", "review-damp-aligned-1",
      "dAMPの構造。上の図と同じ向きのデオキシリボースに、1′位でアデニン、5′位でリン酸が結合する。"),
    lectureText("p", "黄の糖は上のデオキシリボースと同じ向きである。糖の1′位に青のアデニンが結合した部分がヌクレオシドである。糖の5′位に緑のリン酸が加わるとヌクレオチドになる。"),
    annotationDisclosure(externalLink("dAMPの登録構造（KEGG C00360）", "https://www.kegg.jp/entry/C00360")));
  block.append(bases, sugars, nucleotide);
  return block;
}

function lectureChemicalFigure(caption, {route, before, after, compounds, cofactors, enzyme, sites, references = [], note}) {
  const figure = element("figure", "", "lecture-visual lecture-chemical");
  if (sites) figure.classList.add("lecture-bond-changes");
  figure.append(lectureText("figcaption", caption));
  let reversible = false;
  if (route) {
    const [pathId, stepId] = route.split("/");
    const path = byId.get(pathId);
    const step = path?.steps.find(({id}) => id === stepId);
    if (!step?.substrates?.length || !step.products?.length) {
      throw new Error("Missing lecture reaction: " + route);
    }
    ({substrates: before, products: after, reversible} = step);
  }
  if (before) {
    const notesFor = terms => terms.map(term => {
      const site = sites?.[term.asset ?? term.compound];
      return site ? {...term, detail: site.detail} : term;
    });
    const marksFor = terms => new Map(terms.flatMap(({compound}) => {
      const site = sites?.[compound];
      return site?.mark ? [[compound, site.mark]] : [];
    }));
    figure.append(structuralReactionDiagram(sites ? notesFor(before) : before, sites ? notesFor(after) : after, null, {
      label: enzyme, reversible,
      reactantMarks: sites ? marksFor(before) : undefined,
      productMarks: sites ? marksFor(after) : undefined,
    }));
    if (cofactors) {
      const donors = element("div", "", "lecture-cofactor-transfer");
      donors.append(element("h4", "メチル基を渡す補酵素"),
        structuralReactionDiagram(notesFor(cofactors.before), notesFor(cofactors.after), null, {
          reactantMarks: marksFor(cofactors.before), productMarks: marksFor(cofactors.after),
        }));
      figure.append(donors);
    }
  } else if (compounds) {
    const structures = element("div", "", "lecture-structure-comparison");
    for (const term of compounds) {
      const item = element("div");
      const drawing = term.asset
        ? lectureAsset(term.asset, term.alt)
        : lectureCompoundStructure(term.compound, term.label, undefined, term.alt, term);
      item.append(drawing);
      if (term.asset) item.append(element("strong", term.label));
      if (term.detail) item.append(lectureText("p", term.detail));
      if (term.preview) item.append(FigureZoom.previewButton(drawing, term.detail));
      structures.append(item);
    }
    figure.append(structures);
  }
  if (note) figure.append(lectureText("p", note));
  if (references.length) {
    const details = element("details", "", "lecture-figure-sources");
    const list = element("ul");
    for (const [name, url] of references) {
      const item = element("li");
      item.append(externalLink(name, url));
      list.append(item);
    }
    details.append(element("summary", "図の出典"), list);
    figure.append(details);
  }
  return figure;
}

function lectureVisual([kind, title, ...parts], topic) {
  switch (kind) {
    case "asset": return lectureFigure(title, parts[0] ?? topic + "の模式図", ...parts.slice(1));
    case "comparison-table":
      return Array.isArray(parts[1][0]?.[0])
        ? lectureTable(title, parts, true)
        : energyComparison(title, parts[0], parts[1]);
    case "branch": return lectureComparison(title, parts.slice(1), parts[0]);
    case "flow": return lectureFlow([title, ...parts]);
    case "tree": return lectureTree(title, parts[0]);
    case "timeline": return lectureTable(title, parts);
    case "compare": return lectureComparison(title, parts);
    case "plot": return lectureCurve(title, parts[0]);
    case "kinetics-pair": {
      const details = element("details");
      details.append(element("summary", title), kineticsPlots());
      return details;
    }
    case "chemistry": return lectureChemicalFigure(title, parts[0]);
    case "compound": {
      const figure = element("figure", "", "lecture-visual lecture-heme");
      figure.append(lectureText("figcaption", title), lectureCompoundStructure(parts[0], termName({compound:parts[0]})));
      return figure;
    }
    case "nucleotide": return lectureNucleotides();
  }
}

function removeLectureSelfLinks(container, route) {
  for (const link of container.querySelectorAll('a[href="#' + route + '"]')) {
    link.replaceWith(...link.childNodes);
  }
}

function renderLectureChapter(path, panel) {
  const [title, , , entries, reading, introduction] = lectureChapters.get(path.id);
  const header = element("header", "", "path-heading lecture-chapter-heading");
  const scroll = element("div", "", "path-scroll lecture-reading lecture-chapter-scroll");
  const intro = element("details", "", "lecture-chapter-intro importance");
  fillLecturePriority(intro, path.id);

  const outline = element("nav", "", "lecture-outline");
  outline.setAttribute("aria-label", "章の目次");
  const tocHeading = element("h3", "目次");
  tocHeading.tabIndex = -1;
  const topics = element("ol", "", "lecture-topic-list");
  outline.append(tocHeading, topics);
  const backToContents = element("button", "目次へ");
  backToContents.type = "button";
  backToContents.addEventListener("click", () => {
    navigate(path.id);
    scroll.scrollTop = 0;
    tocHeading.focus({ preventScroll: true });
  });
  const progress = element("output", "", "lecture-progress");
  header.append(element("h2", title), backToContents, progress);
  const introductionText = lectureText("p", introduction, "lecture-introduction");
  removeLectureSelfLinks(introductionText, path.id);
  scroll.append(introductionText, intro, outline);
  const detailMap = pathDetailMaps.get(path.id);
  const showDiagramControls = path.id === "receptor-second-messengers";
  const diagram = detailMap && zoomable(detailMap(path), 780, {
    continuous: true,
    showControls: showDiagramControls,
    restorePageOnFit: showDiagramControls,
  });
  if (diagram) scroll.append(diagram.panel);

  const checklist = [];
  for (const [id, topic, explanation, diagram, flow] of entries) {
    const route = path.id + "/" + id;
    const item = element("li");
    const link = element("a", topic);
    link.href = "#" + route;
    item.append(link);
    topics.append(item);

    const section = element("section", "", "lecture-chapter-section");
    section.id = route;
    const heading = element("h3", topic);
    heading.tabIndex = -1;
    section.append(heading);
    if (diagram) section.append(lectureFigure(diagram, topic + "の模式図"));
    for (const visual of lectureFigures[id] ?? []) section.append(lectureVisual(visual, topic));
    for (const text of explanation.split("\n")) {
      section.append(lectureText("p", text, "lecture-explanation"));
    }
    if (flow) section.append(lectureFlow(flow));
    const index = path.steps.findIndex((step, number) => stepKey(step, number) === id);
    if (index >= 0 && hasAdvanced(path, index)) {
      const mechanism = element("a", "機構図（発展）");
      mechanism.href = "#" + route + "/advanced";
      section.append(mechanism);
    }

    const checkbox = element("input");
    checkbox.type = "checkbox";
    checkbox.dataset.lectureProgress = route;
    checkbox.checked = isStudyComplete(route);
    checkbox.addEventListener("change", () => {
      saveStudyCompletion(route, checkbox.checked);
      updateLectureProgress(checklist, progress);
    });
    checklist.push(checkbox);
    const status = element("label", "", "lecture-check");
    status.append(checkbox, "復習済みにする");
    section.append(status);
    removeLectureSelfLinks(section, route);
    scroll.append(section);
  }
  updateLectureProgress(checklist, progress);
  const related = window.studySearch.relatedStudySection(studyLinksForPath(path.id), importanceData);
  if (related) scroll.append(related);
  if (path.refs.length) scroll.append(annotationDisclosure(
    element("h3", "参照スライド"), references(path)));
  if (reading?.length) {
    const list = element("ul");
    for (const [label, url] of reading) {
      const row = element("li");
      const link = element("a", label);
      link.href = url;
      row.append(link);
      list.append(row);
    }
    scroll.append(annotationDisclosure(element("h3", "参照文献"), list));
  }
  markStudyDetail(header.querySelector("h2"), path.id);
  markStudyDetail(scroll, path.id);
  panel.replaceChildren(header, scroll);
  if (diagram) panelZoom = diagram.attach();
}

function jumpToLectureSection(fragment) {
  const scroll = get("detail").querySelector(".lecture-chapter-scroll");
  const section = get(fragment);
  if (!section || !scroll.contains(section)) {
    scroll.scrollTop = 0;
    return;
  }
  scroll.scrollTop += section.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 12;
  section.querySelector(":scope > :is(h3, h4)")?.focus({ preventScroll: true });
}

function pathwayFigure(path, { includeSteps = true, includeLecture = false } = {}) {
  const { id } = path;
  const branchMaps = {"sterol-maturation":sterolMaturationMap, "sterol-homeostasis":sterolHomeostasisMap,
    "lipoprotein-transport":lipoproteinTransportMap, "bile-acids":bileAcidMap,
    "steroid-hormones":steroidHormoneMap, "hedgehog-lipids":hedgehogLipidMap,
    ferroptosis:ferroptosisMap, "lipid-autoxidation":lipidAutoxidationMap, neo:gluconeogenesisMap,
    "ceramide-branches":ceramideBranchMap, "phospholipid-ethanolamine":ethanolaminePhospholipidMap,
    "cdp-dag-phospholipids":cdpDagPhospholipidMap, "trna-aminoacylation":trnaAminoacylationMap};
  const figure = branchMaps[id]?.(path) || (includeSteps
    ? flowFigure(path, path.steps.keys(), { includeLecture })
    : element("div", "", "flow-figure"));
  if (id === "control") figure.prepend(glucoseSensingMap(path));
  if (id === "phosphoinositide-isomer-cycles") figure.prepend(phosphoinositideCycleMap(path));
  if (id === "shuttles") figure.prepend(shuttleMap(path));
  if (id === "carnitine-shuttle") figure.prepend(carnitineCycleMap(path));
  if (id === "vitamin-a") figure.prepend(visualCycleMap(path));
  if (id === "vitamin-k") figure.prepend(vitaminKCycleMap(path));
  if (id === "ox") figure.prepend(respirationMap(path));
  if (id === "exercise-glucose") figure.prepend(exerciseGlucoseMap(path));
  if (id === "fructose" || id === "galactose") figure.prepend(hexoseEntryMap(path));
  if (id === "cofactors") figure.prepend(cofactorMap(path));
  if (id === "membrane") {
    figure.prepend(element("h3", "グリセロールから貯蔵脂質と膜脂質を作る"), glycerolipidSynthesisMap(path),
      element("h3", "セリンからスフィンゴ脂質を作る"), sphingolipidSynthesisMap(path));
  }
  if (id === "beta") figure.prepend(betaOxidationMap(path));
  if (id === "fa") figure.prepend(fattyAcidSynthesisMap(path));
  if (id === "ppp") {
    const oxidation = pentoseOxidationMap(path);
    const rearrangement = pentoseRearrangementMap(path);
    oxidation.dataset.courseDiagram = "";
    rearrangement.dataset.courseDiagram = "";
    figure.prepend(element("h3", "酸化段階"), oxidation,
      element("h3", "非酸化段階"), rearrangement);
  }
  if (id === "endocannabinoid") figure.prepend(endocannabinoidMap(path));
  if (id === "mediator") figure.prepend(arachidonicBranchMap(path));
  if (id === "prostanoid-inactivation") figure.prepend(prostanoidInactivationMap(path));
  if (id === "prostanoid-receptors") figure.prepend(prostanoidReceptorMap(path));
  if (id === "prostanoids") figure.prepend(woundMediatorMap(path));
  if (id === "leukotrienes") {
    const receptor = leukotrieneReceptorMap(path);
    const phenotype = blt1PhenotypeMap(path);
    receptor.dataset.courseDiagram = "";
    phenotype.dataset.courseDiagram = "";
    figure.prepend(receptor, phenotype);
  }
  if (id === "prostanoids") figure.prepend(eicosanoidMap(path), thromboxaneProductsMap(path));
  if (id === "leukotrienes") figure.prepend(eicosanoidMap(path));
  if (["lysophosphatidic-acid", "platelet-activating-factor", "sphingosine-phosphate"].includes(id)) {
    figure.prepend(lysolipidMap(path));
  }
  if (id === "omega3-mediators" || id === "omega3-prostanoids") figure.prepend(omega3Map(path));
  if (["epa-leukotrienes", "lipoxins", "epete-metabolites"].includes(id)) {
    figure.prepend(downstreamLipidMap(path));
  }
  if (id === "pc-choline-recycling" || id === "choline-methyl-cycle") {
    figure.prepend(cholineMap(path));
  }
  if (id === "gut-unsaturated-lipids" || id === "free-fatty-acid-receptors") {
    figure.prepend(gutLipidMap(path));
  }
  if (id === "cytosolic-pla2") {
    const reactions = cytosolicPlaMap(path);
    reactions.dataset.courseDiagram = "";
    figure.prepend(reactions);
  }
  if (id === "tca" || id === "glyoxylate-cycle") figure.prepend(citrateCycleMap(path));
  if (id === "pdh") figure.prepend(pyruvateOxidationMap(path));
  if (id === "lactate") figure.prepend(coriCycleMap(path));

  if (id === "pc-choline-recycling") figure.prepend(cholineRecyclingCycleMap(path));
  if (id === "carnitine-shuttle" || id === "beta-unsaturated") figure.prepend(fattyOxidationBranchMap(path));
  if (id === "er-fatty-elongation") figure.prepend(erFattyElongationMap(path));
  if (id === "saturated-mono-chain") figure.prepend(saturatedMonoChainMap(path));
  if (id === "ketone") {
    const production = ketoneProductionMap(path);
    const utilization = ketoneUtilizationMap(path);
    production.dataset.courseDiagram = "";
    utilization.dataset.courseDiagram = "";
    figure.prepend(element("h3", "肝でのケトン体の合成"), production,
      element("h3", "肝外組織での利用"), utilization);
  }
  if (id === "chol") figure.prepend(cholesterolPrenylMap(path));
  if (id === "adipocyte-lipolysis") figure.prepend(adipocyteLipolysisMap(path));
  if (id === "lipid-fates") figure.prepend(lipidFatesMap(path));
  if (id === "metabolic-overview") {
    const metabolism = nutrientOverviewMap(path);
    const lipidBranches = nutrientLipidBranches(path);
    metabolism.dataset.courseDiagram = "";
    lipidBranches.dataset.courseDiagram = "";
    figure.prepend(metabolism, lipidBranches);
  }
  if (id === "pufa-n3" || id === "pufa-n6") figure.prepend(polyunsaturatedFattyAcidMap(path));
  if (id === "phospholipid-acyl-selection") figure.prepend(phospholipidAcylSelectionMap(path));
  if (id === "secreted-pla2-ev") figure.prepend(secretedPlaMap(path), epidermalPlasmalogenMap(path));
  if (id === "collagen-maturation" || id === "matrix-glycans") {
    figure.prepend(matrixSynthesisMap(path));
  }
  if (id === "folate-sulfur") {
    figure.prepend(folateSulfurMap(path),
      element("h3", "ヒスチジン分解と葉酸への一炭素供給"), folateHistidineMap(path),
      element("h3", "2-オキソ酪酸からサクシニルCoA"), propionylCarbonMap(path));
  }
  if (id === "phenylalanine-tyrosine") {
    const aromatic = aromaticDegradationMap(path);
    aromatic.dataset.courseDiagram = "";
    figure.prepend(aromatic);
  }
  if (id === "glutathione-cycle") figure.prepend(glutathioneCycleMap(path));
  if (id === "asparagine-metabolism") figure.prepend(asparagineMap(path));
  if (id === "nitrogen-transport") {
    figure.prepend(nitrogenCirculationMap(path), nitrogenDisposalMap(path), nitrogenTransportMap(path));
  }
  if (id === "urea") figure.prepend(ureaCycleMap(path), ureaAlternateRoutesMap(path));
  if (id === "glucose-alanine") figure.prepend(glucoseAlanineMap(path));
  if (id === "tryptophan-degradation") figure.prepend(tryptophanDegradationMap(path));
  if (id === "leucine-degradation") figure.prepend(leucineDegradationMap(path));
  if (id === "isoleucine-valine-degradation") figure.prepend(isoleucineValineMap(path));
  if (id === "pyruvate-amino-acids") figure.prepend(pyruvateAminoAcidsMap(path));
  if (id === "plant-microbial-amino-acid-synthesis") figure.prepend(plantAminoAcidFamilyMap(path), nitrogenFixationMap(path));
  if (id === "glutamate-amino-acids") figure.prepend(glutamateAminoAcidsMap(path));
  if (id === "lysine-degradation") figure.prepend(lysineDegradationMap(path));
  if (id === "ubiquitin-proteasome") figure.prepend(ubiquitinProteasomeMap(path));
  if (id === "ubiquitin-pe") figure.prepend(ubiquitinPhospholipidMap(path));
  if (id === "parkin-ubiquitination") figure.prepend(parkinUbiquitinationMap(path));
  if (id === "hif-oxygen-sensing") figure.prepend(hifOxygenSensingMap(path));
  if (id === "yeast-fermentation") figure.prepend(yeastFermentationMap(path));
  if (id === "cancer") {
    const overview = cancerMetabolismMap(path);
    overview.dataset.courseDiagram = "";
    figure.prepend(overview,
      element("h3", "細胞質のアセチルCoAとNADPH"), cancerCytosolicCarbonMap(path),
      element("h3", "解糖中間体からセリン・グリシンへ"), cancerSerineMap(path),
      element("h3", "脂肪酸の供給と脂質メディエーター"), cancerFattyAcidMap(path),
      element("h3", "2-ヒドロキシグルタル酸が作用する酵素"), cancerOncometaboliteMap(path));
  }
  if (id === "heme-biosynthesis") figure.prepend(hemeBiosynthesisMap(path));
  if (id === "cellular-iron") figure.prepend(cellularIronMap(path));
  if (id === "insulin-processing") figure.prepend(insulinProcessingMap(path));
  if (id === "endocytic-cargo-sorting") figure.prepend(endocyticCargoMap(path));
  if (id === "vesicle-transport") figure.prepend(vesicleTransportMap(path));
  if (id === "er-protein-entry") figure.prepend(erProteinEntryMap(path));
  if (id === "protein-sorting") figure.prepend(proteinSortingMap(path));
  if (id === "antitrypsin-er-phagy") figure.prepend(antitrypsinErPhagyMap(path));
  if (id === "protein-posttranslational-modifications") figure.prepend(proteinModificationsMap(path));
  if (id === "protein-folding-and-observation") figure.prepend(proteinFoldingMap(path));
  if (id === "gpr30-bicarbonate-signaling") figure.prepend(gpr30SignalingMap(path));
  if (id === "heme-degradation") figure.prepend(hemeDegradationMap(path));
  if (id === "biogenic-amines") {
    const catecholamines = catecholamineMap(path);
    const otherAmines = otherBiogenicAmineMap(path);
    catecholamines.dataset.courseDiagram = "";
    otherAmines.dataset.courseDiagram = "";
    figure.prepend(
      element("h3", "チロシンからカテコールアミンへ"), catecholamines,
      element("h3", "トリプトファン、ヒスチジン、グルタミン酸から"), otherAmines);
  }
  if (id === "base-degradation") figure.prepend(nucleotideDegradationMap(path));
  if (id === "nucleotide-cycle") figure.prepend(purineNucleotideCycleMap(path));
  if (id === "purine") figure.prepend(purineNucleotideMaps(path));
  if (id === "nuc") figure.prepend(
    element("h3", "UMPからDNAの材料dTTPへ"), thymidylateSynthesisMap(path),
    element("h3", "シチジンの再利用とdCTP・dUMPへの分岐"), cytidineNucleotideMap(path));
  if (id === "proteoglycan-branches") {
    figure.prepend(proteoglycanBranchMap(path));
  }
  if (id === "n-linked-glycosylation") figure.prepend(nLinkedGlycanMap(path));
  if (id === "choline-methyl-cycle") figure.prepend(methionineCycleMap(path));
  if (id === "folate-sulfur") figure.prepend(folateCycleMaps(path));
  return figure;
}

function yeastFermentationMap(path) {
  return structureBranchFigure(path, [
    ["C00022",420,64,"ピルビン酸"],
    ["C00084",420,218,"アセトアルデヒド"],
    ["C00469",155,386,"エタノール"],
    ["C00033",685,386,"酢酸"],
    ["C00024",685,547,"アセチルCoA"],
    [null,158,448,"NAD⁺を解糖系に再供給"],
  ], [
    ["yeast-pdc",{
      main:"M420 118 V169",
      partners:{compounds:["C00011"], point:[420,136], tangent:[0,1], normal:[-1,0]},
    },602,143,"ピルビン酸脱炭酸酵素"],
    ["yeast-adh","M420 270 V285 Q420 304 398 304 H155 V338",166,284,"アルコール脱水素酵素",true],
    ["yeast-ald","M420 270 V285 Q420 304 442 304 H685 V338",667,284,"アルデヒド脱水素酵素"],
    ["yeast-acs",{
      main:"M685 438 V498",
      partners:{compounds:["C00002","C00010","C00020","C00013"], point:[685,466], tangent:[0,1], normal:[-1,0]},
    },738,465,"ACS"],
  ],610,190,"酵母の発酵と酢酸への分岐","-fermentation");
}

function ketoneProductionMap(path) {
  return structureBranchFigure(path, [
    ["C00024",328,65,"アセチルCoA × 2"],
    ["C00332",328,214,"アセトアセチルCoA"],
    ["C00356",328,363,"HMG-CoA"],
    ["C00164",328,512,"アセト酢酸"],
    ["C01089",687,512,"D-β-ヒドロキシ酪酸"],
    ["C00207",140,674,"アセトン"],
  ], [
    ["R00238-1",{
      main:"M328 118 V165",
      partners:{compounds:["C00010"], point:[328,133], tangent:[0,1], normal:[-1,0]},
    },459,141,"チオラーゼ"],
    ["R01978-2",{
      main:"M328 267 V314",
      partners:{compounds:["C00024","C00001","C00010"], point:[328,288], tangent:[0,1], normal:[-1,0]},
    },482,290,"HMG-CoAシンターゼ2"],
    ["R01360-3",{
      main:"M328 416 V463",
      partners:{compounds:["C00024"], point:[328,433], tangent:[0,1], normal:[-1,0]},
    },465,440,"HMG-CoAリアーゼ"],
    ["R01361-4",{
      main:"M420 512 H592",
      partners:{compounds:["C00004","C00080","C00003"], point:[506,512], tangent:[1,0], normal:[0,1], partnerSpread:49},
    },506,495,"BDH1（還元）",true],
    ["R01366-5",{
      main:"M328 561 V598 H140 V621",
      partners:{compounds:["C00011"],point:[242,598],tangent:[-1,0],normal:[0,1],
        labels:{C00011:"CO₂"}},
    },226,578,"脱炭酸"],
  ],739,224,"肝ミトコンドリアでのケトン体合成","-production",
  {depictions:window.studyLipidComparisonVectors?.ketone});
}

function ketoneUtilizationMap(path) {
  return structureBranchFigure(path, [
    ["C01089",420,65,"D-β-ヒドロキシ酪酸"],
    ["C00164",420,214,"アセト酢酸"],
    ["C00332",420,363,"アセトアセチルCoA"],
    ["C00024",420,512,"アセチルCoA × 2"],
    [null,420,589,"クエン酸回路へ"],
  ], [
    ["ketolysis-bdh1",{
      main:"M420 118 V165",
      partners:{compounds:["C00003","C00004","C00080"], point:[420,139], tangent:[0,1], normal:[-1,0]},
    },532,140,"BDH1（酸化）",true],
    ["R00410-6",{
      main:"M420 267 V314",
      partners:{compounds:["C00091","C00042"], point:[420,291], tangent:[0,1], normal:[-1,0]},
    },503,288,"SCOT"],
    ["ketolysis-thiolase",{
      main:"M420 416 V463",
      partners:{compounds:["C00010"], point:[420,438], tangent:[0,1], normal:[-1,0]},
    },539,439,"チオラーゼ"],
    [null,"M420 558 V575",331,572,"クエン酸回路",false,false,"tca"],
  ],612,224,"肝外組織でのケトン体の利用","-utilization",
  {depictions:window.studyLipidComparisonVectors?.ketone});
}

function scopedPathwayDiagram(path) {
  if (!atlasExamSteps.has(path.id) && !additionalStudySteps.get(path.id)) return null;
  const figure = pathwayFigure(path, {includeSteps:false});
  if (!figure.querySelector("svg")) return null;
  const course = element("div");
  const supplemental = element("div");
  const isSupplementalRoute = route => {
    const [id, stage] = route.split("/");
    if (id !== path.id || !stage) return false;
    const index = path.steps.findIndex((step, number) => stepKey(step, number) === stage);
    return index >= 0 && isAtlasSupplement(path, index);
  };
  let heading;
  for (const part of figure.matches("figure") ? [figure] : [...figure.children]) {
    if (part.matches("h3")) {
      heading = part;
      continue;
    }
    const routes = [...part.querySelectorAll('a[href^="#"], [data-atlas-route]')]
      .map(link => link.dataset.atlasRoute ?? link.getAttribute("href").slice(1));
    if (part.matches('a[href^="#"]')) routes.push(part.getAttribute("href").slice(1));
    const destination = !part.hasAttribute("data-course-diagram") && routes.some(isSupplementalRoute)
      ? supplemental : course;
    if (heading) destination.append(heading);
    destination.append(part);
    heading = null;
  }
  return {course, supplemental};
}

function compoundFigure(compound) {
  const rows = [];
  const atlasKeys = new Map(atlasNodes.map(([key, id]) => [key, id]));
  for (const path of atlasPathways) {
    path.steps.forEach((step, index) => {
      const substrates = (step.substrates || []).map(term => atlasCompoundId(term.compound));
      const products = (step.products || []).map(term => atlasCompoundId(term.compound));
      if (!substrates.includes(atlasCompoundId(compound)) && !products.includes(atlasCompoundId(compound))) return;
      rows.push({ from: substrates, to: products, title: step.title, reversible: step.reversible, pathID: path.id, step: index });
    });
  }
  for (const [source,target,pathID,step,,,,title,reversible,style] of atlasMapEdges) {
    if (!title || style?.end === false ||
        rows.some(row => atlasRoute(row.pathID,row.step) === atlasRoute(pathID,step))) continue;
    const from = atlasCompoundId(atlasKeys.get(source));
    const to = atlasCompoundId(atlasKeys.get(target));
    if ([from,to].includes(atlasCompoundId(compound))) {
      rows.push({from:[from],to:[to],title,reversible,pathID,step});
    }
  }
  const links = element("ul", "", "refs");
  const rowHeight = 170;
  const diagramHeight = Math.max(160,rows.length*rowHeight);
  const svg = svgElement("svg",{viewBox:`0 0 780 ${diagramHeight}`,role:"group",
    "aria-label":"流入・流出の接続図",class:"compound-map"});
  const tag = (label,x,y,size=16) => {
    const text = svgElement("text",{x,y,"text-anchor":"middle","font-size":size});
    text.textContent = label;
    svg.append(text);
  };
  const defs = svgElement("defs",{});
  const head = svgElement("marker",{id:"compound-reaction-head",viewBox:"0 0 9 8",
    refX:8,refY:4,markerWidth:6,markerHeight:5,orient:"auto-start-reverse"});
  head.append(svgElement("path",{d:"M0 0 9 4 0 8Z",fill:"#222"}));
  defs.append(head);
  svg.append(defs);
  const selected = atlasCompoundId(compound);
  rows.forEach(({from,to,title,reversible,pathID,step},index) => {
    const top = index*rowHeight;
    const y = top+84;
    tag(title,390,top+24);
    for (const [side,x] of [[from,174],[to,606]]) {
      const ids = [...new Set(side)].filter(id => id===selected || !atlasAmbient.has(id));
      ids.sort((a,b) => Number(b===selected)-Number(a===selected));
      const shown = ids.slice(0,3);
      shown.forEach((id,i) => {
        const at = x+(i-(shown.length-1)/2)*109;
        const drawing = structureSvg(id);
        for (const [key,value] of Object.entries({x:at-43,y:y-42,width:86,height:73}))
          drawing.setAttribute(key,value);
        const name = svgElement("foreignObject",{x:at-52,y:y+36,width:104,height:36});
        const label = termName({compound:id});
        name.append(element("div",label,"compound-figure-name"));
        if (id === selected) svg.append(drawing, name);
        else svg.append(linkedCompoundDrawing(id, label, drawing, name));
      });
      if (ids.length>3) tag(`ほか${ids.length-3}種`,x,top+156,13);
    }
    const href = "#" + studyRoute(atlasRoute(pathID,step));
    const link = svgElement("a",{href,"aria-label":title,class:"compound-arrow"});
    const d = `M347 ${y} H433`;
    const arrow = {d,fill:"none",stroke:"#222","stroke-width":1.4,"marker-end":"url(#compound-reaction-head)"};
    if (reversible) arrow["marker-start"] = "url(#compound-reaction-head)";
    link.append(svgElement("path",arrow),svgElement("path",{d,fill:"none",stroke:"transparent","stroke-width":24}));
    svg.append(link);
    const item = element("li");
    const route = element("a",title);
    route.href = href;
    item.append(route);
    links.append(item);
    if (index+1<rows.length)
      svg.append(svgElement("path",{d:`M14 ${top+rowHeight} H766`,stroke:"#d4d8dc"}));
  });
  if (!rows.length) tag("この化合物が関わる掲載反応はない。", 390, 70);
  return { ...zoomable(svg), links };
}

// Omit common reaction partners from the backbone when there are other
// substrates. Clicking the arrow opens the complete source equation.
const commonPartners = new Set(["C00001","C00002","C00003","C00004","C00005","C00006","C00007","C00008",
  "C00009","C00010","C00011","C00013","C00016","C00020","C00035","C00044","C00080","C01352"]);

function shuttleMap(path) {
  const diagrams = element("div", "", "shuttle-map");
  diagrams.append(reactionCycleFigure(path, [
    ["C00036", "細胞質のOAA"], ["C00149", "細胞質のリンゴ酸"], ["C00149", "基質のリンゴ酸"],
    ["C00036", "基質のOAA"], ["C00049", "基質のアスパラギン酸"], ["C00049", "細胞質のアスパラギン酸"],
  ], [
    ["R00342-mdh1", "MDH1"],
    ["transport-ogc", "OGC（内膜）", null, {outputs:["α-KG（基質→細胞質）"]}],
    ["R00342-mdh2", "MDH2"], ["R00355-got2", "GOT2"],
    ["transport-agc", "AGC（内膜）", null, {inputs:["Glu・H⁺", "細胞質→基質"]}],
    ["R00355-got1", "GOT1"],
  ], "リンゴ酸–アスパラギン酸シャトル"));
  diagrams.append(reactionCycleFigure(path, [
    ["C00111", "DHAP"], ["C00093", "G3P（細胞質）"], ["C00093", "G3P（内膜外側）"],
  ], [
    ["R00842-gpd1", "細胞質のGPD1"], ["g3p-outer-transport", "内膜の外側へ"],
    ["R08657-gpd2", "内膜のGPD2"],
  ], "グリセロール3-リン酸シャトル"));
  return diagrams;
}

function cofactorMap(path) {
  const figure = element("figure", "", "cofactor-map");
  const svg = svgElement("svg", {viewBox:"0 0 980 884", role:"group",
    "aria-label":"NADとFADの生合成。前駆体の入口と合流点"});
  const defs = svgElement("defs", {});
  const arrow = svgElement("marker", {id:"cofactor-arrow", viewBox:"0 0 9 8",
    refX:8, refY:4, markerWidth:7, markerHeight:6, orient:"auto"});
  arrow.append(svgElement("path",{d:"M0 0 L9 4 L0 8 Z",fill:"#23394a"}));
  defs.append(arrow);
  svg.append(defs);

  const headings = [
    [110,"トリプトファン経路"], [355,"ニコチン酸経路"],
    [600,"ニコチンアミド経路"], [860,"ビタミンB₂経路"],
  ];
  for (const [x,label] of headings) {
    const title = svgElement("text",{x,y:29,"text-anchor":"middle",class:"cofactor-heading"});
    title.textContent = label;
    svg.append(title);
  }
  const edges = [
    ["R00678-tdo","M110 157 V245",110,195,"6段階を経て"],
    ["R03348-qprt","M110 348 V380 L211 417",163,374,"QPRT"],
    ["R01724-naprt","M355 157 V350 L259 417",318,375,"NAPRT"],
    ["R03005-namnad","M235 509 V570",235,538,"NMNAT"],
    ["R00257-nadsyn","M330 615 H489",409,602,"NADSYN1"],
    ["R01271-nampt","M600 157 V245",600,195,"NAMPT"],
    ["R00137-nmnat","M600 348 V517 L575 580",642,488,"NMNAT"],
    ["R00104-nadk","M570 678 V747",570,708,"NADキナーゼ"],
    ["R00549-rfk","M860 157 V245",860,195,"RFK"],
    ["R00161-fads","M860 348 V414",860,376,"FADシンテターゼ"],
  ];
  for (const [id,d,x,y,label] of edges) {
    const step = path.steps.findIndex((reaction) => reaction.id === id);
    const open = (event) => showStep(path,step,event.currentTarget);
    svg.append(svgElement("path",{d,fill:"none",stroke:"#23394a","stroke-width":1.6,
      "marker-end":"url(#cofactor-arrow)"}));
    const hit = svgElement("path",{d,fill:"none",stroke:"transparent","stroke-width":24,
      class:"cofactor-edge"});
    hit.addEventListener("click",open);
    svg.append(hit);
    const button = svgElement("g",{class:"cofactor-edge",role:"button",tabindex:"0",
      "aria-label":path.steps[step].title,"data-atlas-route":stageRoute(path,step)});
    hit.dataset.atlasRoute = stageRoute(path,step);
    const touchWidth = Math.max(58, label.length * 17 + 12);
    button.append(svgElement("rect",{x:x-touchWidth/2,y:y-26,width:touchWidth,height:44,fill:"transparent"}));
    const caption = svgElement("text",{x,y,"text-anchor":"middle",class:"cofactor-label"});
    caption.textContent = label;
    button.append(caption);
    button.addEventListener("click",open);
    button.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      showStep(path,step,event.currentTarget);
    });
    svg.append(button);
  }
  const nodes = [
    ["C00078",110,105,"トリプトファン"],["C03722",110,298,"キノリン酸"],
    ["C00253",355,105,"ニコチン酸"],["C01185",235,465,"NaMN"],
    ["C00857",235,628,"NaAD"],["C00153",600,105,"ニコチンアミド"],
    ["C00455",600,298,"NMN"],["C00003",570,628,"NAD⁺"],
    ["C00006",570,802,"NADP⁺"],["C00255",860,105,"リボフラビン"],
    ["C00061",860,298,"FMN"],["C00016",860,465,"FAD"],
  ];
  for (const [id,x,y,label] of nodes) {
    const drawing = structureSvg(id);
    for (const [key,value] of Object.entries({x:x-83,y:y-49,width:166,height:78})) {
      drawing.setAttribute(key,value);
    }
    const caption = svgElement("text",{x,y:y+45,"text-anchor":"middle",class:"cofactor-label"});
    caption.textContent = label;
    svg.append(linkedCompoundDrawing(id, label, drawing, caption));
  }
  figure.append(svg);
  return figure;
}

function hexoseEntryMap(path) {
  const fructose = path.id === "fructose";
  const nodes = fructose ? [
    ["C00095",420,63],["C01094",420,230],["C00111",195,416],
    ["C00577",645,416],["C00118",645,585],
  ] : [
    ["C00962",190,63],["C00984",190,216],["C00446",190,369],
    ["C00103",190,558],["C00092",190,705],["C00029",646,366],["C00052",646,556],
  ];
  const edges = fructose ? [
    ["fructose-khk","M420 111 V180",528,155,"ケトヘキソキナーゼ"],
    ["fructose-aldob","M420 278 V330 H195 V359 M420 330 H645 V359",420,314,"アルドラーゼB"],
    ["fructose-tkfc","M645 466 V536",755,502,"トリオキナーゼ"],
  ] : [
    ["galactose-galm","M190 111 V164",324,147,"ムタロターゼ"],
    ["galactose-galk","M190 264 V317",324,300,"ガラクトキナーゼ"],
    ["galactose-galt","M190 416 V506 M646 412 V434 H190 M190 471 H646 V503",415,455,"GALT"],
    ["galactose-gale","M743 554 H783 V364 H744",780,468,"GALE"],
    ["galactose-pgm","M190 607 V655",355,640,"ホスホグルコムターゼ"],
  ];
  const figure = element("figure", "", "cofactor-map");
  const svg = svgElement("svg",{viewBox:fructose?"0 0 840 645":"0 0 840 765",role:"group",
    "aria-label":fructose?"フルクトースから二つの解糖中間体へ":"ガラクトースのLeloir経路とUDP糖の再生"});
  const defs = svgElement("defs",{});
  const arrow = svgElement("marker",{id:"hexose-entry-arrow",viewBox:"0 0 9 8",refX:8,refY:4,
    markerWidth:7,markerHeight:6,orient:"auto"});
  arrow.append(svgElement("path",{d:"M0 0 L9 4 L0 8 Z",fill:"#23394a"}));
  defs.append(arrow);
  svg.append(defs);
  for (const [compound,x,y] of nodes) {
    const structure = structureSvg(compound);
    for (const [key,value] of Object.entries({x:x-92,y:y-54,width:184,height:86})) structure.setAttribute(key,value);
    const label = svgElement("text",{x,y:y+45,class:"cofactor-label","text-anchor":"middle"});
    label.textContent = termName({compound});
    svg.append(linkedCompoundDrawing(compound, label.textContent, structure, label));
  }
  for (const [id,d,x,y,title] of edges) {
    const index = path.steps.findIndex(step => step.id === id);
    const link = svgElement("a",{href:"#"+stageRoute(path,index),class:"cofactor-edge","aria-label":path.steps[index].title});
    const width = Math.max(60,title.length * 16 + 14);
    const label = svgElement("text",{x,y,class:"cofactor-label","text-anchor":"middle"});
    label.textContent = title;
    link.append(svgElement("path",{d,fill:"none",stroke:"#23394a","stroke-width":1.6,"marker-end":"url(#hexose-entry-arrow)"}),
      svgElement("path",{d,fill:"none",stroke:"transparent","stroke-width":20}),
      svgElement("rect",{x:x-width/2,y:y-27,width,height:37,fill:"transparent"}),label);
    svg.append(link);
  }
  figure.append(svg);
  return figure;
}

function exerciseGlucoseMap(path) {
  const figure = element("figure", "", "cofactor-map");
  const svg = svgElement("svg", {viewBox:"0 0 850 510",role:"group",
    "aria-label":"運動強度ごとの乳酸とグリセロールの糖新生経路"});
  const defs = svgElement("defs", {});
  const arrow = svgElement("marker",{id:"exercise-glucose-arrow",viewBox:"0 0 9 8",
    refX:8,refY:4,markerWidth:7,markerHeight:6,orient:"auto"});
  arrow.append(svgElement("path",{d:"M0 0 L9 4 L0 8 Z",fill:"#23394a"}));
  defs.append(arrow);
  svg.append(defs,svgElement("rect",{x:27,y:153,width:796,height:330,rx:8,fill:"#edf5f8"}));
  function label(x,y,value,style = "cofactor-label") {
    const caption = svgElement("text",{x,y,"text-anchor":"middle",class:style});
    caption.textContent = value;
    svg.append(caption);
  }
  for (const [x,y,value,style] of [
    [218,33,"高強度運動での骨格筋","cofactor-heading"],
    [632,33,"低強度運動での脂肪組織","cofactor-heading"],
    [218,89,"乳酸"],[632,89,"グリセロール"],[56,182,"肝","cofactor-heading"],
    [218,250,"ピルビン酸 → オキサロ酢酸 → PEP"],
    [632,250,"グリセロール3-リン酸 → DHAP"],
    [425,319,"基質の酸化にNAD⁺を利用"],[425,428,"グルコース → 血中へ","cofactor-heading"],
  ]) label(x,y,value,style);
  for (const d of ["M218 101 V221","M632 101 V221","M218 264 V366 H400 V406","M632 264 V366 H450 V406"]) {
    svg.append(svgElement("path",{d,fill:"none",stroke:"#23394a","stroke-width":1.6,
      "marker-end":"url(#exercise-glucose-arrow)"}));
  }
  for (const [id,x,y,value] of [
    ["exercise-lactate",218,193,"乳酸からの糖新生"],
    ["exercise-glycerol",632,193,"グリセロールからの糖新生"],
    ["exercise-redox",425,465,"NADH／NAD⁺比の調節を開く"],
  ]) {
    const index = path.steps.findIndex(step => step.id === id);
    const button = svgElement("g",{class:"cofactor-edge",role:"button",tabindex:"0",
      "aria-label":path.steps[index].title,"data-atlas-route":stageRoute(path,index)});
    button.append(svgElement("rect",{x:x-141,y:y-24,width:282,height:32,rx:6,fill:"#fff",stroke:"#8da9bc"}));
    const caption = svgElement("text",{x,y:y-2,"text-anchor":"middle",class:"cofactor-label"});
    caption.textContent = value;
    button.append(caption);
    const activate = event => showStep(path,index,event.currentTarget);
    button.addEventListener("click",activate);
    button.addEventListener("keydown",event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      activate(event);
    });
    svg.append(button);
  }
  figure.append(svg);
  return figure;
}

function glucoseAtpTable() {
  const table = element("table", "", "organ-fuel-table atp-yield-table");
  table.append(element("caption", "グルコース1分子を完全酸化したときのATP収支"));
  const head = table.createTHead().insertRow();
  for (const label of ["反応・電子の供給源", "グリセロール3-リン酸シャトル", "リンゴ酸–アスパラギン酸シャトル"]) {
    const cell = element("th", label);
    cell.scope = "col";
    head.append(cell);
  }
  const groups = [
    ["基質レベルのリン酸化とATP消費", [
      ["グルコースのリン酸化", "gly/R01786-1", -1, -1],
      ["フルクトース6-リン酸のリン酸化", "gly/R00756-3", -1, -1],
      ["1,3-BPGからのリン酸基転移 × 2", "gly/R01512-7", 2, 2],
      ["PEPからのリン酸基転移 × 2", "gly/R00200-10", 2, 2],
      ["サクシニルCoA → コハク酸 × 2", "tca/R00432-6", 2, 2],
    ]],
    ["酸化的リン酸化", [
      ["解糖系由来の細胞質NADH × 2", "gly/R01061-6", 3, 5],
      ["ピルビン酸の酸化で生じるNADH × 2", "pdh/R00209-1", 5, 5],
      ["クエン酸回路で生じるNADH × 6", "tca", 15, 15],
      ["コハク酸の酸化でFADを経て渡る電子2個 × 2", "ox/concept-2", 3, 3],
    ]],
  ];
  const totals = [0, 0];
  for (const [group, entries] of groups) {
    const body = table.createTBody();
    const label = element("th", group);
    label.colSpan = 3;
    label.scope = "rowgroup";
    body.insertRow().append(label);
    for (const [title, route, ...amounts] of entries) {
      const row = body.insertRow();
      const cell = element("th");
      cell.scope = "row";
      const link = element("a", title);
      link.href = "#" + route;
      cell.append(link);
      row.append(cell);
      amounts.forEach((amount, index) => {
        totals[index] += amount;
        row.insertCell().textContent = amount < 0 ? `−${-amount}` : `＋${amount}`;
      });
    }
  }
  const footer = table.createTFoot().insertRow();
  const totalLabel = element("th", "合計（ATP相当）");
  totalLabel.scope = "row";
  footer.append(totalLabel);
  totals.forEach(total => { footer.insertCell().textContent = `約${total}`; });
  return table;
}

function complexIRelay() {
  const section = element("section", "", "complex-i-relay");
  const relay = element("ol");
  for (const [title, description] of [
    ["NADH → FMN", "NADHからFMNへヒドリドが移り、FMNが電子2個分を受け取る。"],
    ["FMN → 鉄硫黄中心 → N2", "電子が鉄硫黄中心の列を1個ずつ移動する。N2はQに最も近い鉄硫黄中心である。"],
    ["Q → QH₂", "Qは電子2個と基質側のH⁺2個を受け取る。これとは別にH⁺4個が膜間腔側へ移る。"],
  ]) {
    const stage = element("li");
    stage.append(element("strong", title), element("p", description));
    relay.append(stage);
  }
  section.append(element("h3", "複合体Iの内部を通る電子"), relay,
    element("p", "講義図では、タンパク質中でレドックス中心間の距離が約1〜1.7 Å伸びると、電子の移動速度が約10分の1になる。電子移動はトンネル効果で起こり、速度には距離に加えて自由エネルギー差と再編成エネルギーも関わる。"));
  const links = element("p");
  links.append(externalLink("複合体Iの構造", "https://www.nature.com/articles/nature19794"), " ・ ",
    externalLink("電子移動と距離の測定", "https://www.nature.com/articles/355796a0"));
  section.append(links);
  return section;
}

function energyComparison(caption, headings, rows) {
  const table = element("table", "", "organ-fuel-table energy-comparison");
  table.append(element("caption", caption));
  const head = table.createTHead().insertRow();
  for (const label of headings) {
    const cell = element("th", label);
    cell.scope = "col";
    head.append(cell);
  }
  const body = table.createTBody();
  for (const [name, ...values] of rows) {
    const row = body.insertRow();
    const cell = element("th", name);
    cell.scope = "row";
    row.append(cell);
    for (const value of values) row.insertCell().append(value);
  }
  return table;
}

function fattyAcidRedoxComparison() {
  function reaction(route, label) {
    const link = element("a", label);
    link.href = "#" + route;
    return link;
  }
  return energyComparison("脂肪酸の分解・合成で起こる反応", ["比較", "β酸化（異化）", "脂肪酸合成（同化）"], [
    ["区画と担体", "ミトコンドリア基質・CoA", "細胞質・ACP"],
    ["第1段階",
      reaction("beta/R01279-2", "FADが還元され、trans二重結合ができる"),
      reaction("fa/R04355-4", "マロニルACPが脱炭酸して縮合し、C–C結合ができる")],
    ["第2段階",
      reaction("beta/R04738-3", "二重結合を水和し、L体（3S）のOHができる"),
      reaction("fa/R04533-5", "NADPHでケト基を還元し、D体（3R）のOHができる")],
    ["第3段階",
      reaction("beta/R04737-4", "NAD⁺が還元され、OHがケト基に変わる"),
      reaction("fa/R04428-6", "脱水でtrans二重結合ができる")],
    ["第4段階",
      reaction("beta/R03991-5", "アセチルCoAを放出し、鎖が2炭素短くなる"),
      reaction("fa/R04430-7", "2分子目のNADPHで二重結合を還元する。反応前より鎖が2炭素長い")],
    ["周回後",
      "短くなったアシルCoAが次の周回に入り、アセチルCoAはクエン酸回路などで使われる。",
      reaction("fa/fasn-palmitate-release", "伸長を繰り返し、16炭素のパルミチン酸を遊離する")],
  ]);
}

function kineticsPlots() {
  const section = element("section", "", "kinetics-plots");
  const controller = element("label", "基質濃度 [S] / Km ");
  const slider = element("input");
  slider.type = "range";
  Object.assign(slider, {min: 0.25, max: 6, step: 0.25, value: 1});
  controller.append(slider);
  const value = element("output");
  const graphs = element("div", "", "kinetics-graphs");
  const data = [
    {title: "基質濃度と初速度", xTitle: "[S] / Km", yTitle: "v₀ / Vmax", domain: [0, 6], ceiling: 1, xTicks: [0,1,2,4,6], yTicks: [0.5,1], value: x => x/(1+x)},
    {title: "二重逆数プロット", xTitle: "Km / [S]", yTitle: "Vmax / v₀", domain: [-1, 4], ceiling: 5, xTicks: [-1,0,1,2,3,4], yTicks: [1,3,5], value: x => 1+x},
  ];
  const markers = data.map(({title,xTitle,yTitle,domain,ceiling,xTicks,yTicks,value: ordinate}, index) => {
    const figure = element("figure");
    const svg = svgElement("svg", {viewBox: "0 0 350 230", role: "img", "aria-label": title});
    const [start, end] = domain;
    const xAt = x => 56 + 263*(x-start)/(end-start);
    const yAt = y => 176 - 141*y/ceiling;
    function label(x,y,labelText,anchor="middle") {
      const text = svgElement("text", {x,y,"text-anchor":anchor});
      text.textContent = labelText;
      svg.append(text);
    }
    svg.append(svgElement("path", {d: `M56 176H319 M${xAt(0)} 176V35`, class: "kinetics-axis"}));
    for (const x of xTicks) label(xAt(x),197,x);
    for (const y of yTicks) {
      svg.append(svgElement("line", {x1:56, x2:319, y1:yAt(y), y2:yAt(y), class:"kinetics-grid"}));
      label(47,yAt(y)+4,y,"end");
    }
    label(56,21,yTitle,"start");
    label(319,220,xTitle,"end");
    const positiveStart = Math.max(0, start);
    const points = Array.from({length: 61}, (_, i) => {
      const x = positiveStart + i*(end-positiveStart)/60;
      return `${xAt(x).toFixed(2)},${yAt(ordinate(x)).toFixed(2)}`;
    });
    if (index === 1) svg.append(svgElement("path", {d:`M${xAt(-1)} 176 L${xAt(0)} ${yAt(1)}`,class:"kinetics-extrapolation"}));
    svg.append(svgElement("polyline", {points:points.join(" "), class:"kinetics-curve"}));
    const marker = svgElement("circle", {r:5, class:"kinetics-point"});
    svg.append(marker);
    figure.append(element("figcaption", title), svg);
    graphs.append(figure);
    return x => {
      const position = index === 0 ? x : 1/x;
      marker.setAttribute("cx", xAt(position));
      marker.setAttribute("cy", yAt(ordinate(position)));
    };
  });
  function update() {
    const x = Number(slider.value);
    const inverse = 1/x;
    value.value = `[S] / Km = ${x}、v₀ / Vmax = ${(x / (1+x)).toFixed(3)}。` +
      `逆数表示では Km / [S] = ${inverse.toFixed(3)}、Vmax / v₀ = ${(1 + inverse).toFixed(3)}。`;
    markers.forEach(move => move(x));
  }
  slider.addEventListener("input", update);
  update();
  section.append(controller, value, graphs,
    element("p", "橙色の点は同じ基質濃度での初速度を示す。両図の軸は比で、単位はない。二重逆数プロットでは両軸の比を逆数にしている。横軸の負の領域に引いた破線は、直線を延長したものである。"),
    element("p", "元の量を使うと二重逆数式は 1/v₀ = (Km/Vmax) × (1/[S]) + 1/Vmax となる。横軸を 1/[S]、縦軸を 1/v₀ とすると、横切片は −1/Km、縦切片は 1/Vmax である。"),
  );
  return section;
}

function chemiosmosisComparison() {
  const history = energyComparison("呼吸で放出されたエネルギーを何がATP合成へ伝えるか", ["仮説", "エネルギーの受け渡し"], [
    ["化学中間体説", "酸化反応で仮想的な高エネルギーのリン酸化中間体を作り、そのリン酸基をADPへ渡す。"],
    ["化学浸透説", "酸化反応で膜を挟むH⁺の電気化学勾配を作り、H⁺の流れでATP合成酵素を駆動する。"],
  ]);
  const systems = energyComparison("燃料電池・ミトコンドリア・葉緑体の比較", ["系", "電子が出る場所と受け渡し先", "得られるエネルギー"], [
    ["燃料電池", "水素（H₂）から出た電子が外部回路を流れ、酸素側へ届く。", "外部回路に電力を供給する。"],
    ["ミトコンドリア", "糖などの酸化でNADHなどに移った電子が、呼吸鎖を通って酸素を水に還元する。", "内膜のH⁺勾配でATPを作る。"],
    ["葉緑体", "光を使って水から電子を取り出して酸素を放出し、電子をNADP⁺へ渡す。", "チラコイド膜のH⁺勾配がATP合成を駆動する。ATPとNADPHを使ってCO₂を固定する。"],
  ]);
  const evidence = element("p", "講義のリポソーム実験では、呼吸鎖を含まない膜にATP合成酵素を組み込み、外から駆動力を与えるとATPが生成した。プロトン駆動力には濃度差と電位差の両方が寄与する。 ");
  evidence.append(externalLink("Mitchellの原著", "https://www.nature.com/articles/191144a0"));
  return [history, evidence, systems];
}

function atpSynthaseRings() {
  const section = element("section", "", "atpase-ring-section");
  section.append(element("h3", "1回転で運ぶH⁺数はcリングの大きさで変わる"));
  const rings = element("div", "", "atpase-rings");
  for (const [organism, count] of [["ヒト", 8], ["酵母", 10], ["葉緑体", 14]]) {
    const figure = element("figure");
    const svg = svgElement("svg", {viewBox: "0 0 108 104", role: "img", "aria-label": `${organism}のcリング、cサブユニット${count}個`});
    for (let i = 0; i < count; i++) {
      const angle = 2 * Math.PI * i / count;
      svg.append(svgElement("circle", {cx: 54 + 35 * Math.cos(angle), cy: 52 + 35 * Math.sin(angle), r: 6.1, fill: "#b5d4df", stroke: "#345163"}));
    }
    const center = svgElement("text", {x: 54, y: 57, "text-anchor": "middle", class: "atpase-ring-count"});
    center.textContent = count;
    svg.append(center);
    const caption = element("figcaption");
    caption.append(element("strong", organism), element("span", `${count}/3 H⁺/ATP`));
    figure.append(svg, caption);
    rings.append(figure);
  }
  section.append(rings, element("p", "cサブユニット1個が1回転あたりH⁺1個を運び、F₁は1回転でATP3分子を作る。図の比は合成酵素だけの値であり、ADP・ATP・リン酸の輸送費は別に数える。"));
  const sources = element("p");
  sources.append(externalLink("ヒトATP合成酵素の構造", "https://www.sciencedirect.com/science/article/pii/S1097276523003246"),
    " ・ ", externalLink("哺乳類・酵母・葉緑体のcリング比較", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2947889/"),
    " ・ ", externalLink("葉緑体ATP合成酵素の構造", "https://doi.org/10.1126/science.aat4318"));
  section.append(sources);
  return section;
}

function atpaseTypes() {
  const section = element("section", "", "atpase-types");
  const heading = element("h3", "膜を越えるイオンとATPの対応");
  section.append(heading);
  for (const [name, context, ion, reaction] of [
    ["F型", "ミトコンドリア内膜", "H⁺：膜間腔 → マトリックス", "ADP ＋ Pi → ATP"],
    ["A型", "アーキアの細胞膜", "イオン：細胞外 → 細胞質", "ADP ＋ Pi → ATP"],
    ["V型", "リソソーム・液胞の膜", "H⁺：細胞質 → 内腔", "ATP → ADP ＋ Pi"],
  ]) {
    const card = element("div", "", "atpase-direction");
    card.append(element("h4", `${name} · ${context}`), element("p", ion), element("p", reaction));
    section.append(card);
  }
  const note = element("p", "A型は講義図ではH⁺を利用する例である。アーキアの種類によってはNa⁺も共役する。講義図上段の、共通祖先がATPを使ってH⁺を排出したという説明は進化の仮説である。");
  const links = element("p");
  const fType = element("a", "F型の回転とATP合成");
  fType.href = "#ox/concept-5";
  links.append(fType, " ・ ", externalLink("A型でのH⁺・Na⁺輸送の測定", "https://doi.org/10.1073/pnas.1115796109"),
    " ・ ", externalLink("ヒトV型の構造とATP加水分解", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7655608/"));
  section.append(note, links);
  return section;
}

function energyModes() {
  return [
    energyComparison("講義図に出るエネルギー獲得法", ["獲得法", "電子の供与体と受容体の例", "エネルギーの獲得"], [
      ["発酵", "有機物に由来する電子で同じ出発物質に由来する化合物を還元", "基質レベルのリン酸化"],
      ["好気呼吸", "糖などの有機物から酸素へ", "電子伝達でイオン勾配を形成"],
      ["嫌気呼吸", "有機物などから硝酸などへ", "電子伝達でイオン勾配を形成"],
      ["化学合成独立栄養", "水素や還元型硫黄化合物などを酸化", "酸化還元で得たエネルギーを炭素固定にも使う"],
      ["非酸素発生型光合成", "硫化水素などが電子源となる例", "光が電子移動を駆動"],
      ["酸素発生型光合成", "水が電子源となり、酸素を生じる", "光が電子移動を駆動し、得たATPと還元力を炭素固定に使う"],
    ]),
    energyComparison("化学合成・微生物の酸化還元の例", ["供与体", "受容体", "講義での例"], [
      ["硫化物・硫黄・チオ硫酸", "酸素または硝酸", "硫黄酸化、硝酸を使う脱窒硫黄酸化"],
      ["水素", "酸素または硝酸", "水素酸化、硝酸を使う脱窒水素酸化"],
      ["水素", "硫黄または硫酸", "硫黄還元・硫酸還元"],
      ["水素", "二酸化炭素", "メタン生成・酢酸生成"],
      ["アンモニウム・亜硝酸", "酸素", "硝化"],
      ["マンガン(II)", "酸素", "マンガン酸化"],
      ["メタン", "酸素", "メタン酸化"],
      ["一酸化炭素", "酸素", "一酸化炭素酸化"],
    ]),
    element("p", "化学合成独立栄養の『独立栄養』は炭素源の区分である。無機物の酸化によるエネルギー獲得と、二酸化炭素を炭素源として使うことを区別する。"),
  ];
}

function respirationMap(path) {
  const figure = element("figure", "", "cofactor-map");
  const svg = svgElement("svg", {viewBox:"0 0 960 458",role:"group",
    "aria-label":"内膜を挟む呼吸鎖、プロトン輸送、ATP合成"});
  const defs = svgElement("defs", {});
  for (const [id,fill] of [["resp-electron","#23394a"],["resp-proton","#285878"]]) {
    const marker = svgElement("marker",{id,viewBox:"0 0 9 8",refX:8,refY:4,
      markerWidth:7,markerHeight:6,orient:"auto"});
    marker.append(svgElement("path",{d:"M0 0 L9 4 L0 8 Z",fill}));
    defs.append(marker);
  }
  svg.append(defs,svgElement("rect",{x:20,y:188,width:920,height:92,fill:"#edf5f8"}),
    svgElement("path",{d:"M20 188 H940 M20 280 H940",stroke:"#8da9bc",fill:"none"}));
  function label(x,y,value,style = "cofactor-label") {
    const caption = svgElement("text",{x,y,"text-anchor":"middle",class:style});
    caption.textContent = value;
    svg.append(caption);
  }
  function edge(d,proton = false) {
    svg.append(svgElement("path",{d,fill:"none",stroke:proton?"#285878":"#23394a",
      "stroke-width":2,"marker-end":proton?"url(#resp-proton)":"url(#resp-electron)"}));
  }
  label(81,41,"膜間腔","cofactor-heading");
  label(94,424,"マトリックス","cofactor-heading");
  label(56,268,"内膜");
  label(117,358,"NADH");
  label(256,358,"コハク酸");
  label(351,219,"Q／QH₂");
  label(553,136,"シトクロムc");
  label(663,349,"½ O₂ ＋ 2 e⁻ ＋ 2 H⁺");
  label(663,372,"→ H₂O");
  label(847,363,"ADP ＋ Pi → ATP");
  label(847,394,"H⁺は基質側へ戻る");
  label(467,422,"膜間腔に移るH⁺は電子2個あたり");
  edge("M117 330 V275"); edge("M256 330 V275");
  edge("M166 206 H310 Q325 206 325 227");
  edge("M305 246 H320"); edge("M382 234 H412");
  edge("M457 185 V155 H503");
  edge("M602 151 H662 V185"); edge("M662 275 V325");
  for (const [x,count] of [[117,4],[461,4],[663,2]]) {
    edge(`M${x} 185 V88`,true);
    label(x+39,117,`${count} H⁺`);
  }
  label(256,168,"H⁺輸送なし");
  edge("M847 91 V185",true);
  edge("M847 277 V335",true);
  label(847,70,"膜間腔のH⁺");
  for (const [id,x,title] of [
    ["concept-1",117,"複合体I"],["concept-2",256,"複合体II"],
    ["concept-3",461,"複合体III"],["concept-4",663,"複合体IV"],
    ["concept-5",847,"ATP合成酵素"],
  ]) {
    const index = path.steps.findIndex(step => step.id === id);
    const button = svgElement("g",{class:"cofactor-edge",role:"button",tabindex:"0",
      "aria-label":title,"data-atlas-route":stageRoute(path,index)});
    button.append(svgElement("rect",{x:x-49,y:191,width:98,height:79,rx:7,fill:"#ffffff",stroke:"#55768a"}));
    const caption = svgElement("text",{x,y:235,"text-anchor":"middle",class:"cofactor-label"});
    caption.textContent = title;
    button.append(caption);
    const activate = (event) => showStep(path,index,event.currentTarget);
    button.addEventListener("click",activate);
    button.addEventListener("keydown",(event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      activate(event);
    });
    svg.append(button);
  }
  figure.append(svg);
  return figure;
}

function endocannabinoidMap(path) {
  const figure = element("figure", "", "cofactor-map");
  const svg = svgElement("svg", {viewBox:"0 0 840 550", role:"group",
    "aria-label":"2-AGの産生、CB1による逆行性シグナル、分解、直接酸素化の分岐"});
  const arrow = svgElement("marker", {id:"endocannabinoid-arrow", viewBox:"0 0 9 8",
    refX:8, refY:4, markerWidth:7, markerHeight:6, orient:"auto"});
  arrow.append(svgElement("path",{d:"M0 0 L9 4 L0 8 Z",fill:"#23394a"}));
  const defs = svgElement("defs", {});
  defs.append(arrow);
  svg.append(defs);
  const label = (x, y, value, className = "cofactor-label") => {
    const caption = svgElement("text",{x,y,"text-anchor":"middle",class:className});
    caption.textContent = value;
    return caption;
  };
  svg.append(label(65,35,"PI（p.38）", "cofactor-heading"),
    label(226,35,"PIP₂（p.39）", "cofactor-heading"),
    label(420,35,"他のリン脂質経路","cofactor-heading"));
  svg.append(label(420,95,"2-アラキドノイルLPI／LPA"),
    label(700,343,"グリセロールエステル型の酸化脂質"),
    label(700,368,"PGE₂-G／12-HPETE-G"),label(140,343,"前シナプス側のCB1"),
    label(140,368,"伝達物質の放出を抑制"),label(420,528,"遊離PGE₂ → 視床下部のEP3 → 発熱"));
  for (const [id,x,y,caption] of [
    ["chebi-75728",145,150,"1,2-DAG（18:0/20:4）"],
    ["C13856",420,228,"2-アラキドノイルグリセロール（2-AG）"],
    ["C00219",420,379,"アラキドン酸 ＋ グリセロール"],
    ["C11695",700,100,"アナンダミド（アミド結合）"],
  ]) {
    const drawing = structureSvg(id);
    for (const [key,value] of Object.entries({x:x-110,y:y-44,width:220,height:68})) drawing.setAttribute(key,value);
    svg.append(linkedCompoundDrawing(id, termName({compound:id}), drawing, label(x,y+42,caption)));
  }
  for (const [id,d,x,y,value] of [
    ["plc-pi","M68 48 L123 98",53,83,"PLC"],
    ["plc-beta","M222 48 L167 98",243,83,"PLCβ"],
    ["dag-lipase","M199 207 L304 233",267,202,"DAGリパーゼ"],
    ["other-ag-inputs","M420 111 V177",465,151,"加水分解"],
    ["cb1","M317 274 L153 320",214,290,"逆行性シグナル"],
    ["magl","M420 280 V330",461,308,"MGL"],
    ["ag-oxygenation","M522 274 L684 320",646,288,"COX-2／12-LOX"],
    ["fever-pge2","M420 430 V495",522,466,"COXなどで遊離PGE₂へ"],
  ]) {
    const index = path.steps.findIndex((item) => item.id === id);
    const button = svgElement("g",{class:"cofactor-edge",role:"button",tabindex:"0",
      "aria-label":path.steps[index].title,"data-atlas-route":stageRoute(path,index)});
    const line = svgElement("path",{d,fill:"none",stroke:"#23394a","stroke-width":1.6,
      "marker-end":"url(#endocannabinoid-arrow)"});
    const hit = svgElement("path",{d,fill:"none",stroke:"transparent","stroke-width":18});
    const targetWidth = Math.max(55,value.length * 14 + 13);
    button.append(line,hit,
      svgElement("rect",{x:x-targetWidth/2,y:y-24,width:targetWidth,height:32,fill:"transparent"}),
      label(x,y,value));
    const activate = (event) => showStep(path,index,event.currentTarget);
    button.addEventListener("click",activate);
    button.addEventListener("keydown",(event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      activate(event);
    });
    svg.append(button);
  }
  figure.append(svg);
  return figure;
}

function arachidonicBranchMap(path) {
  const depictions = window.arachidonicComparisonVectors;
  const marks = id => depictions?.[id]?.marks;
  const pc = "literature-297523201";
  const lpc = "pubchem-460602";
  const figure = structureBranchFigure(path, [
    [pc, 385, 102, "アラキドン酸を含むPC", marks(pc)],
    [lpc, 667, 302, "1-パルミトイルLPC", marks(lpc)],
    ["C00219", 385, 302, "アラキドン酸"],
    ["C05956", 201, 507, "PGG₂", marks("C05956")],
    ["C05356", 565, 507, "5(S)-HPETE", marks("C05356")],
    ["C00427", 201, 702, "PGH₂", marks("C00427")],
    ["C00909", 565, 702, "ロイコトリエンA₄", marks("C00909")],
  ], [
    ["cpla-alpha-aa", {
      inputs:["M385 150 V187"], outputs:["M385 187 V206", "M385 187 H667 V206"],
    }, 538, 168, "cPLA₂α ＋ H₂O", false, false, "cytosolic-pla2"],
    ["R01590-2", "M375 351 L201 409", 218, 375, "COX ＋ 2 O₂"],
    ["5lox-oxygenation", "M395 351 L565 409", 568, 375, "5-LOX ＋ O₂", false, false, "leukotrienes"],
    ["R00073-3", "M201 557 V605", 309, 584, "ペルオキシダーゼ"],
    ["5lox-epoxidation", "M565 557 V605", 659, 584, "5-LOX（脱水）", false, false, "leukotrienes"],
  ], 765, 294, "膜から遊離したアラキドン酸の分岐", "-oxygenation", {depictions, depictionHeight:124});
  figure.append(element("figcaption",
    "膜リン脂質では、橙で示したsn-2の結合を加水分解する。COX側では、青緑が9位と11位をつなぐ酸素、橙が15位の酸素を示す。5-LOX側では、橙の酸素が5位に付き、LTA₄では5位と6位をつなぐ。"));
  return figure;
}

function pentoseOxidationMap(path) {
  return structureBranchFigure(path, [
    ["C00668",398,58,"α-D-グルコース6-リン酸"],
    ["C01172",398,202,"β-D-グルコース6-リン酸"],
    ["C01236",398,390,"6-ホスホグルコノ-1,5-ラクトン"],
    ["C00345",398,534,"6-ホスホグルコン酸"],
    ["C00199",398,740,"リブロース5-リン酸"],
    ["C00006",681,253,"NADP⁺"],
    ["C00005",681,343,"NADPH"],
    ["C00006",681,601,"NADP⁺"],
    ["C00005",681,691,"NADPH"],
    ["C00011",112,688,"CO₂"],
  ], [
    ["R02739-1","M398 106 V148",537,135,"アノマー平衡",true],
    ["R02736-2",{
      inputs:["M398 250 V298"],
      outputs:["M398 298 V336","M570 253 C484 253 398 271 398 298 C398 325 484 343 570 343"],
    },231,291,"G6Pデヒドロゲナーゼ"],
    ["R02035-3","M398 438 V480",584,466,"ラクトナーゼ"],
    ["R01528-4",{
      inputs:["M398 592 V646"],
      outputs:["M398 646 V686","M570 601 C484 601 398 619 398 646 C398 673 484 691 570 691",
        "M398 646 C398 672 308 688 222 688"],
      leaderOnMain:true,
    },232,634,"6PGデヒドロゲナーゼ"],
  ], 805, 216, "酸化段階", "-oxidative", {depictions:window.studyMetaboliteComparisonVectors});
}

// Coordinates in the checked-in RDKit drawings, in their own viewBox.
// The colored dots denote carbon provenance, not electronic movement.
const xyluloseTransfer = [[304.4,138.6],[269.7,114.2]];
const f6pTransfer = [[69.8,87],[114.7,88.2]];
const aldolaseCarbons = {
  C00354: [[260.2,101.1],[239.2,136.7],[226.1,176],[184.7,175.7,"gap"],[172.2,136.3,"gap"],[133.7,126.6,"gap"]],
  C00111: [[286,87.6],[244.4,120.9],[194.7,101.6]],
  C00118: [[307.4,85,"gap"],[262.5,121,"gap"],[208.8,100.1,"gap"]],
};

function pentoseRearrangementMap(path) {
  const depictions = window.studyMetaboliteComparisonVectors;
  const donorMarks = depictions?.C00231?.marks ?? xyluloseTransfer;
  const figure = structureBranchFigure(path, [
    ["C00199",420,60,"リブロース5-リン酸（C5）"],
    ["C00231",186,230,"キシルロース5-リン酸（C5）",donorMarks],
    ["C00117",654,230,"リボース5-リン酸（C5）"],
    ["C00118",187,421,"GAP（C3）"],
    ["C05382",653,421,"セドヘプツロース7-リン酸（C7）",[[316.2,134.8],[286.9,115.5],[255.5,131.3,"gap"]]],
    ["C00085",187,614,"フルクトース6-リン酸（C6）",[...f6pTransfer,[108.8,132.7,"gap"]]],
    ["C00279",653,614,"エリトロース4-リン酸（C4）"],
    ["C00231",184,754,"もう1分子のキシルロース5-リン酸（C5）",donorMarks],
    ["C00118",187,926,"GAP（C3）"],
    ["C00085",653,926,"フルクトース6-リン酸（C6）",f6pTransfer],
  ], [
    ["R01529-6","M396 112 L194 177",174,145,"エピメラーゼ",true],
    ["R01056-5","M444 112 L646 177",644,145,"イソメラーゼ",true],
    ["R01641-7",{
      inputs:["M186 286 V328","M654 286 V328"],
      outputs:["M186 328 V368","M654 328 V368"],
      transfer:"M186 328 H654", notes:[[266,352,"渡す側 C5 → C3"],[574,352,"受け取る側 C5 → C7"]],
    },420,316,"（1）トランスケトラーゼ：炭素2個",true],
    ["R08575-8",{
      inputs:["M187 477 V519","M653 477 V519"],
      outputs:["M187 519 V558","M653 519 V558"],
      transfer:"M653 519 H187", notes:[[266,543,"受け取る側 C3 → C6"],[574,543,"渡す側 C7 → C4"]],
    },420,507,"（2）トランスアルドラーゼ：炭素3個",true],
    ["R01067-9",{
      inputs:["M184 807 V843","M653 669 V843"],
      outputs:["M184 843 V873","M653 843 V873"],
      transfer:"M184 843 H653", notes:[[266,864,"渡す側 C5 → C3"],[574,864,"受け取る側 C4 → C6"]],
    },420,831,"（3）トランスケトラーゼ：炭素2個",true],
  ], 985, 205, "非酸化段階", "-nonoxidative", {depictions});
  figure.prepend(element("p", "五炭糖を解糖系へ戻す。橙の2個が①で移り、②では青緑の1個も一緒に移る。③では別の五炭糖から橙の2個が移る。GAPはグリセルアルデヒド3-リン酸。", "figure-intro"));
  const caption = element("figcaption", "五炭糖リン酸3分子から、解糖系に入るフルクトース6-リン酸2分子とGAP1分子ができる。リボース5-リン酸は核酸合成にも使われる。");
  caption.append(" ", externalLink("反応式①", "https://www.kegg.jp/entry/R01641"), " ・ ",
    externalLink("反応式②", "https://www.kegg.jp/entry/R08575"), " ・ ",
    externalLink("反応式③", "https://www.kegg.jp/entry/R01067"));
  figure.append(caption);
  return figure;
}

function prostanoidInactivationMap(path) {
  return structureBranchFigure(path, [
    ["C00584", 222, 63, "PGE₂"],
    ["C04707", 222, 223, "15-ケトPGE₂"],
    ["C04671", 222, 383, "13,14-ジヒドロ-15-ケトPGE₂"],
    ["pubchem-161468", 222, 543, "tetranor-PGEM"],
    ["C01312", 665, 63, "PGI₂"],
    ["C05961", 665, 223, "6-ケトPGF₁α"],
    ["C02198", 665, 383, "TXA₂"],
    ["C05963", 665, 543, "TXB₂"],
  ], [
    ["pge2-pgdh", "M222 111 V169", 337, 145, "15-PGDH"],
    ["pge2-ptgr1", "M222 271 V329", 337, 305, "PTGR1"],
    ["pge2-urinary-pgem", "M222 431 V489", 337, 465, "β酸化・ω酸化"],
    ["pgi2-spontaneous-hydrolysis", "M665 111 V169", 742, 145, "加水分解"],
    ["txa2-short-lifetime", "M665 431 V489", 742, 465, "加水分解"],
  ], 602, 230);
}

function prostanoidReceptorMap(path) {
  return structureBranchFigure(path, [
    ["C00696", 165, 61, "PGD₂"],
    ["C00584", 165, 175, "PGE₂"],
    ["C00639", 165, 289, "PGF₂α"],
    ["C01312", 165, 403, "PGI₂"],
    ["C02198", 165, 517, "TXA₂"],
  ], [
    ["pg-receptor-d", "M285 62 H475", 612, 68, "DP1・DP2"],
    ["pg-receptor-e", "M285 176 H475", 612, 182, "EP1・EP2・EP3・EP4"],
    ["pg-receptor-f", "M285 290 H475", 612, 296, "FP"],
    ["pg-receptor-i", "M285 404 H475", 612, 410, "IP"],
    ["pg-receptor-t", "M285 518 H475", 612, 524, "TP"],
  ], 576, 220, "リガンドから受容体への対応");
}

function prostanoidReceptorTable() {
  const container = element("div", "", "organ-fuel-comparison");
  const table = element("table", "", "organ-fuel-table prostanoid-receptor-table");
  table.append(element("caption", "受容体と主な細胞内シグナル"));
  const head = element("thead");
  const headings = element("tr");
  for (const field of ["リガンド", "受容体", "Gタンパク質", "細胞内応答"]) {
    const th = element("th", field);
    th.scope = "col";
    headings.append(th);
  }
  head.append(headings);
  const body = element("tbody");
  for (const [ligand, target, id, gProtein, response] of [
    ["PGD₂","DP1","d","Gₛ","cAMP↑"],
    ["PGD₂","DP2（CRTH2）","d","Gᵢ","Ca²⁺↑"],
    ["PGE₂","EP1","e","Gq","Ca²⁺↑"],
    ["PGE₂","EP2","e","Gₛ","cAMP↑"],
    ["PGE₂","EP3","e","Gᵢ","cAMP↓"],
    ["PGE₂","EP4","e","Gₛ","cAMP↑"],
    ["PGF₂α","FP","f","Gq","Ca²⁺↑"],
    ["PGI₂","IP","i","Gₛ","cAMP↑"],
    ["TXA₂","TP","t","Gq","Ca²⁺↑"],
  ]) {
    const tr = element("tr");
    const receiver = element("th");
    receiver.scope = "row";
    const link = element("a", target);
    link.href = "#prostanoid-receptors/pg-receptor-" + id;
    receiver.append(link);
    tr.append(element("td", ligand), receiver, element("td",gProtein), element("td",response));
    body.append(tr);
  }
  table.append(head,body);
  container.append(table);
  const groups = element("a", "講義の受容体の系統とシグナルを比べる");
  groups.href = "#prostanoid-receptors/pg-receptor-signal-families";
  container.append(groups);
  return container;
}

function eicosanoidMap(path) {
  const prostanoids = path.id === "prostanoids";
  const nodes = prostanoids ? [
    ["C00427",420,63], ["C01312",92,326], ["C00696",255,326],
    ["C00639",420,326], ["C00584",585,326], ["C02198",748,326],
  ] : [
    ["C00219",415,50], ["C05356",415,190], ["C00909",415,330],
    ["C02165",207,492], ["C02166",625,492], ["C04853",100,683],
    ["C05949",310,683], ["C05951",625,683], ["C05952",625,850],
    ["pubchem-6449839",100,850], ["C05950",100,1020],
  ];
  const edges = prostanoids ? [
    ["pgi-synthase","M402 112 L92 275",139,203,"PGIS"],
    ["pgd-synthase","M411 112 L255 275",281,247,"PGDS"],
    ["pgf-synthase","M420 112 V275",450,248,"PGFS"],
    ["pge-synthase","M429 112 L585 275",567,223,"mPGES-1"],
    ["txa-synthase","M438 112 L748 275",700,218,"TXS"],
  ] : [
    ["5lox-oxygenation","M415 95 V142",490,132,"5-LOX"],
    ["5lox-epoxidation","M415 235 V282",487,269,"5-LOX"],
    ["lta4-hydrolase","M405 379 L207 444",208,409,"LTA₄加水分解酵素"],
    ["ltc4-synthase","M425 379 L625 444",632,408,"LTC₄合成酵素"],
    ["ltb4-omega-oxidation","M200 538 L100 635",117,579,"20位水酸化"],
    ["ltb4-12-oxidation","M214 538 L310 635",298,579,"12位酸化"],
    ["ltd4-formation","M625 538 V635",713,591,"Gluを除く"],
    ["lte4-formation","M625 729 V802",713,769,"Glyを除く"],
    ["ltb4-omega-alcohol-oxidation","M100 729 V802",226,768,"C20アルコールを酸化"],
    ["ltb4-omega-aldehyde-oxidation","M100 896 V972",195,936,"FALDHで酸化"],
  ];
  const figure = structureBranchFigure(path, nodes, edges, prostanoids ? 386 : 1075, prostanoids ? 155 : 190, path.title, "", {depictions:prostanoids ? window.prostanoidComparisonVectors : window.studyLipidSignalComparisonVectors?.lt});
  figure.dataset.courseDiagram = "";
  if (!prostanoids) figure.append(element("figcaption",
    "上の三つの分子はカルボキシ基がある側をそろえて描いた。LTA₄から左へ進むとLTB₄、右へ進むとシステイン由来の部分を持つ系列になる。"));
  return figure;
}

function thromboxaneProductsMap(path) {
  const depictions = window.prostanoidComparisonVectors;
  const figure = structureBranchFigure(path, [
    ["C02198",136,100,"TXA₂（C20）",depictions?.C02198?.marks],
    ["C05963",136,331,"TXB₂（C20）",depictions?.C05963?.marks],
    ["C00427",563,100,"PGH₂（C20）"],
    ["C20388",448,331,"12-HHT（C17）"],
    ["C19440",698,331,"マロンジアルデヒド（C3）"],
  ], [
    ["txb2-hydrolysis","M136 154 V235",236,196,"加水分解（＋H₂O）"],
    ["tx-hht",{inputs:["M563 154 V195"],outputs:["M563 195 L448 235","M563 195 L698 235"]},
      563,176,"TXS：開裂"],
  ], 387, 248, "TXA₂の加水分解とPGH₂の開裂", "-tx-products", {depictions, depictionHeight:124});
  figure.dataset.courseDiagram = "";
  const caption = element("figcaption", "TXA₂の加水分解では青緑で示す結合が切れ、橙で示す水由来の酸素が加わる。PGH₂の開裂では炭素骨格が二つに分かれる。");
  caption.append(" ", externalLink("トロンボキサン合成酵素の生成物を測った研究", "https://pubmed.ncbi.nlm.nih.gov/3579292/"));
  const note = annotationDisclosure(externalLink("TXSがなくても12-HHTが生じる条件を調べた研究", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3793602/"));
  note.append(lectureText("p", "ここではTXSが触媒する開裂を示す。実験では、TXSを欠くマウスの血液が凝固する際にも一部の12-HHTが生じた。"));
  figure.append(caption, note);
  return figure;
}

function leukotrieneReceptorMap(path) {
  return structureBranchFigure(path, [
    ["C02165",125,56], ["pubchem-9956189",408,56], ["C20388",710,56],
    [null,273,192,"BLT1"], [null,655,192,"BLT2"],
    [null,655,300,"上皮バリア・創傷修復"],
    [null,441,388,"受容体を標的とする研究"],
  ], [
    ["lt-receptors","M140 111 L235 173",160,145,"作動"],
    ["blt1-biil260-structure","M391 110 L307 173",427,149,"不活性型を安定化"],
    ["lt-receptors","M703 111 L662 174",722,153,"作動"],
    ["blt2-knockout-phenotypes","M655 208 V277",726,248,"欠損群と比較"],
    ["blt-drug-research-directions","M273 208 V293 L410 366",284,337,"拮抗薬"],
    ["blt-drug-research-directions","M633 317 L477 366",624,352,"作動薬"],
  ], 417, 190, "BLT1とBLT2のリガンド・組織での役割", "-blt",
  {depictions:window.studyLipidSignalComparisonVectors?.lt});
}

function blt1PhenotypeMap(path) {
  return structureBranchFigure(path, [
    [null,420,30,"BLT1欠損マウスと野生型の比較"],
    [null,145,145,"炎症細胞・症状スコア"],
    [null,420,145,"線虫周囲の好酸球集積"],
    [null,695,145,"骨・血管・眼の組織変化"],
    [null,145,184,"喘息・EAE・皮膚・脊髄"],
    [null,420,184,"共焦点蛍光像で体積を測定"],
    [null,695,184,"骨塩・脂質病変・新生血管"],
  ], [
    ["blt1-knockout-inflammation","M347 49 L145 122",197,77,"細胞数・組織像"],
    ["blt1-knockout-defense","M420 49 V122",504,94,"好酸球の移動"],
    ["blt1-knockout-tissue","M493 49 L695 122",642,76,"組織ごとの測定"],
  ], 216, 0, "BLT1欠損マウスの比較実験", "-blt1-models");
}

function woundMediatorMap(path) {
  return structureBranchFigure(path, [
    [null,420,26,"血液凝固・血小板の活性化"],
    [null,104,135,"TGF-β"],
    ["C00219",420,101],
    [null,741,135,"VEGF"],
    [null,104,250,"線維芽細胞"],
    ["C00427",420,232],
    [null,741,250,"血管新生"],
    ["C20388",420,361],
    ["pubchem-51529932",690,462],
    [null,420,480,"ケラチノサイトのBLT2"],
    [null,420,580,"ケラチノサイトの移動・再上皮化"],
  ], [
    ["hht-blt2","M355 41 Q280 54 104 111",194,52,"血餅での作用"],
    ["hht-blt2","M486 41 Q570 54 741 111",639,52,"血餅での作用"],
    ["hht-blt2","M420 39 V54",480,69,"PLA₂"],
    ["aspirin-cox","M420 156 V183",562,174,"COX（アスピリンの作用点）"],
    ["hht-blt2","M104 154 V229",143,199,"作用"],
    ["tx-hht","M420 285 V312",515,303,"TX合成酵素"],
    ["hht-blt2","M741 154 V229",779,199,"促進"],
    ["hht-blt2","M420 415 V459",514,447,"12-HHTが作用"],
    ["hht-blt2-agonist","M603 485 H533",565,465,"作動薬"],
    ["hht-keratinocyte-migration","M420 501 V556",539,532,"NF-κB・TNF-α・MMP"],
  ], 608, 154, "血餅のシグナルと再上皮化", "-wound");
}

function lysolipidMap(path) {
  if (path.id === "lysophosphatidic-acid") {
    return structureBranchFigure(path, [
      ["C00416",205,62,"PA"], ["C00157",625,62,"PC"],
      ["C04233",465,232,"2-アシルLPC"], ["C04230",732,232,"1-アシルLPC"],
      ["C03974",205,440,"2-アシルLPA"], ["C00681",615,440,"1-アシルLPA"],
      ["C00093",469,658,"グリセロール3-リン酸"], ["C01885",726,658,"1-モノアシルグリセロール"],
    ], [
      ["pa-pla1-lpa","M185 111 V389",141,295,"PLA₁"],
      ["pa-pla2-lpa","M242 111 V323 H587 V389",281,307,"PLA₂"],
      ["pc-pla1-lpc","M612 111 L465 181",478,131,"PLA₁"],
      ["pc-pla2-lpc","M640 111 L732 181",736,131,"PLA₂"],
      ["atx-sn2-lpa","M445 281 L262 389",333,365,"ATX"],
      ["atx-sn1-lpa","M732 281 V351 L645 389",758,341,"ATX"],
      ["lpa-deacylation","M597 490 L469 607",453,561,"リゾホスホリパーゼ"],
      ["lpa-dephosphorylation","M633 490 L726 607",733,555,"脱リン酸化"],
    ], 713, 176);
  }
  if (path.id === "platelet-activating-factor") {
    return structureBranchFigure(path, [
      ["C05212",420,62,"アルキルPC"], ["C04317",420,255,"リゾPAF"],
      ["C04598",420,455,"PAF"],
    ], [
      ["alkyl-pc-pla2","M392 110 V203",319,161,"PLA₂"],
      ["lyso-paf-lpcat3","M448 203 V110",527,161,"LPCAT3"],
      ["lyso-paf-acetylation","M392 303 V404",311,356,"LPCAT2"],
      ["paf-deacetylation","M448 404 V303",558,356,"PAF加水分解"],
    ], 512, 230);
  }
  return structureBranchFigure(path, [
    ["C00319",420,62], ["C06124",420,255],
    ["C06123",211,450,"trans-2-ヘキサデセナール"], ["C00346",629,450,"ホスホエタノールアミン"],
  ], [
    ["s1p-kinase","M392 111 V204",300,163,"SphK1・SphK2"],
    ["s1p-phosphatase","M448 204 V111",568,163,"S1Pホスファターゼ"],
    ["s1p-lyase","M420 304 V350 H211 V399 M420 350 H629 V399",420,337,"S1Pリアーゼ"],
  ], 513, 205);
}

function omega3Map(path) {
  if (path.id === "omega3-prostanoids") {
    return structureBranchFigure(path, [
      ["C06428",420,51,"EPA"], ["pubchem-101600097",420,191], ["pubchem-101600091",420,331],
      ["C06439",92,597,"PGE₃"], ["C13802",255,597,"PGD₃"],
      ["pubchem-5283049",420,597], ["pubchem-5283139",585,597], ["C06476",748,597,"PGF₃α"],
    ], [
      ["epa-cyclooxygenase","M420 96 V140",462,129,"COX"],
      ["pgg3-peroxidase","M420 236 V280",523,269,"ペルオキシダーゼ"],
      ["pge3-synthase","M402 379 L92 546",170,474,"PGES"],
      ["pgd3-synthase","M411 379 L255 546",230,521,"PGDS"],
      ["pgi3-synthase","M420 379 V546",455,516,"PGIS"],
      ["txa3-synthase","M429 379 L585 546",568,480,"TXS"],
      ["pgf3-formation","M438 379 L748 546",721,492,"還元"],
    ], 650, 155);
  }
  return structureBranchFigure(path, [
    ["C06428",249,51,"EPA"], ["C06429",665,51,"DHA"],
    ["pubchem-5282277",100,234,"17,18-EpETE"], ["C18177",385,234,"18R-HEPE"],
    ["pubchem-52921992",665,234],
    ["C18176",385,465,"5(S)-OOH-18R-HEPE"], ["pubchem-56848721",113,465,"RvE3"],
    ["C18178",567,465,"RvD1"], ["pubchem-88956918",733,465,"16,17-エポキシ体"],
    ["C18173",113,672,"RvE2"], ["C18175",385,672,"5,6-エポキシ体"],
    ["pubchem-16042541",733,672,"PD1"], ["C18171",385,845,"RvE1"],
  ], [
    ["epa-epoxidation","M234 99 L100 184",123,128,"CYP"],
    ["epa-18-hydroxylation","M265 99 L385 184",350,131,"C18酸素化"],
    ["hepe-5lo-oxygenation","M394 281 V414",442,351,"5-LOX"],
    ["rve1-epoxide","M394 512 V622",447,578,"脱水"],
    ["rve1-opening","M394 719 V795",454,770,"開環"],
    ["rve2-reduction","M365 513 L117 622",196,558,"還元"],
    ["rve3-formation","M371 281 L113 414",174,358,"12/15-LOX"],
    ["dha-17lo","M665 99 V184",728,142,"15-LOX"],
    ["rvd1-formation","M652 281 L567 414",538,362,"5-LOX以降"],
    ["pd1-epoxide","M679 281 L733 414",755,354,"脱水・環化"],
    ["pd1-hydrolysis","M733 512 V622",772,578,"開環"],
  ], 902, 156);
}

function downstreamLipidMap(path) {
  if (path.id === "epa-leukotrienes") {
    return structureBranchFigure(path, [
      ["C06428",420,53,"EPA"], ["pubchem-5283184",420,226],
      ["pubchem-5283193",198,408], ["pubchem-176454311",625,408,"LTA₅"],
      ["pubchem-5283125",625,568],
    ], [
      ["epa-5-lox","M420 99 V177",478,149,"5-LOX"],
      ["epa-5-hepe","M405 273 L198 356",241,308,"還元"],
      ["lta5-formation","M435 273 L625 356",601,309,"脱水・環化"],
      ["ltb5-formation","M625 455 V517",735,491,"LTA₄加水分解酵素"],
    ], 624, 210);
  }
  if (path.id === "lipoxins") {
    return structureBranchFigure(path, [
      ["C00909",210,226,"LTA₄"], ["C06314",100,454,"LXA₄"], ["C06315",286,454,"LXB₄"],
      ["C06428",631,53,"EPA"], ["pubchem-16759352",631,226],
      ["pubchem-13914950",470,454,"LXA₅"], ["pubchem-13914976",632,454,"LXB₅"],
      ["pubchem-5283192",757,454],
    ], [
      ["lxa4-platelet","M201 274 L100 403",96,329,"LXA₄生成"],
      ["lxb4-platelet","M219 274 L286 403",291,329,"LXB₄生成"],
      ["epa-15-lox","M631 99 V177",691,149,"15位酸素化"],
      ["lxa5-formation","M620 274 L470 403",473,328,"LXA₅生成"],
      ["lxb5-formation","M631 288 V403",666,378,"LXB₅生成"],
      ["epa-15-hepe","M642 274 L757 403",752,328,"還元"],
    ], 508, 146);
  }
  const figure = element("div");
  figure.append(structureBranchFigure(path, [
    ["pubchem-5282277",420,64,"17,18-EpETE"],
    ["literature-24128889",420,224,"12-OH-17,18-EpETE"],
    ["literature-191205",140,371,"5-OH-17,18-EpETE"],
    ["literature-191211",420,371,"11-OH-17,18-EpETE"],
    ["literature-191215",700,371,"15-OH-17,18-EpETE"],
  ], [
    ["epete-c12-oxygenation","M420 115 V174",503,151,"C12水酸化"],
  ], 427, 217));
  const compare = element("a","4種の水酸化体の構造を比較する");
  compare.href = "#" + stageRoute(path,path.steps.findIndex(step => step.id === "epete-diol"));
  figure.append(compare);
  return figure;
}

function cholineMap(path) {
  if (path.id === "pc-choline-recycling") {
    return structureBranchFigure(path, [
      ["C00157",220,64,"PC"], ["C04233",220,220,"2-アシルLPC"],
      ["C00670",220,388,"GPC"], ["C00114",420,565,"コリン"],
      ["C00093",136,565], ["C01996",420,733], ["C00588",657,465,"ホスホコリン"],
      ["C00307",657,288], ["C00157",657,64,"PC（再合成）"],
    ], [
      ["pnpla8-pc-hydrolysis","M220 113 V172",278,147,"PNPLA8"],
      ["pnpla7-lpc-hydrolysis","M220 270 V340",292,308,"PNPLA6・7"],
      ["gpc-choline-recovery","M220 439 L420 516",374,468,"GDE"],
      ["gpc-choline-recovery","M220 439 L136 516",130,474,"GDE"],
      ["choline-acetyltransferase","M420 614 V684",461,651,"ChAT"],
      ["choline-kinase-recycle","M503 550 L613 502",674,545,"コリンキナーゼ"],
      ["pc-cytidylyltransferase","M657 415 V339",699,376,"PCYT1"],
      ["pc-kennedy-reassembly","M657 239 V119",721,180,"CHPT1・CEPT1"],
    ], 793, 175);
  }
  return structureBranchFigure(path, [
    ["C00114",170,64], ["C00576",170,211], ["C00719",170,365],
    ["C00073",170,520], ["C00019",170,676],
    ["C00021",410,676], ["C00155",410,520],
    ["C00350",668,64,"PE"], ["C01241",668,220], ["C04308",668,376],
    ["C00157",668,532,"PC"],
  ], [
    ["choline-betaine-aldehyde","M170 112 V164",213,140,"CHDH"],
    ["betaine-aldehyde-oxidation","M170 260 V317",235,292,"ALDH9A1"],
    ["bhmt-remethylation","M170 414 V472",212,443,"BHMT"],
    ["bhmt-remethylation","M325 520 H255",290,504,"BHMT"],
    ["methionine-sam","M170 570 V628",207,602,"MAT"],
    ["sah-hydrolysis","M410 628 V569",451,601,"AHCY"],
    ["pemt-methylation-one","M256 676 H324",289,651,"メチル基供与"],
    ["pemt-methylation-one","M668 113 V172",755,144,"PEMT（1回目）"],
    ["pemt-methylation-two","M668 269 V328",755,300,"PEMT（2回目）"],
    ["pemt-methylation-three","M668 425 V484",755,456,"PEMT（3回目）"],
  ], 736, 164);
}

function gutLipidMap(path) {
  if (path.id === "free-fatty-acid-receptors") {
    return structureBranchFigure(path, [
      ["C00033",114,59], ["C00163",420,59], ["C00246",726,59],
      [null,230,246,"FFAR2・FFAR3・HCAR2・嗅覚受容体"], [null,629,246,"大腸上皮・門脈・肝臓・全身"],
      [null,629,402,"腸ホルモンと神経・標的臓器"],
    ], [
      ["scfa-receptors","M420 120 L249 224",267,165,"受容体応答"],
      ["scfa-distribution","M420 120 L608 224",576,165,"吸収と移動"],
      ["scfa-organ-response","M628 266 V380",730,329,"組織と間接作用"],
    ], 444, 150);
  }
  return structureBranchFigure(path, [
    ["C01595",180,62], ["literature-2412759201",180,220,"HYA（10S-OH・12Z）"],
    ["literature-2412759202",180,386,"KetoA（10-オキソ・12Z）"],
    ["literature-2412759203",180,552,"KetoC（10-オキソ・11E）"],
    ["C06427",632,62], ["literature-447933801",632,220,"13S-OH（9Z,15Z）"],
    ["literature-447933802",632,386,"13-オキソ（9Z,15Z）"],
    [null,396,215,"腸上皮バリア"], [null,396,383,"PPARγ・TRPV1"],
    [null,396,550,"Nrf2応答"], [null,632,552,"M2型の分化指標"],
  ], [
    ["linoleate-hya","M180 111 V172",232,142,"CLA-HY"],
    ["hya-ketoa","M180 270 V339",232,310,"CLA-DH"],
    ["ketoa-ketoc","M180 437 V504",232,478,"CLA-DC"],
    ["ala-13oh","M632 111 V172",687,142,"FA-HY1"],
    ["ala-13oxo","M632 270 V339",691,310,"13位の酸化"],
    ["hya-barrier","M267 214 H330",296,193,"HYA"],
    ["ketoa-signals","M267 380 H332",296,358,"KetoA"],
    ["ketoc-nrf2","M267 547 H348",308,525,"KetoC"],
    ["ala-ffar1-macrophage","M632 435 V529",705,488,"FFAR1を介す"],
  ], 613, 165);
}

function cytosolicPlaMap(path) {
  const figure = structureBranchFigure(path, [
    ["literature-297523201",410,63,"PC（16:0/20:4）"],
    ["literature-843373401",694,63,"PE（16:0/18:1）"],
    ["pubchem-460602",140,245,"1-パルミトイルLPC"],
    ["literature-297523202",403,245,"2-アラキドノイルLPC"],
    ["literature-843373402",694,245,"NAPE（N-パルミトイル体）"],
    ["C00219",130,426,"アラキドン酸"],
    ["C00670",390,426,"GPC"], ["literature-843373403",694,426,"リゾNAPE"],
    ["literature-297523203",279,610,"2-アラキドノイルLPA"],
    ["literature-843373404",694,610,"GP-NAE"], ["literature-843373405",694,792,"NAE（PEA）"],
    [null,130,608,"PGD₂・LTC₄"],
  ], [
    ["cpla-alpha-aa",{
      inputs:["M396 113 L250 146"],
      outputs:["M250 146 L144 195","M250 146 H30 V416 H53"],
    },210,130,"cPLA₂α"],
    ["cpla-delta-lpc","M410 115 V196",454,156,"cPLA₂δ"],
    ["cpla-epsilon-nape",{
      inputs:["M425 113 L527 148","M694 114 V148 H527"],
      outputs:["M527 148 L461 203","M527 148 H694 V197"],
    },612,133,"cPLA₂ε"],
    ["cpla-beta-gpc","M151 299 L382 375",241,337,"cPLA₂β"],
    ["cpla-delta-atx","M403 298 H506 V522 H279 V561",459,501,"オートタキシン"],
    ["cpla-gamma-lysonape","M694 298 V379",741,339,"cPLA₂γ"],
    ["cpla-gamma-gpnae","M694 479 V562",742,523,"cPLA₂γ"],
    ["gde-nae","M694 663 V741",732,707,"GDE"],
    ["nape-pld-nae","M771 238 H811 V782 H767",763,702,"NAPE-PLD"],
    ["cpla-alpha-mast","M130 479 V585",158,530,"COX・LOX"],
  ], 850, 172, "細胞質ホスホリパーゼA₂の生成物", "-cpla",
  {depictions:{...window.arachidonicComparisonVectors,...window.studyLipidSignalComparisonVectors?.cpla}});
  figure.append(element("figcaption", "上段のPCでは、α型が外す鎖とδ型が外す鎖の位置が異なる。ε型がPEへ鎖を移すと、NAPEと2-アラキドノイルLPCの両方が生じる。"));
  return figure;
}

function inflammationTimeline() {
  const figure = element("figure", "", "cofactor-map");
  const svg = svgElement("svg", {viewBox:"0 0 840 260", role:"img",
    "aria-label":"炎症の時間経過。浮腫、好中球浸潤、単球・マクロファージの動員の模式図"});
  const phases = [
    ["M53 210 C98 208 106 87 151 73 C199 92 216 206 312 210 Z","#ebbe78",163,58,"浮腫"],
    ["M133 210 C192 205 223 75 302 59 C376 56 418 171 514 210 Z","#a9c98e",312,44,"好中球の浸潤"],
    ["M274 210 C367 199 393 97 517 80 C638 61 704 153 789 210 Z","#94c1dc",568,66,"単球・マクロファージの動員"],
  ];
  function caption(x,y,value) {
    const text = svgElement("text",{x,y,class:"cofactor-label","text-anchor":"middle"});
    text.textContent = value;
    return text;
  }
  for (const [d,fill] of phases) svg.append(svgElement("path",{d,fill,"fill-opacity":.65}));
  for (const [,,x,y,label] of phases) svg.append(caption(x,y,label));
  svg.append(svgElement("path",{d:"M53 210 H789 L778 203 M789 210 L778 217",fill:"none",stroke:"#23394a","stroke-width":2}));
  svg.append(caption(119,238,"秒〜分"), caption(350,238,"分"), caption(701,238,"時間〜日"));
  figure.append(svg);
  return figure;
}

function secretedPlaRoles(path) {
  const table = element("table","","organ-fuel-table");
  table.append(element("caption","講義図の分泌型PLA₂と作用場所"));
  const body = element("tbody");
  const roles = [
    ["IB・IIA","膵・腸管","spla2-ib-iia-digestion"],
    ["X・V","気道・2型免疫","spla2-airway-type2"],
    ["V・IIE・IID","脂肪組織と血管","spla2-fat-lipids"],
    ["IID","リンパ節の炎症収束","spla2-lymph-node"],
    ["III・X","精巣上体と受精","spla2-reproductive"],
    ["IIF","表皮のP-LPE生成","spla2-iif-plpe"],
    ["X・III","大腸と関連する脂質応答","spla2-epidermis-colon"],
    ["IIE","虚血周辺の神経","spla2-iie-neuron"],
    ["IIA・X・III・XIIA","小胞を用いた細胞間の応答","ev-splev-concept"],
  ];
  for (const [types,label,id] of roles) {
    const row = element("tr");
    const heading = element("th",types);
    heading.scope = "row";
    const detail = element("td");
    const link = element("a",label);
    link.href = "#" + stageRoute(path,path.steps.findIndex(step => step.id === id));
    detail.append(link);
    row.append(heading,detail);
    body.append(row);
  }
  table.append(body);
  return table;
}

function secretedPlaMap(path) {
  return structureBranchFigure(path, [
    ["literature-297523201",235,65,"PC（16:0/20:4）"],
    ["literature-4222942101",656,65,"PE（18:1/18:1）"],
    ["C00219",140,233,"アラキドン酸"],
    ["pubchem-460602",357,233,"1-パルミトイルLPC"],
    ["literature-4222942102",656,233,"1-オレオイルLPE"],
    ["C05965",140,402,"12(S)-HpETE"],
    ["literature-4222942103",656,402,"1-オレオイルLPA"],
    [null,354,401,"腫瘍関連マクロファージ"],
    ["C14777",140,571,"12(S)-HETE"],
    [null,443,570,"線維芽細胞と肥満細胞"],
    [null,692,570,"Th17の応答"],
    [null,140,724,"好中球の小胞取り込み"],
  ], [
    ["ev-spla2-pc","M226 114 L140 184",139,150,"sPLA₂"],
    ["ev-spla2-pc","M244 114 L357 184",338,150,"sPLA₂"],
    ["ev-xiia-pe","M656 114 V184",727,151,"sPLA₂-XIIA"],
    ["ev-platelet-hpete","M140 284 V354",188,320,"12-LOX"],
    ["ev-platelet-hete","M140 450 V523",179,490,"還元"],
    ["ev-lpe-lpa","M656 283 V353",745,320,"オートタキシン"],
    ["ev-x-lymphoma","M357 282 V376",433,336,"LPAと取り込み"],
    ["ev-iii-mast","M626 452 L443 550",555,511,"LPA₁を介す"],
    ["ev-xiia-th17","M657 452 L692 550",747,510,"LPA₂を介す"],
    ["ev-xiia-th17","M730 222 H815 V552 H752",775,457,"RORγt"],
    ["ev-iia-joint","M140 621 V701",191,665,"取り込み"],
  ], 760, 146);
}

function epidermalPlasmalogenMap(path) {
  return structureBranchFigure(path, [
    ["literature-2014190401",420,64,"プラスマローゲンPE（P-18:0/22:6）"],
    ["pubchem-42607470",232,234,"P-LPE（P-18:0）"],
    [null,420,228,"＋"],
    ["C06429",608,234,"DHA"],
  ], [
    ["spla2-iif-plpe","M420 119 V187",510,154,"IIF型PLA₂"],
  ],293,217,"表皮のプラスマローゲンPEの加水分解","-epidermal");
}

function matrixSynthesisMap(path) {
  if (path.id === "collagen-maturation") {
    return structureBranchFigure(path, [
      ["literature-1870251201",155,64,"Pro残基"], ["literature-1870251202",155,229,"4R-ヒドロキシPro"],
      ["literature-57768901",648,64,"Lys残基"], ["literature-57768902",648,229,"5R-ヒドロキシLys"],
      [null,392,302,"プロコラーゲン三重らせん"], [null,392,450,"細胞外のプロコラーゲン"],
      [null,392,591,"プロペプチドを失った分子"], ["literature-868808901",648,591,"アリシン残基"],
      ["literature-868808902",648,747,"初期架橋の例"], [null,392,742,"コラーゲン線維"],
    ], [
      ["coll-proline-4oh","M155 114 V181",208,149,"P4H"],
      ["coll-lysine-5oh","M648 114 V181",703,149,"PLOD"],
      ["coll-secretion","M174 274 L293 296",238,308,"らせん形成"],
      ["coll-secretion","M627 274 L493 296",560,308,"らせん形成"],
      ["coll-secretion","M392 322 V430",442,378,"分泌"],
      ["coll-propeptide-cleavage","M392 473 V568",486,516,"末端の切断"],
      ["coll-lysyl-oxidase","M504 590 H565",530,552,"LOX"],
      ["coll-imine-crosslink","M648 640 V697",701,672,"縮合"],
      ["coll-fibril","M392 614 V717",440,662,"自己会合"],
    ], 808, 150);
  }
  return structureBranchFigure(path, [
    ["C00029",420,62,"UDP-Glc"], ["C00167",420,218,"UDP-GlcA"],
    ["C00140",184,218,"GlcNAc鎖端"], ["C00043",184,62,"UDP-GlcNAc"],
    ["literature-1389101",184,386,"HA鎖端・β1→3"],
    ["literature-1389102",184,552,"HA鎖端・β1→4"],
    [null,184,711,"細胞外のヒアルロン酸"],
    ["C00190",631,218,"UDP-Xyl"], ["literature-2968147000",761,218,"Ser残基"],
    ["literature-2968147001",631,386,"Xyl–Ser"],
    ["literature-2968147002",631,552,"Gal–Xyl–Ser"],
    ["literature-2968147003",631,718,"Gal–Gal–Xyl–Ser"],
    ["literature-2968147004",631,884,"GlcA–Gal–Gal–Xyl–Ser"],
    [null,631,1029,"プロテオグリカン糖鎖"],
  ], [
    ["matrix-ugdh","M420 112 V171",471,145,"UGDH"],
    ["matrix-uxs","M490 213 H554",523,175,"UXS1"],
    ["ha-glca-extension","M184 269 V337",239,306,"HAS"],
    ["ha-glca-extension","M405 266 L247 352",343,299,"GlcA"],
    ["ha-glcnac-extension","M184 437 V504",239,474,"HAS"],
    ["ha-glcnac-extension","M116 67 H61 V500 H105",65,484,"GlcNAc"],
    ["ha-extrusion","M184 601 V685",245,649,"膜を通過"],
    ["gag-xyl-ser","M631 268 V337",683,304,"XYLT"],
    ["gag-first-gal","M631 437 V503",690,472,"B4GALT7"],
    ["gag-second-gal","M631 603 V670",690,640,"B3GALT6"],
    ["gag-linker-glca","M631 768 V835",690,803,"B3GAT3"],
    ["gag-chain-branches","M631 934 V1008",680,973,"伸長"],
  ], 1076, 145);
}

function proteoglycanBranchMap(path) {
  const figure = structureBranchFigure(path, [
    ["literature-1389101",208,80,"ヒアルロン酸"],
    ["literature-4541903",627,80,"ヘパラン硫酸のN-硫酸化の例"],
    ["literature-1284709102",145,225,"コンドロイチン4-硫酸"],
    ["literature-1284709104",413,225,"デルマタン4-硫酸"],
    ["literature-1769010402",696,225,"ケラタン硫酸"],
  ], [], 310, 190);
  const caption = element("figcaption", "構造断片を比べる。下の項目から結合や硫酸基の違いを確認できる。");
  figure.append(caption);
  return figure;
}

function nLinkedGlycanMap(path) {
  const states = [
    ["Dol–PP", 3, 9, 0, "Glc₃Man₉GlcNAc₂"],
    ["Asn", 3, 9, 0, "Glc₃Man₉GlcNAc₂"],
    ["Asn", 2, 9, 0, "Glc₂Man₉GlcNAc₂"],
    ["Asn", 1, 9, 0, "Glc₁Man₉GlcNAc₂"],
    ["Asn", 0, 9, 0, "Man₉GlcNAc₂"],
    ["Asn", 0, 5, 0, "Man₅GlcNAc₂"],
    ["Asn", 0, 5, 1, "GlcNAcMan₅GlcNAc₂"],
    ["Asn", 0, 3, 1, "GlcNAcMan₃GlcNAc₂"],
    ["Asn", 0, 3, 2, "GlcNAc₂Man₃GlcNAc₂"],
  ];
  const labels = ["Asnに転移", "Glcを1個外す", "Glcを1個外す", "最後のGlcを外す",
    "Manを4個外す", "GlcNAcを付ける", "Manを2個外す", "GlcNAcを付ける"];
  const interval = 130;
  const start = 83;
  const edges = path.steps.map((step, i) => {
    const y = start + interval * i;
    return [step.id, "M108 " + (y + 26) + " V" + (y + 104), 195, y + 75, labels[i]];
  });
  const figure = structureBranchFigure(path, [], edges, 1228, 0);
  const svg = figure.querySelector("svg");
  const palette = {gn: "#4893bf", man: "#57874e", glc: "#697ac5"};
  const symbol = (x, y, type) => {
    const style = {fill: palette[type], stroke: "#243747", "stroke-width": 1.5};
    if (type === "gn") return svgElement("rect", {x: x - 8, y: y - 8, width: 16, height: 16, ...style});
    return svgElement("circle", {cx: x, cy: y, r: 8, ...style});
  };
  const label = (x, y, value) => {
    const text = svgElement("text", {x, y, class: "cofactor-label", "text-anchor": "middle"});
    text.textContent = value;
    return text;
  };
  const bond = (x1, y1, x2, y2) => svgElement("line", {x1, y1, x2, y2, stroke: "#243747", "stroke-width": 1.5});
  for (const [index, [anchor, glucoses, mannoses, branches, name]] of states.entries()) {
    const y = start + interval * index;
    const group = svgElement("g", {"aria-label": anchor + " " + name});
    const nodes = [[204, y, "gn"], [245, y, "gn"], [286, y, "man"],
      [327, y - 19, "man"], [327, y + 19, "man"]];
    const connections = [[153, y, 204, y], [204, y, 245, y], [245, y, 286, y],
      [286, y, 327, y - 19], [286, y, 327, y + 19]];
    const extend = (fromX, fromY, toX, toY, type) => {
      connections.push([fromX, fromY, toX, toY]);
      nodes.push([toX, toY, type]);
    };
    if (mannoses >= 5) {
      extend(327, y + 19, 368, y + 7, "man");
      extend(327, y + 19, 368, y + 33, "man");
    }
    if (mannoses === 9) {
      extend(368, y + 7, 409, y + 7, "man");
      extend(368, y + 33, 409, y + 33, "man");
      extend(327, y - 19, 368, y - 19, "man");
      extend(368, y - 19, 409, y - 19, "man");
      for (let i = 0; i < glucoses; i++) extend(409 + i * 41, y - 19, 450 + i * 41, y - 19, "glc");
    }
    if (branches >= 1) extend(327, y - 19, 368, y - 19, "gn");
    if (branches === 2) extend(327, y + 19, 368, y + 19, "gn");
    group.append(...connections.map(args => bond(...args)), ...nodes.map(args => symbol(...args)),
      label(100, y + 5, anchor), label(658, y + 5, name));
    svg.append(group);
  }
  svg.append(label(100, 29, "小胞体"), label(655, 692, "ゴルジ体"),
    symbol(215, 1178, "glc"), label(277, 1183, "グルコース"),
    symbol(383, 1178, "man"), label(445, 1183, "マンノース"),
    symbol(552, 1178, "gn"), label(643, 1183, "GlcNAc"));
  figure.append(element("figcaption", "Dol–PPはドリコール二リン酸を示す。矢印から反応前後の構造式を確認できる。"));
  return figure;
}

function folateSulfurMap(path) {
  return structureBranchFigure(path, [
    ["C00504",124,94,"葉酸"],
    ["C00415",388,94,"ジヒドロ葉酸"],
    ["C00101",655,94,"THF"],
    ["C00143",655,283,"5,10-メチレンTHF"],
    ["C00445",331,457,"5,10-メテニルTHF"],
    ["C00440",655,457,"5-メチルTHF"],
    ["C00234",331,612,"10-ホルミルTHF"],
    ["C00073",655,632,"メチオニン"],
    ["C00019",655,810,"SAM"],
    ["C00021",359,810,"SAH"],
    ["C00155",359,972,"ホモシステイン"],
    ["C02291",359,1134,"シスタチオニン"],
    ["C00097",359,1298,"システイン"],
    ["C00109",655,1298,"2-オキソ酪酸"],
  ], [
    ["folate-first-reduction","M203 94 H308",260,62,"DHFR"],
    ["folate-thf-reduction","M470 94 H575",523,62,"DHFR"],
    ["folate-serine","M643 145 V230",568,182,"セリンから"],
    ["folate-glycine-cleavage","M671 145 V230",752,182,"グリシン開裂系"],
    ["folate-methenyl","M617 335 L385 404",470,363,"酸化"],
    ["folate-methyl","M655 335 V404",710,371,"MTHFR"],
    ["folate-formyl","M331 508 V559",390,543,"開環"],
    ["folate-formate","M655 46 V19 H45 V612 H251",117,373,"ギ酸から"],
    ["folate-methionine","M655 508 V579",711,550,"MTR"],
    ["folate-mat","M655 683 V757",711,722,"MAT"],
    ["folate-sam-transfer","M575 809 H439",508,776,"メチル基を供与"],
    ["folate-sah","M359 861 V919",425,901,"SAH加水分解"],
    ["folate-methionine","M285 974 H163 V688 H568 L603 659",213,658,"MTRで再メチル化"],
    ["sulfur-cbs","M359 1023 V1081",420,1058,"CBS"],
    ["sulfur-cth","M359 1185 V1245",417,1221,"CTH"],
    ["sulfur-cth","M425 1185 L604 1243",530,1197,"CTH"],
  ], 1370, 154, path.title, "", {
    depictions:{...window.folateCycleComparisonVectors, ...window.folateSulfurComparisonVectors},
  });
}

function ubiquitinProteasomeMap(path) {
  const thioester = "literature-3123558503";
  return structureBranchFigure(path, [
    ["literature-3123558501",134,69,"Ub末端 Gly76"], [thioester,420,69,"E1–S–Ub"], [thioester,706,69,"E2–S–Ub"],
    ["literature-2284290401",706,238,"標的Lys–Ub"], [null,420,238,"ポリユビキチン化した標的"],
    [null,134,238,"19Sに結合した標的"], [null,134,368,"脱ユビキチン化した標的"],
    ["literature-3123558501",420,368,"外れたUb鎖の末端"],
    ["literature-26964840",134,555,"20Sへ入ったポリペプチド（モデル）"],
    ["literature-2696484001",134,741,"切断後のペプチド断片"], ["literature-2696484002",420,741,"もう一方のペプチド断片"],
  ], [
    ["ub-e1","M214 69 H337",275,50,"ATPで活性化"],
    ["ub-e2","M500 69 H623",561,50,"E2へ転移"],
    ["ub-lys","M706 116 V184",756,154,"E3"],
    ["ub-linkages","M627 238 H548",577,219,"鎖の形成"],
    ["ub-19s-recognition","M302 238 H234",268,218,"19Sが認識"],
    ["ub-rpn11","M134 254 V348",218,302,"Rpn11が切断"],
    ["ub-rpn11","M134 314 H257 L337 356",326,313,"Ub鎖を外す"],
    ["ub-atpase","M134 387 V501",232,446,"ATPで20Sへ移送"],
    ["ub-20s","M134 602 V687",203,650,"βリングで切断"],
    ["ub-20s","M134 669 H256 L337 727",310,655,"ペプチド"],
  ],805,154);
}

function ubiquitinPhospholipidMap(path) {
  return structureBranchFigure(path, [
    ["C00346",141,68,"PEの頭部"], ["literature-3123558503",476,68,"E2–S–Ub"],
    ["literature-3604490201",340,244,"Ub–PEの結合部位"],
    ["literature-3123558501",127,432,"遊離Ubの末端"],
    ["C00346",391,432,"遊離PEの頭部"], [null,674,432,"液胞内で分解"],
  ], [
    ["ub-pe-attach","M141 114 V142 L340 170 V191",203,174,"Tul1が結合を助ける"],
    ["ub-pe-attach","M476 114 V142 L340 170 V191",511,174,"E2から転移"],
    ["ub-pe-release","M340 290 V324 L127 365 V378",194,321,"Doa4"],
    ["ub-pe-release","M340 324 L391 365 V378",446,351,"脱ユビキチン化"],
    ["ub-pe-vacuole","M424 244 H674 V413",552,227,"液胞の分解経路へ"],
  ],494,160);
}

function parkinUbiquitinationMap(path) {
  const thioester = "literature-3123558503";
  return structureBranchFigure(path, [
    [thioester,133,72,"E2–S–Ub"], [thioester,419,72,"Parkin–S–Ub"],
    ["literature-2284290401",705,72,"標的Lys–Ub"],
    [null,705,242,"TOMM20の修飾バンド"],
  ], [
    ["parkin-cys","M226 72 H322",274,52,"Cys431へ転移"],
    ["parkin-target","M512 72 H608",560,52,"標的へ転移"],
    ["parkin-ladder","M705 121 V226",623,177,"バンドで比較"],
  ],284,174);
}

function hifOxygenSensingMap(path) {
  return structureBranchFigure(path, [
    ["literature-1870251201",136,77,"HIF-1αのPro残基"], [null,420,77,"HIF-1α"],
    ["literature-122295101",704,77,"HIF-1αのAsn803"],
    ["literature-1870251202",136,243,"4R-ヒドロキシPro"], [null,420,243,"HIF-1αの蓄積"],
    ["literature-122295102",704,243,"3S-ヒドロキシAsn"],
    [null,136,375,"ユビキチン化したHIF-1α"], [null,704,375,"p300／CBPの結合が低下"],
    [null,136,515,"ペプチドに分解"], [null,420,515,"HREで標的遺伝子の転写を調節"],
  ], [
    ["hif-phd","M136 125 V188",218,164,"PHD ＋ O₂"],
    ["hif-stabilization","M420 94 V224",488,161,"低酸素"],
    ["hif-fih","M704 125 V188",777,163,"FIH ＋ O₂"],
    ["hif-vhl","M136 291 V353",209,329,"VHLが認識"],
    ["hif-fih","M704 291 V354",602,329,"共役因子の結合制御"],
    ["hif-degradation","M136 390 V494",222,447,"26Sで分解"],
    ["hif-transcription","M420 263 V495",553,408,"HIF-1β・p300／CBPと協働"],
  ],558,173);
}

function plantAminoAcidFamilyMap(path) {
  return structureBranchFigure(path, [
    ["C00049",220,65,"アスパラギン酸"], ["C00022",620,65,"ピルビン酸"],
    [null,220,190,"リシン・トレオニン・メチオニン"], [null,620,190,"バリン・ロイシン・イソロイシン"],
    [null,220,274,"コリスミ酸"], ["C00119",620,260,"PRPP"],
    [null,220,398,"フェニルアラニン・チロシン・トリプトファン"], [null,620,398,"ヒスチジン"],
  ], [
    ["plant-aa-aspartate-and-pyruvate","M220 117 V166",300,144,"アスパラギン酸系列"],
    ["plant-aa-aspartate-and-pyruvate","M620 117 V166",693,144,"分枝鎖アミノ酸"],
    ["plant-aa-chorismate-and-prpp","M220 294 V374",285,344,"芳香族アミノ酸"],
    ["plant-aa-chorismate-and-prpp","M620 311 V374",678,350,"ATPを利用"],
  ], 430, 155, "植物・微生物のアミノ酸合成", "-amino-acids");
}

function nitrogenFixationMap(path) {
  return structureBranchFigure(path, [
    [null,105,91,"大気中のN₂"], ["C00014",310,91,"アンモニア"],
    ["C00064",530,91,"グルタミン"], ["C00025",740,91,"グルタミン酸"],
  ], [
    ["nitrogenase-fixes-dinitrogen","M166 91 H238",200,33,"ニトロゲナーゼ"],
    ["nitrogen-assimilation-glutamate","M377 91 H460",419,33,"グルタミン合成"],
    ["nitrogen-assimilation-glutamate","M598 91 H672",635,33,"グルタミン酸合成"],
  ], 161, 125, "マメ科植物の根粒における窒素固定と同化", "-nitrogen");
}

function glucoseSensingMap(path) {
  return structureBranchFigure(path, [
    ["C00031",420,69], [null,126,177,"出芽酵母"], [null,420,177,"哺乳類の膵β細胞"], [null,713,177,"シロイヌナズナ"],
    [null,126,285,"糖輸送体の発現・cAMP応答"], [null,420,285,"インスリン分泌"], [null,713,285,"EIN3の安定性"],
  ], [
    ["glucose-nutrient-signal","M397 123 L126 160",246,124,"細胞外の糖を感知"],
    ["glucokinase-sensing","M420 123 V157",507,146,"グルコキナーゼ"],
    ["glucose-nutrient-signal","M443 123 L713 160",605,124,"糖による調節"],
    ["yeast-glucose-sensing","M126 196 V262",207,237,"Snf3・Rgt2・Gpr1"],
    ["concept-3","M420 196 V262",520,237,"ATP・膜電位・Ca²⁺"],
    ["plant-glucose-ein3","M713 196 V262",752,237,"HXK1"],
  ], 322, 163, "生物種によるグルコース感知の比較", "-glucose");
}

function organFuelComparison() {
  const section = element("section", "", "organ-fuel-comparison");
  const table = element("table", "", "organ-fuel-table");
  table.append(element("caption", "摂食後と絶食時の臓器の役割"));
  const head = element("thead");
  const columns = element("tr");
  for (const label of ["臓器", "摂食後", "絶食時"]) {
    const cell = element("th", label);
    cell.scope = "col";
    columns.append(cell);
  }
  head.append(columns);
  const body = element("tbody");
  const rows = [
    ["肝臓", "グルコースを取り込み、グリコーゲンや脂肪に回す。アミノ酸をタンパク質の合成やエネルギー代謝に使う。", "絶食初期はグリコーゲン分解が血糖維持を支える。乳酸・グリセロール・アラニンを糖新生に使い、できたグルコースを血液へ出す。脂肪酸からはケトン体も作る。", "neo"],
    ["骨格筋", "グルコースを取り込み、酸化するかグリコーゲンとして蓄える。", "筋グリコーゲンは主に筋内の解糖に使う。脂肪酸も利用し、乳酸やアラニンは肝へ渡る。", "glucose-alanine"],
    ["脂肪組織", "流入した脂肪酸を中性脂肪として貯蔵する。取り込んだグルコースの炭素も貯蔵に使う。", "中性脂肪を分解する。遊離脂肪酸は肝や筋などへ、グリセロールは糖新生に回る。", "lipid-digestion"],
    ["脳", "主にグルコースを使う。", "グルコースに加えて、絶食が長引くにつれてケトン体の利用が増える。", "ketone"],
    ["赤血球", "ミトコンドリアを持たず、解糖でATPを得て乳酸を放出する。", "グルコースを使い続け、放出する乳酸は糖新生の材料になる。", "lactate"],
    ["腎臓", "グルコースを利用する。", "腎皮質も糖新生を行い、長期絶食では血糖維持に寄与する。", "neo"],
  ];
  for (const [organ, fed, fasting, destination] of rows) {
    const row = element("tr");
    const label = element("th", organ);
    label.scope = "row";
    const route = element("a", byId.get(destination).title);
    route.href = "#" + destination;
    const fastingCell = element("td", fasting);
    fastingCell.append(element("br"), route);
    row.append(label, element("td", fed), fastingCell);
    body.append(row);
  }
  table.append(head, body);
  const notes = element("p", "講義図では、絶食に伴いインスリンと肝グリコーゲンが低下し、グルカゴン・血中遊離脂肪酸・ケトン体は上昇する。血糖は低下しつつ維持される。図は変化の傾向を示しており、臓器への配分や切り替わる時間は条件により異なる。");
  const carbon = element("p", "中性脂肪のグリセロールは3炭素のDHAPに変わって糖新生に入る。偶数鎖脂肪酸はβ酸化で2炭素のアセチルCoAを生じる。ヒトのクエン酸回路では流入した2炭素に対応するCO₂が生じ、糖新生に使うオキサロ酢酸は正味では増えない。絶食時の肝では、脂肪酸が糖新生に必要なエネルギーも供給する。");
  const routing = element("p", "グルコース6-リン酸は、グルコースにリン酸基が付いた形である。そのままでは細胞膜のグルコース輸送体を通れない。肝細胞ではグルコース6-ホスファターゼ（G6Pase）がリン酸基を外すため、遊離グルコースを血液へ送り出せる。骨格筋には血糖供給を担う型のG6Paseを使う経路がなく、筋グリコーゲン由来のグルコース6-リン酸は主に筋の解糖に入る。");
  const glucagon = element("p", "膵α細胞が分泌したグルカゴンは、血液を通って肝細胞膜のグルカゴン受容体に結合する。受容体は細胞内に信号を渡すGタンパク質のGsを活性化する。Gsがアデニル酸シクラーゼを刺激すると、この酵素がATPから環状AMP（cAMP）を作る。cAMPがcAMP依存性プロテインキナーゼ（PKA）を活性化する。PKAが下流の酵素にリン酸基を付けると、肝グリコーゲンの分解が進む。");
  const sources = element("p");
  sources.append(
    externalLink("肝臓と骨格筋で異なるグリコーゲンの使い方", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3331699/"),
    " / ",
    externalLink("グルカゴン受容体と肝臓の糖放出", "https://www.ncbi.nlm.nih.gov/books/NBK279127/"),
  );
  section.append(table, routing, glucagon, notes, carbon, sources);
  return section;
}

function cancerMetabolismMap(path) {
  return structureBranchFigure(path, [
    ["C00031",145,64,"グルコース"], ["C00064",437,64,"グルタミン"],
    ["C00074",145,248,"ホスホエノールピルビン酸"], ["C00025",437,248,"グルタミン酸"],
    ["C00022",145,432,"ピルビン酸"], ["C00026",437,432,"2-オキソグルタル酸"],
    ["C00186",145,616,"L-乳酸"],
    ["C00311",437,616,"イソクエン酸"], ["C01087",701,616,"(R)-2-ヒドロキシグルタル酸"],
    ["C00417",437,800,"cis-アコニット酸"],
    [null,701,811,"TET2・KDM4Cなどへの影響"],
    ["C00158",437,984,"クエン酸"], [null,437,1147,"アセチルCoA・脂質合成へ"],
  ], [
    ["concept-1","M145 113 V194",220,153,"好気的解糖"],
    ["cancer-gls","M437 113 V194",539,153,"グルタミナーゼ"],
    ["cancer-pkm2","M145 297 V378",211,337,"PKM2"],
    ["cancer-ldh","M145 481 V562",193,521,"LDH"],
    ["cancer-glud","M437 297 V378",518,337,"脱アミノ"],
    ["cancer-reductive-idh","M437 481 V562",334,518,"野生型IDH1／2"],
    ["concept-3","M475 481 L688 560",629,511,"変異IDH1／2"],
    ["cancer-2hg-effects","M701 665 V785",755,725,"2HG"],
    ["cancer-aco-dehydration","M437 665 V746",514,707,"脱水"],
    ["cancer-aco-hydration","M437 849 V930",514,891,"水和"],
    ["concept-2","M437 1033 V1119",540,1081,"脂肪酸の材料へ"],
  ],1180,176,path.title,"",{depictions:window.studyMetaboliteComparisonVectors});
}

function cancerCytosolicCarbonMap(path) {
  return structureBranchFigure(path, [
    ["C00158",208,65,"クエン酸（ミトコンドリア）"],
    ["C00149",620,65,"L-リンゴ酸（ミトコンドリア）"],
    ["C00158",208,230,"クエン酸（細胞質）"],
    ["C00149",620,230,"L-リンゴ酸（細胞質）"],
    ["C00024",101,420,"アセチルCoA"],
    ["C00036",300,420,"オキサロ酢酸"],
    ["C00022",530,420,"ピルビン酸"],
    ["C00005",732,420,"NADPH"],
  ], [
    ["cancer-citrate-export","M208 118 V178",275,149,"搬出"],
    ["cancer-malate-export","M620 118 V178",684,149,"搬出"],
    ["cancer-acly",{inputs:["M208 283 V333"],outputs:["M208 333 H101 V368","M208 333 H300 V368"]},
      208,315,"ATPクエン酸リアーゼ"],
    ["cancer-me1",{inputs:["M620 283 V333"],outputs:["M620 333 H530 V368","M620 333 H732 V368"]},
      620,315,"リンゴ酸酵素ME1"],
  ],490,160,"細胞質のアセチルCoAとNADPH","-cytosolic");
}

function cancerSerineMap(path) {
  return structureBranchFigure(path, [
    ["C00197",140,65,"3-ホスホグリセリン酸"],
    ["C03232",420,65,"3-ホスホヒドロキシピルビン酸"],
    ["C01005",700,65,"O-ホスホ-L-セリン"],
    ["C00065",700,266,"L-セリン"], ["C00037",420,266,"グリシン"],
    ["C00143",140,266,"5,10-メチレンTHF"],
  ], [
    ["cancer-phgdh","M230 65 H330",280,45,"PHGDH"],
    ["cancer-psat","M510 65 H610",560,45,"PSAT1"],
    ["cancer-psph","M700 114 V212",768,160,"PSPH"],
    ["cancer-ser-shmt","M610 266 H510",560,246,"SHMT"],
    ["cancer-ser-shmt","M659 214 L595 164 H220 L142 214",425,153,"葉酸への一炭素転移"],
  ],330,176,"セリン・グリシン合成","-serine");
}

function cancerFattyAcidMap(path) {
  return structureBranchFigure(path, [
    ["pubchem-5497163",130,74,"中性脂肪（血中）"],
    ["C00024",420,74,"アセチルCoA（細胞質）"],
    ["C13856",706,74,"モノアシルグリセロール（2-AG）"],
    ["C00712",130,248,"オレイン酸（細胞外）"],
    ["C00249",420,248,"パルミチン酸"],
    ["C00219",706,248,"アラキドン酸"],
    ["C00712",130,420,"オレイン酸（細胞内）"],
    ["literature-297523201",420,420,"中性脂肪・リン脂質（PCの例）"],
    ["C00584",706,420,"プロスタグランジンE₂"],
    ["pubchem-6419701",420,590,"LPA（パルミトイルLPAの例）"],
  ], [
    ["cancer-lpl","M130 127 V196",183,159,"LPL"],
    ["cancer-fatty-uptake","M130 301 V368",192,334,"取り込み"],
    ["cancer-fasn","M420 127 V196",480,159,"FASN"],
    ["cancer-magl","M706 127 V196",764,159,"MAGL"],
    ["cancer-lipid-assembly","M420 301 V368",495,334,"脂質合成"],
    ["cancer-lipid-assembly","M212 410 H335",270,393,"脂質への組込み"],
    ["cancer-pge2-route","M706 301 V368",772,334,"COX経路"],
    ["cancer-lpa-pool","M500 271 H565 V541 H504",630,504,"LPAとの関連",false,true],
  ], 650, 160, "脂肪酸の供給と脂質メディエーター", "-fatty-acids");
}

function cancerOncometaboliteMap(path) {
  return structureBranchFigure(path, [
    ["C00026",228,65,"2-オキソグルタル酸"],
    ["C01087",612,65,"(R)-2-ヒドロキシグルタル酸"],
    ["pubchem-102276",228,235,"DNAの5-メチルシトシン"],
    ["pubchem-440189",612,235,"DNAの5-ヒドロキシメチルシトシン"],
    ["pubchem-440121",228,400,"H3K9me3のリシン部分"],
    ["pubchem-193344",612,400,"H3K9me2のリシン部分"],
    ["literature-1870251201",228,565,"HIF-1αのプロリン部分"],
    ["literature-1870251202",612,565,"HIF-1αの4R-ヒドロキシプロリン部分"],
  ], [
    ["cancer-2hg-effects","M312 65 H528",420,46,"構造と作用の比較",false,true],
    ["cancer-tet2","M312 235 H528",420,214,"TET2"],
    ["cancer-kdm4c","M312 400 H528",420,379,"KDM4C"],
    ["cancer-phd-context","M312 565 H528",420,544,"PHD"],
  ],625,162,"2-ヒドロキシグルタル酸が作用する酵素","-oncometabolite");
}

function pyruvateAminoAcidsMap(path) {
  return structureBranchFigure(path, [
    ["C00188",408,68,"トレオニン"], ["C03508",122,235,"2-アミノ-3-オキソ酪酸"],
    ["C00037",407,420,"グリシン"], ["C00084",706,235,"アセトアルデヒド"],
    ["C00024",706,420,"アセチルCoA（ケト原性）"], ["C00143",697,608,"5,10-メチレンTHF"],
    ["C00065",407,624,"セリン"], ["C00041",115,624,"アラニン"],
    ["C00097",697,782,"システイン"], ["C00022",407,937,"ピルビン酸（糖原性）"],
  ], [
    ["small-aa-thr-tdh","M369 115 L122 168 V182",183,134,"TDH（ヒトでは偽遺伝子）"],
    ["small-aa-thr-aldolase","M448 115 L706 168 V182",624,138,"アルドラーゼ"],
    ["small-aa-thr-aldolase","M408 115 V366",500,253,"C–C開裂"],
    ["small-aa-thr-kbl","M122 283 V320 L341 379",176,357,"KBL（＋アセチルCoA）"],
    ["small-aa-acetaldehyde","M706 282 V366",785,328,"酢酸を経る"],
    ["small-aa-gcs","M482 420 H541 L697 555",628,492,"グリシン開裂系"],
    ["small-aa-shmt","M407 468 V570",489,523,"SHMT"],
    ["small-aa-serine","M407 672 V883",483,785,"脱水・脱アミノ"],
    ["small-aa-alt","M115 671 V832 L354 885",171,774,"ALT"],
    ["small-aa-cysteine","M697 831 V855 L459 897",602,919,"硫黄を外す"],
  ],1005,176);
}

function glutamateAminoAcidsMap(path) {
  const depictions = window.glutamateBackboneComparisonVectors;
  const marks = id => depictions?.[id]?.marks;
  const figure = structureBranchFigure(path, [
    ["C00062",127,64,"アルギニン"], ["C00148",411,64,"プロリン"], ["C00135",697,64,"ヒスチジン"],
    ["C00077",127,220,"オルニチン",marks("C00077")], ["C03912",411,220,"(S)-ピロリン5-カルボン酸"],
    ["C00785",697,220,"ウロカニン酸"], ["C01165",411,384,"グルタミン酸5-セミアルデヒド",marks("C01165")],
    ["C03680",697,384,"イミダゾロンプロピオン酸"], ["C00439",697,552,"FIGLU"],
    ["C00064",127,708,"グルタミン",marks("C00064")], ["C00025",411,708,"グルタミン酸",marks("C00025")],
    ["C00026",411,872,"2-オキソグルタル酸（糖原性）"],
  ], [
    ["glu-aa-arginase",{
      main:"M127 112 V167",
      partners:{compounds:["C00001","C00086"], point:[127,139], tangent:[0,1], normal:[-1,0],
        partnerSpread:17, partnerReach:37, labels:{C00001:"H₂O", C00086:"尿素"}},
    },218,141,"アルギナーゼ"],
    ["glu-aa-prodh","M411 112 V167",477,141,"PRODH"],
    ["glu-aa-hal",{
      main:"M697 112 V167",
      partners:{compounds:["C00014"], point:[697,137], tangent:[0,1], normal:[-1,0],
        partnerReach:40, labels:{C00014:"NH₄⁺"}},
    },760,141,"HAL"],
    ["glu-aa-oat","M127 268 V300 L336 368",188,324,"OAT"],
    ["glu-aa-p5c","M411 268 V331",486,303,"開環"],
    ["glu-aa-uroc","M697 268 V331",763,302,"水和"],
    ["glu-aa-amdhd","M697 432 V499",764,466,"開環"],
    ["glu-aa-aldh4","M411 432 V655",494,560,"ALDH4A1"],
    ["glu-aa-gls",{
      main:"M217 708 H320",
      partners:{compounds:["C00001","C00014"], point:[269,708], tangent:[1,0], normal:[0,1],
        partnerSpread:34, partnerReach:21, labels:{C00001:"H₂O", C00014:"NH₄⁺"}},
    },266,688,"グルタミナーゼ"],
    ["glu-aa-ftcd",{
      main:"M697 600 V626 L502 698",
      partners:{compounds:["C00101","C00664"], point:[650,643.4], tangent:[-.938,.346], normal:[.346,.938],
        partnerReach:41, partnerSpread:36, labels:{C00101:"THF", C00664:"5-ホルムイミノTHF"}},
    },628,626,"FTCD"],
    ["glu-aa-glud",{
      main:"M411 756 V819",
      partners:{compounds:["C00014"], point:[411,786], tangent:[0,1], normal:[1,0],
        labels:{C00014:"NH₄⁺"}},
    },307,786,"酸化的脱アミノ"],
  ],937,176,path.title,"",{depictions});
  figure.append(element("figcaption",
    "青緑はカルボキシ基の隣にあるα-アミノ基、橙は側鎖の窒素を示す。オルニチンは橙の窒素を2-オキソグルタル酸に渡す。グルタミンからは橙の窒素、グルタミン酸からは青緑の窒素が遊離する。色は登録構造内での位置を示す。"));
  return figure;
}

function isoleucineValineMap(path) {
  return structureBranchFigure(path, [
    ["C00407",210,68,"イソロイシン"], ["C00183",630,68,"バリン"],
    ["C00671",210,222,"(S)-3-メチル-2-オキソペンタン酸"], ["C00141",630,222,"3-メチル-2-オキソ酪酸"],
    ["C15980",210,376,"(S)-2-メチルブチリルCoA"], ["C00630",630,376,"イソブチリルCoA"],
    ["C03345",210,530,"チグリルCoA"], ["C03460",630,530,"メタクリリルCoA"],
    ["C04405",210,684,"3-ヒドロキシ-2-メチルブチリルCoA"], ["C06000",630,684,"3-ヒドロキシイソブチリルCoA"],
    ["C03344",210,838,"2-メチルアセトアセチルCoA"], ["C06001",630,838,"3-ヒドロキシイソ酪酸"],
    ["C00024",115,1011,"アセチルCoA（ケト原性）"], ["C06002",630,992,"メチルマロン酸セミアルデヒド"],
    ["C00100",414,1160,"プロピオニルCoA"],
    ["C00683",414,1314,"(S)-メチルマロニルCoA"], ["C01213",414,1468,"(R)-メチルマロニルCoA"],
    ["C00091",414,1622,"サクシニルCoA（糖原性）"],
  ], [
    ["ile-bcat","M210 116 V169",273,148,"BCAT"], ["val-bcat","M630 116 V169",693,148,"BCAT"],
    ["ile-bckdh","M210 270 V323",279,304,"BCKDH"], ["val-bckdh","M630 270 V323",699,304,"BCKDH"],
    ["ile-acadsb","M210 424 V477",284,456,"ACADSB"], ["val-acad8","M630 424 V477",693,456,"ACAD8"],
    ["ile-hydrate","M210 578 V631",279,608,"水和"], ["val-hydrate","M630 578 V631",699,608,"水和"],
    ["ile-hadh","M210 732 V785",286,765,"NAD⁺で酸化"], ["val-hibch","M630 732 V785",696,764,"HIBCH"],
    ["ile-thiolase","M210 886 V921 L115 949 V958",126,926,"チオラーゼ"],
    ["ile-thiolase","M210 921 L306 952 V1054 L414 1106",330,981,"プロピオニルCoAへ"],
    ["val-hibadh","M630 886 V939",699,918,"HIBADH"],
    ["val-aldh6a1","M630 1040 V1057 L414 1106",554,1110,"ALDH6A1"],
    ["bcaa-pcc","M414 1208 V1261",522,1241,"PCC（ビオチン）"],
    ["bcaa-mcee","M414 1362 V1415",518,1393,"MCEE"],
    ["bcaa-mmut","M414 1516 V1569",541,1548,"MMUT（ビタミンB₁₂）"],
  ],1690,200);
}

function leucineDegradationMap(path) {
  const figure = structureBranchFigure(path, [
    ["C00123",134,68,"ロイシン"], ["C00233",420,68,"α-ケトイソカプロン酸"],
    ["C02939",706,68,"イソバレリルCoA"], ["C03069",706,238,"3-メチルクロトニルCoA"],
    ["C03231",420,238,"3-メチルグルタコニルCoA"], ["C00356",134,238,"(S)-HMG-CoA"],
    ["C00164",134,425,"アセト酢酸"], ["C00024",420,425,"アセチルCoA"],
  ], [
    ["leu-bcat","M250 68 H304",274,50,"BCAT"],
    ["leu-bckdh","M536 68 H590",560,50,"BCKDH"],
    ["leu-ivd","M706 114 V184",766,155,"IVD"],
    ["leu-mcc","M590 238 H536",566,220,"MCC"],
    ["leu-auh","M304 238 H250",280,220,"AUH"],
    ["leu-hmgcl",{
      inputs:["M134 286 V338"],
      outputs:["M134 338 V371","M134 338 H420 V371"],
    },250,315,"HMG-CoAリアーゼ"],
  ],490,220,path.title,"",{depictions:window.leucineBackboneComparisonVectors});
  figure.append(element("figcaption",
    "アシルCoAでは共通する補酵素Aの部分を同じ向きと縮尺で描いた。硫黄原子につながる側を比べると、分解で変化する炭素鎖を追える。下段ではHMG-CoA一分子からアセト酢酸とアセチルCoAが一分子ずつ生じる。"));
  figure.dataset.courseDiagram = "";
  return figure;
}

function lysineDegradationMap(path) {
  return structureBranchFigure(path, [
    ["C00047",134,68,"リシン"], ["C00449",420,68,"サッカロピン"],
    ["C04076",706,68,"2-アミノアジピン酸6-セミアルデヒド"],
    ["C00956",706,238,"2-アミノアジピン酸"], ["C00322",420,238,"2-オキソアジピン酸"],
    ["C00527",134,238,"グルタリルCoA"], ["C02411",134,408,"グルタコニルCoA"],
    ["C00877",420,408,"クロトニルCoA"], ["C01144",706,408,"(S)-3-ヒドロキシブチリルCoA"],
    ["C00332",706,578,"アセトアセチルCoA"], ["C00356",420,578,"(S)-HMG-CoA"],
    ["C00164",270,760,"アセト酢酸"], ["C00024",570,760,"アセチルCoA"],
  ], [
    ["lys-lkr","M226 68 H322",274,50,"AASS・LKR"],
    ["lys-sdh","M512 68 H608",560,50,"AASS・SDH"],
    ["lys-aldh","M706 114 V184",775,155,"ALDH7A1"],
    ["lys-aadat","M614 238 H518",566,220,"AADAT"],
    ["lys-dhtkd1","M328 238 H232",280,220,"DHTKD1複合体"],
    ["lys-gcdh-oxidation","M134 284 V354",217,326,"GCDH・脱水素"],
    ["lys-gcdh-decarboxylation","M226 408 H322",274,390,"GCDH・脱炭酸"],
    ["lys-echs","M512 408 H608",560,390,"ECHS1"],
    ["lys-hadh","M706 454 V524",767,495,"HADH"],
    ["lys-hmgs","M614 578 H518",566,560,"HMG-CoA合成"],
    ["lys-hmgcl","M420 626 V657 L270 700 V706",281,668,"HMG-CoAリアーゼ"],
    ["lys-hmgcl","M420 657 L570 700 V706",549,668,"開裂"],
  ],827,170);
}

function hemeDegradationMap(path) {
  return structureBranchFigure(path, [
    ["C00032",280,69,"ヘムb"], ["C00500",280,225,"ビリベルジンIXα（緑色）"],
    ["C00486",280,390,"ビリルビン（非抱合型）"],
    ["C05787",642,390,"ビリルビンジグルクロニド"],
    ["C05790",280,558,"ウロビリノゲン"],
    ["C05793",140,737,"ステルコビリン（便）"], ["C05794",500,737,"ウロビリン（尿）"],
  ], [
    ["heme-ho","M280 118 V171",427,155,"開環（CO・鉄を放出）"],
    ["heme-blvra","M280 273 V337",406,312,"還元（NADPH）"],
    ["heme-ugt1a1","M388 370 H530",460,354,"肝で抱合"],
    ["heme-deconjugation","M533 405 H389",462,433,"胆汁で腸へ・脱抱合"],
    ["heme-urobilinogen","M280 440 V503",406,477,"腸内細菌による還元"],
    ["heme-stercobilin","M280 608 V632 H140 V683",153,670,"腸内で変換"],
    ["heme-urobilin","M280 608 V632 H500 V683",500,670,"再吸収・酸化"],
  ],809,204);
}

function insulinProcessingMap(path) {
  const figure = structureBranchFigure(path, [
    [null,232,48,"小胞体"], [null,232,98,"シグナル–B–RR–C–KR–A"],
    [null,232,213,"B–RR–C–KR–A"],
    [null,232,328,"S–S結合を持つプロインスリン"],
    [null,641,359,"ゴルジ体を経て分泌顆粒へ"],
    [null,232,448,"B–RR   ／   C–KR–A"],
    [null,232,565,"B   ／   C–KR–A"],
    [null,232,682,"B   ／   C–KR   ／   A"],
    [null,232,798,"B鎖・A鎖（S–Sで連結） ＋ Cペプチド"],
    [null,631,798,"β細胞から分泌"],
  ], [
    ["insulin-signal-cleavage","M232 121 V184",385,160,"シグナルを切り離す"],
    ["insulin-native-disulfides","M232 236 V300",405,275,"S–S結合を3本作る"],
    ["insulin-cut-bc","M232 353 V419",392,393,"B領域とC領域の境界を切る"],
    ["insulin-trim-b","M232 472 V536",374,510,"B鎖側からArgを2個外す"],
    ["insulin-cut-ca","M232 589 V653",392,627,"C領域とA領域の境界を切る"],
    ["insulin-trim-c","M232 706 V769",397,745,"C側からArgとLysを外す"],
    ["insulin-cosecretion","M432 799 H558",494,777,"共分泌"],
  ],847,0);
  figure.append(element("figcaption", "RRはArg–Arg、KRはLys–Argを示す。区切りの「／」は主鎖の切断を表す。A領域とB領域のS–S結合は残る。"));
  return figure;
}

function gpr30SignalingMap(path) {
  const container = element("div");
  container.append(structureBranchFigure(path, [
    [null,172,46,"CO₂ ＋ 水"], [null,172,149,"炭酸"], [null,172,252,"重炭酸イオン ＋ H⁺"],
    [null,172,373,"膜のGPR30"], [null,172,482,"Gq・イノシトールリン酸・Ca²⁺"],
    [null,614,46,"受容体と刺激の比較"], [null,537,196,"E₂の応答を検討"],
    [null,690,196,"培地成分を探索"], [null,613,299,"GPR30を発現する細胞で比較"],
    [null,613,412,"各生物種での応答"],
  ], [
    ["gpr30-carbonic-acid","M172 67 V128",233,101,"水和平衡",true],
    ["gpr30-bicarbonate-dissociation","M172 170 V231",233,204,"解離平衡",true],
    ["gpr30-acid-base-receptors","M172 274 V352",274,319,"イオンを感知する受容体"],
    ["gpr30-gq-response","M172 395 V461",256,431,"細胞内へ伝える"],
    ["gpr30-estradiol-comparison","M580 68 V101 H537 V175",473,140,"受容体間の比較"],
    ["gpr30-discovery","M648 68 V101 H690 V175",751,140,"成分ごとの比較"],
    ["gpr30-species","M613 319 V391",705,359,"重炭酸応答の保存"],
  ],520,0,"炭酸緩衝系とGPR30の細胞応答","-signal"));
  container.append(structureBranchFigure(path, [
    [null,197,48,"脳の微小血管"], [null,615,48,"クライオ電子顕微鏡"],
    [null,197,167,"壁細胞の発現とCa²⁺応答"], [null,615,167,"GPR30–Gq複合体"],
    [null,197,295,"血流の回復・組織障害"], [null,615,295,"重炭酸結合の候補ポケット"],
  ], [
    ["gpr30-vascular-location","M197 68 V145",315,111,"蛍光と細胞応答"],
    ["gpr30-reperfusion","M197 189 V273",324,230,"マウスの再灌流比較"],
    ["gpr30-structure-evidence","M615 68 V145",704,111,"複合体を解析"],
    ["gpr30-structure-evidence","M615 189 V273",726,230,"変異による応答を照合"],
  ],332,0,"脳微小血管での観察と結合部位の推定","-evidence"));
  return container;
}

function membraneTransportMap(path) {
  return structureBranchFigure(path, [
    ["C00031",220,65,"グルコース（腸管腔）"],
    ["C00031",220,230,"グルコース（小腸上皮細胞）"],
    ["C00031",220,395,"グルコース（間質・血液）"],
    [null,575,161,"側底膜"],
    [null,575,207,"細胞内の3 Na⁺ ＋ 間質側の2 K⁺"],
    [null,575,392,"間質側の3 Na⁺ ＋ 細胞内の2 K⁺"],
    [null,575,431,"Na⁺勾配を維持"],
  ], [
    ["intestine-glucose-transport","M220 119 V176",0,0,"SGLT1でNa⁺と共輸送"],
    ["intestine-glucose-transport","M220 286 V343",0,0,"GLUT2で放出"],
    ["intestine-glucose-transport",{
      main:"M575 222 V373",
      partners:{point:[575,253], tangent:[0,1], normal:[1,0], partnerReach:108,
        inputs:[{compound:"C00002",count:"1"},{compound:"C00001",count:"1"}],
        outputs:[{compound:"C00008",count:"1"},{compound:"C00009",count:"1"}]},
    },0,0,"Na⁺/K⁺ポンプ"],
  ],456,145,"小腸上皮のグルコースとイオンの輸送");
}

function receptorSignalingMap(path) {
  const container = element("div");
  container.append(structureBranchFigure(path, [
    [null,105,34,"リガンド"], [null,305,34,"インスリン"],
    [null,515,34,"TGF-β"], [null,725,34,"ステロイド"],
    [null,105,121,"活性化したGPCR"], [null,305,121,"リン酸化受容体"],
    [null,515,121,"活性化したTGF-β受容体"], [null,725,121,"核内受容体との複合体"],
    [null,105,223,"Gα–GTP"], [null,305,223,"リン酸化IRS-1"],
    [null,515,223,"リン酸化Smad2"], [null,725,223,"転写調節"],
    [null,305,309,"膜に動員されたPI3K"], [null,515,309,"Smad2・Smad4が核へ"],
    [null,305,395,"PI(3,4,5)P₃"],
  ], [
    ["receptor-gpcr-gdp-exchange","M105 47 V105",0,0,"GPCRに結合"],
    ["receptor-insulin-irs","M305 47 V105",0,0,"受容体が自己リン酸化"],
    ["receptor-tgfb-smad","M515 47 V105",0,0,"受容体を活性化"],
    ["receptor-nuclear-lipids","M725 47 V105",0,0,"核内受容体に結合"],
    ["receptor-gpcr-gdp-exchange","M105 134 V207",0,0,"GDPをGTPに交換"],
    ["receptor-insulin-irs","M305 134 V207",0,0,"IRS-1をリン酸化"],
    ["receptor-tgfb-smad","M515 134 V207",0,0,"Smad2をリン酸化"],
    ["receptor-nuclear-lipids","M725 134 V207",0,0,"DNA結合を介する"],
    ["receptor-insulin-irs","M305 236 V293",0,0,"PI3Kを膜へ動員"],
    ["receptor-tgfb-smad","M515 236 V293",0,0,"Smad4と複合体を作る"],
    ["receptor-pi3k",{
      main:"M305 322 V379",
      partners:{compounds:["C00002","C00008"], point:[305,346], tangent:[0,1], normal:[-1,0]},
    },420,355,"PI(4,5)P₂をリン酸化"],
  ],423,0,"受容体の活性化から細胞内応答へ","-receptors"));
  container.append(element("h3","Gタンパク質からの分岐"), structureBranchFigure(path, [
    [null,105,32,"Gαs–GTP"], [null,365,32,"Gαi–GTP"], [null,650,32,"Gαq–GTP"],
    [null,235,139,"アデニル酸シクラーゼの活性"], [null,650,139,"活性化したPLCβ"],
    ["C00002",235,217,"ATP"], ["pubchem-5497157",650,217,"PI(4,5)P₂"],
    ["C00575",235,353,"cAMP"], ["C01245",545,353,"IP₃（細胞質）"],
    ["chebi-75728",755,353,"DAG（細胞膜）"], [null,650,360,"＋"],
    [null,235,474,"活性化したPKA"], [null,545,474,"小胞体からのCa²⁺放出"],
    [null,650,565,"Ca²⁺依存性PKC"],
    [null,235,552,"リン酸化ホスホリラーゼキナーゼ"],
    [null,235,635,"グリコーゲン分解を促進"],
  ], [
    ["receptor-gs-gi","M105 45 V99 H187 V123",0,0,"活性化"],
    ["receptor-gs-gi",{main:"M365 45 V99 H283 V123",inhibition:true},0,0,"抑制"],
    ["receptor-gq-plc","M650 45 V123",0,0,"PLCβを活性化"],
    ["receptor-camp",{
      main:"M235 269 V301",
      partners:{compounds:["C00013"], point:[235,280], tangent:[0,1], normal:[1,0], partnerSpread:10},
    },136,289,"アデニル酸シクラーゼ"],
    ["plc-beta",{
      inputs:["M650 269 V284"],
      outputs:["M650 284 H545 V301","M650 284 H755 V301"],
      partners:{compounds:["C00001"], point:[650,278], tangent:[0,1], normal:[1,0], partnerSpread:12},
    },575,268,"PLCβ",false,false,"endocannabinoid"],
    ["receptor-pka-glycogen","M235 407 V458",0,0,"PKAを活性化"],
    ["receptor-gq-plc","M545 407 V458",0,0,"小胞体IP₃受容体に結合"],
    ["receptor-gq-plc",{
      inputs:["M545 487 V506 H650","M755 407 V506 H650"],
      outputs:["M650 506 V549"],
      eventLabelOnOutput:true,
    },0,0,"活性化"],
    ["receptor-pka-glycogen","M235 487 V536",0,0,"PKAがリン酸化"],
    ["receptor-pka-glycogen","M235 565 V619",0,0,"ホスホリラーゼを活性化"],
  ],665,132,"セカンドメッセンジャーと細胞内応答","-messengers"));
  return container;
}

function phosphoinositideCycleMap(path) {
  const compounds = [
    ["literature-297523204", "PI"],
    ["literature-1308303", "PI(3)P"],
    ["literature-1308301", "PI(4)P"],
    ["literature-1308305", "PI(5)P"],
    ["literature-1308334", "PI(3,4)P₂"],
    ["literature-1308335", "PI(3,5)P₂"],
    ["pubchem-5497157", "PI(4,5)P₂"],
    ["literature-1308302", "PI(3,4,5)P₃"],
  ];
  const receptor = "receptor-second-messengers";
  const groups = [
    ["PIから1か所をリン酸化", [[0,420,51],[1,158,218],[2,680,218]], [
      ["pip-vps34","M376 99 L164 169",223,126,"Vps34"],
      ["pip-mtm-pi3p","M228 177 L415 101",359,184,"ミオチューブラリン"],
      ["receptor-pi4k","M462 99 L673 169",614,126,"PI4K",false,false,receptor],
      ["pip-sac1","M618 176 L422 101",531,164,"Sac1"],
    ]],
    ["PI(3,5)P₂の5位と3位", [[1,158,51],[5,420,218],[3,680,51]], [
      ["pip-pikfyve","M167 100 L381 169",235,151,"PIKfyve"],
      ["pip-fig4","M422 166 L226 102",343,116,"FIG4"],
      ["pip-mtmr3","M465 168 L680 101",608,151,"MTMR3"],
    ]],
    ["PI(3,4)P₂の二つの脱リン酸化先", [[2,158,51],[4,420,218],[1,680,51]], [
      ["pip-class-ii","M166 101 L380 167",211,154,"クラスII PI3K"],
      ["pip-tpip","M421 165 L230 101",350,117,"TPIPα"],
      ["pip-inpp4","M465 169 L680 101",607,149,"INPP4"],
    ]],
    ["PI(4,5)P₂をつくる二つの枝", [[2,158,51],[6,420,218],[3,680,51]], [
      ["receptor-pip5k","M167 100 L381 169",237,155,"PIP5K",false,false,receptor],
      ["pip-ocrl","M422 166 L226 102",342,115,"OCRL"],
      ["pip-pip4k","M674 101 L463 169",605,154,"PIP4K-II"],
      ["pip-4-phosphatases","M453 154 L624 102",531,101,"4-ホスファターゼ"],
    ]],
    ["PI(3,4,5)P₃のリン酸化・脱リン酸化", [[6,158,51],[7,420,218],[4,680,51]], [
      ["receptor-pi3k","M167 100 L381 169",235,154,"クラスI PI3K",false,false,receptor],
      ["lipid-pten-hydrolysis","M422 166 L226 102",344,116,"PTEN",false,false,"lipid-signaling-and-messengers"],
      ["pip-ship","M465 168 L680 101",608,151,"SHIP"],
    ]],
  ];
  const container = element("div");
  groups.forEach(([label, nodes, edges], i) => {
    const molecules = nodes.map(([compound, x, y]) => {
      const [id, name] = compounds[compound];
      return [id, x, y, name];
    });
    container.append(element("h3", label),
      structureBranchFigure(path, molecules, edges, 281, 220, label, "-pip-" + i));
  });
  const unassigned = element("a", "講義図の酵素名が未指定の枝");
  unassigned.href = "#" + path.id + "/pip-unassigned";
  const note = element("p");
  note.append(unassigned);
  container.append(note);
  return container;
}

function proteinFoldingMap(path) {
  return structureBranchFigure(path, [
    [null,250,46,"アミノ酸の配列"], [null,250,155,"極性側鎖と疎水性側鎖"],
    [null,121,291,"αヘリックス"], [null,379,291,"βシート"], [null,250,415,"タンパク質の立体構造"],
    [null,633,46,"相同タンパク質の配列"], [null,633,155,"残基間の接触候補"],
    [null,633,291,"予測モデルと信頼度"], [null,633,359,"NFATにGFPを付けた生細胞"],
    [null,633,462,"核と細胞質での局在"],
  ], [
    ["protein-folding-side-chains","M250 65 V134",323,103,"側鎖を比べる"],
    ["protein-secondary-helix","M220 176 V199 H121 V271",189,239,"鎖内で結合"],
    ["protein-secondary-sheet","M280 176 V199 H379 V271",458,239,"鎖部分の間で結合"],
    ["protein-shape-examples","M121 312 V350 H234 V394",154,375,"全体の形を比べる"],
    ["protein-shape-examples","M379 312 V350 H266 V394",340,375,"全体の形を比べる"],
    ["protein-contact-covariation","M633 65 V134",710,103,"共変化を読む"],
    ["protein-alphafold","M633 177 V270",710,225,"予測結果を読む"],
    ["protein-nfat-visualization","M633 378 V439",704,414,"GFPで追う"],
  ],490,0,"折りたたみ・予測・細胞内の局在");
}

function proteinModificationsMap(path) {
  return structureBranchFigure(path, [
    [null,181,48,"官能基の付加"], [null,602,48,"糖鎖の付加"],
    [null,181,270,"脂質の付加"], [null,602,270,"ペプチドの付加"],
    [null,181,446,"限定分解"], [null,602,446,"ジスルフィド結合の形成"],
  ], [
    ["ptm-phosphorylation","M50 100 H83",210,105,"リン酸化　Serの酸素"],
    ["ptm-acetylation","M50 139 H83",210,144,"アセチル化　Lysの窒素"],
    ["ptm-methylation","M50 178 H83",210,183,"メチル化　Lysの窒素"],
    ["ptm-hydroxylation","M50 217 H83",210,222,"水酸化　Pro側鎖の炭素"],
    ["ptm-n-glycosylation","M449 100 H482",630,105,"N型　Asn側鎖の窒素"],
    ["ptm-o-glycosylation","M449 139 H482",630,144,"O型　Ser・Thr側鎖の酸素"],
    ["ptm-myristoylation","M50 323 H83",225,328,"ミリストイル化　N末端Gly"],
    ["ptm-farnesylation","M50 362 H83",225,367,"ファルネシル化　Cysの硫黄"],
    ["ptm-ubiquitination","M449 323 H482",644,328,"ユビキチン化　Gly末端とLys側鎖"],
    ["ptm-cleavage","M50 500 H83",205,505,"前駆体の一部を切り離す"],
    ["ptm-disulfide","M449 500 H482",641,505,"Cysの硫黄同士をつなぐ"],
  ],547,0,"翻訳後修飾の分類と結合位置");
}

function antitrypsinErPhagyMap(path) {
  const container = element("div");
  container.append(structureBranchFigure(path, [
    [null,200,44,"肝臓から血中へ分泌"], [null,200,143,"肺でエラスターゼを阻害"],
    [null,571,44,"肝小胞体のZ型タンパク質"], [null,571,143,"小胞体内に多量体が蓄積"],
    [null,399,265,"肺に届く阻害因子が不足"], [null,739,265,"肝細胞に封入体"],
    [null,399,359,"肺気腫　機能喪失"], [null,739,359,"肝障害　毒性の獲得"],
    [null,139,238,"小胞体残留"], [null,139,359,"講義に出てくる欠損症"],
  ], [
    ["atz-elastase","M200 63 V123",298,100,"肺に届く"],
    ["atz-polymer","M571 63 V123",671,100,"多量体形成"],
    ["atz-lung-loss","M548 163 V192 H399 V246",448,215,"分泌が減る"],
    ["atz-liver-gain","M595 163 V192 H739 V246",665,215,"肝内に残る"],
    ["atz-lung-loss","M399 284 V338",497,317,"エラスチン分解"],
    ["atz-liver-gain","M739 284 V338",685,317,"蓄積"],
    ["atz-er-retention-examples","M139 258 V338",211,298,"本来の機能が低下"],
  ],394,0,"α₁-アンチトリプシン欠損症の肺と肝臓","-organs"));
  const degradation = structureBranchFigure(path, [
    [null,414,40,"小胞体の一部・小胞体内の荷物"], [null,138,173,"二重膜で包む"],
    [null,414,173,"限界膜が内向きに陥入"], [null,691,173,"小胞体由来の小胞"],
    [null,138,291,"リソソームと融合"], [null,414,291,"取り込んだ成分を分解"],
    [null,691,291,"融合して荷物を渡す"],
    [null,268,333,"薬剤処置と対照"], [null,555,333,"肝障害や分解の個人差"],
    [null,268,418,"モデルマウスでの比較"], [null,555,418,"同じZ型の同胞での比較"],
  ], [
    ["er-phagy-macro","M383 58 V82 H138 V154",215,123,"マクロ型"],
    ["er-phagy-micro","M414 59 V154",490,123,"ミクロ型"],
    ["er-phagy-vesicular","M445 58 V82 H691 V154",752,123,"小胞経由"],
    ["er-phagy-macro","M138 194 V272",209,238,"包んだ成分"],
    ["er-phagy-micro","M414 194 V272",496,238,"内腔へ"],
    ["er-phagy-vesicular","M691 194 V272",752,238,"荷物移送"],
    ["atz-mouse-study","M268 348 V398",297,378,"測定"],
    ["atz-family-study","M555 348 V398",584,378,"測定"],
  ],447,0,"小胞体からリソソームへ至る3経路","-degradation");
  container.append(degradation);
  return container;
}

function proteinSortingMap(path) {
  const container = element("div");
  const destinations = structureBranchFigure(path, [
    [null,408,45,"細胞質のリボソームで合成開始"],
    [null,115,173,"ミトコンドリア"], [null,303,173,"ペルオキシソーム"],
    [null,509,173,"核"], [null,717,173,"小胞体"],
    [null,717,292,"ゴルジ体"], [null,560,418,"細胞膜・細胞外"], [null,738,418,"エンドソーム側"],
  ], [
    ["sorting-mitochondrion","M115 85 V153",191,123,"N末端シグナル"],
    ["sorting-peroxisome","M303 85 V153",354,123,"PTS1・PTS2"],
    ["sorting-nls-import","M509 85 V153",541,123,"NLS"],
    ["sorting-er-entry","M717 85 V153",643,123,"疎水性シグナル"],
    ["sorting-golgi","M717 190 V273",644,237,"小胞で移動"],
    ["sorting-er-return","M770 282 H809 V173 H745",778,249,"回収"],
    ["sorting-golgi","M698 309 V341 H560 V399",629,371,"分泌経路"],
    ["sorting-golgi","M735 309 V399",777,371,"選別"],
  ],447,0,"細胞内のタンパク質の振り分け","-compartments");
  destinations.querySelector("defs").after(svgElement("path", {
    d:"M408 60 V85 M115 85 H717",fill:"none",stroke:"#23394a","stroke-width":1.6,
  }));
  container.append(destinations);
  const nuclear = structureBranchFigure(path, [
    [null,410,38,"核"], [null,410,286,"核膜孔"], [null,410,540,"細胞質"],
    [null,139,490,"輸入荷物（NLS）"], [null,139,397,"荷物–インポーチン"],
    [null,139,208,"荷物–インポーチン"], [null,139,105,"核内に荷物を放出"],
    [null,580,105,"輸出荷物（NES）"], [null,580,208,"エクスポーチン＋荷物＋Ran–GTP"],
    [null,580,397,"エクスポーチン＋荷物＋Ran–GTP"], [null,580,490,"細胞質に荷物を放出"],
    [null,410,103,"Ran–GTP"], [null,410,210,"Ran–GDP"], [null,410,465,"Ran–GDP"],
  ], [
    ["sorting-nls-import","M139 473 V418",189,446,"荷物を結合"],
    ["sorting-nls-import","M139 381 V229",207,307,"核膜孔を通る"],
    ["sorting-import-release","M139 190 V126",207,160,"Ran–GTPを結合"],
    ["sorting-import-release","M119 179 H48 V381 H106",76,344,"戻る"],
    ["sorting-nes-export","M580 122 V189",646,152,"三者が結合"],
    ["sorting-nes-export","M580 228 V375",638,307,"核膜孔を通る"],
    ["sorting-ran-hydrolysis","M580 414 V471",674,444,"GTPを加水分解"],
    ["sorting-nes-export","M616 470 H787 V178 H622",719,344,"受容体が戻る"],
    ["sorting-ran-exchange","M410 446 V322 M410 264 V228",461,375,"核へ戻る"],
    ["sorting-ran-exchange","M410 189 V124",353,158,"GEFが交換"],
  ],567,0,"核内輸送と核外輸送","-nuclear");
  const drawing = nuclear.querySelector("svg");
  drawing.querySelector("defs").after(svgElement("rect", {x:37,y:270,width:766,height:48,fill:"#e3eef4"}));
  nuclear.append(element("figcaption", "核ではRan–GTPが多く、細胞質ではRanのGTP加水分解が進む。核膜孔の図は縮尺不同である。"));
  container.append(nuclear);
  return container;
}

function erProteinEntryMap(path) {
  return structureBranchFigure(path, [
    [null,330,42,"細胞質のリボソームから新生鎖が現れる"], [null,330,132,"SRPが結合したリボソーム"],
    [null,330,222,"小胞体膜のSec61に結合したリボソーム"], [null,221,330,"小胞体内腔へ進む鎖"],
    [null,448,330,"膜に組み込まれた鎖"], [null,706,330,"膜透過装置の分類"],
    [null,221,420,"シグナルが切り離された鎖"], [null,106,550,"ゴルジ体へ進む"],
    [null,331,550,"小胞体ストレス応答"],
  ], [
    ["er-srp-recognition","M330 57 V110",427,88,"シグナル認識"],
    ["er-srp-receptor","M330 147 V200",437,178,"SRP受容体を介す"],
    ["er-soluble-translocation","M305 237 V263 H221 V309",151,290,"膜透過"],
    ["er-membrane-insertion","M348 237 V263 H448 V309",527,290,"側方に挿入"],
    ["er-translocon-classes","M498 222 H706 V309",637,210,"構造を比較"],
    ["er-signal-cleavage","M221 347 V398",341,375,"シグナル切断"],
    ["er-folded-cargo","M200 438 V461 H106 V529",188,493,"正常な折りたたみ"],
    ["er-unfolded-response","M242 438 V461 H331 V529",412,493,"折りたたみ不良"],
  ],585,0);
}

function vesicleTransportMap(path) {
  return structureBranchFigure(path, [
    [null,250,42,"小胞体膜・荷物受容体"], [null,250,132,"被覆されたCOPII小胞"],
    [null,250,222,"被覆が外れた小胞"], [null,250,312,"標的膜の近くまで移動"],
    [null,250,402,"標的膜に係留された小胞"], [null,250,492,"２枚の膜をつなぐSNARE"],
    [null,250,582,"１枚の膜に集まったSNARE"], [null,250,672,"再利用できるSNARE"],
    [null,661,438,"輸送区間ごとのSNARE"], [null,551,561,"哺乳類"], [null,760,561,"出芽酵母"],
  ], [
    ["vesicle-bud","M250 57 V110",318,88,"(1) 出芽"],
    ["vesicle-uncoat","M250 147 V200",356,178,"GTP加水分解"],
    ["vesicle-motion","M250 237 V290",318,268,"(2) 移動"],
    ["vesicle-tether","M250 327 V380",318,358,"(3) 係留"],
    ["vesicle-dock","M250 417 V470",348,448,"(4) ドッキング"],
    ["vesicle-fuse","M250 507 V560",318,538,"(5) 融合"],
    ["vesicle-nsf","M250 597 V650",356,628,"ATP加水分解"],
    ["vesicle-mammalian-snares","M638 454 V478 H551 V538",610,512,"組み合わせ"],
    ["vesicle-yeast-snares","M684 454 V478 H760 V538",702,512,"組み合わせ"],
  ],705,0);
}

function endocyticCargoMap(path) {
  const figure = structureBranchFigure(path, [
    [null,145,62,"トランスフェリン／受容体"], [null,420,62,"LDL／LDL受容体"],
    [null,703,62,"EGF／EGF受容体"],
    [null,703,153,"Ubが付いた受容体"],
    [null,145,246,"初期エンドソーム"], [null,420,246,"初期エンドソーム"],
    [null,703,246,"初期エンドソーム"],
    [null,56,386,"鉄は細胞質へ"], [null,195,386,"受容体と共に戻る"],
    [null,338,386,"受容体は戻る"], [null,475,386,"LDL粒子は残る"],
    [null,703,352,"選別中のEGF受容体"],
    [null,475,534,"リソソーム"], [null,703,470,"多胞体の内腔小胞"],
    [null,475,636,"遊離コレステロール"], [null,703,578,"リソソーム"],
    [null,703,684,"EGFと受容体を分解"],
  ], [
    ["endocytosis-tfr-fate","M145 81 V225",193,159,"取り込む"],
    ["endocytosis-tfr-fate","M145 265 V299 H56 V364",102,333,"受渡し"],
    ["endocytosis-tfr-fate","M145 265 V299 H195 V364",237,334,"再利用"],
    ["endocytosis-ldlr-fate","M420 81 V225",470,159,"取り込む"],
    ["endocytosis-ldlr-fate","M420 265 V299 H338 V364",379,333,"再利用"],
    ["endocytosis-ldlr-fate","M420 265 V299 H475 V364",507,333,"解離"],
    ["endocytosis-ldlr-fate","M475 405 V512",527,461,"粒子を運ぶ"],
    ["endocytosis-ldlr-fate","M475 553 V614",539,587,"加水分解"],
    ["endocytosis-egfr-ub","M703 80 V131",755,112,"Ubを付加"],
    ["endocytosis-egfr-entry","M703 171 V224",752,205,"取り込む"],
    ["endocytosis-egfr-deub","M703 266 V329",755,302,"Ubを外す"],
    ["endocytosis-egfr-mvb","M703 371 V448",766,412,"内側に入る"],
    ["endocytosis-egfr-lysosome","M703 489 V556",741,529,"融合"],
    ["endocytosis-egfr-lysosome","M703 597 V662",741,631,"分解"],
  ],721,0);
  figure.append(element("figcaption", "Ubはユビキチンを示す。受容体と、受容体が運ぶ分子の行き先を区別して読む。"));
  return figure;
}

function cellularIronMap(path) {
  const container = element("div");
  container.append(structureBranchFigure(path, [
    [null,220,48,"細胞外  pH 7.4"], [null,220,93,"トランスフェリン–Fe³⁺"],
    [null,622,93,"アポトランスフェリン ＋ TfR1"],
    [null,220,216,"Fe³⁺を積んだ複合体"],
    [null,622,216,"初期エンドソーム  pH 5–6"],
    ["literature-1622799601",220,364,"トランスフェリンから離れたFe³⁺"],
    [null,622,364,"アポトランスフェリン–TfR1"],
    ["C14818",220,528,"エンドソーム内のFe²⁺"],
    ["C14818",220,713,"細胞質のFe²⁺"],
    ["literature-1622799601",610,713,"フェリチン内のFe³⁺"],
    [null,610,855,"フェリチンの鉱物コア"],
  ], [
    ["iron-tfr-uptake","M220 112 V192",324,154,"TfR1で取り込む"],
    ["iron-acid-release","M220 235 V308",347,280,"酸性で鉄が離れる"],
    ["iron-acid-release","M220 235 V246 H622 V340",496,273,"受容体には結合したまま"],
    ["iron-tfr-recycle","M645 337 V315 H784 V141 H622 V116",672,163,"細胞表面へ戻る"],
    ["iron-steap3","M220 414 V470",294,448,"STEAP3"],
    ["iron-dmt1","M220 580 V655",282,619,"DMT1"],
    ["iron-ferritin-oxidation","M313 713 H528",420,691,"H鎖で酸化"],
    ["iron-ferritin-storage","M610 765 V832",704,807,"貯蔵"],
    ["iron-ferritin-storage","M610 876 V904 H220 V771",414,888,"分解に伴い鉄を再利用"],
  ],929,96,"鉄を取り込み、貯蔵する","-transport"), structureBranchFigure(path, [
    [null,218,48,"鉄が少ない"], [null,622,48,"鉄が多い"],
    [null,218,142,"IRPがmRNAのIREに結合"], [null,622,142,"IREへのIRPの結合が減る"],
    [null,218,248,"フェリチンの翻訳を抑制"], [null,622,248,"フェリチンの翻訳が進む"],
  ], [
    ["iron-ire","M218 67 V118",291,101,"IRP–IRE"],
    ["iron-ire","M622 67 V118",691,101,"IRP–IRE"],
    ["iron-ire","M218 161 V222",294,195,"翻訳開始"],
    ["iron-ire","M622 161 V222",694,195,"翻訳開始"],
  ],273,0,"鉄量に応じたフェリチンの翻訳調節","-ire"));
  return container;
}

function hemeBiosynthesisMap(path) {
  return structureBranchFigure(path, [
    ["C00037",220,68,"グリシン"], ["C00091",550,68,"サクシニルCoA"],
    ["C00430",380,229,"5-アミノレブリン酸（ALA）"],
    ["C00931",380,389,"ポルフォビリノーゲン"],
    ["C01024",380,549,"ヒドロキシメチルビラン"],
    ["C01051",380,709,"ウロポルフィリノーゲンIII"],
    ["C03263",380,869,"コプロポルフィリノーゲンIII"],
    ["C01079",380,1029,"プロトポルフィリノーゲンIX"],
    ["C02191",380,1189,"プロトポルフィリンIX"],
    ["C00032",380,1349,"ヘムb"],
  ], [
    ["heme-alas","M220 116 V132 L380 162 V177",469,147,"ALAS（ミトコンドリア）"],
    ["heme-alas","M550 116 V130 L380 162 V177",650,124,"縮合（PLP）"],
    ["heme-alad","M380 277 V336",524,312,"ALAD（細胞質・ALA 2分子）"],
    ["heme-hmbs","M380 437 V496",534,472,"HMBS（環4個を連結）"],
    ["heme-uros","M380 597 V656",521,632,"UROS（環Dの反転・環化）"],
    ["heme-urod","M380 757 V816",514,792,"UROD（脱炭酸4回）"],
    ["heme-cpox","M380 917 V976",528,952,"CPOX（ミトコンドリア）"],
    ["heme-ppox","M380 1077 V1136",481,1112,"PPOX（酸化）"],
    ["heme-fech","M380 1237 V1296",505,1272,"FECH（Fe²⁺を挿入）"],
  ],1418,218);
}

function tryptophanDegradationMap(path) {
  return structureBranchFigure(path, [
    ["C00078",300,65,"トリプトファン"], ["C02700",300,218,"N-ホルミルキヌレニン"],
    ["C00328",300,371,"キヌレニン"], ["C03227",300,524,"3-ヒドロキシキヌレニン"],
    ["C00632",300,677,"3-ヒドロキシアントラニル酸"], ["C00041",660,677,"アラニン（糖原性）"],
    ["C04409",300,830,"2-アミノ-3-カルボキシムコン酸セミアルデヒド"],
    ["C03722",660,830,"キノリン酸"], ["C03824",300,990,"2-アミノムコン酸セミアルデヒド"],
    ["C00003",660,990,"NAD⁺"], ["C02220",300,1150,"2-アミノムコン酸"],
    ["C00006",660,1150,"NADP⁺"], ["C00322",300,1310,"2-オキソアジピン酸"],
    ["C00164",300,1470,"アセト酢酸（ケト原性）"],
  ], [
    ["trp-tdo","M300 113 V165",421,149,"(1) 酸素化と開環"],
    ["trp-afmid","M300 266 V318",425,302,"(2) ホルミル基を外す"],
    ["trp-kmo","M300 419 V471",409,455,"(3) 3位を水酸化"],
    ["trp-kynu","M300 572 V624",405,608,"(4) 加水分解"],
    ["trp-kynu","M300 582 H660 V624",564,608,"アラニンを放出"],
    ["trp-haao","M300 725 V777",425,762,"(5) 芳香環を開く"],
    ["trp-quinolinate","M403 825 H555",482,811,"環化"],
    ["trp-acmsd","M300 878 V937",398,914,"(6) 脱炭酸"],
    ["trp-aldh8a1","M300 1038 V1097",395,1075,"(7) 酸化"],
    ["trp-oxoadipate","M300 1198 V1257",455,1235,"(8–9) 水の付加・脱アミノ"],
    ["trp-acetoacetate","M300 1358 V1417",475,1396,"(10–16) リシン分解と合流"],
    ["trp-nad-branch","M660 878 V937",742,914,"NAD⁺合成へ"],
    ["trp-nad-branch","M660 1038 V1097",743,1075,"リン酸化"],
  ],1536,190);
}

function tryptophanKetogenicMap() {
  const lysine = data.pathways.find((path) => path.id === "lysine-degradation");
  return structureBranchFigure(lysine, [
    ["C00322",134,68,"2-オキソアジピン酸"],
    ["C00527",420,68,"グルタリルCoA"],
    ["C02411",706,68,"グルタコニルCoA"],
    ["C00877",706,238,"クロトニルCoA"],
    ["C01144",420,238,"3-ヒドロキシブチリルCoA"],
    ["C00332",134,238,"アセトアセチルCoA"],
    ["C00356",134,406,"HMG-CoA"],
    ["C00164",420,406,"アセト酢酸"],
    ["C00024",706,406,"アセチルCoA"],
  ], [
    ["lys-dhtkd1","M226 68 H322",274,48,"(10) −CO₂"],
    ["lys-gcdh-oxidation","M512 68 H608",561,48,"(11) 脱水素"],
    ["lys-gcdh-decarboxylation","M706 114 V184",760,157,"(12) −CO₂"],
    ["lys-echs","M614 238 H518",566,215,"(13) 水和"],
    ["lys-hadh","M328 238 H232",280,215,"(14) 酸化"],
    ["lys-hmgs","M134 285 V352",206,326,"(15) 縮合"],
    ["lys-hmgcl","M226 406 H322",274,433,"(16) 開裂"],
    ["lys-hmgcl","M249 406 V344 H706 V352",514,329,"アセチルCoAも生成"],
  ],473,170,"トリプトファンとリシンに共通するケト原性の下流分岐","-trp-ketogenic");
}

function asparagineMap(path) {
  return structureBranchFigure(path, [
    ["C00036",410,65,"オキサロ酢酸"], ["C00049",410,249,"アスパラギン酸"],
    ["C00152",410,433,"アスパラギン"],
  ], [
    ["asn-ast","M360 111 V195",251,160,"アミノ基を受け取る"],
    ["asn-ast","M460 197 V114",572,156,"アミノ基を渡す"],
    ["asn-asns","M360 295 V379",228,344,"合成（ATP・グルタミン）"],
    ["asn-asparaginase","M460 381 V297",604,342,"加水分解（NH₃を放出）"],
  ],505,208);
}

function ureaNitrogenMarks(compound) {
  return window.ureaNitrogenSites?.[compound]?.map((point, index) =>
    [...point, compound === "C03406" && index === 1 ? "gap" : "donor"]);
}

function ureaCycleMap(path) {
  const figure = reactionCycleFigure(path, [
    ["C00077", "オルニチン"], ["C00327", "シトルリン"],
    ["C03406", "アルギニノコハク酸"], ["C00062", "アルギニン"],
  ], [
    ["R01398-2", "OTC・ミトコンドリア"], ["R01954-3", "ASS1・細胞質"],
    ["R01086-4", "ASL・細胞質"], ["R00551-5", "アルギナーゼ・細胞質"],
  ]);
  if (window.ureaNitrogenSites) {
    figure.append(lectureText("figcaption", "橙はアンモニウムから入り、青緑はアスパラギン酸から入る窒素を示す。アルギニンでは、尿素に入る二つの窒素を橙で示す。", "subtle"));
  }
  return figure;
}

function ureaFindingsTable() {
  const table = element("table", "", "organ-fuel-table urea-findings-table");
  table.append(element("caption", "欠損箇所と検査所見"));
  const header = element("tr");
  for (const title of ["欠損・疾患", "遺伝形式", "講義で着目する所見"]) {
    const cell = element("th", title);
    cell.scope = "col";
    header.append(cell);
  }
  const head = element("thead");
  head.append(header);
  table.append(head);
  const body = element("tbody");
  const rows = [
    ["R00149-1","CPS1欠損","常染色体潜性","血中シトルリン低値、尿中オロト酸低値または正常。重症型では新生児期から哺乳不良や傾眠がみられる。"],
    ["R01398-2","OTC欠損","X連鎖","血中シトルリン低値、尿中オロト酸高値。発症時期や重症度には個人差がある。"],
    ["R01954-3","ASS1欠損（シトルリン血症I型）","常染色体潜性","血中シトルリン高値、アルギニン低値。講義例では尿中オロト酸高値。新生児マススクリーニングの対象。"],
    ["R01086-4","ASL欠損","常染色体潜性","血中・尿中アルギニノコハク酸の増加。講義例では血中アルギニン低値、尿中オロト酸高値。肝腫大や肝機能障害を伴うことがある。"],
    ["R00551-5","ARG1欠損","常染色体潜性","血中アルギニン高値。乳児期以降の発達の遅れや痙性がみられることがある。"],
    ["urea-nags","NAGS欠損","常染色体潜性","CPS1欠損と似て血中シトルリンは低値、尿中オロト酸は低値または正常。"],
    ["urea-membrane-exchange","HHH症候群（SLC25A15）","常染色体潜性","高オルニチン血症、高アンモニア血症、ホモシトルリン尿症。"],
    ["urea-dibasic-transport","リジン尿性タンパク不耐症（SLC7A7）","常染色体潜性","アルギニン・オルニチン・リシンは血中で低値、尿中で増加。肝脾腫や消化器症状のほか、骨・腎・免疫の合併症も講義で扱う。"],
  ];
  for (const [step, label, inheritance, findings] of rows) {
    const row = element("tr");
    const name = element("th");
    name.scope = "row";
    const link = element("a", label);
    link.href = "#urea/" + step;
    name.append(link);
    row.append(name, element("td", inheritance), element("td", findings));
    body.append(row);
  }
  table.append(body);
  return table;
}

function ureaClinicalContext() {
  const section = element("section");
  section.append(
    element("h3", "窒素処理の低下が脳に及ぼす影響"),
    lectureFlow(["肝臓と脳を結ぶアンモニアの変化", "肝で尿素に変える流れが低下", "血中アンモニアが増加", "脳の細胞がアンモニアを取り込みグルタミンが増える", "高濃度では脳の機能を損なう"]),
    element("p", "アンモニアが血中に増えると、脳ではアストロサイトがアンモニアをグルタミンに取り込む。過剰な蓄積は細胞の浸透圧や神経系の働きに影響し、傾眠や意識の変化などにつながる。肝で窒素処理を回復できれば、アンモニアによる脳への負荷も減ると考えられる。"),
    lectureComparison("代謝物の不足と蓄積で異なる補充方針", [
      ["ARG1欠損", "アルギニンを分解する出口が細くなり、アルギニンが蓄積する", "アルギニンの補充は禁忌"],
      ["オルニチンの輸送障害", "血中オルニチンは多くても、ミトコンドリア基質への供給は乏しい", "血中とミトコンドリアを区別し、輸送を介さず下流に入るシトルリンを考える"],
    ]),
    element("p", "オルニチン輸送障害では、オルニチン補充で症状が改善した小規模な症例報告がある一方、ほかの報告も含めると結果は一致しない。現在の標準的な補充にはシトルリンが用いられる。基質を増やせばすべての欠損で反応が改善するとは限らず、欠損が酵素なのか、膜を越える輸送なのかを分けて考える。"),
  );
  const sources = element("ul");
  for (const [title, url] of [
    ["尿素回路異常症と高アンモニア血症", "https://www.ncbi.nlm.nih.gov/books/NBK1217/"],
    ["ARG1欠損の病態と支持療法", "https://www.ncbi.nlm.nih.gov/books/NBK1159/"],
    ["オルニチン輸送障害と補充の考え方", "https://www.ncbi.nlm.nih.gov/books/NBK97260/"],
    ["オルニチン補充の報告の比較", "https://doi.org/10.1186/s13023-015-0242-9"],
  ]) {
    const item = element("li");
    item.append(externalLink(title, url));
    sources.append(item);
  }
  section.append(sources);
  return section;
}

function ureaAlternateRoutesMap(path) {
  return structureBranchFigure(path, [
    [null,420,24,"OTC欠損時に増えうるピリミジン合成側の流れ"],
    ["C00169",100,100], ["C00438",304,100,"カルバモイルアスパラギン酸"],
    ["C00337",515,100,"ジヒドロオロト酸"], ["C00295",733,100],
    [null,420,207,"フェニル酪酸を介する窒素排泄経路"],
    ["pubchem-4775",100,283], ["pubchem-999",304,283], ["C00582",515,283,"フェニルアセチルCoA"],
    ["C04148",733,283,"フェニルアセチルグルタミン"],
  ], [
    ["urea-otc-orotate","M165 111 H233",199,168,"アスパラギン酸を付加"],
    ["urea-otc-orotate","M369 111 H444",407,168,"閉環"],
    ["urea-otc-orotate","M581 111 H662",621,168,"酸化"],
    ["urea-phenylbutyrate","M165 294 H233",198,354,"β酸化"],
    ["urea-phenylbutyrate","M369 294 H444",408,354,"CoAで活性化"],
    ["urea-phenylacetylglutamine","M581 294 H662",630,354,"L-グルタミンを抱合"],
  ], 376, 138, "尿素サイクルとオロト酸・窒素排泄", "-urea-related");
}

function nitrogenCirculationMap(path) {
  const figure = structureBranchFigure(path, [
    [null,210,35,"末梢組織"], [null,628,35,"骨格筋"],
    ["C00064",210,117,"グルタミン"], ["C00041",628,117,"アラニン"],
    ["C00064",210,294,"肝のグルタミン"], ["C00041",628,294,"肝のアラニン"],
  ], [
    ["nitrogen-gln-transport","M210 166 V241",290,206,"血液で肝へ"],
    ["nitrogen-ala-transport","M628 166 V241",708,206,"血液で肝へ"],
  ], 352, 165, "アラニンとグルタミンが運ぶ窒素", "-blood");
  figure.dataset.courseDiagram = "";
  return figure;
}

function nitrogenDisposalMap(path) {
  const figure = structureBranchFigure(path, [
    [null,420,34,"肝で尿素に入る二つの窒素"],
    ["C00014",208,121,"アンモニア／アンモニウム"],
    ["C00049",631,121,"アスパラギン酸"],
    ["C00086",420,315,"尿素"],
    [null,420,445,"腎から尿へ"],
  ], [
    ["nitrogen-urea-inputs","M208 169 L410 262",212,213,"アンモニア由来"],
    ["nitrogen-urea-inputs","M631 169 L430 262",635,213,"アミノ基由来"],
    ["nitrogen-urea-excretion","M420 365 V418",501,395,"血液で腎へ"],
  ], 479, 160, "肝での尿素合成と腎からの排泄", "-disposal");
  figure.append(element("figcaption", "左右の矢印は、二つの別々の反応から尿素に入る窒素を示す。血液で運ばれてきたアミノ酸の窒素が、肝でこれらの分子に受け渡される。"));
  figure.dataset.courseDiagram = "";
  return figure;
}

function nitrogenTransportMap(path) {
  const depictions = {
    ...window.glutamateBackboneComparisonVectors,
    C00022: window.pathwayComparisonVectors?.C00022,
    C00041: window.pathwayComparisonVectors?.C00041,
  };
  const marks = id => depictions[id]?.marks;
  const figure = structureBranchFigure(path, [
    [null,203,27,"末梢組織"], [null,636,27,"骨格筋"],
    ["C00025",203,107,"グルタミン酸",marks("C00025")], ["C00022",636,107,"ピルビン酸"],
    ["C00064",203,285,"グルタミン",marks("C00064")], ["C00041",636,285,"アラニン"],
    [null,417,441,"肝臓"], ["C00064",203,475,"グルタミン",marks("C00064")],
    ["C00041",636,475,"アラニン"], ["C00014",128,669,"アンモニア／アンモニウム"],
    ["C00025",417,669,"グルタミン酸",marks("C00025")], ["C00022",709,669,"ピルビン酸"],
    ["C00026",417,854,"2-オキソグルタル酸"], ["C00049",709,854,"アスパラギン酸"],
    ["C00086",417,1042,"尿素"], [null,417,1200,"腎から尿へ"],
  ], [
    ["nitrogen-gs","M203 155 V231",310,196,"GS（アンモニアを固定）"],
    ["nitrogen-muscle-alt","M636 155 V231",724,196,"ALT（筋）"],
    ["nitrogen-gln-transport","M203 334 V421",290,381,"血液で肝へ"],
    ["nitrogen-ala-transport","M636 334 V421",725,381,"血液で肝へ"],
    ["nitrogen-gls2","M170 524 L130 616",113,557,"GLS2"],
    ["nitrogen-gls2","M233 524 L373 619",323,556,"アミドの加水分解"],
    ["nitrogen-liver-alt","M608 524 L457 619",521,555,"ALT（肝）"],
    ["nitrogen-liver-alt","M666 524 L707 615",753,578,"炭素骨格"],
    ["nitrogen-glud","M337 663 H214",274,643,"脱アミノ"],
    ["nitrogen-glud","M417 718 V800",337,765,"GLUD"],
    ["nitrogen-ast","M464 715 L669 807",558,755,"AST"],
    ["nitrogen-urea-inputs","M128 718 V908 L353 1004",204,886,"アンモニアの窒素"],
    ["nitrogen-urea-inputs","M709 903 V938 L479 1004",623,983,"アスパラギン酸の窒素"],
    ["nitrogen-urea-excretion","M417 1091 V1174",495,1133,"血液で腎へ"],
  ],1228,168,"アラニンとグルタミンの窒素が肝臓で尿素に入る経路","",{depictions});
  figure.append(element("figcaption",
    "青緑はグルタミン酸とグルタミンのα-アミノ基、橙はグルタミンの側鎖のアミド窒素を示す。グルタミナーゼ（GLS2）で橙の窒素が遊離し、グルタミン酸脱水素酵素（GLUD）で青緑の窒素が遊離する。"));
  figure.dataset.courseDiagram = "";
  return figure;
}

function glucoseAlanineMap(path) {
  return reactionCycleFigure(path, [
    ["C00031", "筋のグルコース"], ["C00022", "筋のピルビン酸"], ["C00041", "筋のアラニン"],
    ["C00041", "肝のアラニン"], ["C00022", "肝のピルビン酸"], ["C00031", "肝のグルコース"],
  ], [
    ["alanine-glycolysis", "筋の解糖", null, {inputs:["ADP", "Pi", "NAD⁺"], outputs:["ATP", "NADH", "H₂O", "H⁺"]}],
    ["alanine-muscle", "筋のALT"], ["alanine-to-liver", "血液で肝へ"],
    ["alanine-liver", "肝のALT"], [null, "肝の糖新生", "neo", {inputs:["ATP", "GTP", "NADH", "H₂O"],
      outputs:["ADP", "GDP", "Pi", "NAD⁺"]}],
    ["alanine-return", "血液で筋へ"],
  ]);
}

function glutathioneCycleMap(path) {
  return reactionCycleFigure(path, [
    ["C00025", "グルタミン酸"], ["C00669", "γ-Glu–Cys"], ["C00051", "グルタチオン"],
    ["C00669", "細胞外のγ-Glu–Cys"], ["C00669", "細胞内のγ-Glu–Cys"], ["C01879", "5-オキソプロリン"],
  ], [
    ["gsh-gcl", "γ-Glu–Cys合成"], ["gsh-gss", "GSH合成"], ["gsh-ggt", "γ-Glu基転移"],
    ["gsh-amino-acid-uptake", "細胞内へ"], ["gsh-ggct", "γ-Glu–Cys分解"], ["gsh-oplah", "Glu再生"],
  ], "γ-グルタミル回路（システインの例）");
}

function aromaticDegradationMap(path) {
  return structureBranchFigure(path, [
    ["C00079",360,64,"フェニルアラニン"], ["C00166",692,64,"フェニルピルビン酸"],
    ["C00082",360,218,"チロシン"],
    ["C01179",360,372,"4-ヒドロキシフェニルピルビン酸"],
    ["C00544",360,526,"ホモゲンチジン酸"],
    ["C01036",360,680,"4-マレイルアセト酢酸（シス型）"],
    ["C01061",360,834,"4-フマリルアセト酢酸（トランス型）"],
    ["C00122",210,1005,"フマル酸（糖原性）"], ["C00164",555,1005,"アセト酢酸（ケト原性）"],
  ], [
    ["pku-phenylpyruvate","M454 64 H594",526,41,"アミノ基転移",true],
    ["pah","M360 112 V165",482,148,"水酸化（BH₄）"],
    ["tat","M360 266 V319",445,302,"アミノ基転移"],
    ["hppd","M360 420 V473",505,456,"脱炭酸・水酸化・転位"],
    ["hgd","M360 574 V627",448,610,"酸化的開環"],
    ["gstz1","M360 728 V781",464,764,"シス／トランス異性化"],
    ["fah",{
      inputs:["M360 882 V922"],
      outputs:["M360 922 H210 V952","M360 922 H555 V952"],
    },488,905,"加水分解"],
  ],1076,182,path.title,"",{depictions:window.studyMetaboliteComparisonVectors});
}

function aromaticFindingsTable() {
  const table = element("table", "", "organ-fuel-table aromatic-findings-table");
  table.append(element("caption", "フェニルアラニン・チロシン代謝異常の所見"));
  const header = element("tr");
  for (const title of ["疾患", "障害箇所", "講義で着目する所見"]) {
    const cell = element("th", title);
    cell.scope = "col";
    header.append(cell);
  }
  const head = element("thead");
  head.append(header);
  const body = element("tbody");
  const rows = [
    ["pku", "フェニルケトン尿症", "フェニルアラニン水酸化酵素（PAH）",
      "血中フェニルアラニンと尿中フェニルピルビン酸が増える。"],
    ["aromatic-bh4", "ビオプテリン異常症", "テトラヒドロビオプテリン（BH₄）の合成",
      "血中フェニルアラニンが増え、モノアミンの合成が低下する。"],
    ["aromatic-alkaptonuria", "アルカプトン尿症", "ホモゲンチジン酸1,2-ジオキシゲナーゼ（HGD）",
      "尿中ホモゲンチジン酸が増え、尿を放置すると黒くなる。"],
    ["aromatic-tyrosinemia-i", "遺伝性高チロシン血症I型", "フマリルアセト酢酸ヒドラーゼ（FAH）",
      "フマリルアセト酢酸が蓄積し、血中チロシンが増える。肝・腎障害を生じうる。"],
  ];
  for (const [step, label, cause, findings] of rows) {
    const row = element("tr");
    const name = element("th");
    name.scope = "row";
    const link = element("a", label);
    link.href = "#phenylalanine-tyrosine/" + step;
    name.append(link);
    row.append(name, element("td", cause), element("td", findings));
    body.append(row);
  }
  table.append(head, body);
  return table;
}

function catecholamineMap(path) {
  return structureBranchFigure(path, [
    ["C00082",340,64,"チロシン"], ["C00355",340,218,"L-DOPA"],
    [null,683,218,"メラニン"], ["C03758",340,372,"ドーパミン"],
    ["C00547",340,526,"ノルアドレナリン"], ["C00788",340,680,"アドレナリン"],
  ], [
    ["tyrosine-hydroxylation","M340 112 V165",451,148,"水酸化（BH₄）"],
    ["melanin-branch","M445 223 H626",535,205,"メラニン合成へ"],
    ["dopa-decarboxylation","M340 266 V319",435,302,"脱炭酸（PLP）"],
    ["dopamine-hydroxylation","M340 420 V473",423,456,"β-水酸化"],
    ["pnmt","M340 574 V627",476,610,"N-メチル化（SAM）"],
  ],749,182,"カテコールアミン","-catecholamines",{depictions:window.studyBiogenicAmineComparisonVectors});
}

function otherBiogenicAmineMap(path) {
  return structureBranchFigure(path, [
    ["C00078",215,64,"トリプトファン"], ["C00253",605,64,"ナイアシン"],
    ["C00643",215,218,"5-ヒドロキシトリプトファン"],
    ["C00780",215,372,"セロトニン"], ["C01598",215,526,"メラトニン"],
    ["C00135",605,218,"ヒスチジン"], ["C00388",605,372,"ヒスタミン"],
    ["C00025",605,526,"グルタミン酸"], ["C00334",605,680,"γ-アミノ酪酸（GABA）"],
  ], [
    ["niacin-branch","M315 64 H502",410,46,"ナイアシン合成へ"],
    ["tryptophan-hydroxylation","M215 112 V165",329,148,"5位の水酸化（BH₄）"],
    ["htp-decarboxylation","M215 266 V319",310,302,"脱炭酸（PLP）"],
    ["melatonin-branch","M215 420 V473",347,456,"メラトニン合成へ"],
    ["histamine-decarboxylation","M605 266 V319",706,302,"脱炭酸（PLP）"],
    ["gaba-decarboxylation","M605 574 V627",706,610,"脱炭酸（PLP）"],
  ],749,182,"セロトニン・ヒスタミン・GABA","-other-amines",{depictions:window.studyBiogenicAmineComparisonVectors});
}

function folateHistidineMap(path) {
  return structureBranchFigure(path, [
    ["C00135",109,63,"ヒスチジン"],
    ["C00785",314,63,"ウロカニン酸"],
    ["C03680",523,63,"イミダゾロンプロピオン酸"],
    ["C00439",730,63,"FIGLU"],
    ["C00664",730,236,"5-ホルムイミノTHF"],
    ["C00025",730,406,"グルタミン酸"],
    ["C00445",438,236,"5,10-メテニルTHF"],
    ["C03479",155,236,"5-ホルミルTHF"],
  ], [
    ["histidine-hal","M160 60 H263",212,28,"HAL"],
    ["histidine-uroc","M365 60 H470",418,28,"UROC1"],
    ["histidine-amdhd","M574 60 H678",627,28,"AMDHD1"],
    ["folate-figlu","M730 112 V183",790,148,"FTCD"],
    ["folate-figlu","M781 108 H815 V406 H783",785,343,"Glu放出"],
    ["folate-ftcd-cyclize","M678 235 H491",585,204,"FTCD"],
    ["folate-5formyl-store","M384 221 H212",300,194,"SHMTで開環"],
    ["folate-5formyl-return","M212 249 H384",300,277,"MTHFSで閉環"],
  ], 466, 103, "ヒスチジン分解と葉酸への一炭素供給", "-histidine");
}

function propionylCarbonMap(path) {
  return structureBranchFigure(path, [
    ["C00109",121,67,"2-オキソ酪酸"],
    ["C00100",411,67,"プロピオニルCoA"],
    ["C00683",720,67,"(S)-メチルマロニルCoA"],
    ["C01213",720,228,"(R)-メチルマロニルCoA"],
    ["C00091",411,228,"サクシニルCoA"],
  ], [
    ["sulfur-oxobutyrate-coa","M192 66 H339",268,35,"酸化的脱炭酸"],
    ["sulfur-propionyl-carboxylase","M483 66 H647",567,35,"PCC"],
    ["sulfur-methylmalonyl-epimerase","M720 119 V178",773,150,"MCEE"],
    ["sulfur-methylmalonyl-mutase","M647 227 H483",567,196,"MMUT"],
  ], 290, 145, "2-オキソ酪酸からサクシニルCoA", "-propionyl");
}

function purineNucleotideCycleMap(path) {
  return reactionCycleFigure(path, [
    ["C00020", "AMP"], ["C00130", "IMP"], ["C03794", "アデニロコハク酸"],
  ], [
    ["R00181-ampd", "AMP脱アミノ化"], ["R01135-cycle", "アデニロコハク酸合成"], ["R01083-cycle", "AMP再生"],
  ]);
}

function purineNucleotideMaps(path) {
  const maps = element("div");
  const branches = [
    ["AMPからATPとdATPへ", "A", ["C00020", "C00008", "C00206", "C00131", "C00002"],
      ["purine-amp-phosphorylation", "purine-adp-reduction", "purine-dadp-phosphorylation"]],
    ["GMPからGTPとdGTPへ", "G", ["C00144", "C00035", "C00361", "C00286", "C00044"],
      ["purine-gmp-phosphorylation", "purine-gdp-reduction", "purine-dgdp-phosphorylation"]],
  ];
  for (const [title, base, compounds, [first, reduction, last]] of branches) {
    const [mp, dp, ddp, dtp, tp] = compounds;
    maps.append(element("h3", title), structureBranchFigure(path, [
      [mp, 98, 75, base + "MP"], [dp, 312, 75, base + "DP"],
      [ddp, 526, 75, "d" + base + "DP"], [dtp, 740, 75, "d" + base + "TP"],
      [tp, 312, 246, base + "TP"],
    ], [
      [first, "M157 70 H253", 205, 52, "リン酸化", true],
      [reduction, "M371 70 H467", 419, 52, "2′位を還元"],
      [last, "M585 70 H681", 633, 52, "リン酸化", true],
      ["purine-gdp-phosphorylation", "M312 131 V190", 415, 164, "リン酸基の交換", true],
    ], 305, 113, title, "-purine-" + base.toLowerCase()));
  }
  return maps;
}

function thymidylateSynthesisMap(path) {
  const depictions = window.thymidylateComparisonVectors;
  const mark = (compound, site, color) => {
    const position = depictions?.[compound]?.sites[site];
    return position ? [[...position, color]] : undefined;
  };
  return structureBranchFigure(path, [
    ["C00105", 98, 100, "UMP"], ["C00015", 312, 100, "UDP", mark("C00015", "sugar2")],
    ["C01346", 526, 100, "dUDP", mark("C01346", "sugar2")], ["C00460", 740, 100, "dUTP"],
    ["C00365", 740, 310, "dUMP", mark("C00365", "base5", "gap")],
    ["C00364", 526, 310, "dTMP", mark("C00364", "base5", "gap")],
    ["C00363", 312, 310, "dTDP"], ["C00459", 98, 310, "dTTP"],
  ], [
    ["R00158-7", "M157 95 H253", 205, 77, "リン酸化", false, false, "pyr"],
    ["R02018-5", "M371 95 H467", 419, 77, "2′位を還元"],
    ["nuc-dudp-phosphorylation", "M585 95 H681", 633, 77, "リン酸化", true],
    ["nuc-dutp-hydrolysis", "M740 157 V258", 660, 211, "PPᵢが外れる"],
    ["R02101-6", "M681 305 H585", 633, 287, "C5をメチル化"],
    ["nuc-dtmp-phosphorylation", "M467 305 H371", 419, 287, "リン酸化", true],
    ["nuc-dtdp-phosphorylation", "M253 305 H157", 205, 287, "リン酸化", true],
  ], 365, depictions ? 154 : 113, "UMPからdTTPへ", "-thymidylate", {depictions});
}

function cytidineNucleotideMap(path) {
  return structureBranchFigure(path, [
    ["C00055", 98, 100, "CMP"], ["C00112", 312, 100, "CDP"],
    ["C00705", 526, 100, "dCDP"], ["C00458", 740, 100, "dCTP"],
    ["C00475", 98, 300, "シチジン"], ["C00063", 312, 300, "CTP"],
    ["C00239", 526, 300, "dCMP"], ["C00365", 740, 300, "dUMP"],
    ["C00075", 98, 488, "UTP"], ["C00881", 526, 488, "デオキシシチジン"],
  ], [
    ["nuc-cmp-phosphorylation", "M157 95 H253", 205, 77, "リン酸化", true],
    ["nuc-cdp-reduction", "M371 95 H467", 419, 77, "2′位を還元"],
    ["nuc-dcdp-phosphorylation", "M585 95 H681", 633, 77, "リン酸化", true],
    ["R00513-uck", "M98 248 V157", 165, 207, "再利用"],
    ["nuc-cdp-phosphorylation", "M312 157 V248", 248, 207, "リン酸化", true],
    ["nuc-dcmp-phosphorylation", "M526 248 V157", 463, 207, "リン酸化", true],
    ["nuc-dcmp-deamination", "M585 295 H681", 633, 277, "脱アミノ化"],
    ["R00573-9", "M157 483 H312 V355", 215, 465, "CTPの合成", false, false, "pyr"],
    ["nuc-deoxycytidine-salvage", "M526 436 V357", 602, 404, "再利用"],
  ], 544, 113, "シチジンの再利用とdCTP・dUMPへの分岐", "-cytidine");
}

function nucleotideDegradationMap(path) {
  const comparison = element("div", "", "nucleotide-degradation");
  comparison.dataset.courseDiagram = "";
  const purines = structureBranchFigure(path, [
    ["C00020",90,82,"AMP"], ["C00130",300,82,"IMP"], ["C00655",535,82,"XMP"], ["C00144",750,82,"GMP"],
    ["C00212",90,250,"アデノシン"], ["C00294",300,250,"イノシン"],
    ["C01762",535,250,"キサントシン"], ["C00387",750,250,"グアノシン"],
    ["C00262",300,423,"ヒポキサンチン"], ["C00385",535,423,"キサンチン"], ["C00242",750,423,"グアニン"],
    ["C00366",535,590,"尿酸"],
  ], [
    ["decay-amp-imp","M155 81 H233",195,52,"AMPデアミナーゼ"],
    ["decay-amp-ado","M90 134 V196",151,169,"脱リン酸化"],
    ["decay-imp-ino","M300 134 V196",361,169,"脱リン酸化"],
    ["decay-xmp-xao","M535 134 V196",596,169,"脱リン酸化"],
    ["decay-gmp-guo","M750 134 V196",688,169,"脱リン酸化"],
    ["R01560-ada","M155 249 H232",193,220,"ADA"],
    ["R01863-pnp","M300 302 V369",339,339,"PNP"],
    ["decay-xao-xan","M535 302 V369",574,339,"PNP"],
    ["decay-guo-gua","M750 302 V369",788,339,"PNP"],
    ["R01769-xor1","M365 422 H467",414,393,"XOR"],
    ["decay-gua-xan","M683 422 H602",642,393,"脱アミノ化"],
    ["R02107-xor2","M535 475 V536",582,513,"XOR"],
  ], 652, 116, "プリン分解", "-purines", {depictions:window.studyMetaboliteComparisonVectors});
  const pyrimidines = structureBranchFigure(path, [
    ["C00055",120,82,"CMP"], ["C00105",390,82,"UMP"], ["C00364",681,82,"dTMP"],
    ["C00475",120,238,"シチジン"], ["C00299",390,238,"ウリジン"], ["C00214",681,238,"チミジン"],
    ["C00106",390,394,"ウラシル"], ["C00178",681,394,"チミン"],
    ["C00429",390,550,"ジヒドロウラシル"], ["C21028",681,550,"ジヒドロチミン"],
    ["C02642",390,706,"3-ウレイドプロピオン酸"], ["C21029",681,706,"3-ウレイドイソ酪酸"],
    ["C00099",390,862,"β-アラニン"], ["C01205",681,862,"β-アミノイソ酪酸"],
    ["C00222",390,1018,"マロン酸セミアルデヒド"], ["C06002",681,1018,"メチルマロン酸セミアルデヒド"],
    ["C00024",390,1174,"アセチルCoA"], ["C00100",681,1174,"プロピオニルCoA"],
  ], [
    ["decay-cmp-cyd","M120 132 V186",186,161,"脱リン酸化"],
    ["decay-ump-urd","M390 132 V186",456,161,"脱リン酸化"],
    ["decay-dtmp-thd","M681 132 V186",747,161,"脱リン酸化"],
    ["decay-cyd-urd","M190 237 H320",255,210,"脱アミノ化"],
    ["decay-urd-ura","M390 290 V342",455,323,"加リン酸分解"],
    ["decay-thd-thy","M681 290 V342",746,323,"加リン酸分解"],
    ["R00978-uracil","M390 446 V498",456,479,"還元"],
    ["R01415-thymine","M681 446 V498",747,479,"還元"],
    ["R02269-uracil","M390 602 V654",456,635,"開環"],
    ["R03055-thymine","M681 602 V654",747,635,"開環"],
    ["R00905-uracil","M390 758 V810",457,791,"加水分解"],
    ["R04666-thymine","M681 758 V810",748,791,"加水分解"],
    ["decay-ala-transam","M390 914 V966",465,947,"アミノ基転移"],
    ["decay-baiba-transam","M681 914 V966",756,947,"アミノ基転移"],
    ["decay-msa-accoa","M390 1070 V1122",468,1104,"酸化的脱炭酸"],
    ["decay-mmsa-propcoa","M681 1070 V1122",759,1104,"酸化的脱炭酸"],
  ], 1236, 128, "ピリミジン分解", "-pyrimidines", {depictions:window.studyMetaboliteComparisonVectors});
  comparison.append(element("h3", "プリン分解"), purines,
    element("h3", "ピリミジン分解"), pyrimidines);
  return comparison;
}

function polyunsaturatedFattyAcidMap(path) {
  const omega3 = path.id === "pufa-n3";
  const compounds = omega3 ? [
    ["C16162","α-リノレノイルCoA（18:3）"], ["C16163","ステアリドノイルCoA（18:4）"],
    ["C16164","n-3 20:4-CoA"], ["C16165","EPA-CoA（20:5）"],
    ["C16166","n-3 DPA-CoA（22:5）"], ["C16167","n-3 24:5-CoA"],
    ["C16168","n-3 24:6-CoA"], ["C16169","DHA-CoA（22:6）"],
  ] : [
    ["C02050","リノレオイルCoA（18:2）"], ["C03035","γ-リノレノイルCoA（18:3）"],
    ["C03595","ジホモγ-リノレノイルCoA（20:3）"], ["pubchem-5497113","アラキドノイルCoA（20:4）"],
    ["C16170","アドレノイルCoA（22:4）"], ["C16171","n-6 24:4-CoA"],
    ["C16172","n-6 24:5-CoA"], ["C16173","n-6 DPA-CoA（22:5）"],
  ];
  const positions = [[170,81],[650,81],[650,235],[170,235],[170,390],[650,390],[650,545],[170,545]];
  const nodes = compounds.map(([compound,label], i) => [compound,...positions[i],label]);
  const step = (suffix) => path.id + "-" + suffix;
  return structureBranchFigure(path, [...nodes,[null,650,719,"＞C26の超長鎖脂肪酸（講義図）"]], [
    [step("fads2-start"),"M270 81 H547",410,65,"FADS2・Δ6不飽和化"],
    [step("elovl5"),"M650 135 V183",526,169,"ELOVL5・伸長"],
    [step("fads1"),"M547 235 H270",410,219,"FADS1・Δ5不飽和化"],
    [step("elovl5-2"),"M170 290 V336",298,326,"ELOVL5／2・伸長"],
    [step("elovl2"),"M270 390 H547",410,374,"ELOVL2・伸長"],
    [step("fads2-c24"),"M650 446 V491",526,480,"FADS2・Δ6不飽和化"],
    [step("perox"),"M547 545 H270",410,529,"ペルオキシソームでβ酸化"],
    [step("elovl4"),"M650 598 V695 M751 390 H802 V649 Q802 670 782 670 H654",530,650,"ELOVL4・超長鎖化"],
  ],752,174);
}

function cholesterolPrenylMap(path) {
  return structureBranchFigure(path, [
    ["C00129",125,88,"イソペンテニル二リン酸（IPP）"],
    ["C00235",420,88,"ジメチルアリル二リン酸（DMAPP）"],
    ["C00341",420,241,"ゲラニル二リン酸（C10）"],
    ["C00448",420,394,"ファルネシル二リン酸（C15）"],
    ["C00353",420,550,"ゲラニルゲラニル二リン酸（C20）"],
    ["literature-313801102",125,394,"ファルネシル化Cys"],
    ["literature-313801103",125,550,"ゲラニルゲラニル化Cys"],
    ["C03428",710,394,"プレスクアレン二リン酸（発展）"],
    ["C00751",710,550,"スクアレン"],
  ], [
    ["R01123-7","M212 88 H333",272,71,"異性化",true],
    ["concept-8","M420 144 V189",518,177,"FPPS・＋IPP"],
    ["prenyl-fpp","M420 296 V343",518,329,"FPPS・＋IPP"],
    ["prenyl-ggpp","M420 449 V499",523,484,"GGPPS・＋IPP"],
    ["prenyl-transfer-farnesyl","M333 394 H212",272,374,"FTase"],
    ["prenyl-transfer-geranylgeranyl","M333 550 H212",272,530,"GGTase-I"],
    ["R00702-9","M506 394 H625",566,374,"FPP 2分子"],
    ["R02872-10","M710 449 V499",632,480,"還元"],
  ],618,158,"コレステロール合成とプレニル化の分岐");
}

function sterolMaturationMap(path) {
  const columns = [
    {x:135, side:"epoxy", enzymeX:223, compounds:[
      ["literature-313801202","24S,25-エポキシラノステロール"],
      ["literature-313801203","エポキシFF-MAS"], ["literature-313801204","エポキシT-MAS"],
      ["literature-313801205","エポキシザイモステロール"],
      ["literature-313801206","エポキシラトステロール"],
      ["literature-313801207","エポキシ-7-DHC"], ["pubchem-3247059","24S,25-エポキシコレステロール"],
    ]},
    {x:420, side:"unsaturated", enzymeX:508, compounds:[
      ["C01724","ラノステロール"], ["C11455","FF-MAS"], ["C05108","T-MAS"],
      ["C05437","ザイモステロール"], ["C05439","デヒドロラトステロール"],
      ["C05107","7-デヒドロデスモステロール"], ["C01802","デスモステロール"],
    ]},
    {x:705, side:"saturated", enzymeX:783, compounds:[
      ["C05109","24,25-ジヒドロラノステロール"], ["pubchem-167817","ジヒドロFF-MAS"],
      ["C15915","ジヒドロT-MAS"], ["C03845","ザイモステノール"], ["C01189","ラトステロール"],
      ["C01164","7-デヒドロコレステロール"], ["C00187","コレステロール"],
    ]},
  ];
  const enzymes = [["cyp51","CYP51A1"], ["tm7sf2","TM7SF2"], ["c4","C4脱メチル化"],
    ["ebp","EBP"], ["sc5d","SC5D"], ["dhcr7","DHCR7"]];
  const rowY = i => 405 + 150 * i;
  const nodes = [
    ["C00751",420,105,"スクアレン"],
    ["C01054",420,255,"2,3(S)-エポキシスクアレン"],
    ["literature-313801201",135,255,"ジエポキシスクアレン"],
    ["literature-313801208",705,255,"26-ヒドロキシラノステロール"],
  ];
  const edges = [
    ["sterol-sqle-first","M420 158 V206",490,188,"SQLE"],
    ["sterol-sqle-second","M337 255 H215",276,237,"SQLE"],
    ["sterol-lss-epoxide","M135 308 V356",195,339,"LSS"],
    ["sterol-lss-main","M420 308 V356",475,339,"LSS"],
    ["sterol-hydroxy26","M494 385 L617 271",558,309,"C26水酸化"],
    ["sterol-epoxide-cyp46","M337 1305 H215",276,1287,"CYP46A1"],
  ];
  for (const {x,side,enzymeX,compounds} of columns) {
    compounds.forEach(([id,name],i) => nodes.push([id,x,rowY(i),name]));
    enzymes.forEach(([id,label],i) => {
      const y = rowY(i);
      edges.push(["sterol-" + id + "-" + side,`M${x} ${y+53} V${y+101}`,enzymeX,y+84,label]);
    });
  }
  columns[1].compounds.forEach((_,i) => {
    const y = rowY(i);
    edges.push(["sterol-dhcr24-" + (i+1),`M505 ${y} H620`,562,y-17,"DHCR24"]);
  });
  return structureBranchFigure(path,nodes,edges,1365,157);
}

function lipoproteinTransportMap(path) {
  const core = structureBranchFigure(path,[
    [null,215,40,"肝から末梢へ"], [null,648,40,"末梢から肝へ"],
    [null,215,135,"肝が放出したVLDL"], [null,648,135,"末梢細胞と脂質の少ないApoA-I"],
    [null,215,254,"IDL"], [null,648,254,"初期HDL（遊離コレステロール）"],
    [null,100,403,"LDL"], [null,326,403,"肝がIDLを回収"],
    [null,100,492,"肝・末梢細胞"],
    [null,648,373,"成熟HDL（エステルを蓄える）"], [null,648,492,"肝がコレステロールエステルを受け取る"],
  ],[
    ["lipo-vldl-idl","M215 159 V228",260,199,"LPL"],
    ["lipo-idl-ldl","M203 278 L100 377",135,325,"LDLへ変換"],
    ["lipo-idl-ldl","M227 278 L326 377",320,325,"肝へ戻る"],
    ["sterol-ldlr-entry","M100 427 V468",189,448,"LDL受容体",false,false,"sterol-homeostasis"],
    ["lipo-hdl-abca1","M648 159 V228",715,199,"ABCA1"],
    ["lipo-lcat","M648 278 V347",715,318,"LCAT"],
    ["lipo-hdl-srbi","M648 397 V466",715,437,"SR-BI"],
  ],525,0,"順行性輸送と逆行性輸送","-directions");
  const caption = element("figcaption", "左のLDL受容体の矢印から、血液中のLDLを細胞が取り込む段階を開ける。右では、ABCA1の働きで末梢細胞から遊離コレステロールとリン脂質がApoA-Iへ渡る。LCATがHDL上でコレステロールをエステル化し、肝のSR-BIはHDL粒子の中からコレステロールエステルを選択的に取り込む。");
  const composition = element("a", "リポタンパク質の構造と組成");
  composition.href = "#lipoprotein-transport/lipo-particle";
  const effluxRegulation = element("a", "コレステロール排出を調節するLXR");
  effluxRegulation.href = "#sterol-homeostasis/sterol-lxr-efflux";
  caption.append(" ", composition, " ・ ",
    effluxRegulation, " ・ ",
    externalLink("ApoA-IがABCA1を介して受け取る脂質を調べた実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2311446/"), " ・ ",
    externalLink("SR-BIによる選択的取り込みを調べた研究", "https://pubmed.ncbi.nlm.nih.gov/8560269/"));
  core.append(caption);
  core.dataset.courseDiagram = "";
  const supplement = structureBranchFigure(path, [
    [null,155,50,"小腸由来"], [null,431,50,"肝由来"],
    [null,155,172,"ApoB-48粒子"], [null,431,172,"ApoB-100粒子"],
    [null,155,294,"キロミクロン"], [null,431,294,"VLDL"], [null,698,294,"成熟HDL"],
    [null,155,416,"キロミクロンレムナント"],
  ], [
    ["lipo-apob-editing","M155 74 V146 M431 74 V146",291,112,"ApoB mRNA"],
    ["lipo-cm-hdl","M155 196 V268",234,233,"ApoC-II・E"],
    ["lipo-cm-remnant","M155 318 V390",213,356,"LPL"],
    ["lipo-hdl-cetp","M485 294 H642",564,276,"CETP",true],
  ], 445, 0, "小腸の粒子と中性脂質の交換", "-particle-exchange");
  const diagrams = element("div");
  diagrams.append(core, supplement);
  return diagrams;
}

function bileAcidMap(path) {
  const figure = element("div");
  figure.append(reactionCycleFigure(path, [
    [null, "肝臓"], [null, "胆汁"], [null, "小腸"], [null, "門脈"],
  ], [
    ["bile-circulation", "胆汁中に分泌"], ["bile-circulation", "十二指腸へ"],
    ["bile-circulation", "再吸収"], ["bile-circulation", "肝臓へ戻る"],
  ], "胆汁酸の腸肝循環"));
  const makeMap = (nodes, edges, height, label, suffix) =>
    structureBranchFigure(path,nodes,edges,height,156,label,suffix);
  figure.append(makeMap([
    ["C00187",420,90,"コレステロール"],
    ["C03594",420,235,"7α-ヒドロキシコレステロール"],
    ["C15610",706,235,"27-ヒドロキシコレステロール"],
    ["C05455",420,380,"7α-OH・Δ4・3-オン"],
    ["C06341",706,380,"7α,27-ジヒドロキシ体"],
    ["C17339",137,525,"7α,12α-ジOH・Δ4・3-オン"],
    ["C05451",420,525,"7α-OH・5β・3-オン"],
    ["C17336",706,525,"7α,26-ジOH・Δ4・3-オン"],
    ["C05453",137,670,"7α,12α-ジOH・5β・3-オン"],
    ["C05452",420,670,"3α,7α-ジOH・5β体"],
    ["C17337",706,670,"7α-OH・Δ4・3-オン・C27酸"],
    ["C05454",137,815,"3α,7α,12α-トリOH・5β体"],
    ["C04554",420,815,"3α,7α-ジOH・C27酸"],
    ["C04722",137,960,"3α,7α,12α-トリOH・C27酸"],
    ["C02528",420,960,"ケノデオキシコール酸"],
    ["C00695",137,1105,"コール酸"],
  ],[
    ["bile-cyp7a1","M420 142 V186",490,167,"CYP7A1"],
    ["bile-cyp27-start","M504 93 H706 V186",592,75,"CYP27A1"],
    ["bile-hsd3b7","M420 287 V331",495,311,"HSD3B7"],
    ["bile-cyp7b1","M706 287 V331",775,312,"CYP7B1"],
    ["bile-cyp8b1","M337 383 H137 V476",238,367,"CYP8B1"],
    ["bile-cholate-5beta","M137 577 V621",208,603,"AKR1D1"],
    ["bile-cdca-5beta","M420 432 V476",491,456,"AKR1D1"],
    ["bile-cholate-3alpha","M137 722 V766",208,748,"AKR1C4"],
    ["bile-cdca-3alpha","M420 577 V621",491,603,"AKR1C4"],
    ["bile-alt-hsd3b7","M706 432 V476",778,457,"HSD3B7"],
    ["bile-alt-side-oxidation","M706 577 V621",774,604,"側鎖の酸化"],
    ["bile-alt-ring-reduction","M706 722 V816 H502",593,796,"5β・3α還元"],
    ["bile-cholate-side-oxidation","M137 867 V911",207,893,"CYP27A1"],
    ["bile-cdca-side-oxidation","M420 722 V766",491,748,"CYP27A1"],
    ["bile-cholate-shortening","M137 1012 V1056",218,1037,"C3短縮"],
    ["bile-cdca-shortening","M420 867 V911",502,892,"C3短縮"],
  ],1172,"ヒトの一次胆汁酸合成","-primary"));
  figure.append(makeMap([
    ["C00695",127,90,"肝で作られたコール酸"],
    ["C01794",420,90,"コロイルCoA"],
    ["C05122",420,244,"タウロコール酸"],
    ["C01921",701,244,"グリココール酸"],
    ["C00695",420,398,"脱抱合後のコール酸"],
    ["C04483",420,552,"デオキシコール酸"],
    ["C02528",420,724,"ケノデオキシコール酸"],
    ["C03990",420,878,"リトコール酸"],
    ["pubchem-5283852",701,724,"α-ムリコール酸"],
    ["pubchem-5283853",701,878,"β-ムリコール酸"],
    [null,138,398,"小腸から門脈・肝へ"],
  ],[
    ["bile-cholate-coa","M210 90 H337",275,73,"CoA活性化"],
    ["bile-tauro","M420 142 V195",506,169,"タウリン抱合"],
    ["bile-glyco","M503 90 H701 V195",614,72,"グリシン抱合"],
    ["bile-tauro-deconjugation","M420 296 V349",481,323,"脱抱合"],
    ["bile-glyco-deconjugation","M701 296 V399 H505",614,380,"脱抱合"],
    ["bile-dca","M420 450 V503",501,477,"7α脱水酸化"],
    ["bile-lca","M420 776 V829",501,803,"7α脱水酸化"],
    ["bile-mca-alpha","M503 724 H619",563,707,"Cyp2c70"],
    ["bile-mca-beta","M701 776 V829",758,802,"C7異性化"],
    ["bile-circulation","M336 398 H218",269,378,"再吸収"],
  ],944,"抱合・脱抱合・二次胆汁酸とムリコール酸","-intestine"));
  figure.append(makeMap([
    ["C02528",205,90,"胆汁酸（ケノデオキシコール酸の例）"],
    ["C03990",635,90,"胆汁酸（リトコール酸の例）"],
    [null,205,233,"回腸のFGF19 → 肝の合成を抑える"],
    [null,635,233,"L細胞からGLP-1を分泌する"],
  ],[
    ["bile-fxr","M205 142 V209",266,176,"FXR"],
    ["bile-tgr5","M635 142 V209",695,176,"TGR5"],
  ],266,"胆汁酸に応答する受容体","-receptors"));
  return figure;
}

function steroidHormoneMap(path) {
  const figure = element("div");
  const makeMap = (nodes, edges, height, title, suffix) => structureBranchFigure(path,
    nodes, edges.map(([id,...rest]) => ["steroid-hormone-" + id,...rest]), height, 134, title, suffix);
  figure.append(makeMap([
    [null,225,33,"アルドステロンの枝"], [null,616,33,"コルチゾールの枝"],
    ["C00187",225,106,"コレステロール"],
    ["C05502",225,256,"22R-ヒドロキシコレステロール"],
    ["C05501",225,406,"20α,22R-ジヒドロキシコレステロール"],
    ["C01953",225,556,"プレグネノロン"],
    ["C00410",225,706,"プロゲステロン"],
    ["C01176",616,706,"17α-ヒドロキシプロゲステロン"],
    ["C03205",225,856,"デオキシコルチコステロン"],
    ["C05488",616,856,"11-デオキシコルチゾール"],
    ["C02140",225,1006,"コルチコステロン"],
    ["C00735",616,1006,"コルチゾール"],
    ["C01124",225,1156,"18-OHコルチコステロン"],
    ["C01780",225,1306,"アルドステロン"],
  ],[
    ["cyp11a1","M225 160 V207",307,186,"CYP11A1"],
    ["cyp11a1-20","M225 310 V357",307,336,"CYP11A1"],
    ["cyp11a1-cleavage","M225 460 V507",307,486,"側鎖の開裂"],
    ["hsd3b-progesterone","M225 610 V657",307,636,"3β-HSD"],
    ["cyp17-hydroxyl-progesterone","M299 706 H542",420,688,"CYP17A1"],
    ["cyp21-doc","M225 760 V807",307,786,"CYP21A2"],
    ["cyp21-deoxycortisol","M616 760 V807",697,786,"CYP21A2"],
    ["cyp11b-corticosterone","M225 910 V957",307,937,"11β水酸化"],
    ["cyp11b-cortisol","M616 910 V957",696,937,"CYP11B1"],
    ["cyp11b2-18","M225 1060 V1107",307,1087,"CYP11B2"],
    ["cyp11b2-aldo","M225 1210 V1257",307,1238,"CYP11B2"],
  ],1370,"副腎皮質の糖質・鉱質コルチコイド","-adrenal"));
  figure.append(makeMap([
    ["C01953",126,101,"プレグネノロン"], ["C00410",359,101,"プロゲステロン"],
    ["C05138",126,253,"17α-OHプレグネノロン"], ["C01176",359,253,"17α-OHプロゲステロン"],
    ["C01227",126,405,"DHEA"], ["C00280",359,405,"アンドロステンジオン"],
    ["C00468",604,405,"エストロン"],
    ["C04295",126,557,"アンドロステンジオール"], ["C00535",359,557,"テストステロン"],
    ["C00951",604,557,"エストラジオール"],
    ["C03917",359,709,"ジヒドロテストステロン"], ["C05141",734,709,"エストリオール"],
  ],[
    ["hsd3b-progesterone","M200 101 H285",241,83,"3β-HSD"],
    ["cyp17-hydroxyl-pregnenolone","M126 155 V204",202,181,"CYP17A1"],
    ["cyp17-hydroxyl-progesterone","M359 155 V204",443,181,"CYP17A1"],
    ["hsd3b-hydroxyprogesterone","M200 253 H285",241,235,"3β-HSD"],
    ["cyp17-lyase-dhea","M126 307 V356",207,332,"17,20-脱離"],
    ["cyp17-lyase-androstenedione","M359 307 V356",439,332,"17,20-脱離"],
    ["hsd3b-androstenedione","M200 405 H285",241,387,"3β-HSD"],
    ["cyp19-estrone","M433 405 H530",481,387,"CYP19A1"],
    ["hsd17b-androstenediol","M126 459 V508",207,484,"17β-HSD"],
    ["hsd17b-testosterone","M359 459 V508",438,484,"17β-HSD"],
    ["hsd17b-estradiol","M604 459 V508",682,484,"17β-HSD"],
    ["hsd3b-testosterone","M200 557 H285",241,539,"3β-HSD"],
    ["cyp19-estradiol","M433 557 H530",481,539,"CYP19A1"],
    ["dht","M359 611 V660",436,638,"5α還元"],
    ["estrone-to-estriol","M678 405 H787 V646 L760 659",754,387,"エストロンから"],
    ["estradiol-to-estriol","M604 611 V709 H660",609,688,"16α水酸化"],
  ],777,"アンドロゲンとエストロゲン","-gonadal"));
  const lesson = element("nav","","refs");
  lesson.setAttribute("aria-label","講義の作用・構造の比較");
  for (const id of ["receptor","adrenal","anti-inflammatory","sex-hormones"]) {
    const index = path.steps.findIndex(step => step.id === "steroid-hormone-" + id);
    const item = element("p");
    const link = element("a",path.steps[index].title);
    link.href = "#" + stageRoute(path,index);
    item.append(link);
    lesson.append(item);
  }
  figure.append(lesson);
  return figure;
}

function hedgehogLipidMap(path) {
  const figure = element("div");
  figure.append(structureBranchFigure(path,[
    [null,208,36,"シグナル領域のN末端"], [null,632,36,"シグナル領域のC末端"],
    ["literature-313801302",208,119,"N末端Cys断片"],
    ["literature-313801301",632,119,"自己切断点のGly–Cys断片"],
    ["literature-313801304",208,270,"Cysのアミノ基とパルミトイル基"],
    ["literature-313801303",632,270,"Glyのカルボキシ基とコレステロール"],
  ],[
    ["hh-palmitoylation","M208 173 V221",310,199,"アミド結合"],
    ["hh-cholesterolysis","M632 173 V221",725,199,"エステル結合"],
  ],339,190,"シグナル領域の両端に結合する脂質","-modification"));
  figure.append(structureBranchFigure(path,[
    [null,210,38,"Hedgehogがないとき"], [null,630,38,"Hedgehogがあるとき"],
    ["C00187",210,128,"SMOが使えるステロールが減る"],
    ["C00187",630,128,"SMOがステロールで活性化する"],
    [null,210,283,"GLI2/3がリン酸化され部分分解を受ける"],
    [null,630,283,"GLI抑制型の形成が抑えられる"],
    [null,210,418,"核でGLIRが標的遺伝子の転写を抑える"],
    [null,630,418,"核でGLIAが標的遺伝子の転写を促す"],
  ],[
    ["hh-ptch1-off","M210 59 V79",319,71,"PTCH1が働く"],
    ["hh-ptch1-on","M630 59 V79",731,71,"PTCH1に結合"],
    ["hh-gli-off","M210 182 V261 M210 306 V389",314,359,"GLIRの形成"],
    ["hh-gli-on","M630 182 V261 M630 306 V389",731,359,"GLIAの形成"],
  ],453,155,"受容細胞でのHedgehogシグナル","-response"));
  return figure;
}

const ferroControlRows = [
  ["膜の脂肪酸", [["ferro-diet-pufa","DHA・EPA"], ["ferro-membrane-control","AMPK・細胞接着・PKCβII"]]],
  ["鉄・酸素", [["ferro-iron-pool","TfR1・DMT1・フェリチン"], ["ferro-fino2","FINO₂"],
    ["ferro-ros-exposures","放射線・薬剤など"]]],
  ["GSHの供給", [["ferro-xct-inhibitors","エラスチン・IKEなど"], ["ferro-gsh-turnover","GSH放出・CDO1"]]],
  ["過酸化物の還元", [["ferro-gpx4-inhibitors","RSL3・ML162・ML210"], ["ferro-fin56","FIN56"]]],
  ["ラジカル捕捉", [["ferro-radical-inhibitors","フェロスタチン・リプロクスタチン"], ["ferro-il4i1","IL4I1・In3Py"]]],
];

const ferroControlRefs = {
  "ferro-ros-exposures": [
    ["照射後の脂質酸化と細胞死", "https://www.nature.com/articles/s41422-019-0263-3"],
    ["高濃度アスコルビン酸と反応性の鉄の細胞試験", "https://pubmed.ncbi.nlm.nih.gov/25857216/"],
    ["スルファサラジンとシスチン・グルタミン酸交換", "https://doi.org/10.7554/eLife.02523"],
  ],
  "ferro-xct-inhibitors": [
    ["xCTを介したグルタミン酸放出の測定", "https://doi.org/10.7554/eLife.02523"],
    ["IKEによるグルタチオン低下の測定", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6525071/"],
  ],
  "ferro-gpx4-inhibitors": [
    ["ML162が結合したGPX4の結晶構造", "https://www.rcsb.org/structure/6HKQ"],
    ["ML210の細胞内変換と共有結合", "https://www.nature.com/articles/s41589-020-0501-5"],
    ["精製系でのGPX4・TXNRD1活性の比較", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10149367/"],
  ],
  "ferro-fin56": [["FIN56によるGPX4量とメバロン酸経路への作用", "https://www.nature.com/articles/nchembio.2079"]],
  "ferro-fino2": [["FINO₂による鉄の酸化とGPX4の活性測定", "https://www.nature.com/articles/s41589-018-0031-6"]],
  "ferro-radical-inhibitors": [["膜モデルと細胞でのラジカル捕捉の比較", "https://pubmed.ncbi.nlm.nih.gov/28386601/"]],
  "ferro-iron-pool": [
    ["鉄調節因子としてのATM", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7206124/"],
    ["prominin-2と細胞外小胞を介した鉄放出", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8316835/"],
  ],
  "ferro-membrane-control": [
    ["AMPKによるACCの抑制", "https://www.nature.com/articles/s41556-020-0461-8"],
    ["細胞接着・NF2–YAPによる制御", "https://pubmed.ncbi.nlm.nih.gov/31341276/"],
    ["PKCβIIによるACSL4のリン酸化", "https://www.nature.com/articles/s41556-021-00818-3"],
    ["PORとリン脂質の酸化", "https://pubmed.ncbi.nlm.nih.gov/32080622/"],
  ],
  "ferro-gsh-turnover": [
    ["MRP1を介すグルタチオン放出と細胞感受性", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6424331/"],
    ["ヒト胃がん細胞でのCDO1とGSH量の関係", "https://pubmed.ncbi.nlm.nih.gov/29144989/"],
  ],
};

const ferroControlTargets = {
  "ferro-diet-pufa": ["pufa-remodeling", "peroxidation"],
  "ferro-ros-exposures": ["ferro-fenton", "peroxidation", "ferro-xct-inhibitors"],
  "ferro-xct-inhibitors": ["gsh-supply"],
  "ferro-gpx4-inhibitors": ["gpx4"],
  "ferro-fin56": ["gpx4", "ferro-fsp1"],
  "ferro-fino2": ["ferro-fenton", "ferro-alkoxyl"],
  "ferro-radical-inhibitors": ["peroxidation", "radical-trapping"],
  "ferro-iron-pool": ["ferro-fenton"],
  "ferro-membrane-control": ["ferro-acsl4", "ferro-pufa-pe"],
  "ferro-gsh-turnover": ["gsh-supply", "ferro-cdo1", "gpx4"],
  "ferro-cdo1": ["ferro-gsh-turnover"],
  "ferro-il4i1": ["peroxidation"],
};

function ferroControlTable(path) {
  const table = element("table", "", "organ-fuel-table");
  table.append(element("caption", "講義図の誘導剤・抑制剤と作用点"));
  const heading = element("tr");
  for (const label of ["作用点", "講義に出る因子"]) {
    const header = element("th", label);
    header.scope = "col";
    heading.append(header);
  }
  const head = element("thead");
  head.append(heading);
  const body = element("tbody");
  for (const [target, factors] of ferroControlRows) {
    const row = element("tr");
    const header = element("th", target);
    header.scope = "row";
    const cell = element("td");
    for (const [id, label] of factors) {
      if (cell.childNodes.length) cell.append(element("br"));
      const link = element("a", label);
      link.href = "#" + stageRoute(path, path.steps.findIndex(step => step.id === id));
      cell.append(link);
    }
    row.append(header, cell);
    body.append(row);
  }
  table.append(head, body);
  return table;
}

function ferroptosisMap(path) {
  const figure = element("div");
  figure.append(structureBranchFigure(path, [
    ["pubchem-5289133",155,108,"アラキドン酸を含むPE"],
    ["literature-313801402",420,108,"15(S)-HpETE-PE"],
    ["literature-313801401",685,108,"15(S)-HETE-PE"],
    [null,288,175,"図は過酸化物の一例"],
  ], [
    ["peroxidation","M237 107 H331",284,88,"脂質過酸化"],
    ["gpx4",{
      main:"M509 107 H598",
      partners:{compounds:["C00051","C00127","C00001"], point:[553,107], tangent:[1,0], normal:[0,1], partnerSpread:49, partnerReach:52,
        labels:{C00051:"GSH",C00127:"GSSG"}},
    },553,88,"GPX4"],
  ],211,164,"膜リン脂質の過酸化とGPX4による還元","-core",
    {depictions:window.ferroptosisLipidComparisonVectors}));
  figure.append(structureBranchFigure(path, [
    ["C00219",139,81,"アラキドン酸"], ["C02249",420,81,"アラキドノイルCoA"],
    ["pubchem-5289133",701,81,"アラキドン酸を含むPE"],
    ["literature-313801402",701,233,"15(S)-HpETE-PE"],
    ["C00027",139,215,"過酸化水素"], [null,405,215,"ヒドロキシラジカル"],
    ["literature-313801401",701,408,"15(S)-HETE-PE"],
    ["pubchem-9547068",139,408,"リゾPE"], ["pubchem-5280893",420,408,"遊離15(S)-HpETE"],
  ], [
    ["ferro-acsl4","M224 76 H331",278,61,"ACSL4"],
    ["ferro-pufa-pe","M505 76 H612",558,61,"LPLAT"],
    ["ferro-lox-pe","M701 132 V185",760,163,"15-LOX"],
    ["ferro-fenton","M224 214 H308",267,198,"Fe²⁺"],
    ["ferro-ipla2","M641 288 H280 L160 363 M280 288 L407 363",446,277,"iPLA₂β"],
    ["gpx4","M701 286 V361",757,327,"GPX4"],
  ],466,166,"過酸化リン脂質の生成と除去","-membrane"));
  figure.append(structureBranchFigure(path, [
    ["C00491",135,75,"シスチン"], ["C00051",135,215,"グルタチオン（GSH）"],
    ["C00127",420,215,"酸化型（GSSG）"],
    ["C05422",420,75,"酸化型ビタミンC"],
    ["C00072",700,75,"アスコルビン酸"], ["C02477",700,215,"α-トコフェロール"],
    ["pubchem-5281915",420,376,"ユビキノン-10"], ["pubchem-9962735",700,376,"ユビキノール-10"],
    ["C02953",420,531,"7,8-ジヒドロビオプテリン（BH₂）"],
    ["C00272",700,531,"テトラヒドロビオプテリン（BH₄）"],
  ], [
    ["gsh-supply","M135 125 V168",210,151,"xCT・GSH合成"],
    ["ferro-gsr","M337 216 H219",278,202,"GSR"],
    ["ferro-dehydroascorbate","M505 73 H613",560,56,"GSH"],
    ["radical-trapping","M700 126 V169",766,151,"還元"],
    ["ferro-fsp1","M505 361 H613",558,345,"FSP1"],
    ["ferro-dhodh","M505 390 H613",558,413,"DHODH"],
    ["ferro-bh4","M505 528 H613",558,514,"DHFR"],
  ],590,163,"脂質過酸化を抑える還元系","-antioxidants"));
  const details = element("ul","","refs");
  for (const id of ["pufa-remodeling", "ferro-pufa-classes", "peroxidation", "ferro-alkoxyl",
    "ferro-enzyme-vs-auto", "ferro-other-phospholipases", "ferro-control", "ferro-sterols"]) {
    const index = path.steps.findIndex(step => step.id === id);
    const item = element("li");
    const link = element("a",path.steps[index].title);
    link.href = "#" + stageRoute(path,index);
    item.append(link);
    details.append(item);
  }
  figure.append(details);
  return figure;
}

function lipidAutoxidationMap(path) {
  const figure = element("div");
  figure.append(structureBranchFigure(path, [
    ["C01595",420,69,"リノール酸"],
    [null,420,165,"アリルラジカル（C8 ⇄ C10）"],
    ["literature-313801404",213,291,"C8ヒドロペルオキシ体"],
    ["literature-313801405",627,291,"C10ヒドロペルオキシ体"],
    ["literature-313801406",213,461,"2,5-ウンデカジエナール"],
    ["literature-313801407",627,461,"3-ノネナール"],
  ], [
    ["linoleate-c8-radical","M420 121 V147",503,139,"H原子の引き抜き"],
    ["linoleate-8-hydroperoxide","M415 183 H213 V242",300,213,"C8への酸素付加"],
    ["linoleate-10-hydroperoxide","M425 183 H627 V242",542,213,"C10への酸素付加"],
    ["linoleate-8-fragment","M213 343 V414",282,380,"C7–C8切断"],
    ["linoleate-10-fragment","M627 343 V414",705,380,"C9–C10切断"],
  ],519,218));
  const link = element("a","講義図に併記された4-ヒドロキシノネナールを見る");
  link.href = "#" + stageRoute(path,path.steps.findIndex(step => step.id === "linoleate-hne"));
  figure.append(link);
  return figure;
}

function lipoproteinComposition() {
  const panel = element("div");
  const table = element("table", "", "organ-fuel-table");
  table.append(element("caption","講義p.31の組成例（%）"));
  const headers = ["粒子","TAG","タンパク質","リン脂質","コレステロール・エステル"];
  const head = table.createTHead().insertRow();
  for (const label of headers) head.append(element("th",label));
  const body = table.createTBody();
  for (const [name,...values] of [
    ["キロミクロン",90,2,3,5], ["VLDL",60,5,15,20],
    ["LDL",10,20,20,50], ["HDL",5,40,30,25],
  ]) {
    const row = body.insertRow();
    const label = element("th",name);
    label.scope = "row";
    row.append(label,...values.map(value => element("td",String(value))));
  }
  panel.append(table);
  return panel;
}

function sterolHomeostasisMap(path) {
  const figure = element("div");
  const [entry, uptake, regulation] = [
    structureBranchFigure(path, [
      [null,420,42,"LDLのApoB-100と細胞表面のLDL受容体"],
      [null,420,154,"クラスリン被覆小胞"],
      [null,420,266,"エンドソーム"],
      [null,195,392,"LDL受容体は細胞膜へ戻る"],
      [null,590,392,"LDL粒子はリソソームへ進む"],
      [null,590,504,"遊離コレステロール"],
    ], [
      ["sterol-ldlr-entry","M420 67 V130",506,103,"結合・取り込み"],
      ["sterol-ldlr-entry","M420 179 V242",506,215,"脱被覆後に輸送"],
      ["sterol-ldlr-recycling",{inputs:["M420 290 V323"],outputs:["M420 323 H195 V369","M420 323 H590 V369"],eventLabelOnInput:true},420,309,"酸性で解離"],
      ["sterol-ldlr-recycling","M590 417 V480",590,450,"エステルを加水分解"],
    ], 538, 0, "LDLの取り込みと遊離コレステロールの供給", "-ldl-entry"),
    structureBranchFigure(path,[
      [null,136,42,"食事・胆汁"], [null,136,189,"小腸上皮"],
      [null,420,42,"細胞表面のLDL受容体"], [null,420,189,"エンドソーム"],
      [null,162,340,"LDL受容体の再利用"], [null,420,340,"リソソーム"],
      [null,675,189,"PCSK9結合LDL受容体"], [null,675,340,"LDL受容体の分解"],
      [null,145,455,"細胞膜コレステロール"], [null,145,596,"小胞体コレステロール"],
      [null,670,455,"血管壁のLDL"], [null,670,596,"泡沫細胞"],
    ],[
      ["sterol-npc1l1","M136 67 V165",208,123,"NPC1L1"],
      ["sterol-ldlr-entry","M420 67 V165",489,123,"取り込み"],
      ["sterol-ldlr-recycling","M420 213 V260 H162 V319 M420 260 V319",270,245,"解離・選別"],
      ["sterol-pcsk9","M675 215 V319",746,271,"分解へ"],
      ["sterol-aster","M145 481 V574",205,535,"Aster"],
      ["sterol-oxidized-ldl","M670 481 V574",544,535,"酸化LDLの取り込み"],
    ],636,150,"LDL取り込み・受容体の分解・膜間輸送","-uptake"),
    structureBranchFigure(path,[
      [null,225,33,"ステロールが少ないとき"],
      [null,225,104,"小胞体 SCAP–SREBP"],
      [null,225,213,"ゴルジ体のSREBP"],
      [null,225,322,"内腔側を切断したSREBP"],
      [null,225,431,"核内のN末端断片"],
      [null,125,562,"HMGCRの転写↑（合成）"],
      [null,365,562,"LDLRの転写↑（取り込み）"],
      [null,622,33,"ステロールが多いとき"],
      [null,622,104,"コレステロール・25-ヒドロキシ体"],
      [null,622,213,"SCAP–SREBPを小胞体に保持"],
      ["C01724",622,322,"ラノステロール"],
      [null,622,431,"HMG-CoA還元酵素の分解"],
      [null,622,511,"オキシステロールでLXRが活性化"],
      [null,622,652,"細胞からの排出を促進"],
    ],[
      ["sterol-srebp-transport","M225 128 V192",291,160,"COPII"],
      ["sterol-srebp-s1p","M225 237 V301",291,269,"S1P"],
      ["sterol-srebp-s2p","M225 346 V410",291,378,"S2P"],
      ["sterol-sre",{inputs:["M225 455 V509"],outputs:["M225 509 H125 V541","M225 509 H365 V541"],eventLabelOnInput:true},225,483,"SREに結合"],
      ["sterol-insig-retention","M622 128 V192",702,160,"INSIG"],
      ["sterol-insig-hmgcr","M622 375 V410",702,392,"INSIG"],
      ["sterol-lxr-efflux","M622 535 V630",716,580,"ABCA1など"],
    ],690,144,"SREBPとLXRによるコレステロールの調節","-regulation",{depictions:window.pathwayComparisonVectors}),
  ];
  const uptakeCaption = element("figcaption", "LDLはエンドソームで受容体から外れる。リソソームに運ばれたLDLからは、コレステロールエステルの加水分解で遊離コレステロールが生じる。");
  const particleOrigin = element("a", "血液中でLDLができる経路");
  particleOrigin.href = "#lipoprotein-transport/lipo-idl-ldl";
  uptakeCaption.append(" ", particleOrigin, " ・ ",
    externalLink("LDL由来のコレステロールエステルの加水分解を調べた実験", "https://pubmed.ncbi.nlm.nih.gov/241998/"));
  entry.append(uptakeCaption);
  const regulationCaption = element("figcaption", "左の↑は転写が増えることを表す。ステロールが少ないと、核内のSREBPは合成酵素とLDL受容体の発現を増やす。右の三段は別々の応答を示す。上段ではSREBPの活性化が抑えられ、中段では合成酵素の分解が進む。下段ではLXRの働きでコレステロールの排出が進む。LXRがIDOLの発現を増やす経路では、LDL受容体の分解が促される。");
  const cholesterolToApoAI = element("a", "ABCA1を介してApoA-Iへ脂質が渡る段階");
  cholesterolToApoAI.href = "#lipoprotein-transport/lipo-hdl-abca1";
  regulationCaption.append(" ", cholesterolToApoAI, " ・ ",
    externalLink("ステロール量とSREBPの小胞体での保持を調べた実験", "https://pubmed.ncbi.nlm.nih.gov/12202038/"),
    " ・ ", externalLink("ステロール不足と二つの遺伝子の転写調節を調べた実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC18604/"));
  regulation.append(regulationCaption);
  entry.dataset.courseDiagram = "";
  regulation.dataset.courseDiagram = "";
  figure.append(entry, uptake, regulation);
  const idol = structureBranchFigure(path, [
    [null,420,42,"LXRが活性化"], [null,420,154,"IDOLの発現が増える"],
    [null,420,266,"LDL受容体の分解が進む"],
  ], [
    ["sterol-lxr-idol","M420 67 V130",507,103,"転写を誘導"],
    ["sterol-lxr-idol","M420 179 V242",515,215,"受容体をユビキチン化"],
  ], 300, 0, "IDOLによるLDL受容体の調節", "-idol");
  const source = element("figcaption");
  source.append(externalLink("LXRとIDOLによるLDL受容体の調節を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/19520913/"));
  idol.append(source);
  figure.append(idol);
  return figure;
}

function saturatedMonoChainMap(path) {
  return structureBranchFigure(path, [
    [null,108,33,"飽和脂肪酸"], [null,290,33,"n-7"], [null,502,33,"n-9"],
    [null,720,33,"ミード酸の分岐"],
    ["C00412",108,111,"ステアロイルCoA（18:0）"],
    ["C02041",108,254,"20:0-CoA"], ["C16528",108,397,"22:0-CoA"],
    ["C16529",108,540,"24:0-CoA"], ["C21932",108,683,"26:0-CoA"],
    ["C21934",108,826,"28:0-CoA"], [null,108,965,"＞C30:0（講義図）"],
    ["chebi-53152",290,111,"16:1 Δ9"],
    ["C21945",290,254,"18:1 Δ11（バクセノイル）"],
    ["C00510",502,111,"18:1 Δ9（オレオイル）"],
    ["C16530",502,254,"20:1 Δ11"], ["C16531",502,397,"22:1 Δ13"],
    ["C16532",502,540,"24:1 Δ15"],
    ["C21935",720,111,"18:2 Δ6,9"],
    ["C21937",720,254,"20:2 Δ8,11"], ["C21939",720,397,"20:3 Δ5,8,11"],
  ], [
    ["chain-sat-20","M108 166 V205",165,190,"ELOVL3・7・1"],
    ["chain-sat-22","M108 309 V348",165,333,"ELOVL3・1・7"],
    ["chain-sat-24","M108 452 V491",155,476,"ELOVL1・3"],
    ["chain-sat-26","M108 595 V634",155,619,"ELOVL1・4"],
    ["chain-sat-28","M108 738 V777",155,762,"ELOVL1・4"],
    ["chain-sat-beyond","M108 881 V943",153,915,"ELOVL4"],
    ["chain-n7-18","M290 166 V205",357,190,"ELOVL6・5"],
    ["chain-n9-20","M502 166 V205",570,190,"ELOVL3・7"],
    ["chain-n9-22","M502 309 V348",563,333,"ELOVL1"],
    ["chain-n9-24","M502 452 V491",563,476,"ELOVL1"],
    ["chain-mead-delta6","M568 111 H654",611,94,"FADS2"],
    ["chain-mead-20-2","M720 166 V205",783,190,"ELOVL？"],
    ["chain-mead-delta5","M720 309 V348",778,333,"FADS1"],
  ],989,126);
}

function erFattyElongationMap(path) {
  return structureBranchFigure(path, [
    ["C00154",170,92,"パルミトイルCoA（C16:0）"],
    ["chebi-53152",670,92,"パルミトレオイルCoA（n-7）"],
    ["C16216",170,239,"3-オキソステアロイルCoA"],
    ["pubchem-45479262",670,239,"(3R)-3-ヒドロキシステアロイルCoA"],
    ["C16218",670,395,"trans-Δ²-オクタデセノイルCoA"],
    ["C00412",170,395,"ステアロイルCoA（C18:0）"],
    ["C00510",170,553,"オレオイルCoA（n-9）"],
  ], [
    ["scd-palmitoleoyl","M275 92 H560",420,75,"SCD・Δ9不飽和化"],
    ["er-elovl6","M170 143 V188",290,175,"ELOVL6・縮合"],
    ["er-kar","M275 239 H560",420,222,"KAR・還元"],
    ["er-hacd","M670 290 V344",545,326,"HACD・脱水"],
    ["er-ter","M560 395 H275",420,378,"TER・還元"],
    ["scd-oleoyl","M170 447 V502",298,478,"SCD・Δ9不飽和化"],
  ],625,172);
}

function fattyOxidationBranchMap(path) {
  if (path.id === "carnitine-shuttle") {
    return structureBranchFigure(path, [
      [null,180,32,"外膜の細胞質側"], [null,650,32,"外膜と内膜の間"],
      ["C00154",180,116,"パルミトイルCoA"], ["C02990",650,116,"パルミトイルカルニチン"],
      [null,420,267,"内膜"], [null,420,332,"ミトコンドリア基質"],
      ["C02990",650,422,"パルミトイルカルニチン"], ["C00154",180,422,"パルミトイルCoA"],
      ["C00024",180,584,"β酸化で生じたアセチルCoA"], ["C02571",650,584,"アセチルカルニチン"],
    ], [
      ["cpt1-palmitoylcarnitine","M287 116 H540",415,99,"CPT1"],
      ["cact-acylcarnitine","M650 168 V370",548,267,"CACT交換輸送"],
      ["cpt2-palmitoylcoa","M540 422 H287",415,405,"CPT2"],
      ["crat-acetylcarnitine","M287 584 H540",415,567,"CRAT"],
    ],662,180);
  }
  return structureBranchFigure(path, [
    ["chebi-53152",190,90,"パルミトレオイルCoA（16:1 9Z）"],
    ["chebi-195601",650,90,"デセノイルCoA（10:1 3Z）"],
    ["C05275",650,248,"デセノイルCoA（10:1 2E）"],
    ["C05264",650,407,"(3S)-3-ヒドロキシデカノイルCoA"],
    ["C00100",190,553,"奇数鎖の末端・プロピオニルCoA"],
    ["C00091",650,553,"サクシニルCoA"],
  ], [
    ["palmitoleoyl-shortening","M293 90 H547",421,73,"β酸化3周"],
    ["eci-cis-trans","M650 144 V195",542,178,"ECI・異性化"],
    ["decenoyl-hydration","M650 303 V355",533,336,"二重結合の水和"],
    ["odd-chain-propionyl","M293 553 H547",421,536,"炭素を1個加えて転位"],
  ],630,170);
}

function reactionCycleFigure(path, nodes, edges, caption = path.title) {
  const radius = 296;
  const centerX = 580;
  const centerY = 440;
  const delta = 2 * Math.PI / nodes.length;
  const start = -Math.PI / 2 - (nodes.length === 9 ? delta / 2 : 0);
  const point = (angle, distance = radius, tangent = 0) => [
    centerX + distance * Math.cos(angle) - tangent * Math.sin(angle),
    centerY + distance * Math.sin(angle) + tangent * Math.cos(angle),
  ];
  const figure = element("figure", "", "cofactor-map circular-pathway");
  const svg = svgElement("svg", {viewBox:"0 -40 1160 960", role:"group",
    "aria-label":caption + "の真円の回路図", "data-cycle":path.id});
  const markerId = path.id + "-cycle-tip-" + nodes.map(([compound]) => compound).join("-");
  const marker = svgElement("marker", {id:markerId, viewBox:"0 0 9 8", refX:8, refY:4,
    markerWidth:7, markerHeight:6, orient:"auto-start-reverse"});
  marker.append(svgElement("path", {d:"M0 0 L9 4 L0 8 Z", fill:"currentColor"}));
  const defs = svgElement("defs", {});
  defs.append(marker);
  svg.append(defs);
  function label(x, y, value, className) {
    const label = svgElement("text", {x,y, class:className, "text-anchor":"middle"});
    label.textContent = value;
    return label;
  }
  function line(group, d, className, direction) {
    const attrs = {d, class:className, fill:"none"};
    if (direction) attrs["marker-" + direction] = "url(#" + markerId + ")";
    group.append(svgElement("path", attrs));
  }
  function nodeGap(index, angle, direction) {
    const [compound, name] = nodes[index];
    const [x, y] = point(angle);
    const labelWidth = Array.from(name || termName({compound}))
      .reduce((width, character) => width + (/[^\x00-\x7F]/.test(character) ? 24 : 13), 0);
    let clear = .15;
    for (let gap = clear; gap < delta * .46; gap += .015) {
      const [px, py] = point(angle + gap * direction);
      const besideStructure = compound && Math.abs(px - x) < 63 && py > y - 44 && py < y + 20;
      const besideName = Math.abs(px - x) < labelWidth / 2 + 8 &&
        py > y + (compound ? 8 : -21) && py < y + (compound ? 41 : 16);
      if (besideStructure || besideName) clear = gap + .025;
    }
    return Math.min(clear, delta * .47);
  }
  function sideBranch(group, terms, incoming, angle, paired) {
    if (!terms.length) return;
    const direction = incoming ? -1 : 1;
    const spread = direction * (paired ? Math.min(64, delta * 68) : 30);
    const junction = point(angle);
    const endpoint = point(angle, radius + 94, spread);
    const branchControl = point(angle, radius + 64, spread);
    const trunkControl = point(angle, radius, direction * Math.min(34, delta * 24));
    if (incoming) {
      line(group, `M${endpoint} C${branchControl} ${trunkControl} ${junction}`, "cycle-input");
    } else {
      line(group, `M${junction} C${trunkControl} ${branchControl} ${endpoint}`, "cycle-output", "end");
    }
    const [x, y] = point(angle, radius + 108, spread);
    const anchor = Math.cos(angle) > .5 ? "start" : Math.cos(angle) < -.5 ? "end" : "middle";
    const names = terms.map(term => typeof term === "string" ? term : atlasSideText(term));
    names.forEach((name, index) => {
      const offset = Math.sin(angle) < 0 ? index - names.length + 1 : index;
      group.append(chemistrySvgLabel([{value:name}],{x,y:y+5+19*offset,size:16,anchor,className:"cycle-partner"}));
    });
  }

  nodes.forEach(([compound, name], i) => {
    const next = nodes[(i + 1) % nodes.length][0];
    const angle = start + i * delta;
    const mid = angle + delta / 2;
    const [key, title, targetId, overrides = {}] = edges[i];
    const target = targetId ? byId.get(targetId) : path;
    const index = target.steps.findIndex(step => step.id === key);
    const step = target.steps[index];
    const route = step ? stageRoute(target, index) : targetId;
    const gap = nodeGap(i, angle, 1);
    const nextGap = nodeGap((i + 1) % nodes.length, angle + delta, -1);
    const junction = point(mid);
    const d = `M${point(angle + gap)} A${radius} ${radius} 0 0 1 ${point(angle + delta - nextGap)}`;
    line(svg, d, "cycle-backbone", "end");
    const inputs = overrides.inputs || (step?.substrates || []).filter(term => term.compound !== compound);
    const outputs = overrides.outputs || (step?.products || []).filter(term => term.compound !== next);
    if (key === "R00432-6") {
      inputs[inputs.findIndex(term => term.compound === "C00035")] = "GDP／ADP";
      outputs[outputs.findIndex(term => term.compound === "C00044")] = "GTP／ATP";
    }
    sideBranch(svg, inputs, true, mid, outputs.length > 0);
    sideBranch(svg, outputs, false, mid, inputs.length > 0);

    const width = Array.from(title).reduce((total, character) => total +
      (/[^\x00-\x7F]/.test(character) ? 17 : 10), 0);
    const labelDepth = Math.max(57, 21 + Math.abs(Math.cos(mid)) * width / 2);
    const [lx, ly] = point(mid, radius - labelDepth);
    const labelOffset = { "R01325-2": -26, "R00432-6": 28 }[key] ?? 0;
    const caption = label(lx + labelOffset, ly + 5, title, "cycle-enzyme");
    if (route) {
      const link = svgElement("a", {href:"#" + route, "aria-label":step?.title || title, class:"cycle-reaction"});
      if (!step && targetId) {
        link.append(svgElement("rect", {x:lx-width/2-7, y:ly-15, width:width+14, height:29, class:"cycle-path-label"}));
      }
      caption.setAttribute("data-reaction-label", "");
      link.append(caption);
      svg.append(link);
    } else {
      svg.append(caption);
    }
    const [leadX, leadY] = point(mid, radius - labelDepth * .69);
    svg.insertBefore(svgElement("line", {x1:leadX, y1:leadY,
      x2:junction[0], y2:junction[1], class:"enzyme-leader"}), svg.lastChild);

    if (key === "R00432-6") {
      const alternate = target.steps.findIndex(record => record.id === "tca-scs-atp");
      const atp = svgElement("a", {href:"#" + stageRoute(target, alternate), class:"cycle-reaction",
        "aria-label":"サクシニルCoAシンテターゼ（ATP型）"});
      const [x, y] = point(mid, radius - 100);
      atp.append(label(x + 12, y + 5, "SCS（ATP型）", "cycle-enzyme"));
      svg.append(atp);
    }

  });

  for (const [i, [compound, title]] of nodes.entries()) {
    const [x, y] = point(start + i * delta);
    const parts = [svgElement("rect", {x:x-71,y:y-43,width:142,height:88,rx:8, class:"cycle-molecule-bg"})];
    if (compound) {
      const folateDepiction = path.id === "folate-sulfur"
        ? window.folateCycleComparisonVectors?.[compound] ?? window.folateSulfurComparisonVectors?.[compound]
        : undefined;
      const depiction = folateDepiction ?? (path.id === "urea" ? window.pathwayComparisonVectors?.[compound]
        : path.id === "lactate" ? window.studyMetaboliteComparisonVectors?.[compound]
          : window.metabolicBackboneVectors?.[path.id]?.[compound]);
      const drawing = markCarbons(structureSvg(compound, undefined, depiction),
        path.id === "urea" ? ureaNitrogenMarks(compound) : undefined);
      if (!depiction) fitStructureBox(drawing, compound, 110, 53);
      for (const [key, value] of Object.entries({x:x-55, y:y-39, width:110, height:53})) {
        drawing.setAttribute(key, value);
      }
      parts.push(drawing);
    }
    const caption = title || termName({compound});
    parts.push(label(x, y + (compound ? 32 : 5), caption, "cycle-metabolite"));
    svg.append(linkedCompoundDrawing(compound, caption, ...parts));
  }
  const cycleTitle = label(centerX, centerY + 7, "", "cycle-title");
  const titleLines = {
    "リンゴ酸–アスパラギン酸シャトル": ["リンゴ酸–アスパラギン酸", "シャトル"],
    "γ-グルタミル回路（システインの例）": ["γ-グルタミル回路", "（システインの例）"],
  }[caption] || [caption];
  titleLines.forEach((value, i) => {
    const span = svgElement("tspan", {x:centerX, y:centerY + 7 + (i - (titleLines.length - 1) / 2) * 34});
    span.textContent = value;
    cycleTitle.append(span);
  });
  svg.append(cycleTitle);
  figure.append(svg);
  return figure;
}

function citrateCycleMap(path) {
  const nodes = [
    ["C00036", "オキサロ酢酸"], ["C00158", "クエン酸"], ["C00417", "cis-アコニット酸"],
    ["C00311", "イソクエン酸"],
  ];
  if (path.id === "glyoxylate-cycle") {
    return reactionCycleFigure(path, [...nodes, ["C00048", "グリオキシル酸"], ["C00149", "リンゴ酸"]], [
      ["glyox-citrate", "クエン酸シンターゼ"], ["glyox-aconitate", "アコニターゼ"], ["glyox-isocitrate", "アコニターゼ"],
      ["glyox-lyase", "イソクエン酸リアーゼ"], ["glyox-malate", "MS"], ["glyox-oaa", "MDH"],
    ]);
  }
  return reactionCycleFigure(path, [...nodes, ["C00026", "α-ケトグルタル酸"], ["C00091", "サクシニルCoA"],
    ["C00042", "コハク酸"], ["C00122", "フマル酸"], ["C00149", "リンゴ酸"]], [
    ["R00351-1", "CS"], ["R01325-2", "アコニターゼ"], ["R01900-3", "アコニターゼ"],
    ["R00709-4", "IDH"], ["R08549-5", "α-KGDH"], ["R00432-6", "SCS（GTP型）"],
    ["R02164-7", "SDH（複合体II）"], ["R01082-8", "フマラーゼ"], ["R00342-9", "MDH"],
  ]);
}

function carnitineCycleMap(path) {
  return reactionCycleFigure(path, [
    ["C00318", "外膜側のカルニチン"], ["C02990", "外膜側のアシルカルニチン"],
    ["C02990", "基質のアシルカルニチン"], ["C00318", "基質のカルニチン"],
  ], [
    ["cpt1-palmitoylcarnitine", "CPT1"], ["cact-acylcarnitine", "CACT（基質へ）"],
    ["cpt2-palmitoylcoa", "CPT2"], ["cact-acylcarnitine", "CACT（膜間腔側へ）"],
  ], "カルニチンシャトル");
}

function visualCycleMap(path) {
  return reactionCycleFigure(path, [
    ["C02110", "11-cis-レチナール"], ["C00376", "all-trans-レチナール"],
    ["C00473", "all-trans-レチノール"], ["C02075", "all-trans-レチニルエステル"],
    ["C00899", "11-cis-レチノール"],
  ], [
    ["retinal-light", "光異性化"],
    ["retinol-retinal", "レチノールデヒドロゲナーゼ", null, {inputs:["NAD(P)H"],outputs:["NAD(P)⁺"]}],
    ["retinyl-storage", "LRAT"], ["rpe65", "RPE65"], ["rdh5", "RDH5"],
  ], "視サイクル");
}

function vitaminKCycleMap(path) {
  return reactionCycleFigure(path, [
    ["C03313", "還元型ビタミンK"], ["C05849", "ビタミンKエポキシド"],
    [null, "ビタミンKキノン"],
  ], [
    ["ggcx", "GGCX"], ["vkor-epoxide", "VKORC1"], ["vitamin-k-recycling", "キノン還元酵素"],
  ], "ビタミンKサイクル");
}

function pyruvateOxidationMap(path) {
  const figure = structureBranchFigure(path, [
    [null, 420, 25, "ミトコンドリア基質"],
    ["C00022", 160, 115, "ピルビン酸"],
    ["C00010", 419, 115, "CoA"],
    ["C00003", 681, 115, "NAD⁺"],
    ["C00011", 160, 368, "CO₂"],
    ["C00024", 419, 368, "アセチルCoA"],
    ["C00004", 681, 368, "NADH"],
  ], [
    ["R00209-1", {
      inputs:["M160 165 V212 H419 V238", "M419 165 V238", "M681 165 V212 H419 V238"],
      outputs:["M419 238 V277 H160 V315", "M419 238 V315", "M419 238 V277 H681 V315"],
    },419,242,"ピルビン酸デヒドロゲナーゼ複合体"],
  ],426,220,"ピルビン酸の酸化的脱炭酸","-oxidation",{depictions:window.studyMetaboliteComparisonVectors});
  figure.dataset.courseDiagram = "";
  figure.append(element("figcaption", "上段は使われる分子、下段はできる分子を示す。ピルビン酸の炭素はCO₂とアセチルCoAに分かれる。NAD⁺が電子を受け取り、NADHとH⁺が生じる。"));
  return figure;
}

function coriCycleMap(path) {
  return reactionCycleFigure(path, [
    ["C00031", "筋のグルコース"], ["C00022", "筋のピルビン酸"], ["C00186", "筋の乳酸"],
    ["C00186", "肝の乳酸"], ["C00022", "肝のピルビン酸"], ["C00031", "肝のグルコース"],
  ], [
    [null, "筋の解糖", "gly", {inputs:["ADP", "Pi", "NAD⁺"], outputs:["ATP", "NADH", "H₂O", "H⁺"]}],
    ["R00703-1", "筋のLDH"], [null, "血液で肝へ"],
    ["neo-lactate-oxidation", "肝のLDH", "neo"],
    [null, "肝の糖新生", "neo", {inputs:["ATP", "GTP", "NADH", "H₂O"], outputs:["ADP", "GDP", "Pi", "NAD⁺"]}],
    [null, "血液で筋へ"],
  ], "Cori回路");
}

function methionineCycleMap(path) {
  const folate = path.id === "folate-sulfur";
  return reactionCycleFigure(path, [
    ["C00155", "ホモシステイン"], ["C00073", "メチオニン"], ["C00019", "SAM"], ["C00021", "SAH"],
  ], [
    folate ? ["folate-methionine", "メチオニンシンターゼ（MTR）", null,
      {inputs:["5-メチルTHF"], outputs:["THF"]}] : ["bhmt-remethylation", "BHMT"],
    [folate ? "folate-mat" : "methionine-sam", "MAT"],
    folate ? ["folate-sam-transfer", "メチルトランスフェラーゼ", null,
      {inputs:["メチル基受容体"], outputs:["メチル化された受容体"]}] : ["pemt-methylation-one", "PEMT"],
    [folate ? "folate-sah" : "sah-hydrolysis", "SAHヒドロラーゼ（AHCY）"],
  ], "メチオニン回路");
}

function folateCycleMaps(path) {
  const diagrams = element("div");
  diagrams.append(methionineCycleMap(path), reactionCycleFigure(path, [
    ["C00101", "THF"], ["C00143", "5,10-メチレンTHF"], ["C00440", "5-メチルTHF"],
  ], [
    ["folate-serine", "SHMT", null, {inputs:["セリン"], outputs:["グリシン", "H₂O"]}],
    ["folate-methyl", "MTHFR"],
    ["folate-methionine", "MTR", null, {inputs:["ホモシステイン"], outputs:["メチオニン"]}],
  ], "葉酸の一炭素回路"));
  return diagrams;
}

function cholineRecyclingCycleMap(path) {
  return reactionCycleFigure(path, [
    ["C00157", "ホスファチジルコリン"], ["C04233", "リゾPC"], ["C00670", "GPC"],
    ["C00114", "コリン"], ["C00588", "ホスホコリン"], ["C00307", "CDP-コリン"],
  ], [
    ["pnpla8-pc-hydrolysis", "PC加水分解"], ["pnpla7-lpc-hydrolysis", "リゾPC加水分解"],
    ["gpc-choline-recovery", "コリンを回収"], ["choline-kinase-recycle", "コリンキナーゼ"],
    ["pc-cytidylyltransferase", "CDP-コリン合成"], ["pc-kennedy-reassembly", "PCを再合成"],
  ], "コリンの再利用");
}

function trnaAminoacylationMap(path) {
  return structureBranchFigure(path, [
    ["C00407", 210, 64, "L-イソロイシン"],
    ["C00183", 628, 64, "L-バリン"],
    ["pubchem-156587283", 210, 218, "Ile–AMP"],
    ["literature-340819201", 628, 218, "Val–AMP"],
    ["literature-902325801", 210, 392, "Ile–tRNAᴵˡᵉ（A76）"],
    ["literature-444797101", 628, 392, "Val–tRNAᴵˡᵉ（A76）"],
    ["C00212", 440, 548, "切り離されたtRNA（A76）"],
    ["C00183", 744, 548, "L-バリン"],
  ], [
    ["ilers-ile-activate", "M210 112 V170", 285, 145, "ATPで活性化"],
    ["ilers-val-activate", "M628 112 V170", 702, 145, "誤って活性化"],
    ["ilers-ile-transfer", "M210 266 V343", 297, 305, "A76へ転移"],
    ["ilers-val-transfer", "M628 266 V343", 707, 305, "A76へ転移"],
    ["ilers-val-edit", {inputs: ["M628 440 V475"], outputs: ["M628 475 H440 V499", "M628 475 H744 V499"]},
      584, 491, "加水分解"],
  ], 613, 206, path.title, "", {depictions:window.studyRegisteredLectureComparisonVectors});
}

function cdpDagPhospholipidMap(path) {
  return structureBranchFigure(path, [
    ["pubchem-446066", 420, 66, "ホスファチジン酸（PA）"],
    ["pubchem-45934309", 215, 222, "CDP-DAG（小胞体）"],
    ["pubchem-45934309", 625, 222, "CDP-DAG（ミトコンドリア）"],
    ["chebi-73229", 215, 384, "ホスファチジルイノシトール（PI）"],
    ["literature-389216", 625, 384, "ホスファチジルグリセロールリン酸（PGP）"],
    ["pubchem-446440", 625, 546, "ホスファチジルグリセロール（PG）"],
    ["pubchem-49859692", 625, 708, "カルジオリピン"],
  ], [
    ["cdpdag-cds", "M403 114 V145 H215 V175", 292, 138, "CDS1・CDS2"],
    ["cdpdag-tamm41", "M437 114 V145 H625 V175", 526, 138, "TAMM41"],
    ["cdpdag-cdipt", "M215 271 V335", 269, 308, "CDIPT"],
    ["cdpdag-pgs1", "M625 271 V335", 677, 308, "PGS1"],
    ["cdpdag-ptpmt1", "M625 433 V497", 683, 470, "PTPMT1"],
    ["cdpdag-crls1", {
      inputs: ["M625 595 V623", "M690 222 H810 V623 H625"], outputs: ["M625 623 V659"],
    }, 692, 650, "CRLS1"],
  ], 780, 225);
}

function ethanolaminePhospholipidMap(path) {
  return structureBranchFigure(path, [
    ["C00189", 418, 58, "エタノールアミン"],
    ["C00346", 418, 194, "ホスホエタノールアミン"],
    ["C00570", 418, 330, "CDP-エタノールアミン"],
    ["pubchem-644078", 159, 330, "DAG（16:0/16:0）"],
    ["pubchem-445468", 418, 512, "PE（16:0/16:0）"],
  ], [
    ["pe-etnk", "M418 111 V146", 555, 134, "ETNK1・ETNK2"],
    ["pe-pcyt2", "M418 247 V281", 520, 268, "PCYT2"],
    ["pe-headgroup-transfer", {
      inputs: ["M159 383 V423 H418", "M418 383 V423"], outputs: ["M418 423 V464"],
    }, 559, 448, "EPT1・CEPT1"],
  ], 575, 235);
}

function phospholipidAcylSelectionMap(path) {
  return structureBranchFigure(path, [
    ["pubchem-460602",158,125,"1-パルミトイルLPC"],
    ["literature-297523201",684,69,"PC（16:0/20:4）"],
    ["pubchem-452110",684,216,"DPPC（16:0/16:0）"],
    ["pubchem-6419701",158,363,"1-パルミトイルLPA"],
    ["pubchem-24779561",684,363,"PA（16:0/22:6）"],
    ["pubchem-6441886",684,546,"網膜のPC（16:0/22:6）"],
  ], [
    ["lplat12-arachidonate-pc","M261 112 H301 Q331 112 331 88 Q331 68 361 68 H567",450,55,"LPCAT3（LPLAT12）"],
    ["lplat8-dppc","M261 138 H301 Q331 138 331 176 V188 Q331 209 361 209 H567",450,196,"LPCAT1（LPLAT8）"],
    ["lplat3-dha-pa","M261 363 H567",420,350,"AGPAT3（LPLAT3）"],
    ["lplat3-retinal-dha-pc","M684 417 V491",541,464,"DAGを経る経路"],
  ],620,190);
}

function adipocyteLipolysisMap(path) {
  const figure = structureBranchFigure(path, [
    ["literature-351084201",390,60,"トリアシルグリセロール（鎖3本）"],
    ["literature-351084202",390,240,"ジアシルグリセロール（鎖2本）"],
    ["literature-351084203",390,420,"モノアシルグリセロール（鎖1本）"],
    ["C00116",390,600,"グリセロール"],
  ], [
    ["adipose-atgl",{
      main:"M390 108 V185",
      partners:{compounds:["C00001","C00249"],point:[390,152],tangent:[0,1],normal:[-1,0],partnerReach:70,labels:{C00001:"H₂O",C00249:"脂肪酸"}},
    },470,153,"ATGL"],
    ["adipose-hsl",{
      main:"M390 288 V365",
      partners:{compounds:["C00001","C00249"],point:[390,332],tangent:[0,1],normal:[-1,0],partnerReach:70,labels:{C00001:"H₂O",C00249:"脂肪酸"}},
    },470,333,"HSL"],
    ["adipose-mgl",{
      main:"M390 468 V545",
      partners:{compounds:["C00001","C00249"],point:[390,512],tangent:[0,1],normal:[-1,0],partnerReach:70,labels:{C00001:"H₂O",C00249:"脂肪酸"}},
    },470,513,"MGL"],
  ],659,250,"脂肪滴での三段階の加水分解","-lipolysis",{depictions:window.studyRegisteredLectureComparisonVectors});
  figure.dataset.courseDiagram = "";
  figure.append(element("figcaption", "各段階で水を使って脂肪酸を1分子放出する。図は3本ともパルミチン酸の場合を示し、グリセロールの骨格を上から下へ追う。"));
  return figure;
}

function lipidFatesMap(path) {
  const figure = structureBranchFigure(path, [
    ["C00024",420,64,"アセチルCoA"],
    ["C00249",420,223,"パルミチン酸（脂肪酸の例）"],
    ["C00154",420,385,"パルミトイルCoA"],
    ["literature-351084201",148,385,"トリアシルグリセロール（TAG）"],
    ["pubchem-452110",690,385,"ジパルミトイルPC（DPPC）"],
    ["C00219",420,546,"アラキドン酸"],
    ["C00584",690,546,"プロスタグランジンE₂"],
  ], [
    [null,"M420 119 V173",345,151,"脂肪酸合成",false,false,"fa"],
    ["R01280-1","M420 278 V335",346,316,"CoAで活性化",false,false,"beta"],
    ["R02251-intestinal-dgat","M327 385 H240",283,363,"TAG合成",false,false,"lipid-digestion"],
    ["lplat8-dppc","M512 385 H602",556,363,"リン脂質合成",false,false,"phospholipid-acyl-selection"],
    [null,"M501 339 L567 302 V124 L502 78",616,176,"β酸化",false,false,"beta"],
    [null,"M514 546 H599",558,520,"COX経路",false,false,"prostanoids"],
  ],610,165,"脂肪酸の合成と行き先");
  figure.append(element("figcaption", "上段はパルミチン酸を例とする。最下段は遊離アラキドン酸から生じる脂質メディエーターの例。", "subtle"));
  return figure;
}

function nutrientOverviewMap(path) {
  return structureBranchFigure(path, [
    ["C00092",148,64,"グルコース6-リン酸"], [null,420,64,"グリコーゲン"],
    ["C00199",690,64,"リブロース5-リン酸"],
    ["C00111",148,228,"ジヒドロキシアセトンリン酸"], ["C00116",420,228,"グリセロール"],
    ["C00249",690,228,"脂肪酸（例：パルミチン酸）"],
    ["C00022",148,392,"ピルビン酸"], ["C00024",420,392,"アセチルCoA"], ["C00164",690,392,"アセト酢酸"],
    ["C00036",148,556,"オキサロ酢酸"], ["C00158",420,556,"クエン酸"], ["C00049",690,556,"アスパラギン酸"],
  ], [
    [null,"M241 64 H344",291,45,"貯蔵・動員",true,false,"glycogen"],
    [null,"M225 109 L253 144 H690 V119",465,133,"ペントースリン酸経路",false,false,"ppp"],
    [null,"M148 116 V177",190,151,"解糖",false,false,"gly"],
    [null,"M343 228 H244",292,206,"糖新生へ",false,false,"neo"],
    [null,"M148 280 V341",190,313,"解糖",false,false,"gly"],
    ["R00209-1","M243 392 H338",291,371,"酸化的脱炭酸",false,false,"pdh"],
    [null,"M650 279 L492 340",566,297,"β酸化",false,false,"beta"],
    [null,"M510 392 H608",552,371,"ケトン体合成",false,false,"ketone"],
    ["R00344-1","M148 444 V505",232,478,"カルボキシ化",false,false,"neo"],
    ["R00351-1",{inputs:["M420 446 V472","M244 556 H315 V472 H420"],outputs:["M420 472 V506"]},
      509,483,"クエン酸回路へ",false,false,"tca"],
    ["R00355-2","M148 610 V644 H690 V610",419,670,"アミノ基転移",true,false,"aa"],
  ],690,139,"三大栄養素が合流する代謝物","-carbon-hubs",
  {depictions:window.studyLipidSignalComparisonVectors?.glycerol});
}

function nutrientLipidBranches(path) {
  const figure = structureBranchFigure(path, [
    ["literature-351084201",420,64,"トリアシルグリセロール"],
    ["C00116",158,224,"グリセロール"],
    ["C00249",682,224,"脂肪酸（例：パルミチン酸）"],
    ["C00093",158,387,"グリセロール3-リン酸"],
    ["C00154",682,387,"パルミトイルCoA"],
    ["C00111",158,550,"ジヒドロキシアセトンリン酸"],
    ["C00024",682,550,"アセチルCoA"],
  ], [
    [null,"M411 119 V145 H158 V172",269,137,"脂肪分解",false,false,"adipocyte-lipolysis"],
    [null,"M429 119 V145 H682 V172",571,137,"脂肪分解",false,false,"adipocyte-lipolysis"],
    ["R00847-5","M158 277 V335",240,309,"リン酸化",false,false,"neo"],
    ["R01280-1","M682 277 V335",598,309,"CoAで活性化",false,false,"beta"],
    ["R00842-6","M158 440 V499",218,472,"酸化",false,false,"neo"],
    [null,"M682 440 V499",612,472,"β酸化",false,false,"beta"],
  ],615,156,"中性脂肪のグリセロールと脂肪酸の行き先","-triglyceride-branches",
  {depictions:{...window.studyLipidSignalComparisonVectors?.glycerol,...window.studyLipidComparisonVectors?.beta}});
  figure.append(element("figcaption",
    "脂肪滴のトリアシルグリセロールは段階的に加水分解され、グリセロールと脂肪酸を生じる。構造式には脂肪酸が3本ともパルミチン酸の例を示す。", "subtle"));
  return figure;
}

function gluconeogenesisMap(path) {
  const figure = element("div", "", "flow-figure");
  const center = 420;
  const side = 152;
  const interval = 130;
  const firstRow = 62;
  function chain(nodes, steps, title, suffix, height, branchNodes = [], branchEdges = [], rowInterval = interval) {
    const compounds = nodes.map(([compound, caption, marks], index) =>
      [compound, center, firstRow + index * rowInterval, caption, marks]);
    const edges = steps.map(([id, label, junction], index) => {
      const row = firstRow + index * rowInterval;
      return [id, junction || `M${center} ${row + 52} V${row + rowInterval - 49}`,
        625, row + 71, label];
    });
    const aligned = window.gluconeogenesisBackboneVectors;
    const depictions = {...window.phosphoglycerateVectors, ...aligned};
    const diagramNodes = [...compounds, ...branchNodes].map(([compound, x, y, caption, marks]) => {
      const positions = aligned?.[compound]?.carbonPositions;
      const alignedMarks = marks && positions
        ? marks.map(([, , group], index) => [...positions[index], group]) : marks;
      return [compound, x, y, caption, alignedMarks];
    });
    const diagram = structureBranchFigure(path, diagramNodes, [...edges, ...branchEdges],
      height, 146, title, "-" + suffix, {bondSizes:{C00022:24}, depictions});
    if (suffix === "hexose") {
      diagram.append(lectureText("figcaption",
        "グリセロールはジヒドロキシアセトンリン酸（DHAP）として合流する。DHAPとグリセルアルデヒド3-リン酸（GAP）の炭素3個ずつがつながり、炭素6個の糖になる。",
        "subtle"));
    }
    if (suffix === "er") {
      // Keep the course structure diagram intact when its transport details are supplemental.
      diagram.dataset.courseDiagram = "";
      const svg = diagram.querySelector("svg");
      const compartments = svgElement("g", {"pointer-events":"none"});
      for (const [name, top, bottom, fill] of [
        ["細胞質", 8, 128, "#f6f8fa"],
        ["小胞体内腔", 128, 387, "#e9f3fb"],
        ["細胞質", 387, 517, "#f6f8fa"],
        ["血液", 517, height - 8, "#fdf2eb"],
      ]) {
        const label = svgElement("text", {x:26,y:top+25,class:"cofactor-label"});
        label.textContent = name;
        compartments.append(svgElement("rect", {x:16,y:top,width:808,height:bottom-top,fill,stroke:"#a9bccd"}), label);
      }
      svg.insertBefore(compartments, svg.querySelector("defs").nextSibling);
    }
    return diagram;
  }
  const glycerolBalance = element("a", "グリセロールからグルコースまでの収支");
  glycerolBalance.href = "#neo/neo-glycerol-balance";
  figure.append(element("h3", "ピルビン酸からPEPへ（リンゴ酸を経由）"),
    chain([
      ["C00022", "ピルビン酸（細胞質）"],
      ["C00022", "ピルビン酸（ミトコンドリア基質）"],
      ["C00036", "オキサロ酢酸（基質）"],
      ["C00149", "L-リンゴ酸（基質）"],
      ["C00149", "L-リンゴ酸（細胞質）"],
      ["C00036", "オキサロ酢酸（細胞質）"],
      ["C00074", "ホスホエノールピルビン酸（PEP）"],
    ], [
      ["neo-pyruvate-import", "ピルビン酸の取り込み"],
      ["R00344-1", "ピルビン酸カルボキシラーゼ（ATP）"],
      ["neo-mdh2", "MDH2（NADHを消費）"],
      ["neo-malate-export", "L-リンゴ酸の搬出"],
      ["neo-mdh1", "MDH1（NADHを生成）"],
      ["R00431-2", "PEPカルボキシキナーゼ（GTP）"],
    ], "ピルビン酸からPEP（リンゴ酸を経由）", "pep", 1078, [
      ["C00186", 148, firstRow, "L-乳酸（Cori回路）"],
      ["C00041", 692, firstRow, "L-アラニン（筋由来）"],
    ], [
      ["neo-lactate-oxidation", "M228 50 H342", 284, 34, "LDH"],
      ["alanine-liver", "M612 50 H498", 556, 34, "ALT", false, false, "glucose-alanine"],
    ], 160),
    element("h3", "PEPからグルコース6-リン酸"),
    chain([
      ["C00074", "ホスホエノールピルビン酸（PEP）"],
      ["C00631", "2-ホスホグリセリン酸"],
      ["C00197", "3-ホスホグリセリン酸"],
      ["C00236", "1,3-ビスホスホグリセリン酸"],
      ["C00118", "グリセルアルデヒド3-リン酸（GAP）", aldolaseCarbons.C00118],
      ["C00354", "フルクトース1,6-ビスリン酸", aldolaseCarbons.C00354],
      ["C00085", "フルクトース6-リン酸"],
      ["C00092", "グルコース6-リン酸"],
    ], [
      ["neo-enolase", "エノラーゼ（H₂O付加）"],
      ["neo-pgam", "ホスホグリセリン酸ムターゼ"],
      ["neo-pgk", "ホスホグリセリン酸キナーゼ（ATP）"],
      ["neo-gapdh", "GAPDH（NADH）"],
      ["neo-aldolase", "アルドラーゼ：C3 ＋ C3 → C6", {
        inputs: ["M152 634 V647 H420", "M420 634 V647"], outputs: ["M420 647 V663"],
      }],
      ["R00762-3", "フルクトース1,6-ビスホスファターゼ"],
      ["neo-pgi", "ホスホグルコースイソメラーゼ"],
    ], "PEPからグルコース6-リン酸", "hexose", 1032, [
      ["C00116", side, 322, "グリセロール"],
      ["C00093", side, 452, "グリセロール3-リン酸"],
      ["C00111", side, 582, "DHAP", aldolaseCarbons.C00111],
    ], [
      ["R00847-5", "M152 374 V403", 240, 391, "キナーゼ（ATP）"],
      ["R00842-6", "M152 504 V533", 255, 521, "脱水素酵素（NAD⁺）"],
      ["neo-tpi", "M344 570 H228", 286, 555, "異性化（可逆）", true],
    ]),
    glycerolBalance,
    element("h3", "小胞体での脱リン酸化と血液への放出"),
    chain([
      ["C00092", "グルコース6-リン酸（細胞質）"],
      ["C00092", "グルコース6-リン酸（小胞体内腔）"],
      ["C00031", "グルコース（小胞体内腔）"],
      ["C00031", "グルコース（細胞質）"],
      ["C00031", "グルコース（血液）"],
    ], [
      ["neo-g6p-er", "グルコース6-リン酸の取り込み"],
      ["R00303-4", "グルコース6-ホスファターゼ", {
        inputs: ["M420 244 V258"], outputs: ["M420 258 V273", "M420 258 H152 V273"],
      }],
      ["neo-er-release", "グルコースの搬出"],
      ["neo-er-release", "肝細胞から血液への放出"],
    ], "小胞体での脱リン酸化から血液への放出", "er", 645, [
      ["C00009", side, 322, "無機リン酸（小胞体内腔）"],
      ["C00009", side, 452, "無機リン酸（細胞質）"],
    ], [
      ["neo-er-release", "M152 374 V403", 233, 391, "Piの搬出"],
    ]));
  return figure;
}

function glycerolipidSynthesisMap(path) {
  const figure = structureBranchFigure(path, [
    ["C00093",420,73,"グリセロール3-リン酸"],
    ["C00681",420,226,"リゾホスファチジン酸"],
    ["C00416",420,379,"ホスファチジン酸"],
    ["C00641",420,532,"ジアシルグリセロール（DAG）"],
    ["C00422",230,716,"中性脂肪（TAG）"],
    ["C00157",610,716,"ホスファチジルコリン（PC）"],
  ], [
    ["R00851-1","M420 124 V171",555,149,"アシル基を付ける"],
    ["R02241-2","M420 277 V324",555,302,"2本目の鎖を付ける"],
    ["R02239-3","M420 430 V477",555,455,"リン酸を外す"],
    ["R02251-4","M420 583 V615 H230 V662",219,640,"3本目の鎖を付ける"],
    ["R01321-5","M420 583 V615 H610 V662",631,640,"ホスホコリンを付ける"],
  ],785,286,"中性脂肪とグリセロリン脂質の合成","-glycerolipid",
  {depictions:window.studyLipidComparisonVectors?.glycerolipid});
  figure.dataset.courseDiagram = "";
  figure.append(element("figcaption", "構造式のRは、それぞれの位置につながる脂肪鎖を表す。ホスファチジン酸から別のリン脂質を作る経路もある。ここではDAGを経る二つの行き先を比べる。"));
  return figure;
}

function betaOxidationMap(path) {
  const figure = structureBranchFigure(path, [
    ["C00154",420,73,"パルミトイルCoA（C16）"],
    ["C05272",420,240,"trans-2-ヘキサデセノイルCoA"],
    ["C05258",420,407,"(3S)-3-ヒドロキシパルミトイルCoA"],
    ["C05259",420,574,"3-オキソパルミトイルCoA"],
    ["C02593",231,770,"ミリストイルCoA（C14）"],
    ["C00024",609,770,"アセチルCoA（C2）"],
  ], [
    ["R01279-2","M420 125 V185",565,154,"酸化（FAD）"],
    ["R04738-3","M420 292 V352",565,321,"水和（H₂O）"],
    ["R04737-4","M420 459 V519",565,488,"酸化（NAD⁺）"],
    ["R03991-5",{
      inputs:["M420 626 V686"],
      outputs:["M420 686 H231 V716","M420 686 H609 V716"],
    },540,658,"CoAを使う開裂"],
  ],838,350,"パルミトイルCoAのβ酸化1周","-beta-cycle",
  {depictions:window.studyLipidComparisonVectors?.beta, depictionHeight:103});
  figure.dataset.courseDiagram = "";
  figure.append(element("figcaption", "同じ向きの骨格で、硫黄につながる脂肪鎖の2・3位を追う。左下の短いアシルCoAが次の周回に入る。"));
  return figure;
}

function fattyAcidSynthesisMap(path) {
  const depictions = window.studyLipidComparisonVectors;
  const figure = structureBranchFigure(path, [
    ["C00024",230,72,"アセチルCoA"], ["C00083",610,72,"マロニルCoA"],
    ["C03939",230,232,"装填したアセチル基"], ["C01209",610,232,"マロニルACP"],
    ["C05744",420,408,"アセトアセチルACP（C4）"],
    ["C04618",420,564,"(3R)-3-ヒドロキシブタノイルACP"],
    ["C04246",420,720,"クロトニルACP"],
    ["C05745",420,876,"ブチリルACP（C4）"],
    ["C05764",420,1045,"パルミトイルACP（C16）"],
    ["C00249",420,1200,"パルミチン酸（C16）"],
  ], [
    ["R00742-2","M348 72 H493",420,52,"ACC"],
    ["fasn-acetyl-loading","M230 124 V177",314,151,"装填"],
    ["R01626-3","M610 124 V177",694,151,"装填"],
    ["R04355-4",{
      inputs:["M230 282 V329 H420","M610 282 V329 H420"],
      outputs:["M420 329 V354"],
    },420,314,"脱炭酸を伴う縮合"],
    ["R04533-5","M420 459 V510",580,486,"還元（NADPH）"],
    ["R04428-6","M420 615 V666",580,642,"脱水"],
    ["R04430-7","M420 771 V822",580,798,"還元（NADPH）"],
    [null,"M420 927 V991",580,953,"さらに6回伸長"],
    ["fasn-palmitate-release","M420 1096 V1146",580,1124,"加水分解"],
  ],1269,286,"脂肪酸合成での装填と伸長","-fatty-acid-synthesis",
  {depictions:{...depictions?.ketone,...depictions?.acp}});
  figure.dataset.courseDiagram = "";
  figure.append(element("figcaption", "上段は材料の準備、その下は反応の最初の1周を示す。S–ACPはアシル基がタンパク質の腕の末端の硫黄につながることを示す。縮合直前のアセチル基は合成酵素の縮合ドメインの硫黄へ渡される。"));
  return figure;
}

function sphingolipidSynthesisMap(path) {
  const depictions = window.studyLipidComparisonVectors;
  const figure = structureBranchFigure(path, [
    ["C00065", 209, 62, "L-セリン"],
    ["C00154", 630, 62, "パルミトイルCoA"],
    ["C02934", 420, 220, "3-ケトスフィンガニン"],
    ["C00836", 420, 369, "スフィンガニン"],
    ["C12126", 420, 518, "ジヒドロセラミド"],
    ["C00195", 420, 667, "セラミド"],
    ["C00550", 420, 820, "スフィンゴミエリン"],
  ], [
    ["R01281-6", {
      inputs: ["M209 116 V149 H420", "M630 116 V149 H420"],
      outputs: ["M420 149 V171"],
    }, 420, 139, "SPT"],
    ["R02978-sphinganine", "M420 274 V321", 478, 304, "KDSR"],
    ["R06517-dihydroceramide", "M420 423 V470", 478, 453, "CerS"],
    ["R06519-ceramide", "M420 572 V619", 478, 602, "DEGS"],
    [null, "M533 664 H612", 713, 670, "ほかの行き先", false, false, "ceramide-branches"],
    ["R08969-sphingomyelin", "M420 721 V766", 564, 744, "ホスホコリン転移"],
  ], 886, 245, "スフィンゴ脂質の新規合成", "-sphingolipid",
  {depictions:{C00154:depictions?.beta?.C00154,...depictions?.sphingolipid}});
  figure.dataset.courseDiagram = "";
  figure.append(element("figcaption", "長い骨格に脂肪鎖を付けてできるセラミドに、ホスファチジルコリンから頭部を移す。Rはセラミドのアミド結合につながる脂肪鎖を表す。"));
  return figure;
}

function ceramideBranchMap(path) {
  return structureBranchFigure(path, [
    ["pubchem-53477895", 420, 75, "ラクトシルセラミド"],
    ["pubchem-14035030", 420, 227, "グルコシルセラミド"],
    ["pubchem-5283564", 420, 398, "セラミド"],
    ["pubchem-5283581", 130, 398, "セラミド1-リン酸"],
    ["C00550", 710, 225, "スフィンゴミエリン"],
    ["C00319", 710, 398, "スフィンゴシン"],
  ], [
    ["ceramide-lactosyltransferase", "M405 181 V128", 346, 157, "Gal転移"],
    ["ceramide-lactosyl-hydrolysis", "M433 128 V181", 507, 157, "Galを外す"],
    ["ceramide-glucosyltransferase", "M405 351 V280", 345, 319, "UGCG"],
    ["ceramide-gba1", "M433 280 V351", 502, 319, "GBA1"],
    ["ceramide-kinase", "M323 396 H226", 273, 378, "CERK"],
    ["ceramide-asah1", "M517 388 H614", 591, 378, "ASAH1"],
    ["ceramide-salvage-cers", "M614 414 H517", 565, 448, "CerS"],
    ["R08969-sphingomyelin", "M508 360 L615 255", 544, 286, "SMS", false, false, "membrane"],
    ["R02541-sphingomyelinase", "M630 270 L528 373", 633, 327, "SMase", false, false, "membrane"],
  ], 470, 198);
}

function lipidSignalingMap(path) {
  const overview = structureBranchFigure(path, [
    ["pubchem-5497157",420,68,"PI(4,5)P₂"],
    ["C01245",115,307,"IP₃（細胞質）"],
    [null,230,307,"＋"],
    ["chebi-75728",345,307,"DAG（細胞膜）"],
    ["literature-1308302",640,307,"PI(3,4,5)P₃"],
    [null,115,436,"小胞体のIP₃受容体"],
    [null,115,528,"Ca²⁺（細胞質）"],
    [null,640,436,"膜に動員されたAkt"],
    [null,640,528,"リン酸化されたAkt"],
    [null,345,650,"Ca²⁺依存性PKC"],
  ], [
    ["plc-beta",{
      inputs:["M420 116 V130 H230 V226"],
      outputs:["M230 226 H115 V255","M230 226 H345 V255"],
      partners:{compounds:["C00001"], point:[230,177], tangent:[0,1], normal:[-1,0]},
    },282,174,"PLCβ",false,false,"endocannabinoid"],
    ["receptor-pi3k",{
      main:"M420 130 H590 V255",
      partners:{compounds:["C00002","C00008"], point:[590,190], tangent:[0,1], normal:[-1,0]},
    },641,184,"PI3K",
      false,false,"receptor-second-messengers"],
    ["lipid-pten-hydrolysis",{
      main:"M700 255 V83 H490",
      partners:{compounds:["C00001","C00009"], point:[700,184], tangent:[0,-1], normal:[1,0]},
    },650,224,"PTEN"],
    ["lipid-plc-two-signals","M115 360 V415",0,0,"IP₃が受容体に結合"],
    ["lipid-plc-two-signals","M115 448 V508",0,0,"小胞体からCa²⁺放出"],
    ["lipid-plc-two-signals",{
      inputs:["M115 540 V565 H345","M345 360 V565"],
      outputs:["M345 565 V630"],
      eventLabelOnOutput:true,
    },0,0,"活性化"],
    ["lipid-pi3k-akt-response","M640 360 V415",0,0,"Aktを膜へ動員"],
    ["lipid-pi3k-akt-response","M640 448 V508",0,0,"PDK1などがリン酸化"],
  ], 674, 176, path.title, "-messengers", {depictions:window.studyLipidSignalComparisonVectors?.pip});
  const comparison = lipidInositolHeadgroupMap(path);
  if (!comparison) return overview;
  const diagrams = element("div");
  diagrams.append(overview, comparison);
  return diagrams;
}

function lipidInositolHeadgroupMap(path) {
  const pip2 = "pubchem-5497157";
  const pip3 = "literature-1308302";
  const vectors = window.studyLipidSignalComparisonVectors?.pip;
  if (!vectors?.[pip2]?.headgroup || !vectors?.[pip3]?.headgroup) return null;
  const depictions = {
    [pip2]: {...vectors[pip2], viewBox:vectors[pip2].headgroup},
    [pip3]: {...vectors[pip3], viewBox:vectors[pip3].headgroup},
  };
  const figure = structureBranchFigure(path, [
    [pip2,235,145,"PI(4,5)P₂",vectors[pip2].headgroupMarks],
    [pip3,605,145,"PI(3,4,5)P₃",vectors[pip3].headgroupMarks],
  ], [
    ["receptor-pi3k","M361 115 H479",420,95,"PI3K",false,false,"receptor-second-messengers"],
    ["lipid-pten-hydrolysis","M479 153 H361",420,177,"PTEN"],
  ],209,250,"PIP₂とPIP₃の頭部の比較","-headgroups",{depictions,depictionHeight:130});
  figure.querySelectorAll(".carbon-marks circle").forEach(mark => mark.setAttribute("r", 5));
  figure.append(element("figcaption", "両側でイノシトール環の向きと縮尺をそろえた。橙は3位の炭素で、右ではその位置の酸素にリン酸基が結合している。脂質側の鎖は図の範囲外に続く。"));
  return figure;
}

function structureBranchFigure(path, nodes, edges, height, moleculeWidth, labelText = path.title, markerSuffix = "",
  {bondSizes = {}, depictions, depictionHeight = 85} = {}) {
  const figure = element("figure", "", "cofactor-map");
  const arrowId = path.id + markerSuffix + "-arrow";
  const inhibitionId = path.id + markerSuffix + "-inhibition";
  const svg = svgElement("svg", {viewBox:"0 0 840 " + height,
    role:"group","aria-label":labelText + "の構造式と反応"});
  const defs = svgElement("defs", {});
  const arrow = svgElement("marker", {id:arrowId,viewBox:"0 0 9 8",refX:8,refY:4,
    markerWidth:7,markerHeight:6,orient:"auto-start-reverse"});
  arrow.append(svgElement("path", {d:"M0 0 L9 4 L0 8 Z",fill:"#23394a"}));
  defs.append(arrow);
  if (edges.some(([, route]) => route.inhibition)) {
    const inhibition = svgElement("marker", {id:inhibitionId, viewBox:"0 0 8 10",
      refX:6, refY:5, markerWidth:8, markerHeight:10, orient:"auto"});
    inhibition.append(svgElement("path", {d:"M6 0 V10", fill:"none", stroke:"#23394a", "stroke-width":1.8}));
    defs.append(inhibition);
  }
  svg.append(defs);
  function label(x, y, value) {
    const caption = svgElement("text", {x,y,class:"cofactor-label","text-anchor":"middle"});
    caption.textContent = value;
    return caption;
  }
  for (const [compound,x,y,caption,marks] of nodes) {
    const name = caption || termName({ compound });
    const text = label(x,y+(compound ? 42 : 5),name);
    if (compound) {
      const depiction = depictions?.[compound];
      const drawing = markCarbons(structureSvg(compound, undefined, depiction), marks);
      if (!depiction) fitStructureBox(drawing, compound, moleculeWidth, 75, bondSizes[compound]);
      for (const [key,value] of Object.entries({x:x-moleculeWidth/2,y:y-(depiction ? depictionHeight-30 : 47),width:moleculeWidth,height:depiction ? depictionHeight : 75})) {
        drawing.setAttribute(key,value);
      }
      svg.append(linkedCompoundDrawing(compound, name, drawing, text));
    } else {
      svg.append(text);
    }
  }
  for (const [id,d,x,y,title,reversible,association,targetId] of edges) {
    const target = targetId ? byId.get(targetId) : path;
    const index = id == null ? null : target.steps.findIndex((step) => step.id === id);
    const step = index === null ? null : target.steps[index];
    const event = Boolean(step && !step.substrates && !association);
    const href = index === null ? target.id : studyRoute(stageRoute(target,index));
    const link = svgElement("a", {href:"#" + href,class:"cofactor-edge",
      "aria-label":id === "receptor-gs-gi" ? title + " / " + step.title
        : step ? step.title : title + " / " + target.title});
    const width = Math.max(56,title.length * 15);
    const marker = "url(#" + arrowId + ")";
    const wires = [];
    function wire(segment, start, end) {
      const visible = svgElement("path", {d:segment,fill:"none",stroke:"#23394a","stroke-width":1.6});
      wires.push(visible);
      if (event || association) visible.setAttribute("stroke-dasharray", "5 4");
      if (start && !association) visible.setAttribute("marker-start", marker);
      if (end && !association) {
        visible.setAttribute("marker-end", d.inhibition ? "url(#" + inhibitionId + ")" : marker);
      }
      link.append(visible, svgElement("path", {d:segment,fill:"none",stroke:"transparent",
        "stroke-width":22}));
    }
    const junction = typeof d !== "string" && !d.main;
    if (junction) {
      d.inputs.forEach(segment => wire(segment, reversible, false));
      d.outputs.forEach(segment => wire(segment, false, true));
      if (d.transfer) wire(d.transfer, false, true);
    } else {
      wire(d.main ?? d, reversible, true);
    }
    if (d.partners) {
      const {compounds, point, tangent, normal, partnerSpread, partnerReach, inputs, outputs, labels} = d.partners;
      const terms = records => records.filter(term => compounds.includes(term.compound)).map(term =>
        labels?.[term.compound]
          ? {...term,label:(term.count === "1" ? "" : term.count + " ") + labels[term.compound]}
          : term);
      const partners = svgElement("g", {"data-reaction-partners":id});
      appendAtlasPartners(partners, inputs ?? terms(step.substrates), outputs ?? terms(step.products),
        point, tangent, normal, {route:stageRoute(target,index), partnerMarker:marker,
          partnerContactGap:8, partnerSpread, partnerReach});
      svg.append(partners);
    }
    if (event) {
      const eventWires = junction && d.eventLabelOnInput ? wires.slice(0, d.inputs.length)
        : junction && d.eventLabelOnOutput ? wires.slice(d.inputs.length) : wires;
      const main = eventWires.reduce((longest, next) =>
        next.getTotalLength() > longest.getTotalLength() ? next : longest);
      const middle = main.getPointAtLength(main.getTotalLength() / 2);
      const titleWidth = Math.max(54, [...title].reduce((sum, char) => sum + (char.charCodeAt(0) < 128 ? 10 : 16), 0) + 14);
      const labelX = Math.max(titleWidth / 2 + 2, Math.min(838 - titleWidth / 2, middle.x));
      link.dataset.diagramEvent = step.id;
      link.append(svgElement("rect", {x:labelX-titleWidth/2,y:middle.y-11,width:titleWidth,height:22,
        class:"atlas-overview-summary-bg"}), label(labelX,middle.y+5,title));
      svg.append(link);
      continue;
    }
    if (step?.substrates && !association) {
      const right = x + width / 2;
      const left = x - width / 2;
      let closest = 92;
      let leader;
      const leaderWires = junction && d.leaderOnMain ? [wires[0], wires[d.inputs.length]] : wires;
      for (const wire of leaderWires) {
        const length = wire.getTotalLength();
        for (let offset = 4; offset < length - 3; offset += 5) {
          const point = wire.getPointAtLength(offset);
          const startX = Math.max(left, Math.min(right, point.x));
          const startY = Math.max(y - 18, Math.min(y + 7, point.y));
          const distance = Math.hypot(startX - point.x, startY - point.y);
          if (distance < closest) {
            closest = distance;
            leader = { x1: startX, y1: startY, x2: point.x, y2: point.y };
          }
        }
      }
      if (leader && closest >= 3) {
        link.append(svgElement("line", { ...leader, class:"enzyme-leader", "aria-hidden":"true" }));
      }
    }
    const enzymeLabel = label(x,y,title);
    enzymeLabel.setAttribute("data-reaction-label", "");
    link.append(svgElement("rect", {x:x-width/2,y:y-20,width,height:29,
      fill:junction ? "#f6f9fb" : "transparent",stroke:junction ? "#9aabb7" : "none",rx:5}),
      enzymeLabel);
    if (junction && d.notes) {
      for (const [noteX, noteY, value] of d.notes) link.append(label(noteX,noteY,value));
    }
    svg.append(link);
  }
  figure.append(svg);
  return figure;
}

function flowArrow(reversible, input, output, enzyme = true) {
  const arrow = svgElement("svg", { viewBox:"0 0 44 60", class:"flow-arrow", "aria-hidden":"true" });
  const branch = input && output ? " M1 16 C12 16 22 22 22 30 C22 38 12 44 2 44"
    : input ? " M1 16 C12 16 22 22 22 30"
    : output ? " M22 30 C22 38 12 44 2 44" : "";
  const stroke = "M22 7 V52" + branch;
  const tips = "M17 50 L22 57 27 50Z" + (reversible ? " M17 10 L22 3 27 10Z" : "") +
    (output ? " M6 40 L0 44 6 48Z" : "");
  arrow.append(svgElement("path", { d:stroke, fill:"none", stroke:"currentColor", "stroke-width":1.6 }),
    svgElement("path", { d:tips, fill:"currentColor" }));
  if (enzyme) arrow.append(svgElement("line", { x1:22, y1:30, x2:44, y2:30, class:"enzyme-leader" }));
  return arrow;
}

function cofactorLabels(input, output) {
  const labels = element("div", "", "flow-cofactors");
  labels.append(element("span", sideText(input)), element("span", sideText(output)));
  return labels;
}

function flowFigure(path, indices = path.steps.keys(), { includeLecture = false } = {}) {
  const figure = element("div", "", "flow-figure");
  let previousProducts;
  const pathwayPartners = {
    "lipid-digestion": ["C00162"],
    "base-degradation": ["C00014", "C00027", "C00620"],
    "folate-sulfur": ["C00014", "C00212", "C00037"],
  };
  const sideCompounds = new Set(pathwayPartners[path.id] || []);
  const compoundLabels = {
    aa: { C00101: "テトラヒドロ葉酸（THF）", C00143: "5,10-メチレンTHF" },
    "folate-sulfur": { C02291: "L-シスタチオニン", C00109: "2-オキソ酪酸" },
  }[path.id] ?? {};
  const cofactorIntermediates = new Set(["C00078","C02700","C00328","C03227","C00632","C04409",
    "C03722","C00253","C01185","C00857","C00153","C00455","C00003","C00006","C00255","C00061","C00016"]);
  const backbone = terms => {
    const major = path.id === "cofactors"
      ? terms.filter(term => cofactorIntermediates.has(term.compound))
      : terms.filter(term => !commonPartners.has(term.compound) && !sideCompounds.has(term.compound));
    return major.length ? major : terms;
  };
  const signature = terms => terms.map(term => term.count + ":" + (term.compound || term.label)).sort().join("|");
  const showSharedSugarPools = ["gly", "neo", "galactose", "glycogen", "ppp"].includes(path.id);
  const anomerSpecificSugars = new Set(["C00668", "C01172", "C05345"]);
  const poolTerms = (terms, step) => showSharedSugarPools && step.id !== "R02739-1"
    ? terms.map(term => anomerSpecificSugars.has(term.compound)
      ? {...term, compound:atlasCompoundId(term.compound)} : term)
    : terms;
  function compounds(terms, marks) {
    const row = element("div", "", "flow-compounds");
    terms.forEach((term, i) => {
      if (i) row.append(element("span", "＋", "compound-plus"));
      const comparisonDrawings = ["mediator", "aa", "glycogen", "urea"].includes(path.id)
        ? window.pathwayComparisonVectors : undefined;
      const folateDepiction = (path.id === "aa" ? window.shmtFolateComparisonVectors
        : path.id === "folate-sulfur" ? window.folateCycleComparisonVectors : undefined)?.[term.compound];
      const backboneDepiction = window.metabolicBackboneVectors?.[path.id]?.[term.compound];
      const glycogenDonor = path.id === "glycogen" ? window.glycogenSugarDonorVectors?.[term.compound] : undefined;
      const sulfurDepiction = path.id === "folate-sulfur" ? window.folateSulfurComparisonVectors?.[term.compound] : undefined;
      const depiction = folateDepiction ?? sulfurDepiction ?? glycogenDonor ?? comparisonDrawings?.[term.compound] ?? backboneDepiction ?? (
        path.id === "gly" || path.id === "neo" ? window.phosphoglycerateVectors?.[term.compound] : undefined
      );
      const label = compoundLabels[term.compound];
      const originalMarks = marks?.[term.compound];
      const carbonMarks = backboneDepiction && originalMarks
        ? originalMarks.map(([, , kind], index) => [...backboneDepiction.carbonPositions[index], kind])
        : originalMarks;
      row.append(molecule(label && !term.label ? {...term, label} : term, carbonMarks, {depiction}));
    });
    figure.append(row);
  }
  function stepButton(index, label, className) {
    const button = element("button", label, className);
    const route = stageRoute(path, index);
    button.dataset.reactionRoute = route;
    button.addEventListener("click", (event) => {
      if (button.closest("#atlas-world")) openAtlasReaction(route);
      else showStep(path, index, event.currentTarget);
    });
    return button;
  }
  for (const i of indices) {
    const step = path.steps[i];
    if (!includeLecture && isLectureReview(path.id, stageRoute(path, i))) continue;
    if (includeLecture && !step.substrates && !step.flow) continue;
    if (step.substrates) {
      const reactants = backbone(step.substrates);
      const products = backbone(step.products);
      const overviewReactants = poolTerms(reactants, step);
      const overviewProducts = poolTerms(products, step);
      const shared = previousProducts && signature(previousProducts) === signature(overviewReactants);
      if (!shared) {
        if (figure.childElementCount) figure.append(element("hr", "", "flow-break"));
        compounds(overviewReactants, step.id === "R01068-4" && path.id === "gly" ? aldolaseCarbons : undefined);
      }
      const separator = element("div", "", "flow-arrow-row");
      const input = step.substrates.filter(t => !reactants.includes(t));
      const output = step.products.filter(t => !products.includes(t));
      const aldolase = path.id === "gly" && step.id === "R01068-4";
      const enzyme = atlasEnzymeNames[stageRoute(path, i)] || atlasEnzymeNames[step.id] || step.title;
      const label = aldolase ? enzyme + "：C6 → C3 ＋ C3" : enzyme;
      const button = stepButton(i, "", "flow-step");
      button.append(element("span", label, "flow-caption"));
      separator.append(cofactorLabels(input, output), flowArrow(step.reversible, input.length, output.length), button);
      figure.append(separator);
      const nextAldolase = path.id === "gly" && path.steps[i + 1]?.id === "R01068-4";
      compounds(overviewProducts, aldolase || nextAldolase ? aldolaseCarbons : undefined);
      previousProducts = overviewProducts;
    } else {
      const context = element("section", "", "conceptual-step");
      const button = stepButton(i, `(${i + 1}) ${step.title}`, "atlas-text-link");
      context.append(button, element("p", step.flow));
      figure.append(context);
      previousProducts = null;
    }
  }
  return figure;
}

function externalLink(label, href, className) {
  try {
    if (new URL(href).protocol !== "https:") return element("span", label, className);
  } catch {
    return element("span", label, className);
  }
  const link = element("a", label, className);
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

// The reaction uses a variable-length glucan. The drawn maltooligosaccharides
// model only its terminal alpha(1→4) segment, with one unit added or removed.
const glucanEndModels = new Map([
  ["(n-1)", ["C00208", "n−1"]],
  ["(n)", ["C01835", "n"]],
  ["(n+1)", ["C02052", "n＋1"]],
]);

const proteinStructureReferences = new Map([
  ["C00996", ["2I96", "酸化型の可溶性ドメイン"]],
  ["C00999", ["2I96", "同じタンパク質の酸化型の可溶性ドメイン"]],
  ["C00662", ["3P1M", "鉄硫黄クラスターを含む参照構造"]],
  ["C00667", ["3P1M", "鉄硫黄クラスターを含む参照構造"]],
  ["C03024", ["3QE2", "ヒトPORの参照構造"]],
  ["C03161", ["3QE2", "ヒトPORの参照構造"]],
]);

const representationNotes = new Map([
  ["C00028", "化合物を指定しない電子受容体"],
  ["C00030", "化合物を指定しない電子供与体／還元型受容体"],
  ["C00205", "反応を起こすエネルギー入力"],
  ["2 [H]", "外れた水素2個分の還元当量"],
]);

function molecule(term, marks, {linked = true, chemicalMarks, depiction} = {}) {
  const route = linked && compoundRoute(term.compound);
  const card = element(route ? "a" : "div", "", "molecule");
  if (route) card.href = "#" + route;
  const endModel = term.compound === "C00182" ? glucanEndModels.get("(n)")
    : term.compound === "G10495" ? glucanEndModels.get(term.count) : undefined;
  if (endModel) {
    const [model, length] = endModel;
    appendMoleculeStructure(card, model, "グリコーゲンのα1→4結合で連なる鎖末端の例");
    card.append(
      element("span", "グリコーゲン鎖（" + length + "残基）"),
      element("span", "α1→4結合・鎖末端の一部", "subtle"));
    return card;
  }
  const cmp = compoundCatalog[term.compound];
  const protein = proteinStructureReferences.get(term.compound);
  const label = (term.count === "1" ? "" : term.count + " × ") + termName(term);
  if (protein) {
    const [pdb, caption] = protein;
    const image = element("img", "", "structure-drawing protein-structure");
    image.src = "structures/pdb-" + pdb.toLowerCase() + ".png";
    image.alt = termName(term) + "の立体構造の参照図";
    image.loading = "lazy";
    card.append(image, element("span", label),
      element("span", caption + "（PDB " + pdb + "）", "subtle"));
    return card;
  }
  const formula = atlasMolecularFormulas[term.compound];
  if (formula) {
    card.append(molecularFormulaGraphic(formula,{width:196,height:58}));
    if (label !== formula) card.append(element("span", label));
    return card;
  }
  if (cmp?.image) {
    const alt = termName(term) + "の構造";
    if (window.structureVectors[cmp.id]?.paths.length) {
      appendMoleculeStructure(card, cmp.id, alt, marks, chemicalMarks, depiction);
    } else {
      const image = element("img", "", "structure-drawing");
      image.src = cmp.image;
      image.alt = alt;
      card.append(image);
    }
  }
  card.append(element("span", label));
  if (!cmp?.image) card.append(element("span", representationNotes.get(term.compound || term.label) || "構造未登録", "subtle"));
  else if (cmp.generic) card.append(element("span", "部分構造・変動基あり", "subtle"));
  return card;
}

function compoundOverview(id) {
  const record = compoundCatalog[id];
  const label = termName({compound: id});
  const section = element("section", "", "compound-overview");
  const aliases = participantDetails(id);
  const [, name, english] = aliases || [];
  const alternateNames = [...new Set([name, english])].filter(value => value && value !== label);
  if (alternateNames.length) section.append(element("p", alternateNames.join(" ／ "), "subtle"));
  section.append(compoundExplanation(id));
  const ribose = id === "pubchem-447347" || id === "pubchem-439576";
  const card = ribose ? element("div", "", "molecule")
    : molecule({compound: id, count: id === "G10495" ? "(n)" : "1"}, undefined, {linked: false});
  if (ribose) {
    const image = element("img", "", "structure-drawing");
    image.src = record.image;
    image.alt = label + "の構造式";
    card.append(image);
  }
  for (const span of card.querySelectorAll(":scope > span")) {
    if (span.textContent === label) span.remove();
  }
  section.append(card);
  if (id === "C00003") {
    const figure = lectureFigure("nad-hydride-transfer",
      "エタノールの炭素に結合した水素がニコチンアミド環のC4へ移り、NADHが生成する模式図",
      "青は移る水素とその結合を示す。C4の水素が1個から2個に増え、環の二重結合の位置が変わり、窒素の正電荷が消える。Rは窒素につながるリボース側の骨格を表す。脱プロトン化に関わる酵素の残基や金属は省略した。",
      [
        ["アルコールデヒドロゲナーゼの構造とヒドリド移動", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9527765/"],
        ["GAPDHの構造と反応機構", "https://www.mdpi.com/2218-273X/11/11/1565"],
      ]);
    figure.querySelector("img").style.maxWidth = "540px";
    section.append(element("h3", "NAD⁺がヒドリドを受け取る仕組み"),
      lectureText("p", "アルコールデヒドロゲナーゼがエタノールをアセトアルデヒドへ酸化する例を示す。酸素に結合した水素はプロトンとして外れ、炭素に結合した水素1個は電子2個とともにヒドリドとしてNAD⁺のニコチンアミド環のC4へ直接移る。"),
      figure,
      lectureText("p", "還元の半反応式は、NAD⁺が受け取る水素と電子の収支を示す。図の酵素反応では、その水素1個と電子2個が基質からひとまとまりで移る。"),
      window.studyMath.display(String.raw`\text{NAD}^{+} + \text{H}^{+} + 2\text{e}^{-} \mathrel{\substack{\text{→}\\\text{←}}} \text{NADH}`),
      lectureText("p", "解糖系の[グリセルアルデヒド3-リン酸（GAP）の酸化](gly/R01061-6)でも、酵素上にできたGAP由来の中間体からNAD⁺のC4へヒドリドが移り、[NADH](compound/C00004)ができる。"),
      lectureText("p", "関連項目　[FADとFADH₂で水素が付く位置](compound/C00016)"));
  }
  if (id === "C00016") {
    section.append(element("h3", "FADの還元で水素が付く位置"),
      lectureText("p", "FADのイソアロキサジン環は、完全還元型の[FADH₂](compound/C01352)ではN1とN5で水素を1個ずつ受け取る。NAD⁺はニコチンアミド環のC4でヒドリドを受け取り、そこに水素が1個増える。"),
      lectureFigure("fad-nad-reduction-sites",
        "FADH₂のN1とN5のN–H結合と、NADHのC4に増えたC–H結合を比較した構造図",
        "青は還元で増えた水素と結合を示す。RとR′はそれぞれの環につながる側鎖を表す。上段右はイソアロキサジン環が電荷を持たない完全還元型を示す。",
        [
          ["FADとFADH₂の登録構造", "https://www.kegg.jp/entry/C00016+C01352"],
          ["フラビン環のプロトン化", "https://pubs.rsc.org/en/content/articlehtml/2014/cp/c4cp01450b"],
        ]),
      lectureText("p", "どちらも電子2個を受け取る。図の還元型を作る半反応式では、FADは水素2個分、NAD⁺は1個分を受け取る。フラビン環がどの程度プロトン化するかや、電子とプロトンを受け取る順序は、酵素や周囲の条件で変わる。"),
      window.studyMath.display(String.raw`\text{FAD} + 2\text{H}^{+} + 2\text{e}^{-} \mathrel{\substack{\text{→}\\\text{←}}} \text{FADH}_2`),
      window.studyMath.display(String.raw`\text{NAD}^{+} + \text{H}^{+} + 2\text{e}^{-} \mathrel{\substack{\text{→}\\\text{←}}} \text{NADH}`),
      lectureText("p", "関連項目　[NAD⁺がヒドリドを受け取る仕組み](compound/C00003)"));
  }
  if (id === "C00010") {
    const figure = lectureFigure("coa-acyl-transfer-general",
      "CoA末端の硫黄がカルボニル炭素を攻撃し、四面体中間体を経てアシルCoAが生じる模式図",
      "Rはアシル基の炭化水素部分、Xは脱離基、S–CoAのCoAは硫黄を除いた残りの骨格を表す。酵素がCoAの末端チオールを脱プロトン化したところから描いた。四面体中間体は電子の流れを示すための模式表現で、脱離後のプロトン移動は省略した。",
      [
        ["ピルビン酸デヒドロゲナーゼ複合体E2の構造と反応機構", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8421416/"],
        ["アシルCoA合成酵素の二段階反応", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2769252/"],
      ]);
    figure.querySelector("img").style.maxWidth = "490px";
    section.append(element("h3", "CoAへのアシル基転移"), figure,
      lectureText("p", "解糖系の後に働く[ピルビン酸デヒドロゲナーゼ複合体](pdh/R00209-1)では、E2がアセチル化ジヒドロリポアミドからCoAにアセチル基を移す。この転移自体にATPは要らない。一方、[脂肪酸の活性化](beta)では、アシルCoA合成酵素がATPを使って脂肪酸からアシルAMPを作り、そのアシル基をCoAに移す。"));
  }
  const example = papsTransferFigure(id) ?? compoundRoleFigure(id) ?? (Object.hasOwn(compoundSymbolFigures, id) ? compoundContextFigure(id)
    : compoundReactionFigure(id) ?? compoundContextFigure(id));
  if (example) section.append(example);
  const abbreviations = name === label || !name ? abbreviationDetails(label) : null;
  if (abbreviations) section.append(abbreviations);
  const roles = compoundReactionNotes(id);
  if (roles) section.append(roles);
  const protein = proteinStructureReferences.get(id);
  const source = protein ? "https://www.rcsb.org/structure/" + protein[0]
    : record.sourceUrl || (/^[CG]\d{5}$/.test(id) ? "https://www.kegg.jp/entry/" + id : "");
  if (source) section.append(externalLink("構造・化合物情報の出典", source));
  return section;
}

function compoundReactionNotes(id) {
  const roles = Object.entries(specificCofactorRoles)
    .map(([route, notes]) => [route, notes[participantAliases[id] || id]])
    .filter(([, note]) => note);
  if (!roles.length) return null;
  const details = element("details", "", "compound-reaction-notes");
  const list = element("ul");
  for (const [route, note] of roles) {
    const [pathId, stepId] = route.split("/");
    const path = byId.get(pathId);
    const step = stepId && path?.steps.find((item, index) => stepKey(item, index) === stepId);
    if (!path || (stepId && !step)) continue;
    const link = element("a", step ? step.title : path.title);
    link.href = "#" + studyRoute(route);
    const item = element("li");
    item.append(link, element("p", note));
    list.append(item);
  }
  if (!list.childElementCount) return null;
  details.append(element("summary", "反応別の補足"), list);
  return details;
}

const compoundIdentities = new Map(compoundIdentityGroups.flatMap(([identity, ...ids]) =>
  ids.map(id => [id, identity])));
let compoundReactionIndex;

function indexCompoundReactions() {
  const uses = new Map();
  for (const path of data.pathways) {
    for (const [index, step] of path.steps.entries()) {
      const left = (step.substrates ?? []).map(term => term.compound).filter(id => compoundRoute(id));
      const right = (step.products ?? []).map(term => term.compound).filter(id => compoundRoute(id));
      const cofactors = (step.mechanisms ?? []).flatMap(mechanism => mechanism.cofactors ?? []);
      const route = stageRoute(path, index);
      const detail = isLectureReview(path.id, route) ? route + "/reaction" : route;
      for (const id of new Set([...left, ...right, ...cofactors])) {
        const role = left.includes(id) ? (right.includes(id) ? "both" : "substrate")
          : right.includes(id) ? "product" : "cofactor";
        if (!uses.has(id)) uses.set(id, []);
        uses.get(id).push({ path, step, detail, left, right, role });
      }
    }
  }
  return uses;
}

function colorStructureSites(drawing, [atoms, bonds], variant = "reaction") {
  const changedAtoms = new Set(atoms);
  const changedBonds = new Set(bonds);
  for (const path of drawing.querySelectorAll("path[class]")) {
    const classes = (path.getAttribute("class") || "").split(/\s+/);
    const bond = classes.find(value => value.startsWith("bond-"));
    const marked = bond ? changedBonds.has(Number(bond.slice(5)))
      : classes.some(value => value.startsWith("atom-") && changedAtoms.has(Number(value.slice(5))));
    if (marked) {
      path.classList.add("structure-site-mark", "structure-site-" + variant);
    }
  }
  return drawing;
}

function structureReactionSide(terms, side, active, marks) {
  const group = element("div", "", "structure-reaction-side");
  const list = element("div", "", "structure-reaction-molecules");
  for (const term of terms) {
    const change = marks.get(term.compound);
    let card;
    if (term.asset) {
      const route = term.compound && term.compound !== active && compoundRoute(term.compound);
      card = element(route ? "a" : "div", "", "molecule");
      if (route) card.href = "#" + route;
      const image = lectureAsset(term.asset, term.alt);
      image.classList.add("structure-drawing");
      card.append(image, element("span", term.label));
    } else {
      card = molecule(term, undefined, {
        linked: term.compound !== active,
        chemicalMarks: change,
        depiction: term.depiction,
      });
    }
    if (term.compound === active && active) card.classList.add("structure-reaction-current");
    if (term.detail) card.append(element("small", term.detail, "structure-reaction-note"));
    list.append(card);
  }
  group.append(element("span", side, "structure-reaction-side-label"), list);
  return group;
}

function steroidCarbonOverview() {
  const figure = element("figure", "", "lecture-visual lecture-chemical sterol-skeleton-comparison");
  const term = (compound, detail) => ({
    compound, count: "1", detail, showStructure: true,
    depiction: window.pathwayComparisonVectors?.[compound],
  });
  figure.append(
    element("figcaption", "ステロイドホルモンの炭素数と主な分岐"),
    structuralReactionDiagram([term("C00187", "C27")], [term("C01953", "C21")], null,
      {label: "CYP11A1による3段階"}),
    element("p", "CYP11A1はコレステロールの側鎖の20位と22位の間を切り、炭素6個を含む断片を外す。プレグネノロンから複数の反応を経て、コルチコイドやアンドロゲンができる。図では共通の四環を同じ向きと縮尺で示す。"),
    structureReactionSide([term("C00735", "C21の糖質コルチコイド"), term("C01780", "C21の鉱質コルチコイド")], "コルチコイドの例", null, new Map()),
    structuralReactionDiagram([term("C00535", "C19のアンドロゲン")],
      [term("C00951", "C18のエストロゲン")], null, {label: "CYP19A1による芳香環化"}),
    element("p", "テストステロンとエストラジオールでは、左端のA環の結合を見比べる。CYP19A1は19位の炭素を切り離し、A環を芳香環に変える。")
  );
  const source = element("p");
  source.append(externalLink("ヒトのステロイドホルモン生合成（KEGG）", "https://www.kegg.jp/entry/hsa00140"),
    " ・ ", externalLink("ヒトCYP11A1の側鎖開裂を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/21636783/"),
    " ・ ", externalLink("ヒトCYP19A1の芳香環化を調べた研究", "https://pubmed.ncbi.nlm.nih.gov/19129847/"));
  figure.append(source);
  return figure;
}

function structuralReactionDiagram(before, after, active, {label, reversible, reactantMarks = new Map(), productMarks = new Map()} = {}) {
  const frame = element("div", "", "structure-reaction");
  const arrow = element("div", "", "structure-reaction-connection");
  if (label) arrow.append(element("span", label));
  const symbol = element("span", reversible ? "⇄" : "→", "structure-reaction-symbol");
  symbol.setAttribute("aria-label", reversible ? "可逆反応" : "反応の向き");
  arrow.append(symbol);
  frame.append(structureReactionSide(before, "反応物", active, reactantMarks), arrow,
    structureReactionSide(after, "生成物", active, productMarks));
  return frame;
}

const sulfationReference = "https://reactome.org/content/detail/R-HSA-1971483";

function sulfateBondCloseup() {
  const figure = element("figure", "", "sulfate-bond-closeup");
  figure.append(element("figcaption", "結合が変わる位置の拡大"));
  const row = element("div", "", "sulfate-bond-panels");
  for (const before of [true, false]) {
    const panel = element("div");
    panel.append(element("strong", before ? "供与体 PAPS" : "硫酸化後の糖鎖"));
    const svg = svgElement("svg", {viewBox:"0 0 298 122", role:"img", "aria-label":before
      ? "PAPSのリン酸に結合していた酸素と硫黄との結合が切れる。"
      : "GalNAcの炭素4に結合する酸素と硫黄の間に新たな結合ができる。"});
    function line(d, className) {
      svg.append(svgElement("path", {d, class:className}));
    }
    function label(text,x,y,className = "sulfate-atom") {
      const atom = svgElement("text", {x,y,class:className, "text-anchor":"middle"});
      atom.textContent = text;
      svg.append(atom);
    }
    line(before ? "M70 65H96 M124 65H146" : "M124 65H146", "sulfate-local-line");
    line("M171 65H194 M208 54V38 M214 54V38 M208 76V92 M214 76V92 M223 65H244", "sulfate-local-line sulfate-local-colored");
    label("O",159,71);
    label("S",211,71,"sulfate-atom sulfate-local-colored");
    label("O",211,30,"sulfate-atom sulfate-local-colored");
    label("O",211,111,"sulfate-atom sulfate-local-colored");
    label("OH",265,71,"sulfate-atom sulfate-local-colored");
    if (before) {
      label("5′側",37,46);
      label("O",61,71);
      label("P",110,71);
      line("M107 53V38 M113 53V38 M110 78V91", "sulfate-local-line");
      label("O",110,30);
      label("OH",110,112);
      svg.append(svgElement("ellipse", {cx:182,cy:65,rx:17,ry:12,class:"sulfate-cut-ring"}));
    } else {
      label("GalNAc",64,47);
      label("C4",109,71);
      svg.append(svgElement("ellipse", {cx:182,cy:65,rx:17,ry:12,class:"sulfate-formed-ring"}));
    }
    panel.append(svg, element("p", before ? "破線で囲んだO–S結合が切れる。" : "実線で囲んだO–S結合ができる。"));
    row.append(panel);
    if (before) row.append(element("span", "→", "structure-reaction-symbol"));
  }
  figure.append(row);
  return figure;
}

function symbolRoleFigure(id, symbol) {
  const figure = lectureFlow([symbol[0], ...symbol[1].split(" → ")]);
  figure.classList.add("lecture-visual", "compound-symbol-figure");
  if (id === "C00028" || id === "C00030") {
    const route = "gly/R01061-6";
    const term = (compound, detail) => ({compound,count:"1",detail});
    figure.append(element("p", "実際の電子受容体の例。解糖系では、NAD⁺のニコチンアミド環がヒドリド（H⁻）を受け取り、NADHになる。"));
    const [,,a,b] = (compoundStructureMarks[route] ?? []).find(([start,end]) => start==="C00003" && end==="C00004") ?? [];
    figure.append(structuralReactionDiagram([term("C00003","酸化型。受け取り側。")], [term("C00004","還元型。")], id, {
      label:"ヒドリドを受け取る", reactantMarks:a ? new Map([["C00003",a]]) : new Map(),
      productMarks:b ? new Map([["C00004",b]]) : new Map(),
    }));
    const entry = byId.get("gly").steps.find(step => step.id === "R01061-6");
    const preview = reactionStructurePreview(entry, route);
    if (preview) figure.append(preview);
  } else {
    const panels = id === "C00205"
      ? [["vitamin-d-photothermal-1","光によって7-デヒドロコレステロールの環が開く。"]]
      : [["complex-iii-q-cycle-1","複合体Ⅲから酸化型シトクロムcへ電子が渡る段階。"]];
    for (const [asset, label] of panels) {
      figure.append(lectureAsset(asset, label), element("p", label));
    }
  }
  return figure;
}

function papsTransferFigure(id) {
  if (!["C00053", "C00054", "C00059", "literature-1284709102"].includes(id)) return null;
  const figure = element("figure", "", "lecture-visual compound-role-figure sulfate-transfer-figure");
  figure.dataset.compoundRole = id;
  const caption = element("figcaption", "PAPSからコンドロイチンの4位へ硫酸基を移す");
  figure.append(caption, element("p",
    "PAPSのO–S結合が切れ、糖鎖のGalNAcの4位の酸素と硫黄の間に新しいO–S結合ができる。供与体はPAPになる。"));
  const term = (compound, detail) => ({compound, count: "1", detail});
  const reactantMarks = new Map([["C00053", compoundSiteMarks.C00053[2]]]);
  const productMarks = new Map([["literature-1284709102", compoundSiteMarks["literature-1284709102"][2]]]);
  const group = structuralReactionDiagram([
    term("C00053", "供与体。赤は外れる硫酸基と切れるO–S結合。"),
    {asset:"compound-sulfate-acceptor-1", label:"コンドロイチンの二糖部分",
      alt:"4位のOHを青で示したコンドロイチンの部分構造。", detail:"受容体。青はGalNAcの4位のOH。"},
  ], [
    term("C00054", "硫酸基を渡した後に残る。"),
    term("literature-1284709102", "赤は移った硫酸基と新しいO–S結合。"),
  ], id, {label:"コンドロイチン4-O-硫酸転移酵素", reactantMarks, productMarks});
  figure.append(sulfateBondCloseup(), group);
  if (id === "C00059") figure.append(element("p", "無機硫酸からPAPSを作る段階は、この転移反応より上流にある。"));
  const reference = element("p", "", "compound-role-reference");
  const related = element("a", "糖鎖の硫酸化");
  related.href = "#matrix-glycans/gag-chain-branches";
  reference.append(related, "　", externalLink("反応の出典", sulfationReference));
  figure.append(reference);
  return figure;
}

const compoundRolePreviews = {
  "glycogen/R06051-3": ["gys1-chain-extension-1", "UDP-グルコースのグルコシル基が鎖末端の4位に結合する。"],
  "heme-degradation/heme-urobilin": ["heme-urobilin-oxidation-1", "ウロビリノゲンからウロビリンへの酸化"],
  "platelet-activating-factor/paf-acyl": ["paf-acetyl-hydrolase-1", "エーテル型PAFのsn-2位のアセチル基に作用する加水分解の例"],
  "ferroptosis/ferro-gpx4-inhibitors": ["gpx4-1", "阻害される側の反応。GPX4がリン脂質ヒドロペルオキシドへ作用する位置"],
  "ferroptosis/ferro-fin56": ["gpx4-1", "GPX4が減少すると影響を受けるリン脂質の還元反応"],
  "base-degradation/decay-allopurinol": ["decay-allopurinol-1", "ヒポキサンチンとアロプリノールの環の窒素の位置"],
  "dna-structure/dna-base-pairing": ["dna-watson-crick-course-1", "二本鎖DNAでGとCの間にできる水素結合"],
  "gpcr-structure-and-pharmacology/gpcr-family-architecture/reaction": ["blt1-biil260-pocket-1", "BLT1の結合ポケット内のBIIL260"],
};

const compoundBindingTargets = {
  "pubchem-11214940": ["xCT", "シスチン流入を阻害", "膜輸送体"],
  "pubchem-91824786": ["xCT", "シスチン流入を阻害", "膜輸送体"],
  "pubchem-5339": ["xCT", "シスチン流入を阻害", "膜輸送体"],
  "pubchem-150311": ["NPC1L1", "コレステロール取り込みを阻害", "膜輸送体"],
  "pubchem-51529932": ["BLT2", "受容体を活性化", "膜受容体"],
  "pubchem-11626560": ["ALK", "ATP結合部位を占有", "キナーゼ"],
  "pubchem-49806720": ["ALK", "ATP結合部位を占有", "キナーゼ"],
  "pubchem-71731823": ["ALK", "ATP結合部位を占有", "キナーゼ"],
};

function bindingTargetFigure(id) {
  const binding = compoundBindingTargets[id];
  if (!binding) return null;
  const [target, effect, kind] = binding;
  const figure = element("figure", "", "compound-binding-visual");
  figure.append(element("figcaption", effect + "（模式図）"));
  const illustration = element("div", "", "compound-binding-row");
  const ligand = molecule({compound:id, count:"1"}, undefined, {linked:false});
  const contact = element("span", "", "compound-binding-contact");
  contact.setAttribute("aria-label", "結合する位置を指す点線");
  const drawing = svgElement("svg", {viewBox:"0 0 146 125", role:"img", "aria-label":target + "の作用部位を示した模式図"});
  if (kind.startsWith("膜")) {
    drawing.append(svgElement("path", {d:"M2 28H143M2 92H143",class:"binding-target-membrane"}));
  }
  drawing.append(svgElement("path", {d:"M39 105 Q103 122 126 90 Q141 72 130 41 Q113 14 80 13 Q62 9 38 21 V39 Q44 52 70 52 Q88 54 86 68 Q86 79 68 81 Q49 83 39 74Z",class:"binding-target-pocket"}));
  drawing.append(svgElement("path",{d:"M1 63H65 M61 59L65 63L61 67",class:"binding-target-line"}));
  const title = svgElement("text", {x:101,y:98,"text-anchor":"middle",class:"binding-target-label"});
  title.textContent = target;
  drawing.append(title);
  illustration.append(ligand, contact, drawing);
  figure.append(illustration, element("small", "受容体・酵素の形と結合位置を概略で示す。"));
  return figure;
}

function reactionStructurePreview(entry, detail, open = false) {
  const panels = (entry.mechanisms ?? []).flatMap(mechanism => mechanism.panels ?? []);
  const panel = panels.find(item => item.image?.startsWith("mechanisms/authored-"))
    ?? panels.find(item => item.image?.startsWith("mechanisms/mcsa-"));
  if (!panel) return null;
  const figure = element("details", "", "compound-mechanism-preview");
  figure.open = open;
  figure.append(element("summary", "機構図で結合の変化を見る"));
  const image = element("img", "", "lecture-diagram");
  image.loading = "lazy";
  image.src = panel.image;
  image.alt = entry.title + "の機構図";
  const linked = element("a", "反応の詳細を開く");
  linked.href = "#" + detail;
  figure.append(image, linked);
  return figure;
}

const compoundRoles = new Map(compoundRoleFigures.flatMap(([route, title, notes, rows, source, qualifier]) =>
  Object.entries(notes).map(([id, note]) => [id, {route, title, note, rows, source, qualifier}])));

function roleDiagramNode(text, id, seen) {
  const node = element("li", "", "compound-role-node");
  const label = element("div", "", "compound-role-node-label");
  appendStudyText(label, text.replaceAll("{{compound}}", "[対象化合物](compound/" + id + ")"));
  for (const anchor of label.querySelectorAll("a")) {
    if (!anchor.hash.startsWith("#compound/")) continue;
    const target = anchor.hash.slice("#compound/".length);
    if (target === id) {
      const name = anchor.textContent === "対象化合物" ? termName({compound:id}) : anchor.textContent;
      anchor.replaceWith(element("strong", name));
      node.classList.add("compound-role-focus");
    }
    if (seen.has(target)) continue;
    seen.add(target);
    const [model, site, chemicalMarks] = compoundSiteMarks[target] ?? [target];
    if (!compoundCatalog[model]?.image) continue;
    const structure = element("a", "", "compound-role-structure");
    structure.href = "#" + compoundRoute(target);
    if (window.structureVectors[model]) {
      appendMoleculeStructure(structure, model, termName({compound:target}) + "の構造", undefined, chemicalMarks);
    } else {
      const img = element("img", "", "structure-drawing");
      img.src = compoundCatalog[model].image;
      img.alt = termName({compound:target}) + "の構造";
      structure.append(img);
    }
    if (site && chemicalMarks) structure.setAttribute("title", site);
    node.append(structure);
  }
  node.append(label);
  return node;
}

function compoundRoleFigure(id) {
  const record = compoundRoles.get(id);
  if (!record) return null;
  const {route, title, note, rows, source, qualifier} = record;
  const figure = element("figure", "", "lecture-visual compound-role-figure");
  figure.dataset.compoundRole = id;
  const caption = element("figcaption", title);
  const description = element("p", note, "compound-role-description");
  figure.append(caption, description);
  const seen = new Set();
  for (const [start, ...connections] of rows) {
    const line = element("ol", "", "compound-role-row");
    line.setAttribute("role", "list");
    line.append(roleDiagramNode(start, id, seen));
    for (const [label, next, kind = "forward"] of connections) {
      const edge = element("li", "", "compound-role-edge");
      edge.dataset.relation = kind;
      const annotation = element("span", "", "compound-role-edge-label");
      appendStudyText(annotation, label);
      const arrow = element("span", "", "compound-role-arrow");
      arrow.setAttribute("aria-hidden", "true");
      edge.append(annotation, arrow);
      line.append(edge, roleDiagramNode(next, id, seen));
    }
    figure.append(line);
  }
  const binding = bindingTargetFigure(id);
  if (binding) figure.append(binding);
  const preview = compoundRolePreviews[route];
  if (preview) {
    const annotation = element("figure", "", "compound-role-preview");
    annotation.append(lectureAsset(...preview), element("figcaption", preview[1]));
    figure.append(annotation);
  }
  const site = compoundSiteMarks[id]?.[1];
  if (site) figure.append(element("p", "着色部位　" + site, "structure-reaction-legend"));
  if (qualifier) figure.append(element("p", qualifier, "subtle"));
  const reference = element("p", "", "compound-role-reference");
  const related = element("a", "関連する反応・解説");
  related.href = "#" + studyRoute(route);
  reference.append(related);
  if (source) reference.append("　", externalLink("図の根拠", source));
  figure.append(reference);
  return figure;
}

function compoundReactionFigure(id) {
  compoundReactionIndex ??= indexCompoundReactions();
  const uses = compoundReactionIndex.get(id) ?? [];
  const curated = [...(compoundNotes[id]?.[1] ?? "").matchAll(studyInlineLink)].map(([, , route]) => studyRoute(route));
  const candidates = uses.filter(({left, right}) => left.length > 0 && right.length > 0);
  const marksFor = detail => compoundStructureMarks[detail.replace(/\/reaction$/, "")] ?? [];
  const example = candidates.find(({detail}) => curated.includes(detail))
    ?? candidates.find(({detail}) => marksFor(detail).some(([before, after]) => before === id || after === id))
    ?? candidates.find(({role}) => role === "product")
    ?? candidates.find(({role}) => role === "substrate")
    ?? candidates.find(({role}) => role === "both" || role === "cofactor");
  if (!example) return null;
  const {step, detail, role} = example;
  const figure = element("figure", "", "lecture-visual compound-reaction-figure");
  const caption = element("figcaption", "掲載反応の例　");
  const title = element("a", step.title);
  title.href = "#" + detail;
  caption.append(title);
  figure.append(caption);
  if (role === "cofactor") {
    const cofactor = element("p", "", "compound-reaction-cofactor");
    cofactor.append("図中の補因子　", element("strong", termName({compound:id})));
    figure.append(cofactor);
  }
  const marks = marksFor(detail);
  const reactantMarks = new Map(marks.map(([before, , start]) => [before, start]));
  const productMarks = new Map(marks.map(([, after, , end]) => [after, end]));
  figure.append(structuralReactionDiagram(step.substrates, step.products, id, {
    reversible: step.reversible, reactantMarks, productMarks,
  }));
  if (marks.length) {
    figure.append(element("p", "着色した結合・原子は、掲載する反応物と生成物の対応する構造を比べたときの差を示す。", "structure-reaction-legend"));
  }
  const preview = reactionStructurePreview(step, detail, !reactantMarks.get(id)?.[1].length && !productMarks.get(id)?.[1].length);
  if (preview) figure.append(preview);
  return figure;
}

const compoundSymbolFigures = {
  C00028: ["酸化型と還元型の関係", "[電子受容体](compound/C00028)が電子を受け取る → [還元型電子受容体](compound/C00030)"],
  C00030: ["酸化型と還元型の関係", "[電子受容体](compound/C00028)が電子を受け取る → [還元型電子受容体](compound/C00030)"],
  C00125: ["呼吸鎖をつなぐシトクロムc", "[複合体Ⅲ](ox/concept-3)から電子を受け取る → [還元型（Fe²⁺）](compound/C00126) → 電子を[複合体Ⅳ](ox/concept-4)へ渡す → [酸化型（Fe³⁺）](compound/C00125)が戻る"],
  C00126: ["呼吸鎖をつなぐシトクロムc", "[複合体Ⅲ](ox/concept-3)から電子を受け取る → [還元型（Fe²⁺）](compound/C00126) → 電子を[複合体Ⅳ](ox/concept-4)へ渡す → [酸化型（Fe³⁺）](compound/C00125)が戻る"],
  C00205: ["光が作用する段階", "[7-デヒドロコレステロール](compound/C01164) ＋ 光（hν） → プレビタミンD₃ → [ビタミンD₃](vitamin-d/skin-d3)"],
};

const compoundContextPreviews = {
  "pubchem-4775": ["urea-phenylacetyl-coa-amidation-1", "フェニル酪酸から生じたフェニル酢酸は、フェニルアセチルCoAを経てグルタミン由来の窒素を受け取る。"],
  "pubchem-999": ["urea-phenylacetyl-coa-amidation-1", "フェニル酢酸が活性化された形（フェニルアセチルCoA）で、グルタミン由来の窒素を受け取る。"],
};

function pgemStructureFigure() {
  const id = "pubchem-161468";
  const figure = element("figure", "", "lecture-visual compound-role-figure");
  figure.append(element("figcaption", "PGE₂の代謝で変わる側鎖の両端"));
  const before = {compound:"C04671", count:"1", detail:"13,14-ジヒドロ-15-ケトPGE₂。"};
  const after = {compound:id, count:"1", detail:"両側の末端がカルボキシ基になる。"};
  figure.append(structuralReactionDiagram([before], [after], id, {
    label:"β酸化・ω酸化", productMarks:new Map([[id, compoundSiteMarks[id][2]]]),
  }), element("p", "β酸化で元のカルボキシ基側の鎖が4炭素分短くなり、反対側ではω酸化で末端がカルボキシ基になる。"));
  const reference = element("p", "");
  const related = element("a", "プロスタグランジンの不活性化");
  related.href = "#prostanoid-inactivation/pge2-urinary-pgem";
  reference.append(related, "　", externalLink("代謝物の出典", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7286543/"));
  figure.append(reference);
  return figure;
}

function compoundContextFigure(id) {
  if (id === "pubchem-161468") return pgemStructureFigure();
  const symbol = compoundSymbolFigures[id];
  if (symbol) return symbolRoleFigure(id, symbol);
  const context = compoundNotes[id]?.[1] ?? "";
  for (const [, , route] of context.matchAll(studyInlineLink)) {
    const [pathId, stepId] = route.split("/");
    const entry = byId.get(pathId)?.steps.find((step, index) => stepKey(step, index) === stepId);
    if (!entry?.flow || !/\s+[→⇄]\s+/.test(entry.flow)) continue;
    const figure = pathwaySummaryFigure(entry.flow, "関連する経路");
    const comparison = entry.comparison?.filter(term => compoundCatalog[term.compound]?.image) ?? [];
    const linkedIds = [...context.matchAll(studyInlineLink)]
      .map(([, , target]) => target.startsWith("compound/") && target.slice(9))
      .filter(target => target && compoundCatalog[target]?.image);
    const structures = comparison.length ? comparison : [...new Set([id, ...linkedIds])]
      .filter(target => compoundCatalog[target]?.image).map(compound => ({compound, count:"1"}));
    if (structures.length) {
      const marks = new Map(structures.filter(({compound}) => compoundSiteMarks[compound])
        .map(({compound}) => [compound, compoundSiteMarks[compound][2]]));
      figure.append(structureReactionSide(structures, "この経路で参照する構造", id, marks));
      if (compoundSiteMarks[id]) figure.append(element("p", "着色部位　" + compoundSiteMarks[id][1], "structure-reaction-legend"));
    }
    if (id === "pubchem-447347" || id === "pubchem-439576") {
      const pair = element("div", "", "lecture-sugar-pair");
      pair.append(lectureSugar("pubchem-447347"), lectureSugar("pubchem-439576"));
      figure.append(pair, element("p", "色を付けた2′位が、リボースではOH、2-デオキシリボースではHである。"));
    }
    const binding = bindingTargetFigure(id);
    if (binding) figure.append(binding);
    const preview = reactionStructurePreview(entry, studyRoute(route), !compoundSiteMarks[id]);
    if (preview) figure.append(preview);
    const cue = compoundContextPreviews[id];
    if (cue) {
      const annotation = element("figure", "", "compound-role-preview");
      annotation.append(lectureAsset(...cue), element("figcaption", cue[1]));
      figure.append(annotation);
    }
    const caption = figure.querySelector("figcaption");
    const link = element("a", entry.title);
    link.href = "#" + studyRoute(route);
    caption.append("　", link);
    return figure;
  }
  return null;
}

function compoundContext(id) {
  compoundReactionIndex ??= indexCompoundReactions();
  const uses = compoundReactionIndex.get(id) ?? [];
  const product = uses.find(use => use.role === "product");
  const substrate = uses.find(use => use.role === "substrate");
  const examples = [product || substrate || uses[0]];
  if (product && substrate) examples.push(substrate);
  if (!examples[0]) return [];

  const intro = use => {
    const reaction = `[${use.step.title}](${use.detail})`;
    return use.path.title === use.step.title ? reaction : `${use.path.title}の${reaction}`;
  };
  function partners(ids) {
    const candidates = [...new Set(ids)].filter(other => other !== id);
    const specific = candidates.filter(other => !commonPartners.has(other));
    return (specific.length ? specific : candidates).slice(0, 2)
      .map(other => `[${termName({compound: other})}](${compoundRoute(other)})`).join("・");
  }
  return examples.map(use => {
    const before = intro(use);
    const direction = use.step.reversible ? "（図示の向き）" : "";
    if (use.role === "product") {
      const reactants = partners(use.left);
      return `${before}${direction}では${reactants ? reactants + "が反応し、" : ""}本化合物が生じる。`;
    }
    if (use.role === "substrate") {
      const products = partners(use.right);
      return `${before}${direction}では本化合物が基質となり${products ? "、" + products + "が生じる" : ""}。`;
    }
    if (use.role === "both") {
      return `${before}の掲載式では、反応物側と生成物側の両方に示される。`;
    }
    return `${before}の機構図では、関連する補因子として扱われる。`;
  });
}

function compoundExplanation(id) {
  const section = element("div", "", "compound-explanation");
  const [identity, context] = compoundNotes[id] ?? [];
  const description = identity ?? compoundIdentities.get(id);
  const roles = context ? [context] : compoundContext(id);
  for (const text of [description, ...roles].filter(Boolean)) {
    const p = element("p");
    appendStudyText(p, text);
    if (id === "C00009") window.studyMath.render(p);
    section.append(p);
  }
  return section;
}

function appendMoleculeStructure(card, id, label, marks, chemicalMarks, depiction) {
  const drawing = markCarbons(structureSvg(id, label, depiction), marks);
  if (chemicalMarks) colorStructureSites(drawing, chemicalMarks);
  if (depiction) {
    drawing.classList.add("scaled-structure");
    const width = depiction.width ?? 240;
    drawing.setAttribute("width", width);
    drawing.setAttribute("height", depiction.height ?? 168);
    card.style.setProperty("--molecule-width", (width + 10) + "px");
    card.append(drawing);
    return;
  }
  const bounds = measureStructure(id);
  if (bounds) {
    const scale = Math.min(1.45, 24 / bounds.bond);
    const width = Math.ceil((bounds.width + 28) * scale);
    const height = Math.max(42, Math.ceil((bounds.height + 28) * scale));
    centerStructure(drawing, bounds, width / scale, height / scale);
    drawing.classList.add("scaled-structure");
    drawing.setAttribute("width", width);
    drawing.setAttribute("height", height);
    drawing.style.setProperty("--structure-stroke-scale", Math.max(1,.68 / scale));
    card.style.setProperty("--molecule-width", width + 10 + "px");
  }
  card.append(drawing);
}

function proteinAminoAcidStructures() {
  const section = element("section");
  section.append(element("h3", "標準20種類のアミノ酸の構造式"),
    element("p", "同じα炭素に結合する部分のうち、側鎖の形と官能基を見比べる。「必須」は成人のヒトの必須アミノ酸を示す。"));
  const essential = new Set(["C00183", "C00123", "C00407", "C00079", "C00078", "C00073", "C00188", "C00135", "C00047"]);
  for (const [label, compounds] of [
    ["脂肪族・分枝鎖", ["C00037", "C00041", "C00183", "C00123", "C00407"]],
    ["環状側鎖", ["C00148"]],
    ["芳香族", ["C00079", "C00082", "C00078"]],
    ["含硫", ["C00097", "C00073"]],
    ["親水性・中性", ["C00065", "C00188", "C00152", "C00064"]],
    ["酸性", ["C00049", "C00025"]],
    ["塩基性", ["C00062", "C00135", "C00047"]],
  ]) {
    const list = element("div", "", "molecule-list");
    for (const compound of compounds) {
      const card = molecule({ compound, count: "1" });
      if (essential.has(compound)) card.append(element("span", "必須", "subtle"));
      list.append(card);
    }
    section.append(element("h4", label), list);
  }
  return section;
}

function equation(step) {
  const frame = element("div", "", "equation");
  const rows = Math.max(1, Math.ceil(Math.max(step.substrates.length, step.products.length) / 2));
  frame.style.setProperty("--equation-rows", rows);
  function column(label, side) {
    const col = element("div", "", "equation-side");
    const list = element("div", "", "molecule-list");
    side.forEach((term) => list.append(molecule(term)));
    col.append(element("h4", label), list);
    return col;
  }
  frame.append(column("基質・反応物", step.substrates), element("span", step.reversible ? "⇄" : "→", "arrow"),
    column("生成物", step.products));
  return frame;
}

function openDialog(title, ...contents) {
  const dialog = get("dialog");
  get("dialog-title").textContent = title;
  get("dialog-content").replaceChildren(...contents);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function showStep(path, index, origin = document.activeElement) {
  if (origin?.closest("#atlas-world")) {
    openAtlasReaction(stageRoute(path, index));
    return;
  }
  stepOrigin = origin;
  navigate(stageRoute(path, index));
}

function renderReaction(path, index, advanced, ...items) {
  const step = path.steps[index];
  const frame = get("reaction-view");
  const header = element("header", "", "path-heading reaction-heading");
  const title = element("h2", step.title);
  title.id = "reaction-title";
  title.tabIndex = -1;
  const nav = element("nav", "", "reaction-nav");
  const tabs = element("nav", "", "reaction-tabs");
  const reviewing = isLectureReview(path.id, stageRoute(path, index));
  nav.setAttribute("aria-label", "反応の関連項目");
  tabs.setAttribute("aria-label", reviewing ? "講義項目の表示" : "反応詳細と機構図");
  const mapContext = history.state?.mapBack !== undefined;
  function link(destination, label, hash, current = false) {
    const target = element("a", label);
    target.href = "#" + hash;
    if (current) target.setAttribute("aria-current", "page");
    if (mapContext && hash.startsWith(path.id + "/")) {
      target.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(hash, history.state);
      });
    }
    destination.append(target);
  }
  if (reviewing) link(nav, "講義の復習", "review");
  const supplemental = isAtlasSupplement(path,index);
  link(nav, path.title, mapContext && !supplemental ? "map/" + path.id : path.id);
  if (supplemental) link(nav, "発展一覧", "advanced/" + path.id);
  header.append(title, nav);
  if (supplemental || advanced) {
    const label = element("span", "発展資料の学習優先度 ", "reaction-study-priority");
    label.append(lecturePriority(advanced ? 1 : supplementStars(path, index)));
    header.append(label);
  } else {
    const label = element("span", "", "reaction-study-priority");
    label.dataset.pathPriority = path.id;
    fillPathPriority(label, path.id);
    header.append(label);
  }
  if (supplemental) header.append(element("span","発展","scope-badge"));
  if (hasAdvanced(path, index)) {
    const detailRoute = stageRoute(path, index) + (reviewing ? "/reaction" : "");
    link(tabs, supplemental ? "反応詳細（発展）" : "反応詳細", detailRoute, !advanced);
    link(tabs, "機構図（発展）", stageRoute(path, index) + "/advanced", advanced);
    header.append(tabs);
  }
  const scroll = element("div", "", "path-scroll reaction-content");
  if (supplemental && !advanced) {
    scroll.classList.add("supplemental-path");
    if (supplementalPathIds.has(path.id)) scroll.append(element("p", supplementalPathNotice, "path-scope"));
  }
  scroll.append(...items);
  if (advanced) {
    setStudyStars(title, 1);
    setStudyStars(scroll, 1);
  } else {
    const studyId = supplemental ? stageRoute(path, index) : path.id;
    markStudyDetail(title, studyId, supplemental ? 1 : undefined);
    markStudyDetail(scroll, studyId, supplemental ? 1 : undefined);
  }
  frame.replaceChildren(header, scroll);
  frame.hidden = false;
  title.focus({ preventScroll: true });
}

const relatedReactionDetails = {
  "nuc-adenine-phosphate-series": ["dna-structure/dna-base-sugar-phosphate", "リボースと2′-デオキシリボースの違いを確認する"],
  "nuc-hgprt-deficiency": ["nuc/R01132-1", "HGPRTがヒポキサンチンを再利用する反応を見る"],
  "enzyme-catalysis-specificity": ["enzyme-kinetics/enzyme-catalytic-effects", "活性部位で反応が速くなる四つの効果を見る"],
  "enzyme-ribozyme-examples": ["nuclear-transcription/rna-information-and-catalysis", "触媒RNAの観察とRNAワールド仮説を比べる"],
  "pnpla6-retinal-evidence": ["pc-choline-recycling/pnpla7-lpc-hydrolysis", "PNPLA6が関わる脂肪酸の切断反応を見る"],
  "pnpla7-lpc-hydrolysis": ["pc-choline-recycling/pnpla6-retinal-evidence", "網膜でのPNPLA6の機能を調べた例を見る"],
  "cpla-alpha-mast": ["cytosolic-pla2/mast-fceri-lat", "抗原刺激から脱顆粒までのシグナルをたどる"],
  "mast-fceri-lat": ["cytosolic-pla2/cpla-alpha-mast", "アラキドン酸から脂質メディエーターが生じる経路を見る"],
  "lipid-epa-aa-structures": ["pufa-n3", "EPA・DHAにつながるn-3系脂肪酸の合成を見る"],
  "lipid-epa-aa-populations": ["omega3-mediators", "EPA・DHA由来の脂質メディエーターを見る"],
  "mediator-beyond-arachidonate": ["omega3-mediators", "EPA・DHAから生じるメディエーターを確認する"],
  "protein-structure-measurements": ["protein-folding-and-observation/protein-structure-records", "配列と登録構造の対応を確かめる"],
  "protein-structure-records": ["protein-folding-and-observation/protein-alphafold", "予測モデルと局所信頼度を読む"],
  "protein-cryo-refinement-computation": ["protein-folding-and-observation/protein-structure-measurements", "単粒子解析で測る投影像と解析後の密度"],
  "transcription-mrna-organization": ["rna-splicing/splicing-alternative", "エクソンの組合せを変えるスプライシング"],
  "rna-information-and-catalysis": ["rna-splicing/splicing-lariat", "スプライソソームによるイントロンの切り出し"],
  "splicing-mature-rna-to-cdna": ["rna-splicing/splicing-alternative", "転写後にエクソンの組合せが変わる仕組み"],
  "chromatin-fantom-tissue-promoters": ["nuclear-transcription/transcription-promoter", "転写開始点と基本転写因子"],
  "chromatin-sequence-prediction": ["chromatin-expression/chromatin-fantom-tissue-promoters", "実測した転写開始点の分布と比べる"],
  "translation-ribosome-pdb-comparison": ["translation-cycle/translation-ribosome-subunits", "真核細胞のリボソームと大小サブユニットの役割"],
  "protein-production-and-secretion": ["er-protein-entry/er-soluble-translocation", "小胞体膜をタンパク質が通る仕組み"],
  "er-transport-tracer": ["protein-sorting/sorting-golgi", "ゴルジ体からの選別と輸送"],
  "translation-ires-readouts": ["translation-regulation/translation-ires", "IRESで始まる翻訳と5′端から始まる翻訳"],
  "translation-ires": ["translation-regulation/translation-ires-readouts", "IRESを利用する発現実験"],
  "aspirin-exacerbated-airway": ["leukotrienes/5lox-oxygenation", "5-LOXによるアラキドン酸の酸素化"],
  "lox-position-specificity": ["lipoxins/lxa4-platelet", "血小板の12-LOXを介するLXA₄生成"],
  "cpla-isoform-domains": ["cytosolic-pla2/cpla-alpha-aa", "cPLA₂αによるsn-2位の加水分解"],
  "ltb4-omega-oxidation": ["leukotrienes/ltb4-omega-alcohol-oxidation", "末端アルコールをアルデヒドに酸化"],
  "ltb4-omega-alcohol-oxidation": ["leukotrienes/ltb4-omega-aldehyde-oxidation", "末端アルデヒドをカルボン酸に酸化"],
  "ltb4-omega-aldehyde-oxidation": ["leukotrienes/sls-ltb4-catabolism", "Sjögren–Larsson症候群の尿中代謝物"],
  "lt-neutrophil-recruitment": ["leukotrienes/blt1-receptor-signaling", "LTB₄を受けるBLT1のシグナル"],
  "hht-blt2": ["prostanoids/hht-keratinocyte-migration", "ケラチノサイトの移動とBLT2下流のシグナル"],
  "hht-blt2-agonist": ["prostanoids/hht-ulcer-research-context", "皮膚潰瘍と再上皮化の研究背景"],
  "hht-ulcer-research-context": ["prostanoids/hht-keratinocyte-migration", "ケラチノサイトの移動を促すBLT2シグナル"],
  "lipid-three-roles": ["mediator/lipid-mediator-drug-targets", "脂質メディエーターに作用する薬剤"],
  "lipid-mediator-drug-targets": ["prostanoids/aspirin-cox", "アスピリンによるCOXのアセチル化"],
  "water-hydrophobic-effect": ["water-molecular-interactions/water-amphipathic-bilayer", "水への露出が膜の形成にどう関わるかを見る"],
  "condensate-observation-history": ["biomolecular-condensate-concepts/condensate-liquid-observation", "液滴の形と分子の移動を区別する"],
  "condensate-membrane-wetting": ["macroautophagy/autophagy-phagophore-curvature", "隔離膜の成長と曲がり方を見る"],
  "condensate-posttranslational-control": ["protein-posttranslational-modifications/ptm-phosphorylation", "セリンのリン酸化を代表例の構造式と機構で読む"],
  "proteolysis-chaperone-triage": ["ubiquitin-proteasome/ub-lys", "標的のリシンにユビキチンが結合する反応を見る"],
  "proteolysis-er-stress-outcomes": ["er-protein-entry/er-unfolded-response", "小胞体で折りたたまれた基質と残留する基質を比べる"],
  "er-unfolded-response": ["proteolysis-regulatory-outcomes/proteolysis-er-stress-outcomes", "小胞体ストレスへの四つの応答を読む"],
  "proteolysis-er-associated-degradation": ["antitrypsin-er-phagy/atz-liver-gain", "肝細胞の小胞体に変異タンパク質が蓄積する例を読む"],
  "atz-liver-gain": ["proteolysis-regulatory-outcomes/proteolysis-er-associated-degradation", "小胞体とプロテアソームをつなぐERADを読む"],
  "targeted-degrader-development": ["autophagy-disease-and-degradation/targeted-degradation-e3", "分子糊とPROTACの作用を見比べる"],
  "autophagy-cargo-selection": ["autophagy-disease-and-degradation/autophagy-lc3-lipidation", "LC3がPEを介して隔離膜につながる仕組みを見る"],
  "autophagy-lc3-lipidation": ["macroautophagy/autophagy-cargo-selection", "膜上のLC3が標的の選択に働く場面を読む"],
  "proteasome-bortezomib": ["ubiquitin-proteasome/ub-20s", "20Sの活性部位が基質を切る反応を見る"],
  "targeted-degradation-e3": ["ubiquitin-proteasome/ub-lys", "E3が標的へのユビキチンの受け渡しを助ける反応を見る"],
  "targeted-degradation-lysosome": ["macroautophagy/autophagy-cargo-topology", "オートリソソームで標的が分解される仕組みを見る"],
  "receptor-gpcr-gdp-exchange": ["gpcr-structure-and-pharmacology/gpcr-nucleotide-cycle", "構造解析の講義でGDPとGTPの交換を読む"],
  "receptor-galpha-hydrolysis": ["receptor-second-messengers/receptor-gpcr-gdp-exchange", "受容体によるGDP放出とGTP結合を見る"],
  "receptor-gs-gi": ["receptor-second-messengers/receptor-camp", "アデニル酸シクラーゼがATPからcAMPを作る反応"],
  "gpcr-nucleotide-cycle": ["receptor-second-messengers/receptor-gpcr-gdp-exchange", "Gαとヌクレオチドの交換を機構図で見る"],
  "gpcr-effector-branches": ["receptor-second-messengers/receptor-camp", "ATPからcAMPが生じる反応機構を見る"],
  "gpcr-desensitization": ["endocytic-cargo-sorting", "内在化した受容体が再利用・分解へ分かれる経路を見る"],
  "gpcr-structure-guided-discovery": ["genomics-drug-discovery/druggen-discovery-stages", "候補化合物から臨床評価への段階を読む"],
  "cellomics-splicing-twas": ["rna-splicing/splicing-alternative", "エクソンの使い分けとRNAの構造を見る"],
  "cellomics-protein-qtl": ["multiomics-disease-networks/omics-proximity-assay", "血漿タンパク質を抗体で測る原理を見る"],
  "cellomics-mosaic-blood": ["genome-chromosomes/genome-copy-count", "染色体の数的変化の基礎を読む"],
  "cellomics-clonal-projection": ["genome-chromosomes/genome-inheritance-patterns", "染色体の遺伝の基礎を読む"],
  "omics-genetic-models": ["human-ethanol-oxidation", "ALDH2が触媒する反応を読む"],
  "omics-gut-observation": ["carnitine-shuttle/cact-acylcarnitine", "アシルカルニチンが関わる輸送を見る"],
  "omics-proteoforms": ["rna-splicing/splicing-alternative", "異なるRNAができる過程を見る"],
  "sterol-pcsk9": ["genomics-drug-discovery/druggen-pcsk9", "遺伝子機能の違いを創薬にどう使うか読む"],
  "R02107-xor2": ["genomics-drug-discovery/druggen-xdh", "遺伝性キサンチン尿症と薬による阻害を比べる"],
  "R01769-xor1": ["base-degradation/R02107-xor2", "生じたキサンチンの8位を酸化して尿酸を作る反応"],
  "R00978-uracil": ["base-degradation/R02269-uracil", "生じたジヒドロウラシルを開環する反応"],
  "R01415-thymine": ["base-degradation/R03055-thymine", "生じたジヒドロチミンを開環する反応"],
  "R02269-uracil": ["base-degradation/R00905-uracil", "開環生成物からβ-アラニンを作る反応"],
  "R03055-thymine": ["base-degradation/R04666-thymine", "開環生成物からβ-アミノイソ酪酸を作る反応"],
  "R00905-uracil": ["base-degradation/decay-ala-transam", "β-アラニンをアミノ基転移で変換する反応"],
  "R04666-thymine": ["base-degradation/decay-baiba-transam", "β-アミノイソ酪酸をアミノ基転移で変換する反応"],
  "decay-ala-transam": ["base-degradation/decay-msa-accoa", "マロン酸セミアルデヒドからアセチルCoAを作る反応"],
  "decay-baiba-transam": ["base-degradation/decay-mmsa-propcoa", "メチルマロン酸セミアルデヒドからプロピオニルCoAを作る反応"],
  "druggen-pcsk9": ["sterol-homeostasis/sterol-pcsk9", "PCSK9とLDL受容体が分解へ向かう過程を見る"],
  "druggen-xdh": ["base-degradation/R02107-xor2", "キサンチンを尿酸へ酸化する反応機構を見る"],
  "druggen-detection": ["population-genome-analysis/popgen-gwas-scale", "複数集団で関連を比較する手順を読む"],
  "druggen-precision": ["cancer-genome-workflow/cgw-profiling", "がんゲノムのパネル検査で何を測るか読む"],
  "riskgen-score": ["population-genome-analysis/popgen-gwas-scale", "スコアの根拠となるGWASの流れを読む"],
  "riskgen-transfer": ["genomics-risk-interpretation/riskgen-ml-input", "集団構造とBMIの研究例を見る"],
  "riskgen-hla": ["proteolysis-regulatory-outcomes/proteolysis-mhc-ii", "MHCクラスIIが抗原を提示する過程を見る"],
  "riskgen-repertoire": ["proteolysis-regulatory-outcomes/proteolysis-mhc-i", "MHCクラスIが抗原を提示する過程を見る"],
  "popgen-genomic-signals": ["human-ethanol-oxidation", "ADH1B・ALDH2の反応を確認する"],
  "popgen-ancestry-history": ["population-genome-analysis/popgen-genomic-signals", "次に集団ゲノムによる比較の例を読む"],
  "genome-b-dna": ["dna-structure/dna-base-pairing", "塩基対と二本鎖の向きを確認する"],
  "genome-chromosome-landmarks": ["dna-telomere/dna-end-replication", "テロメアの反復と末端構造を見る"],
  "genome-translocations": ["oncogenic-drivers/driver-translocations", "がんの体細胞で生じる転座の例を見る"],
  "ackd-dialysis-context": ["urea", "尿素が作られる反応を見る"],
  "cgw-evidence-development": ["cancer-genome-workflow/cgw-data-reuse", "C-CATの診療検索と研究利用を見比べる"],
  "cgw-discordant-results": ["oncogenic-drivers/driver-fusion-across-tumors", "ROS1・ALK・RETの融合遺伝子を比較する"],
  "driver-alk-inhibitors": ["oncogenic-drivers/driver-alk-resistance", "ALK変異を検出し、阻害感受性を検証する"],
  "nutrition-food-to-metabolism": ["metabolic-overview", "吸収後の三大栄養素の代謝をたどる"],
  "nutrition-intake-error": ["control/concept-4", "食後の血糖応答とGIを確認する"],
  "nutrition-dietary-gi": ["control/concept-4", "食品のGIを食後血糖から求める原理を確認する"],
  "lipid-compartment-branches": ["lipid-fates", "脂肪酸の行き先を構造式でたどる"],
  "lipid-dha-forms": ["phospholipid-acyl-selection/lplat3-dha-pa", "DHA鎖をリン脂質に取り込む反応を見る"],
  "lipid-membrane-roles": ["acylceramide", "角層バリアに関わる脂質の合成を見る"],
  "receptor-tgfb-smad": ["tgfb-tissue-response/tgfb-smad-outputs", "TGF-βが調節する標的と組織の応答"],
  "tgfb-smad-outputs": ["receptor-second-messengers/receptor-tgfb-smad", "受容体とSmadのリン酸化をたどる"],
  "ecm-collagen-support": ["collagen-maturation", "コラーゲンの修飾から架橋までを見る"],
  "ecm-matrix-materials": ["proteoglycan-branches", "プロテオグリカンの糖鎖を確認する"],
  "nutrient-energy-capture": ["ox/concept-5", "呼吸鎖で作った駆動力をATP合成に使う"],
  "nutrient-carbon-hubs": ["metabolic-overview", "構造式と経路をまとめた全体図"],
  "nutrient-carbon-direction": ["neo/R00847-5", "グリセロールが糖新生に入る反応"],
  "nutrient-essential-amino-acids": ["aa", "各アミノ酸の炭素骨格をたどる"],
  "plant-aa-chorismate-and-prpp": ["phenylalanine-tyrosine", "ヒトがフェニルアラニンをチロシンに変える反応"],
  "nitrogen-assimilation-glutamate": ["aa/R00253-4", "ヒトのグルタミン合成反応を見る"],
  "nutrient-protein-turnover": ["urea", "アミノ酸の窒素を尿素にまとめる経路"],
  "R01086-4": ["tca/R01082-8", "離れたフマル酸をリンゴ酸へ変える反応"],
  "ub-20s": ["proteolysis-regulatory-outcomes/proteolysis-mhc-i", "分解でできたペプチドを提示する仕組み"],
  "dna-cycle-checkpoints": ["proteolysis-regulatory-outcomes/proteolysis-apc-mitosis", "サイクリンの分解時期を比べる"],
  "proteolysis-apc-mitosis": ["ubiquitin-proteasome/ub-19s-recognition", "ユビキチン化された基質の認識"],
  "proteolysis-mhc-i": ["proteolysis-regulatory-outcomes/proteolysis-mhc-ii", "MHCクラスIIの経路と比べる"],
  "proteolysis-mhc-ii": ["proteolysis-regulatory-outcomes/proteolysis-mhc-i", "MHCクラスIの経路と比べる"],
  "membrane-lipid-class-shares": ["membrane", "PC・PE・PSなどを合成する経路を確認する"],
  "membrane-lipid-translocases": ["membrane-protein-transport/membrane-phospholipid-leaflets", "細胞膜の外葉と内葉の分布を見る"],
  "membrane-lateral-domains": ["membrane-protein-transport/membrane-lipid-anchors", "膜アンカーの種類と向きを確認する"],
  "membrane-lipid-between-organelles": ["vesicle-transport", "小胞の出芽と膜融合の経路を見る"],
  "lipid-signal-compartments": ["receptor-second-messengers/receptor-nuclear-lipids", "膜受容体と核内受容体の例を確認する"],
  "lipid-inositol-positions": ["phosphoinositide-isomer-cycles", "8種類の構造とリン酸を付け外しする反応を開く"],
  "lipid-phospholipase-sites": ["endocannabinoid/plc-beta", "PLCβがPIP₂を切る反応式と機構図"],
  "lipid-plc-two-signals": ["receptor-second-messengers/receptor-gq-plc", "Gqから小胞体のCa²⁺放出へ進む枝"],
  "lipid-pi3k-akt-response": ["receptor-second-messengers/receptor-pi3k", "PI3Kが3位にリン酸を付ける構造式と機構図"],
  "lipid-pten-hydrolysis": ["receptor-second-messengers/receptor-pi3k", "3位をリン酸化するPI3Kの反応"],
  "lipid-extracellular-vesicles": ["endocytic-cargo-sorting/endocytosis-egfr-mvb", "エンドソームの内腔に小胞ができる過程"],
  "lipid-mediator-concentration": ["mediator", "脂質メディエーターが生じる経路"],
  "bilayer-organization": ["membrane", "膜脂質を合成する経路を確認する"],
  "membrane-lipid-anchors": ["er-protein-entry", "小胞体に入るタンパク質の経路を確認する"],
  "intestine-glucose-transport": ["control", "吸収後の血糖調節を確認する"],
  "diabetes-insulin-molecule-defects": ["insulin-processing/insulin-cut-ca", "プロインスリンの切断位置を確認する"],
  "diabetes-beta-compensation": ["interorgan-metabolic-signals/interorgan-beta-erk", "膵β細胞が増える臓器間の経路を確認する"],
  "diabetes-hypoglycemia": ["control/insulin-hepatic", "肝臓からの糖放出とインスリンの働きを確認する"],
  "diabetes-insr-type-a-b": ["control/insulin-irs-serine", "肥満時のインスリン抵抗性の講義図を見る"],
  "vagus-islet": ["interorgan-metabolic-signals/interorgan-beta-erk", "肝臓から膵β細胞に至る神経経路"],
  "leptin-appetite": ["interorgan-metabolic-signals/interorgan-leptin-sensitivity", "内臓脂肪からの神経入力とレプチン感受性"],
  "interorgan-beta-erk": ["control/vagus-islet", "光刺激で迷走神経から膵島への応答を調べる"],
  "interorgan-bat-thermogenesis": ["ox/ox-uncoupling", "UCP1による脱共役と熱産生"],
  "interorgan-lpl-triglycerides": ["lipoprotein-transport", "血中リポタンパク質とLPLの経路を確認する"],
  "insulin-cosecretion": ["insulin-analog-formulations", "インスリン製剤の構造と作用時間を比べる"],
  "beta-gck-threshold": ["control/glucokinase-sensing", "グルコキナーゼの反応と濃度応答を確認する"],
  "beta-mitochondrial-secretion": ["ox", "酸化的リン酸化でATPを作る経路"],
  "beta-sulfonylurea-katp": ["control/concept-3", "グルコースの代謝からチャネルが閉じる経路"],
  "insulin-irs-serine": ["control/concept-1", "通常のインスリン刺激による糖取り込みを確認する"],
  "adipose-mgl": ["neo/R00847-5", "遊離したグリセロールが糖新生に入る反応"],
  "R00847-5": ["neo/R00842-6", "グリセロール3-リン酸を酸化してDHAPを作る反応"],
  "R00842-6": ["shuttles/R00842-gpd1", "シャトルでの逆向きの反応を確認する"],
  "neo-glycerol-balance": ["neo/R00847-5", "グリセロールが糖新生に入る反応を開く"],
  "neo-lactate-oxidation": ["lactate/R00703-1", "末梢組織で乳酸を作る逆向きの反応"],
  "R00703-1": ["neo/neo-lactate-oxidation", "肝で乳酸をピルビン酸に戻す反応"],
  "alanine-liver": ["neo", "生じたピルビン酸が入る糖新生の経路"],
  "R00842-gpd1": ["shuttles/R08657-gpd2", "膜間腔側ではFADに電子を渡す"],
  "R08657-gpd2": ["shuttles/R00842-gpd1", "細胞質側ではNADHから電子を受け取る"],
  "R01870-5": ["pyr/R00965-6", "生じたOMPを脱炭酸してUMPを作る反応"],
  "glu-aa-gls": ["glutamate-amino-acids/glu-aa-glud", "グルタミン酸を2-オキソグルタル酸にする反応"],
  "R01325-2": ["tca/R01900-3", "cis-アコニット酸を水和してイソクエン酸を作る反応"],
  "R01900-3": ["tca/R00709-4", "生じたイソクエン酸を酸化的に脱炭酸する反応"],
  "glyox-aconitate": ["glyoxylate-cycle/glyox-isocitrate", "cis-アコニット酸を水和してイソクエン酸を作る反応"],
  "glyox-isocitrate": ["glyoxylate-cycle/glyox-lyase", "イソクエン酸をコハク酸とグリオキシル酸に分ける反応"],
  "R00702-9": ["chol/R02872-10", "生じたプレスクアレン二リン酸を還元する反応"],
  "R02872-10": ["sterol-maturation/sterol-sqle-first", "生じたスクアレンをエポキシ化する反応"],
  "R02164-7": ["tca/R01082-8", "生じたフマル酸からL-リンゴ酸を作る反応"],
  "R00342-9": ["shuttles/R00342-mdh1", "細胞質でオキサロ酢酸を還元する向きと比べる"],
  "R00342-mdh1": ["tca/R00342-9", "ミトコンドリアでリンゴ酸を酸化する向きと比べる"],
  "R00355-got2": ["shuttles/R00355-got1", "細胞質のGOT1でアスパラギン酸を使う反応"],
  "R00355-got1": ["shuttles/R00355-got2", "ミトコンドリアのGOT2でアスパラギン酸を作る反応"],
  "cancer-aco-dehydration": ["cancer/cancer-aco-hydration", "cis-アコニット酸を水和してクエン酸を作る反応"],
  "cancer-aco-hydration": ["tca/R01325-2", "クエン酸回路でクエン酸を脱水する向きと比べる"],
  "small-aa-shmt": ["folate-sulfur/folate-serine", "セリンから葉酸へ一炭素を渡す向きと比べる"],
  "folate-serine": ["pyruvate-amino-acids/small-aa-shmt", "グリシンからセリンを作る向きと比べる"],
  "cancer-ser-shmt": ["pyruvate-amino-acids/small-aa-shmt", "グリシンからセリンを作る向きと比べる"],
  "R00945-7": ["pyruvate-amino-acids/small-aa-shmt", "グリシンからセリンを作る向きと比べる"],
  "R04559-9": ["purine/R01083-13", "同じリアーゼがアデニロコハク酸からAMPを作る反応"],
  "R01083-13": ["purine/R04559-9", "同じリアーゼがSAICARからAICARを作る反応"],
  "R01083-cycle": ["purine/R01083-13", "プリン新規合成で同じ反応が置かれる位置"],
  "R02250-pancreatic-tag": ["lipid-digestion/R02688-pancreatic-dag", "生じたジアシルグリセロールから2-モノアシルグリセロールを作る反応"],
  "R02688-pancreatic-dag": ["lipid-digestion/R01368-mgat", "小腸上皮で2-モノアシルグリセロールを再エステル化する反応"],
  "bile-tauro": ["bile-acids/bile-tauro-deconjugation", "腸でタウリンが外れる反応"],
  "bile-glyco": ["bile-acids/bile-glyco-deconjugation", "腸でグリシンが外れる反応"],
  "bile-tauro-deconjugation": ["bile-acids/bile-dca", "脱抱合後のコール酸からデオキシコール酸を作る反応"],
  "bile-glyco-deconjugation": ["bile-acids/bile-dca", "脱抱合後のコール酸からデオキシコール酸を作る反応"],
  "R02241-2": ["cdp-dag-phospholipids", "ホスファチジン酸からPI・PG・カルジオリピンへ進む枝"],
  "cdpdag-crls1": ["ox/ox-cytochrome-c", "カルジオリピンとシトクロムcの関係を見る"],
  "R02239-3": ["phospholipid-ethanolamine/pe-headgroup-transfer", "生成したDAGをPEに変える反応を見る"],
  "pe-headgroup-transfer": ["membrane/R01321-5", "DAGからPCを作る反応と比べる"],
  "R02055-psd": ["phospholipid-ethanolamine/phospholipid-headgroup-comparison", "PEが生じる二つの経路を比べる"],
  "R06519-ceramide": ["ceramide-branches", "生成したセラミドの分岐と再利用を見る"],
  "R02541-sphingomyelinase": ["ceramide-branches", "回収したセラミドからの分岐を見る"],
  "ceramide-salvage-cers": ["sphingosine-phosphate/s1p-kinase", "スフィンゴシンがリン酸化される枝を見る"],
  "s1p-kinase": ["ceramide-branches/ceramide-salvage-cers", "スフィンゴシンが再アシル化される枝を見る"],
  "R01281-6": ["membrane/R02978-sphinganine", "生じた3-ケトスフィンガニンを還元する反応"],
  "R02978-sphinganine": ["membrane/R06517-dihydroceramide", "生じたスフィンガニンをN-アシル化する反応"],
  "R06517-dihydroceramide": ["membrane/R06519-ceramide", "生じたジヒドロセラミドを不飽和化する反応"],
  "R08969-sphingomyelin": ["ceramide-branches", "セラミドの合成と分解の枝を見る"],
  "R08969-sphingomyelin": ["membrane/sms-knockout-phenotypes", "SMS1・SMS2欠損マウスの結果を見る"],
  "sms-knockout-phenotypes": ["membrane/R08969-sphingomyelin", "スフィンゴミエリン合成の反応と機構図を見る"],
  "enzyme-fad-redox": ["tca/R02164-7", "コハク酸からフマル酸への反応と機構図を見る"],
  "R04737-4": ["enzyme-kinetics/enzyme-fatty-acid-redox", "合成側の還元と比べる"],
  "R04533-5": ["enzyme-kinetics/enzyme-fatty-acid-redox", "分解側の酸化と比べる"],
  "enzyme-cofactor-binding": ["gly/R01061-6", "GAPDHでNAD⁺が電子を受け取る段階を見る"],
  "enzyme-catalytic-effects": ["serine-proteases/chymotrypsin-phe", "キモトリプシンの協同触媒作用を機構図で見る"],
  "enzyme-reciprocal-curve": ["enzyme-kinetics/enzyme-rate-curve", "同じ点を速度曲線と二重逆数プロットで比べる"],
  "enzyme-pfkl-sigmoid": ["gly/R00756-3", "PFK-1が触媒する解糖系の反応を見る"],
  "R00756-3": ["enzyme-kinetics/enzyme-pfkl-sigmoid", "肝型PFK-1の濃度応答と調節を見る"],
  "ox-mitosome": ["ox/concept-1", "呼吸鎖では鉄硫黄中心を電子が通る"],
  "ox-mitochondrial-origin": ["ox/ox-mitosome", "ミトコンドリア由来のマイトソームを確認する"],
  "ox-introns-nuclear-origin": ["rna-splicing", "現在の真核細胞でのRNAスプライシングを見る"],
  "cancer-pkm2": ["gly/R00200-10/advanced", "PEPからピルビン酸への電子移動"],
  "cancer-citrate-export": ["cancer/cancer-acly", "細胞質のクエン酸からアセチルCoAを作る反応"],
  "cancer-malate-export": ["cancer/cancer-me1", "細胞質のリンゴ酸からNADPHを作る反応"],
  "cancer-acly": ["fa", "アセチルCoAを使う脂肪酸合成"],
  "cancer-me1": ["glutathione-cycle", "NADPHを使うグルタチオンの再生"],
  "cancer-lpl": ["lipid-digestion", "血中リポタンパク質による中性脂肪の輸送"],
  "cancer-fatty-uptake": ["cancer/cancer-lipid-assembly", "取り込んだ脂肪酸を利用する経路"],
  "cancer-fasn": ["fa", "脂肪酸鎖を伸ばす縮合・還元・脱水・還元"],
  "cancer-magl": ["endocannabinoid/magl", "2-AGが加水分解される経路"],
  "cancer-pge2-route": ["mediator", "アラキドン酸からプロスタグランジンが生じる段階"],
  "cancer-lpa-pool": ["lysophosphatidic-acid", "リゾホスファチジン酸の産生経路"],
  "cancer-lipid-assembly": ["membrane", "中性脂肪と膜リン脂質の合成"],
  "cancer-phd-context": ["hif-oxygen-sensing/hif-phd", "HIF-1αのプロリンが水酸化される機構"],
  "R01528-4": ["ferroptosis/ferro-gsr", "NADPHを使って酸化型グルタチオンを還元する反応"],
  "R01056-5": ["purine/R01049-1", "リボース5-リン酸を核酸合成に使う反応"],
  "R00959-1": ["galactose/galactose-pgm", "ガラクトース代謝でグルコース6-リン酸を作る向き"],
  "R06051-3": ["receptor-second-messengers/receptor-pka-glycogen", "PKAによるグリコーゲン合成と分解の調節を見る"],
  "R06050-4": ["galactose/galactose-pgm", "ホスホグルコムターゼでグルコース1-リン酸を6-リン酸に変える機構"],
  "galactose-pgm": ["glycogen/R00959-1", "グリコーゲン合成でグルコース1-リン酸を作る向き"],
  "R01132-1": ["nuc/R01229-2", "同じHGPRTでグアニンからGMPを作る反応"],
  "R01229-2": ["nuc/R01132-1", "同じHGPRTでヒポキサンチンからIMPを作る反応"],
  "R01067-9": ["gly", "フルクトース6-リン酸とGAPが戻る解糖系"],
  "R01590-2": ["mediator/R00073-3", "PGG₂をPGH₂へ還元する反応"],
  "R00073-3": ["prostanoids", "PGH₂から分岐するプロスタノイドの構造"],
  "pge-synthase": ["prostanoid-inactivation/pge2-pgdh", "PGE₂を15-ケトPGE₂へ変える反応"],
  "pge2-pgdh": ["prostanoid-inactivation/pge2-ptgr1", "次の反応：PTGR1による還元"],
  "pge2-ptgr1": ["prostanoid-inactivation/pge2-urinary-pgem", "尿中代謝物までの経路"],
  "pgi-synthase": ["prostanoid-inactivation/pgi2-spontaneous-hydrolysis", "PGI₂の加水分解"],
  "txa-synthase": ["prostanoid-receptors/pg-receptor-t", "TXA₂の受容体と標的細胞での作用"],
  "txa2-short-lifetime": ["prostanoids/txb2-hydrolysis", "TXA₂からTXB₂への加水分解"],
  "pg-receptor-e": ["prostanoid-inactivation/pge2-pgdh", "PGE₂の作用を終わらせる代謝"],
  "pg-receptor-i": ["prostanoid-receptors/pg-receptor-t", "血小板に対するTXA₂の作用を比較"],
  "pg-receptor-t": ["prostanoid-receptors/pg-receptor-i", "血小板に対するPGI₂の作用を比較"],
  "leu-bckdh": ["leucine-degradation/leu-msud", "メープルシロップ尿症で蓄積する分枝鎖アミノ酸とα-ケト酸"],
  "ile-bckdh": ["leucine-degradation/leu-msud", "共通のBCKDHとメープルシロップ尿症"],
  "val-bckdh": ["leucine-degradation/leu-msud", "共通のBCKDHとメープルシロップ尿症"],
  "leu-msud": ["isoleucine-valine-degradation", "イソロイシンとバリンの分解でBCKDHが働く位置"],
  "leu-ivd": ["leucine-degradation/leu-iva", "イソ吉草酸血症の所見"],
  "leu-iva": ["leucine-degradation/leu-ivd", "イソバレリルCoAの脱水素反応"],
  "leu-mcc": ["leucine-degradation/leu-mcg", "3-メチルクロトニルグリシン尿症の所見"],
  "leu-mcg": ["leucine-degradation/leu-mcc", "3-メチルクロトニルCoAのカルボキシ化反応"],
  "lys-lkr": ["lysine-degradation/lys-sdh", "AASSのもう一つの活性とサッカロピン蓄積"],
  "lys-sdh": ["lysine-degradation/lys-lkr", "AASSのリシン–2-オキソグルタル酸還元酵素活性"],
  "small-aa-gcs": ["pyruvate-amino-acids/small-aa-nkh", "非ケトーシス型高グリシン血症の所見"],
  "folate-glycine-cleavage": ["pyruvate-amino-acids/small-aa-nkh", "非ケトーシス型高グリシン血症の所見"],
  "small-aa-nkh": ["pyruvate-amino-acids/small-aa-gcs", "グリシン開裂系の反応と発展機構図"],
  "glu-aa-hal": ["glutamate-amino-acids/glu-aa-histidinemia", "ヒスチジン血症の所見"],
  "histidine-hal": ["glutamate-amino-acids/glu-aa-histidinemia", "ヒスチジン血症の所見"],
  "glu-aa-histidinemia": ["glutamate-amino-acids/glu-aa-hal", "ヒスチジンからウロカニン酸を作る反応"],
  "asn-asparaginase": ["asparagine-metabolism/asn-all", "白血病細胞が細胞外アスパラギンに依存する理由"],
  "asn-all": ["asparagine-metabolism/asn-asparaginase", "アスパラギナーゼの加水分解反応と発展機構図"],
  "pah": ["phenylalanine-tyrosine/hgd-fah-disorders", "PAH欠損とビオプテリン異常症の所見を比較"],
  "pku": ["phenylalanine-tyrosine/pku-phenylpyruvate", "尿中フェニルピルビン酸が生じる反応"],
  "pku-phenylpyruvate": ["phenylalanine-tyrosine/pku", "フェニルケトン尿症でみられる所見"],
  "aromatic-bh4": ["biogenic-amines", "同じBH₄を使うモノアミン合成経路"],
  "hgd": ["phenylalanine-tyrosine/aromatic-alkaptonuria", "アルカプトン尿症でみられる所見"],
  "aromatic-alkaptonuria": ["phenylalanine-tyrosine/hgd", "ホモゲンチジン酸が開環する反応"],
  "fah": ["phenylalanine-tyrosine/aromatic-tyrosinemia-i", "遺伝性高チロシン血症I型でみられる所見"],
  "aromatic-tyrosinemia-i": ["phenylalanine-tyrosine/fah", "フマリルアセト酢酸を分解する反応"],
  "R01398-2": ["urea/urea-otc-orotate", "OTC欠損で尿中オロト酸が増える分岐"],
  "urea-otc-orotate": ["pyr/R01868-4", "ピリミジン合成でオロト酸ができる反応"],
  "urea-carglumic": ["urea/R00149-1", "N-アセチルグルタミン酸で活性化するCPS I"],
  "urea-phenylbutyrate": ["urea/urea-phenylacetylglutamine", "L-グルタミンの抱合反応と機構図"],
  "glucokinase-sensing": ["gly/R01786-1", "グルコースのリン酸化とヘキソキナーゼの機構図"],
  "blt-drug-research-directions": ["gpr30-bicarbonate-signaling/gpr30-reperfusion", "GPR30拮抗薬が提案された虚血再灌流研究"],
  "gpr30-gq-response": ["receptor-second-messengers/receptor-gq-plc", "GqからIP₃・DAGとCa²⁺に分かれる経路"],
  "receptor-rtk-tyrosine": ["receptor-second-messengers/receptor-insulin-irs", "インスリン受容体のTyrリン酸化とIRS-1への伝達"],
  "receptor-insulin-irs": ["control", "インスリンと糖代謝の調節"],
  "receptor-camp": ["receptor-second-messengers/receptor-pka-glycogen", "cAMPがグリコーゲンの合成と分解を調節する流れ"],
  "receptor-gq-plc": ["endocannabinoid/plc-beta", "PLCβでPIP₂がDAGとIP₃になる反応式と機構図"],
  "plc-beta": ["receptor-second-messengers/receptor-gq-plc", "Gqの下流でDAGとIP₃が働く場所を見る"],
  "ptm-hydroxylation": ["collagen-maturation/coll-proline-4oh", "コラーゲンのプロリン水酸化の反応式と機構図"],
  "ptm-n-glycosylation": ["n-linked-glycosylation/ngly-ost", "Asnへの糖鎖転移の反応式と機構図"],
  "ptm-farnesylation": ["chol/prenyl-transfer-farnesyl", "Cysへのファルネシル基転移の反応式と機構図"],
  "ptm-ubiquitination": ["ubiquitin-proteasome/ub-lys", "Lysへのユビキチン転移の反応式と機構図"],
  "ptm-cleavage": ["insulin-processing/insulin-cut-bc", "プロインスリンの切断の反応式と機構図"],
  "ptm-disulfide": ["insulin-processing/insulin-native-disulfides", "インスリンの3本のジスルフィド結合の図"],
};

const reactionLabLinks = {
  "folate-sulfanilamide-competition": [["sulfonamide-carbonic-anhydrase-pdb", "PDBでスルホンアミドと亜鉛の結合を確かめる"]],
  "nuc-camp-pde": [["pde-pdb-camp-linkages", "PDBで環状AMPの結合位置を比べる"]],
  "purine-glutamine-antagonists": [["nucleotides-pdb-ligand-and-redox", "PDBでDON由来の部分の位置を確かめる"]],
  "nuc-thioredoxin-rnr": [["nucleotides-pdb-ligand-and-redox", "PDBで還元型と酸化型のシステインを比べる"]],
  "pyr-orotate-growth-rescue": [["neurospora-orotate-growth-rescue", "オロト酸による生育回復を培地ごとに比較する"]],
  "nuc-autophagic-rna": [
    ["yeast-rna-autophagy-tem", "液胞内の小胞を透過型電子顕微鏡で比較する"],
    ["autophagy-rna-metabolomics", "細胞内ヌクレオシドの経時変化をLC–MSで測定する"],
  ],
  "enzyme-ribozyme-examples": [["rnase-p-component-assay", "RNase PのRNA成分とタンパク質成分を比べる実験を見る"]],
  "mast-fceri-lat": [["mast-cell-lat-ip", "LAT欠損で低下する段階を測る"]],
  "pnpla6-retinal-evidence": [
    ["pnpla6-retinal-localization-and-sws", "変異の位置と視細胞の局在・形態を比較する"],
    ["pnpla6-retina-choline-rescue", "網膜の機能とコリン補給を調べた別の研究を見る"],
  ],
  "lipid-epa-aa-populations": [
    ["serum-fatty-acid-kumihama-gc", "久美浜調査の血清脂肪酸測定を見る"],
    ["platelet-fatty-acid-haemostasis", "血小板脂肪酸と止血の比較を見る"],
  ],
  "protein-structure-measurements": [["structural-method-selection", "3手法の試料と測定信号を比較する"]],
  "protein-structure-records": [["structure-prediction", "同じタンパク質の予測と実験構造を照合する"]],
  "protein-cryo-refinement-computation": [["cryo-em-initial-model-refinement", "投影像の比較と密度の反復精密化を見る"]],
  "splicing-mature-rna-to-cdna": [["reverse-transcription-pcr", "逆転写とPCRを区別して手順を見る"]],
  "chromatin-fantom-tissue-promoters": [["transcription-start-cage", "CAGEで試料間の転写開始点を比べる"]],
  "er-tubule-network-dynamics": [["er-network-live-timelapse", "蛍光の連続撮影で小胞体の管を追う"]],
  "proteolysis-turnover-measurements": [["parallel-rna-protein-turnover", "パルス標識でmRNAとタンパク質の入れ替わりを測る"], ["liver-slice-protein-turnover", "標識アミノ酸を追って組織の分解を測る"]],
  "proteolysis-discovery": [["reticulocyte-atp-proteolysis", "抽出液でATP依存性を調べる"], ["apf1-fraction-reconstitution", "分画と再構成でAPF-1を見つける"], ["proteolysis-atp-two-roles", "付加と分解でATPが必要な段階を切り分ける"]],
  "proteolysis-chaperone-triage": [["chip-chaperone-ubiquitination", "基質の変性とシャペロン依存性を調べる"]],
  "proteolysis-er-associated-degradation": [["erad-cftr-proteasome-comparison", "小胞体の基質CFTRの分解を追う"], ["atz-family-pulse-chase", "変異α₁-アンチトリプシンの分解を同胞で比べる"]],
  "autophagy-study-models": [["yeast-vacuole-autophagic-body-observation", "酵母の液胞で小胞を観察する"], ["yeast-autophagy-mutant-screen", "オートファジーを欠く変異株を探す"], ["gfp-lc3-fasting-mouse-tissues", "マウスの組織で点状のLC3を観察する"]],
  "autophagy-lc3-lipidation": [["autophagy-flux", "LC3の形成と分解を比較する"]],
  "autophagy-inherited-disorders": [["atg5-variant-functional-comparison", "ATG5の変異とタンパク質機能を比較する"]],
  "autophagy-therapeutic-hypotheses": [["autophagy-inhibitor-trial-outcomes", "腫瘍応答と全生存の評価を比較する"]],
  "autophagy-restored-neural-function": [["autophagy-rescue-motor", "歩行とバランスを測る"], ["autophagy-rescue-passive-avoidance", "受動回避課題で記憶を測る"], ["autophagy-rescue-axon-tem", "電子顕微鏡で軸索を観察する"]],
  "proteasome-bortezomib": [["bortezomib-response-readouts", "講義の多発性骨髄腫の評価項目を読む"]],
  "targeted-degradation-e3": [["lenalidomide-ikzf-degradation", "分子糊によるIKZF1・IKZF3の減少を測る"], ["dbet1-brd4-degradation", "dBET1によるBRD4の減少を測る"]],
  "gpcr-structure-history": [["calcitonin-receptor-phase-plate", "位相板で得た受容体のマップを読む"], ["beta2-gs-crystal-structure", "β₂受容体–GsのX線構造を読む"]],
  "gpcr-nucleotide-cycle": [["gpcr-functional-assays", "Gsの変化とcAMPを異なる測定で比べる"]],
  "gpcr-desensitization": [["gpcr-surface-and-endosomal-signaling", "受容体の移動と場所ごとの応答を追う"]],
  "gpcr-ligand-pharmacology": [["gpcr-ligand-baseline-dose-response", "基礎活性と濃度応答を比べる"]],
  "gpcr-structure-guided-discovery": [["gpcr-structural-candidate-evidence", "構造・結合・機能を比較する"]],
  "gpcr-map-model-views": [["gpcr-map-atomic-model-display", "実験マップと原子モデルを切り替えて読む"], ["cryo-em-single-particle", "粒子像からマップを再構成する"], ["glp1r-pdb-6x18", "PDBの実際の複合体を見る"]],
  "gpcr-tt-oad2": [["glp1r-tt-oad2-binding-structure", "PDBの6ORVと5VAIを比較する"], ["gpcr-functional-assays", "TT-OAD2を使った測定結果を読む"]],
  "cellomics-qtl": [["bulk-rna-seq", "バルク試料の発現量を読む"], ["qtl-analysis", "分子量と遺伝子型の関連を調べる"], ["gtex-tissue-interaction-eqtl", "組織や細胞の状態で効果が変わる例を読む"]],
  "cellomics-splicing-twas": [["transcript-usage-genotype-comparison", "転写産物の使用割合を比較する"], ["trans-phar-twas-compound-profiles", "TWASで予測した発現を比較する"]],
  "cellomics-protein-qtl": [["rna-protein-qtl-and-reporter-evidence-review", "ヒトの分子量の関連とレポーターの結果を比べる"], ["plasma-proximity-extension-assay", "血漿タンパク質の測定手順を見る"]],
  "cellomics-resolution": [["bulk-single-cell-expression-comparison", "バルクの量と細胞別の内訳を比べる"], ["single-cell-rna-seq", "細胞別の発現の測定手順を見る"]],
  "cellomics-multimodal": [["single-cell-multiomics", "複数の測定を一細胞で対応づける"], ["single-cell-vdj-repertoire", "細胞ごとの受容体の違いを読む"], ["single-cell-ligand-receptor", "発現から細胞間相互作用の候補を読む"], ["human-single-cell-expression-rank-tokens", "遺伝子名を一細胞ごとに並べる"]],
  "cellomics-dynamics": [["dynamic-eqtl-by-cell-state", "状態ごとの発現の関連を比べる"], ["single-cell-pseudotime", "細胞状態の順序を推定する"], ["single-cell-rna-velocity", "RNA量から変化の向きを推定する"], ["single-cell-eqtl", "細胞型別にeQTLを比べる"]],
  "cellomics-projection": [["disease-gwas-single-cell-projection-directions", "二つの向きの解析を見比べる"]],
  "cellomics-x-escape": [["single-cell-x-inactivation-escape", "不活性側の発現を細胞別に集計する"]],
  "cellomics-mosaic-blood": [["blood-mosaic-copy-number-and-loh", "欠失・増加・コピー数中立LOHを比べる"]],
  "cellomics-immune-outcomes": [["blood-mosaic-copy-number-and-loh", "血液に見つかる染色体変化の型を読む"]],
  "cellomics-clonal-projection": [["blood-clone-single-cell-projection", "血液全体と細胞型別の情報を対応づける"], ["y-chromosome-haplogroups-and-loy", "受け継いだYの型と後天的な欠失を比べる"]],
  "cellomics-spatial": [["spatial-transcriptome-sequencing", "位置を保ってRNAを測る"], ["spatial-gwas-enrichment", "病変の位置にGWASを重ねる"]],
  "omics-study-scale": [["omics-measurement-comparison", "DNA・RNA・タンパク質・代謝物で測るものを比べる"], ["snp-genotyping-array", "SNPアレイによる遺伝子型測定"], ["rt-qpcr", "RNA発現の定量を読む"], ["bulk-rna-seq", "組織全体の発現測定を読む"]],
  "omics-layers": [["qtl-analysis", "分子の量と遺伝子型を対応づける"]],
  "omics-enrichment": [["gwas-tissue-annotation-enrichment", "組織の注釈をGWASの結果と照合する"]],
  "omics-immunophenotype": [["autoimmune-immune-cell-phenotyping", "免疫細胞の分画と疾患群の比較を読む"], ["flow-cytometry", "細胞の表面標識を測る"]],
  "omics-genetic-models": [["genotype-additivity-dominance-comparison", "0・1・2コピーの平均値を比較する"], ["gwas-environment-interaction", "ALDH2と飲酒などの環境条件を比べる"]],
  "R04325-4": [["purine-isotope-tracing", "8位に入る炭素の標識実験を見る"]],
  "R04560-10": [["purine-isotope-tracing", "2位に入る炭素の標識実験を見る"]],
  "R02107-xor2": [["purine-isotope-tracing", "尿酸を使って炭素の由来を追う実験を見る"]],
  "omics-gut-observation": [["shotgun-metagenomics", "腸内細菌叢の構成を調べる"], ["metabolomics", "血漿などに含まれる代謝物を調べる"]],
  "omics-reference-catalogue": [["microbiome-host-metabolome-association", "細菌叢・宿主ゲノム・血漿代謝物を対応づける"]],
  "omics-proteoforms": [["proteomics", "質量分析によるタンパク質の測定を読む"]],
  "omics-proximity-assay": [["plasma-proximity-extension-assay", "抗体の結合から測定信号までをたどる"], ["qtl-analysis", "タンパク質量と遺伝子型の関連を調べる"]],
  "riskgen-score": [["prs-genotype-weighted-score", "効果アレル数を使ってスコアを計算する"]],
  "riskgen-stratification": [["prs-omics-stratification-review", "複数の測定値を合わせた層別化を読む"], ["atopic-dermatitis-cross-tissue-transcriptomics", "皮膚と血液で測定した発現を比べる"], ["atopic-dermatitis-longitudinal-transcriptomics", "治療中の発現を時点ごとに比べる"]],
  "riskgen-transfer": [["prs-cross-population-validation", "別の集団にスコアを当てはめて評価する"], ["prs-bmi-stratified-validation", "体格で層別した予測を比較する"], ["prs-cross-trait-respiratory-metabolic", "呼吸器疾患と代謝疾患の関連を比べる"], ["scrna-gwas-disease-cell-enrichment", "肺の一細胞情報から細胞型を比較する"]],
  "riskgen-return": [["prs-clinical-report-review", "スコアの算出・検証・報告をたどる"]],
  "riskgen-longitudinal": [["time-updated-prediction-validation", "予測に使う情報の時点を確かめる"], ["prs-simulation-ranking-agreement", "模擬例の順位の一致率を読む"], ["pgs-assortative-mating", "奇数・偶数染色体のスコアを比べる"]],
  "riskgen-ml-input": [["genotype-population-pca-umap", "PCAとUMAPで集団構造を比較する"], ["prs-observed-bmi", "スコアと実測BMIの群間差を比べる"]],
  "riskgen-regulatory": [["human-promoter-prediction-result-reading", "モデルの予測と観察値を照合する"]],
  "riskgen-hla": [["hla-imputation", "周辺SNPからHLA型を推定する"], ["genotype-imputation-cnn-rnn", "CNNとRNNの推定結果を比べる"]],
  "riskgen-repertoire": [["hla-tcr-repertoire-association", "T細胞型ごとにHLAとの関連を読む"]],
  "riskgen-cell-tokens": [["human-single-cell-expression-rank-tokens", "遺伝子名を発現量の順に並べる"]],
  "druggen-pcsk9": [["pcsk9-carrier-outcome-comparison", "変異の保有群と非保有群を比較する"]],
  "druggen-genetic-evidence": [["drug-approval-genetic-evidence-classification", "承認された50薬の内訳を読む"]],
  "druggen-prioritization": [["ra-gwas-protein-interaction-targets", "関節リウマチの感受性遺伝子から標的へたどる"], ["grep-atc-drug-repositioning", "既存薬の標的と疾患遺伝子の重なりを調べる"], ["stroke-pqtl-mendelian-randomization", "タンパク質量と脳卒中の関連を調べる"], ["trans-phar-twas-compound-profiles", "推定発現と化合物応答を比較する"]],
  "druggen-validation": [["patient-ipsc-compound-phenotype-comparison", "患者由来iPS細胞で対照と処理群を比較する"]],
  "druggen-biobanks": [["psoriasis-wgs-rare-gene-association", "乾癬の希少変異を遺伝子ごとに調べる"], ["psoriasis-ifnlr1-long-read-deletion", "長い読み取りで欠失を確認する"], ["psoriasis-cercam-model-comparison", "候補遺伝子と疾患モデルを比較する"]],
  "druggen-precision": [["tumor-sequencing-panel", "腫瘍の遺伝子パネル検査を読む"], ["prs-genotype-weighted-score", "効果アレル数からPRSを計算する"]],
  "popgen-wgs": [["short-read-wgs", "FASTQ・BAM・VCFの順に読む"]],
  "popgen-variants-hapmap": [["popgen-hapmap-phase-comparison", "HapMapの標本と座位数を比べる"]],
  "popgen-long-reads": [["long-read-sequencing", "反復をまたぐ読み取りを確認する"]],
  "popgen-genotype-counts": [["popgen-genotype-dosage-table", "遺伝子型の0・1・2を表で読む"]],
  "popgen-hardy-weinberg": [["hardy-weinberg-genotype-qc", "観測数と平衡時の期待数を比較する"]],
  "popgen-frequency-spectrum": [["popgen-allele-frequency-spectrum", "座位ごとに頻度を集計する"]],
  "popgen-drift-selection": [["popgen-neutral-resampling", "同じ頻度からの固定と消失を比較する"]],
  "popgen-ancestry-history": [["ancient-genome-ancestry-comparison", "古代ゲノムとの比較を読む"]],
  "popgen-genomic-signals": [["recent-selection-ancestry-sds", "単一出現変異で選択の痕跡を探す"], ["alcohol-variants-survival", "ADH1BとALDH2による生存追跡を読む"], ["ancient-genome-ancestry-comparison", "古代ゲノムで祖先成分を比べる"], ["y-chromosome-haplogroups-and-loy", "Y染色体の型と後天的な喪失を区別する"]],
  "popgen-risk-association": [["allele-frequency-case-control", "症例と対照の頻度を比較する"], ["genotype-trend-test", "遺伝子型の順序を使って検定する"], ["genotype-logistic-regression", "発症の有無を解析する"], ["genotype-linear-regression", "身長などの量的形質を解析する"], ["cohort-versus-case-control", "コホートと症例対照の設計を比べる"]],
  "popgen-gwas-scale": [["gwas-human-trait-scan", "全ゲノムで関連のある位置を探す"], ["gwas-biobank-meta-analysis", "複数バイオバンクの結果を統合する"], ["pheweb-gwas-result-lookup", "PheWebで集計結果を探す"], ["gwas-environment-interaction", "環境による関連の違いを調べる"]],
  "genome-packaging": [["genome-karyotype-band-review", "分裂期の染色体を核型に並べる"]],
  "genome-b-dna": [["genome-bdna-coordinate-reading", "結晶構造と溶液中の周期を照合する"]],
  "genome-doubling": [["genome-whole-duplication-synteny", "遺伝子の並びを種間で比較する"]],
  "genome-chromosome-landmarks": [["genome-karyotype-band-review", "核型の腕とバンドを読む"], ["long-read-sequencing", "反復配列をまたぐリードを確認する"]],
  "genome-copy-count": [["genome-karyotype-band-review", "核型で染色体の本数を確かめる"]],
  "genome-translocations": [["genome-karyotype-band-review", "染色体の数と構造を区別する"]],
  "genome-family-linkage": [["genome-ra-family-linkage", "表現型とマーカーから共有領域を探す"]],
  "genome-inheritance-patterns": [["genome-inheritance-pedigree-reading", "家系図から伝達を追う"]],
  "genome-mtdna-population": [["genome-mtdna-haplogroup-and-ld", "変異の分類とLDの比較を読む"]],
  "cgw-profiling": [["tumor-sequencing-panel", "DNAとRNAの検査を比較する"]],
  "cgw-todai-panel": [["tumor-sequencing-panel", "DNA・RNAパネルの操作を確認する"], ["top-fusion-enrichment-comparison", "融合を検出する方法を比較する"], ["top-rna-expression-profile", "RNAから発現を比較する"], ["top-dna-copy-number-tmb", "DNAからコピー数と変異量を測る"]],
  "cgw-top-reclassification": [["top-fusion-pathology-review", "組織像とパネル報告を見比べる"]],
  "cgw-discordant-results": [["top-ros1-assay-discordance", "DNAとRNAの所見の差を検討する"]],
  "cgw-ccat-information": [["ccat-register-clinical-information", "検査データと診療情報を対応づける"]],
  "cgw-review-report": [["ccat-evidence-and-trial-matching", "調査結果と試験候補を読む"]],
  "cgw-data-reuse": [["ccat-portal-cohort-and-calico", "検索例と研究でのデータ利用を比較する"], ["cancer-cohort-variant-comparison", "C-CATとGENIEの変異分布を比較する"]],
  "cgw-clinical-outcomes": [["ccat-cgp-clinical-readouts", "治療到達と分子指標別の追跡を読む"]],
  "cgw-ntrk-response": [["ntrk-case-response-table", "NTRKの所見と評価欄を照合する"]],
  "cgw-believe-basket": [["believe-platform-trial-design", "薬剤ごとの研究群と評価方法を見る"]],
  "cgw-allbreak-basket": [["allbreak-decentralized-basket-trial", "分子所見による登録と遠隔参加を見る"]],
  "ackd-dialysis-context": [["hemodialysis-solute-and-fluid", "透析膜を挟んだ移動を図で見る"]],
  "ackd-proximal-origin": [["ackd-single-cell-trajectories", "単一細胞の発現から状態を並べる"], ["ackd-spatial-rna-met", "発現の場所を組織像と照合する"]],
  "ackd-met-signaling": [["ackd-spatial-rna-met", "リン酸化METを染色で確認する"]],
  "ackd-somatic-clones": [["ackd-cyst-exome", "嚢胞ごとに細胞を採取してDNAを比較する"]],
  "ackd-branching-model": [["ackd-single-cell-trajectories", "細胞状態を比べた実験を読む"], ["ackd-spatial-rna-met", "METの活性化を調べた実験を読む"], ["ackd-cyst-exome", "領域別の変異を調べた実験を読む"]],
  "driver-erbb2-amplification": [["top-dna-copy-number-tmb", "DNAコピー数の測定を見る"]],
  "driver-eml4-alk": [["eml4-alk-fusion-discovery", "融合の接合点を同定する"], ["eml4-alk-mouse-histology", "マウス肺の結節を組織像で確認する"], ["eml4-alk-mouse-serial-ct", "マウス肺の結節をCTで追う"], ["eml4-alk-prospective-pcr", "多重RT-PCRで融合転写産物を調べる"]],
  "driver-alk-inhibitors": [["crizotinib-response-waterfall", "初期のクリゾチニブ試験を読む"], ["af001jp-alectinib-response", "アレクチニブの単群試験を読む"], ["crown-alk-progression-free-survival", "ロルラチニブの比較試験を読む"]],
  "driver-alk-resistance": [["alk-acquired-resistance-testing", "再増悪時の変異を細胞で検証する"]],
  "driver-fusion-across-tumors": [["ros1-crizotinib-response", "ROS1を対象とした試験を読む"], ["ret-luret-fusion-waterfall", "RETを対象とした試験を読む"]],
  "control/concept-4": [["glycemic-index-test", "基準食品と試験食品の血糖曲線を比較する"]],
  "nutrition-food-to-metabolism": [["weighed-food-record", "食品の重量を栄養素の量に換算する"]],
  "nutrition-chocolate-designs": [["nutrition-chocolate-study-design", "横断・コホート・介入研究を比べる"]],
  "nutrition-diet-health": [["nutrition-population-dietary-burden", "集団の疾病負担の推定を読む"], ["nutrition-food-group-meta-analysis", "食品群と総死亡の研究を統合して読む"]],
  "nutrition-japan-diet": [["nutrition-hei-japan-us", "食事の質の得点を算出して比較する"], ["food-record-meal-timing", "食事をとった時刻の分布を集計する"], ["food-record-dish-clusters", "料理から食事パターンを求める"]],
  "nutrition-usual-intake": [["nutrition-usual-intake-distribution", "秤量記録と食事摂取基準から集団の分布を読む"]],
  "nutrition-intake-error": [
    ["dietary-recall", "24時間の食事を振り返る"],
    ["diet-observation-and-reporting-effects", "秤量と自己申告から観察効果・申告効果を区別する"],
    ["diet-energy-underreporting", "エネルギー過小申告を分類する"],
    ["diet-app-validation", "食事記録アプリの推定値を評価する"],
    ["duplicate-diet", "陰膳法で食品を分析する"],
    ["doubly-labeled-water", "二重標識水法で消費エネルギーを推定する"],
    ["urinary-recovery-biomarkers", "24時間蓄尿で摂取の指標を測る"],
  ],
  "nutrition-mdhq-summary": [["diet-history-questionnaire", "MDHQで何を尋ね、結果をどう評価するかを見る"]],
  "nutrition-dietary-gi": [["dietary-gi-weighted-average", "食事記録から食事全体のGIを計算する"]],
  "nutrition-gi-prospective": [["dietary-gi-prospective-cohort", "食事GIの五分位と発症を比較する"], ["dietary-gi-meta-analysis-validity", "複数のコホートの統合結果と妥当性を確認する"]],
  "nutrition-gi-validity": [["dietary-gi-meta-analysis-validity", "測定の妥当性で層別した結果を読む"]],
  "lipid-dha-forms": [["lplat3-maternal-fetal-dha", "母体と仔を分けてDHA含有脂質を測る"]],
  "lplat-tissue-phenotypes": [["lpcat3-intestinal-oil-red-o", "小腸にたまる中性脂質を観察する"], ["lplat3-photoreceptor-disc-tem", "視細胞外節の円板膜を比較する"], ["lplat3-sperm-morphology", "精子頭部の形態を比較する"], ["lplat3-offspring-behavior", "母と仔の遺伝子型を分けて行動を比較する"], ["lpcat1-pulmonary-ventilation", "換気時の肺機能を比較する"]],
  "lplat-other-knockouts": [["agpat4-water-maze", "AGPAT4欠損で空間学習と記憶を比べる"]],
  "tgfb-smad-outputs": [["ecm-tgfb-isoform-reporter", "転写レポーターでTGF-βの応答を測る"]],
  "tgfb-epithelial-transition": [["ecm-emt-actin-marker-staining", "上皮・間葉の指標を画像で比べる"], ["ecm-emt-tumor-readouts", "原発巣と転移をそれぞれ調べる"]],
  "tgfb-partial-endomt": [["ecm-endomt-reporter", "二色で内皮と間葉の指標を追う"], ["ecm-microvessel-dextran-permeability", "微小血管の透過性を測る"], ["ecm-partial-endomt-cd40", "内皮細胞の状態別にCD40を測る"]],
  "tgfb-regulatory-t-cells": [["treg-foxp3-and-suppression", "制御性T細胞の指標と抑制機能を比べる"]],
  "tgfb-t-cell-fates": [["treg-foxp3-and-suppression", "Foxp3の発現と応答T細胞の増殖を比較する"]],
  "tgfb-tumor-environment": [["ecm-tumor-vessels-immunostaining", "腫瘍切片で血管の指標を調べる"], ["emt6-combination-growth", "4群で腫瘍体積を比較する"], ["emt6-t-cell-localization", "腫瘍内でT細胞の分布を調べる"]],
  "ecm-basement-membrane": [["corneal-basal-lamina-sem-reading", "角膜の走査電子顕微鏡で基底膜を見る"], ["laminin-cross-electron-microscopy", "ラミニンの全体像と鎖構成を対応づける"]],
  "ecm-integrin-signaling": [["fibronectin-rgds-attachment-test", "RGDS配列の効果を接着試験で比べる"], ["fibronectin-dimer-rgd-structure", "フィブロネクチンのRGDループを見る"]],
  "ecm-junction-types": [["ecm-freeze-fracture-junction", "凍結割断像で密着結合を調べる"]],
  "ecm-selectin-rolling": [["leukocyte-selectin-flow-assay", "ローリングと強い接着を流路で観察する"]],
  "nutrient-metabolome": [["metabolomics", "低分子代謝物をまとめて測る方法"]],
  "nutrient-protein-turnover": [["whole-body-protein-nitrogen-tracing", "窒素の標識から全身の合成・分解を推定する"]],
  "proteolysis-apc-mitosis": [["cyclin-a-b-live-degradation", "蛍光でサイクリンが減り始める時期を比較する"]],
  "proteolysis-mhc-i": [["mhc-i-peptide-processing-assay", "ペプチド産生とTAP輸送を検証した実験を読む"]],
  "membrane-phospholipid-leaflets": [
    ["erythrocyte-leaflet-classic-assay", "赤血球膜の内外分布を酵素処理と割断像で調べる"],
    ["erythrocyte-leaflet-lipidomics", "質量分析で両葉の脂質量を比べる"],
  ],
  "bilayer-organization": [["lipid-carrier-cryo-tem-reading", "リポソームと脂質粒子の断面・低温電顕像を比べる"]],
  "lipid-mediator-concentration": [
    ["lipid-elisa-lcms-comparison", "ELISAとLC-MS/MSでの読み取りを比べる"],
    ["lipid-eae-targeted-lcms", "病期ごとに脊髄のエイコサノイドを測る"],
    ["lipid-balf-eicosanoid-lcms", "肺胞洗浄液のアラキドン酸代謝物を測る"],
    ["lipid-nephropathy-urine-profile", "尿の脂質プロファイルを病期で比べる"],
    ["lipid-plasma-ion-mobility", "血漿LC-MSのピークとイオンモビリティを読む"],
  ],
  "membrane-lateral-diffusion": [
    ["membrane-protein-frap", "FRAPで退色領域の蛍光回復を測る"],
    ["membrane-protein-flip", "FLIPで離れた領域の蛍光低下を測る"],
  ],
  "leptin-appetite": [["paired-circulation-leptin", "血液循環の共有でレプチンの供給と応答を比べる"]],
  "diabetes-type-1-and-2": [["c-peptide-immunoassay", "内因性インスリンの分泌をCペプチドで調べる"]],
  "diabetes-beta-compensation": [["hepatic-erk-beta-cell-comparison", "肝のERKと膵β細胞の増殖を調べる"]],
  "interorgan-beta-erk": [["hepatic-erk-beta-cell-comparison", "肝ERKと神経入力が膵β細胞量に及ぼす影響を調べる"]],
  "interorgan-leptin-sensitivity": [["visceral-fat-leptin-feeding", "内臓脂肪とレプチンへの摂食応答を比較"]],
  "interorgan-resting-oxygen": [["hepatic-pparg-resting-oxygen", "安静時酸素消費を測る"]],
  "interorgan-bat-thermogenesis": [["hepatic-gck-bat-thermogenesis", "肝グルコキナーゼと褐色脂肪の熱産生を比較"]],
  "interorgan-lpl-triglycerides": [["hepatic-mtor-adipose-lpl", "脂肪組織のLPLと血中の中性脂肪を測る"]],
  "interorgan-fasting-slepr": [["hepatic-soluble-lepr-food-restriction", "食餌制限時の可溶性受容体とエネルギー消費を測る"]],
  "beta-pyruvate-paradox": [["islet-pyruvate-paradox", "ラット膵島のピルビン酸への応答を測る"]],
  "beta-gck-threshold": [["gck-graded-glucose-insulin-response", "GCK変異群でグルコース負荷への分泌応答を比べる"]],
  "dna-base-pairing": [["dna-fiber-diffraction", "DNA繊維回折かららせんの周期を調べる"]],
  "dna-semi-conservative": [["meselson-stahl-density", "DNAの密度から半保存的複製を確かめる"]],
  "dna-normal-tissue-mutations": [["dna-sbs-mutational-signatures", "一塩基置換の変異パターンを読む"]],
  "trna-recognition": [["asprs-trna-recognition", "PDB 1ASYでtRNAの末端を確認する"]],
  "ilers-val-edit": [["ilers-editing-assay", "バリンが外れることを測定する"]],
  "rna-cap-recognition": [["transcription-start-cage", "5′キャップを利用して転写開始点を調べる"]],
  "rna-polya-function": [["polya-rna-seq", "ポリA尾部を持つRNAを選んで配列を調べる"]],
  "splicing-alternative": [["ace2-transcript-genome-browser", "ゲノムブラウザで転写産物の構造を比べる"]],
  "translation-codon-degeneracy": [["poly-u-cell-free-translation", "ポリUから指定されるアミノ酸を確かめる"]],
  "translation-ribosome-subunits": [["polysome-profiling-liver", "リボソームとポリソームを分画して比べる"]],
  "translation-nonstop": [["translation-ltn1-nonstop-quality-control", "終止コドンのないRNAからできた新生鎖を調べる"]],
  "condensate-observation-history": [["p-granule-polarity-particle-tracking", "線虫胚の前後でP顆粒の増減を追う"], ["p-granule-fusion", "P顆粒の融合と形の回復を見る"]],
  "condensate-liquid-observation": [["frap", "光退色後の蛍光回復を測る"], ["llps-phase-diagram-reading", "濃度や温度で液滴が現れる条件を読む"]],
  "condensate-protein-regions": [["sh3-prm-droplet-valency", "連結した結合部位の数で液滴形成が変わるか調べる"]],
  "condensate-environment-response": [["hnrnpa1-temperature-reversibility", "冷却・再加温でのhnRNPA1の変化を見る"], ["ddx4-temperature-osmotic-imaging", "DDX4の温度・浸透圧応答を追う"], ["fib1-nucleolar-coarsening", "核体積とFIB-1液滴の時間変化を比較する"]],
  "condensate-membrane-wetting": [["vesicle-droplet-wetting-reconstitution", "人工膜と液滴の接触を蛍光で見分ける"], ["p62-wipi2-droplet-wetting", "p62液滴に隔離膜が沿う様子を追う"], ["optn-mitophagy-wetting-imaging", "ミトコンドリア・OPTN・隔離膜を3色で追う"]],
  "condensate-material-states": [["fus-aging-frap", "FUS集合体の流動性の変化を読む"], ["fus-rna-and-rnase", "RNAによるFUS液滴の変化を比較する"], ["atp-condensate-formation", "ATP条件ごとの液滴形成を比較する"], ["atp-nucleolar-shape-relaxation", "ATP低下後の核小体の形の変化を読む"]],
  "condensate-posttranslational-control": [["fus-phosphorylation-condensation", "FUSへのリン酸付加と模倣変異を比較する"]],
  "condensate-nuclear-locations": [["ddx4-nuclear-body-staining", "核内の蛍光マーカーを比較する"]],
  "autophagy-phagophore-curvature": [["starved-cell-autophagosome-tem", "電顕像からオートファゴソームを見分ける"]],
  "autophagy-cargo-topology": [["lc3-tandem-acidic-compartment", "二色の蛍光から酸性区画への移動を読む"]],
  "transcription-promoter": [["transcription-start-cage", "転写開始点をCAGEで測る"]],
  "transcription-pol2-elongation": [["nucleosome-pol2-coordinate-reading", "伸長複合体の位置を公開構造で調べる"]],
  "chromatin-dnmt": [["bisulfite-dna-methylation", "シトシンのメチル化を調べる"]],
  "lplat-families": [["lplat-family-tree-reading", "LPLATの系統樹でファミリーと従来名を読む"]],
  "sms-knockout-phenotypes": [["sms2-atherosclerosis-lesion", "大動脈弓の写真と基部の切片を比較する"]],
  "hb-heme-coordination": [["hb-heme-xray-comparison", "酸素が結合する前後のX線構造を比較する"]],
  "hb-saturation": [["oxygen-saturation", "酸素分圧に対して飽和度を測る"]],
  "hb-bohr": [["hb-bohr-oxygen-equilibrium", "3つのpHで酸素飽和曲線を測ってP₅₀を読む"]],
  "hb-bpg": [["hb-bpg-oxygen-equilibrium", "2,3-BPG添加前後でHbAとHbFを比較する"]],
  "enzyme-steady-state": [["enzyme-initial-rate", "反応初期の傾きから速度を測る"]],
  "enzyme-rate-curve": [["enzyme-initial-rate", "基質濃度ごとの初速度を測る"]],
  "enzyme-reciprocal-curve": [["enzyme-double-reciprocal", "実験で測った初速度を逆数に変換する"]],
  "enzyme-pfkl-sigmoid": [["pfkl-regulation-assay", "肝型PFK-1の初速度を測る"]],
  "ox-chemiosmosis": [["atp-synthase-proteoliposomes", "人工膜でプロトン駆動力とATP合成を調べる"]],
  "ox-mitosome": [["scanning-electron-microscopy", "講義p.59にある表面像の観察法を見る"]],
  "ox-maternal-mtdna": [
    ["paternal-mito-mouse-tracing", "哺乳類：ユビキチン標識と父性ミトコンドリアの追跡"],
    ["paternal-mito-worm-allophagy", "線虫：オートファゴソームによる捕捉の観察"],
    ["paternal-mtdna-medaka-tweezers", "メダカ：蛍光・光ピンセット・ネステッドPCR"],
    ["paternal-mtdna-fly-individualization", "ショウジョウバエ：核様体の観察と父性mtDNAの定量"],
  ],
  "ox/concept-5": [
    ["bovine-f1-crystallography", "ウシF₁の結晶構造で触媒部位を比較"],
    ["f1-single-molecule-rotation", "単分子でF₁の回転を記録"],
    ["yeast-atp-synthase-nanodisc", "酵母の膜中の複合体をクライオ電顕で比較"],
    ["chloroplast-atp-synthase-cryoem", "葉緑体のATP合成酵素を構造ごとに分類"],
    ["atp-synthase-7jg5-structure-reading", "ATP合成酵素全体の模式図と公開座標を比べる"],
  ],
  "ox-inhibitors": [
    ["yeast-atp-synthase-nanodisc", "オリゴマイシン結合型と阻害剤なしの構造を比較"],
    ["mitochondrial-oxygen-consumption", "酸素の消費から呼吸への影響を読む"],
  ],
  "ox-uncoupling": [["mitochondrial-oxygen-consumption", "脱共役後の酸素消費を読む"]],
  "tca/R00351-1": [["enzyme-ec-pathway-mapping", "EC番号から代謝マップ上の反応を探す"]],
  "pg-receptor-d": [["pgd2-dp1-dp2-dye-extravasation", "DP1・DP2と色素漏出の比較"]],
  "pg-receptor-e": [
    ["ep3-intracerebral-pge2-fever", "EP受容体欠損マウスで測る発熱"],
    ["ep1-trpv1-current-sensitization", "EP1とTRPV1の電流応答を測る"],
    ["ep1-trpv1-heat-withdrawal", "熱刺激から足を引くまでの時間を測る"],
  ],
  "pg-receptor-i": [["ip-receptor-paw-edema-writhing", "IP欠損、よじり応答と足浮腫"]],
  "leu-msud": [["newborn-screening-msms", "ろ紙血で分枝鎖アミノ酸の信号を読む"]],
  "leu-iva": [["newborn-screening-msms", "ろ紙血でC5アシルカルニチンの信号を読む"]],
  "leu-mcg": [["newborn-screening-msms", "ろ紙血でC5-OHアシルカルニチンの信号を読む"]],
  "pku": [["newborn-screening-msms", "乾燥ろ紙血で高フェニルアラニン血症を見つける"]],
  "aromatic-bh4": [["newborn-screening-msms", "フェニルアラニン高値を測定する"]],
  "urea-deficiency-findings": [
    ["urea-cycle-amino-acid-orotic-acid", "血中アミノ酸と尿中オロト酸の測定"],
    ["newborn-screening-msms", "新生児のタンデム質量分析"],
  ],
  "decay-ada-disease": [["newborn-scid-trec-screening", "TRECを用いた新生児スクリーニング"]],
  "control/concept-3": [["glucose-infusion-biphasic-insulin", "グルコース負荷に対するインスリン分泌曲線"]],
  "glucokinase-sensing": [["glucokinase-substrate-response-curve", "グルコース濃度に対する初期速度の比較"]],
  "plant-glucose-ein3": [["plant-ein3-glucose-stability", "糖への感受性とEIN3タンパク質の比較"]],
  "gpr30-estradiol-comparison": [["gpr30-estradiol-response-comparison", "E₂に対するCa²⁺応答とERαの局在を比較する"]],
  "gpr30-discovery": [["gpr30-bicarbonate-calcium-screen", "培地の成分を絞るCa²⁺測定"]],
  "gpr30-gq-response": [["gpr30-inositol-phosphate-response", "イノシトールリン酸の増加を測る"]],
  "gpr30-species": [["gpr30-ortholog-shedding", "受容体の応答をTGFα放出で比較する"]],
  "gpr30-vascular-location": [
    ["gpr30-vascular-reporter", "Gpr30が発現する場所を蛍光で確認する"],
    ["gpr30-mural-cell-calcium", "脳の壁細胞で重炭酸への応答を確認する"],
  ],
  "gpr30-reperfusion": [
    ["gpr30-ischemia-reperfusion", "再灌流後の神経機能と組織障害を比べる"],
    ["gpr30-reperfusion-mra", "MR血管撮影で血流の回復を比べる"],
  ],
  "gpr30-structure-evidence": [["gpr30-cryo-em-bicarbonate", "クライオ電顕の構造と変異体の応答を照合する"]],
  "receptor-gpcr-gdp-exchange": [["beta2-gs-crystal-structure", "β₂アドレナリン受容体–Gsの結晶構造を読む"]],
  "protein-alphafold": [
    ["alphafold-prediction-reading", "AlphaFold DBの予測構造と信頼度を読む"],
    ["structure-prediction", "予測モデルとミオグロビンの結晶構造を照合する"],
  ],
  "protein-contact-covariation": [["protein-contact-map-reading", "残基ペアを接触地図に対応づける"]],
  "translation-peptidyl-transfer": [["ribosome-elongation-termination-coordinates", "公開構造でリボソームのA・P・E部位を探す"]],
  "protein-nfat-visualization": [["nfat-gfp-nuclear-translocation", "同じ生細胞でNFATの核移行を追う"]],
  "atz-lung-loss": [["alpha1-antitrypsin-lung-images", "肺気腫の画像を読む"]],
  "atz-liver-gain": [
    ["alpha1-antitrypsin-pas", "PAS染色で肝細胞の封入体を確認する"],
    ["alpha1-antitrypsin-liver-em", "電子顕微鏡像で拡張した粗面小胞体を読む"],
  ],
  "atz-mouse-study": [["atz-carbamazepine-liver-fibrosis", "薬剤処置後の肝臓でATZの蓄積と線維化を比べる"]],
  "atz-family-study": [["atz-family-pulse-chase", "同胞由来の細胞でATZを追う"]],
  "sorting-golgi": [["liver-organelle-electron-micrographs", "肝細胞の電子顕微鏡像でゴルジ体などを見分ける"]],
  "er-translocon-classes": [
    ["rough-er-electron-micrograph", "膜とリボソームを電子顕微鏡像で見分ける"],
    ["er-translocon-cryo-tomography", "小胞体膜上の複合体をトモグラフィーで分類する"],
  ],
  "vesicle-tether": [["liver-organelle-electron-micrographs", "ゴルジ体周囲の膜を電子顕微鏡像で読む"]],
  "protein-production-and-secretion": [["er-golgi-cargo-fluorescence", "生細胞の蛍光像で小胞輸送を追う"]],
  "vesicle-bud": [["copii-cage-single-particle", "クライオ電子顕微鏡でCOPII外層のかご構造を読む"]],
  "endocytosis-egfr-mvb": [
    ["multivesicular-body-em", "多胞体の電子顕微鏡像を読む"],
    ["egfr-endosome-tracer", "標識したEGF受容体の移動を追う"],
  ],
  "insulin-cosecretion": [["c-peptide-immunoassay", "血中のCペプチドを抗体で定量する"]],
  "insulin-maturation": [["c-peptide-immunoassay", "血中のCペプチドを抗体で定量する"]],
  "ngly-ost": [["er-translocon-cryo-tomography", "OSTAを含む小胞体膜の複合体を観察する"]],
  "ub-lys": [["translation-ltn1-nonstop-quality-control", "Ltn1による翻訳産物のユビキチン化を調べる"]],
  "spla2-epidermis-colon": [["spla2-iif-skin-lipid-rescue", "IIF型とP-LPEを補った表皮を比較する"]],
  "spla2-iif-plpe": [
    ["spla2-iif-substrate-comparison", "IIF型の基質選択性を脂質分析で比べる"],
    ["spla2-iif-skin-lipid-rescue", "IIF型とP-LPEを補った表皮を比較する"],
  ],
  "spla2-iie-neuron": [["spla2-iie-neuron-lipid-readouts", "虚血周辺の15-HETrEと神経細胞の応答を調べる"]],
  "human-ethanol-adh1b": [["alcohol-variants-survival", "遺伝子型別に生存を追跡する研究"]],
  "human-ethanol-aldh2": [["alcohol-variants-survival", "遺伝子型別に生存を追跡する研究"]],
  "steroid-hormone-adrenal": [["adrenal-cortex-sections", "副腎の切片で皮質と髄質を比べる"]],
  "sterol-oxidized-ldl": [["atherosclerosis-tissue-comparison", "血管断面と泡沫細胞を観察する"],
    ["mrfit-serum-cholesterol-followup", "冠疾患死亡率の追跡研究を読む"]],
  "lipo-particle": [["lipoprotein-electron-micrograph", "電子顕微鏡で粒子の大きさを比べる"]],
  "oxysterol-ebi2-migration": [["ebi2-transwell-migration", "トランスウェルでT細胞の遊走を比べる"]],
  "prenyl-transfer-farnesyl": [
    ["rheb-farnesylation-band-shift", "Rheb1のファルネシル化をウェスタンブロットで比較"],
    ["rheb-spine-and-context-analysis", "Tsc2モデルマウスのスパインと環境識別を評価"],
  ],
  "mpc-pyruvate-import": [
    ["mpc1-fly-diet-survival", "MPC1変異ハエの生存率と代謝物を餌条件で比較"],
    ["pdh-pyruvate-uptake-assays", "酵母で取り込み量とPDH活性を比較する"],
  ],
  "pdh-uptake-or-oxidation": [["pdh-pyruvate-uptake-assays", "取り込み量とPDH活性を測る手順を見る"]],
  "lplat12-arachidonate-pc": [
    ["lpcat3-tissue-arachidonate-lipidomics", "胎生組織のPCと脂肪酸組成を測定"],
    ["lpcat3-mtp-liposome-transfer", "試験管内で中性脂肪の移送を測定"],
  ],
  "lplat8-dppc": [
    ["pulmonary-surfactant-lamellar-lipids", "層板小体とサーファクタントの脂質組成を読む"],
    ["lpcat1-pulmonary-ventilation", "人工換気下で肺機能を測定"],
    ["lpcat1-retinal-redox-degeneration", "網膜の活性酸素と視細胞死を確認"],
  ],
  "gag-functions": [["corneal-basal-lamina-sem-reading", "角膜の電子顕微鏡像で基底膜を見分ける"]],
  "lplat3-dha-pa": [["lplat-activity-and-phenotype-reading", "別の生物のLPLATで配列・活性・観察像を照合する"]],
  "lplat3-retinal-dha-pc": [
    ["lplat3-retina-lipidomics", "網膜のDHA含有リン脂質をLC–MSで測定"],
    ["lplat3-retina-mass-imaging", "網膜外節の脂質分布を質量分析画像で確認"],
  ],
  "neuron-pfkfb3-study": [
    ["neuron-pfkfb3-flux", "神経細胞のPFKFB3発現と解糖フラックスを比べる"],
    ["neuron-pfkfb3-outcomes", "ミトコンドリアの酸化還元と認知・耐糖能を比べる"],
  ],
  "yeast-adh": [["yeast-carbon-respiration", "酵母の増殖曲線と炭素源を比較する"]],
  "R08657-gpd2": [["yeast-carbon-respiration", "酵母で呼吸能と炭素源を比較した実験を見る"]],
  "ub-e1": [["apf1-fraction-reconstitution", "分画と再構成でAPF-1を見つける"]],
  "parkin-target": [["parkin-tomm20-ubiquitin-ladder", "TOMM20のユビキチン化をバンドで確認する"]],
  "parkin-ladder": [["parkin-tomm20-ubiquitin-ladder", "TOMM20のユビキチン化をバンドで確認する"]],
  "ub-19s-recognition": [["proteasome-single-particle", "クライオ電顕で26Sプロテアソームの構成を調べる"]],
  "ub-atpase": [["proteolysis-atp-two-roles", "ユビキチンの付加と分解でATPの役割を切り分ける"]],
  "ub-pe-attach": [["ubiquitinated-pe-detection", "膜脂質に結合したユビキチンを検出する"]],
  "ub-pe-release": [["ubiquitinated-pe-detection", "膜脂質に結合したユビキチンを検出する"]],
  "coll-atelocollagen": [["atelocollagen-telopeptide-removal", "テロペプチドを酵素処理してアテロコラーゲンを作る"]],
  "coll-fibril": [["collagen-fibril-electron-microscopy", "電子顕微鏡像で線維の横縞を測定"]],
  "ev-iia-joint": [["ev-platelet-neutrophil-readouts", "血小板由来小胞の脂質測定と好中球の顕微鏡観察"]],
  "ev-iia-periodontal": [["ev-gingival-fluid-analysis", "歯肉溝滲出液に含まれる小胞の脂質を比較"]],
  "ev-x-lymphoma": [["ev-lymphoma-lipid-readouts", "リンパ腫試料の小胞の膜脂質と形状を比較"]],
  "ev-iii-mast": [["ev-mast-fibroblast-signaling", "線維芽細胞の応答と肥満細胞の成熟を比較"]],
  "ev-xiia-th17": [["ev-th17-lipid-receptor-readouts", "EV脂質とTh17の受容体応答を比較"]],
  "ev-splev-concept": [["ev-lung-lipid-response-readouts", "肺の組織所見と脂質を定量した実験"]],
  "cpla-alpha-mast": [
    ["mast-cell-eicosanoid-release", "肥満細胞の脂質産生とヒスタミン放出を比較"],
    ["mast-cell-lat-ip", "免疫沈降でLATの前後のリン酸化を比較"],
  ],
  "cpla-alpha-pathology": [
    ["cpla-allergic-airway", "欠損マウスの気道断面と炎症を比較"],
    ["cpla-apc-intestinal-polyps", "Apc変異マウスの腸管ポリープを部位別に比較"],
  ],
  "cpla-epsilon-nape": [["cpla-epsilon-activity-profiling", "活性プローブと脂質分析でNAPE合成酵素を同定"]],
  "cpla-gamma-gpnae": [["cpla-gamma-product-identification", "標識脂質とGDE1でGP-NAEを同定"]],
  "hya-barrier": [["hya-epithelial-barrier", "腸上皮の電気抵抗と透過性を測定"]],
  "ketoa-signals": [["ketoa-energy-expenditure", "TRPV1応答とエネルギー消費を比較"]],
  "ketoc-nrf2": [["ketoc-oxidative-response", "酸化ストレス下での細胞保護を調べる"]],
  "ala-ffar1-macrophage": [["ala-macrophage-differentiation", "M2型分化の指標と受容体の関与を調べる"]],
  "choline-tissue-roles": [
    ["pnpla-liver-methyl-metabolomics", "肝臓のコリンとメチル基供与体を比較"],
    ["pnpla7-muscle-endurance", "骨格筋の持久力・脂質・ミトコンドリアを比較"],
    ["pnpla6-retina-choline-rescue", "コリン補充後の網膜の構造と電気応答を測定"],
    ["pnpla67-neuromuscular-junction", "神経筋接合部を観察し、運動協調を測定"],
  ],
  "bhmt-remethylation": [["pnpla-liver-methyl-metabolomics", "肝臓のコリンとメチル基供与体を比較"]],
  "gpc-choline-recovery": [["pnpla6-retina-choline-rescue", "コリン補充後の網膜の構造と電気応答を測定"]],
  "ltb5-formation": [["ltb5-human-neutrophil-analysis", "食餌EPAとヒト好中球のLTB₅産生を比較"]],
  "lxa4-platelet": [["lipoxin-neutrophil-platelet-coincubation", "好中球と血小板の共培養でリポキシンを測定"]],
  "lxb4-platelet": [["lipoxin-neutrophil-platelet-coincubation", "好中球と血小板の共培養でリポキシンを測定"]],
  "epete-c12-oxygenation": [["epete-hydroxylated-isomers", "12-OH-17,18-EpETEの立体異性体を同定"]],
  "epa-epoxidation": [
    ["omega3-allergic-diarrhea-diet", "食餌の脂肪酸とアレルギー性下痢の比較"],
    ["omega3-intestinal-lipidomics", "腸組織の脂質の定量と分布"],
    ["epete-allergy-functional-test", "17,18-EpETEを用いた機能の検証"],
  ],
  "series-receptors": [["prostanoid-series-activity", "2系列と3系列の合成酵素・受容体の比較"]],
  "paf-oxidized-lipid": [["paf-ah2-epete-release-assay", "野生型と活性部位変異体で17,18-EpETEの遊離を比較"]],
  "s1p-fingolimod": [["fingolimod-placebo-trial", "フィンゴリモドとプラセボを比較した臨床試験"]],
  "lt-receptors": [
    ["blt1-subtraction-cloning", "cDNAの引き算と結合の検証によるBLT1の同定"],
    ["blt1-cho-boyden", "BLT1を導入したCHO細胞のボイデンチャンバー試験"],
    ["blt1-gradient-tracking", "LTB₄濃度勾配に対する細胞の移動の追跡"],
    ["blt1-neutrophil-swarming", "組織損傷部位へ集まる好中球の生体観察"],
    ["blt1-promoter-expression", "BLT1発現の比較と転写調節"],
    ["blt-cytosensor", "Cytosensorによる細胞外酸性化測定"],
    ["leukotriene-radioligand-binding", "³H標識LTB₄の受容体結合測定"],
    ["blt2-competition-binding", "12-HHTの競合結合測定"],
    ["blt2-gtpgammas-binding", "GTPγSによるGタンパク質活性の測定"],
    ["blt2-calcium-response", "細胞内Ca²⁺応答の測定"],
    ["blt2-boyden-chemotaxis", "ボイデンチャンバーによる走化性測定"],
  ],
  "lt-neutrophil-recruitment": [
    ["blt1-gradient-tracking", "LTB₄勾配に沿う細胞の移動"],
    ["blt1-neutrophil-swarming", "損傷部に集まる好中球の観察"],
  ],
  "blt1-receptor-signaling": [["blt1-cho-boyden", "BLT1を導入した細胞の走化性測定"]],
  "er-transport-tracer": [["er-golgi-cargo-fluorescence", "小胞体からゴルジ体へ移る蛍光を読む"]],
  "translation-ires-readouts": [["ires-marker-readout-comparison", "蛍光と選択によるIRES実験の結果を読む"]],
  "sls-ltb4-catabolism": [["sls-urine-ltb4-metabolites", "尿中LTB₄と酸化産物を比較"]],
  "hht-keratinocyte-migration": [["blt2-keratinocyte-scratch-signaling", "培養ケラチノサイトの移動を可視化"]],
  "blt1-biil260-structure": [["blt1-biil260-crystallography", "BLT1–BIIL260複合体のX線回折とLTB₄のドッキング"]],
  "blt1-knockout-inflammation": [
    ["blt1-asthma-eosinophil-count", "喘息モデルの好酸球数"],
    ["blt1-eae-clinical-score", "EAEの症状スコア"],
    ["blt1-psoriasis-gr1-histology", "乾癬様皮膚のGr-1陽性細胞"],
    ["blt1-contact-dermatitis-he", "mBSAと生理食塩水の組織像"],
    ["blt1-spinal-injury-neutrophils", "脊髄損傷部の好中球浸潤"],
  ],
  "blt1-knockout-defense": [["blt1-nematode-eosinophil-imaging", "線虫周囲の好酸球の蛍光像"]],
  "blt1-knockout-tissue": [
    ["blt1-ovx-bone-mineral", "大腿骨の骨塩量"],
    ["blt1-aorta-lipid-lesion-staining", "展開した大動脈の脂質染色"],
    ["blt1-amd-cnv-isolectin", "脈絡膜新生血管の蛍光染色"],
  ],
  "blt2-knockout-phenotypes": [
    ["blt2-dss-colitis-histology", "DSS腸炎モデルの大腸切片"],
    ["blt2-intestinal-lesion-staining", "小腸病変の可視化"],
    ["blt2-transepidermal-water-loss", "経表皮水分蒸散量の測定"],
    ["blt2-wound-planimetry", "皮膚創傷面積と組織像"],
    ["blt2-corneal-fluorescein-healing", "角膜創傷のフルオレセイン染色"],
    ["blt2-acute-lung-survival-curve", "急性肺障害モデルの生存曲線"],
  ],
  "tx-hht": [
    ["blt2-ligand-isolation", "活性を指標とした12-HHTの同定"],
    ["hht-clot-wound-lipidomics", "凝固血・創傷滲出液の12-HHTの定量"],
  ],
  "hht-blt2": [
    ["hht-clot-wound-lipidomics", "凝固血・創傷滲出液の12-HHTの定量"],
    ["blt2-wound-planimetry", "創傷面積と再上皮化の比較"],
  ],
  "hht-blt2-agonist": [["blt2-agonist-wound-comparison", "BLT2作動薬と溶媒対照の比較"]],
  "aspirin-cox": [["blt2-wound-planimetry", "アスピリンとBLT2欠損を組み合わせた比較"]],
  "R01590-2": [
    ["cox2-apc-polyp-count", "Apc変異マウスのCOX-2欠損と腸管ポリープ"],
    ["celecoxib-fap-endoscopic-polyp-trial", "家族性大腸腺腫症の内視鏡試験"],
    ["rofecoxib-endoscopic-gastroduodenal-ulcer", "内視鏡による胃・十二指腸潰瘍の比較"],
    ["rofecoxib-approve-cardiovascular-events", "APPROVe試験の血栓性イベントの追跡"],
  ],
  "pgd-synthase": [
    ["mast-cell-eicosanoid-release", "肥満細胞のPGD₂産生とヒスタミン放出"],
    ["cox-mast-cell-prostaglandin-timecourse", "PGD₂産生の早期相と遅延相"],
    ["pgd2-dp1-dp2-dye-extravasation", "DP1とDP2の欠損による色素漏出の比較"],
  ],
  "pge-synthase": [
    ["lipid-immunoassay", "PGE₂の競合ELISAで発色から濃度を読む"],
    ["mpges1-knockout-phenotype-readouts", "mPGES-1欠損を病態別に評価"],
    ["cox2-mpges1-lps-dexamethasone", "刺激に対する発現とPGE₂産生"],
    ["ep1-trpv1-current-sensitization", "知覚神経のTRPV1電流を測定"],
    ["ep1-trpv1-heat-withdrawal", "熱刺激に対する足引っ込め潜時の測定"],
  ],
  "pgi-synthase": [["ip-receptor-paw-edema-writhing", "IP欠損でよじり応答と浮腫を比較"]],
  "fever-pge2": [
    ["ep3-intracerebral-pge2-fever", "EP受容体欠損で発熱応答を比較"],
    ["lipid-temperature-response", "MGL・cPLA₂α欠損で体温を経時的に比較"],
  ],
  "ltc4-synthase": [["mast-cell-eicosanoid-release", "肥満細胞のLTC₄産生とヒスタミン放出"]],
};

function openStep(path, index, advanced) {
  stepZooms.splice(0).forEach(zoom => zoom.disconnect());
  if (advanced) {
    openAdvanced(path, index);
    return;
  }
  const { items, views } = stepContent(path, index);
  renderReaction(path, index, false, ...items);
  stepZooms.push(...views.filter(view => view.attach).map(view => view.attach()));
}

function stepContent(path, index) {
  const step = path.steps[index];
  const items = [];
  items.push(element("p", path.title + " · " + path.location, "subtle"),
    element("p", flowText(step), "reaction-flow"));
  if (step.reaction === "R13199") {
    items.push(element("p", "⇄ は同じ酵素が両方向を触媒することを示す。解糖系ではグルコース6-リン酸から、糖新生ではフルクトース6-リン酸から正味で進む。"));
  }
  let comparisonView;
  if (step.substrates) items.push(equation(step));
  if (step.id === "trp-acetoacetate") {
    items.push(tryptophanKetogenicMap());
  } else if (step.comparison) {
    const pair = element("div", "", "molecule-list");
    const compareNadPhosphates = step.id === "enzyme-nad-nadp";
    const compareFlavins = step.id === "enzyme-fad-redox";
    pair.append(...step.comparison.map(term => molecule(term, undefined, {
      chemicalMarks: compareNadPhosphates ? compoundSiteMarks[term.compound]?.[2] : undefined,
    })));
    if (compareNadPhosphates || compareFlavins) {
      pair.classList.add("cofactor-structure-comparison");
      const enlarge = element("button", "図を拡大", "figure-preview-button");
      enlarge.type = "button";
      enlarge.setAttribute("aria-haspopup", "dialog");
      const legend = compareNadPhosphates
        ? element("p", "着色部位　" + compoundSiteMarks.C00006[1], "structure-reaction-legend") : null;
      enlarge.addEventListener("click", () => {
        const artwork = pair.cloneNode(true);
        for (const card of artwork.querySelectorAll("a.molecule")) {
          const figure = element("div", "", "molecule");
          figure.append(...card.childNodes);
          card.replaceWith(figure);
        }
        const view = zoomable(artwork, 880, { showControls: true });
        const title = compareNadPhosphates ? "NAD⁺・NADH・NADP⁺・NADPHの構造式" : "FAD・FADH₂の構造式";
        openDialog(title, ...(legend ? [legend.cloneNode(true), view.panel] : [view.panel]));
        const zoom = view.attach();
        get("dialog").addEventListener("close", () => zoom.disconnect(), { once: true });
      });
      items.push(enlarge, pair);
      if (legend) items.push(legend);
    } else if (path.id === "lipid-fates" || path.id === "oncogenic-drivers" ||
        ["nuc-adenine-phosphate-series", "nuc-ara-nucleosides", "nuc-rna-polymerase-inhibitors",
          "nuc-zidovudine-chain-termination", "folate-sulfanilamide-competition",
          "pyr-leflunomide-dhodh", "pyr-orotate-growth-rescue", "nuc-aprt-deficiency"].includes(step.id)) {
      comparisonView = zoomable(pair);
      comparisonView.panel.classList.add("structure-comparison-zoom");
      items.push(comparisonView.panel);
    } else {
      items.push(pair);
    }
  }
  const route = stageRoute(path,index);
  const mapLabel = atlasMapEdges.find(([, ,id,key,,,,label]) => id === path.id && label &&
    key != null && atlasRoute(id,key) === route)?.[7];
  const abbreviations = abbreviationDetails(step.title,flowText(step),step.explanation,mapLabel);
  if (abbreviations) items.push(abbreviations);
  if (step.id === "enzyme-catalysis-specificity") {
    const points = element("ul");
    for (const [label, detail] of [
      ["触媒作用", "活性化自由エネルギー ΔG‡ が下がるので、平衡に早く達する。反応の標準自由エネルギー変化 ΔG° と平衡定数は変わらない。"],
      ["基質・反応の特異性", "活性部位の形や官能基の配置が、結合できる基質と進みやすい反応を決める。鍵と鍵穴モデルは形の相補性を表す。"],
      ["活性の調節", "調節部位に結合する分子によって活性が変わる。活性部位では基質の認識と触媒が起こる。"],
    ]) {
      const item = element("li");
      item.append(element("strong", label + "　"), detail);
      points.append(item);
    }
    const essentials = element("section", "", "lecture-essentials");
    essentials.append(element("h3", "先に押さえる3点"), points);
    items.push(essentials, element("p",
      "酵素は反応後に再び触媒できる。細胞内の局在や細胞外分泌は基質と出会う場所を決める。働きやすい温度・pHは酵素ごとに異なり、金属イオンや補酵素を必要とする反応もある。"));
  } else {
    items.push(element("h3", "講義での反応の説明"));
    items.push(element("p", step.explanation));
    const route = stageRoute(path,index);
    const examNote = atlasExamNotes[route] || atlasReactionNotes[route];
    if (examNote && examNote !== step.explanation) items.push(element("p",examNote));
  }
  if (step.id === "nutrient-carbon-hubs") {
    comparisonView = zoomable(nutrientLipidBranches(path));
    items.push(element("h3", "脂肪分解から糖代謝とβ酸化へ"), comparisonView.panel);
  }
  if (step.id === "nutrient-energy-capture") {
    const energy = element("a", "解糖系で得る正味2 ATPと、完全酸化のATP収支を確認する");
    energy.href = "#ox/ox-yield";
    items.push(energy);
  }
  if (step.id === "druggen-prioritization") {
    const example = element("p", "講義の関節リウマチの図では、欧州系とアジア系の集団を合わせた解析で見つかった新規42座位を既知の座位と合わせ、関連座位は計101となった。座位数は関連を示した領域の数であり、そのまま原因遺伝子や治療標的の数を表すわけではない。");
    example.append(" ", externalLink("関節リウマチの研究原著", "https://doi.org/10.1038/nature12873"));
    items.push(example);
  }
  if (step.id === "cpla-alpha-pathology") {
    items.push(element("p", "講義の研究概略では、欠損マウスと野生型を比べ、表現型の観察と脂質の測定を組み合わせてPLA₂が関わる経路を調べる。下の個別例では、気道切片の所見と腸管のポリープ数をそれぞれ比較する。"));
  }
  if (step.id === "receptor-gpcr-gdp-exchange") {
    const nucleotides = structureBranchFigure(path, [
      ["C00035", 222, 82, "GDP（リン酸基2個）"],
      ["C00044", 618, 82, "GTP（リン酸基3個）"],
    ], [], 154, 260, "GDPとGTPの構造式の比較", "-guanosine-nucleotides");
    comparisonView = zoomable(nucleotides);
    const link = element("a", "活性化後にGαがGTPを加水分解する反応");
    link.href = "#receptor-second-messengers/receptor-galpha-hydrolysis";
    items.push(comparisonView.panel, link);
  }
  if (step.id === "receptor-rtk-tyrosine") {
    const residues = structureBranchFigure(path, [
      ["C00082", 108, 77, "チロシン"],
      ["C00065", 312, 77, "セリン"],
      ["C00188", 519, 77, "スレオニン"],
      ["C00183", 725, 77, "バリン"],
    ], [], 148, 164, "資料15 p.5のアミノ酸側鎖の比較", "-phosphorylation-side-chains");
    comparisonView = zoomable(residues);
    items.push(comparisonView.panel);
  }
  if (step.id === "receptor-insulin-irs") {
    const link = element("a", "PI3KがPI(4,5)P₂の3位をリン酸化する反応");
    link.href = "#receptor-second-messengers/receptor-pi3k";
    items.push(link);
  }
  if (step.id === "receptor-mapk-convergence") {
    const links = element("ul", "", "refs");
    for (const [route, title] of [
      ["#receptor-second-messengers/receptor-camp", "Gsの入力：ATPからcAMPを作る反応"],
      ["#receptor-second-messengers/receptor-gq-plc", "Gqの入力：DAGとIP₃を作る反応"],
      ["#gpcr-structure-and-pharmacology/gpcr-desensitization", "受容体の内在化：β-アレスチンの結合と仕分け"],
    ]) {
      const item = element("li");
      const link = element("a", title);
      link.href = route;
      item.append(link);
      links.append(item);
    }
    items.push(links);
  }
  if (step.id === "receptor-pka-glycogen") {
    items.push(element("p", "講義図の血糖上昇につながるのは、肝臓でグルコース6-リン酸から遊離グルコースが作られ、血液中へ放出されるためである。骨格筋ではグリコーゲンから生じた糖リン酸を主に筋自身の代謝に使う。"));
    const branches = element("ul", "", "refs");
    for (const [route, title] of [
      ["#glycogen/R06050-4", "分解：グリコーゲンホスホリラーゼによる加リン酸分解"],
      ["#glycogen/R06051-3", "合成：グリコーゲンシンターゼによる鎖伸長"],
      ["#neo/R00303-4", "血糖へのつながり：肝臓でのグルコース6-リン酸の加水分解"],
    ]) {
      const item = element("li");
      const link = element("a", title);
      link.href = route;
      item.append(link);
      branches.append(item);
    }
    items.push(branches);
  }
  if (step.id === "nutrient-essential-amino-acids") {
    const structures = element("a", "標準20種類のアミノ酸の構造式を比べる");
    structures.href = "#protein-folding-and-observation/protein-folding-side-chains";
    const plantSynthesis = element("a", "植物・微生物のアミノ酸合成を比べる");
    plantSynthesis.href = "#plant-microbial-amino-acid-synthesis";
    const sources = element("p");
    sources.append(externalLink("ヒトGPX4のセレノシステイン", "https://www.ncbi.nlm.nih.gov/gene/2879"), " ・ ",
      externalLink("古細菌のタンパク質からピロリシンを同定した原著", "https://pubmed.ncbi.nlm.nih.gov/12029132/"));
    items.push(structures, plantSynthesis, sources);
  }
  if (step.id === "nutrient-protein-turnover") {
    items.push(energyComparison("講義資料が示すタンパク質の出入り", ["参照箇所", "図または本文の例"], [
      ["資料5 p.35–36", "食事由来のタンパク質は約70 g。体タンパク質の合成と分解はそれぞれ約180 g。"],
      ["資料23 p.2の図", "食事由来の100 gと剥離などに由来する内因性の60 gが、消化管での消化・吸収へ向かう。"],
      ["資料23 p.2の本文", "体重70 kgの例では体タンパク質は10–11 kgあり、1日当たり300–400 gが入れ替わる。"],
    ]), element("p", "体内にある総量、一定期間に入れ替わる量、腸管を通る量は別の量である。窒素収支を考えるときは摂取量と排泄量を同じ窒素の単位で比べる。"));
  }
  if (step.id === "protein-folding-side-chains") {
    const peptide = element("a", "ペプチド結合を作る翻訳の段階を見る");
    peptide.href = "#translation-cycle/translation-peptidyl-transfer";
    items.push(proteinAminoAcidStructures(), peptide);
  }
  if (step.id === "sterol-oxidized-ldl") {
    items.push(energyComparison("動脈硬化に関わる因子", ["因子", "講義図で示す動脈壁への影響"], [
      ["LDL・IDL・VLDLの増加", "リポタンパク質が動脈壁に入り込む。"],
      ["HDLの減少", "動脈壁からのコレステロールの搬出が減る。"],
      ["高血圧", "リポタンパク質が壁に入りやすくなり、血管内皮も傷つきやすくなる。"],
      ["喫煙", "血管内皮の障害、動脈壁の低酸素、血栓形成に関わる。"],
      ["糖尿病", "脂質の変化と血管内皮の障害など、複数の経路に関わる。"],
    ]), element("p", "講義の空腹時採血表では、LDL-Cの高値、HDL-Cの低値、トリグリセライドの高値、non-HDL-Cの高値を区別する。non-HDL-Cは総コレステロールからHDL-Cを引いた値である。"));
  }
  if (step.id === "plant-aa-aspartate-and-pyruvate") {
    items.push(energyComparison("炭素骨格の出発物質", ["出発物質", "講義図で合成されるアミノ酸"], [
      ["アスパラギン酸", "リシン、トレオニン、メチオニン"],
      ["ピルビン酸", "バリン、ロイシン"],
      ["ピルビン酸とトレオニン由来の2-オキソ酪酸", "イソロイシン"],
    ]));
  }
  if (step.id === "plant-aa-chorismate-and-prpp") {
    items.push(energyComparison("芳香族アミノ酸とヒスチジン", ["出発物質", "講義図で合成されるアミノ酸"], [
      ["コリスミ酸", "フェニルアラニン、チロシン、トリプトファン"],
      ["PRPPとATP", "ヒスチジン"],
    ]));
  }
  const nucleotideConnections = {
    "R01049-1": [["purine/purine-prps-superactivity", "PRPPシンテターゼの活性が亢進する場合"]],
    "purine-prps-superactivity": [
      ["purine/R01049-1", "PRPPを作る酵素の反応と機構図"],
      ["base-degradation/R02107-xor2", "分解で尿酸を作る反応"],
    ],
    "R00190-3": [["nuc/nuc-aprt-deficiency", "アデニンが再利用されない場合"]],
    "nuc-aprt-deficiency": [
      ["nuc/R00190-3", "APRTによるアデニン再利用の反応と機構図"],
      ["base-degradation/decay-urate-precipitation", "尿酸塩ができる別の経路"],
    ],
    "R00181-ampd": [
      ["nucleotide-cycle/cycle-ampd1-deficiency", "遺伝性筋AMPデアミナーゼ欠損症"],
      ["nucleotide-cycle/cycle-net-fumarate", "三反応を合わせた正味の変化"],
    ],
    "R01083-cycle": [["tca/R01082-8", "クエン酸回路のフマル酸からリンゴ酸への反応"]],
    "cycle-net-fumarate": [
      ["nucleotide-cycle/R00181-ampd", "AMPの脱アミノ化"],
      ["nucleotide-cycle/R01135-cycle", "アデニロコハク酸の合成"],
      ["nucleotide-cycle/R01083-cycle", "AMPの再生とフマル酸の放出"],
    ],
    "cycle-ampd1-deficiency": [["nucleotide-cycle/R00181-ampd", "AMPデアミナーゼの反応と機構図"]],
    "nuc-read-pathway-map": [
      ["purine", "プリンの新規合成：PRPPからIMP・AMP・GMPへ"],
      ["pyr", "ピリミジンの新規合成：オロト酸からUMPへ"],
      ["nuc/R01132-1", "塩基の再利用：ヒポキサンチンからIMPへ"],
      ["base-degradation", "塩基の分解：尿酸などの生成物へ"],
      ["nuc/nuc-adenine-phosphate-series", "塩基・糖・リン酸の構造を確認する"],
      ["nuc/nuc-hgprt-deficiency", "再利用が滞ったときの尿酸生成を確認する"],
      ["nuc/nuc-fdump-inhibition", "薬剤が阻害する反応を確認する"],
    ],
    "nuc-hgprt-deficiency": [
      ["base-degradation/decay-ada-disease", "ADA欠損と重症複合免疫不全症"],
      ["base-degradation/decay-urate-precipitation", "尿酸塩の結晶と痛風"],
    ],
    "R02101-6": [
      ["nuc/nuc-dutp-hydrolysis", "dUMPが生じる一つ前の反応"],
      ["nuc/nuc-dcmp-deamination", "dCMPの脱アミノ化でdUMPを作る経路"],
      ["nuc/nuc-dtmp-phosphorylation", "dTMPがリン酸化される次の反応"],
      ["folate-sulfur/folate-thf-reduction", "生じたDHFからTHFを再生する反応"],
      ["nuc/nuc-fdump-inhibition", "5-FU由来のFdUMPによる阻害"],
    ],
    "folate-thf-reduction": [["nuc/nuc-dhfr-inhibition", "メトトレキサートとトリメトプリムによる阻害"]],
    "folate-methenyl": [["folate-sulfur/folate-formyl", "メテニルTHFを開環する次の反応"]],
    "folate-formyl": [
      ["folate-sulfur/folate-methenyl", "メテニルTHFを作る一つ前の反応"],
      ["purine/R04325-4", "GARへ一炭素を渡す反応"],
      ["purine/R04560-10", "AICARへ一炭素を渡す反応"],
    ],
    "R01130-14": [
      ["purine/R01231-15", "XMPの2位にアミノ基を入れてGMPを作る次の反応"],
      ["nuc/nuc-purine-antimetabolites", "ミコフェノール酸による阻害"],
    ],
    "R01072-2": [
      ["purine/R04144-3", "PRAにグリシンを結合させる次の反応"],
      ["purine/purine-glutamine-antagonists", "グルタミンを使う反応を阻害する薬剤"],
    ],
    "R04144-3": [
      ["purine/R01072-2", "PRAができる一つ前の反応を見る"],
      ["purine/R04325-4", "グリシン由来の窒素にホルミル基が付く次の反応"],
    ],
    "R01083-13": [["purine/purine-amp-phosphorylation", "AMPをリン酸化する次の反応"]],
    "R01231-15": [
      ["purine/R01130-14", "IMPからXMPを作る一つ前の反応"],
      ["purine/purine-gmp-phosphorylation", "GMPをリン酸化する次の反応"],
    ],
    "purine-amp-phosphorylation": [["purine/purine-adp-reduction", "ADPをDNA用のdADPにする反応"]],
    "purine-gmp-phosphorylation": [
      ["purine/purine-gdp-reduction", "GDPをDNA用のdGDPにする反応"],
      ["purine/purine-gdp-phosphorylation", "GDPをRNA用のGTPにする反応"],
    ],
    "purine-adp-reduction": [
      ["purine/purine-dadp-phosphorylation", "dADPからdATPを作る次の反応"],
      ["nuc/nuc-thioredoxin-rnr", "反応後の酵素を再還元するチオレドキシン"],
    ],
    "purine-gdp-reduction": [
      ["purine/purine-dgdp-phosphorylation", "dGDPからdGTPを作る次の反応"],
      ["nuc/nuc-thioredoxin-rnr", "反応後の酵素を再還元するチオレドキシン"],
    ],
    "purine-dadp-phosphorylation": [["purine/purine-dgdp-phosphorylation", "同じ酵素でdGTPを作る反応"]],
    "purine-dgdp-phosphorylation": [["nuc/nuc-dcdp-phosphorylation", "同じ酵素でdCTPを作る反応"]],
    "purine-gdp-phosphorylation": [
      ["purine/purine-adp-reduction", "ADPを使うDNA用の合成枝"],
      ["purine/purine-gdp-reduction", "GDPを使うDNA用の合成枝"],
    ],
    "R04463-5": [
      ["purine/R04325-4", "FGARを作る一つ前の反応"],
      ["purine/R04208-6", "取り込んだ窒素がAIRの環外に残る反応"],
      ["purine/purine-glutamine-antagonists", "FGARからFGAMへの反応を阻害するアザセリン"],
    ],
    "purine-glutamine-antagonists": [
      ["purine/R01072-2", "DONの作用点：PRPPからPRAへの反応"],
      ["purine/R04463-5", "アザセリンの作用例：FGARからFGAMへの反応"],
      ["nuc/nuc-purine-antimetabolites", "他のプリン代謝拮抗薬と比べる"],
    ],
    "R00158-7": [
      ["pyr/R00156-8", "UDPにさらにリン酸基を移してUTPを作る反応"],
      ["nuc/R02018-5", "UDPを還元してDNA用の糖を作る反応"],
      ["nuc/nuc-cmp-phosphorylation", "同じキナーゼでCMPからCDPを作る反応"],
      ["nuc/R00964-uck", "ウリジンを再利用して基質のUMPを作る反応"],
    ],
    "R00156-8": [
      ["pyr/R00158-7", "UMPからUDPを作る一つ前の反応"],
      ["pyr/R00573-9", "できたUTPからCTPを作る次の反応"],
    ],
    "R00964-uck": [["pyr/R00158-7", "再利用されたUMPをリン酸化する次の反応"]],
    "R00513-uck": [["nuc/nuc-cmp-phosphorylation", "再利用されたCMPをリン酸化する次の反応"]],
    "R00573-9": [
      ["pyr/R00156-8", "UDPから基質のUTPを作る反応"],
      ["nuc/nuc-cdp-phosphorylation", "CDPとCTPを相互に変換する反応"],
    ],
    "R02018-5": [
      ["nuc/nuc-dudp-phosphorylation", "dUDPをdUTPにする次の反応"],
      ["nuc/nuc-cdp-reduction", "同じ酵素でCDPからdCDPを作る反応"],
      ["purine/purine-adp-reduction", "同じ酵素でADPからdADPを作る反応"],
      ["purine/purine-gdp-reduction", "同じ酵素でGDPからdGDPを作る反応"],
      ["nuc/nuc-thioredoxin-rnr", "反応後の酵素を再還元するチオレドキシン"],
    ],
    "nuc-cmp-phosphorylation": [
      ["nuc/R00513-uck", "シチジンを再利用して基質のCMPを作る反応"],
      ["pyr/R00158-7", "同じキナーゼでUMPからUDPを作る反応"],
      ["nuc/nuc-cdp-phosphorylation", "CDPをRNAの材料CTPにする反応"],
      ["nuc/nuc-cdp-reduction", "CDPを還元してDNA用の糖を作る反応"],
    ],
    "nuc-cdp-phosphorylation": [["pyr/R00573-9", "UTPからCTPを作る反応"]],
    "nuc-cdp-reduction": [
      ["nuc/nuc-dcdp-phosphorylation", "dCDPをDNAの材料dCTPにする次の反応"],
      ["nuc/nuc-thioredoxin-rnr", "反応後の酵素を再還元するチオレドキシン"],
    ],
    "nuc-deoxycytidine-salvage": [
      ["nuc/nuc-dcmp-phosphorylation", "dCMPからdCDPへ進む反応"],
      ["nuc/nuc-dcmp-deamination", "dCMPからdUMPへ進む反応"],
    ],
    "nuc-dcmp-phosphorylation": [["nuc/nuc-dcdp-phosphorylation", "dCDPからdCTPを作る次の反応"]],
    "nuc-dcmp-deamination": [["nuc/R02101-6", "合流先のdUMPからdTMPを作る反応"]],
    "nuc-dudp-phosphorylation": [["nuc/nuc-dutp-hydrolysis", "dUTPをdUMPにする次の反応"]],
    "nuc-dutp-hydrolysis": [["nuc/R02101-6", "dUMPをdTMPにする次の反応"]],
    "nuc-dtmp-phosphorylation": [["nuc/nuc-dtdp-phosphorylation", "dTDPをdTTPにする次の反応"]],
    "nuc-dtdp-phosphorylation": [["nuc/nuc-dcdp-phosphorylation", "同じ酵素でdCTPを作る反応"]],
    "nuc-dcdp-phosphorylation": [
      ["nuc/nuc-cdp-reduction", "CDPからdCDPを作る一つ前の反応"],
      ["nuc/nuc-dcmp-phosphorylation", "再利用したdCMPからdCDPを作る反応"],
    ],
    "nuc-thioredoxin-rnr": [["nuc/R02018-5", "リボヌクレオチドが還元される反応"]],
    "R00965-6": [["pyr/pyr-orotic-aciduria", "UMP合成酵素の活性が低下する遺伝性オロト酸尿症"]],
    "R04325-4": [
      ["purine/R04144-3", "GARにグリシン由来の原子が入る一つ前の反応"],
      ["folate-sulfur/folate-sulfanilamide-competition", "葉酸の利用と、細菌での合成を抑える薬剤"],
      ["folate-sulfur/folate-formyl", "10-ホルミルTHFを作る反応"],
      ["purine/R04208-6", "8位の炭素が五員環に入る反応"],
    ],
    "R04208-6": [
      ["purine/R04463-5", "FGAMを作る一つ前の反応"],
      ["purine/R04325-4", "8位になる炭素をGARが受け取る反応"],
      ["purine/R04209-7", "AIRにカルボキシ基を加える次の反応"],
    ],
    "R04209-7": [
      ["purine/R04208-6", "AIRを作る一つ前の反応"],
      ["purine/R04591-8", "CAIRにアスパラギン酸をつなぐ次の反応"],
    ],
    "R04591-8": [
      ["purine/R04209-7", "CAIRを作るPAICSのカルボキシラーゼ反応"],
      ["purine/R04559-9", "フマル酸が離れてAICARができる次の反応"],
    ],
    "R04559-9": [
      ["purine/R04591-8", "アスパラギン酸の窒素を取り込む一つ前の反応"],
      ["purine/R04560-10", "AICARにホルミル基が付く次の反応"],
    ],
    "R04560-10": [
      ["folate-sulfur/folate-formyl", "10-ホルミルTHFを作る反応"],
      ["purine/R01127-11", "FAICARからIMPへ閉環する次の反応"],
    ],
    "R01127-11": [["purine/R04560-10", "FAICARに入るホルミル炭素の由来"]],
    "R01135-12": [["purine/purine-feedback-and-branching", "IMPからAMPとGMPに分かれる反応の調節"]],
    "R00575-1": [
      ["urea/R00149-1", "遊離アンモニアを使う尿素サイクルのCPS I"],
      ["pyr/R01397-2", "カルバモイルリン酸をアスパラギン酸に渡す次の反応"],
      ["pyr/pyr-regulation", "大腸菌と動物の調節点を比べる"],
    ],
    "R00149-1": [["pyr/R00575-1", "グルタミンを使うピリミジン合成のCPS II"]],
    "R01397-2": [["pyr/R00575-1", "カルバモイルリン酸を作る一つ前の反応"]],
    "R01868-4": [["pyr/pyr-leflunomide-dhodh", "DHODHの反応を抑えるテリフルノミド"]],
    "folate-sulfanilamide-competition": [
      ["folate-sulfur/folate-thf-reduction", "ジヒドロ葉酸をTHFに還元する反応"],
      ["purine/R04325-4", "葉酸補酵素がプリン環へ一炭素を渡す反応"],
    ],
    "purine-feedback-and-branching": [
      ["purine/R01049-1", "PRPPを供給する反応"],
      ["purine/R01072-2", "PRPPを使うプリン新規合成の入口"],
      ["purine/R01135-12", "IMPからAMPへ向かう枝"],
      ["purine/R01130-14", "IMPからGMPへ向かう枝"],
    ],
    "pyr-leflunomide-dhodh": [
      ["pyr/R01868-4", "ジヒドロオロト酸を酸化するDHODHの反応"],
      ["pyr/pyr-orotic-aciduria", "より下流のUMPSが働きにくくなる場合"],
    ],
    "pyr-orotate-growth-rescue": [
      ["pyr/R01868-4", "オロト酸を作る反応"],
      ["pyr/R01870-5", "オロト酸を使ってOMPを作る反応"],
    ],
    "pyr-regulation": [
      ["pyr/R00575-1", "動物のCPS IIの反応"],
      ["pyr/R01397-2", "大腸菌で調節されるATCaseが担う反応"],
      ["purine/R01049-1", "PRPPの供給を担う反応"],
    ],
    "nuc-fdump-inhibition": [
      ["nuc/R02101-6", "通常の反応：チミジル酸シンターゼ"],
      ["nuc/nuc-dhfr-inhibition", "葉酸の再生を標的とする薬剤"],
    ],
    "nuc-dhfr-inhibition": [
      ["folate-sulfur/folate-thf-reduction", "通常の反応：ジヒドロ葉酸の還元"],
      ["nuc/nuc-purine-antimetabolites", "プリン代謝に作用する薬剤"],
    ],
    "nuc-purine-antimetabolites": [
      ["purine/R01130-14", "ミコフェノール酸：IMPデヒドロゲナーゼの反応"],
      ["nuc/R01132-1", "6-メルカプトプリン：ヒポキサンチンを再利用するHGPRTの通常反応"],
      ["purine/R01072-2", "DON：PRPPアミドトランスフェラーゼの反応"],
      ["nuc/nuc-ara-nucleosides", "DNA合成を抑えるアラビノースを持つ薬剤"],
    ],
    "nuc-ara-nucleosides": [
      ["nuc/nuc-rna-polymerase-inhibitors", "RNA合成に作用する薬剤と比べる"],
      ["nuc/nuc-zidovudine-chain-termination", "DNA鎖の伸長を止めるAZTの構造を確認する"],
    ],
    "nuc-rna-polymerase-inhibitors": [["nuc/nuc-art-targets", "逆転写とRNA合成の作用点を区別する"]],
    "nuc-zidovudine-chain-termination": [["nuc/nuc-art-targets", "抗レトロウイルス療法の他の作用点を見る"]],
    "nuc-art-targets": [
      ["nuc/nuc-zidovudine-chain-termination", "AZTの3′位と鎖伸長停止を確認する"],
      ["nuc/nuc-rna-polymerase-inhibitors", "RNA依存性RNAポリメラーゼを阻害する例を見る"],
    ],
    "pyr-orotic-aciduria": [
      ["pyr/R01870-5", "UMPSの1段階目：オロト酸からOMPへ"],
      ["pyr/R00965-6", "UMPSの2段階目：OMPからUMPへ"],
      ["urea/urea-otc-orotate", "OTC欠損でオロト酸が増える場合"],
      ["nuc/R00964-uck", "ウリジンからUMPを作る再利用経路"],
    ],
    "nuc-methylxanthines": [
      ["nuc/nuc-camp-pde", "ホスホジエステラーゼによるcAMPの分解"],
      ["receptor-second-messengers/receptor-camp", "受容体シグナルでのcAMPの生成"],
      ["base-degradation/decay-xmp-xao", "キサントシンの構造と生成反応"],
    ],
    "nuc-camp-pde": [
      ["receptor-second-messengers/receptor-camp", "ATPから3′,5′-cAMPを作る反応"],
      ["nuc/nuc-methylxanthines", "カフェインが作用するアデノシン受容体"],
    ],
    "nuc-autophagic-rna": [
      ["macroautophagy/autophagy-cargo-topology", "二重膜が荷物を包み、内膜ごと運ぶ仕組み"],
      ["nuc/nuc-rna-phosphate-products", "RNAから生じる3′-NMPと5′-NMPを比べる"],
      ["nuc/nuc-rna-nucleobases", "液胞から細胞質・細胞外へ分解産物をたどる"],
    ],
    "nuc-rna-phosphate-products": [["nuc/nuc-rna-nucleobases", "3′-NMPを脱リン酸化した後の経路"]],
    "nuc-rna-nucleobases": [["nuc/nuc-autophagic-rna", "RNAが液胞に入る段階と実験手法"]],
  };
  if (Object.hasOwn(nucleotideConnections, step.id)) {
    const connections = element("ul", "", "refs");
    for (const [route, label] of nucleotideConnections[step.id]) {
      const link = element("a", label);
      link.href = "#" + route;
      const item = element("li");
      item.append(link);
      connections.append(item);
    }
    const heading = {
      "nuc-read-pathway-map": "経路をたどる",
      "nuc-hgprt-deficiency": "関連する代謝異常",
    }[step.id] || "関連する反応と薬剤";
    items.push(element("h3", heading), connections);
  }
  if (step.id === "driver-alk-inhibitors") {
    const structures = element("ul");
    for (const [label, id] of [["クリゾチニブ", "2XP2"], ["アレクチニブ", "3AOX"], ["ロルラチニブ", "4CLI"]]) {
      const entry = element("li");
      entry.append(externalLink(`${label}が結合したALK（PDB ${id}）`, `https://www.rcsb.org/structure/${id}`));
      structures.append(entry);
    }
    items.push(element("h3", "ALKのATP結合部位"), structures);
  }
  if (step.id === "enzyme-steady-state") {
    const steps = element("ol", "", "kinetics-derivation");
    for (const equation of [
      "ESの生成と消失がつり合うと、k₁[E][S] = (k₋₁ ＋ k₂)[ES]。",
      "全酵素は[E]₀ = [E] ＋ [ES]。置き換えて解くと、[ES] = [E]₀[S] / (Km ＋ [S])。",
      "v₀ = k₂[ES]に代入する。Vmax = k₂[E]₀、Km = (k₋₁ ＋ k₂) / k₁である。",
    ]) steps.append(element("li", equation));
    items.push(steps, element("p", "k₁は結合、k₋₁は解離、k₂は生成物をつくる速度定数である。Kmにはk₂も含まれる。基質結合の解離定数はk₋₁/k₁である。"));
  }
  if (step.id === "enzyme-rate-curve") items.push(kineticsPlots());
  if (step.id === "enzyme-reciprocal-curve") {
    items.push(energyComparison("逆数プロットから読む値", ["図上の量", "式"], [
      ["縦切片", "1/Vmax"], ["横切片", "−1/Km"], ["傾き", "Km/Vmax"],
    ]), element("p", "[S]とv₀が正の測定点を逆数にする。低濃度では小さな測定誤差も逆数変換で大きく見える。"));
  }
  if (step.id === "enzyme-pfkl-sigmoid") {
    const source = element("p");
    source.append(externalLink("ヒト肝型PFK-1の初速度を測定した原著の図4", "https://www.nature.com/articles/s41467-024-51808-6#Fig4"), " ・ ",
      externalLink("肝型PFK-1の四量体構造", "https://www.rcsb.org/structure/8W2G"));
    items.push(energyComparison("講義で扱うPFK-1の調節", ["分子・条件", "働き"], [
      ["F6P", "基質が結合すると、他のサブユニットもF6Pに応答しやすくなる。"],
      ["ATP", "触媒部位でリン酸基を渡す基質である。高濃度になると調節部位にも結合し、活性を抑える。"],
      ["クエン酸・H⁺", "活性を抑える。"],
      ["ADP・フルクトース2,6-ビスリン酸", "活性を高める。フルクトース2,6-ビスリン酸は調節因子であり、この反応の生成物はフルクトース1,6-ビスリン酸である。"],
      ["cAMP", "講義では活性化因子として挙げられている。"],
    ]), element("p", "ATPやADPなど、F6Pと異なる分子による調節は、F6Pから見たヘテロトロピック効果である。講義図では、肝型PFK-1のC末端を欠く型は全長型より低いF6P濃度で活性が上がり、高濃度ATPによる阻害も弱まる。"), source);
  }
  if (step.id === "enzyme-cofactor-binding") {
    const sources = element("p");
    sources.append(externalLink("補因子の定義", "https://goldbook.iupac.org/terms/view/C01128"), " ・ ",
      externalLink("補酵素の定義", "https://goldbook.iupac.org/terms/view/C01126"));
    const mapLink = element("a", "NAD・NADP・フラビン補酵素の生合成を見る");
    mapLink.href = "#cofactors";
    items.push(energyComparison("補因子と酵素の結合", ["講義での区分", "働きと例"], [
      ["補酵素", "可逆的に結合して反応に参加する。CoAはアシル基を運ぶ。NAD⁺／NADHやNADP⁺／NADPHは還元力を運ぶ。"],
      ["補欠分子族", "酵素に強く保持される。例はビオチン、FAD、ヘムである。ヘムには鉄が含まれる。炭酸脱水酵素に結合するZn²⁺も強く保持される金属の例である。"],
      ["金属イオン", "結合の強さは酵素との組み合わせによる。Mg²⁺はリン酸化反応などで働く。Ca²⁺は細胞内シグナルとしても働く。"],
    ]), mapLink, sources);
  }
  if (step.id === "enzyme-catalytic-effects") {
    items.push(energyComparison("講義で扱う4つの触媒効果", ["効果", "活性部位で起こること"], [
      ["濃度効果", "酵素–基質複合体ができ、反応する基が近くに集まる。"],
      ["配向効果", "結合した基質と触媒基が、結合の形成や切断に適した向きに並ぶ。"],
      ["協同触媒作用", "複数の官能基が酸・塩基触媒や求核触媒として連携する。キモトリプシンでは、His57がプロトンを受け取り、Ser195がペプチド結合のカルボニル炭素を攻撃する。"],
      ["ひずみ効果", "基質が結合すると、酵素の立体構造や基質の形が変わり、遷移状態へ近づきやすくなる。酵素の構造が結合に応じて変わる説明が誘導適合である。"],
    ]));
  }
  if (step.id === "enzyme-nad-nadp" || step.id === "enzyme-coa-and-b12") {
    const routes = step.id === "enzyme-nad-nadp" ? [
      ["gly/R01061-6", "解糖系でNAD⁺を使う段階"],
      ["tca/R00709-4", "クエン酸回路でNAD⁺を使う段階（IDH3）"],
      ["tca/R08549-5", "クエン酸回路でNAD⁺を使う段階（α-ケトグルタル酸の酸化）"],
      ["tca/R00342-9", "クエン酸回路でNAD⁺を使う段階（リンゴ酸の酸化）"],
      ["ppp/R02736-2", "NADPHをつくる反応"],
      ["cofactors/R00104-nadk", "NAD⁺にリン酸基を加える反応"],
    ] : [
      ["pdh/R00209-1", "CoAがアセチル基を受け取る反応"],
      ["folate-sulfur/sulfur-methylmalonyl-mutase", "補酵素B₁₂を介する炭素骨格の転位"],
    ];
    if (step.id === "enzyme-nad-nadp") {
      items.push(element("p", "補酵素は電子や官能基を運ぶ。たとえばNAD⁺は解糖系やクエン酸回路で有機化合物から電子を受け取ってNADHとなり、NADPHは脂肪酸などの合成反応で電子を渡して基質を還元する。"));
    }
    const examples = element("ul");
    for (const [route, label] of routes) {
      const item = element("li");
      const link = element("a", label);
      link.href = "#" + route;
      item.append(link);
      examples.append(item);
    }
    items.push(examples);
  }
  if (step.id === "enzyme-fatty-acid-redox") {
    const cholesterol = element("a", "コレステロール合成でNADPHを使う段階");
    cholesterol.href = "#chol/R02082-3";
    items.push(fattyAcidRedoxComparison(), cholesterol);
  }
  if (step.id === "enzyme-fad-redox") {
    const source = element("p");
    source.append(externalLink("ヒト呼吸鎖複合体IIの構造", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10161127/"));
    items.push(source);
  }
  if (step.id === "sms-knockout-phenotypes") {
    items.push(energyComparison("講義で比較する欠損マウス", ["欠損", "観察された表現型"], [
      ["SMS1", "血漿スフィンゴミエリンとインスリン分泌の低下、活性酸素の蓄積、聴覚障害を示す。一部は致死で、出生後も病的表現型や不妊を示す。"],
      ["SMS2", "血漿・脳のスフィンゴミエリンが減る。講義ではApoE欠損背景の動脈硬化病変、LPS誘発肺障害、高脂肪食での糖代謝異常と脂肪肝の軽減を挙げる。定常状態では明らかな異常が見られない。"],
      ["SMS1とSMS2", "両方を欠損するとマウスでは胎生致死となる。講義では両方を欠損した培養細胞は継代できると示す。"],
    ]));
  }
  if (step.id === "trna-recognition") {
    items.push(energyComparison("講義図で見分けるtRNAの部位", ["部位", "位置と役割"], [
      ["受容ステムと3′末端", "5′側と3′側が対を作る。末端CCAのA76がアミノ酸を受け取る。"],
      ["アンチコドンステムとループ", "3塩基のアンチコドンがmRNAのコドンと対を作る。酵素によってはtRNAの識別にも使われる。"],
      ["D・TΨC・可変ループ", "DループとTΨCループはtRNAのL字形の折れ曲がり付近に位置する。可変ループは長さがtRNAによって異なる。"],
    ]));
  }
  if (step.id === "ilers-val-edit") {
    items.push(element("p", "講義では、合成段階で誤りが1％、校正をすり抜ける割合もそのうち1％と置き、最終的な誤りを0.01％とする考え方を示す。"),
      element("p", "資料3 p.22の右図はThrRSの模式図である。細菌のThrRSではセリンが代表的な誤基質で、IleRSが取り除くバリンとは組み合わせが異なる。"));
    const source = element("p");
    source.append(externalLink("ThrRSの基質識別を調べた原著", "https://pubmed.ncbi.nlm.nih.gov/10881191/"));
    items.push(source);
  }
  if (step.id === "phospholipid-headgroup-comparison" || step.id === "lplat-families") {
    function reaction(route, label) {
      const link = element("a", label);
      link.href = "#" + route;
      return link;
    }
    if (step.id === "phospholipid-headgroup-comparison") {
      items.push(energyComparison("頭部を付ける・入れ替える反応", ["経路", "反応"], [
        ["PCの合成", reaction("pc-choline-recycling/choline-kinase-recycle", "コリン → ホスホコリン → CDP-コリン → PC")],
        ["PEの合成", reaction("phospholipid-ethanolamine/pe-etnk", "エタノールアミン → ホスホエタノールアミン → CDP-エタノールアミン → PE")],
        ["PSS1", reaction("membrane/R07377-pss1", "小胞体でPCのコリン頭部をセリンに置き換える")],
        ["PSS2", reaction("membrane/R07376-pss2", "小胞体でPEのエタノールアミン頭部をセリンに置き換える")],
        ["PSD", reaction("membrane/R02055-psd", "ミトコンドリアでPSのセリン頭部からCO₂を除いてPEを作る")],
        ["PEMT", reaction("choline-methyl-cycle/pemt-methylation-one", "PEのアミノ基を3回メチル化してPCを作る")],
      ]));
    } else {
      items.push(energyComparison("講義図のLPLAT名と従来名", ["ファミリー", "酵素名"], [
        ["AGPAT", "LPLAT1（AGPAT1）、2（AGPAT2）、3（AGPAT3）、4（AGPAT4）、5（AGPAT5）、6（LCLAT1）、7（LPGAT1）、8（LPCAT1）、9（LPCAT2）、10（LPCAT4）。講義図はLPLAT9b（LPCAT2b）も同じ側に示す。"],
        ["MBOAT", "LPLAT11（MBOAT7）、12（LPCAT3）、13（MBOAT2）、14（MBOAT1）。"],
      ]), energyComparison("リン脂質の合成と脂肪酸鎖の交換", ["経路", "代表例"], [
        ["新規合成", reaction("membrane/R00851-1", "GPATがグリセロール3-リン酸をアシル化し、LPAを作る")],
        ["CDP-DAGからの分岐", reaction("cdp-dag-phospholipids", "PI・PG・カルジオリピンを作る")],
        ["Lands回路", reaction("phospholipid-acyl-selection/lplat12-arachidonate-pc", "リゾPCにアラキドン酸を付けてPCに戻す")],
      ]));
      const nomenclature = element("p");
      nomenclature.append(externalLink("哺乳類のLPLATの命名提案", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8753187/"));
      items.push(nomenclature);
    }
  }
  if (step.id === "hb-saturation") {
    items.push(energyComparison("酸素分圧pと飽和度Yの関係", ["結合モデル", "飽和度Y"], [
      ["ミオグロビンの1部位結合", "Y = p / (P₅₀ ＋ p)"],
      ["ヘモグロビンのHill式", "Y = pⁿ / (P₅₀ⁿ ＋ pⁿ)"],
    ]), element("p", "P₅₀はY = 0.5のときの酸素分圧である。講義ではn個の部位が一斉に結合する仮定からS字型を説明する。実測曲線へ当てはめるHill係数nは協同性の指標で、サブユニット数と同じ値になるとは限らない。"));
  }
  if (step.id === "hb-bohr") {
    items.push(energyComparison("末梢と肺での酸素・二酸化炭素の受け渡し", ["場所", "局所の条件", "Hbの応答"], [
      ["末梢組織", "CO₂からH⁺が生じ、酸素分圧も低い", "H⁺の結合が増え、O₂を放しやすくなる。"],
      ["肺", "酸素分圧が高い", "Hbに酸素が結合するとH⁺を放しやすくなる。H⁺はHCO₃⁻からのCO₂生成に使われる。"],
    ]), element("p", "講義の3本の曲線を比べると、P₅₀はpH 7.2で最も高く、7.6で最も低い。同じ酸素分圧ならpHが低いほど酸素飽和度も低い。"));
  }
  if (step.id === "hb-bpg") {
    const study = element("p");
    study.append(externalLink("成人型と胎児型の酸素平衡を比較した研究", "https://pmc.ncbi.nlm.nih.gov/articles/PMC322576/"));
    items.push(study);
  }
  if (path.id === "gly" && step.id === "R01061-6") {
    const transport = element("p", "解糖で生じた細胞質NADHの電子は、シャトルを介してミトコンドリアの呼吸鎖へ渡る。 ");
    const shuttles = element("a", "2つのNADHシャトルを見る");
    shuttles.href = "#shuttles";
    transport.append(shuttles);
    items.push(transport);
  }
  if (path.id === "glycogen" && step.id === "R06050-4") {
    items.push(element("h3", "枝を外す脱分枝酵素"),
      element("p", "ホスホリラーゼは分岐に近づくと止まり、枝にグルコース残基が4個残る。脱分枝酵素が先端の3残基をまとまったまま隣の鎖の非還元末端へ移すと、枝の付け根に1残基が残る。酵素は水を使ってその結合を切り、グルコースを遊離させる。枝が外れた鎖は再びホスホリラーゼで分解できる。"),
      lectureFigure("glycogen-debranching",
        "グリコーゲンの部分構造。枝の4残基から3残基を鎖端へ移し、残った分岐結合を切ってβ-D-グルコースを遊離する三段階。",
        "橙は3残基の移動で切れる、またはできるα(1→4)結合。青は加水分解されるα(1→6)結合。着色はグルコースの1位と結合する酸素の間の結合を示す。遊離直後はリン酸基を持たないβ-D-グルコースが得られる。ホスホリラーゼの生成物はグルコース1-リン酸である。構造式は分枝の周囲を取り出したモデルである。",
        [["酵母の脱分枝酵素の構造と二つの活性", "https://pubmed.ncbi.nlm.nih.gov/27088557/"],
          ["遊離直後のβ型を確認したNMR実験", "https://pubmed.ncbi.nlm.nih.gov/1991122/"]],
        "mechanisms/authored-glycogen-debranching.svg"));
  }
  if (path.id === "ox" && step.id === "concept-1") items.push(complexIRelay());
  if (step.id === "ox-chemiosmosis") items.push(...chemiosmosisComparison());
  if (path.id === "ox" && step.id === "concept-5") items.push(atpSynthaseRings());
  if (step.id === "ox-inhibitors") {
    items.push(energyComparison("コハク酸で呼吸するミトコンドリアの応答", ["操作", "作用点", "酸素消費の変化"], [
      ["ADPを補う", "ATP合成の基質が供給される", "ATP合成とともにH⁺が戻り、酸素消費が速くなる。"],
      ["オリゴマイシン", "ATP合成酵素のFₒ", "H⁺の戻りを妨げる。駆動力が蓄積し、呼吸も遅くなる。"],
      ["FCCP", "内膜のH⁺透過性", "H⁺がATP合成酵素を迂回できる。オリゴマイシンの存在下でも酸素消費が速くなる。"],
      ["アンチマイシンA", "呼吸鎖複合体III", "Qから先への電子伝達が遮断され、FCCPがあっても酸素消費は残余分まで低下する。"],
    ]));
  }
  if (step.id === "ox-yield") {
    const note = element("p", "クエン酸回路のGTPもATP相当として数える。細胞質NADHの電子はシャトルによってQまたは基質側NADHへ入る。 ");
    const shuttles = element("a", "2つのシャトルの反応を見る");
    shuttles.href = "#shuttles";
    note.append(shuttles);
    items.push(glucoseAtpTable(), note);
  }
  if (step.id === "ox-atpase-types") items.push(atpaseTypes());
  if (step.id === "ox-energy-modes") items.push(...energyModes());
  if (step.id === "ox-maternal-mtdna") {
    items.push(energyComparison("父性ミトコンドリアとmtDNAの消失を比較する", ["講義の例", "時期", "観察された変化"], [
      ["哺乳類", "受精後", "ウシ・サルでは精子由来ミトコンドリアにユビキチンが見られた。マウスでは父性ミトコンドリアがオートファジーによって除去される。"],
      ["線虫", "受精後", "精子から入ったミトコンドリアや膜性小器官をオートファゴソームが取り囲み、リソソームで分解する。"],
      ["メダカ", "精子形成期と受精直後", "核様体が精子形成中に減る。受精後の精子由来ミトコンドリアでは、構造が残る間にmtDNAが検出されなくなる。"],
      ["ショウジョウバエ", "精子形成期", "EndoGに依存してmtDNAが減る。残った核様体は、精細胞が個別化する際に卵へ入る部分から除かれる。"],
    ]));
  }
  if (step.id === "ox-mitosome") {
    const note = element("p");
    note.append(externalLink("マイトソームの局在と鉄硫黄タンパク質の成熟を確認した原著", "https://www.nature.com/articles/nature01945"));
    items.push(note);
  }
  if (step.id === "urea-deficiency-findings") items.push(ureaFindingsTable(), ureaClinicalContext());
  if (step.id === "hgd-fah-disorders") items.push(aromaticFindingsTable());
  if (step.id === "lipo-particle") items.push(lipoproteinComposition());
  if (step.id === "mediator-class-switch") items.push(inflammationTimeline());
  if (step.id === "spla2-families") items.push(secretedPlaRoles(path));
  if (step.id === "endocytosis-tfr-fate" || step.id === "endocytosis-ldlr-fate") {
    const isIron = step.id === "endocytosis-tfr-fate";
    const pathway = element("a", isIron ? "細胞への鉄の取り込みを追う" : "LDLからのコレステロールの取り込みを追う");
    pathway.href = isIron ? "#cellular-iron" : "#sterol-homeostasis";
    items.push(pathway);
  }
  if (step.id === "insulin-maturation") {
    const processing = element("a", "インスリンの成熟を切断位置と構造式から追う");
    processing.href = "#insulin-processing";
    items.push(processing);
  }
  if (path.id === "chol" && step.id === "concept-15") {
    const particles = element("a", "血漿リポタンパク質と輸送経路を見る");
    particles.href = "#lipoprotein-transport";
    items.push(particles);
  }
  if (path.id === "chol" && step.id === "R01463-14") {
    const bile = element("a","胆汁酸の合成と腸肝循環を見る");
    bile.href = "#bile-acids";
    items.push(bile);
  }
  if (path.id === "chol" && step.id === "R02082-3") {
    const index = path.steps.findIndex(item => item.id === "chol-statins");
    const statins = element("a","講義のスタチン5種を構造式で比べる");
    statins.href = "#" + stageRoute(path,index);
    items.push(statins);
  }
  if (step.id === "peroxidation" || step.id === "ferro-enzyme-vs-auto") {
    const autoxidation = element("a","リノール酸の自動酸化を構造式で見る");
    autoxidation.href = "#lipid-autoxidation";
    items.push(autoxidation);
  }
  if (step.id === "gsh-supply") {
    const synthesis = element("a","グルタチオンの合成と再生回路を見る");
    synthesis.href = "#glutathione-cycle";
    items.push(synthesis);
    const sulfur = element("a","ホモシステインからシステインが生じる経路を見る");
    sulfur.href = "#folate-sulfur";
    items.push(sulfur);
  }
  if (step.id === "ferro-control") items.push(ferroControlTable(path));
  if (ferroControlTargets[step.id]) {
    const list = element("ul", "", "refs");
    const overview = element("a","誘導剤・抑制剤の作用点一覧");
    overview.href = "#ferroptosis/ferro-control";
    for (const id of ferroControlTargets[step.id]) {
      const index = path.steps.findIndex(item => item.id === id);
      const link = element("a",path.steps[index].title);
      link.href = "#" + stageRoute(path,index);
      const item = element("li");
      item.append(link);
      list.append(item);
    }
    items.push(overview, list);
  }
  if (ferroControlRefs[step.id]) {
    const refs = element("ul","","refs");
    for (const [label, url] of ferroControlRefs[step.id]) {
      const item = element("li");
      item.append(externalLink(label, url));
      refs.append(item);
    }
    items.push(refs);
  }
  if (step.id === "ferro-sterols") {
    const maturation = element("a","スクアレンから7-DHC・7-DHDへ至る分岐を見る");
    maturation.href = "#sterol-maturation";
    items.push(maturation);
    const source = element("p");
    source.append(externalLink("スクアレンを蓄積するリンパ腫細胞での実験","https://www.nature.com/articles/s41586-019-0945-5"));
    items.push(source);
  }
  if (path.id === "chol" && step.id === "concept-13") {
    const branches = element("a", "スクアレンからステロールへの分岐を構造式で見る");
    branches.href = "#sterol-maturation";
    items.push(branches);
  }
  const courseRecords = mechanismRecords(step, true);
  const courseView = courseRecords.length ? mechanismView(step, courseRecords, false) : null;
  if (courseView) items.push(courseView.content);
  if (step.id === "neo-glycerol-balance") {
    const steps = element("ol");
    for (const [id, title] of [
      ["R00847-5", "グリセロールキナーゼ"],
      ["R00842-6", "グリセロール3-リン酸デヒドロゲナーゼ"],
      ["neo-tpi", "トリオースリン酸イソメラーゼ（DHAPとGAP）"],
      ["neo-aldolase", "アルドラーゼ（DHAPとGAPの縮合）"],
      ["R00762-3", "フルクトース1,6-ビスホスファターゼ"],
      ["neo-pgi", "ホスホグルコースイソメラーゼ"],
      ["R00303-4", "グルコース6-ホスファターゼ"],
    ]) {
      const row = element("li");
      const link = element("a", title);
      link.href = "#neo/" + id + "/advanced";
      row.append(link);
      steps.append(row);
    }
    items.push(element("h3", "収支を構成する反応の機構"), steps);
  }
  const notes = annotationDisclosure();
  if (step.reaction) {
    notes.append(element("p", "反応式・構造はKEGG登録表記。生理的なプロトン化状態は条件に依存する。照合結果 " + step.audit + "。" + (step.representation || ""), "subtle"));
    const meta = element("ul", "", "refs");
    const source = element("li");
    source.append(externalLink(`反応式の出典 · KEGG ${step.reaction}`, "https://www.kegg.jp/entry/" + step.reaction));
    meta.append(source);
    const records = new Map((step.mechanisms || []).map((record) => [record.id, record]));
    records.forEach((record) => {
      const entry = element("li");
      entry.append(externalLink((record.provider ? "機構の出典 · " : "素反応図 · M-CSA " + record.id + " · ") + record.name +
        (record.uniprot ? " · " + record.uniprot : ""), record.url));
      meta.append(entry);
    });
    if (records.size) {
      notes.append(element("p", "出典ごとの生物種・アイソザイム・反応方向は、機構図の出典欄を参照する。", "subtle"));
    }
    notes.append(meta);
  } else if (step.substrates) {
    notes.append(element("p", "講義および原著の反応を、公開化合物データベースの構造で表示。照合結果 " + step.audit + "。", "subtle"));
  } else if (!isLectureReview(path.id, stageRoute(path, index))) {
    notes.append(element("p", "講義の概念図・経路概要。個々の素反応や輸送量は参照スライドに従う。", "subtle"));
  }
  if (primarySources[step.title]) {
    const [label, url] = primarySources[step.title];
    const primary = element("p");
    primary.append(externalLink(label, url));
    notes.append(primary);
  }
  if (step.id === "cancer-pkm2") {
    const regulation = element("ul", "", "refs");
    for (const [change, url] of [
      ["Tyr105のリン酸化によって酵素活性が低下する", "https://pubmed.ncbi.nlm.nih.gov/19920251/"],
      ["Cys358の酸化によって酵素活性が低下する", "https://pubmed.ncbi.nlm.nih.gov/22052977/"],
      ["Lys305のアセチル化によって活性低下と分解が起こる", "https://pubmed.ncbi.nlm.nih.gov/21700219/"],
      ["リン酸化チロシンを含むペプチドが結合し、活性化因子のフルクトース1,6-ビスリン酸が外れる", "https://doi.org/10.1038/nature06667"],
    ]) {
      const row = element("li");
      row.append(externalLink(change, url));
      regulation.append(row);
    }
    items.push(regulation);
  }
  if (step.id === "splicing-snrnp-assembly") {
    const reference = element("p");
    reference.append(externalLink("講義で参照したRNAスプライシングのアニメーション",
      "https://dnalc.cshl.edu/resources/animations/rna-splicing.html"));
    items.push(reference);
  }
  if (step.id === "protein-production-and-secretion") {
    const topics = element("ul", "", "refs");
    for (const [route, label] of [
      ["protein-folding-and-observation/protein-folding-side-chains", "側鎖とタンパク質の高次構造"],
      ["protein-sorting/sorting-mitochondrion", "小胞体を経由せずに分配されるタンパク質"],
      ["vesicle-transport/vesicle-tether", "小胞が標的膜を選び、融合する仕組み"],
      ["protein-posttranslational-modifications", "代表的な翻訳後修飾"],
      ["er-protein-entry/er-unfolded-response", "小胞体ストレスへの応答"],
      ["endocytic-cargo-sorting", "エンドサイトーシスと受容体の行き先"],
    ]) {
      const link = element("a", label);
      link.href = "#" + route;
      const row = element("li");
      row.append(link);
      topics.append(row);
    }
    items.push(element("h3", "講義末の確認項目"), topics);
  }
  if (step.id === "cancer-2hg-effects") {
    const targets = element("ul", "", "refs");
    for (const id of ["cancer-tet2", "cancer-kdm4c", "cancer-phd-context"]) {
      const index = path.steps.findIndex((candidate) => candidate.id === id);
      const link = element("a", path.steps[index].title);
      link.href = "#" + stageRoute(path,index);
      const row = element("li");
      row.append(link);
      targets.append(row);
    }
    items.push(targets);
  }
  if (step.id === "cancer-phd-context") {
    const studies = element("ul", "", "refs");
    for (const [label, url] of [
      ["PHD2への阻害が弱い条件を測定した実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3090014/"],
      ["EGLNの活性が上がる条件を測定した実験", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3656605/"],
      ["非酵素的にできた2-オキソグルタル酸の寄与を調べた実験", "https://www.nature.com/articles/ncomms4423"],
    ]) {
      const row = element("li");
      row.append(externalLink(label, url));
      studies.append(row);
    }
    items.push(studies);
  }
  const related = relatedReactionDetails[step.id];
  const labs = path.id === "cancer" && step.id === "concept-1"
    ? [["yeast-carbon-respiration", "酵母の増殖曲線と炭素源を比較する"]]
    : reactionLabLinks[path.id + "/" + step.id] ?? reactionLabLinks[step.id];
  const links = (labs ?? []).map(([id, label]) => labStudyLink(id, label));
  if (related) links.unshift(pathwayStudyLink(...related));
  const relatedLinks = links.filter(Boolean);
  const relatedSection = window.studySearch.relatedStudySection(
    isAtlasSupplement(path, index) ? supplementRelatedLinks(relatedLinks) : relatedLinks, importanceData);
  if (relatedSection) items.push(relatedSection);
  const oxSlidePages = path.id === "ox" ? {
    "ox-yield": ["37", "40"], "concept-1": ["11-12", "44"], "concept-2": ["11-13"],
    "ox-chemiosmosis": ["16-24"], "concept-5": ["26-35", "37"],
    "ox-inhibitors": ["41", "47"], "ox-uncoupling": ["46-47"],
    "ox-atpase-types": ["51"], "ox-energy-modes": ["53-56"], "ox-mitosome": ["59"], "ox-maternal-mtdna": ["43"],
    "ox-mitochondrial-origin": ["58", "60"], "ox-introns-nuclear-origin": ["61"],
  }[step.id] : null;
  const enzymeSlidePages = path.id === "enzyme-kinetics" ? {
    "enzyme-catalysis-specificity": ["3"], "enzyme-ribozyme-examples": ["2"],
    "enzyme-steady-state": ["19-20"], "enzyme-rate-curve": ["21-22"], "enzyme-reciprocal-curve": ["22"], "enzyme-pfkl-sigmoid": ["23", "35"],
    "enzyme-cofactor-binding": ["7"], "enzyme-catalytic-effects": ["8"],
    "enzyme-nad-nadp": ["11-13"], "enzyme-fatty-acid-redox": ["14"], "enzyme-fad-redox": ["16"], "enzyme-coa-and-b12": ["17"],
  }[step.id] : null;
  const hbSlidePages = path.id === "hemoglobin-allostery" ? {
    "hb-heme-coordination": "25-26", "hb-saturation": "27-29", "hb-bohr": "30", "hb-bpg": "31", "hb-allosteric-models": "32-34",
  }[step.id] : null;
  const splicingSlidePages = path.id === "rna-splicing" ? {
    "splicing-site-recognition": "45", "splicing-snrnp-assembly": "49",
    "splicing-lariat": "44", "splicing-alternative": "46",
  }[step.id] : null;
  const glucoseRegulationPages = path.id === "control" ? {
    "insulin-hepatic": "5-6", "concept-3": "5-6",
    "glucose-nutrient-signal": "1-3,7-9", "glucokinase-sensing": "8-9",
    "yeast-glucose-sensing": "7-8", "plant-glucose-ein3": "8,11",
  }[step.id] : null;
  const diabetesSlidePages = path.id === "control" ? {
    "beta-pyruvate-paradox": "4-5", "beta-gck-threshold": "4",
    "beta-mitochondrial-secretion": "4-5", "beta-sulfonylurea-katp": "4-5",
    "insulin-irs-serine": "6", "leptin-appetite": "7",
  }[step.id] : null;
  const interorganSlidePages = path.id === "interorgan-metabolic-signals" ? ({
    "interorgan-beta-erk": "6,8",
    "interorgan-leptin-sensitivity": "7-8",
  }[step.id] || "8") : null;
  const diabetesPathologySlidePages = path.id === "diabetes-molecular-pathophysiology" ? {
    "diabetes-type-1-and-2": "1", "diabetes-chronic-complications": "1",
    "diabetes-insulin-molecule-defects": "2", "diabetes-insr-type-a-b": "4",
    "diabetes-hypoglycemia": "5", "diabetes-metabolic-syndrome": "6",
    "diabetes-beta-compensation": "6", "diabetes-adipokines": "7",
  }[step.id] : null;
  const membraneSlidePages = path.id === "membrane-protein-transport" ? {
    "bilayer-organization": "2", "bilayer-permeability": "3",
    "membrane-composition-by-organelle": "4", "membrane-lipid-class-shares": "5",
    "membrane-phospholipid-leaflets": "6", "membrane-lipid-translocases": "7",
    "membrane-lateral-domains": "8", "membrane-lipid-between-organelles": "9",
    "membrane-protein-association": "10", "membrane-lipid-anchors": "11",
    "membrane-carrier-coupling": "12", "membrane-lateral-diffusion": "13",
    "epithelial-membrane-polarity": "14", "intestine-glucose-transport": "15",
  }[step.id] : null;
  const lipidSignalSlidePages = path.id === "lipid-signaling-and-messengers" ? {
    "lipid-signal-compartments": "18", "lipid-inositol-positions": "19",
    "lipid-phospholipase-sites": "20", "lipid-plc-two-signals": "21",
    "lipid-pi3k-akt-response": "22-23", "lipid-pten-hydrolysis": "19,23",
    "lipid-extracellular-vesicles": "24", "lipid-mediator-concentration": "40-42",
  }[step.id] : null;
  const dnaSlidePages = {
    "dna-base-sugar-phosphate": "14,16-17",
    "dna-phosphodiester": "17",
    "dna-base-pairing": "18-20",
    "dna-helix-folding": "21,23-24",
    "dna-semi-conservative": "26-27",
    "dna-replication-licensing": "28-29,38,46-47",
    "dna-cycle-checkpoints": "29-32",
    "dna-polymerase-extension": "33-37",
    "dna-fork-strands": "38-40,42-43",
    "dna-okazaki-joining": "41",
    "dna-fork-topology": "44-45",
    "dna-end-replication": "48",
    "dna-telomerase-extension": "48-50",
    "dna-proofreading": "52",
    "dna-uracil-repair": "53",
    "dna-mismatch-repair": "56-57",
    "dna-lesion-repair": "54-55,58",
    "dna-double-strand-repair": "61-64",
    "dna-normal-tissue-mutations": "65",
  }[step.id];
  const lipidMediatorSlidePages = {
    "lipid-three-roles": "19-20",
    "lipid-mediator-drug-targets": "21",
    "hht-ulcer-research-context": "73-74",
    "lt-neutrophil-recruitment": "22-24",
    "ltb4-omega-oxidation": "26",
    "ltb4-omega-alcohol-oxidation": "26",
    "ltb4-omega-aldehyde-oxidation": "26",
    "sls-ltb4-catabolism": "25-26",
    "blt1-receptor-signaling": "32-33",
    "hht-keratinocyte-migration": "70",
  }[step.id];
  const eicosanoidLecturePages = {
    "aspirin-exacerbated-airway": "46",
    "lox-position-specificity": "47",
    "concept-1": "49",
    "cpla-isoform-domains": "51",
    "concept-6": "59",
  }[step.id];
  const transcriptionSlideRefs = {
    "transcription-mrna-organization": [{doc: 2, pages: "10-11"}],
    "rna-information-and-catalysis": [{doc: 2, pages: "23"}],
    "splicing-alternative": [{doc: 2, pages: "13,46"}],
    "splicing-snrnp-assembly": [{doc: 2, pages: "48-49"}],
    "splicing-mature-rna-to-cdna": [{doc: 2, pages: "22"}],
    "chromatin-fantom-tissue-promoters": [{doc: 2, pages: "65"}],
    "chromatin-sequence-prediction": [{doc: 2, pages: "71-72"}],
    "translation-ribosome-pdb-comparison": [{doc: 2, pages: "8"}],
    "translation-trna-shape": [{doc: 2, pages: "9"}, {doc: 3, pages: "18-19"}],
  }[step.id];
  const structuralSlideRefs = {
    "protein-structure-measurements": [{doc: 16, pages: "10-11,76"}],
    "protein-structure-records": [{doc: 16, pages: "94,102"}],
    "protein-cryo-refinement-computation": [{doc: 16, pages: "73"}, {doc: 16, pages: "69-72,74"}],
  }[step.id];
  const proteinTransportSlideRefs = {
    "protein-production-and-secretion": {doc: 4, pages: "5-6,64"},
    "er-transport-tracer": {doc: 4, pages: "29"},
    "vesicle-tether": {doc: 4, pages: "58,60"},
    "translation-ires-readouts": {doc: 3, pages: "43-44"},
  }[step.id];
  const cholesterolSlide = {
    "R01121-6": "25", "R00702-9": "25", "R02872-10": "25",
    "R02874-11": "28", "R01463-14": "17", "bile-cyp7a1": "17",
  }[step.id];
  const cholineSlideRefs = {
    "pc-pla1-lpc": [{doc: 19, pages: "17"}],
    "gpc-choline-recovery": [{doc: 19, pages: "52"}, {doc: 19, pages: "68"}],
    "choline-acetyltransferase": [{doc: 19, pages: "68"}],
    "pemt-methylation-one": [{doc: 19, pages: "68"}, {doc: 23, pages: "47"}],
    "pemt-methylation-two": [{doc: 19, pages: "68"}, {doc: 23, pages: "47"}],
    "pemt-methylation-three": [{doc: 19, pages: "68"}, {doc: 23, pages: "47"}],
  }[step.id];
  const glycerolShuttleRefs = ["R00842-gpd1", "g3p-outer-transport", "R08657-gpd2"].includes(step.id);
  const glycerolGluconeogenesisRefs = ["R00847-5", "R00842-6", "neo-glycerol-balance"].includes(step.id);
  const pyrimidineEndpoint = path.id === "base-degradation" && {
    "decay-msa-accoa": ["ヒトの培養細胞と肝組織の研究では、マロン酸セミアルデヒドは直接アセチルCoAへ変換された。", "ヒト組織での代謝実験", "https://pubmed.ncbi.nlm.nih.gov/6418146/"],
    "decay-mmsa-propcoa": ["ラット肝臓から精製した酵素の実験では、メチルマロン酸セミアルデヒドからプロピオニルCoAが生じた。", "ラット肝臓の精製酵素実験", "https://pubmed.ncbi.nlm.nih.gov/2768248/"],
  }[step.id];
  const pyrimidineDegradationSlide = path.id === "base-degradation" && [
    "decay-cmp-cyd", "decay-cyd-urd", "decay-ump-urd", "decay-dtmp-thd", "decay-urd-ura", "decay-thd-thy",
    "R00978-uracil", "R01415-thymine", "R02269-uracil", "R03055-thymine", "R00905-uracil", "R04666-thymine",
    "decay-ala-transam", "decay-baiba-transam", "decay-msa-accoa", "decay-mmsa-propcoa",
  ].includes(step.id);
  const slideRefs = structuralSlideRefs ? {refs: structuralSlideRefs}
    : cholesterolSlide ? {refs: [{doc: 14, pages: cholesterolSlide}]}
    : pyrimidineDegradationSlide ? {refs: [{doc: 22, pages: "68"}]}
    : ["R01769-xor1", "R02107-xor2"].includes(step.id) ? {refs: [{doc: 22, pages: "65"}, {doc: 22, pages: "67"}]}
    : ["bile-tauro", "bile-glyco"].includes(step.id) ? {refs: [{doc: 14, pages: "16"}, {doc: 14, pages: "18"}]}
    : ["bile-tauro-deconjugation", "bile-glyco-deconjugation"].includes(step.id) ? {refs: [{doc: 14, pages: "18"}, {doc: 14, pages: "16"}]}
    : ["R02250-pancreatic-tag", "R02688-pancreatic-dag"].includes(step.id) ? {refs: [{doc: 19, pages: "53"}]}
    : step.id === "R04559-9" ? {refs: [{doc: 22, pages: "30"}]}
    : step.id === "R01083-13" ? {refs: [{doc: 22, pages: "36"}]}
    : step.id === "R01083-cycle" ? {refs: [{doc: 22, pages: "70"}]}
    : ["cancer-aco-dehydration", "cancer-aco-hydration"].includes(step.id) ? {refs: [{doc: 30, pages: "14"}]}
    : step.id === "cancer-ser-shmt" ? {refs: [{doc: 30, pages: "12"}, {doc: 23, pages: "63"}]}
    : step.id === "small-aa-shmt" ? {refs: [{doc: 23, pages: "42"}, {doc: 23, pages: "59"}]}
    : ["R00945-7", "folate-serine"].includes(step.id) ? {refs: [{doc: 23, pages: "63"}, {doc: 23, pages: "59"}]}
    : ["R00355-got2", "R00355-got1"].includes(step.id) ? {refs: [{doc: 9, pages: "58"}]}
    : cholineSlideRefs ? {refs: cholineSlideRefs}
    : glycerolShuttleRefs ? {refs: [{doc: 9, pages: "58"}, {doc: 30, pages: "10"}]}
    : glycerolGluconeogenesisRefs ? {refs: [{doc: 5, pages: "43-46"}]}
    : step.id === "neo-lactate-oxidation" ? {refs: [{doc: 5, pages: "61"}, {doc: 9, pages: "32"}]}
    : step.id === "alanine-liver" ? {refs: [{doc: 23, pages: "51-53"}]}
    : step.id === "R01056-5" ? {refs: [{doc: 8, pages: "1"}, {doc: 22, pages: "7-8"}]}
    : step.id === "R03991-5" ? {refs: [{doc: 11, pages: "34"}]}
    : step.id === "R01993-3" ? {refs: [{doc: 22, pages: "48"}]}
    : ["receptor-camp", "receptor-pka-glycogen"].includes(step.id) ? {refs: [{doc: 15, pages: "13"}]}
    : step.id === "receptor-gq-plc" ? {refs: [{doc: 15, pages: "14"}]}
    : step.id === "receptor-mapk-convergence" ? {refs: [{doc: 15, pages: "15"}]}
    : step.id === "receptor-rtk-tyrosine" ? {refs: [{doc: 15, pages: "5-6"}]}
    : ["receptor-insulin-irs", "receptor-pi3k"].includes(step.id) ? {refs: [{doc: 15, pages: "7"}]}
    : step.id === "receptor-tgfb-smad" ? {refs: [{doc: 15, pages: "8"}]}
    : step.id === "receptor-gpcr-gdp-exchange" ? {refs: [{doc: 15, pages: "9-12,16"}]}
    : step.id === "receptor-galpha-hydrolysis" ? {refs: [{doc: 15, pages: "12,15"}]}
    : step.id === "receptor-gs-gi" ? {refs: [{doc: 15, pages: "9,12-13"}]}
    : step.id === "R06050-4" ? {refs: [{doc: 9, pages: "33"}, {doc: 15, pages: "13"}]}
    : ["R00190-3", "R01132-1", "R01229-2"].includes(step.id) ? {refs: [{doc: 22, pages: "63"}]}
    : transcriptionSlideRefs ? {refs: transcriptionSlideRefs}
    : proteinTransportSlideRefs ? {refs: [proteinTransportSlideRefs]}
    : step.id === "protein-folding-side-chains" ? {refs: [{doc: 4, pages: "7"}, {doc: 23, pages: "3-4"}]}
    : step.id === "nutrient-protein-turnover" ? {refs: [{doc: 5, pages: "35-36"}, {doc: 23, pages: "2"}]}
    : step.id === "nutrient-essential-amino-acids" ? {refs: [{doc: 5, pages: "32-34"}, {doc: 23, pages: "4"}]}
    : step.id === "sterol-oxidized-ldl" ? {refs: [{doc: 14, pages: "2-5,47-50"}]}
    : path.id === "plant-microbial-amino-acid-synthesis" ? {refs: [{doc: 23, pages: {
      "plant-aa-aspartate-and-pyruvate": "64", "plant-aa-chorismate-and-prpp": "65",
      "nitrogenase-fixes-dinitrogen": "66", "nitrogen-assimilation-glutamate": "66",
    }[step.id]}]}
    : step.id === "lipid-signal-compartments" ? {refs: [{doc: 13, pages: "18"}, {doc: 18, pages: "3"}]}
    : step.id === "lipid-phospholipase-sites" ? {refs: [{doc: 13, pages: "20"}, {doc: 18, pages: "50"}]}
    : step.id === "cpla-alpha-pathology" ? {refs: [{doc: 18, pages: "2"}, {doc: 18, pages: "57-58"}]}
    : eicosanoidLecturePages && ["mediator", "lipoxins", "cytosolic-pla2"].includes(path.id)
      ? {refs: [{doc: 18, pages: eicosanoidLecturePages}]}
    : lipidMediatorSlidePages ? {refs: [{doc: 15, pages: lipidMediatorSlidePages}]}
    : path.id === "trna-aminoacylation"
    ? {refs: step.id === "trna-recognition" ? [{doc: 3, pages: "21"}, {doc: 16, pages: "97"}]
      : [{doc: 3, pages: step.id === "ilers-val-edit" ? "22" : "20"}]}
    : step.id === "nutrient-carbon-hubs" ? {refs: [{doc: 5, pages: "12-16"}, {doc: 9, pages: "2-3"}, {doc: 10, pages: "2"}]}
    : step.id === "nutrient-energy-capture" ? {refs: [{doc: 5, pages: "2,4"}, {doc: 9, pages: "3"}, {doc: 10, pages: "2"}]}
    : step.id === "gag-tissue-comparison" ? {refs: [{doc: 35, pages: "9"}, {doc: 35, pages: "45-46"}, {doc: 35, pages: "48"}]}
    : path.id === "metabolic-overview" ? {refs: [{doc: 5, pages: {
      "nutrient-carbon-direction": "13,15-16,31", "nutrient-metabolome": "14-16",
    }[step.id]}]}
    : path.id === "human-nutrition-evidence" ? {refs: ({
      "nutrition-gi-prospective": [{doc: 32, pages: "51"}, {doc: 32, pages: "53"}],
      "nutrition-gi-validity": [{doc: 32, pages: "52"}, {doc: 32, pages: "54"}],
    }[step.id] || [{doc: 32, pages: {
      "nutrition-food-to-metabolism": "6-9,17", "nutrition-chocolate-designs": "2-3,10-11",
      "nutrition-diet-health": "14-17", "nutrition-japan-diet": "19-20,22-24",
      "nutrition-usual-intake": "21,27,34-36", "nutrition-intake-error": "26-38",
      "nutrition-mdhq-summary": "39-42", "nutrition-dietary-gi": "49-50",
    }[step.id]}])}
    : path.id === "matrix-and-cell-adhesion" ? {refs: [{doc: 35, pages: {
      "ecm-matrix-materials": "2-7,10-13,33-36", "ecm-collagen-support": "24-25,27-28",
      "ecm-basement-membrane": "55-56,58-60", "ecm-anchorage": "61-64",
      "ecm-integrin-signaling": "63-64,68-74", "ecm-junction-types": "70-71,81,87",
      "ecm-ncam": "71,85", "ecm-selectin-rolling": "71,86",
    }[step.id]}]}
    : path.id === "tgfb-tissue-response" ? {refs: [{doc: 35, pages: {
      "tgfb-smad-outputs": "89", "tgfb-epithelial-transition": "90-91",
      "tgfb-partial-endomt": "101", "tgfb-regulatory-t-cells": "109-112",
      "tgfb-t-cell-fates": "113", "tgfb-tumor-environment": "115",
    }[step.id]}]}
    : path.id === "autophagy-disease-and-degradation" ? {refs: ({
      "autophagy-study-models": [{doc: 27, pages: "11,22-25,27-31"}],
      "autophagy-lc3-lipidation": [{doc: 27, pages: "32,49-52"}],
      "autophagy-inherited-disorders": [{doc: 27, pages: "53"}],
      "autophagy-neural-aggregates": [{doc: 27, pages: "56"}],
      "autophagy-therapeutic-hypotheses": [{doc: 27, pages: "55-56"}],
      "autophagy-restored-neural-function": [{doc: 27, pages: "58-63"}],
      "proteasome-bortezomib": [{doc: 26, pages: "41-42"}],
      "targeted-degradation-e3": [{doc: 26, pages: "43-46"}, {doc: 27, pages: "57"}],
      "targeted-degrader-development": [{doc: 26, pages: "43,47-48"}],
      "targeted-degradation-lysosome": [{doc: 27, pages: "57"}],
      "autophagy-turnover-across-tissues": [{doc: 27, pages: "77-78,83"}],
    }[step.id] ?? [])}
    : path.id === "gpcr-structure-and-pharmacology" ? {refs: [{doc: 17, pages: {
      "gpcr-signaling-modes": "2-4", "gpcr-structure-history": "5-6,22-24", "gpcr-family-architecture": "7-9",
      "gpcr-nucleotide-cycle": "10", "gpcr-effector-branches": "11", "gpcr-desensitization": "12",
      "gpcr-disease-drug-targets": "13-16", "gpcr-ligand-pharmacology": "17", "gpcr-structure-guided-discovery": "18-19",
      "gpcr-map-model-views": "20-24", "gpcr-tt-oad2": "62",
    }[step.id]}]}
    : path.id === "single-cell-disease-omics" ? {refs: [{doc: 28, pages: {
      "cellomics-qtl": "32-36", "cellomics-splicing-twas": "37-38", "cellomics-protein-qtl": "39-42",
      "cellomics-resolution": "44-48", "cellomics-multimodal": "49-52", "cellomics-dynamics": "53-55,59",
      "cellomics-projection": "56-58", "cellomics-x-escape": "60-61", "cellomics-mosaic-blood": "62",
      "cellomics-immune-outcomes": "63-65", "cellomics-clonal-projection": "66-70", "cellomics-spatial": "71-72",
    }[step.id]}]}
    : step.id === "omics-study-scale" ? {refs: [{doc: 28, pages: "2-6"}, {doc: 7, pages: "57"}]}
    : path.id === "multiomics-disease-networks" ? {refs: [{doc: 28, pages: {
      "omics-study-scale": "2-6", "omics-layers": "8-9", "omics-enrichment": "10-11", "omics-immunophenotype": "12",
      "omics-genetic-models": "13-15", "omics-gut-observation": "18-22", "omics-reference-catalogue": "23-26",
      "omics-proteoforms": "27-28", "omics-proximity-assay": "29-30",
    }[step.id]}]}
    : step.id === "druggen-prioritization" ? {refs: [{doc: 29, pages: "2"}, {doc: 29, pages: "10-13"}]}
    : path.id === "genomics-risk-interpretation" ? {refs: [{doc: 29, pages: {
      "riskgen-score": "27-31", "riskgen-stratification": "32-33", "riskgen-transfer": "34-40", "riskgen-return": "41-42",
      "riskgen-longitudinal": "43-48", "riskgen-ml-input": "50-54", "riskgen-regulatory": "55",
      "riskgen-hla": "56-59,62-63", "riskgen-repertoire": "60-61", "riskgen-cell-tokens": "64-66",
    }[step.id]}]}
    : step.id === "druggen-xdh" ? {refs: [{doc: 29, pages: "5"}, {doc: 22, pages: "69"}]}
    : path.id === "genomics-drug-discovery" ? {refs: [{doc: 29, pages: {
      "druggen-discovery-stages": "4,6", "druggen-pcsk9": "5,7", "druggen-xdh": "5",
      "druggen-genetic-evidence": "7-9", "druggen-prioritization": "10-13",
      "druggen-validation": "14", "druggen-detection": "15", "druggen-biobanks": "16-19", "druggen-precision": "21-26",
    }[step.id]}]}
    : path.id === "population-genome-analysis" ? {refs: [{doc: 24, pages: {
      "popgen-wgs": "21-28", "popgen-variants-hapmap": "29-31", "popgen-long-reads": "32-36",
      "popgen-genotype-counts": "38-40", "popgen-hardy-weinberg": "41-45", "popgen-frequency-spectrum": "46",
      "popgen-drift-selection": "47-49", "popgen-ancestry-history": "50", "popgen-genomic-signals": "51-60",
      "popgen-risk-association": "62-69", "popgen-gwas-scale": "70-79",
    }[step.id]}]}
    : path.id === "genome-chromosomes" ? {refs: [{doc: 24, pages: {
      "genome-packaging": "3", "genome-b-dna": "4", "genome-doubling": "5-6", "genome-chr2-fusion": "7",
      "genome-chromosome-landmarks": "8-10", "genome-copy-count": "11", "genome-translocations": "12,19",
      "genome-family-linkage": "13", "genome-inheritance-patterns": "14-17", "genome-mtdna-population": "18",
    }[step.id]}]}
    : path.id === "dialysis-kidney-tumor" ? {refs: [{doc: 33, pages: {
      "ackd-dialysis-context": "75-76", "ackd-proximal-origin": "77-80", "ackd-met-signaling": "81-82",
      "ackd-somatic-clones": "83-85", "ackd-branching-model": "86",
    }[step.id]}]}
    : path.id === "cancer-genome-workflow" ? {refs: [{doc: 33, pages: {
      "cgw-profiling": "32-34", "cgw-todai-panel": "35-42,46", "cgw-top-reclassification": "42-43", "cgw-discordant-results": "44-45",
      "cgw-ccat-information": "47-56", "cgw-review-report": "57-59", "cgw-data-reuse": "60-65",
      "cgw-clinical-outcomes": "66-67",
      "cgw-ntrk-response": "68", "cgw-believe-basket": "69", "cgw-allbreak-basket": "70", "cgw-evidence-development": "71-74",
    }[step.id]}]}
    : path.id === "oncogenic-drivers" ? {refs: [{doc: 33, pages: {
      "driver-cancer-burden": "2,27", "driver-somatic-germline": "3-6", "driver-ras-gtp": "7", "driver-egfr-braf": "8-9",
      "driver-erbb2-amplification": "9", "driver-translocations": "10", "driver-eml4-alk": "11-14,18",
      "driver-alk-inhibitors": "19-21,25-26", "driver-alk-resistance": "22-24", "driver-fusion-across-tumors": "28-31",
    }[step.id]}]}
    : step.id === "lipid-epa-aa-structures" ? {refs: [{doc: 19, pages: "3-4"}]}
    : step.id === "lipid-epa-aa-populations" ? {refs: [{doc: 19, pages: "5-6"}, {doc: 19, pages: "7-8"}]}
    : path.id === "lipid-fates" ? {refs: [{doc: 11, pages: {
      "lipid-classification": "5-7", "lipid-compartment-branches": "11-14",
      "lipid-fatty-acid-shapes": "8,17-18,115", "lipid-dha-forms": "110-111,115",
      "lipid-membrane-roles": "9,135",
    }[step.id]}]}
    : step.id === "mediator-beyond-arachidonate" ? {refs: [{doc: 19, pages: "2"}]}
    : step.id === "mast-fceri-lat" ? {refs: [{doc: 7, pages: "38"}, {doc: 7, pages: "39"}, {doc: 7, pages: "41"}]}
    : step.id === "pnpla6-retinal-evidence" ? {refs: [{doc: 7, pages: "4-5"}]}
    : step.id === "nuc-read-pathway-map" ? {refs: [{doc: 22, pages: "2"}, {doc: 22, pages: "3"}]}
    : step.id === "nuc-adenine-phosphate-series" ? {refs: [{doc: 22, pages: "4-6"}]}
    : step.id === "nuc-hgprt-deficiency" ? {refs: [{doc: 22, pages: "2"}]}
    : step.id === "nuc-fdump-inhibition" ? {refs: [{doc: 22, pages: "58"}, {doc: 22, pages: "73"}]}
    : step.id === "nuc-dhfr-inhibition" ? {refs: [{doc: 22, pages: "59"}, {doc: 22, pages: "73"}]}
    : step.id === "nuc-purine-antimetabolites" ? {refs: [{doc: 22, pages: "73"}]}
    : step.id === "nuc-ara-nucleosides" ? {refs: [{doc: 22, pages: "73"}]}
    : step.id === "nuc-rna-polymerase-inhibitors" ? {refs: [{doc: 22, pages: "74"}]}
    : step.id === "nuc-zidovudine-chain-termination" ? {refs: [{doc: 22, pages: "73"}, {doc: 22, pages: "75"}]}
    : step.id === "nuc-art-targets" ? {refs: [{doc: 22, pages: "75"}]}
    : step.id === "pyr-orotic-aciduria" ? {refs: [{doc: 22, pages: "50"}, {doc: 22, pages: "72"}]}
    : step.id === "folate-sulfanilamide-competition" ? {refs: [{doc: 22, pages: "24-26"}]}
    : step.id === "purine-feedback-and-branching" ? {refs: [{doc: 22, pages: "43"}]}
    : step.id === "purine-prps-superactivity" || step.id === "nuc-aprt-deficiency" ? {refs: [{doc: 22, pages: "69"}]}
    : step.id === "cycle-net-fumarate" || step.id === "cycle-ampd1-deficiency" ? {refs: [{doc: 22, pages: "70"}]}
    : step.id === "pyr-leflunomide-dhodh" ? {refs: [{doc: 22, pages: "50"}]}
    : step.id === "pyr-orotate-growth-rescue" ? {refs: [{doc: 22, pages: "46"}]}
    : step.id === "pyr-regulation" ? {refs: [{doc: 22, pages: "54"}]}
    : step.id === "R01072-2" ? {refs: [{doc: 22, pages: "19-21"}]}
    : step.id === "R04144-3" ? {refs: [{doc: 22, pages: "19"}, {doc: 22, pages: "21"}, {doc: 22, pages: "15"}]}
    : step.id === "purine-amp-phosphorylation" || step.id === "purine-gmp-phosphorylation" ||
      step.id === "purine-gdp-phosphorylation" ? {refs: [{doc: 22, pages: "37"}, {doc: 22, pages: "42"}]}
    : step.id === "purine-adp-reduction" || step.id === "purine-gdp-reduction" ? {refs: [{doc: 22, pages: "38"}, {doc: 22, pages: "39"}]}
    : step.id === "purine-dadp-phosphorylation" || step.id === "purine-dgdp-phosphorylation" ? {refs: [{doc: 22, pages: "41"}, {doc: 22, pages: "42"}]}
    : step.id === "purine-glutamine-antagonists" ? {refs: [{doc: 22, pages: "19-21"}]}
    : step.id === "R04325-4" ? {refs: [{doc: 22, pages: "23"}, {doc: 22, pages: "15"}]}
    : step.id === "R04463-5" ? {refs: [{doc: 22, pages: "23"}, {doc: 22, pages: "28"}, {doc: 22, pages: "15"}]}
    : step.id === "R04208-6" ? {refs: [{doc: 22, pages: "28"}, {doc: 22, pages: "15"}]}
    : step.id === "R04209-7" ? {refs: [{doc: 22, pages: "28"}, {doc: 22, pages: "15"}, {doc: 22, pages: "30"}]}
    : step.id === "R04591-8" ? {refs: [{doc: 22, pages: "30"}, {doc: 22, pages: "15"}]}
    : step.id === "R04559-9" ? {refs: [{doc: 22, pages: "30"}, {doc: 22, pages: "15"}, {doc: 22, pages: "32"}]}
    : step.id === "R01086-4" ? {refs: [{doc: 23, pages: "17"}, {doc: 23, pages: "19"}, {doc: 23, pages: "24"}]}
    : step.id === "R00575-1" ? {refs: [{doc: 23, pages: "18"}, {doc: 22, pages: "47"}, {doc: 22, pages: "54"}]}
    : step.id === "R01130-14" || step.id === "R01231-15" ? {refs: [{doc: 22, pages: "35"}, {doc: 22, pages: "36"}]}
    : step.id === "R04560-10" ? {refs: [{doc: 22, pages: "32"}, {doc: 22, pages: "15"}]}
    : step.id === "R01127-11" ? {refs: [{doc: 22, pages: "34"}, {doc: 22, pages: "15"}]}
    : step.id === "R02018-5" ? {refs: [{doc: 22, pages: "39"}, {doc: 22, pages: "55"}]}
    : step.id === "nuc-cdp-reduction" ? {refs: [{doc: 22, pages: "55"}, {doc: 22, pages: "39"}]}
    : step.id === "nuc-cmp-phosphorylation" || step.id === "nuc-cdp-phosphorylation" ||
      step.id === "nuc-deoxycytidine-salvage" || step.id === "nuc-dcmp-phosphorylation" ||
      step.id === "nuc-dcmp-deamination" ? {refs: [{doc: 22, pages: "62"}, {doc: 22, pages: "55"}]}
    : step.id === "R00964-uck" || step.id === "R00513-uck" ? {refs: [{doc: 22, pages: "62"}]}
    : step.id === "R00158-7" || step.id === "R00156-8" ? {refs: [{doc: 22, pages: "51"}, {doc: 22, pages: "55"}]}
    : step.id === "R00573-9" ? {refs: [{doc: 22, pages: "52"}, {doc: 22, pages: "53"}]}
    : step.id === "nuc-dudp-phosphorylation" || step.id === "nuc-dutp-hydrolysis" ||
      step.id === "nuc-dtmp-phosphorylation" || step.id === "nuc-dtdp-phosphorylation" ||
      step.id === "nuc-dcdp-phosphorylation" ? {refs: [{doc: 22, pages: "55"}]}
    : step.id === "R02101-6" ? {refs: [{doc: 22, pages: "57"}, {doc: 22, pages: "56"}, {doc: 22, pages: "60"}]}
    : step.id === "nuc-thioredoxin-rnr" ? {refs: [{doc: 22, pages: "40"}]}
    : step.id === "nuc-methylxanthines" ? {refs: [{doc: 22, pages: "76"}]}
    : step.id === "nuc-camp-pde" ? {refs: [{doc: 22, pages: "76"}, {doc: 22, pages: "77"}]}
    : step.id === "nuc-autophagic-rna" ? {refs: [{doc: 22, pages: "80-82"}]}
    : step.id === "nuc-rna-phosphate-products" ? {refs: [{doc: 22, pages: "84-85"}]}
    : step.id === "nuc-rna-nucleobases" ? {refs: [{doc: 22, pages: "83"}]}
    : step.id === "er-tubule-network-dynamics" ? {refs: [{doc: 34, pages: "3-4"}]}
    : path.id === "er-protein-entry" ? {refs: path.refs.filter(ref => ref.doc === 4)}
    : path.id === "water-molecular-interactions" ? {refs: [{doc: 6, pages: {
      "water-cell-environments": "4-7", "water-dipole-hydration": "8-9",
      "water-hydrogen-bonds": "10-15", "water-hydrophobic-effect": "17-21,24",
      "water-amphipathic-bilayer": "22-24",
    }[step.id]}]}
    : path.id === "biomolecular-condensate-concepts" ? {refs: [{doc: 6, pages: {
      "condensate-membrane-comparison": "26-29,58-59", "condensate-observation-history": "32-33",
      "condensate-liquid-observation": "31,33,35-42", "condensate-protein-regions": "45-49,51",
      "condensate-environment-response": "52-56", "condensate-nuclear-locations": "58-61",
      "condensate-membrane-plane": "63-65", "condensate-membrane-wetting": "66-68",
      "condensate-material-states": "70-73,76-77", "condensate-posttranslational-control": "74-75,77",
    }[step.id]}]}
    : path.id === "proteolysis-regulatory-outcomes" ? {refs: [{doc: 26, pages: {
      "proteolysis-turnover-roles": "5-6,12,26",
      "proteolysis-turnover-measurements": "2,12-13",
      "proteolysis-discovery": "14-19",
      "proteolysis-chaperone-triage": "29",
      "proteolysis-er-stress-outcomes": "30",
      "proteolysis-er-associated-degradation": "30",
      "proteolysis-scf-g1s": "27",
      "proteolysis-apc-mitosis": "27",
      "proteolysis-mhc-i": "33-35",
      "proteolysis-mhc-ii": "33-35",
    }[step.id]}]}
    : splicingSlidePages ? {refs: [{doc: 2, pages: splicingSlidePages}]}
    : glucoseRegulationPages ? {refs: [
      {doc: 31, pages: glucoseRegulationPages}, ...path.refs.filter(ref => ref.doc !== 31),
    ]}
    : diabetesSlidePages ? {refs: [{doc: 25, pages: diabetesSlidePages}]}
    : interorganSlidePages ? {refs: [{doc: 25, pages: interorganSlidePages}]}
    : diabetesPathologySlidePages ? {refs: [{doc: 25, pages: diabetesPathologySlidePages}]}
    : membraneSlidePages ? {refs: [{doc: 13, pages: membraneSlidePages}]}
    : lipidSignalSlidePages ? {refs: [{doc: 13, pages: lipidSignalSlidePages}]}
    : dnaSlidePages ? {refs: [
      {doc: 1, pages: dnaSlidePages},
      ...(step.id === "dna-base-pairing" ? [{doc: 1, pages: "22"}] : []),
    ]}
    : step.id === "lplat-families" ? {refs: [{doc: 11, pages: "81,83-85,137,143"}]}
    : step.id === "lplat-tissue-phenotypes" ? {refs: [{doc: 11, pages: "97,108-109,112-114,116"}]}
    : step.id === "lplat-other-knockouts" ? {refs: [{doc: 11, pages: "128"}]}
    : path.id === "phospholipid-ethanolamine" ? {refs: [{doc: 11, pages: "82"}]}
    : ["folate-first-reduction", "folate-methenyl"].includes(step.id)
      ? {refs: [{doc: 23, pages: "46"}, {doc: 22, pages: "12"}]}
    : step.id === "folate-formyl" ? {refs: [{doc: 23, pages: "46"}, {doc: 22, pages: "12"}, {doc: 22, pages: "44"}]}
    : step.id === "folate-thf-reduction" ? {refs: [
      {doc: 23, pages: "46"}, {doc: 22, pages: "12"}, {doc: 22, pages: "57"}, {doc: 22, pages: "59"},
    ]}
    : step.id === "lplat8-dppc" ? {refs: [{doc: 11, pages: "117-121"}, {doc: 11, pages: "125-127"}]}
    : step.id === "sms-knockout-phenotypes" ? {refs: [{doc: 11, pages: "80"}]}
    : path.id === "gly" && step.id === "R01061-6" ? {refs: [{doc: 12, pages: "15"}, {doc: 9, pages: "17"}]}
    : path.id === "gly" && step.id === "R01518-8" ? {refs: [{doc: 9, pages: "19"}]}
    : path.id === "pdh" && step.id === "pdh-uptake-or-oxidation" ? {refs: [{doc: 9, pages: "53"}]}
    : path.id === "membrane" && ["R01281-6", "R02978-sphinganine", "R06517-dihydroceramide", "R06519-ceramide"].includes(step.id)
      ? {refs: [{doc: 11, pages: "78-79"}]}
    : path.id === "membrane" && ["R08969-sphingomyelin", "R02541-sphingomyelinase"].includes(step.id)
      ? {refs: [{doc: 11, pages: "77-79"}]}
    : path.id === "tca" && step.id === "R00709-4" ? {refs: [{doc: 9, pages: "48,50"}]}
    : path.id === "tca" && ["R01325-2", "R01900-3"].includes(step.id) ? {refs: [{doc: 9, pages: "48"}]}
    : path.id === "tca" && step.id === "R02164-7" ? {refs: [{doc: 9, pages: "48,50"}, {doc: 10, pages: "11-13"}]}
    : oxSlidePages ? {refs: [
      ...oxSlidePages.map(pages => ({doc: 10, pages})),
      ...(step.id === "concept-5" ? [{doc: 16, pages: "20"}] : []),
    ]}
    : enzymeSlidePages ? {refs: enzymeSlidePages.map(pages => ({doc: 12, pages}))}
    : hbSlidePages ? {refs: [{doc: 12, pages: hbSlidePages}]}
    : ["pc-choline-recycling", "cytosolic-pla2"].includes(path.id)
      ? {refs: path.refs.filter(ref => ref.doc !== 7)}
      : path.id === "nuc" ? {refs: path.refs.filter(ref => ref.doc !== 22 || ref.pages !== "2-6")}
      : path;
  if (step.id === "urea-deficiency-findings") {
    const source = element("p");
    source.append(externalLink("肝移植後の尿素産生の回復を報告した原著", "https://pubmed.ncbi.nlm.nih.gov/9724471/"));
    notes.append(source);
  }
  if (slideRefs.refs.length) notes.append(element("h3", "参照スライド"));
  if (["R00702-9", "R02872-10"].includes(step.id)) {
    notes.append(element("p", "講義の生合成図では、ファルネシル二リン酸からスクアレンへの変換を1本の矢印で示している。プレスクアレン二リン酸を経る2段階は発展内容である。"));
  }
  if (pyrimidineEndpoint) {
    const [finding, label, url] = pyrimidineEndpoint;
    const note = element("p", "資料22 p.68はこの枝の末端を「マロニルCoA」と表記している。" + finding + " サイトの反応式では、実験で確認された生成物と脱炭酸で外れる炭素を示す。");
    note.append(" ", externalLink(label, url));
    notes.append(note);
  }
  if (slideRefs.refs.length) notes.append(references(slideRefs));
  if (notes.children.length > 1) items.push(notes);
  const nav = element("div", "", "dialog-nav");
  for (const [delta, label] of [[-1, "前の項目"], [1, "次の項目"]]) {
    const button = element("button", label);
    button.disabled = !path.steps[index + delta];
    button.addEventListener("click", () => navigate(stageRoute(path, index + delta)));
    nav.append(button);
  }
  items.push(nav);
  return { items, views: [comparisonView, courseView].filter(Boolean) };
}

// The crop fractions refer to the original height, before the bibliography
// gained extra space at the bottom of the continuous figure.
const glycolysisCropReferenceHeight = 27575;
const glycolysisReviewHeight = 27655;
const glycolysisPanels = [
  [["グルコースへのリン酸基転移", .2514959202, .3000906618]],
  [["環の開裂とアノマー", .3000906618, .3552130553],
    ["異性化と再閉環", .3552130553, .4426110607]],
  [["フルクトースへのリン酸基転移", .4426110607, .4948322756]],
  [["アルドール開裂", .4948322756, .5247506800]],
  [["トリオースの異性化", .5247506800, .5847688123]],
  null,
  [["ホスホグリセリン酸キナーゼのリン酸基転移", .6730734361, .7243880326]],
  null,
  [["プロトンの引き抜き", .1999637353, .2208522212],
    ["脱離反応と金属イオン", .7590208522, .8255666364]],
  [["リン酸基転移とプロトン化", .8255666364, .8850407978]],
];

let reviewFigure;
function loadGlycolysisFigure() {
  reviewFigure ??= fetch("glycolysis-review.html?v=rdkit-mechanisms-20261209-aligned").then(async (response) => {
    if (!response.ok) throw new Error("解糖系の図が見つからない。");
    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
    const figure = doc.getElementById("figure");
    if (figure?.getAttribute("viewBox") !== `0 0 2400 ${glycolysisReviewHeight}`) {
      throw new Error("解糖系の図と切り出し位置を照合できなかった。");
    }
    return figure;
  }).catch((error) => {
    reviewFigure = null;
    throw error;
  });
  return reviewFigure;
}

function hasAdvanced(path, index) {
  return (path.id === "gly" && Boolean(glycolysisPanels[index])) ||
    mechanismRecords(path.steps[index], false).length > 0;
}

const sharedMechanismSources = {
  "lipid-inositol-positions": [
    "receptor-second-messengers/receptor-pi4k",
    "receptor-second-messengers/receptor-pip5k",
    "receptor-second-messengers/receptor-pi3k",
  ],
  "lipid-phospholipase-sites": [
    "lysophosphatidic-acid/pc-pla1-lpc",
    "cytosolic-pla2/cpla-alpha-aa",
    "endocannabinoid/plc-beta",
    "cytosolic-pla2/nape-pld-nae",
  ],
  "lipid-plc-two-signals": ["endocannabinoid/plc-beta"],
  "lipid-pi3k-akt-response": ["receptor-second-messengers/receptor-pi3k"],
  "R00256-5": ["glutamate-amino-acids/glu-aa-gls"],
  "R00177-8": ["folate-sulfur/folate-mat"],
};

function mechanismRecords(step, inLecture) {
  const shared = inLecture ? [] : (sharedMechanismSources[step.id] ?? []).flatMap(route => {
    const [pathId, stepId] = route.split("/");
    return byId.get(pathId).steps.find(source => source.id === stepId)?.mechanisms ?? [];
  });
  const matches = [...(step.mechanisms ?? []), ...shared].filter((record) =>
    (Boolean(record.inLecture) === inLecture || (!inLecture && record.alsoInAdvanced)) &&
    (record.panels?.length || record.image));
  return [...new Map(matches.map((record) => [record.id, record])).values()];
}

function mechanismOverview(step) {
  if (step.id === "R00209-1") {
    return element("p", "ピルビン酸デヒドロゲナーゼ複合体は、解糖系でできたピルビン酸をアセチルCoAに変え、クエン酸回路につなぐ。この反応でCO₂が放出され、NADHが生じる。", "mechanism-overview");
  }
  if (step.substrates?.length && step.products?.length) {
    return element("p", flowText(step), "mechanism-overview");
  }
  return element("p", step.explanation?.match(/^[^。]+。?/)?.[0] || "", "mechanism-overview");
}

function openAdvanced(path, index) {
  const step = path.steps[index];
  const records = mechanismRecords(step, false);
  const choices = path.id === "gly" ? glycolysisPanels[index] : null;
  const preview = choices ? element("div", "", "mechanism-preview") : null;
  if (preview) preview.append(element("p", "機構図を読み込み中"));
  const view = mechanismView(step, records, true, preview);
  if (step.id === "R13199-2") {
    const note = element("p", "遊離のグルコース6-リン酸では、α型とβ型が開環を介して相互変換する。酵母のホスホグルコースイソメラーゼを用いたNMR実験では、α-D-グルコース6-リン酸からβ-D-フルクトース6-リン酸への変換が優先された。");
    note.append(" ", externalLink("アノマーごとの変換を測定したNMR実験", "https://pubmed.ncbi.nlm.nih.gov/1730590/"));
    view.content.firstElementChild.after(note);
  }
  if (path.id === "gly") {
    const review = element("a", "解糖系の連続図と参考文献");
    review.href = "glycolysis-review.html";
    view.notes.append(review);
  }
  renderReaction(path, index, true, view.content);
  if (view.attach) stepZooms.push(view.attach());

  if (preview) {
    loadGlycolysisFigure().then((original) => {
      if (!preview.isConnected) return;
      // Adjacent parts already share the source SVG. Preserve them as one crop.
      const ranges = [];
      for (const [label, first, last] of choices) {
        const previous = ranges.at(-1);
        if (previous && Math.abs(previous.last - first) < .000001) {
          previous.last = last;
          previous.label += "・" + label;
        } else {
          ranges.push({label, first, last});
        }
      }
      const artwork = document.importNode(original, true);
      artwork.id = "glycolysis-mechanism-artwork";
      const svgNS = artwork.namespaceURI;
      const drawing = document.createElementNS(svgNS, "svg");
      drawing.setAttribute("role", "img");
      drawing.setAttribute("aria-label", ranges.map(({label}) => label).join("・"));
      const defs = document.createElementNS(svgNS, "defs");
      defs.append(artwork);
      drawing.append(defs);
      let offset = 0;
      for (const {first, last} of ranges) {
        const top = Math.round(first * glycolysisCropReferenceHeight);
        const height = Math.round(last * glycolysisCropReferenceHeight) - top;
        const clip = document.createElementNS(svgNS, "svg");
        clip.setAttribute("viewBox", `0 ${top} 2400 ${height}`);
        clip.setAttribute("width", "2400");
        clip.setAttribute("height", String(height));
        clip.setAttribute("y", String(offset));
        const use = document.createElementNS(svgNS, "use");
        use.setAttribute("href", "#glycolysis-mechanism-artwork");
        clip.append(use);
        drawing.append(clip);
        offset += height;
      }
      drawing.setAttribute("viewBox", `0 0 2400 ${offset}`);
      preview.replaceChildren(drawing);
    }).catch((error) => {
      if (preview.isConnected) preview.replaceChildren(element("p", error.message));
    });
  }
}

function mechanismView(step, records, advanced, preview = null) {
  const content = element("section", "", advanced ? "advanced-content" : "course-mechanism");
  content.append(advanced ? mechanismOverview(step) :
    element("h3", records.every(record => record.conceptDiagram) ? "講義の概念図" : "講義の反応機構図"));
  const notes = annotationDisclosure();
  if (advanced) notes.append(element("p", "発展 · 講義での取り扱い未確認の参考図", "subtle"));
  const figure = element("div", "", "mechanism-flow");
  if (preview) figure.append(preview);
  const cofactors = new Set();
  const artworkByRecord = records.map(record => {
    const panels = record.panels?.length ? record.panels : [{image: record.image}];
    return [record, panels.filter(panel => panel.image?.startsWith("mechanisms/authored-") && panel.image.endsWith(".svg"))];
  });
  const authoredCount = artworkByRecord.filter(([, panels]) => panels.length).length;
  for (const [record, authoredPanels] of artworkByRecord) {
    const label = record.label || record.name;
    for (const cofactor of record.cofactors || []) cofactors.add(cofactor);
    const proposals = new Map();
    for (const panel of authoredPanels) {
      const proposal = panel.proposal || 1;
      if (!proposals.has(proposal)) proposals.set(proposal, []);
      proposals.get(proposal).push(panel);
    }
    for (const [proposal, panels] of proposals) {
      const artwork = element("figure", "", "mechanism-artwork");
      if (authoredCount > 1 || proposals.size > 1) {
        artwork.append(element("figcaption", proposals.size > 1 ? label + " / 機構案 " + proposal : label));
      }
      for (const panel of panels) {
        const image = element("img");
        image.src = advanced && panel.image.startsWith("mechanisms/authored-")
          ? `${panel.image}?v=rdkit-mechanisms-20261209-aligned` : panel.image;
        image.alt = panel.title || (panel.step ? `${label} / ${panel.step}` : label);
        artwork.append(image);
      }
      figure.append(artwork);
    }
    const recordNotes = element("section");
    const source = element("p", "", "mechanism-source");
    source.append(externalLink(record.provider ? label : label + " · M-CSA " + record.id, record.url));
    if (record.provider) {
      for (const [title, url] of record.evidenceLinks || []) source.append(" · ", externalLink(title, url));
    } else {
      source.append(" · ", externalLink("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"));
      if (record.uniprot) source.append(" · 参照酵素 UniProt " + record.uniprot);
    }
    recordNotes.append(source, element("p", record.provider ||
      "M-CSAの参照酵素の機構案。講義の酵素と生物種、基質、条件が異なる場合がある。", "subtle"));
    if (record.limits) recordNotes.append(element("p", record.limits, "subtle"));
    for (const panel of record.panels || []) {
      if (panel.caption) recordNotes.append(element("p",
        panel.title ? panel.title + "。 " + panel.caption : panel.caption, "subtle mechanism-caption"));
    }
    notes.append(recordNotes);
  }

  const view = figure.childElementCount ? zoomable(figure, 780, {continuous: true, showControls: true}) : null;
  if (view) {
    content.append(view.panel);
  } else {
    if (step.substrates?.length && step.products?.length) content.append(equation(step));
    content.append(element("p", "作図済みの機構図は未収録。参照機構は「注釈・出典」から確認できる。", "subtle"));
  }
  if (cofactors.size) {
    const cofactorDetails = element("details", "", "mechanism-equation");
    const cofactorList = element("div", "", "molecule-list");
    cofactorList.append(...[...cofactors].map((compound) => molecule({compound, count: "1"})));
    cofactorDetails.append(element("summary", "補酵素の全体構造"), cofactorList);
    if (cofactors.has("C00248")) cofactorDetails.append(element("p",
      "リポイル腕の酸化型・還元型は、タンパク質部分を省いたリポアミドで示す。", "subtle"));
    content.append(cofactorDetails);
  }
  if (view && advanced && step.substrates && records.some(record => record.provider)) {
    const fullEquation = element("details", "", "mechanism-equation");
    fullEquation.append(element("summary", "反応式と分子の全体構造"), equation(step));
    content.append(fullEquation);
  }
  content.append(notes);
  return {content, notes, attach: view?.attach};
}

let courseSearchIndex;
let methodSearchIndex;
let labMethodsRequest;
let lastSearch = 0;

function loadLabMethods() {
  labMethodsRequest ??= fetch("lab/methods.json?v=exam-coverage")
    .then(response => {
      if (!response.ok) throw new Error("Could not load lab methods");
      return response.json();
    })
    .then(({ methods }) => methods)
    .catch(error => {
      labMethodsRequest = undefined;
      throw error;
    });
  return labMethodsRequest;
}

function loadMethodSearchIndex() {
  const { labRecord, labMethodScope, labMethodUrl } = window.studySearch;
  methodSearchIndex ??= loadLabMethods().then(methods => methods.map(method => ({
    id: method.id,
    record: labRecord(method),
    title: method.title,
    destination: { course: "実験手法", note: "顕微鏡の補足",
      reference: "講義の研究例・補足" }[labMethodScope(method.id)],
    select: () => {
      const destination = new URL(labMethodUrl(method.id), location.href);
      studyHistory.remember(destination, currentPageLabel());
      location.assign(destination);
    },
  }))).catch(() => {
    methodSearchIndex = undefined;
    return [];
  });
  return methodSearchIndex;
}

function buildCourseSearchIndex() {
  const { makeRecord } = window.studySearch;
  const records = [];
  const compounds = new Map();
  const mapNames = new Map();
  for (const [, id, label] of atlasNodes) {
    if (!mapNames.has(id)) mapNames.set(id, []);
    mapNames.get(id).push(label);
  }
  for (const [id, compound] of Object.entries(compoundCatalog)) {
    const record = makeRecord(id, [id, compound.name, names[id], ...(mapNames.get(id) ?? [])]);
    compounds.set(id, record);
    records.push({ record, title: names[id] || compound.name, destination: "代謝物の周辺図",
      select: () => navigate("compound/" + id) });
  }
  for (const path of data.pathways) {
    if (isLectureReview(path.id)) {
      const chapter = lectureChapters.get(path.id);
      if (!chapter) continue;
      const [title, , , sections, , introduction] = chapter;
      records.push({ record: makeRecord(path.id, [title, path.id], [introduction.replace(studyInlineLink, "$1")]), title,
        destination: "講義の復習", select: () => navigate(path.id) });
      for (const [id, topic, explanation] of sections) {
        const route = path.id + "/" + id;
        records.push({ record: makeRecord(id, [topic, title], [explanation.replace(studyInlineLink, "$1")]), title: topic,
          destination: title + " · 講義の復習", select: () => navigate(route) });
      }
      continue;
    }
    records.push({
      record: makeRecord(path.id, [path.title, path.id], [path.summary, path.location, path.group]),
      title: path.title, destination: isAtlasSupplement(path,-1) ? "発展" : "代謝経路図",
      select: () => navigate(isAtlasSupplement(path,-1) ? "advanced/"+path.id : atlasTopicRoute(path.id)),
    });
    for (const [i, step] of path.steps.entries()) {
      if (isLectureReview(path.id, stageRoute(path, i))) continue;
      const relatedCompounds = [...(step.substrates ?? []), ...(step.products ?? [])]
        .flatMap(term => compounds.get(term.compound)?.preferred ?? []);
      const mechanisms = (step.mechanisms ?? []).flatMap(record =>
        [record.name, record.label, record.uniprot, ...(record.cofactors ?? [])]);
      records.push({
        record: makeRecord(step.id, [step.title, step.id, step.reaction],
          [flowText(step), step.explanation, ...relatedCompounds, ...mechanisms]),
        title: step.title,
        destination: path.title + " · " + (isAtlasSupplement(path,i) ? "発展" : "反応詳細"),
        select: () => showStep(path, i, get("search")),
      });
    }
  }
  return records;
}

async function search() {
  const { tokens, score } = window.studySearch;
  const query = tokens(get("search").value);
  const matches = get("matches");
  const request = ++lastSearch;
  matches.replaceChildren();
  matches.hidden = !query.length;
  if (!query.length) return;
  courseSearchIndex ??= buildCourseSearchIndex();
  function best(index, limit) {
    return index.map(entry => ({ entry, score: score(entry.record, query) }))
      .filter(match => match.score).sort((a, b) => b.score - a.score).slice(0, limit);
  }
  function show(results) {
    matches.replaceChildren();
    for (const { entry } of results) {
      const button = element("button");
      button.type = "button";
      button.append(element("span", entry.title, "match-title"), element("span", entry.destination, "match-destination"));
      button.addEventListener("click", () => {
        lastSearch++;
        entry.select();
        get("search").value = "";
        matches.hidden = true;
      });
      matches.append(button);
    }
  }
  const course = best(courseSearchIndex, 26);
  show(course);
  const methods = best(await loadMethodSearchIndex(), 6);
  if (request !== lastSearch) return;
  if (methods.length) show([...course, ...methods].sort((a, b) => b.score - a.score));
  if (!matches.childElementCount) matches.append(element("p", "一致する項目がない。別の用語で検索する。"));
}

const atlasGroups = [
  ["sugar", "糖代謝", "解糖系"],
  ["energy", "エネルギー", "クエン酸回路"],
  ["lipid", "脂質代謝", "脂肪酸のβ酸化"],
  ["nitrogen", "窒素代謝", "尿素回路"],
  ["nucleic", "核酸代謝", "プリン新規合成"],
  ["regulation", "全身・制御", "血糖調節"],
];
const atlasGroupByLabel = new Map(atlasGroups.map(([id, label]) => [label, id]));
function drawAtlasGuide() {
  const guide = get("atlas-guide");
  get("atlas-frame-legend").replaceChildren(...atlasGroups.map(([group,label,example]) => {
    const entry = element("li");
    const sample = element("span",example);
    sample.dataset.atlasGroup = group;
    entry.append(sample,element("span",label));
    return entry;
  }));
  get("atlas-guide-compound").append(atlasCompoundMarkup({
    id:"C00022",label:"ピルビン酸",x:65,y:49,compact:true,linked:false,highlighted:true,
  }));
  const diagrams = {
    reaction:[["M5 20 H107","arrow"]],
    reversible:[["M9 20 H107","arrow"]],
    summary:[["M5 20 H141","arrow","atlas-summary-arrow"]],
    merge:[["M5 28 H107","arrow"],["M16 6 C44 6 44 28 74 28"]],
    branch:[["M5 28 H107","arrow"],["M42 28 C69 28 67 6 107 6","arrow"]],
    crossing:[["M5 27 H47 A9 9 0 0 1 65 27 H107","arrow"],["M56 3 V14 M56 22 V37","arrow"]],
    signal:[["M27 10 H107","arrow","atlas-cell-signal"],["M27 29 H107","stop","atlas-cell-inhibit"]],
  };
  for (const example of guide.querySelectorAll("[data-guide-flow]")) {
    const type = example.dataset.guideFlow;
    const diagram = svgElement("svg",{viewBox:type === "summary" ? "0 0 150 40" : "0 0 116 40","aria-hidden":"true"});
    const defs = svgElement("defs",{});
    const markers = [["arrow","M0 0 9 4 0 8Z"]];
    if (type === "signal") markers.push(["stop","M6 0 H8 V8 H6Z"]);
    for (const [name,shape] of markers) {
      const marker = svgElement("marker",{id:`atlas-guide-${type}-${name}`,viewBox:"0 0 9 8",
        refX:8,refY:4,markerWidth:6,markerHeight:5,orient:"auto-start-reverse"});
      marker.append(svgElement("path",{d:shape,fill:type === "signal" ? "#255e5d" : "#252525"}));
      defs.append(marker);
    }
    diagram.append(defs);
    for (const [d,end,className] of diagrams[type]) {
      const line = svgElement("path",{d,class:`atlas-core-arrow ${className || ""}`});
      if (end) line.setAttribute("marker-end",`url(#atlas-guide-${type}-${end})`);
      if (type === "reversible") line.setAttribute("marker-start","url(#atlas-guide-reversible-arrow)");
      diagram.append(line);
    }
    if (type === "signal") for (const [label,y] of [["Gαs",14],["Gαi",33]]) {
      const text = svgElement("text",{x:1,y});
      text.textContent = label;
      diagram.append(text);
    }
    if (type === "summary") {
      const overlay = element("span","","atlas-guide-summary-line");
      overlay.append(diagram,example.querySelector(".atlas-pathway-label"));
      example.prepend(overlay);
    } else {
      example.prepend(diagram);
    }
  }
}
drawAtlasGuide();
const atlasTopicTitles = {
  glycogen:"グリコーゲンの合成と分解", aa:"アミノ基転移と脱アミノ",
  control:"摂食・絶食時の血糖調節", "adipocyte-lipolysis":"脂肪動員",
  beta:"脂肪酸のβ酸化", mediator:"アラキドン酸カスケード",
  nuc:"デオキシリボヌクレオチド合成", cancer:"ワールブルグ効果と変異IDH",
  "steroid-hormones":"ステロイドホルモン",
};
const atlasTopicTitle = path => atlasTopicTitles[path.id] || path.title;
const atlasLectureNumber = path => path.refs?.[0]?.doc ?? Infinity;
const atlasTopicRoute = id => circularPathIds.has(id) || additionalStudySteps.has(id) ? id : "map/" + id;
const atlasLectureTopics = [...atlasExamPathways].sort((a,b) =>
  atlasLectureNumber(a) - atlasLectureNumber(b));
const atlasCore = new Map(atlasMapNodes.map((node) => [node[0], node]));
const reactionRecords = new Map(data.pathways.flatMap(path => path.steps
  .map((step, index) => [stageRoute(path, index), { path, step }])));
const reactionTargetSelector = "[data-atlas-route], [data-reaction-route]";
const atlasReactionNotes = {
  "ppp/R02736-2": "グルコース6-リン酸を酸化してラクトンを作り、NADP⁺をNADPHに還元する。",
  "ppp/R01528-4": "6-ホスホグルコン酸からCO₂が外れ、リブロース5-リン酸とNADPHができる。",
  "ppp/R01641-7": "キシルロース5-Pが炭素2個を渡してGAPになり、リボース5-Pは受け取ってセドヘプツロース7-Pになる。",
  "ppp/R08575-8": "セドヘプツロース7-Pが炭素3個を渡してエリトロース4-Pになり、GAPは受け取ってフルクトース6-Pになる。",
  "ppp/R01067-9": "キシルロース5-Pからエリトロース4-Pへ炭素2個が移り、GAPとフルクトース6-Pができる。",
  "gly/R01068-4": "フルクトース1,6-ビスリン酸を切ると、橙の炭素3個はDHAP、青緑の炭素3個はGAPになる。",
  "neo/neo-aldolase": "橙で示したDHAPと青緑で示したGAPをつなぎ、炭素6個のフルクトース1,6-ビスリン酸を作る。",
};

function atlasItemStars(id) {
  return importanceData[id]?.studyStars ?? lectureChapters.get(id)?.[1];
}

function markAtlasStudyItem(item, ...paths) {
  item.dataset.atlasStudyPaths = [...new Set(paths)].join(" ");
  setStudyStars(item, ...paths.map(atlasItemStars));
}

function showAtlasImportance() {
  const headingItems = new Map();
  for (const badge of document.querySelectorAll("[data-related-priority], [data-heading-priority]")) {
    const id = badge.dataset.headingPriority || badge.dataset.relatedPriority;
    const stars = atlasItemStars(id);
    if (stars == null) continue;
    badge.textContent = "★" + stars;
    badge.dataset.stars = stars;
    const description = (lectureChapters.has(id) ? "講義" : "経路") + "の学習優先度 " + stars + "つ星";
    if (badge instanceof HTMLElement) badge.title = description;
    badge.setAttribute("aria-label",description);
    const item = badge.closest("li, a, .atlas-related-item, .atlas-rated-label") ?? badge.parentElement;
    if (!headingItems.has(item)) headingItems.set(item, []);
    headingItems.get(item).push(stars);
  }
  for (const [item, stars] of headingItems) setStudyStars(item, ...stars);
  for (const group of get("diagram").querySelectorAll(".atlas-related")) {
    setStudyGroupHeading(group.querySelector(".atlas-related-heading"), group.querySelectorAll(".atlas-related-item"));
  }
  for (const item of get("diagram").querySelectorAll("[data-atlas-study-paths]")) {
    setStudyStars(item, ...item.dataset.atlasStudyPaths.split(" ").map(atlasItemStars));
  }
  for (const frame of get("diagram").querySelectorAll("[data-topic-frame]")) {
    const id = frame.dataset.topicFrame;
    setStudyStars(frame, atlasItemStars(id), id === "gly" ? atlasItemStars("neo") : undefined);
  }
  positionAtlasRatedLabels();
  document.fonts?.ready.then(positionAtlasRatedLabels);
}

function atlasCompoundId(id) {
  return atlasPool.get(id) || id;
}

const atlasCell = {width:342,height:232};
const atlasVerticalReactionPort = 44;
const atlasReverseSteps = {
  "neo/neo-enolase":"gly/R00658-9",
  "neo/neo-pgam":"gly/R01518-8",
  "neo/neo-pgk":"gly/R01512-7",
  "neo/neo-gapdh":"gly/R01061-6",
  "neo/neo-tpi":"gly/R01015-5",
  "neo/neo-aldolase":"gly/R01068-4",
  "neo/neo-pgi":"gly/R13199-2",
};
const atlasShuttleCompartments = {
  "R00342-mdh1":"細胞質", "R00355-got1":"細胞質", "R00842-gpd1":"細胞質",
  "R00342-mdh2":"基質", "R00355-got2":"基質", "R08657-gpd2":"膜間腔側",
};
// Acetyl-CoA from β oxidation feeds liver ketogenesis in the matrix.
const atlasMatrixAcylPools = {
  beta:new Set(["C00024"]),
  ketone:new Set(["C00024","C00332","C00356"]),
};
// Show these participants at their reaction rather than routing a second
// compound lane alongside the main sequence.
const atlasLocalReactionPartners = {
  "glycogen/R00289-2": {inputs:["C00075"],outputs:[]},
  "glycogen/R06051-3": {inputs:["C00182"],outputs:["C00015"]},
  "glycogen/R06050-4": {inputs:[],outputs:["C00182"]},
  "membrane/R01321-5": {inputs:["C00307"],outputs:["C00055"]},
  "purine/R01072-2": {inputs:["C00064"],outputs:["C00025"]},
  "purine/R04325-4": {inputs:["C00234"],outputs:["C00101"]},
  "purine/R04560-10": {inputs:["C00234"],outputs:["C00101"]},
  "purine/R01231-15": {inputs:["C00064"],outputs:["C00025"]},
  "nuc/R01132-1": {inputs:["C00119"],outputs:[]},
  "nuc/R01229-2": {inputs:["C00119"],outputs:[]},
  "nuc/R00190-3": {inputs:["C00119"],outputs:[]},
  "cancer/cancer-gls": {inputs:[],outputs:["C00014"]},
  "cancer/cancer-glud": {inputs:[],outputs:["C00014"]},
  "base-degradation/R01863-pnp": {inputs:[],outputs:["C00620"]},
  "base-degradation/R01769-xor1": {inputs:[],outputs:["C00027"]},
  "base-degradation/R02107-xor2": {inputs:[],outputs:["C00027"]},
  "nuc/R02018-5": {inputs:["C00342"],outputs:["C00343"]},
  "nuc/R02101-6": {inputs:["C00143"],outputs:["C00415"]},
  "ketone/R01978-2": {inputs:["C00024"],outputs:[]},
  "ketone/R01360-3": {inputs:[],outputs:["C00024"]},
  "carnitine-shuttle/cpt1-palmitoylcarnitine": {inputs:["C00318"],outputs:[]},
  "carnitine-shuttle/cpt2-palmitoylcoa": {inputs:[],outputs:["C00318"]},
  "membrane/R00851-1": {inputs:["C00040"],outputs:[]},
  "membrane/R02241-2": {inputs:["C00040"],outputs:[]},
  "membrane/R02251-4": {inputs:["C00040"],outputs:[]},
  "pufa-n3/pufa-n3-elovl5": {inputs:["C00083"],outputs:[]},
  "pufa-n6/pufa-n6-elovl5": {inputs:["C00083"],outputs:[]},
  "beta/R03991-5": {inputs:[],outputs:["C02593"]},
};

function atlasConnections(reactions) {
  const edges = [];
  for (const reaction of reactions.values()) {
    if (reaction.core) continue;
    for (const [members,incoming] of [[reaction.from,true],[reaction.to,false]]) {
      for (const node of members) {
        const start = incoming ? node : reaction;
        const end = incoming ? reaction : node;
        edges.push({start,end,reaction,incoming});
      }
    }
  }
  return edges;
}

function atlasConnectionsCross(a,b) {
  const {start:p,end:q} = a;
  const {start:r,end:s} = b;
  if (p===r || p===s || q===r || q===s ||
      Math.max(p.x,q.x)<Math.min(r.x,s.x) || Math.max(r.x,s.x)<Math.min(p.x,q.x) ||
      Math.max(p.y,q.y)<Math.min(r.y,s.y) || Math.max(r.y,s.y)<Math.min(p.y,q.y)) return false;
  const side = (A,B,C) => (B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);
  return side(p,q,r)*side(p,q,s)<0 && side(r,s,p)*side(r,s,q)<0;
}

function refineAtlasPlacement(nodesBySize,connections,nearbySlots,moveSlot) {
  const candidates = new Map();
  connections.forEach((edge,index) => {
    for (const node of [edge.start,edge.end]) {
      if (!candidates.has(node)) candidates.set(node, []);
      candidates.get(node).push(index);
    }
  });
  function score(affected) {
    let crossings=0, distance=0, stretched=0, misalignment=0;
    for (const index of affected) {
      const a = connections[index];
      const dx = Math.abs(a.start.x-a.end.x);
      const dy = Math.abs(a.start.y-a.end.y);
      const span = Math.hypot(dx,dy);
      const excess = Math.max(0,span-atlasCell.width*2);
      distance += span;
      stretched += excess*excess/(atlasCell.width*2);
      misalignment += Math.min(dx,dy,90);
      connections.forEach((b,j) => {
        if (j === index || (j < index && affected.has(j))) return;
        if (atlasConnectionsCross(a,b)) crossings++;
      });
    }
    return crossings*atlasCell.width*2.5+distance+stretched+misalignment*.6;
  }
  function swap(a,b) {
    [a.x,b.x] = [b.x,a.x];
    [a.y,b.y] = [b.y,a.y];
  }
  for (let pass=0;pass<5;pass++) {
    let improved = false;
    for (const entries of nodesBySize.values()) {
      for (let i=0;i<entries.length;i++) {
        const first=entries[i];
        for (let j=i+1;j<entries.length;j++) {
          const second=entries[j];
          if (Math.abs(first.x-second.x)>atlasCell.width*3.1 ||
              Math.abs(first.y-second.y)>atlasCell.height*3.1) continue;
          const affected=new Set([...(candidates.get(first)||[]),...(candidates.get(second)||[])]);
          if (!affected.size) continue;
          const original=score(affected);
          swap(first,second);
          const candidate=score(affected);
          if (candidate>=original) {
            swap(first,second);
          } else {
            improved=true;
          }
        }
      }
    }
    for (const [node,incident] of candidates) {
      const slots = nearbySlots(node);
      if (!slots.length) continue;
      const affected = new Set(incident);
      const original = [node.x,node.y];
      let best = original;
      let minimum = score(affected);
      for (const position of slots) {
        [node.x,node.y] = position;
        const candidate = score(affected);
        if (candidate<minimum) {
          best = position;
          minimum = candidate;
        }
      }
      [node.x,node.y] = best;
      if (best !== original) {
        moveSlot(node,original,best);
        improved = true;
      }
    }
    if (!improved) break;
  }
}

function atlasNetwork({refine=true,repeatCompounds=true}={}) {
  const nodes = new Map();
  const reactions = new Map();
  const pathPoints = new Map();
  const coreReactions = new Map();
  const coreByKey = new Map(atlasMapNodes.map(([key,id,label,x,y]) =>
    [key,{key,label,x,y,id:atlasCompoundId(id),core:true}]));
  for (const node of coreByKey.values()) {
    if (node.id == null) continue;
    const key = nodes.has(node.id) ? node.id+"/core/"+node.key : node.id;
    nodes.set(key,node);
  }

  const rightOfCore = Math.ceil(width/atlasCell.width);
  const fields = {
    sugar:{min:-3,max:-1,row:0}, nitrogen:{min:-2,max:-1,row:10},
    fed:{min:-1,max:-1,row:0}, tumor:{min:-3,max:-1,row:0},
    energy:{min:0,max:6,row:Math.ceil(height/atlasCell.height)},
    nucleic:{min:rightOfCore,max:rightOfCore+1,row:0},
    lipid:{min:rightOfCore+5,max:rightOfCore+9,row:0},
    lipogenesis:{min:rightOfCore+11,max:rightOfCore+13,row:0},
    polyunsaturated:{min:20,max:20,row:0}, regulation:{min:-11,max:-9,row:0},
  };
  const stepPositions = new Map();
  const getNode = (id,compartment) => {
    const key = compartment ? id+"/"+compartment : id;
    if (!nodes.has(key)) {
      const name = termName({compound:id});
      nodes.set(key,{id,compartment,label:compartment ? name+"（"+compartment+"）" : name});
    }
    return nodes.get(key);
  };
  for (const [from, to, id, step, , x, y] of atlasMapEdges) {
    if (step == null) continue;
    const route = atlasRoute(id, step);
    if (route === id) continue;
    const matches = coreReactions.get(route) || [];
    matches.push({ from, to, x, y });
    coreReactions.set(route, matches);
  }
  for (const [alias,route] of Object.entries(atlasAminoAliases)) coreReactions.set(alias,coreReactions.get(route));
  const coreLeft = Math.max(-fields.tumor.min*atlasCell.width,...atlasCoreFrames.map(([,left]) => -left)) + 28;
  const coreNotes = new Map(atlasRelatedGroups.flatMap(({x,y,items}) =>
    items.filter(([,step]) => step != null)
      .map(([id,step]) => [atlasRoute(id,step),{x:x-185,y:y-16}])));
  const [nitrogenX,nitrogenY] = atlasUreaNitrogen.product;
  coreNotes.set(atlasUreaNitrogen.detail,{x:nitrogenX,y:nitrogenY});
  for (const [index,{uptake,stateRoute}] of atlasFedFastedRows.entries()) {
    const {x,top,height,gap} = atlasFedLayout;
    const y = top + index*(height+gap);
    if (uptake) coreNotes.set(uptake,{x:x+626,y:y+22});
    if (stateRoute) coreNotes.set(stateRoute,{x:x+51,y:y+35});
  }
  for (const [panel,routes] of [
    ["ketone",["ketone/R00238-1","ketone/R01978-2","ketone/R01360-3","ketone/R00410-6","ketone/ketolysis-thiolase"]],
    ["chol",["chol/R00238-1","chol/R01978-2","chol/concept-15"]],
    ["adipocyte-lipolysis",["adipocyte-lipolysis/adipose-hsl","adipocyte-lipolysis/adipose-mgl"]],
    ["cytosolic-pla2",["mediator/concept-1"]],
    ["prostanoids",["mediator/concept-4"]],
    ["leukotrienes",["mediator/concept-5","leukotrienes/5lox-oxygenation","leukotrienes/5lox-epoxidation",
      "leukotrienes/ltd4-formation","leukotrienes/lte4-formation"]],
  ]) {
    const [,left,top,right] = atlasCoreFrames.find(([id]) => id===panel);
    for (const route of routes) coreNotes.set(route,{x:(left+right)/2,y:top+100});
  }
  const studyOrder = ["gly","glycogen","neo","ppp","pdh","tca","urea","aa","control","cancer","ox","shuttles"];
  const figureOnlyRoutes = new Set(atlasSupplementFigures.flatMap(({id,arrows,links=[]}) => [
      ...arrows.map(([, , , ,route]) => route),
      ...links.map(([, , ,href]) => href.slice(1)),
    ].filter(route => route?.startsWith(id+"/"))));
  const order = [...studyOrder.filter(id => atlasExamSteps.has(id)).map(id => byId.get(id)),
    ...atlasExamPathways.filter(path => !studyOrder.includes(path.id))];
  for (const path of order) {
    if (pathDetailMaps.has(path.id) || ["sterol-homeostasis","lipoprotein-transport",
      "steroid-hormones","lipid-fates"].includes(path.id)) continue;
    const group = {control:"fed",cancer:"tumor",fa:"lipogenesis",
      "pufa-n3":"polyunsaturated","pufa-n6":"polyunsaturated"}[path.id] ||
      atlasGroupByLabel.get(path.group) || "regulation";
    const pathReactions = [];
    path.steps.forEach((step, index) => {
      if (!isAtlasExamStep(path,index)) return;
      const route = stageRoute(path, index);
      if (figureOnlyRoutes.has(route) && !coreReactions.has(route) && !coreNotes.has(route)) return;
      const shared = stepPositions.get(atlasReverseSteps[route]);
      if (shared?.reversible && step.reversible) {
        shared.routes.push(route);
        stepPositions.set(route,shared);
        pathReactions.push(shared);
        return;
      }
      const note = coreNotes.get(route);
      if (note) {
        stepPositions.set(route,{x:note.x+coreLeft,y:note.y,core:true});
        return;
      }
      const core = coreReactions.get(route);
      const inventory = terms => (terms || []).map(term => atlasCompoundId(term.compound))
        .filter(id => !atlasAmbient.has(id));
      const compartment = path.id === "shuttles" ? atlasShuttleCompartments[step.id] : undefined;
      const partners = atlasLocalReactionPartners[route];
      const backbone = (terms,side) => {
        const local = partners?.[side];
        const ids = inventory(terms).filter(id => !local?.includes(id));
        // AMP is the product on the principal purine synthesis sequence.
        if (route === "purine/R01083-13" && side === "outputs") return ids;
        // Carrier pairs participate locally in the exchange cycle. The
        // organic backbone identifies the compound passed to the next step.
        if (compartment && step.id.includes("-got")) {
          return atlasBackbone(ids.filter(id => id!=="C00025" && id!=="C00026"));
        }
        if (compartment && step.id.endsWith("-gpd2")) {
          return atlasBackbone(ids.filter(id => id!=="C00399" && id!=="C00390"));
        }
        return atlasBackbone(ids);
      };
      const incoming = backbone(step.substrates,"inputs");
      const outgoing = backbone(step.products,"outputs");
      if (incoming.length && outgoing.length) {
        const sideTerms = (terms,main) => terms.filter(term => {
          const id = atlasCompoundId(term.compound);
          return atlasShowPartner(path.id,id) && !main.includes(id);
        });
        const sideInputs = sideTerms(step.substrates,incoming);
        const sideOutputs = sideTerms(step.products,outgoing);
        const nodeFor = id => getNode(id, atlasMatrixAcylPools[path.id]?.has(id) ||
          (id==="C00154" && step.id==="cpt2-palmitoylcoa") ? "ミトコンドリア基質" : compartment);
        const from = incoming.map(nodeFor);
        const to = outgoing.map(nodeFor);
        const pools = [...from,...to].map(node => node.compartment);
        const signature = JSON.stringify([step.substrates, step.products, step.reversible || false, pools]);
        // Keep distinct enzymes and compartment-specific records selectable.
        // The same exact record can appear in several lecture pathways.
        const key = step.id?.startsWith("R") && step.reaction && !core
          ? JSON.stringify([step.reaction, step.title, signature]) : route;
        const reaction = reactions.get(key) || {
          route, group, label:atlasEnzymeNames[route] || atlasEnzymeNames[step.id] || step.title,
          reversible:step.reversible, from,to,
          sideInputs, sideOutputs, core, routes:[],
        };
        reaction.routes.push(route);
        reactions.set(key, reaction);
        stepPositions.set(route, reaction);
        pathReactions.push(reaction);
      } else if (core) {
        const {x,y} = core.find(point => point.x || point.y) || core[0];
        stepPositions.set(route,{x:x+coreLeft,y,core:true});
      }
    });
    pathPoints.set(path.id, pathReactions);
  }

  const {width:pitchX,height:pitchY} = atlasCell;
  const leftCoreFrames = atlasCoreFrames.filter(([,left]) => left < 0);
  const isCoreCell = (col,row) =>
    leftCoreFrames.some(([,left,top,right,bottom]) =>
      col*pitchX < right && (col+1)*pitchX > left &&
      row*pitchY < bottom && (row+1)*pitchY > top) ||
    (col>=0 && col<Math.ceil(width/pitchX) && row<Math.ceil(height/pitchY));
  const occupied = new Map();
  const cellKey = (col, row) => col + "," + row;
  const center = (col, row) => [coreLeft + col*pitchX + pitchX/2, row*pitchY + pitchY/2];
  const cell = (x, y) => [Math.floor((x-coreLeft)/pitchX), Math.max(0, Math.floor(y/pitchY))];

  for (const node of coreByKey.values()) node.x += coreLeft;

  let bottom = height;
  const fieldExtent = new Map();
  const placements = new Map();
  const fixedPositions = new Map();
  function place(entry,group,neighbors,rows=1,fixed,fixedY,fixedX) {
    const field = fields[group];
    const closestCol = value => Math.min(field.max,Math.max(field.min,value));
    const near = neighbors.filter(node => Number.isFinite(node.x));
    const [col, row] = near.length
      ? cell(near.reduce((sum, node) => sum + node.x, 0) / near.length,
        near.reduce((sum, node) => sum + node.y, 0) / near.length)
      : [(field.min+field.max)/2, field.row+1];
    let best = fixed;
    let cost = Infinity;
    const start = Math.max(field.row, row - 24);
    for (let r = start; !fixed && r <= Math.max(field.row+8,row+24,Math.ceil(bottom/pitchY)+1); r++) {
      for (let c=field.min; c<=field.max; c++) {
        // Leave a little room for vertical branches rather than forcing every
        // member to use the row of its nearest already-placed molecule.
        const distance = Math.abs(c-closestCol(col))*1.4 + Math.abs(r-row);
        if (distance >= cost) continue;
        let available = true;
        for (let offset = 0; offset < rows; offset++) {
          if (occupied.has(cellKey(c,r+offset)) || isCoreCell(c,r+offset)) {
            available = false;
            break;
          }
        }
        if (available) {
          best = [c,r];
          cost = distance;
        }
      }
    }
    const [c,r] = best;
    [entry.x, entry.y] = center(c,r);
    if (fixedY != null) entry.y = fixedY;
    if (fixedX != null) entry.x = fixedX;
    entry.rows = rows;
    entry.layoutGroup = group;
    if (fixed) fixedPositions.set(entry,{group,position:fixed,y:fixedY,x:fixedX});
    const category = [group,entry.id ? "compound" : "reaction",rows].join("/");
    if (!fixed) {
      if (!placements.has(category)) placements.set(category,[]);
      placements.get(category).push(entry);
      // Stagger neighboring ports within their cell so separate horizontal
      // and vertical wires do not collapse onto the same stroke.
      entry.x += ((c*23+r*17+1100)%11-5)*3;
      entry.y += ((c*19+r*23+1100)%11-5)*3;
    }
    const bounds = fieldExtent.get(group) || {min:c,max:c,top:r,bottom:r};
    bounds.min = Math.min(bounds.min,c);
    bounds.max = Math.max(bounds.max,c);
    bounds.top = Math.min(bounds.top,r);
    bounds.bottom = Math.max(bounds.bottom,r+rows);
    fieldExtent.set(group,bounds);
    for (let offset = 0; offset < rows; offset++) occupied.set(cellKey(c,r+offset), entry);
    bottom = Math.max(bottom, (r+rows)*pitchY);
  }

  for (const [group,lane,row,path,sequence,branches,previousRoute,axis,offsetX] of atlasStudyTracks) {
    const column = fields[group].min+lane;
    const ids = sequence.split(" ");
    const stages = ids.filter((_,index) => index%2)
      .map(id => stepPositions.get(path+"/"+id));
    const compounds = ids.filter((_,index) => index%2===0);
    const hasSequence = stages.every((stage,index) => !stage?.core &&
      stage?.from?.some(node => node.id===compounds[index]) &&
      stage.to?.some(node => node.id===compounds[index+1]));
    if (!hasSequence) continue;
    const previous = stepPositions.get(previousRoute)?.studyTrack?.find(node => node.id===compounds[0]);
    const startY = previous?.y ?? center(column,row)[1];
    const pin = (entry,position) => {
      const horizontal = axis === "horizontal";
      const y = startY+(horizontal ? 0 : position*140);
      const c = column+(horizontal ? position : 0);
      place(entry,group,[],1,[c,Math.floor(y/pitchY)],y,offsetX == null ? undefined : center(c,row)[0]+offsetX);
    };
    const track = compounds.map((id,index) => {
      if (index === 0 && previous?.id === id) return previous;
      const members = index === 0 ? stages[0].from : stages[index-1].to;
      const source = members.find(node => node.id === id);
      if (source && !source.core && !fixedPositions.has(source)) {
        pin(source,index*2);
        return source;
      }
      const label = source && !source.core ? source.label : termName({compound:id});
      const occurrence = {id,compartment:source?.compartment,label};
      nodes.set(id+"/study/"+path+"/"+row,occurrence);
      pin(occurrence,index*2);
      return occurrence;
    });
    stages.forEach((stage,index) => {
      stage.studyTrack = [track[index],track[index+1]];
      stage.studyPriority = (importanceData[path]?.studyStars ?? importanceData[path]?.stars ?? 0)>=4
        ? "major" : "branch";
      stage.from = stage.from.map(node => node.id===track[index].id ? track[index] : node);
      stage.to = stage.to.map(node => node.id===track[index+1].id ? track[index+1] : node);
      pin(stage,index*2+1);
      const branch = branches?.[ids[index*2+1]];
      if (branch) {
        const [side,id] = branch;
        const source = stage[side].find(node => node.id===id);
        if (!source) return;
        const occurrence = {id,label:source.label,compact:true,studyBranch:true};
        const y = stage.y + (side === "from" ? -1 : 1)*atlasVerticalReactionPort;
        nodes.set(id+"/study/"+stage.route,occurrence);
        place(occurrence,group,[],1,[column-1,Math.floor(y/pitchY)],y,stage.x-170);
        stage[side] = stage[side].map(node => node===source ? occurrence : node);
      }
    });
  }
  for (const [routes,id] of [
    [["base-degradation/R01560-ada"],"C00014"],
  ]) {
    const stages = routes.map(route => stepPositions.get(route));
    if (!stages.every(stage => stage?.studyTrack && stage.to.some(node => node.id===id))) continue;
    const y = stages.reduce((sum,stage) => sum+stage.y,0)/stages.length+atlasVerticalReactionPort;
    const product = {id,label:termName({compound:id}),x:stages[0].x-160,y,compact:true,studyBranch:true};
    nodes.set(id+"/study-side/"+routes[0],product);
    for (const stage of stages) stage.to = stage.to.map(node => node.id===id ? product : node);
  }
  for (const reaction of reactions.values()) {
    if (!reaction.core) continue;
    // Exact core edges already show the principal direction. Their remaining
    // reactants and products connect to the same junctions.
    const edges = reaction.core;
    const from = coreByKey.get(edges[0].from);
    const to = coreByKey.get(edges[0].to);
    reaction.x = (from.x + to.x)/2;
    reaction.y = (from.y + to.y)/2;
    reaction.coreIds = new Set(edges.flatMap(edge =>
      [coreByKey.get(edge.from).id, coreByKey.get(edge.to).id]));
  }
  function layoutReactions() {
    for (const reaction of reactions.values()) {
      if (!reaction.studyTrack) continue;
      const [column,row] = cell(reaction.x,reaction.y);
      const right = column+1;
      if (right>fields[reaction.group].max || occupied.has(cellKey(right,row))) continue;
      occupied.set(cellKey(right,row),reaction);
      const bounds = fieldExtent.get(reaction.group);
      bounds.max = Math.max(bounds.max,right);
    }
    const remaining = [...reactions.values()];
    while (remaining.length) {
      const connected = remaining.findIndex(reaction =>
        [...reaction.from,...reaction.to].some(node => Number.isFinite(node.x)));
      const [reaction] = remaining.splice(Math.max(0,connected),1);
      if (reaction.core) continue;
      const members = [...new Set([...reaction.from,...reaction.to])];
      if (!Number.isFinite(reaction.x)) place(reaction,reaction.group,members);
      for (const node of members) {
        if (!Number.isFinite(node.x)) place(node,reaction.group,[reaction,...members]);
      }
    }
  }
  layoutReactions();

  let movable;
  const nearbySlots = node => {
    if (!movable.has(node)) return [];
    const [col,row] = cell(node.x,node.y);
    const field = fieldExtent.get(node.layoutGroup);
    const slots = [];
    for (let y=Math.max(field.top,row-2);y<Math.min(field.bottom,row+3);y++) {
      for (let x=Math.max(field.min,col-1);x<=Math.min(field.max,col+1);x++) {
        if (!isCoreCell(x,y) && !occupied.has(cellKey(x,y))) slots.push(center(x,y));
      }
    }
    return slots;
  };
  const moveSlot = (node,from,to) => {
    occupied.delete(cellKey(...cell(...from)));
    occupied.set(cellKey(...cell(...to)),node);
  };
  function optimize() {
    if (!refine) return;
    movable = new Set([...placements.values()].flat());
    refineAtlasPlacement(placements,atlasConnections(reactions),nearbySlots,moveSlot);
  }
  optimize();

  const copies = new Map();
  const occurrencesById = new Map();
  for (const node of nodes.values()) {
    if (!occurrencesById.has(node.id)) occurrencesById.set(node.id, []);
    occurrencesById.get(node.id).push(node);
  }
  const maxLocalSpan = Math.hypot(pitchX*1.7,pitchY*2);
  function nearbyCompound(node,reaction) {
    if (node.studyBranch || reaction.studyTrack?.includes(node)) return node;
    const distance = candidate => Math.hypot(candidate.x-reaction.x,candidate.y-reaction.y);
    const local = candidate => candidate.compartment === node.compartment &&
      distance(candidate) <= (candidate.layoutGroup === reaction.group ? maxLocalSpan : pitchX*1.55);
    if (local(node)) return node;
    const key = node.id+"/"+reaction.group;
    const locations = copies.get(key) || [];
    const nearby = [...(occurrencesById.get(node.id) || []),...locations]
      .filter(local).sort((a,b) => distance(a)-distance(b))[0];
    if (nearby) return nearby;
    const instance = {id:node.id,label:node.label,compartment:node.compartment,x:reaction.x,y:reaction.y};
    nodes.set(key+"/"+locations.length,instance);
    locations.push(instance);
    copies.set(key,locations);
    return instance;
  }
  if (repeatCompounds) for (const reaction of reactions.values()) {
    if (reaction.core || atlasShuttleCompartments[reaction.route.split("/")[1]]) continue;
    reaction.from = reaction.from.map(node => nearbyCompound(node,reaction));
    reaction.to = reaction.to.map(node => nearbyCompound(node,reaction));
  }
  if (copies.size) {
    occupied.clear();
    fieldExtent.clear();
    placements.clear();
    bottom = height;
    for (const node of [...nodes.values(),...reactions.values()]) {
      if (node.core || node.studyBranch) continue;
      delete node.x;
      delete node.y;
    }
    for (const [entry,{group,position,y,x}] of fixedPositions) place(entry,group,[],1,position,y,x);
    layoutReactions();
    optimize();
  }

  const usedCompounds = new Set([
    ...coreByKey.values(),
    ...[...reactions.values()].flatMap(reaction => reaction.core ? [] : [...reaction.from,...reaction.to]),
  ]);
  for (const [key,node] of nodes) {
    if (!usedCompounds.has(node)) nodes.delete(key);
  }
  const connections = atlasConnections(reactions);

  for (const reaction of reactions.values()) {
    if (reaction.core) continue;
    const closest = members => members.reduce((near,node) =>
      Math.hypot(node.x-reaction.x,node.y-reaction.y)<Math.hypot(near.x-reaction.x,near.y-reaction.y)
        ? node : near);
    const [from,to] = reaction.studyTrack || [closest(reaction.from),closest(reaction.to)];
    const spans = axis => (from[axis]-reaction[axis])*(to[axis]-reaction[axis])<0;
    const closeToAxis = axis => Math.max(Math.abs(from[axis]-reaction[axis]),Math.abs(to[axis]-reaction[axis])) < 46;
    const [column,row] = cell(reaction.x,reaction.y);
    const direction = Math.sign(to.y-from.y);
    const labelSpace = !occupied.has(cellKey(column+direction,row)) && !isCoreCell(column+direction,row);
    const verticalLabelFits = () => {
      const neighbor = occupied.get(cellKey(column+direction,row));
      if (labelSpace || fixedPositions.has(reaction)) return true;
      if (!neighbor || neighbor === reaction) return false;
      const [left,top,right,bottom] = atlasBox(neighbor);
      const labelEdge = reaction.x+direction*180;
      return reaction.y+42<=top || reaction.y-42>=bottom ||
        (direction>0 ? labelEdge+10<=left : labelEdge-10>=right);
    };
    if (closeToAxis("y") && spans("x")) {
      reaction.direction = [Math.sign(to.x-from.x),0];
    } else if (closeToAxis("x") && spans("y") && verticalLabelFits()) {
      reaction.direction = [0,direction];
    } else if (spans("y") && Math.abs(to.y-from.y)>Math.abs(to.x-from.x)*1.25 &&
        verticalLabelFits()) {
      reaction.direction = [0,direction];
    } else reaction.direction = [Math.sign(to.x-from.x) || 1,0];
  }

  const contentRight = Math.max(width,...[...fieldExtent.values()].map(({max}) => (max+1)*pitchX));
  return {nodes, reactions, connections, pathPoints, stepPositions,
    fields:[...fieldExtent].map(([group,extent]) => ({
      group, x: coreLeft+extent.min*pitchX+6, y: extent.top*pitchY+3,
      width:(extent.max+1-extent.min)*pitchX-12, height:(extent.bottom-extent.top)*pitchY-6,
    })),
    coreLeft, width:coreLeft+contentRight+90, height:bottom+90};
}

const atlasGraph = atlasNetwork();
const atlasCoreEdgePaths = new Map();
const atlasCoreCompoundPaths = new Map();
const atlasSharedCorePaths = new Map(Object.entries(atlasReverseSteps)
  .map(([reverse,forward]) => [forward, reverse.split("/")[0]]));
for (const edge of atlasMapEdges) {
  const [from,to,path,step,,,,,reversible,options] = edge;
  const paths = [path, options?.studyPath,
    reversible ? atlasSharedCorePaths.get(atlasRoute(path,step)) : undefined].filter(Boolean);
  atlasCoreEdgePaths.set(edge, paths);
  for (const key of [from, to]) {
    if (!atlasCoreCompoundPaths.has(key)) atlasCoreCompoundPaths.set(key, new Set());
    for (const id of paths) atlasCoreCompoundPaths.get(key).add(id);
  }
}
const atlasNetworkCompoundPaths = new Map();
for (const {start,end,reaction,incoming} of atlasGraph.connections) {
  const compound = incoming ? start : end;
  const memberships = compound.core ? atlasCoreCompoundPaths : atlasNetworkCompoundPaths;
  const key = compound.core ? compound.key : compound;
  if (!memberships.has(key)) memberships.set(key, new Set());
  for (const route of reaction.routes) memberships.get(key).add(route.split("/")[0]);
}
const atlasOccurrences = [];
const atlasOccurrencesByCompound = new Map();
function registerAtlasOccurrence(node) {
  node.occurrence = atlasOccurrences.length;
  atlasOccurrences.push(node);
  if (!atlasOccurrencesByCompound.has(node.id)) atlasOccurrencesByCompound.set(node.id,[]);
  atlasOccurrencesByCompound.get(node.id).push(node);
}
atlasGraph.nodes.forEach(registerAtlasOccurrence);
const atlasFedCompoundLayout = {left:108,spacing:211,y:149};
const atlasFedOccurrences = new Map();
if (atlasExamSteps.has("control")) {
  let top = atlasFedLayout.top;
  const {left,spacing,y} = atlasFedCompoundLayout;
  for (const row of atlasFedFastedRows) {
    const occurrences = row.compounds.map((compound,index) => ({
      id:atlasCompoundId(compound),
      label:compound === "C00031" ? "血中グルコース" : compound === "C00074" ? atlasPepLabel : termName({compound}),
      lecture:"control",
      x:atlasGraph.coreLeft+atlasFedLayout.x+(row.compoundXs?.[index] ?? left+index*spacing),
      y:top+y,
    }));
    occurrences.forEach(registerAtlasOccurrence);
    atlasFedOccurrences.set(row,occurrences);
    top += atlasFedLayout.height + (row.continuation ? 18 : 0) + atlasFedLayout.gap;
  }
}

const atlasHighlightedCompounds = new Set(atlasJunctionCompounds);
for (const [id,occurrences] of atlasOccurrencesByCompound) {
  if (occurrences.length > 1) atlasHighlightedCompounds.add(id);
}

function compoundAtlasLocations(compound) {
  const occurrences = atlasOccurrencesByCompound.get(atlasCompoundId(compound));
  if (!occurrences?.length) return null;
  const section = element("section","","compound-atlas-locations");
  section.append(element("h3",`全体図の表示箇所（${occurrences.length}件）`));
  const list = element("ul");
  for (const node of occurrences) {
    const routes = node.lecture ? [node.lecture] : node.core
      ? atlasMapEdges.filter(([from,to]) => from === node.key || to === node.key).map(edge => edge[2])
      : [...atlasGraph.reactions.values()]
        .filter(reaction => [...reaction.from,...reaction.to].includes(node))
        .flatMap(reaction => reaction.routes.map(route => route.split("/")[0]));
    const names = [...new Set(routes)].map(id => byId.get(id)?.title).filter(Boolean);
    const location = names.join("・") || node.label;
    const entry = element("li");
    const link = element("a",location);
    link.href = "#map/occurrence/"+node.occurrence;
    entry.append(link);
    if (node.label !== termName({compound:node.id})) entry.append("（"+node.label+"）");
    list.append(entry);
  }
  section.append(list);
  return section;
}
const atlasTiles = new Map();
const tileSize = 540;
const atlasTileKey = (x, y) => Math.floor(x/tileSize) + "/" + Math.floor(y/tileSize);
const atlasTile = (x, y) => {
  const key = atlasTileKey(x, y);
  if (!atlasTiles.has(key)) atlasTiles.set(key, []);
  return atlasTiles.get(key);
};

function updateAtlasCoreForks(pathId) {
  atlasWorld.querySelectorAll(".atlas-core-fork").forEach(fork => {
    fork.classList.toggle("is-selected",fork.dataset.forkPath === pathId);
  });
}

function atlasSelectedCompounds(pathId) {
  return new Set([
    ...(atlasGraph.pathPoints.get(pathId) || []).flatMap(reaction =>
      [...reaction.from,...reaction.to].map(node => node.id)),
  ]);
}

let visibleAtlasCompounds = new Set();

function updateAtlasReactionLink(link,pathId) {
  if (!link.hasAttribute("href")) return;
  const routes = link.dataset.paths?.split(" ");
  if (!routes || routes.length<2) return;
  const route = routes.find(item => item.startsWith(pathId+"/")) || routes[0];
  link.dataset.atlasRoute = route;
  link.setAttribute("href","#"+figureReactionRoute(route));
}

function atlasPathSelection(pathId) {
  const selectedRoutes = new Set((byId.get(pathId)?.steps || []).map((step, index) =>
    stageRoute(byId.get(pathId), index)));
  atlasWorld.dataset.pathSelection = pathId || "";
  visibleAtlasCompounds = atlasSelectedCompounds(pathId);
  atlasItemLayer.querySelectorAll("[data-compound-id]").forEach(node =>
    node.classList.toggle("is-selected",visibleAtlasCompounds.has(node.dataset.compoundId)));
  updateAtlasCoreForks(pathId);
  for (const layer of [atlasWireLayer, atlasItemLayer]) {
    layer.querySelectorAll("[data-paths]").forEach(node => {
      const routes = node.dataset.paths.split(" ");
      node.classList.toggle("is-selected", routes.some(route => selectedRoutes.has(route)));
      updateAtlasReactionLink(node,pathId);
    });
  }
}

function drawNetworkCompound(node) {
  const link = atlasCompoundMarkup({...node,highlighted:atlasHighlightedCompounds.has(node.id)});
  markAtlasStudyItem(link, ...(atlasNetworkCompoundPaths.get(node) ?? []));
  link.dataset.compoundId = node.id;
  link.dataset.atlasOccurrence = node.occurrence;
  return link;
}

// Borrowed cofactors and released products connect to the reaction junction,
// while the shared molecular skeletons continue along the main arrow.
const atlasSideNames = {
  C00001:"H₂O", C00007:"O₂", C00009:"Pi", C00011:"CO₂", C00013:"PPi",
  C00027:"H₂O₂", C00040:"アシルCoA", C00318:"カルニチン", C02593:"C14-CoA",
  C00342:"還元型Trx", C00343:"酸化型Trx", C00143:"5,10-メチレンTHF",
  C00415:"DHF", C00620:"リボース1-P",
  C00229:"ACP", C00272:"BH₄", C00268:"BH₂",
  C00307:"CDP-コリン", C00055:"CMP", C00234:"10-ホルミルTHF", C00101:"THF", C00119:"PRPP",
  C00072:"アスコルビン酸", C05422:"酸化型ビタミンC",
  C00075:"UTP", C00015:"UDP",
  C00025:"グルタミン酸", C00026:"α-ケトグルタル酸", C00399:"Q", C00390:"QH₂",
  "pubchem-5281915":"Q", "pubchem-9962735":"QH₂",
  "pubchem-5287971":"PC", "pubchem-460602":"リゾPC",
};
function atlasSideText(term) {
  if (term.label) return term.label;
  if (term.compound === "G10495") {
    if (term.count === "(n)") return "グリコーゲンₙ";
    if (term.count === "(n-1)") return "グリコーゲンₙ₋₁";
  }
  const name = atlasSideNames[term.compound] || atlasMolecularFormulas[term.compound] || termName(term);
  return (term.count === "1" ? "" : term.count + " ") + name;
}

function drawNetworkReaction(reaction) {
  const {x,y,direction,sideInputs,sideOutputs} = reaction;
  const vertical = direction[0] === 0;
  const labelOffset = direction[1] * 24;
  const group = svgElement("g",{class:"atlas-reaction-artwork"});
  markAtlasStudyItem(group, ...reaction.routes.map(route => route.split("/")[0]));
  const link = svgElement("a", {href:"#"+figureReactionRoute(reaction.route), class:"atlas-graph-reaction",
    "data-atlas-route":reaction.route, "data-paths": reaction.routes.join(" "),
    "data-field":reaction.group, "aria-label":reaction.label});
  if (reaction.studyTrack) link.dataset.studyMain = reaction.studyPriority;
  const field = vertical && atlasGraph.fields.find(item => item.group === reaction.group);
  const labelEdge = x+labelOffset;
  const room = field ? (labelOffset<0 ? labelEdge-field.x : field.x+field.width-labelEdge) : Infinity;
  const labelWidth = Math.max(100,Math.min(vertical ? 156 : 228,room-8));
  const labelX = vertical ? labelEdge-(labelOffset<0 ? labelWidth : 0) : x-labelWidth/2;
  const label = svgElement("foreignObject",{x:labelX,y:y-(vertical ? 42 : 66),width:labelWidth,height:vertical ? 84 : 54});
  const box = element("div", "", "atlas-graph-label");
  if (vertical) box.dataset.side = labelOffset<0 ? "left" : "right";
  const line = element("div","");
  const caption = element("span", reaction.label, "atlas-link-text");
  caption.dataset.reactionLabel = "";
  line.append(caption);
  box.append(line);
  label.append(box);
  const leader = vertical ? `M${x},${y} h${labelOffset}` : `M${x},${y-9} V${y}`;
  group.append(svgElement("path",{d:leader,class:"atlas-label-leader"}));
  if (sideInputs.length || sideOutputs.length) {
    const branches = svgElement("g",{class:"atlas-side-products"});
    // Horizontal reaction names are above their arrows in either direction.
    const normal = vertical ? [-direction[1],0] : [0,1];
    appendAtlasPartners(branches,sideInputs,sideOutputs,[x,y],direction,normal,{route:reaction.route});
    group.append(branches);
  }
  link.append(label);
  group.append(link);
  return group;
}

function atlasBox(node) {
  if (node.bounds) return node.bounds;
  if (node.heading) return [node.x-6,node.y-24,node.x+node.headingWidth+6,node.y+7];
  if (node.core) return [node.x-89,node.y-57,node.x+89,node.y+56];
  if (node.studyBranch) return [node.x-84,node.y-45,node.x+84,node.y+68];
  if (node.id) return [node.x-113,node.y-55,node.x+113,node.y+(node.label.length>25 ? 94 : 70)];
  if (node.direction?.[0] === 0) {
    const below = node.direction[1] > 0;
    return [node.x-(below ? 155 : 186),node.y-68,node.x+(below ? 186 : 155),node.y+69];
  }
  return [node.x-119,node.y-67,node.x+119,node.y+69];
}

const atlasNetworkItems = [...atlasGraph.nodes.values(),
  ...[...atlasGraph.reactions.values()].filter(reaction => !reaction.core)];
const atlasNetworkRelatedPositions = new Map();
const atlasNetworkFrames = layoutAtlasNetworkFrames();
const atlasTopicHeadings = atlasNetworkFrames.map(frame => frame.heading);

const atlasObstacleSize = 410;
const atlasObstacles = new Map();
for (const node of [...atlasNetworkItems,...atlasTopicHeadings]) {
  const [left,top,right,bottom] = atlasBox(node);
  for (let row=Math.floor(top/atlasObstacleSize); row<=Math.floor(bottom/atlasObstacleSize); row++) {
    for (let col=Math.floor(left/atlasObstacleSize); col<=Math.floor(right/atlasObstacleSize); col++) {
      const key = col+"/"+row;
      if (!atlasObstacles.has(key)) atlasObstacles.set(key, []);
      atlasObstacles.get(key).push(node);
    }
  }
}

function atlasGutterRoute(start,end,routeCost,offset=[0,0]) {
  const axis = (a,b,spacing,origin,limit) => {
    const low = Math.max(10,Math.min(a,b)-spacing*1.5);
    const high = Math.min(limit-10,Math.max(a,b)+spacing*1.5);
    const coords = new Set([a,b]);
    for (let p=origin+Math.ceil((low-origin)/spacing)*spacing;p<=high;p+=spacing) coords.add(p);
    return [...coords].sort((x,y) => x-y);
  };
  const xs=axis(start[0],end[0],atlasCell.width,atlasGraph.coreLeft+offset[0],atlasGraph.width);
  const ys=axis(start[1],end[1],atlasCell.height,offset[1],atlasGraph.height);
  const columns=xs.length;
  const id=(x,y) => y*columns+x;
  const begin=id(xs.indexOf(start[0]),ys.indexOf(start[1]));
  const finish=id(xs.indexOf(end[0]),ys.indexOf(end[1]));
  const estimate=(x,y) => Math.abs(xs[x]-end[0])+Math.abs(ys[y]-end[1]);
  const scores=new Map([[begin,0]]);
  const previous=new Map();
  const open=new Map([[begin,estimate(xs.indexOf(start[0]),ys.indexOf(start[1]))]]);
  while (open.size) {
    let at, best=Infinity;
    for (const [candidate,score] of open) if (score<best) [at,best]=[candidate,score];
    open.delete(at);
    if (at===finish) {
      const points=[];
      for (let cursor=finish;cursor!=null;cursor=previous.get(cursor)) {
        points.push([xs[cursor%columns],ys[Math.floor(cursor/columns)]]);
      }
      return points.reverse();
    }
    const x=at%columns, y=Math.floor(at/columns);
    for (const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
      if (nx<0 || ny<0 || nx>=columns || ny>=ys.length) continue;
      const distance = routeCost([xs[x],ys[y]],[xs[nx],ys[ny]]);
      if (!Number.isFinite(distance)) continue;
      const next=id(nx,ny);
      const fresh=scores.get(at)+distance+4;
      if (fresh>=(scores.get(next) ?? Infinity)) continue;
      scores.set(next,fresh);
      previous.set(next,at);
      open.set(next,fresh+estimate(nx,ny));
    }
  }
  return undefined;
}

function atlasSimplifyPoints(points) {
  const result = [];
  for (const point of points) {
    const last = result.at(-1);
    if (last?.[0] === point[0] && last[1] === point[1]) continue;
    const before = result.at(-2);
    if (before && (
      (before[0] === last[0] && last[0] === point[0] && (last[1]-before[1])*(point[1]-last[1])>0) ||
      (before[1] === last[1] && last[1] === point[1] && (last[0]-before[0])*(point[0]-last[0])>0)
    )) result.pop();
    result.push(point);
  }
  return result;
}

function atlasSegmentPenalty(a,b,p,q) {
  const cross = ([x,y],[u,v],[s,t]) => (u-x)*(t-y)-(v-y)*(s-x);
  const c = cross(a,b,p);
  const d = cross(a,b,q);
  if (c*d<-.002 && cross(p,q,a)*cross(p,q,b)<-.002) return -1;
  if (c || d) return 0;
  const axis = Math.abs(a[0]-b[0]) >= Math.abs(a[1]-b[1]) ? 0 : 1;
  const overlap = Math.min(Math.max(a[axis],b[axis]),Math.max(p[axis],q[axis])) -
    Math.max(Math.min(a[axis],b[axis]),Math.min(p[axis],q[axis]));
  // The short common stem where branches meet the same node is intentional.
  return Math.min(320,Math.max(0,overlap-18)*2.5);
}

function atlasReactionPortOffset(reaction) {
  return reaction.direction[0] ? 124 : atlasVerticalReactionPort;
}

function atlasBendCost(points) {
  let cost = 0;
  for (let i=2;i<points.length;i++) {
    const [x0,y0] = points[i-2];
    const [x1,y1] = points[i-1];
    const [x2,y2] = points[i];
    const [dx,dy] = [x1-x0,y1-y0];
    const [ex,ey] = [x2-x1,y2-y1];
    const lengths = Math.hypot(dx,dy)*Math.hypot(ex,ey);
    if (lengths) cost += 58*(1-(dx*ex+dy*ey)/lengths);
  }
  return cost;
}

function atlasWirePath(leg,existing,save) {
  const {start,end,branch} = leg;
  if (end.studyBranch) {
    const from = [start.x,start.y+atlasVerticalReactionPort];
    const to = [end.x+68,end.y];
    save?.(from,to);
    return `M${from} L${to}`;
  }
  const directions = [[0,-1],[1,0],[0,1],[-1,0]];
  const reactionPort = (node, arriving) => node.direction.map(v => v*(arriving ? -1 : 1));
  const usablePort = (node, side, arriving) => {
    if (!node.direction) return true;
    if (branch) {
      if (node.direction[0] !== 0) return side === 0 || side === 2;
      return side === (node.direction[1]>0 ? 3 : 1);
    }
    return reactionPort(node,arriving).every((v,i) => v===directions[side][i]);
  };
  const port = (node, side, arriving) => {
    if (node.core && node.routes) return [node.x,node.y];
    if (node.routes) {
      const distance = atlasReactionPortOffset(node);
      // Branch off at the end of the reaction stem, away from the caption.
      return reactionPort(node,arriving).map((v,i) => [node.x,node.y][i]+v*distance);
    }
    const [left,top,right,bottom] = atlasBox(node);
    return [[node.x,top-1],[right+1,node.y],[node.x,bottom+1],[left-1,node.y]][side];
  };
  const trackReaction = end.studyTrack?.[0] === start ? end : start.studyTrack?.[1] === end ? start : null;
  if (trackReaction) {
    const fromSide = directions.findIndex(([dx,dy]) => dx===trackReaction.direction[0] && dy===trackReaction.direction[1]);
    const from = port(start,fromSide,false);
    const to = port(end,(fromSide+2)%4,true);
    const dx = trackReaction.direction[0];
    if (start.id) from[0] -= dx*24;
    if (end.id) to[0] += dx*24;
    save?.(from,to);
    return `M${from} L${to}`;
  }
  const advance = ([x,y], side, gap) =>
    [[x,y-gap],[x+gap,y],[x,y+gap],[x-gap,y]][side];
  const contains = ({left,top,right,bottom},x,y) => x>=left && x<=right && y>=top && y<=bottom;
  const sharedFrames = atlasWireFrames.filter(frame =>
    contains(frame,start.x,start.y) && contains(frame,end.x,end.y));
  const segments = new Map();
  function cost(a,b,first,last) {
    const x0 = Math.min(a[0],b[0]), x1 = Math.max(a[0],b[0]);
    const y0 = Math.min(a[1],b[1]), y1 = Math.max(a[1],b[1]);
    const key = [x0,y0,x1,y1,first,last].join("/");
    if (segments.has(key)) return segments.get(key);
    let total = Math.hypot(x1-x0,y1-y0);
    const checked = new Set();
    const nearby = new Set();
    for (let row=Math.floor(y0/atlasObstacleSize); row<=Math.floor(y1/atlasObstacleSize); row++) {
      for (let col=Math.floor(x0/atlasObstacleSize); col<=Math.floor(x1/atlasObstacleSize); col++) {
        for (const line of existing?.get(col+"/"+row) || []) nearby.add(line);
        for (const obstacle of atlasObstacles.get(col+"/"+row) || []) {
          if ((first && obstacle === start) || (last && obstacle === end) || checked.has(obstacle)) continue;
          checked.add(obstacle);
          const [left,top,right,bottom] = atlasBox(obstacle);
          if (x1>left-3 && x0<right+3 && y1>top-3 && y0<bottom+3) total += 16000;
        }
      }
    }
    for (const [p,q] of nearby) {
      const penalty = atlasSegmentPenalty(a,b,p,q);
      total += penalty<0 ? 190 : penalty;
    }
    segments.set(key,total);
    return total;
  }
  let best;
  let min = Infinity;
  const tryPath = (p,qs,q) => {
    const points = atlasSimplifyPoints([p,...qs,q]);
    let score = atlasBendCost(points);
    if (sharedFrames.length && !sharedFrames.some(frame => points.every(([x,y]) => contains(frame,x,y)))) {
      score += 48000;
    }
    for (let i=1;i<points.length && score<min;i++) score += cost(points[i-1],points[i],i===1,i===points.length-1);
    if (score<min) {
      min=score;
      best=points;
    }
  };
  const ports = [];
  for (const gap of [18,36,70]) {
    for (let from=0;from<4;from++) for (let to=0;to<4;to++) {
      if (!usablePort(start,from,false) || !usablePort(end,to,true)) continue;
      const p=port(start,from,false),q=port(end,to,true);
      const a=advance(p,from,gap);
      const b=advance(q,to,gap);
      if ((p[0]===q[0] || p[1]===q[1]) &&
          (a[0]-p[0])*(q[0]-p[0])+(a[1]-p[1])*(q[1]-p[1])>0 &&
          (b[0]-q[0])*(p[0]-q[0])+(b[1]-q[1])*(p[1]-q[1])>0) tryPath(p,[],q);
      // Absorb small offsets in one slanted segment between aligned ports.
      if ((from+2)%4===to) {
        const [dx,dy] = directions[from];
        const forward = dx*(b[0]-a[0])+dy*(b[1]-a[1]);
        const offset = Math.abs(dy*(b[0]-a[0])-dx*(b[1]-a[1]));
        if (offset<=42 && forward>=offset*2) tryPath(p,[a,b],q);
      }
      tryPath(p,[a,[a[0],b[1]],b],q);
      tryPath(p,[a,[b[0],a[1]],b],q);
      const middleY=(a[1]+b[1])/2;
      tryPath(p,[a,[a[0],middleY],[b[0],middleY],b],q);
      if (gap===18) ports.push([p,a,b,q]);
    }
    if (!existing && min<16000) break;
  }
  if (min>=16000 || (existing && min>Math.hypot(start.x-end.x,start.y-end.y)+250)) {
    // Try the gutters around the neighboring cells before letting a wire
    // cross an intervening compound label or reaction caption.
    const bounds = atlasGraph;
    for (const [p,a,b,q] of ports) {
      for (const offset of [-290,-200,-110,-62,-30,30,62,110,200,290]) {
        const rows = [(a[1]+b[1])/2+offset,a[1]+offset,b[1]+offset];
        const columns = [(a[0]+b[0])/2+offset,a[0]+offset,b[0]+offset];
        for (const y of rows) {
          if (y<14 || y>bounds.height-14) continue;
          tryPath(p,[a,[a[0],y],[b[0],y],b],q);
        }
        for (const x of columns) {
          if (x<14 || x>bounds.width-14) continue;
          tryPath(p,[a,[x,a[1]],[x,b[1]],b],q);
        }
      }
    }
  }
  if (min>=16000 || (existing && min>Math.hypot(start.x-end.x,start.y-end.y)+360)) {
    const clearPorts = ports.filter(([p,a,b,q]) =>
      cost(p,a,true,false)<16000 && cost(b,q,false,true)<16000);
    clearPorts.sort(([,a,b],[,c,d]) =>
      Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])-Math.abs(c[0]-d[0])-Math.abs(c[1]-d[1]));
    const lane = (x,y) => (Math.abs(Math.round(x*11+y*7))%7-3)*3;
    for (const [p,a,b,q] of clearPorts.slice(0,4)) {
      const pass = (point,next) => {
        const score = cost(point,next,false,false);
        return score<16000 ? score : Infinity;
      };
      // Adjacent wires each use their own track inside the same gutter.
      const offset = [lane(p[0],q[1]),lane(q[0],p[1])];
      const route = atlasGutterRoute(a,b,pass,offset) || atlasGutterRoute(a,b,pass);
      if (route) tryPath(p,route,q);
      if (!existing && min<16000) break;
    }
  }
  const cleaned = atlasSimplifyPoints(best);
  if (save) for (let i=1;i<cleaned.length;i++) save(cleaned[i-1],cleaned[i]);
  return cleaned.map((point,index) => (index ? "L" : "M")+point).join(" ");

}

function atlasReactionStrokes(wire,pathFor,draw) {
  const {reaction,inputs,outputs} = wire;
  const {x,y} = reaction;
  const [input,...otherInputs] = inputs;
  const [output,...otherOutputs] = outputs;
  if (reaction.core) {
    for (const leg of inputs) draw(pathFor(leg),leg.start,null);
    for (const leg of outputs) draw(pathFor(leg),null,leg.end);
  } else {
    const inputPath = pathFor(input);
    const outputPath = pathFor(output).replace(/^M[^\s]+/,"");
    const [dx,dy] = reaction.direction;
    // Keep the first bend beyond the enzyme name on horizontal reactions.
    const distance = atlasReactionPortOffset(reaction);
    draw(`${inputPath} L${x+dx*distance},${y+dy*distance} ${outputPath}`,input.start,output.end);
    for (const leg of otherInputs) {
      draw(atlasCurveBranch(pathFor(leg),true,reaction.direction).d,leg.start,null,leg.branch);
    }
    for (const leg of otherOutputs) {
      draw(atlasCurveBranch(pathFor(leg),false,reaction.direction).d,null,leg.end,leg.branch);
    }
  }
}

function drawAtlasWire(wire,geometry) {
  const {route,routes,reversible} = wire.reaction;
  const group = svgElement("g",{class:"atlas-graph-wire","data-paths":routes.join(" "),
    "data-chemical-route":route,"aria-hidden":"true"});
  markAtlasStudyItem(group, ...routes.map(route => route.split("/")[0]));
  const pathFor = leg => geometry?.get(leg) || atlasWirePath(leg);
  atlasReactionStrokes(wire,pathFor,(d,from,to,branch) => {
    const arrow = {d, class:"atlas-wire-stroke"};
    if (wire.reaction.studyTrack && from && to) arrow["data-study-main"] = wire.reaction.studyPriority;
    if (to) {
      arrow["marker-end"] = "url(#atlas-network-arrow)";
      arrow["data-product"] = to.id;
    }
    if (from) {
      if (reversible) arrow["marker-start"] = "url(#atlas-network-arrow)";
      arrow["data-substrate"] = from.id;
    }
    if (branch) arrow["data-branch-direction"] = branch;
    group.append(svgElement("path",arrow));
  });
  return group;
}

const atlasWireTiles = new Map();
const atlasWiresByPath = new Map();
const atlasWiresByGroup = new Map();
const atlasRoutingPlans = new Map();

function atlasSamplePath(arrow,shift=0) {
  const length = arrow.getTotalLength();
  const points = [];
  for (let distance=0;distance<length;distance+=27) {
    const {x,y} = arrow.getPointAtLength(distance);
    points.push([x+shift,y]);
  }
  const {x,y} = arrow.getPointAtLength(length);
  points.push([x+shift,y]);
  return {length,segments:points.slice(1).map((point,index) => [points[index],point])};
}

function atlasRoutingPlan(path,group) {
  const cacheKey = path || "group/"+(group || "all");
  if (atlasRoutingPlans.has(cacheKey)) return atlasRoutingPlans.get(cacheKey);
  const record = (existing,a,b) => {
    const segment = [a,b];
    const cell = axis => Math.floor(axis/atlasObstacleSize);
    for (let y=cell(Math.min(a[1],b[1]));y<=cell(Math.max(a[1],b[1]));y++) {
      for (let x=cell(Math.min(a[0],b[0]));x<=cell(Math.max(a[0],b[0]));x++) {
        const key = x+"/"+y;
        if (!existing.has(key)) existing.set(key,[]);
        existing.get(key).push(segment);
      }
    }
  };
  const center = atlasGraph.coreLeft;
  const fixed = [...atlasWorld.querySelectorAll(".atlas-core path[data-chemical-route]")]
    .flatMap(arrow => atlasSamplePath(arrow,center).segments);
  const wires = [...(path ? atlasWiresByPath.get(path) || [] :
    group ? atlasWiresByGroup.get(group) || [] : [...atlasWiresByGroup.values()].flat())]
    .filter(wire => path !== "tca" || !wire.reaction.core);
  const legs = wires.flatMap(wire => [...wire.inputs,...wire.outputs]);
  const length = ({start,end}) => Math.hypot(start.x-end.x,start.y-end.y);
  legs.sort((a,b) => length(a)-length(b));

  function route(order,avoid) {
    const existing = avoid ? new Map() : undefined;
    const save = avoid ? (a,b) => record(existing,a,b) : undefined;
    if (avoid) for (const segment of fixed) save(...segment);
    return new Map(order.map(leg => [leg,atlasWirePath(leg,existing,save)]));
  }
  function score(geometry) {
    const existing = new Map();
    for (const segment of fixed) record(existing,...segment);
    let penalty = 0;
    let crossings = 0;
    let distance = 0;
    for (const wire of wires) {
      const pending = [];
      atlasReactionStrokes(wire,leg => geometry.get(leg),d => {
        const arrow = atlasSamplePath(svgElement("path",{d}));
        distance += arrow.length;
        for (const [a,b] of arrow.segments) {
          const seen = new Set();
          const perCell = (x,y) => Math.floor(Math.min(x,y)/atlasObstacleSize);
          const lastCell = (x,y) => Math.floor(Math.max(x,y)/atlasObstacleSize);
          for (let y=perCell(a[1],b[1]);y<=lastCell(a[1],b[1]);y++) {
            for (let x=perCell(a[0],b[0]);x<=lastCell(a[0],b[0]);x++) {
              for (const segment of existing.get(x+"/"+y) || []) seen.add(segment);
            }
          }
          for (const [p,q] of seen) {
            const overlap = atlasSegmentPenalty(a,b,p,q);
            if (overlap<0) crossings++;
            else penalty += overlap;
          }
        }
        pending.push(...arrow.segments);
      });
      for (const segment of pending) record(existing,...segment);
    }
    return penalty+distance*.6+crossings*180;
  }
  let best = route(legs,false);
  let bestScore = score(best);
  for (const order of [legs,[...legs].reverse(),wires.flatMap(wire => [...wire.inputs,...wire.outputs])]) {
    const candidate = route(order,true);
    const candidateScore = score(candidate);
    if (candidateScore<bestScore) {
      best = candidate;
      bestScore = candidateScore;
    }
  }
  atlasRoutingPlans.set(cacheKey,best);
  return best;
}

function atlasAddWire(reaction,legs) {
  const inputs = legs.filter(leg => leg.incoming);
  const outputs = legs.filter(leg => !leg.incoming);
  const byDistance = (a,b) => Math.hypot(a.start.x-a.end.x,a.start.y-a.end.y) -
    Math.hypot(b.start.x-b.end.x,b.start.y-b.end.y);
  inputs.sort(byDistance);
  outputs.sort(byDistance);
  if (reaction.studyTrack) {
    const [from,to] = reaction.studyTrack;
    inputs.sort((a,b) => Number(b.start===from)-Number(a.start===from));
    outputs.sort((a,b) => Number(b.end===to)-Number(a.end===to));
  }
  if (!reaction.core) {
    for (const leg of inputs.slice(1)) leg.branch = "inflow";
    for (const leg of outputs.slice(1)) leg.branch = "outflow";
  }
  const wire = {reaction,inputs,outputs};
  if (!atlasWiresByGroup.has(reaction.group)) atlasWiresByGroup.set(reaction.group,[]);
  atlasWiresByGroup.get(reaction.group).push(wire);
  const paths = new Set(reaction.routes.map(route => route.split("/")[0]));
  for (const path of paths) {
    if (!atlasWiresByPath.has(path)) atlasWiresByPath.set(path,new Set());
    atlasWiresByPath.get(path).add(wire);
  }
  for (const node of new Set([reaction,...legs.flatMap(({start,end}) => [start,end])])) {
    const tile = atlasTileKey(node.x,node.y);
    if (!atlasWireTiles.has(tile)) atlasWireTiles.set(tile,new Set());
    atlasWireTiles.get(tile).add(wire);
  }
}

function atlasTopicFrame(id,[left,top,right,bottom]) {
  return svgElement("rect",{x:left,y:top,width:right-left,height:bottom-top,rx:12,
    class:"atlas-topic-frame","data-topic-frame":id,
    "data-atlas-group":atlasGroupByLabel.get(byId.get(id)?.group) || "regulation",
    "aria-hidden":"true"});
}

function layoutAtlasNetworkFrames() {
  // Give a shared structure one owner. All other routes keep their wires to
  // that same structure, including across a frame boundary.
  const owners = new Map();
  const assign = (node,id) => {
    if (!node.core && !owners.has(node)) owners.set(node,id);
  };
  for (const reaction of atlasGraph.reactions.values()) {
    if (!reaction.studyTrack) continue;
    const id = reaction.route.split("/")[0];
    for (const node of reaction.studyTrack) assign(node,id);
  }
  for (const [id,reactions] of atlasGraph.pathPoints) for (const reaction of reactions) {
    if (reaction.core) continue;
    assign(reaction,reaction.route.split("/")[0]);
    for (const node of [...reaction.from,...reaction.to]) assign(node,id);
  }
  const parts = [...owners].map(([node,id]) => ({id,node,box:atlasBox(node)}));
  const intersects = ([a,b,c,d],[x,y,z,w]) => a<z && c>x && b<w && d>y;
  const enclosing = ([a,b,c,d],[x,y,z,w]) =>
    [Math.min(a,x),Math.min(b,y),Math.max(c,z),Math.max(d,w)];
  const gap = ([a,b,c,d],[x,y,z,w]) => Math.hypot(Math.max(0,a-z,x-c),Math.max(0,b-w,y-d));
  const pad = ([a,b,c,d],n) => [Math.max(4,a-n),Math.max(4,b-n),
    Math.min(atlasGraph.width-4,c+n),Math.min(atlasGraph.height-4,d+n)];

  const tracks = [];
  const covered = new Set();
  const frames = [];
  function addFrame(id,[left,top,right,bottom],label=atlasTopicTitle(byId.get(id))) {
    const headingWidth = 42 + [...label].reduce((sum,char) => sum+(char.charCodeAt(0)<128 ? 13 : 22),0);
    const heading = {heading:id,label,headingWidth,x:left+14,y:Math.max(30,top-11)};
    const bounds = [left,Math.max(4,heading.y-26),Math.max(right,heading.x+headingWidth+14),bottom];
    frames.push({id,bounds,heading});
    const items = atlasNetworkRelatedItems[id];
    if (!items || atlasNetworkRelatedPositions.has(id)) return;
    // Reserve the heading, link rows, gaps, and padding below the diagram.
    bounds[3] += (items.length+1)*30+22;
    const position = {id,x:bounds[2]-16,y:bottom+8,items,stacked:true};
    atlasNetworkRelatedPositions.set(id,position);
    for (const [pathId,step] of items) {
      if (step == null) continue;
      const route = atlasRoute(pathId,step);
      if (!atlasGraph.stepPositions.has(route)) {
        atlasGraph.stepPositions.set(route,{x:bounds[2]-110,y:position.y});
      }
    }
  }
  for (const reaction of atlasGraph.reactions.values()) {
    if (!reaction.studyTrack || covered.has(reaction)) continue;
    const id = reaction.route.split("/")[0];
    const x = reaction.studyTrack[0].x;
    const sideBranches = [...reaction.from,...reaction.to].filter(node => node.studyBranch);
    const members = [reaction,...reaction.studyTrack,...sideBranches].filter(node => owners.get(node) === id);
    const connected = tracks.filter(track => track.id===id &&
      reaction.studyTrack.some(node => track.nodes.has(node)));
    let [track,...joins] = connected;
    if (!track) {
      track = {id,x,nodes:new Set()};
      tracks.push(track);
    }
    for (const other of joins) {
      for (const node of other.nodes) track.nodes.add(node);
      tracks.splice(tracks.indexOf(other),1);
    }
    for (const node of members) track.nodes.add(node);
  }
  const trackTop = track => Math.min(...[...track.nodes].map(node => atlasBox(node)[1]));
  tracks.sort((first,second) => trackTop(first)-trackTop(second));
  for (const {id,x,nodes} of tracks) {
    const spans = [...nodes].map(atlasBox);
    const [left,top,right,bottom] = spans.reduce(enclosing);
    const hasHorizontalBranch = [...nodes].some(node => node.studyTrack && node.x!==x);
    const hasLocalStructures = [...nodes].some(node => node.studyBranch);
    const sideLabelWidth = Math.max(0,...[...nodes].filter(node => node.direction?.[1]>0)
      .flatMap(node => [node.sideInputs,node.sideOutputs])
      .map(terms => terms.map(atlasSideText).join(" + "))
      .map(label => label ? 66+[...label].reduce((width,char) => width+(char.charCodeAt(0)<128 ? 8 : 14),0) : 0));
    const frameLeft = Math.min(x-Math.max(132,sideLabelWidth),hasHorizontalBranch || hasLocalStructures ? left : x);
    const frameRight = hasHorizontalBranch ? Math.max(x+190,right) : x+190;
    const box = pad([frameLeft,top,frameRight,bottom],5);
    let label;
    if (id === "cancer") {
      label = [...nodes].some(node => node.id === "C01087") ? "変異IDHによる2-HGの生成" : "ワールブルグ効果";
    }
    addFrame(id,box,label);
    for (const node of nodes) covered.add(node);
  }

  for (const {id} of atlasLectureTopics) {
    const local = parts.filter(part => part.id === id && !covered.has(part.node))
      .map(part => ({...part,content:part.node.id ? 0 : 1}));
    const outside = parts.filter(part => part.id !== id).map(part => part.box);
    // Join neighboring pieces only where a rectangle fits in the whitespace
    // around them. A distant branch gets its own small frame.
    for (let i=0; i<local.length; i++) {
      const current = local[i];
      for (let j=i+1; j<local.length;) {
        const next = local[j];
        const box = enclosing(current.box,next.box);
        if (gap(current.box,next.box)>145 || outside.some(other => intersects(pad(box,8),other))) {
          j++;
          continue;
        }
        current.box = box;
        current.content += next.content;
        local.splice(j,1);
        j=i+1;
      }
      if (!current.content) continue;
      const box = pad(current.box,8);
      const bounds = outside.some(other => intersects(box,other)) ? current.box : box;
      addFrame(id,bounds);
    }
  }
  return frames;
}

function drawAtlasWorld() {
  const world = element("div", "", "figure-artwork");
  world.id = "atlas-world";
  world.style.width = atlasGraph.width + "px";

  const board = element("div", "", "artboard");
  board.id = "artboard";
  board.style.height = atlasGraph.height + "px";
  const dimensions = {width:atlasGraph.width,height:atlasGraph.height};
  const headings = svgElement("svg",{...dimensions,class:"atlas-network-layer",role:"group","aria-label":"全体図の関連経路"});
  for (const {id,bounds} of atlasNetworkFrames) headings.append(atlasTopicFrame(id,bounds));
  for (const {id,heading:{label,x,y}} of atlasNetworkFrames) {
    headings.append(atlasFrameHeading(id,label,x,y));
  }
  const wires = svgElement("svg", {...dimensions,class:"atlas-network-layer atlas-wires",id:"atlas-wire-layer"});
  const items = svgElement("svg", {...dimensions,class:"atlas-network-layer atlas-items",id:"atlas-item-layer"});
  const marker = svgElement("marker", {id:"atlas-network-arrow",viewBox:"0 0 9 8",
    refX:8,refY:4,markerWidth:6,markerHeight:5,orient:"auto-start-reverse"});
  marker.append(svgElement("path",{d:"M0 0 9 4 0 8Z",fill:"#252525"}));
  const defs = svgElement("defs",{});
  defs.append(marker);
  wires.append(defs,svgElement("defs",{id:"atlas-crossing-masks"}));

  const core = drawMap();
  core.style.left = atlasGraph.coreLeft + "px";
  board.append(core,headings,wires,items);
  for (const group of atlasNetworkRelatedPositions.values()) {
    board.append(atlasRelatedMarkup(group));
  }
  world.append(board);

  for (const node of atlasGraph.nodes.values()) {
    if (!node.core) atlasTile(node.x,node.y).push({node,draw:drawNetworkCompound});
  }
  for (const reaction of atlasGraph.reactions.values()) {
    if (!reaction.core) atlasTile(reaction.x,reaction.y).push({node:reaction,draw:drawNetworkReaction});
  }
  const byReaction = new Map();
  for (const leg of atlasGraph.connections) {
    if (!byReaction.has(leg.reaction)) byReaction.set(leg.reaction,[]);
    byReaction.get(leg.reaction).push(leg);
  }
  for (const [reaction,legs] of byReaction) atlasAddWire(reaction,legs);
  get("diagram").append(world);
  return world;
}

const atlasWorld = drawAtlasWorld();
const atlasWireFrames = [...atlasWorld.querySelectorAll("rect[data-topic-frame]")].map(frame => {
  const {x,y,width,height} = frame.getBBox();
  const left = x+(frame.closest(".atlas-core") ? atlasGraph.coreLeft : 0);
  return {left,top:y,right:left+width,bottom:y+height};
});
const atlasWireLayer = get("atlas-wire-layer");
const atlasItemLayer = get("atlas-item-layer");
const atlasZoom = FigureZoom.attach(get("viewport"), get("diagram"), atlasWorld, {
  width:atlasGraph.width, height: () => atlasGraph.height, isAtlas: true,
});

const mountedAtlasItems = new Map();
const mountedAtlasWires = new Map();
const atlasCrossingGeometry = new WeakMap();
let atlasBridgeCleanup = [];

function atlasCrossingPath(path,offset) {
  if (atlasCrossingGeometry.has(path)) return atlasCrossingGeometry.get(path);
  const d = path.getAttribute("d");
  const points = [];
  const corners = atlasStraightPathPoints(d);
  let length = 0;
  for (const [i,[x,y]] of corners.entries()) {
    if (i) length += Math.hypot(x-corners[i-1][0],y-corners[i-1][1]);
    points.push({x:x+offset,y,distance:length});
  }
  const add = distance => {
    const {x,y} = path.getPointAtLength(distance);
    points.push({x:x+offset,y,distance});
  };
  if (!points.length || !Number.isFinite(length)) {
    points.length = 0;
    length = path.getTotalLength();
    for (let distance=0;distance<length;distance+=4) add(distance);
    add(length);
  }
  const owner = {path,offset,length,points,d,straight:corners.length>1,bridges:[]};
  atlasCrossingGeometry.set(path,owner);
  return owner;
}

function atlasCrossingBetween(a,b) {
  const cross = (x,y,u,v) => x*v-y*u;
  const ax = a.end.x-a.start.x, ay = a.end.y-a.start.y;
  const bx = b.end.x-b.start.x, by = b.end.y-b.start.y;
  const dx = b.start.x-a.start.x, dy = b.start.y-a.start.y;
  const divisor = cross(ax,ay,bx,by);
  if (Math.abs(divisor)<1e-4) return;
  const ta = cross(dx,dy,bx,by)/divisor, tb = cross(dx,dy,ax,ay)/divisor;
  if (Math.min(ta,tb)<-1e-4 || Math.max(ta,tb)>1.0001) return;
  const awayFromTip = ({start,end,owner},t) => {
    const distance = start.distance+(end.distance-start.distance)*t;
    return distance>14 && distance<owner.length-14;
  };
  if (!awayFromTip(a,ta) || !awayFromTip(b,tb)) return;
  const point = [a.start.x+ax*ta,a.start.y+ay*ta];
  if ([a.owner,b.owner].every(({path,offset}) => path.isPointInStroke(new DOMPoint(point[0]-offset,point[1])))) {
    return [ta,tb];
  }
}

function drawAtlasCrossingBridges({path,offset,length,points,d,straight,bridges},defs,index) {
  const radius = 8;
  const spans = [];
  for (const position of bridges.sort((a,b) => a-b)) {
    const start = Math.max(5,position-radius);
    const end = Math.min(length-5,position+radius);
    const last = spans.at(-1);
    if (last && last[1]>=start) last[1] = end;
    else spans.push([start,end]);
  }
  const sections = spans.map(([start,end]) => {
    const a = path.getPointAtLength(start);
    const b = path.getPointAtLength(end);
    const r = Math.hypot(b.x-a.x,b.y-a.y)/2;
    return {start,end,a,b,arc:`A${r} ${r} 0 0 1 ${b.x} ${b.y}`};
  });
  if (straight) {
    const [first,...corners] = points;
    const commands = [`M${first.x-offset} ${first.y}`];
    let i = 0;
    for (const {start,end,a,arc} of sections) {
      while (i<corners.length && corners[i].distance<start) {
        const {x,y} = corners[i++];
        commands.push(`L${x-offset} ${y}`);
      }
      commands.push(`L${a.x} ${a.y}`,arc);
      while (i<corners.length && corners[i].distance<=end) i++;
    }
    for (const {x,y} of corners.slice(i)) commands.push(`L${x-offset} ${y}`);
    path.setAttribute("d",commands.join(" "));
    atlasBridgeCleanup.push(() => path.setAttribute("d",d));
    return;
  }

  // Leave the original arcs and their arrowheads intact. Hide only the small
  // interval whose endpoints are joined by a visible bridge in the same layer.
  const {x,y,width,height} = path.getBBox();
  const bounds = {x:x-20,y:y-20,width:width+40,height:height+40};
  const id = "atlas-crossing-bridge-"+index;
  const mask = svgElement("mask",{id,maskUnits:"userSpaceOnUse",...bounds});
  mask.append(svgElement("rect",{...bounds,fill:"white"}));
  const arcs = svgElement("path",{class:path.getAttribute("class"),"pointer-events":"none",
    d:sections.map(({a,arc}) => `M${a.x} ${a.y} ${arc}`).join(" ")});
  for (const {start,end} of sections) {
    const samples = [];
    for (let distance=start+.35;distance<end-.35;distance+=.7) {
      const point = path.getPointAtLength(distance);
      samples.push(`${point.x} ${point.y}`);
    }
    mask.append(svgElement("path",{d:"M"+samples.join(" L"),fill:"none",stroke:"black","stroke-width":5}));
  }
  defs.append(mask);
  path.setAttribute("mask","url(#"+id+")");
  if (path.dataset.atlasStudyPaths) {
    markAtlasStudyItem(arcs, ...path.dataset.atlasStudyPaths.split(" "));
  }
  path.after(arcs);
  atlasBridgeCleanup.push(() => { path.removeAttribute("mask"); arcs.remove(); });
}

function restoreAtlasCrossingBridges() {
  for (const restore of atlasBridgeCleanup) restore();
  atlasBridgeCleanup = [];
  get("atlas-crossing-masks")?.replaceChildren();
}

function updateAtlasCrossings() {
  restoreAtlasCrossingBridges();
  const defs = get("atlas-crossing-masks");

  const paths = [...atlasWorld.querySelectorAll(".atlas-core path[data-chemical-route]")].map(path =>
    atlasCrossingPath(path,atlasGraph.coreLeft));
  for (const artwork of mountedAtlasWires.values()) {
    for (const path of artwork.querySelectorAll(".atlas-wire-stroke")) {
      paths.push(atlasCrossingPath(path,0));
    }
  }
  const tiles = new Map();
  const cell = value => Math.floor(value/96);
  for (const owner of paths) {
    owner.bridges.length = 0;
    for (let i=1;i<owner.points.length;i++) {
      const start = owner.points[i-1], end = owner.points[i];
      const segment = {start,end,owner};
      const tested = new Set();
      for (let y=cell(Math.min(start.y,end.y));y<=cell(Math.max(start.y,end.y));y++) {
        for (let x=cell(Math.min(start.x,end.x));x<=cell(Math.max(start.x,end.x));x++) {
          const key = x+"/"+y;
          if (!tiles.has(key)) tiles.set(key,[]);
          const bucket = tiles.get(key);
          for (const other of bucket) {
            if (other.owner===owner || tested.has(other)) continue;
            tested.add(other);
            const ratios = atlasCrossingBetween(segment,other);
            if (!ratios) continue;
            const priority = ({owner,start,end}) =>
              (owner.path.dataset.studyMain==="major" ? 4 : 0) +
              (Math.abs(end.x-start.x)>Math.abs(end.y-start.y) ? 1 : 0);
            // Prefer to carry the bridge on a straight segment so the other
            // path, including any reaction ring, keeps its existing curvature.
            const index = owner.straight !== other.owner.straight ? (owner.straight ? 0 : 1)
              : priority(segment)<priority(other) ? 0 : 1;
            const selected = [segment,other][index];
            const distance = selected.start.distance +
              (selected.end.distance-selected.start.distance)*ratios[index];
            const entry = selected.owner;
            if (!entry.bridges.some(value => Math.abs(value-distance)<5)) entry.bridges.push(distance);
          }
          bucket.push(segment);
        }
      }
    }
  }
  for (const [index,owner] of paths.entries()) {
    if (owner.bridges.length) drawAtlasCrossingBridges(owner,defs,index);
  }
}

let mountedAtlasRouting;
let atlasCrossingsPending = false;
function updateAtlasTiles() {
  if (!atlasViewport.clientWidth) return;
  const scale = atlasZoom.scale();
  const pinching = atlasZoom.pinching();
  const touchTarget = atlasZoom.touchTarget();
  const world = atlasWorld.getBoundingClientRect();
  const view = atlasViewport.getBoundingClientRect();
  const detailed = scale >= .18 || Boolean(atlasWorld.dataset.pathSelection);
  if (!pinching) atlasWorld.classList.toggle("atlas-close-view", detailed);
  const attached = new Map();
  const nearbyWires = new Set();
  const selection = atlasWorld.dataset.pathSelection;
  if (detailed && atlasWorld.classList.contains("atlas-close-view")) {
    const beginX = Math.floor(((view.left-world.left)/scale-240)/tileSize);
    const endX = Math.floor(((view.right-world.left)/scale+240)/tileSize);
    const beginY = Math.floor(((view.top-world.top)/scale-240)/tileSize);
    const endY = Math.floor(((view.bottom-world.top)/scale+240)/tileSize);
    for (let y=beginY; y<=endY; y++) for (let x=beginX; x<=endX; x++) {
      const key = x+"/"+y;
      for (const {node,draw} of atlasTiles.get(key) || []) attached.set(node,draw);
      for (const wire of atlasWireTiles.get(key) || []) nearbyWires.add(wire);
    }
  }
  for (const wire of atlasWiresByPath.get(selection) || []) nearbyWires.add(wire);
  const visibleReactions = new Set([...nearbyWires].map(wire => wire.reaction));
  for (const node of attached.keys()) {
    if (node.routes && !visibleReactions.has(node)) attached.delete(node);
  }
  let wireSetChanged = mountedAtlasRouting !== selection;
  if (wireSetChanged) {
    for (const link of mountedAtlasWires.values()) link.remove();
    mountedAtlasWires.clear();
    mountedAtlasRouting = selection;
  }
  for (const [node,item] of mountedAtlasItems) {
    if (attached.has(node) || pinching || item.contains(touchTarget) || item.contains(document.activeElement)) continue;
    item.remove();
    mountedAtlasItems.delete(node);
  }
  for (const [wire,link] of mountedAtlasWires) {
    if (nearbyWires.has(wire) || pinching || link.contains(touchTarget)) continue;
    wireSetChanged = true;
    link.remove();
    mountedAtlasWires.delete(wire);
  }
  for (const wire of nearbyWires) {
    if (mountedAtlasWires.has(wire)) continue;
    wireSetChanged = true;
    const artwork = drawAtlasWire(wire,atlasRoutingPlan("",wire.reaction.group));
    const selected = Boolean(selection && wire.reaction.routes.some(route => route.startsWith(selection+"/")));
    artwork.classList.toggle("is-selected", selected);
    mountedAtlasWires.set(wire,artwork);
    atlasWireLayer.append(artwork);
  }
  atlasCrossingsPending ||= wireSetChanged;
  if (atlasCrossingsPending && !pinching) {
    updateAtlasCrossings();
    atlasCrossingsPending = false;
  }
  for (const [node,draw] of attached) {
    if (mountedAtlasItems.has(node)) continue;
    const item = draw(node);
    if (node.id) item.classList.toggle("is-selected",visibleAtlasCompounds.has(node.id));
    if (selection) {
      for (const link of [item,...item.querySelectorAll("[data-paths]")]) {
        if (!link.dataset.paths) continue;
        updateAtlasReactionLink(link,selection);
        link.classList.toggle("is-selected",link.dataset.paths.split(" ")
          .some(route => route.startsWith(selection+"/")));
      }
    }
    mountedAtlasItems.set(node,item);
    atlasItemLayer.append(item);
  }
}

const atlasViewport = get("viewport");
let contextFrame;
let pointerPosition;
let keyboardPreview = false;
let contextTarget;

function reactionLabelBounds(target) {
  return (target.querySelector("[data-reaction-label]") || target.querySelector("text.cofactor-label:last-child") ||
    target.querySelector("text:last-child") || target).getBoundingClientRect();
}

function showReactionContext(target) {
  if (target === contextTarget) return;
  contextTarget?.classList.remove("is-in-context");
  target?.classList.add("is-in-context");
  contextTarget = target;

  const route = target?.dataset.atlasRoute || target?.dataset.reactionRoute;
  const record = reactionRecords.get(route);
  const path = record?.path || byId.get(route);
  const panel = get("atlas-reaction-context");
  panel.hidden = !path;
  if (!path) return;

  const label = target.querySelector(".flow-caption, [data-reaction-label]")?.textContent || target.textContent.trim();
  get("atlas-reaction-name").textContent = record ? path.title + "｜" + (label || record.step.title) : path.title;
}

function hoveredAtlasReaction() {
  if (!pointerPosition) return;
  const { x, y } = pointerPosition;
  const target = document.elementFromPoint(x, y)?.closest(reactionTargetSelector);
  if (target && atlasViewport.contains(target)) return target;
}

function updateAtlasContext() {
  if (contextFrame) return;
  contextFrame = requestAnimationFrame(() => {
    contextFrame = undefined;
    updateAtlasTiles();
    const view = atlasViewport.getBoundingClientRect();
    if (!view.width || !view.height) return;
    const inView = ({ left, right, top, bottom, width, height }) =>
      (width > 0 || height > 0) && left < view.right && right > view.left && top < view.bottom && bottom > view.top;
    const active = keyboardPreview && document.activeElement?.closest(reactionTargetSelector);
    const chosen = hoveredAtlasReaction() || active;
    showReactionContext(chosen && atlasViewport.contains(chosen) && inView(reactionLabelBounds(chosen))
      ? chosen : undefined);
  });
}

function clearAtlasPreview() {
  pointerPosition = undefined;
  keyboardPreview = false;
  showReactionContext(undefined);
}

atlasViewport.addEventListener("scroll", updateAtlasContext, { passive: true });
atlasViewport.addEventListener("figurezoom", updateAtlasContext);
for (const type of ["pointerover", "pointermove"]) {
  atlasViewport.addEventListener(type, (event) => {
    if (event.pointerType === "touch" || event.buttons) return;
    keyboardPreview = false;
    pointerPosition = { x: event.clientX, y: event.clientY };
    updateAtlasContext();
  });
}
atlasViewport.addEventListener("pointerdown", clearAtlasPreview);
atlasViewport.addEventListener("pointerleave", clearAtlasPreview);
atlasViewport.addEventListener("pointercancel", clearAtlasPreview);
window.addEventListener("blur", clearAtlasPreview);
atlasViewport.addEventListener("focusin", (event) => {
  if (!event.target.matches(":focus-visible")) return;
  pointerPosition = undefined;
  keyboardPreview = true;
  updateAtlasContext();
});
atlasViewport.addEventListener("focusout", updateAtlasContext);
new ResizeObserver(updateAtlasContext).observe(atlasViewport);
get("overview").addEventListener("click", (event) => {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest("a[href^='#']");
  if (!link) return;
  const fragment = link.getAttribute("href").slice(1);
  if (fragment === "map" || fragment.startsWith("map/")) {
    event.preventDefault();
    navigate(fragment);
    return;
  }
  if (!atlasWorld.contains(link)) return;
  if (link.matches(".atlas-frame-link") || fragment.startsWith("advanced/figure/")) {
    event.preventDefault();
    openAtlasReaction(fragment);
    return;
  }
  if (fragment.startsWith("compound/")) {
    event.preventDefault();
    openAtlasReaction(fragment);
    return;
  }
  const [id, slug, tab] = fragment.split("/");
  const path = byId.get(id);
  if (!path) return;
  event.preventDefault();
  if (!slug && link.matches(".atlas-overview-detail")) {
    openAtlasReaction(id);
  } else if (slug && path.steps.some((step, i) => stepKey(step, i) === slug)) {
    openAtlasReaction(id + "/" + slug + (tab ? "/" + tab : ""));
  } else {
    navigate("map/" + id);
  }
});

const returnButton = element("button", "← 全体図に戻る");
returnButton.id = "home";
returnButton.type = "button";
const pageReturn = element("div", "", "page-return");
pageReturn.append(returnButton);
document.addEventListener("click", event => {
  const destination = studyHistory.clickedLink(event);
  const current = new URL(location.href);
  if (!destination || destination.origin !== current.origin || destination.search !== current.search ||
      destination.pathname.replace(/\/index\.html$/, "/") !== current.pathname.replace(/\/index\.html$/, "/")) return;
  event.preventDefault();
  navigate(destination.hash.slice(1));
});
studyHistory.track(currentPageLabel);

function fallbackReturn() {
  const [id, stage] = location.hash.slice(1).split("/");
  if (id === "advanced") return ["advanced", "発展一覧"];
  if (get("advanced-nav-link").hasAttribute("aria-current")) return ["advanced/" + id, "発展"];
  if (get("review-nav-link").hasAttribute("aria-current")) {
    const section = id + "/" + stage;
    if (currentReaction && lectureChapters.has(id)) {
      return [lectureSections.has(section) ? section : id, "講義の復習"];
    }
    return ["review", "講義の復習"];
  }
  return isLectureReview(id, id + "/" + stage) ? ["review", "講義の復習"] : ["", "全体図"];
}

returnButton.addEventListener("click", () => {
  if (history.state?.studyBackLabel) {
    saveStudyView();
    history.back();
    return;
  }
  const [route] = fallbackReturn();
  history.replaceState(null, "", route ? "#" + route : location.pathname + location.search);
  routeFromHash();
});

function focusAtlas(route, camera) {
  positionAtlasRatedLabels();
  clearAtlasPreview();
  const [kind, segment] = route.split("/");
  // Treat bookmarks from the former frame titles as pathway links.
  const key = /^heading-\d+$/.test(segment || "") ? undefined : segment;
  const pathId = kind;
  atlasPathSelection(byId.has(pathId) ? pathId : undefined);
  const occurrence = kind === "occurrence" && /^\d+$/.test(key || "") ? atlasOccurrences[Number(key)] : undefined;

  if (camera) {
    atlasZoom.restore(camera);
  } else if (occurrence) {
    atlasZoom.focus({left:Math.max(0,occurrence.x-330),top:Math.max(0,occurrence.y-220),width:660});
  } else if (kind === "node" && atlasCore.has(key)) {
    const [, , , x, y] = atlasCore.get(key);
    atlasZoom.focus({left:atlasGraph.coreLeft+x-255,top:Math.max(0,y-155),width:510});
  } else {
    const point = (key ? atlasGraph.stepPositions.get(route) : undefined) ||
      atlasGraph.pathPoints.get(pathId)?.find(reaction => reaction.studyTrack) ||
      atlasGraph.pathPoints.get(pathId)?.find(reaction => !reaction.core) ||
      atlasGraph.pathPoints.get(pathId)?.[0];
    const [cycleX, cycleY] = atlasCitrateRing.center;
    const cycleRadius = atlasCitrateRing.radius;
    const glucoseX = atlasCore.get("glucose")[3];
    const [,oxLeft,oxTop,oxRight,oxBottom] = atlasRespirationFrame;
    const [,ketoneLeft,ketoneTop,ketoneRight,ketoneBottom] = atlasCoreFrames.find(([id]) => id === "ketone");
    const coreFocus = {
      control:{x:atlasGraph.coreLeft+atlasFedLayout.x+atlasFedLayout.width/2,
        y:atlasFedLayout.top-72,span:atlasFedLayout.width+90},
      glycogen:{x:atlasGraph.coreLeft+1195,y:180,span:660},
      ppp:{x:atlasGraph.coreLeft+2305,y:6,span:1450},
      tca:{x:atlasGraph.coreLeft+cycleX-28,y:2580,centered:true,
        span:2*cycleRadius+590,minHeight:1150},
      ketone:{x:atlasGraph.coreLeft+(ketoneLeft+ketoneRight)/2,y:(ketoneTop+ketoneBottom)/2,
        centered:true,span:ketoneRight-ketoneLeft+64,minHeight:470},
      gly:{x:atlasGraph.coreLeft+glucoseX+195,y:12,span:atlasViewport.clientWidth<600 ? 1350 : 1590},
      neo:{x:atlasGraph.coreLeft+1775,y:1410,span:970,minHeight:570},
      ox:{x:atlasGraph.coreLeft+(oxLeft+oxRight)/2,y:(oxTop+oxBottom)/2,
        centered:true,span:oxRight-oxLeft+64,minHeight:oxBottom-oxTop+64},
      "nitrogen-transport":{x:atlasGraph.coreLeft+450,y:944,span:930},
      aa:{x:atlasGraph.coreLeft+450,y:1570,centered:true,span:930,minHeight:740},
      urea:{x:atlasGraph.coreLeft+450,y:2423,centered:true,span:930,minHeight:1210},
      lactate:{x:atlasGraph.coreLeft+atlasCoriRing.center[0],y:atlasCoriRing.center[1],
        centered:true,span:670,minHeight:650},
    };
    const heading = atlasTopicHeadings.find(entry => entry.heading === pathId);
    const fermentationFrame = pathId === "yeast-fermentation" && !key
      ? atlasWorld.querySelector('[data-topic-frame="yeast-fermentation"]')?.getBBox() : null;
    const fermentationFocus = fermentationFrame && {
      x:fermentationFrame.x+fermentationFrame.width/2,
      y:fermentationFrame.y+fermentationFrame.height/2,
      span:fermentationFrame.width+64,minHeight:fermentationFrame.height+52,centered:true,
    };
    const topicFocus = heading && point ? {
      x:(heading.x+point.x)/2, y:Math.min(heading.y-52,point.y-140),
      span:Math.max(790,heading.headingWidth+130,Math.abs(heading.x-point.x)+440),
    } : undefined;
    const relatedGroup = atlasRelatedGroups.find(({items}) => items.some(([id,step]) => id===pathId && step==null));
    const networkRelatedGroup = !atlasGraph.pathPoints.get(pathId)?.length &&
      [...atlasNetworkRelatedPositions.values()].find(({items}) => items.some(([id]) => id===pathId));
    const relatedFocus = relatedGroup ? {
      x:atlasGraph.coreLeft+relatedGroup.x-400,y:relatedGroup.y-90,span:900,centered:true,
    } : networkRelatedGroup ? {
      x:networkRelatedGroup.x-140,y:networkRelatedGroup.y-110,span:720,centered:true,
    } : undefined;
    const shuttleEdge = pathId === "shuttles" && key
      ? atlasMapEdges.find(([,,id,step]) => id === pathId && step === key) : undefined;
    const shuttleRing = atlasRings[shuttleEdge?.[9]?.ring];
    const [glycerolFrame,aspartateFrame] = atlasShuttleFrames;
    const shuttleFrames = shuttleRing === atlasAspartateShuttle ? [aspartateFrame]
      : shuttleRing === atlasGlycerolShuttle ? [glycerolFrame]
      : atlasShuttleFrames;
    const shuttleLeft = Math.min(...shuttleFrames.map(frame => frame[1]));
    const shuttleTop = Math.min(...shuttleFrames.map(frame => frame[2]));
    const shuttleRight = Math.max(...shuttleFrames.map(frame => frame[3]));
    const shuttleBottom = Math.max(...shuttleFrames.map(frame => frame[4]));
    const shuttleFocus = pathId === "shuttles" ? {
      x:atlasGraph.coreLeft+(shuttleLeft+shuttleRight)/2, y:(shuttleTop+shuttleBottom)/2,
      span:shuttleRight-shuttleLeft+48, minHeight:shuttleBottom-shuttleTop+48, centered:true,
    } : undefined;
    const aminoBounds = !key && (atlasAminoCarbonFocus[pathId] ||
      atlasAminoPanels.find(([id]) => id===pathId)?.slice(2));
    const [aminoLeft,aminoTop,aminoRight,aminoBottom] = aminoBounds || [];
    const aminoFocus = aminoBounds && {
      x:atlasGraph.coreLeft+(aminoLeft+aminoRight)/2,y:(aminoTop+aminoBottom)/2,
      span:aminoRight-aminoLeft+48,minHeight:aminoBottom-aminoTop+56,centered:true,
    };
    const lipidFrame = key ? undefined : atlasLipidPanels.find(([id]) => id===pathId);
    const combinedLipidViews = {
      mediator:[3220+atlasUpperLipidShift,354,4900+atlasUpperLipidShift,1100],
      prostanoids:[3870+atlasUpperLipidShift,630,4900+atlasUpperLipidShift,1100],
      leukotrienes:[3220+atlasUpperLipidShift,427,3960+atlasUpperLipidShift],
      beta:[1360,1910,4350,2700],
      "carnitine-shuttle":[4260,1860,6450,2310],
      membrane:[5620,1910,atlasMembraneX+730,atlasMembraneY+1110],
    };
    const combinedLipidBounds = combinedLipidViews[pathId];
    const [lipidLeft,lipidTop,lipidRight,lipidBottom] = combinedLipidBounds || lipidFrame?.slice(2) || [];
    const lipidHeight = lipidFrame && (lipidBottom ?? lipidFrame[5])-lipidTop;
    const fitLipidHeight = lipidHeight && (combinedLipidBounds?.length === 4 || lipidHeight<850);
    const lipidFocus = lipidFrame && {
      x:atlasGraph.coreLeft+(lipidLeft+lipidRight)/2,
      y:fitLipidHeight ? lipidTop+lipidHeight/2 : lipidTop-25,
      span:lipidRight-lipidLeft+64,
      minHeight:fitLipidHeight ? lipidHeight+56 : 0,centered:fitLipidHeight,
    };
    const nucleotideFrame = !key && atlasNucleotidePanels.find(([id]) => id === pathId);
    const nucleotideFocus = nucleotideFrame && {
      x:atlasGraph.coreLeft+(nucleotideFrame[2]+nucleotideFrame[4])/2,
      y:(nucleotideFrame[3]+nucleotideFrame[5])/2,centered:true,
      span:nucleotideFrame[4]-nucleotideFrame[2]+60,minHeight:nucleotideFrame[5]-nucleotideFrame[3]+50,
    };
    const cancerBounds = pathId === "cancer" && !key ? atlasNetworkFrames.filter(frame => frame.id === pathId) : [];
    const cancerFocus = cancerBounds.length && (() => {
      const left = Math.min(...cancerBounds.map(({bounds}) => bounds[0]));
      const right = Math.max(...cancerBounds.map(({bounds}) => bounds[2]));
      const top = Math.min(...cancerBounds.map(({bounds}) => bounds[1]));
      const bottom = Math.max(...cancerBounds.map(({bounds}) => bounds[3]));
      return {x:(left+right)/2,y:(top+bottom)/2,span:right-left+64,minHeight:bottom-top+64,centered:true};
    })();
    const target = cancerFocus || nucleotideFocus || relatedFocus || shuttleFocus || fermentationFocus || aminoFocus || lipidFocus ||
      (!key && (coreFocus[pathId] || topicFocus)) || point;
    if (target) {
      const span = Math.max(target.span || (atlasViewport.clientWidth < 600 ? 780 : 1080),
        (target.minHeight || 0)*atlasViewport.clientWidth/Math.max(1,atlasViewport.clientHeight));
      const offsetY = target.centered ? atlasViewport.clientHeight * span / (2 * atlasViewport.clientWidth)
        : target.span ? 0 : 180;
      const top = target.studyTrack ? target.studyTrack[0].y-85 : target.y-offsetY;
      atlasZoom.focus({left:Math.max(0,target.x-span/2),top:Math.max(0,top),width:span});
    } else {
      const narrow = atlasViewport.clientWidth < 1000;
      atlasZoom.focus({left:atlasGraph.coreLeft,top:0,width:narrow ? 1200 : atlasLipidPanels[0][2]});
    }
  }
  updateAtlasTiles();
  updateAtlasContext();
}

function lectureReviewGroup(title, chapters) {
  const group = element("section", "", "lecture-review-group");
  const list = element("ul", "", "lecture-topic-list");
  for (const [route, chapter, stars] of chapters) {
    const link = element("a");
    link.href = "#" + route;
    link.append(element("span", chapter), lecturePriority(stars));
    const item = element("li");
    setStudyStars(item, stars);
    item.append(link);
    list.append(item);
  }
  const heading = element("h3", title);
  setStudyGroupHeading(heading, list.children);
  group.append(heading, list);
  return group;
}

function renderLectureReview() {
  const groups = get("lecture-review-groups");
  groups.replaceChildren();
  for (const [title, routes] of lectureReviewGroups) {
    const chapters = routes.filter(route => lectureChapters.has(route))
      .map(route => {
        const [name, foundation] = lectureChapters.get(route);
        return [route, name, importanceData[route]?.studyStars ?? foundation];
      })
      .sort((a, b) => b[2] - a[2] || (importanceData[b[0]]?.rate ?? 0) - (importanceData[a[0]]?.rate ?? 0));
    if (chapters.length) groups.append(lectureReviewGroup(title, chapters));
  }
}
renderLectureReview();

const progressCategories = ["代謝経路図", "講義の復習", "実験手法", "発展"];
const studyProgressPrerequisites = new Map([
  ["dna-replication", ["dna-structure"]],
  ["dna-repair", ["dna-replication"]],
  ["nuclear-transcription", ["dna-structure"]],
  ["chromatin-expression", ["nuclear-transcription"]],
  ["rna-splicing", ["nuclear-transcription"]],
  ["translation-decoding", ["rna-splicing"]],
  ["translation-cycle", ["translation-decoding"]],
  ["protein-sorting", ["translation-cycle"]],
  ["ubiquitin-proteasome", ["protein-sorting"]],
  ["macroautophagy", ["ubiquitin-proteasome"]],
  ["oncogenic-drivers", ["receptor-second-messengers"]],
  ["genome-chromosomes", ["dna-structure"]],
  ["population-genome-analysis", ["genome-chromosomes"]],
  ["single-cell-disease-omics", ["population-genome-analysis", "nuclear-transcription"]],
  ["genome-karyotype-band-review", ["genome-chromosomes"]],
  ["genome-bdna-coordinate-reading", ["genome-chromosomes"]],
  ["genomics-drug-discovery", ["population-genome-analysis"]],
  ["stroke-pqtl-mendelian-randomization", ["genomics-drug-discovery"]],
  ["tca", ["gly"]],
  ["ox", ["tca"]],
  ["neo", ["gly"]],
  ["glycogen", ["gly"]],
  ["control", ["neo", "glycogen"]],
  ["glucokinase-substrate-response-curve", ["enzyme-kinetics", "gly"]],
  ["urea", ["aa"]],
  ["folate-sulfur", ["aa"]],
  ["prostanoids", ["mediator"]],
  ["microscopy-resolution", ["microscopy-comparison"]],
  ["epifluorescence", ["intracellular-imaging-method-selection"]],
  ["gfp-fusion-imaging", ["epifluorescence"]],
  ["nitrogen-transport", ["glutamate-amino-acids"]],
  ["ketone", ["beta"]],
  ["leukotrienes", ["cytosolic-pla2"]],
  ["steroid-hormones", ["chol"]],
  ["vesicle-transport", ["er-protein-entry"]],
  ["endocytic-cargo-sorting", ["vesicle-transport"]],
]);
let studyProgressRequest;
let refreshStudyProgress;
const studyProgressScroll = get("study-progress").querySelector(".study-progress-scroll");
let studyProgressSaveTimer;

function readStudyProgressView() {
  return {
    category: get("study-progress-category").value,
    status: get("study-progress-status").value,
    openRanks: [...get("study-progress-groups").children].map(group => group.open),
    scrollTop: studyProgressScroll.scrollTop,
  };
}

function saveStudyProgressView() {
  clearTimeout(studyProgressSaveTimer);
  if (renderedStudyHash === "#progress" && location.hash === "#progress" && refreshStudyProgress) saveStudyView();
}

function scheduleStudyProgressSave() {
  clearTimeout(studyProgressSaveTimer);
  if (location.hash === "#progress") studyProgressSaveTimer = setTimeout(saveStudyProgressView, 300);
}

function restoreStudyProgressView() {
  clearTimeout(studyProgressSaveTimer);
  const entry = history.state?.studyEntry;
  const view = rememberedStudyView(entry)?.studyProgressView;
  if (view) {
    get("study-progress-category").value = view.category;
    get("study-progress-status").value = view.status;
    [...get("study-progress-groups").children].forEach((group, index) => {
      group.open = view.openRanks[index];
    });
  }
  refreshStudyProgress();
  if (view) requestAnimationFrame(() => {
    if (history.state?.studyEntry === entry && location.hash === "#progress") studyProgressScroll.scrollTop = view.scrollTop;
  });
}

studyProgressScroll.addEventListener("scroll", scheduleStudyProgressSave, { passive: true });

function orderStudyProgress(items) {
  // rate is expressed as a percentage in importance.json.
  const examScore = exam => 0.7 * (exam?.rate ?? 0) + 30 * Number(Boolean(exam?.inPool));
  const ranked = items.sort((a, b) =>
    b.stars - a.stars ||
    examScore(b.exam) - examScore(a.exam) ||
    Number(Boolean(b.exam?.currentExamReason)) - Number(Boolean(a.exam?.currentExamReason)) ||
    (b.exam?.rate ?? 0) - (a.exam?.rate ?? 0) ||
    (b.exam?.poolQuestionCount ?? b.exam?.poolQuestions?.length ?? 0)
      - (a.exam?.poolQuestionCount ?? a.exam?.poolQuestions?.length ?? 0) ||
    Number(Boolean(b.exam)) - Number(Boolean(a.exam)));
  const byItemId = new Map(items.map(item => [item.id, item]));
  const seen = new Set();
  const ordered = [];
  function add(item) {
    if (seen.has(item.id)) return;
    seen.add(item.id);
    for (const id of studyProgressPrerequisites.get(item.id) ?? []) {
      const prerequisite = byItemId.get(id);
      // Each star group is displayed independently.
      if (prerequisite?.stars === item.stars) add(prerequisite);
    }
    ordered.push(item);
  }
  for (const item of ranked) add(item);
  return ordered;
}

function studyProgressItems(methods) {
  const [metabolism, lecture, lab, advanced] = progressCategories;
  const rated = (id, title, category, href, routes = [id]) => {
    const exam = importanceData[id];
    return { id, title, category, href, routes, stars: exam?.studyStars, exam };
  };
  const pathways = data.pathways.map(path => {
    const chapter = lectureChapters.get(path.id);
    if (chapter) {
      const [title, , , sections] = chapter;
      const routes = sections.map(([id]) => path.id + "/" + id);
      return rated(path.id, title, lecture, "#" + path.id, routes);
    }
    const supplemental = isAtlasSupplement(path, -1);
    return rated(path.id, atlasTopicTitle(path), supplemental ? advanced : metabolism,
      "#" + (supplemental ? "advanced/" : "") + path.id);
  });
  const methodsWithPriority = methods.map(({ id, title }) =>
    rated(id, title, lab, window.studySearch.labMethodUrl(id)));
  const figures = atlasSupplementFigures.map(({ id, title }) => {
    const route = "advanced/figure/" + id;
    return { id: route, title, category: advanced, href: "#" + route, routes: [route], stars: 1 };
  });
  return orderStudyProgress([...pathways, ...methodsWithPriority, ...figures]);
}

function renderStudyProgress(items) {
  const content = get("study-progress-groups");
  const category = get("study-progress-category");
  const status = get("study-progress-status");
  for (const name of progressCategories) category.add(new Option(name, name));
  const ranks = [5, 4, 3, 2, 1].map(stars => {
    const group = element("details", "", "study-progress-rank");
    group.open = stars === 5;
    const summary = element("summary");
    const count = element("span");
    const progress = element("progress", "", "study-progress-bar");
    progress.setAttribute("aria-hidden", "true");
    summary.append(lecturePriority(stars), count, progress);
    const list = element("ul");
    group.append(summary, list);
    content.append(group);
    const rows = items.filter(item => item.stars === stars).map(item => {
      const row = element("li", "", "study-progress-row");
      const checkbox = element("input");
      checkbox.type = "checkbox";
      checkbox.setAttribute("aria-label", item.title + "を学習済みにする");
      const check = element("label");
      check.append(checkbox);
      const link = element("a", item.title);
      link.href = item.href;
      const meta = element("small");
      const label = element("div", "", "study-progress-item");
      label.append(link, meta);
      row.append(check, label);
      list.append(row);
      checkbox.addEventListener("change", () => {
        for (const route of item.routes) saveStudyCompletion(route, checkbox.checked);
        refreshStudyProgress();
      });
      return { item, row, checkbox, meta };
    });
    return { group, count, progress, rows };
  });
  refreshStudyProgress = () => {
    let completed = 0;
    let visible = 0;
    for (const { group, count, progress, rows } of ranks) {
      let rankTotal = 0;
      let rankCompleted = 0;
      let rankVisible = 0;
      for (const { item, row, checkbox, meta } of rows) {
        const checked = item.routes.filter(isStudyComplete).length;
        const complete = checked === item.routes.length;
        checkbox.checked = complete;
        checkbox.indeterminate = checked > 0 && !complete;
        meta.textContent = item.category + (item.routes.length > 1 ? " · 復習済み " + checked + " / " + item.routes.length : "");
        completed += Number(complete);
        const matchingCategory = !category.value || category.value === item.category;
        if (matchingCategory) {
          rankTotal++;
          rankCompleted += Number(complete);
        }
        row.hidden = !matchingCategory ||
          (status.value === "completed" && !complete) || (status.value === "remaining" && complete);
        rankVisible += Number(!row.hidden);
      }
      count.textContent = "学習済み " + rankCompleted + " / " + rankTotal;
      progress.max = Math.max(1, rankTotal);
      progress.value = rankCompleted;
      group.hidden = !rankVisible;
      visible += rankVisible;
    }
    get("study-progress-summary").textContent = "全体の学習済み " + completed + " / " + items.length;
    get("study-progress-empty").hidden = Boolean(visible);
  };
  for (const filter of [category, status]) filter.addEventListener("change", () => {
    refreshStudyProgress();
    saveStudyProgressView();
  });
  for (const { group } of ranks) group.addEventListener("toggle", scheduleStudyProgressSave);
  get("study-progress-filters").hidden = false;
  restoreStudyProgressView();
}

function showStudyProgress() {
  if (refreshStudyProgress) {
    restoreStudyProgressView();
    return;
  }
  get("study-progress-summary").textContent = "学習項目を読み込み中";
  studyProgressRequest ??= Promise.all([importanceReady, loadLabMethods()]).then(([, methods]) => {
    const items = studyProgressItems(methods);
    if (items.some(item => !Number.isInteger(item.stars) || item.stars < 1 || item.stars > 5)) {
      throw new Error("Missing study priority");
    }
    renderStudyProgress(items);
  }).catch(() => {
    studyProgressRequest = undefined;
    const retry = element("a", "再読み込み");
    retry.href = "#progress";
    retry.addEventListener("click", event => {
      event.preventDefault();
      if (Object.keys(importanceData).length) showStudyProgress();
      else location.reload();
    });
    get("study-progress-summary").replaceChildren("学習項目を読み込めなかった。", retry);
  });
}

window.addEventListener("storage", event => {
  if (event.key !== null && !event.key.startsWith(studyProgressPrefix)) return;
  if (event.storageArea !== localStorage) return;
  if (event.key === null) unsavedStudyProgress.clear();
  else unsavedStudyProgress.delete(event.key.slice(studyProgressPrefix.length));
  get("study-progress-warning").hidden = !unsavedStudyProgress.size;
  if (!get("study-progress").hidden) refreshStudyProgress?.();
  const detail = get("detail");
  const progress = detail.querySelector(".lecture-progress");
  if (!progress) return;
  const checklist = detail.querySelectorAll("[data-lecture-progress]");
  for (const checkbox of checklist) checkbox.checked = isStudyComplete(checkbox.dataset.lectureProgress);
  updateLectureProgress(checklist, progress);
});

let supplementZoom;
function renderAtlasSupplementFigure(figure) {
  const content = get("atlas-supplements-content");
  const heading = get("atlas-supplements-title");
  heading.textContent = "発展 · " + figure.title;
  setStudyStars(heading, 1);
  const [left,top,right,bottom] = figure.bounds;
  const width = right-left, height = bottom-top;
  const svg = svgElement("svg",{width,height,viewBox:`0 0 ${width} ${height}`,role:"group","aria-label":figure.title});
  const defs = svgElement("defs",{});
  const marker = get("atlas-network-arrow").cloneNode(true);
  marker.id = "atlas-supplement-arrow";
  defs.append(marker);
  svg.append(defs,atlasTopicFrame(figure.id,[2,2,width-2,height-2]));
  drawAtlasOverviewDiagrams(svg,figure);
  for (const arrow of svg.querySelectorAll('[marker-end="url(#atlas-network-arrow)"]')) {
    arrow.setAttribute("marker-end","url(#atlas-supplement-arrow)");
  }
  svg.addEventListener("click",event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const href = event.target.closest("a[href^='#']")?.getAttribute("href");
    if (!href) return;
    const route = href.slice(1);
    if (route.startsWith("map/") || route.startsWith("advanced/")) return;
    event.preventDefault();
    navigate(route, { figureBack: true });
  });
  const view = zoomable(svg,width);
  setStudyStars(view.panel, 1);
  content.replaceChildren(pageReturn, view.panel);
  supplementZoom = view.attach();
  get("atlas-supplements").querySelector(".path-scroll").scrollTop = 0;
  heading.focus();
}

function renderAtlasSupplements(pathId, focusHeading = true) {
  const panel = get("atlas-supplements");
  const heading = get("atlas-supplements-title");
  const content = get("atlas-supplements-content");
  content.replaceChildren();
  setStudyStars(heading, undefined);
  const path = byId.get(pathId);
  const supplementTitle = entry => isAtlasSupplement(entry, -1) ? entry.title : entry.title + "の補足";
  heading.textContent = path ? "発展 · " + supplementTitle(path) : "発展";
  if (path) setStudyStars(heading, supplementStars(path));
  const link = (label, route, stars) => {
    const item = element("a");
    item.href = "#"+route;
    item.append(element("span", label));
    if (stars) item.append(lecturePriority(stars));
    setStudyStars(item, stars);
    return item;
  };
  const list = element("ul", "", "lecture-topic-list");
  if (path) {
    content.append(link("発展一覧を見る","advanced"));
    if (isAtlasSupplement(path, -1)) content.append(link("経路図と講義資料", path.id, supplementStars(path)));
    path.steps.forEach((step,index) => {
      if (!isAtlasSupplement(path,index)) return;
      const item = element("li");
      item.append(link(step.title, stageRoute(path,index), supplementStars(path, index)));
      list.append(item);
    });
    const related = window.studySearch.relatedStudySection(
      supplementRelatedLinks(studyLinksForPath(path.id)), importanceData);
    const diagram = window.structureVectors ? scopedPathwayDiagram(path) : null;
    if (diagram?.supplemental.childElementCount) {
      supplementZoom?.disconnect();
      const view = zoomable(diagram.supplemental);
      setStudyStars(view.panel, supplementStars(path));
      content.append(view.panel);
      supplementZoom = view.attach();
    }
    content.append(list);
    if (related) content.append(related);
  } else {
    const figures = element("ul", "", "lecture-topic-list");
    for (const figure of atlasSupplementFigures) {
      const row = element("li");
      row.append(link(figure.title,"advanced/figure/"+figure.id,1));
      figures.append(row);
    }
    const figureHeading = element("h3","代謝経路の補足図");
    setStudyGroupHeading(figureHeading, figures.querySelectorAll("a"));
    content.append(figureHeading, figures);
    for (const [,groupName] of atlasGroups) {
      const rows = element("ul", "", "lecture-topic-list");
      for (const entry of atlasPathways) {
        if (entry.group !== groupName || !entry.steps.some((step,index) => isAtlasSupplement(entry,index))) continue;
        const row = element("li");
        row.append(link(supplementTitle(entry), "advanced/" + entry.id, supplementStars(entry)));
        rows.append(row);
      }
      if (!rows.childElementCount) continue;
      const groupHeading = element("h3", groupName);
      setStudyGroupHeading(groupHeading, rows.querySelectorAll("a"));
      content.append(groupHeading, rows);
    }
  }
  if (focusHeading) {
    panel.querySelector(".path-scroll").scrollTop = 0;
    heading.focus();
  }
}

let visibleMapRoute;
let visibleLectureFragment;
let renderedStudyEntry;
let renderedStudyHash;
let studyEntrySequence = 0;
const studyViews = new Map();

function rememberedStudyView(entry) {
  return studyViews.get(entry) ?? studyHistory.savedView(entry) ?? history.state;
}

function studyScroller() {
  if (!get("detail").hidden) return get("detail").querySelector(".lecture-chapter-scroll") || get("detail");
  return document.querySelector(
    "#reaction-view:not([hidden]) .path-scroll, #lecture-review:not([hidden]) .path-scroll, " +
    "#atlas-supplements:not([hidden]) .path-scroll"
  );
}

function studyZooms() {
  if (!get("reaction-view").hidden) return stepZooms;
  if (!get("detail").hidden && panelZoom) return [panelZoom];
  if (!get("atlas-supplements").hidden && supplementZoom) return [supplementZoom];
  return [];
}

function studyDisclosures() {
  return [...(studyScroller()?.querySelectorAll("details:not(.study-guide-toggle):not(.study-priority-filter)") || [])];
}

function saveStudyView() {
  if (!renderedStudyEntry) return;
  clearTimeout(studyProgressSaveTimer);
  const view = {
    atlasCamera: visibleMapRoute ? atlasZoom.view() : undefined,
    studyScrollTop: studyScroller()?.scrollTop,
    figureViews: studyZooms().map(zoom => zoom.view()),
    studyDisclosures: studyDisclosures().map(details => details.open),
    studyProgressView: renderedStudyHash === "#progress" && refreshStudyProgress ? readStudyProgressView() : undefined,
  };
  studyViews.set(renderedStudyEntry, view);
  studyHistory.saveView(renderedStudyEntry, view);
  if (renderedStudyEntry === history.state?.studyEntry) history.replaceState({ ...history.state, ...view }, "");
}

function restoreStudyView(view) {
  const disclosures = studyDisclosures();
  view.studyDisclosures?.forEach((open, index) => {
    const details = disclosures[index];
    if (details) details.open = open;
  });
  studyZooms().forEach((zoom, index) => {
    if (view.figureViews?.[index]) zoom.restore(view.figureViews[index]);
  });
  if (view.studyScrollTop !== undefined) {
    const scroll = studyScroller();
    if (scroll) scroll.scrollTop = view.studyScrollTop;
  }
}

let vectorLoad;
let pendingVectorRoute;
function loadDetailVectors() {
  if (!vectorLoad) {
    const script = document.createElement("script");
    script.src = "structure-vectors.js?v=spaced-hashed-wedges";
    vectorLoad = new Promise((resolve,reject) => {
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        vectorLoad = undefined;
        reject();
      };
    });
    document.head.append(script);
  }
  return vectorLoad;
}

function routeFromHash() {
  const [id, slug, tab] = location.hash.slice(1).split("/");
  const path = byId.get(id);
  const index = path?.steps.findIndex((step, number) => stepKey(step, number) === slug) ?? -1;
  const advanced = index >= 0 && tab === "advanced" && hasAdvanced(path, index);
  const chapterRoute = id + (slug ? "/" + slug : "");
  const figure = id === "advanced" && slug === "figure" ? atlasSupplementFigures.find(entry => entry.id === tab) : null;
  const mapReaction = (history.state?.mapBack !== undefined || history.state?.figureBack) && atlasExamSteps.get(id)?.has(slug);
  const explicitReaction = index >= 0 && (tab === "reaction" || advanced);
  const lecture = lectureChapters.has(id) && !mapReaction && !explicitReaction;
  const lectureSection = lectureSections.has(chapterRoute);
  const lectureTopic = isLectureReview(id, chapterRoute);
  if (!mapReaction && !explicitReaction && lectureTopic && (slug || !path) && (!lectureSection || tab)) {
    const migrated = chapterRoute === "ox/ox-maternal-mtdna" ? "genome-chromosomes/genome-inheritance-patterns"
      : index >= 0 && !lectureSection ? stageRoute(path, index) + "/reaction"
      : lectureSection ? chapterRoute : lecture ? id : "review";
    history.replaceState(history.state, "", "#" + migrated);
    routeFromHash();
    return;
  }
  if (id === "map" && slug === "group") {
    const pathId = {sugar:"gly", nitrogen:"aa", energy:"tca", lipid:"beta", nucleic:"nuc",
      regulation:"receptor-second-messengers"}[tab];
    history.replaceState(history.state,"","#map/"+(pathId || "top"));
    routeFromHash();
    return;
  }
  if (id === "map" && atlasSupplementFigures.some(entry => entry.id === slug && entry.id !== "mediator" && (entry.key ? entry.key === tab : !tab))) {
    history.replaceState(history.state,"","#advanced/figure/"+slug);
    routeFromHash();
    return;
  }
  if (id === "map" && byId.has(slug)) {
    const target = byId.get(slug);
    const step = target.steps.findIndex((record,index) => stepKey(record,index) === tab);
    if (isAtlasSupplement(target,step)) {
      const route = step >= 0 ? stageRoute(target,step) : "advanced/"+slug;
      history.replaceState(history.state,"","#"+route);
      routeFromHash();
      return;
    }
    if (additionalStudySteps.has(slug)) {
      history.replaceState(history.state, "", "#" + (step >= 0 ? stageRoute(target, step) : slug));
      routeFromHash();
      return;
    }
  }
  if (id === "advanced" && additionalStudySteps.has(slug) &&
      !byId.get(slug).steps.some((step, index) => isAtlasSupplement(byId.get(slug), index))) {
    history.replaceState(history.state, "", "#" + slug);
    routeFromHash();
    return;
  }
  const compound = id === "compound" ? compoundRoute(slug) : "";
  const pathway = id === "pathway" && Object.hasOwn(pathwayOverviews, slug) ? "pathway/" + slug : "";
  const to = path?.id || compound || pathway;
  const lectureUsesBondMarks = lecture && lectureChapters.get(id)[3].some(([section]) =>
    lectureFigures[section]?.some(([kind, , figure]) => kind === "chemistry" && figure.sites));
  if ((lectureUsesBondMarks || (path || compound) && (!lecture || pathDetailMaps.has(to)) ||
      id === "advanced" && byId.has(slug) || pathway && Object.hasOwn(overviewCycleFigures, slug)) && !window.structureVectors) {
    const before = location.hash;
    if (pendingVectorRoute !== before) {
      pendingVectorRoute = before;
      loadDetailVectors().then(() => {
        if (location.hash === before) routeFromHash();
      }, () => {
        if (pendingVectorRoute === before) pendingVectorRoute = undefined;
        if (location.hash === before) {
          const retry = element("button","再読み込み");
          retry.type = "button";
          retry.addEventListener("click",() => { get("dialog").close(); routeFromHash(); });
          openDialog("構造式を読み込めなかった",retry);
        }
      });
    }
    return;
  }
  const stepRoute = index < 0 ? "" : stageRoute(path, index);
  const stepFragment = stepRoute + (advanced ? "/advanced" : "");
  const reviewIndex = id === "review";
  const supplementIndex = id === "advanced";
  const progressIndex = id === "progress";
  const reviewing = reviewIndex || lecture || (explicitReaction && !mapReaction && lectureChapters.has(id));
  const changed = selected !== to || selectedLecture !== lecture;
  const reaction = lecture ? "" : stepFragment;
  const reactionChanged = reaction !== currentReaction;
  const wasReviewIndex = !get("lecture-review").hidden;
  const wasProgressIndex = !get("study-progress").hidden;
  const mapRoute = to || reviewIndex || supplementIndex || progressIndex ? null : id === "map" ? [slug, tab].filter(Boolean).join("/") || "index" : "top";
  if (!history.state?.studyEntry) history.replaceState({
    ...history.state, studyEntry: performance.timeOrigin + ":" + ++studyEntrySequence,
  }, "");
  const entry = history.state.studyEntry;
  const sameView = entry === renderedStudyEntry && location.hash === renderedStudyHash;
  if (sameView) return;
  saveStudyView();
  const savedView = rememberedStudyView(entry);
  get("review-nav-link").removeAttribute("aria-current");
  get("advanced-nav-link").removeAttribute("aria-current");
  get("map-nav-link").removeAttribute("aria-current");
  get("progress-nav-link").removeAttribute("aria-current");
  const supplemental = supplementIndex || Boolean(path && isAtlasSupplement(path,index));
  get(progressIndex ? "progress-nav-link" : reviewing ? "review-nav-link" : supplemental ? "advanced-nav-link" : "map-nav-link").setAttribute("aria-current", "page");
  const historyBackLabel = history.state.studyBackLabel;
  returnButton.textContent = historyBackLabel ? "← " + historyBackLabel + "に戻る" : "← " + fallbackReturn()[1] + "へ";
  if (changed || reactionChanged) {
    if (get("dialog").open) get("dialog").close();
    select(to, lecture);
    // Each fragment shows exactly one main view.
    get("overview").hidden = Boolean(to);
    get("detail").hidden = !to || Boolean(reaction);
    get("reaction-view").hidden = !reaction;
    if (reactionChanged) {
      currentReaction = reaction;
      if (reaction) openStep(path, index, advanced);
      else {
        stepZooms.splice(0).forEach(zoom => zoom.disconnect());
        get("reaction-view").replaceChildren();
      }
    }
  }
  get("overview").hidden = Boolean(to || reviewIndex || supplementIndex || progressIndex);
  get("atlas-supplements").hidden = !supplementIndex;
  supplementZoom?.disconnect();
  supplementZoom = undefined;
  if (figure) renderAtlasSupplementFigure(figure);
  else if (supplementIndex) renderAtlasSupplements(slug);
  get("lecture-review").hidden = !reviewIndex;
  if (reviewIndex && !wasReviewIndex) get("lecture-review-title").focus({ preventScroll: true });
  get("study-progress").hidden = !progressIndex;
  if (progressIndex) {
    const title = get("study-progress-title");
    if (!wasProgressIndex) {
      showStudyProgress();
      title.focus({ preventScroll: true });
    }
  }
  if (to) {
    const body = get(reaction ? "reaction-view" : "detail");
    body.firstElementChild.prepend(pageReturn);
  }
  else if (historyBackLabel && mapRoute) {
    get("overview").querySelector(".map-heading").prepend(pageReturn);
  } else if (historyBackLabel && (reviewIndex || supplementIndex || progressIndex)) {
    get(reviewIndex ? "lecture-review-title" : supplementIndex ? "atlas-supplements-title" : "study-progress-title").before(pageReturn);
  } else if (!figure) pageReturn.remove();
  if ((changed || reactionChanged) && !reaction) {
    const origin = reactionChanged && stepOrigin?.isConnected ? stepOrigin
      : to ? returnButton : get("map-nav-link");
    origin.focus({ preventScroll: true });
    if (reactionChanged) stepOrigin = null;
  }
  const lectureFragment = lecture ? chapterRoute : undefined;
  if (lecture && lectureFragment !== visibleLectureFragment) jumpToLectureSection(lectureFragment);
  visibleLectureFragment = lectureFragment;
  if (mapRoute) focusAtlas(mapRoute, savedView.atlasCamera);
  visibleMapRoute = mapRoute;
  if (!lecture && savedView.studyScrollTop === undefined) {
    const scroll = studyScroller();
    if (scroll) scroll.scrollTop = 0;
  }
  restoreStudyView(savedView);
  renderedStudyEntry = entry;
  renderedStudyHash = location.hash;
}
history.scrollRestoration = "manual";
if (!history.state?.studyBackLabel) {
  const label = studyHistory.previousLabel();
  if (label) history.replaceState({ ...history.state, studyBackLabel: label }, "");
}
routeFromHash();
get("close").addEventListener("click", () => get("dialog").close());
get("search").addEventListener("input", search);
get("search").addEventListener("focus", search);
get("search").addEventListener("keydown", (event) => {
  if (event.isComposing) return;
  if (event.key === "Escape") get("matches").hidden = true;
  if (event.key === "Enter") get("matches").querySelector("button")?.click();
  if (event.key === "ArrowDown") get("matches").querySelector("button")?.focus();
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".toolbar")) get("matches").hidden = true;
});
window.addEventListener("hashchange", routeFromHash);
window.addEventListener("popstate", routeFromHash);
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  const entry = history.state?.studyEntry;
  // WebKit can reset nested scrollers after the first frame of a restored page.
  setTimeout(() => {
    if (entry !== history.state?.studyEntry) return;
    const view = rememberedStudyView(entry);
    if (visibleMapRoute && view.atlasCamera) atlasZoom.restore(view.atlasCamera);
    restoreStudyView(view);
    if (location.hash === "#progress" && refreshStudyProgress) restoreStudyProgressView();
  }, 0);
});
window.addEventListener("pagehide", () => {
  saveStudyView();
  // Leave the cached page ready to display the reaction without a stale modal.
  get("dialog").close();
});
