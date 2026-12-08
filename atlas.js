"use strict";

// The principal reaction sequences meet at the compounds shown at their junctions.
const atlasFedClearance = 250;
const atlasUpperSpacing = 120;
const atlasSize = {width:7220,height:4055};
const atlasRespirationTop = 2254;
const atlasRespirationFrame = ["ox",2660,atlasRespirationTop,3788,atlasRespirationTop+790];
const atlasYeastTop = 1105;
const atlasYeastFrame = ["yeast-fermentation",-662,atlasYeastTop,-24,atlasYeastTop+734];
const atlasRespirationRows = [
  ["concept-1","複合体Ⅰ",
    ["nadh","C00004","NADH"],["nad","C00003","NAD⁺"],
    {inputs:["C00399",{compound:"C00080",label:"5 H⁺（基質）"}],
      outputs:["C00390",{compound:"C00080",label:"4 H⁺（膜間腔）"}]}],
  ["concept-2","複合体Ⅱ（コハク酸デヒドロゲナーゼ）",
    ["ox-succinate","C00042","コハク酸"],["ox-fumarate","C00122","フマル酸"],
    {inputs:["C00399"],outputs:["C00390"]}],
  ["concept-3","複合体Ⅲ",
    ["ox-quinol","C00390","ユビキノール（QH₂）"],["ox-quinone","C00399","ユビキノン（Q）"],
    {inputs:[{compound:"C00125",label:"2 Cyt c（酸化型）"},{compound:"C00080",label:"2 H⁺（基質）"}],
      outputs:[{compound:"C00126",label:"2 Cyt c（還元型）"},{compound:"C00080",label:"4 H⁺（膜間腔）"}]}],
  ["concept-4","複合体Ⅳ",
    ["ox-cyt-reduced","C00126","2 Cyt c（還元型）"],["ox-cyt-oxidized","C00125","2 Cyt c（酸化型）"],
    {inputs:[{compound:"C00007",label:"½ O₂"},{compound:"C00080",label:"4 H⁺（基質）"}],
      outputs:["C00001",{compound:"C00080",label:"2 H⁺（膜間腔）"}]}],
  ["concept-5","ATP合成酵素",
    ["adp","C00008","ADP"],["atp","C00002","ATP"],{inputs:["C00009"]}],
];
const atlasRespirationNodes = atlasRespirationRows.flatMap(([, ,from,to],index) => {
  const [,left,top,right] = atlasRespirationFrame;
  const y = top+108+145*index-(index===4 ? 26 : 0);
  return [[...from,left+180,y],[...to,right-180,y]];
});
const atlasShuttleFrames = [
  ["shuttles",3830,atlasRespirationTop,4636,atlasRespirationTop+759],
  ["shuttles",4678,atlasRespirationTop,5544,atlasRespirationTop+759],
];
const atlasBranchedChainFrame = ["isoleucine-valine-degradation",390,3020,1680,3570];
const atlasIsoleucineY = 3155;
const atlasValineY = 3415;
const atlasPropionylX = 1540;
const atlasBranchedAcetylX = 1338;
const atlasBranchedAcetylY = 3288;
const atlasAmineLeft = -950;
const atlasAmineTop = 3012;
const atlasCatecholamineY = atlasAmineTop+184;
const atlasTyrosineX = 1095;
const atlasDopaX = atlasAmineLeft+1127;
const atlasCoreShift = {
  sugar:440+atlasFedClearance+atlasUpperSpacing,
};
// Shared junctions stay highlighted even when drawn once.
const atlasJunctionCompounds = new Set([
  "C00092", // Glucose 6-phosphate
  "C00111", // Dihydroxyacetone phosphate
  "C00117", // Ribose 5-phosphate
  "C00022", // Pyruvate
  "C00024", // Acetyl-CoA
  "C00049", // L-Aspartate
  "C00122", // Fumarate
  "C00091", // Succinyl-CoA
  "C00187", // Cholesterol connects synthesis to the membrane and transport topics.
]);
const atlasAminoPanels = [
  ["leucine-degradation","ロイシンの分解",930,1060,1316,2110],
  [atlasBranchedChainFrame[0],"イソロイシンとバリンの分解",...atlasBranchedChainFrame.slice(1)],
  ["phenylalanine-tyrosine","フェニルアラニン・チロシンの分解",930,2277,1680,2740],
  ["biogenic-amines","ドーパミンの合成",-315,atlasAmineTop,330,atlasAmineTop+340],
  ["folate-sulfur","葉酸の一炭素代謝とメチオニンの再生",4410,1272,5540,1848],
];
const atlasAminoCarbonFocus = {
  "biogenic-amines":[-315,2558,1095,atlasAmineTop+340],
  "leucine-degradation":[908,1490,2635,3130],
  "isoleucine-valine-degradation":[370,2790,2300,3580],
  "phenylalanine-tyrosine":[910,2055,2640,3130],
};
const atlasBranchedChainNodes = [
  ["ile","C00407","L-イソロイシン",515,atlasIsoleucineY],
  ["ile-keto","C00671","3-メチル-2-オキソペンタン酸",855,atlasIsoleucineY],
  ["ile-coa","C15980","(S)-2-メチルブチリルCoA",1195,atlasIsoleucineY],
  ["ile-methylacetoacetyl-coa","C03344","2-メチルアセトアセチルCoA",atlasPropionylX,atlasIsoleucineY],
  ["ile-acetyl-coa","C00024","アセチルCoA",atlasBranchedAcetylX,atlasBranchedAcetylY],
  ["val","C00183","L-バリン",515,atlasValineY],
  ["val-keto","C00141","3-メチル-2-オキソ酪酸",855,atlasValineY],
  ["val-coa","C00630","イソブチリルCoA",1195,atlasValineY],
  ["propionyl-coa","C00100","プロピオニルCoA",atlasPropionylX,atlasValineY],
];
const atlasAminoNodes = [
  ["phe","C00079","L-フェニルアラニン",1095,2400],
  ["phenylpyruvate","C00166","フェニルピルビン酸",1490,2400],
  ["tyr","C00082","L-チロシン",atlasTyrosineX,2630],
  ["fumarylacetoacetate","C01061","4-フマリルアセト酢酸",1500,2630],
  ["dopa","C00355","L-DOPA",atlasDopaX,atlasCatecholamineY],
  ["dopamine","C03758","ドーパミン",atlasDopaX-332,atlasCatecholamineY],
  ["noradrenaline","C00547","ノルアドレナリン",atlasDopaX-664,atlasCatecholamineY],
  ["adrenaline","C00788","アドレナリン",atlasDopaX-996,atlasCatecholamineY],
  ...[
    ["trp","C00078","L-トリプトファン",162,394],
    ["hydroxytrp","C00643","5-ヒドロキシトリプトファン",494,394],
    ["serotonin","C00780","セロトニン",826,394],
    ["his","C00135","L-ヒスチジン",162,600],
    ["histamine","C00388","ヒスタミン",494,600],
    ["glutamate-gaba","C00025","L-グルタミン酸",826,600],
    ["gaba","C00334","GABA",1158,600],
  ].map(([key,id,label,x,y]) => [key,id,label,atlasAmineLeft+x,atlasAmineTop+y]),
  ...atlasBranchedChainNodes,
  ["leu","C00123","L-ロイシン",1080,1160],
  ["leu-keto","C00233","α-ケトイソカプロン酸",1080,1370],
  ["leu-coa","C02939","イソバレリルCoA",1080,1570],
  ["leu-hmg-coa","C00356","HMG-CoA",1080,1780],
  ["leu-acetyl-coa","C00024","アセチルCoA",1205,1975],
  ["folate-glycine","C00037","グリシン",4500,1425],
  ["folate-serine","C00065","L-セリン",4500,1545],
  ["folate-homocysteine","C00155","L-ホモシステイン",5140,1440],
  ["dhf","C00415","ジヒドロ葉酸",4510,1668],
  ["thf","C00101","テトラヒドロ葉酸（THF）",0,0],
  ["methylene-thf","C00143","5,10-メチレンTHF",0,0],
  ["methyl-thf","C00440","5-メチルTHF",0,0],
  ["methionine","C00073","L-メチオニン",5160,1658],
  ["sam","C00019","SAM",5435,1658],
];
const atlasMembraneX = 6090;
const atlasMembraneY = 2349;
const atlasConnectedLipidPanels = [
  ["fa","細胞質の脂肪酸合成",6100,230,6700,2225],
  ["carnitine-shuttle","カルニチンシャトル",4330,1930,5620,2200],
  ["beta","脂肪酸のβ酸化",2590,1954,4310,2200],
  ["beta","脂肪酸の活性化",5640,1930,6080,2225],
  ["membrane","中性脂肪と膜脂質",atlasMembraneX-280,atlasMembraneY-95,atlasMembraneX+730,atlasMembraneY+1110],
];
// Keep the lipid modules together, leaving the space beside the PPP for nucleotides.
const atlasUpperLipidShift = 1180;
const upperLipidOffset = id => [
  id === "adipocyte-lipolysis" ? 1730 : atlasUpperLipidShift,
  id === "chol" ? 0 : id === "adipocyte-lipolysis" ? 3150 : -320,
];
const atlasUpperLipidPanels = [
  ["chol","コレステロールの合成",3220,24,4900,310],
  ["adipocyte-lipolysis","脂肪動員",3220,334,4900,650],
  ["cytosolic-pla2","ホスホリパーゼA₂によるアラキドン酸の遊離",3220,674,3860,970],
  ["mediator","アラキドン酸カスケード：COX経路",3884,674,4900,970],
  ["leukotrienes","ロイコトリエンの合成",3220,994,3960,1568],
  ["prostanoids","プロスタノイドの分岐",3984,994,4900,1420],
];
const atlasLipidPanels = [
  ...atlasUpperLipidPanels.map(([id,label,left,top,right,bottom]) => {
    const [dx,dy] = upperLipidOffset(id);
    return [id,label,left+dx,top+dy,right+dx,bottom+dy];
  }),
  ...atlasConnectedLipidPanels,
];
const atlasNucleotidePanels = [
  ["purine","プリンの新規合成",2620,400,3980,1215],
  ["base-degradation","プリンの分解",2908,1240,3980,1740],
  ["pyr","ピリミジンの新規合成",2620,24,3980,377],
  ["nuc","dTMPの合成",4004,188,4378,1906],
];
const atlasAminoAliases = {"aa/R00945-7":"folate-sulfur/folate-serine"};

const atlasSupplementFigures = [
  {
    id:"mediator", title:"COXの2段階反応とプロスタノイドの作用",
    bounds:[0,0,1120,445],
    nodes:[[135,154,"アラキドン酸","C00219"],[560,154,"PGG₂","C05956"],[985,154,"PGH₂","C00427"]],
    arrows:[
      ["M208 154 H486",347,106,"COX：酸素化","mediator/R01590-2",
        {inputs:[{compound:"C00007",count:"2"}],partnerReach:52}],
      ["M633 154 H911",772,106,"COX：過酸化物の還元","mediator/R00073-3"],
    ],
    sections:[[42,292,"PGH₂から生じるプロスタノイドの作用"]],
    links:[[215,346,"PGI₂：血小板凝集を抑制","#prostanoids/pgi-synthase"],
      [560,346,"TXA₂：血小板凝集を促進","#prostanoids/txa-synthase"],
      [890,346,"PGE₂：炎症・痛み・発熱","#prostanoids/pge-synthase"],
      [560,399,"COX-1・COX-2とNSAIDs","#mediator/lipid-mediator-drug-targets"]],
  },
  {
    id:"neo", key:"neo-malate-export", title:"糖新生：ピルビン酸からグルコースへ（リンゴ酸経由）",
    bounds:[1720,3150,3190,3885],
    sections:[[42,86,"細胞質"],[635,151,"ミトコンドリア基質"],[1030,531,"細胞質"]],
    boundaries:[
      ["M520 104 H1440 V495 H520 Z",534,93,"外膜"],
      ["M603 128 H1410 V464 H603 Z",621,117,"内膜"],
    ],
    nodes:[
      [185,207,"ピルビン酸","C00022"],[748,207,"ピルビン酸","C00022"],
      [1034,207,"オキサロ酢酸","C00036"],[1305,207,"L-リンゴ酸","C00149"],
      [280,397,"L-リンゴ酸","C00149"],[280,626,"オキサロ酢酸","C00036"],
      [555,626,"PEP","C00074"],[940,626,"グルコース6-リン酸","C00092"],
      [1360,626,"グルコース","C00031"],
    ],
    arrows:[
      ["M254 207 H679",377,164,"ピルビン酸の取り込み\n外膜ポリン・MPC（内膜）","neo/neo-pyruvate-import",{transport:true}],
      ["M817 207 H965",890,163,"ピルビン酸\nカルボキシラーゼ","neo/R00344-1",
        {inputs:["C00002","C00288"],outputs:["C00008","C00009"],partnerReach:61}],
      ["M1103 207 H1236",1166,153,"リンゴ酸脱水素酵素（MDH2）","neo/neo-mdh2",
        {inputs:["C00004","C00080"],outputs:["C00003"],partnerReach:61}],
      ["M1305 265 V337 Q1305 397 1239 397 H349",395,329,"リンゴ酸の搬出\nジカルボン酸担体（内膜）","neo/neo-malate-export",{transport:true}],
      ["M280 458 V567",137,515,"リンゴ酸デヒドロゲナーゼ\n（MDH1）","neo/neo-mdh1",
        {inputs:["C00003"],outputs:["C00004","C00080"],partnerSide:-1,partnerReach:74,partnerSpread:28}],
      ["M349 626 H485",417,575,"PEPカルボキシキナーゼ","neo/R00431-2",
        {inputs:["C00044"],outputs:["C00035","C00011"],partnerReach:61}],
      ["M625 626 H846",736,626,"糖新生の中間反応","neo",{summary:true}],
      ["M1034 626 H1290",1162,626,"小胞体で脱リン酸化","neo/R00303-4",{summary:true}],
    ],
    labels:[
      [561,286,"膜間腔"],[972,355,"オキサロ酢酸は内膜を直接通れない"],
      [628,537,"生じたNADHは糖新生のGAPDH反応で使う"],
    ],
  },
  {
    id:"receptor-second-messengers", key:"", title:"PIP₂の分岐とcAMPの生成",
    bounds:[3225,3060,4760,3790],
    sections:[[34,82,"膜リン脂質の反応"],[38,506,"アデニル酸シクラーゼによるcAMPの生成"]],
    nodes:[
      [200,200,"PI(4,5)P₂","pubchem-5497157"],[746,129,"DAG","chebi-75728"],
      [746,292,"イノシトール1,4,5-三リン酸","C01245"],
      [1065,411,"PI(3,4,5)P₃","literature-1308302"],
      [200,625,"ATP","C00002"],[746,625,"3′,5′-環状AMP（cAMP）","C00575"],
    ],
    arrows:[
      ["M270 188 H390 C495 188 498 129 600 129 H677",588,84,"PLCβ","receptor-second-messengers/receptor-gq-plc",
        {inputs:["C00001"],partnerAt:.27,partnerSide:-1,partnerReach:47,partnerSpread:28}],
      ["M390 188 C505 188 492 292 615 292 H677",0,0,""],
      ["M270 218 C452 218 451 411 650 411 H996",878,370,"PI3K","receptor-second-messengers/receptor-pi3k",
        {inputs:["C00002"],outputs:["C00008"],partnerAt:.79}],
      ["M269 625 H677",472,580,"アデニル酸シクラーゼ","receptor-second-messengers/receptor-camp",
        {outputs:["C00013"],partnerReach:56}],
      ["M815 129 H1029",0,0,"",null,{signal:true}],
      ["M815 292 H1029",0,0,"",null,{signal:true}],
      ["M815 625 H920 C978 625 1001 601 1044 601",0,0,"",null,{signal:true}],
      ["M920 625 C978 625 1001 660 1044 660",0,0,"",null,{signal:true}],
      ["M1133 411 H1202",0,0,"",null,{signal:true}],
    ],
    labels:[[473,550,"Gαsで促進・Gαiで抑制"]],
    links:[
      [1260,145,"DAGがPKCを膜に動員し活性化","#receptor-second-messengers/receptor-gq-plc"],
      [1260,307,"IP₃受容体を介して\n小胞体からCa²⁺を放出","#receptor-second-messengers/receptor-gq-plc"],
      [1367,435,"Aktを膜に動員して活性化\nGSK3βなどを介して糖代謝を調節","#lipid-signaling-and-messengers/lipid-pi3k-akt-response"],
      [1280,606,"PKAを介してグリコーゲン分解を促進","#receptor-second-messengers/receptor-pka-glycogen"],
      [1280,665,"PKAを介して脂肪細胞の脂肪分解を促進","#adipocyte-lipolysis/adipose-pka-control"],
    ],
  },
  {
    id:"sterol-homeostasis", key:"", title:"SREBP2によるコレステロール合成と取り込みの調節",
    bounds:[3225,3830,4760,4420],
    sections:[[39,85,"細胞内コレステロール低下時"]],
    labels:[
      [215,155,"小胞体のSCAP–SREBP2"],[650,155,"ゴルジ体のSREBP2"],[1125,155,"核内のSREBP2"],
      [311,270,"HMG-CoA還元酵素の発現↑"],[1090,270,"LDL受容体の発現↑"],
      [857,539,"細胞内"],[1340,539,"細胞外"],
    ],
    nodes:[
      [130,418,"HMG-CoA","C00356"],[495,418,"メバロン酸","C00418"],
      [855,418,"コレステロール（細胞内）","C00187"],[1340,418,"LDL中のコレステロール","C00187"],
    ],
    arrows:[
      ["M333 149 H548",439,127,"COPII小胞で輸送","sterol-homeostasis/sterol-srebp-transport",{transport:true}],
      ["M747 149 H1030",891,149,"S1P・S2Pによる切断","sterol-homeostasis/sterol-srebp-s2p",{summary:true}],
      ["M1125 170 V180 C1125 205 1090 211 1057 211 H353 Q311 211 311 241",720,202,"SREへの結合","sterol-homeostasis/sterol-sre",{signal:true}],
      ["M1125 180 C1125 207 1090 213 1090 241",0,0,"",null,{signal:true}],
      ["M311 280 V355",0,0,"",null,{signal:true}],
      ["M1090 280 V360",0,0,"",null,{signal:true}],
      ["M199 418 H426",311,383,"HMG-CoA還元酵素","chol/R02082-3",
        {inputs:[{compound:"C00005",count:"2"}],outputs:[{compound:"C00006",count:"2"},"C00010"]}],
      ["M572 418 H770",675,418,"メバロン酸経路","chol",{summary:true}],
      ["M1254 418 H940",1088,383,"LDL受容体で取り込み","sterol-homeostasis/sterol-ldlr-entry",{transport:true}],
    ],
  },
  {
    id:"ferroptosis", key:"", title:"リン脂質の過酸化とGPX4による還元",
    bounds:[5160,3850,6860,4385],
    sections:[[34,81,"アラキドン酸を含むホスファチジルエタノールアミン（PE）の例"]],
    nodes:[
      [128,225,"アラキドン酸","C00219"],[473,225,"アラキドノイルCoA","C02249"],
      [807,225,"アラキドン酸含有PE","pubchem-5289133"],
      [1154,225,"15(S)-HpETE-PE","literature-313801402"],
      [1510,225,"15(S)-HETE-PE","literature-313801401"],
    ],
    arrows:[
      ["M210 225 H390",300,179,"ACSL4","ferroptosis/ferro-acsl4",
        {inputs:["C00002","C00010"],outputs:["C00020","C00013"]}],
      ["M552 225 H727",640,179,"LPLAT","ferroptosis/ferro-pufa-pe",
        {inputs:[{compound:"pubchem-9547068",label:"リゾPE"}],outputs:["C00010"]}],
      ["M888 225 H1069",980,225,"脂質過酸化","ferroptosis/peroxidation",{summary:true}],
      ["M1235 225 H1428",1332,179,"GPX4","ferroptosis/gpx4",
        {inputs:[{compound:"C00051",label:"2 GSH"}],outputs:[{compound:"C00127",label:"GSSG"},"C00001"]}],
      ["M1154 296 V403",0,0,"",null,{signal:true}],
    ],
    links:[[980,140,"鉄による酸化開始","#ferroptosis/ferro-fenton"],
      [1154,442,"過酸化リン脂質が蓄積し、フェロトーシス（細胞死）が起こる","#ferroptosis/ferro-control"],
      [1332,378,"GSHの供給","#ferroptosis/gsh-supply"],[175,444,"膜脂質の全体図へ","#map/membrane"]],
  },
  {
    id:"ketone", key:"ketolysis-bdh1", title:"絶食時の炭素の移動",
    bounds:[1510,3910,3190,4945],
    sections:[[40,83,"脂肪組織から肝へ"],[40,379,"骨格筋から肝へ"],[40,690,"肝から肝外組織へ"]],
    nodes:[
      [125,175,"グリセロール（脂肪組織）","C00116"],[455,175,"グリセロール（肝）","C00116"],
      [800,175,"グリセロール3-リン酸","C00093"],[1170,175,"DHAP（肝）","C00111"],
      [1550,175,"グルコース（肝）","C00031"],
      [125,475,"L-アラニン（骨格筋）","C00041"],[455,475,"L-アラニン（肝）","C00041"],
      [800,475,"ピルビン酸（肝）","C00022"],[1170,475,"PEP（肝）","C00074"],
      [125,805,"β-ヒドロキシ酪酸（肝）","C01089"],[455,805,"β-ヒドロキシ酪酸（肝外）","C01089"],
      [800,805,"アセト酢酸","C00164"],[1170,805,"アセトアセチルCoA","C00332"],
      [1550,805,"2 アセチルCoA","C00024"],
    ],
    arrows:[
      ["M218 175 H362",290,131,"血液で肝へ","neo",{transport:true}],
      ["M548 175 H708",628,127,"グリセロール\nキナーゼ","neo/R00847-5",
        {inputs:["C00002"],outputs:["C00008"]}],
      ["M892 175 H1078",985,128,"GPD1","neo/R00842-6",{inputs:["C00003"],outputs:["C00004","C00080"]}],
      ["M1262 175 H1458",1360,175,"糖新生","neo",{summary:true}],
      ["M218 475 H362",290,427,"血液で肝へ","glucose-alanine/alanine-to-liver",{transport:true}],
      ["M548 475 H708",628,427,"ALT","glucose-alanine/alanine-liver",
        {inputs:["C00026"],outputs:["C00025"],partnerSpread:66}],
      ["M892 475 H1078",985,475,"PC・PEPCK","advanced/figure/neo",{summary:true}],
      ["M1262 475 H1347 C1450 475 1486 324 1500 255",1343,475,"糖新生","neo",{summary:true}],
      ["M218 805 H362",290,758,"血液で肝外へ","ketone",{transport:true}],
      ["M548 805 H708",628,758,"BDH1","ketone/ketolysis-bdh1",{inputs:["C00003"],outputs:["C00004","C00080"]}],
      ["M892 805 H1078",985,758,"SCOT","ketone/R00410-6",{inputs:["C00091"],outputs:["C00042"],partnerSpread:62}],
      ["M1262 805 H1458",1360,758,"チオラーゼ","ketone/ketolysis-thiolase",{inputs:["C00010"]}],
    ],
    links:[[146,971,"肝でのケトン体合成","#map/ketone"],[1510,971,"クエン酸回路で酸化","#map/tca"]],
  },
];
const atlasPathwayHeadings = [
  ...atlasAminoPanels.map(([id,label,left,top]) => [id,label,left+30,top+33]),
  ...[...atlasLipidPanels,...atlasNucleotidePanels].map(([id,label,left,top,,bottom]) =>
    [id,label,left+(id==="purine" ? 420 : 26),id==="base-degradation" ? bottom-38 : top+34]),
  ["gly","解糖系・糖新生",1445,53],
  ["neo","糖新生のバイパス",1926,1520],
  ["neo","グリセロールから入る糖新生",1926,754],
  ["glycogen","グリコーゲンの合成と分解",942,224],
  ["ppp","ペントースリン酸経路",1930,48],
  ["nitrogen-transport","アラニンとグルタミンによる窒素の輸送",42,1001],
  ["aa","肝でのアミノ基転移と脱アミノ",338,1270],
  ["urea","尿素回路",420,1990],
  ["lactate","Cori回路",2260,1301],
  ["pdh","ピルビン酸の酸化",1480,1943],
  ["ketone","ケトン体",1372,2106],
  ["tca","クエン酸回路",2068,2568],
  ["yeast-fermentation","酵母のエタノール発酵と酢酸の利用",-636,atlasYeastTop+34],
  ["ox","酸化的リン酸化",atlasRespirationFrame[1]+26,atlasRespirationFrame[2]+34],
  ["shuttles","グリセロール3-リン酸シャトル",atlasShuttleFrames[0][1]+26,atlasShuttleFrames[0][2]+34],
  ["shuttles","リンゴ酸–アスパラギン酸シャトル",atlasShuttleFrames[1][1]+26,atlasShuttleFrames[1][2]+34],
];
const atlasUreaNitrogen = {
  sources:[[36,1973,"窒素①","アンモニア由来"],[725,2001,"窒素②","アスパラギン酸由来"]],
  product:[243,2890,"尿素の窒素①・②の由来"],
  detail:"nitrogen-transport/nitrogen-urea-inputs",
  excretion:[145,2977,"腎臓から尿中に排泄","nitrogen-transport/nitrogen-urea-excretion"],
};
const atlasYeastPyruvateLinks = [
  [-400,atlasYeastTop+112,"解糖系のピルビン酸へ","map/gly/R00200-10"],
  [1570,1860,"酵母では発酵へ","map/yeast-fermentation"],
];
// The common compound at a junction can sit in the neighboring topic.
const atlasCoreFrames = [
  ...atlasAminoPanels.map(([id,,...bounds]) => [id,...bounds]),
  ...atlasLipidPanels.map(([id,,...bounds]) => [id,...bounds]),
  ["gly",1332,22,1870,2037],
  ["glycogen",910,193,1275,865],
  ["ppp",1900,16,2600,665],
  ...atlasNucleotidePanels.map(([id,,...bounds]) => [id,...bounds]),
  ["control",16,39,889,951],
  ["nitrogen-transport",16,966,884,1224],
  ["aa",16,1236,884,1922],
  ["urea",16,1934,884,2993],
  ["neo",1900,720,2530,1159],
  ["neo",1900,1485,2190,1944],
  ["lactate",2235,1268,2885,1921],
  ["ketone",1350,2080,2538,2233],
  ["tca",1710,2270,2618,3124],
  atlasYeastFrame,
  atlasRespirationFrame,
  ...atlasShuttleFrames,
];
const atlasRelatedItems = {
  "base-degradation":[["base-degradation","decay-allopurinol","アロプリノール"]],
  nuc:[
    ["nuc",null,"核酸の再利用・分解"],
    ["nuc","nuc-fdump-inhibition","dTMP合成阻害"],
    ["nuc","nuc-dhfr-inhibition","DHFRの阻害"],
  ],
  fa:[["fa","concept-8","脂肪酸の伸長・不飽和化"]],
  membrane:[["lipid-fates",null,"脂質の分類と役割"],
    ["ferroptosis",null,"リン脂質の過酸化とGPX4","figure"]],
  "phenylalanine-tyrosine":[["phenylalanine-tyrosine","pku","PAH欠損とフェニルケトン尿症"]],
  "isoleucine-valine-degradation":[["aa","concept-6","炭素骨格の行き先を比べる"]],
  "leucine-degradation":[["leucine-degradation","leu-msud","メープルシロップ尿症"]],
  "folate-sulfur":[["folate-sulfur","folate-sam-transfer","SAMからメチル基を渡す反応"]],
  gly:[["control","insulin-hepatic","摂食後のインスリン"]],
  neo:[
    ["neo",null,"リンゴ酸経由の糖新生","figure"],
    ["control","concept-2","絶食時のグルカゴン"],
  ],
  ketone:[["ketone",null,"絶食時の臓器間移動","figure"]],
  tca:[["tca","tca-scs-atp","サクシニルCoAシンテターゼ（ATP型）"]],
  chol:[
    ["chol","chol-statins","スタチンの作用点"],
    ["chol","chol-raft","膜コレステロールと脂質ラフト"],
    ["lipoprotein-transport",null,"LDL・HDL"],
    ["sterol-homeostasis",null,"SREBP2による調節","figure"],
    ["chol","R01463-14","胆汁酸合成"],
    ["steroid-hormones",null,"ステロイドホルモン"],
  ],
  mediator:[
    ["mediator",null,"COXの2段階反応","figure"],
    ["mediator","lipid-mediator-drug-targets","薬剤の作用点"],
    ["mediator","aspirin-exacerbated-airway","アスピリン喘息"],
  ],
  prostanoids:[["prostanoids","aspirin-cox","アスピリンによるCOXのアセチル化"]],
  "adipocyte-lipolysis":[["adipocyte-lipolysis","adipose-pka-control","カテコールアミンによる脂肪分解の調節"]],
  urea:[
    ["urea","urea-deficiency-findings","尿素回路異常症"],
    ["urea","urea-otc-orotate","OTC欠損とオロト酸"],
    ["urea","urea-membrane-exchange","オルニチン・シトルリン輸送"],
    ["urea","urea-nags","CPS Iの活性化"],
  ],
  ox:[
    ["ox","ox-chemiosmosis","化学浸透説"],
    ["ox","concept-6","NADHシャトル"],
    ["ox","ox-yield","ATP収量"],
    ["ox","ox-inhibitors","呼吸鎖の阻害"],
    ["ox","ox-uncoupling","脱共役"],
  ],
  control:[
    ["control","insulin-hepatic","肝臓からの糖放出の抑制"],
    ["control","concept-3","膵β細胞のインスリン分泌"],
    ["control","glucokinase-sensing","糖濃度に対する酵素の応答"],
    ["control","beta-gck-threshold","GCK変異と分泌の閾値"],
    ["membrane-protein-transport",null,"生体膜と膜輸送"],
    ["receptor-second-messengers",null,"受容体と細胞内シグナル"],
    ["receptor-second-messengers",null,"PLC・PI3K・cAMP","figure"],
    ["lipid-signaling-and-messengers",null,"脂質の情報伝達"],
  ],
};
const atlasRelatedGroups = Object.entries(atlasRelatedItems).map(([id,items]) => {
  const [,,,right,bottom] = atlasCoreFrames.find(([frameId]) => frameId===id);
  const position = {
    mediator:[right-22,745+upperLipidOffset(id)[1]],ox:[right-22,bottom-42],urea:[right-22,bottom-38],
    nuc:[right-18,bottom-126],pyr:[right-18,bottom-22],"base-degradation":[right-18,bottom-24],
    gly:[right-20,1549],neo:[2174,1910],ketone:[2220,bottom-27],tca:[2176,bottom-23],control:[right-22,bottom-42],

  }[id];
  const [x,y] = position || [right-22,bottom-24];
  return {id,x,y,items,stacked:id==="nuc"};
});
const atlasNetworkRelatedItems = {
  cancer:[
    ["cancer","concept-1","乳酸生成とNAD⁺再生"],
    ["cancer","concept-2","核酸・脂質合成への炭素の配分"],
  ],
  "pufa-n3":[["lipid-fates","lipid-epa-aa-structures","ω3とω6の比較"]],
};
const atlasPepLabel = "ホスホエノールピルビン酸（PEP）";
const atlasGlycolysisMain = [
  ["glucose","C00031","D-グルコース",640,124],
  ["g6p","C00668","グルコース6-リン酸",640,315],
  ["f6p","C00085","フルクトース6-リン酸",640,506],
  ["fbp","C00354","フルクトース1,6-ビスリン酸",640,697],
  ["gap","C00118","グリセルアルデヒド3-リン酸",640,888],
  ["bpg","C00236","1,3-ビスホスホグリセリン酸",640,1079],
  ["3pg","C00197","3-ホスホグリセリン酸",640,1270],
  ["2pg","C00631","2-ホスホグリセリン酸",640,1461],
  ["pep","C00074",atlasPepLabel,640,1652],
  ["pyruvate","C00022","ピルビン酸",640,1843],
];
const atlasNodes = [
  ...atlasGlycolysisMain,
  ["glutamate-peripheral","C00025","末梢組織のグルタミン酸",516,1094],
  ["gln-peripheral","C00064","末梢組織のグルタミン",159,1094],
  ["alanine-muscle","C00041","骨格筋のアラニン",732,1094],
  ["gln","C00064","肝のグルタミン",159,1340],
  ["alanine","C00041","肝のアラニン",732,1340],
  ["alt-pyruvate","C00022","ピルビン酸",746,1536],
  ["glutamate","C00025","L-グルタミン酸",443,1570],
  ["yeast-pyruvate","C00022","ピルビン酸",-516,atlasYeastTop+104],
  ["yeast-acetaldehyde","C00084","アセトアルデヒド",-516,atlasYeastTop+289],
  ["yeast-ethanol","C00469","エタノール",-146,atlasYeastTop+289],
  ["yeast-acetate","C00033","酢酸",-516,atlasYeastTop+467],
  ["yeast-acetyl-coa","C00024","アセチルCoA（酵母）",-516,atlasYeastTop+643],
  ["ammonia","C00014","アンモニア／アンモニウム",159,1830],
  ["aspartate","C00049","L-アスパラギン酸",732,1830],
  ["carbamoyl","C00169","カルバモイルリン酸",159,2100],
  ["urea-fumarate","C00122","フマル酸",749,2768],
  ["mas-oaa-cyt","C00036","オキサロ酢酸（細胞質）",0,0],
  ["mas-malate-cyt","C00149","リンゴ酸（細胞質）",0,0],
  ["mas-malate-matrix","C00149","リンゴ酸（基質）",0,0],
  ["mas-oaa-matrix","C00036","オキサロ酢酸（基質）",0,0],
  ["mas-asp-matrix","C00049","アスパラギン酸（基質）",0,0],
  ["mas-asp-cyt","C00049","アスパラギン酸（細胞質）",0,0],
  ["gps-dhap-cyt","C00111","DHAP（細胞質）",0,0],
  ["gps-g3p-cyt","C00093","グリセロール3-リン酸（細胞質）",0,0],
  ["gps-g3p-ims","C00093","グリセロール3-リン酸（膜間腔）",0,0],
  ["gps-dhap-ims","C00111","DHAP（膜間腔）",0,0],
  ["citrulline","C00327","シトルリン",0,0],
  ["argininosuccinate","C03406","アルギニノコハク酸",0,0],
  ["arginine","C00062","アルギニン",0,0],
  ["urea","C00086","尿素",145,2880],
  ["storage","C00103","グルコース1-リン酸",328,315],
  ["udp-glucose","C00029","UDP-グルコース",328,524],
  ["glycogen-store","C00182","グリコーゲン",328,744],
  ["ppp-lactone","C01236","6-ホスホグルコノラクトン",1440,135],
  ["ppp-gluconate","C00345","6-ホスホグルコン酸",1440,345],
  ["ppp-ribulose","C00199","リブロース5-リン酸",1440,555],
  ["r5p","C00117","リボース5-リン酸",1680,555],
  ["orotate","C00295","オロト酸",2740,250],
  ["omp","C01103","OMP",3140,250],
  ["ump","C00105","UMP",3530,250],
  ["prpp","C00119","PRPP",2740,555],
  ["pra","C03090","5-ホスホリボシルアミン",3010,555],
  ["gar","C03838","GAR",3270,555],
  ["fgar","C04376","FGAR",3550,555],
  ["aicar","C04677","AICAR",3790,555],
  ["faicar","C04734","FAICAR",3790,760],
  ["imp","C00130","IMP",3450,760],
  ["xmp","C00655","XMP",3790,925],
  ["gmp","C00144","GMP",3790,1115],
  ["adenylosuccinate","C03794","アデニロコハク酸",3450,1055],
  ["amp","C00020","AMP",3055,1055],
  ["adenosine","C00212","アデノシン",3055,1340],
  ["inosine","C00294","イノシン",3455,1340],
  ["hypoxanthine","C00262","ヒポキサンチン",3835,1340],
  ["xanthine","C00385","キサンチン",3835,1570],
  ["urate","C00366","尿酸",3455,1570],
  ["adenine","C00147","アデニン",3055,800],
  ["guanine","C00242","グアニン",3594,1138],
  ["udp","C00015","UDP",4110,310],
  ["dudp","C01346","dUDP",4110,502],
  ["dutp","C00460","dUTP",4110,694],
  ["dump","C00365","dUMP",4110,1230],
  ["dtmp","C00364","dTMP",4110,1420],
  ["dtdp","C00363","dTDP",4110,1585],
  ["dttp","C00459","dTTP",4110,1750],
  ["dhap","C00111","ジヒドロキシアセトンリン酸",934,837],
  ["glycerol","C00116","グリセロール",1390,1045],
  ["glycerol-3p","C00093","グリセロール3-リン酸",1390,837],
  ["cori-muscle-glucose","C00031","筋のグルコース",0,0],
  ["cori-muscle-pyruvate","C00022","筋のピルビン酸",0,0],
  ["cori-muscle-lactate","C00186","筋のL-乳酸",0,0],
  ["cori-liver-lactate","C00186","肝のL-乳酸",0,0],
  ["cori-liver-pyruvate","C00022","肝のピルビン酸",0,0],
  ["cori-liver-glucose","C00031","肝のグルコース",0,0],
  ["neo-oaa","C00036","オキサロ酢酸",1269,1740],
  ["coa","C00024","アセチルCoA（ミトコンドリア基質）",2395,2150],
  ["chol-hmg", "C00356", "HMG-CoA", 3820, 175],
  ["chol-mev", "C00418", "メバロン酸", 4280, 175],
  ["chol", "C00187", "コレステロール", 4730, 175],
  ["acetoacetate","C00164","アセト酢酸",1835,2150],
  ["ketone","C01089","D-β-ヒドロキシ酪酸",1490,2150],
  ["ornithine","C00077","オルニチン",0,0],
  ["oaa","C00036","オキサロ酢酸",0,0],
  ["citrate","C00158","クエン酸",0,0],
  ["aconitate","C00417","シス・アコニット酸",0,0],
  ["malate","C00149","リンゴ酸",0,0],
  ["isocitrate","C00311","イソクエン酸",0,0],
  ["fumarate","C00122","フマル酸",0,0],
  ["akg","C00026","α-ケトグルタル酸",0,0],
  ["succinate","C00042","コハク酸",0,0],
  ["succinyl-coa","C00091","サクシニルCoA",0,0],
  ["pc", "literature-297523201", "ホスファチジルコリン（例）", 3360, 845],
  ["arachidonate", "C00219", "アラキドン酸", 3730, 845],
  ["pgh", "C00427", "PGH₂", 4460, 845],
  ["pgi", "C01312", "PGI₂", 4090, 1235],
  ["pgd", "C00696", "PGD₂", 4275, 1235],
  ["pgf", "C00639", "PGF₂α", 4460, 1235],
  ["pge", "C00584", "PGE₂", 4645, 1235],
  ["txa", "C02198", "TXA₂", 4798, 1235],
  ["lta", "C00909", "LTA₄", 3730, 1160],
  ["ltb", "C02165", "LTB₄", 3380, 1440],
  ["ltc", "C02166", "LTC₄", 3730, 1440],
  ["adipose-tag", "literature-351084201", "トリアシルグリセロール（TAG）", 3400, 505],
  ["adipose-dag", "literature-351084202", "ジアシルグリセロール（DAG）", 4030, 505],
  ["adipose-glycerol", "C00116", "グリセロール", 4660, 505],
  ...atlasRespirationNodes,
  ...atlasAminoNodes,
];

const atlasFasnNodes = [
  ["fasn-citrate","C00158","細胞質のクエン酸"],
  ["fasn-acetyl","C00024","細胞質のアセチルCoA"],
  ["fasn-malonyl","C00083","マロニルCoA"],
  ["fasn-malonyl-acp","C01209","マロニルACP"],
  ["fasn-acetoacetyl","C05744","アセトアセチルACP"],
  ["fasn-hydroxyacyl","C04618","3-ヒドロキシブチリルACP"],
  ["fasn-enoyl","C04246","trans-2-ブテノイルACP"],
  ["fasn-butyryl","C05745","ブチリルACP"],
  ["fasn-palmitoyl","C05764","パルミトイルACP"],
  ["palmitate","C00249","パルミチン酸"],
];
const atlasOxidationNodes = [
  ["palmitoyl-outer","C00154","パルミトイルCoA（細胞質側）",5770],
  ["carnitine-outer","C02990","パルミトイルカルニチン（膜間腔側）",5300],
  ["carnitine-inner","C02990","パルミトイルカルニチン（基質側）",4880],
  ["palmitoyl-matrix","C00154","パルミトイルCoA（基質）",4450],
  ["beta-enoyl","C05272","trans-2-ヘキサデセノイルCoA",3950],
  ["beta-hydroxyacyl","C05258","L-3-ヒドロキシパルミトイルCoA",3420],
  ["beta-ketoacyl","C05259","3-ケトパルミトイルCoA",2840],
];
const atlasMembraneNodes = [
  ["lipid-g3p","C00093","グリセロール3-リン酸"],
  ["lipid-dag","C00641","ジアシルグリセロール（DAG）"],
  ["lipid-pc","C00157","ホスファチジルコリン（PC）"],
];
atlasNodes.push(
  ...atlasFasnNodes.map((node,index) => [...node,6320,325+index*200]),
  ...atlasOxidationNodes.map(node => [...node,2125]),
  ...atlasMembraneNodes.map((node,index) => [...node,atlasMembraneX,atlasMembraneY+index*300]),
  ["fasn-acetyl-acp","C03939","アセチルACP",6183,940],
  ["lipid-tag","C00422","トリアシルグリセロール（TAG）",atlasMembraneX+540,atlasMembraneY+300],
);

const atlasNodesByKey = new Map(atlasNodes.map(node => [node[0],node]));
for (const key of ["chol-hmg","chol-mev","chol"]) {
  const node = atlasNodesByKey.get(key);
  node[3] = 8120-node[3];
}
function atlasVerticalEdge(from,to,path,step,label,reversible=false,options) {
  const x = atlasNodesByKey.get(from)[3];
  const fromY = atlasNodesByKey.get(from)[4];
  const toY = atlasNodesByKey.get(to)[4];
  const upwards = toY < fromY;
  const start = fromY + (upwards ? -56 : 61);
  const end = toY + (upwards ? 74 : -55);
  return [from,to,path,step,`M${x} ${start} V${end}`,x+(options?.labelOffset ?? 26),
    (start+end)/2-(options?.labelRise ?? 15),label,reversible,options];
}
function atlasHorizontalEdge(from,to,id,step,label,reversible=false,options={}) {
  const [,,,x,y] = atlasNodesByKey.get(from);
  const targetX = atlasNodesByKey.get(to)[3];
  const direction = Math.sign(targetX-x);
  const port = direction*(options.compoundPort ?? 75);
  return [from,to,id,step,`M${x+port} ${y-8} H${targetX-port}`,
    (x+targetX)/2,y-(options.labelRise ?? (label.includes("\n") ? 68 : 47)),label,reversible,
    {centerLabel:true,principalPartners:true,partnerSide:direction<0 ? "opposite" : "default",...options}];
}

const atlasFasnEdges = [
  ["R00352-1","ATPクエン酸リアーゼ"],
  ["R00742-2","アセチルCoAカルボキシラーゼ"],
  ["R01626-3","FASN：マロニル基の装填"],
  ["R04355-4","FASN：縮合"],
  ["R04533-5","FASN：β-ケト基の還元"],
  ["R04428-6","FASN：脱水"],
  ["R04430-7","FASN：エノイル基の還元"],
  [null,"鎖の伸長をさらに6回"],
  ["fasn-palmitate-release","FASN：チオエステラーゼ"],
].map(([step,label],index) => atlasVerticalEdge(atlasFasnNodes[index][0],atlasFasnNodes[index+1][0],
  "fa",step,label,false,{principalPartners:true,labelOffset:24,partnerReach:62,
    ...(step==="R04355-4" ? {inputs:[],partnerPosition:.5} : {}),
    ...(step==="R00352-1" ? {outputs:["C00008","C00009","C00036"],partnerReach:38} : {}),
    ...(step==null ? {summary:true,detail:"fa/fasn-palmitate-release",outputs:[],inputs:[]} : {}),
  }));

const atlasOxidationEdges = [
  ["carnitine-shuttle","cpt1-palmitoylcarnitine","CPT1"],
  ["carnitine-shuttle","cact-acylcarnitine","CACT（内膜を通過）"],
  ["carnitine-shuttle","cpt2-palmitoylcoa","CPT2"],
  ["beta","R01279-2","アシルCoA\nデヒドロゲナーゼ"],
  ["beta","R04738-3","エノイルCoAヒドラターゼ"],
  ["beta","R04737-4","3-ヒドロキシアシルCoA\nデヒドロゲナーゼ"],
].map(([path,step,label],index) => atlasHorizontalEdge(atlasOxidationNodes[index][0],
  atlasOxidationNodes[index+1][0],path,step,label,false,
  {compoundPort:index<4 ? 116 : 75,labelRise:label.includes("\n") ? 117 : 96,partnerReach:38,partnerSide:"default",
    ...(step==="cact-acylcarnitine" ? {transport:true,inputs:[],outputs:[]} : {}),
  }));

const atlasMembraneEdges = [
  atlasVerticalEdge("lipid-g3p","lipid-dag","membrane",null,"脂肪酸を付加してDAGへ",false,
    {summary:true,detail:"membrane"}),
  atlasVerticalEdge("lipid-dag","lipid-pc","membrane","R01321-5","コリンリン酸転移酵素",false,
    {labelOffset:24,labelRise:20,principalPartners:true,partnerReach:60}),
];

const atlasLipidEdges = [
  ...atlasFasnEdges,...atlasOxidationEdges,...atlasMembraneEdges,
  ["fasn-acetyl","fasn-acetyl-acp","fa","fasn-acetyl-loading",
    "M6245 517 H6183 V885",6108,568,"FASN\nアセチル\n基の装填",false,
    {principalPartners:true,partnerPosition:.63,partnerReach:24}],
  ["fasn-acetyl-acp","fasn-acetoacetyl","fa","R04355-4",
    "M6183 1002 L6320 1002",0,0,"",false,{end:false}],
  ["palmitate","palmitoyl-outer","beta","R01280-1","M6245 2117 H5887",
    5955,2010,"アシルCoAシンテターゼ",false,
    {centerLabel:true,principalPartners:true,partnerPosition:.79,partnerReach:38,partnerSpread:56,partnerSide:"default"}],
  ["beta-ketoacyl","coa","beta","R03991-5","M2765 2117 L2506 2142",
    2666,2156,"β-ケトチオラーゼ",false,
    {centerLabel:true,principalPartners:true,partnerSide:"default",partnerPosition:.11,partnerReach:38,partnerSpread:54,
      inputs:["C00010"],outputs:[{compound:"C02593",label:"ミリストイルCoA（C14）"}]}],
  atlasHorizontalEdge("lipid-dag","lipid-tag","membrane","R02251-4","DAGアシルトランスフェラーゼ",false,
    {labelRise:75,partnerReach:65}),

  atlasHorizontalEdge("chol-hmg","chol-mev","chol","R02082-3","HMG-CoAレダクターゼ"),
  atlasHorizontalEdge("chol-mev","chol","chol",null,"メバロン酸経路以降",false,{summary:true,detail:"chol"}),
  atlasHorizontalEdge("pc","arachidonate","cytosolic-pla2","cpla-alpha-aa","細胞質ホスホリパーゼA₂α"),
  atlasHorizontalEdge("arachidonate","pgh","mediator",null,"COX（2段階）",false,{summary:true,detail:"mediator"}),
  ...[
    ["pgi","PGI₂"],["pgd","PGD₂"],["pgf","PGF₂α"],["pge","PGE₂"],["txa","TXA₂"],
  ].map(([to,label],index) => {
    const [,,,x,y] = atlasNodesByKey.get(to);
    const origin = 4460+(index-2)*16;
    const bendY = index===0 ? 1120 : 1090;
    const approachX = x+(origin-x)*.13;
    const approachY = bendY-(bendY-907)*.13;
    const d = index===2 ? `M${origin} 907 V${y-55}`
      : `M${origin} 907 L${approachX} ${approachY} Q${x} ${bendY} ${x} ${bendY+24} V${y-55}`;
    return ["pgh",to,"prostanoids",to+"-synthase",d,
      x+(index===4 ? -87 : 83),index===4 ? 1098 : 1150,label+"合成酵素",false,
      {centerLabel:true,partnerPosition:.66,partnerReach:36}];
  }),
  atlasVerticalEdge("arachidonate","lta","leukotrienes",null,"5-LOX（2段階）",false,
    {summary:true,summaryAt:.72,detail:"leukotrienes"}),
  ["lta","ltb","leukotrienes","lta4-hydrolase","M3680 1215 L3410 1388",3480,1250,
    "LTA₄加水分解酵素",false,{centerLabel:true}],
  atlasVerticalEdge("lta","ltc","leukotrienes","ltc4-synthase","LTC₄合成酵素",false,
    {inputs:["C00051"],principalPartners:true,labelOffset:35,labelRise:38}),
  atlasHorizontalEdge("adipose-tag","adipose-dag","adipocyte-lipolysis","adipose-atgl","ATGL",false,{outputs:["C00249"]}),
  atlasHorizontalEdge("adipose-dag","adipose-glycerol","adipocyte-lipolysis",null,"DAGの分解",false,
    {summary:true,detail:"adipocyte-lipolysis/adipose-hsl",partnerPosition:.74,
      outputs:[{compound:"C00249",count:"2"}]}),
];

const atlasAmineSpacing = {labelRise:89,partnerReach:58};
const atlasAmineEdges = [
  ["tyr","dopa","biogenic-amines","tyrosine-hydroxylation",
    `M${atlasTyrosineX} 2706 V2748 H902 V2998 H${atlasDopaX} V${atlasCatecholamineY-55}`,
    atlasDopaX-114,atlasAmineTop+45,"チロシン水酸化酵素",false,
    {centerLabel:true,principalPartners:true,partnerFromEnd:73,partnerReach:52,partnerSide:"opposite",
      inputs:["C00272","C00007"]}],
  atlasHorizontalEdge("dopa","dopamine","biogenic-amines","dopa-decarboxylation","芳香族L-アミノ酸\nデカルボキシラーゼ",false,{...atlasAmineSpacing,outputs:["C00011"]}),
  atlasHorizontalEdge("dopamine","noradrenaline","biogenic-amines","dopamine-hydroxylation","ドーパミンβ-水酸化酵素",false,{...atlasAmineSpacing,inputs:["C00072"], outputs:["C05422"]}),
  atlasHorizontalEdge("noradrenaline","adrenaline","biogenic-amines","pnmt","PNMT",false,{...atlasAmineSpacing,inputs:["C00019"], outputs:["C00021"]}),
  atlasHorizontalEdge("trp","hydroxytrp","biogenic-amines","tryptophan-hydroxylation","トリプトファン水酸化酵素",false,{...atlasAmineSpacing,inputs:["C00272","C00007"]}),
  atlasHorizontalEdge("hydroxytrp","serotonin","biogenic-amines","htp-decarboxylation","芳香族L-アミノ酸\nデカルボキシラーゼ",false,{...atlasAmineSpacing,outputs:["C00011"]}),
  atlasHorizontalEdge("his","histamine","biogenic-amines","histamine-decarboxylation","ヒスチジン\nデカルボキシラーゼ",false,{...atlasAmineSpacing,outputs:["C00011"]}),
  atlasHorizontalEdge("glutamate-gaba","gaba","biogenic-amines","gaba-decarboxylation","グルタミン酸\nデカルボキシラーゼ",false,{...atlasAmineSpacing,outputs:["C00011"]}),
];
const atlasBranchedChainSpacing = {partnerReach:73,partnerSpread:57,labelRise:75};
const atlasBranchedChainEdges = [
  ["ile","isoleucine-valine-degradation"],
  ["val","isoleucine-valine-degradation"],
].flatMap(([key,id]) => [
  atlasHorizontalEdge(key,key+"-keto",id,key+"-bcat","分枝鎖アミノ基転移酵素\n（BCAT）",true,
    atlasBranchedChainSpacing),
  atlasHorizontalEdge(key+"-keto",key+"-coa",id,key+"-bckdh","分枝鎖α-ケト酸\n脱水素酵素複合体\n（BCKDH）",false,
    {...atlasBranchedChainSpacing,labelRise:90,partnerReach:58,partnerSpread:48,
      partnerInputNudge:[14,5],outputs:["C00011","C00004"]}),
]);
const atlasAminoCarbonEdges = [
  atlasVerticalEdge("leu","leu-keto","leucine-degradation","leu-bcat",
    "分枝鎖アミノ基転移酵素\n（BCAT）",true,{labelOffset:24,labelRise:20,principalPartners:true,partnerReach:24}),
  atlasVerticalEdge("leu-keto","leu-coa","leucine-degradation","leu-bckdh",
    "分枝鎖α-ケト酸\n脱水素酵素複合体\n（BCKDH）",false,
    {labelOffset:24,labelRise:22,principalPartners:true,partnerReach:24,outputs:["C00011","C00004"]}),
  atlasVerticalEdge("leu-coa","leu-hmg-coa","leucine-degradation",null,"分解（3段階）",false,
    {summary:true,detail:"leucine-degradation/leu-ivd"}),
  atlasHorizontalEdge("ile-coa","ile-methylacetoacetyl-coa","isoleucine-valine-degradation",null,
    "3段階",false,{summary:true,detail:"isoleucine-valine-degradation/ile-acadsb"}),
  atlasHorizontalEdge("val-coa","propionyl-coa","isoleucine-valine-degradation",null,
    "5段階",false,{summary:true,detail:"isoleucine-valine-degradation/val-acad8"}),
  atlasHorizontalEdge("tyr","fumarylacetoacetate","phenylalanine-tyrosine",null,
    "分解（4段階）",false,{summary:true,detail:"phenylalanine-tyrosine/tat"}),
  ["leu-hmg-coa","acetoacetate","leucine-degradation","leu-hmgcl",
    "M1080 1841 L1126 2056 H1835 V2094",1113,1850,"HMG-CoAリアーゼ",false,
    {inputs:[],outputs:[]}],
  ["leu-hmg-coa","leu-acetyl-coa","leucine-degradation","leu-hmgcl",
    "M1095 1911 C1100 1934 1108 1948 1130 1954",0,0,""],
  ["ile-methylacetoacetyl-coa","propionyl-coa","isoleucine-valine-degradation","ile-thiolase",
    `M${atlasPropionylX} ${atlasIsoleucineY+82} V${atlasValineY-55}`,1565,3253,"チオラーゼ",false,
    {principalPartners:true,partnerSide:"opposite",partnerReach:15,partnerPosition:.22,
      inputs:["C00010"],outputs:[]}],
  ["ile-methylacetoacetyl-coa","ile-acetyl-coa","isoleucine-valine-degradation","ile-thiolase",
    `M${atlasPropionylX} ${atlasBranchedAcetylY-36} C${atlasPropionylX} ${atlasBranchedAcetylY-17} ${atlasPropionylX-20} ${atlasBranchedAcetylY-8} ${atlasPropionylX-44} ${atlasBranchedAcetylY-8} H${atlasBranchedAcetylX+77}`,0,0,""],
  ["propionyl-coa","succinyl-coa","isoleucine-valine-degradation",null,
    "",0,0,"サクシニルCoAへ（3段階）",false,
    {summary:true,summaryAt:.72,detail:"isoleucine-valine-degradation/bcaa-pcc"}],
  ["fumarylacetoacetate","fumarate","phenylalanine-tyrosine","fah",
    "M1575 2622 H1660 L1776 2702",1595,2517,"フマリルアセト酢酸\nヒドロラーゼ",false,
    {centerLabel:true,inputs:["C00001"],outputs:[],principalPartners:true,partnerPosition:.46,partnerSide:"opposite"}],
  ["fumarylacetoacetate","acetoacetate","phenylalanine-tyrosine","fah",
    "M1630 2622 L1688 2530 V2300 L1830 2208",0,0,""],
];

const atlasFolateEdges = [
  ["thf","methylene-thf","folate-sulfur","folate-serine","",0,0,"",true,
    {ring:"folate",principalPartners:true,inputs:[],outputs:[]}],
  ["folate-serine","methylene-thf","folate-sulfur","folate-serine","",0,0,"",false,{end:false}],
  ["thf","folate-glycine","folate-sulfur","folate-serine","",0,0,""],
  ["methylene-thf","methyl-thf","folate-sulfur","folate-methyl","",0,0,"",false,{ring:"folate",principalPartners:true,partnerSide:"default",partnerReach:48}],
  ["methyl-thf","thf","folate-sulfur","folate-methionine","",0,0,"",false,
    {ring:"folate",principalPartners:true,inputs:[],outputs:[]}],
  ["folate-homocysteine","thf","folate-sulfur","folate-methionine","",0,0,"",false,{end:false}],
  ["methyl-thf","methionine","folate-sulfur","folate-methionine","",0,0,""],
  atlasHorizontalEdge("methionine","sam","folate-sulfur","folate-mat",
    "メチオニンアデノシル\nトランスフェラーゼ（MAT）",false,{labelRise:107,partnerReach:50,partnerSpread:42}),
];

const atlasNucleotideEdges = [
  atlasHorizontalEdge("orotate","omp","pyr","R01870-5","オロト酸ホスホリボシル\nトランスフェラーゼ",
    false,{inputs:[],outputs:["C00013"],partnerPosition:.72,partnerReach:24}),
  ["prpp","omp","pyr","R01870-5","M2782 504 L2870 384 Q2880 360 2880 313 C2880 274 2885 242 2912 242",0,0,"",false,{end:false}],
  atlasHorizontalEdge("omp","ump","pyr","R00965-6","OMPデカルボキシラーゼ",
    false,{inputs:[],outputs:["C00011"],principalPartners:true}),
  atlasHorizontalEdge("prpp","pra","purine","R01072-2","PRPPアミド\nトランスフェラーゼ",
    false,{labelRise:80,inputs:["C00064"],outputs:["C00025"],partnerReach:63}),
  atlasHorizontalEdge("pra","gar","purine","R04144-3","GARシンテターゼ",false,
    {labelRise:54,inputs:["C00037","C00002"],outputs:["C00008","C00009"],partnerReach:69,partnerSpread:16,partnerLabelsOutward:true}),
  atlasHorizontalEdge("gar","fgar","purine","R04325-4","GARTトランスホルミラーゼ",
    false,{labelRise:87,inputs:["C00234"],outputs:["C00101"]}),
  atlasHorizontalEdge("fgar","aicar","purine",null,"5段階",false,
    {summary:true,detail:"purine"}),
  atlasVerticalEdge("aicar","faicar","purine","R04560-10","AICARトランス\nホルミラーゼ（ATIC）",false,
    {labelOffset:-166,labelRise:16,partnerSide:"opposite",inputs:["C00234"],outputs:["C00101"],partnerReach:16}),
  atlasHorizontalEdge("faicar","imp","purine","R01127-11","IMPシクロヒドロラーゼ",false,
    {labelRise:46,outputs:["C00001"],partnerReach:24}),
  atlasVerticalEdge("imp","adenylosuccinate","purine","R01135-12","アデニロコハク酸\nシンテターゼ",
    false,{labelOffset:21,partnerReach:32,inputs:["C00049","C00044"],outputs:["C00035","C00009"]}),
  atlasHorizontalEdge("adenylosuccinate","amp","purine","R01083-13","アデニロコハク酸リアーゼ",
    false,{inputs:[],outputs:["C00122"],partnerReach:22}),
  ["imp","xmp","purine","R01130-14","M3525 768 L3740 877",3549,854,"IMPデヒドロゲナーゼ",false,
    {centerLabel:true,partnerReach:23}],
  atlasVerticalEdge("xmp","gmp","purine","R01231-15","GMPシンテターゼ",false,
    {labelOffset:20,labelRise:38,partnerReach:14,inputs:["C00064"],outputs:["C00025"]}),
  atlasVerticalEdge("adenine","amp","nuc","R00190-3","APRT",false,
    {labelOffset:22,inputs:["C00119"],outputs:["C00013"],partnerReach:22}),
  ["guanine","gmp","nuc","R01229-2","M3669 1130 H3688 L3715 1110",3620,1045,"HGPRT",false,
    {inputs:["C00119"],outputs:["C00013"],partnerReach:16,partnerPosition:.26}],
  ["hypoxanthine","imp","nuc","R01132-1","M3910 1327 H3963 V658 Q3963 625 3920 625 H3450 V705",
    3820,1178,"HGPRT",false,{labelRise:24,inputs:["C00119"],outputs:["C00013"],partnerSide:"opposite",partnerReach:12,partnerPosition:.25}],
  atlasVerticalEdge("amp","adenosine","base-degradation","decay-amp-ado","5′-ヌクレオチダーゼ",false,
    {labelRise:48,partnerPosition:.42}),
  atlasHorizontalEdge("adenosine","inosine","base-degradation","R01560-ada","アデノシンデアミナーゼ（ADA）",false,
    {inputs:[],outputs:["C00014"]}),
  atlasHorizontalEdge("inosine","hypoxanthine","base-degradation","R01863-pnp","プリンヌクレオシド\nホスホリラーゼ（PNP）",false,
    {labelRise:84}),
  atlasVerticalEdge("hypoxanthine","xanthine","base-degradation","R01769-xor1","キサンチン\nオキシドレダクターゼ",false,
    {labelOffset:-205,labelRise:42,partnerReach:18}),
  atlasHorizontalEdge("xanthine","urate","base-degradation","R02107-xor2","キサンチンオキシドレダクターゼ",false),
  ["ump","udp","pyr","R00158-7","M3605 242 H3890 L4035 302",3730,182,"UMPキナーゼ",false,
    {partnerPosition:.25,partnerReach:33}],
  ["methylene-thf","dtmp","nuc","R02101-6","M4603 1361 H4400 V1296 H4190 C4144 1296 4110 1296 4110 1310",0,0,"",false,{end:false}],
  ["dump","dhf","nuc","R02101-6","M4110 1332 C4110 1351 4155 1351 4200 1351 H4387 V1661 H4435",0,0,""],
  ...[
    ["udp","dudp","R02018-5","リボヌクレオチド\nレダクターゼ（RNR）",{inputs:["C00342"],outputs:["C00343"]}],
    ["dudp","dutp","nuc-dudp-phosphorylation","ヌクレオシド二リン酸\nキナーゼ"],
    ["dutp","dump","nuc-dutp-hydrolysis","dUTPピロホスファターゼ"],
    ["dump","dtmp","R02101-6","チミジル酸シンターゼ",{inputs:[],outputs:[]}],
    ["dtmp","dtdp","nuc-dtmp-phosphorylation","チミジル酸キナーゼ"],
    ["dtdp","dttp","nuc-dtdp-phosphorylation","ヌクレオシド二リン酸\nキナーゼ"],
  ].map(([from,to,step,label,partners]) => atlasVerticalEdge(from,to,"nuc",step,label,false,
    {labelRise:step==="R02101-6" ? 65 : 35,partnerReach:25,principalPartners:true,...partners})),
];

const atlasGlycolysisSteps = [
  ["R01786-1","ヘキソキナーゼ"],
  ["R13199-2","ホスホグルコースイソメラーゼ",true],
  ["R00756-3","ホスホフルクトキナーゼ1"],
  ["R01068-4","アルドラーゼA（可逆）",true],
  ["R01061-6","GAPデヒドロゲナーゼ",true],
  ["R01512-7","ホスホグリセリン酸キナーゼ",true],
  ["R01518-8","ホスホグリセリン酸ムターゼ",true],
  ["R00658-9","エノラーゼ",true],
  ["R00200-10","ピルビン酸キナーゼ"],
];
// Keep the displayed routes and endpoints together for search and reaction detail.
const atlasEdges = [
  atlasVerticalEdge("phe","tyr","phenylalanine-tyrosine","pah","フェニルアラニン水酸化酵素（PAH）",false,
    {principalPartners:true,partnerSide:"opposite",partnerPosition:.26,labelOffset:104,labelRise:6,
      inputs:["C00272","C00007"]}),
  atlasHorizontalEdge("phe","phenylpyruvate","phenylalanine-tyrosine","pku-phenylpyruvate","アミノ基転移酵素",false),
  ...atlasAmineEdges,...atlasBranchedChainEdges,...atlasAminoCarbonEdges,...atlasFolateEdges,...atlasLipidEdges,
  atlasVerticalEdge("yeast-pyruvate","yeast-acetaldehyde","yeast-fermentation","yeast-pdc","ピルビン酸脱炭酸酵素",false,
    {principalPartners:true,labelRise:25,partnerReach:17,outputs:["C00011"]}),
  atlasHorizontalEdge("yeast-acetaldehyde","yeast-ethanol","yeast-fermentation","yeast-adh","アルコールデヒドロゲナーゼ",true,
    {labelRise:51,inputs:["C00004"],outputs:["C00003"]}),
  atlasVerticalEdge("yeast-acetaldehyde","yeast-acetate","yeast-fermentation","yeast-ald","アルデヒドデヒドロゲナーゼ",false,
    {principalPartners:true,labelRise:25,partnerReach:17,inputs:["C00003"],outputs:["C00004"]}),
  atlasVerticalEdge("yeast-acetate","yeast-acetyl-coa","yeast-fermentation","yeast-acs","アセチルCoAシンテターゼ",false,
    {principalPartners:true,labelRise:25,partnerReach:17,inputs:["C00002","C00010"],outputs:["C00020","C00013"]}),
  atlasHorizontalEdge("glutamate-peripheral","gln-peripheral","aa","R00253-4","グルタミンシンテターゼ（GS）",false,
    {compoundPort:94,partnerSide:"opposite",labelRise:76,partnerReach:96,partnerSpread:58}),
  ["mas-oaa-cyt","mas-malate-cyt","shuttles","R00342-mdh1","",0,0,"",false,
    {ring:"aspartateShuttle",partnerSide:"opposite"}],
  ["mas-malate-cyt","mas-malate-matrix","shuttles","transport-ogc","",0,0,"",false,
    {ring:"aspartateShuttle",transport:true}],
  ["mas-malate-matrix","mas-oaa-matrix","shuttles","R00342-mdh2","",0,0,"",false,
    {ring:"aspartateShuttle",partnerSide:"opposite",inputs:["C00003"],outputs:["C00004"],showPartnerRoles:true}],
  ["mas-oaa-matrix","mas-asp-matrix","shuttles","R00355-got2","",0,0,"",false,
    {ring:"aspartateShuttle",partnerSide:"opposite",partnerSpread:27}],
  ["mas-asp-matrix","mas-asp-cyt","shuttles","transport-agc","",0,0,"",false,
    {ring:"aspartateShuttle",transport:true}],
  ["mas-asp-cyt","mas-oaa-cyt","shuttles","R00355-got1","",0,0,"",false,
    {ring:"aspartateShuttle",partnerSide:"opposite"}],
  ["gps-dhap-cyt","gps-g3p-cyt","shuttles","R00842-gpd1","",0,0,"",false,
    {ring:"glycerolShuttle"}],
  ["gps-g3p-cyt","gps-g3p-ims","shuttles","g3p-outer-transport","",0,0,"",false,
    {ring:"glycerolShuttle",transport:true}],
  ["gps-g3p-ims","gps-dhap-ims","shuttles","R08657-gpd2","",0,0,"",false,
    {ring:"glycerolShuttle",inputs:["C00399"],outputs:["C00390"]}],
  ["gps-dhap-ims","gps-dhap-cyt","shuttles","g3p-outer-transport","",0,0,"",false,
    {ring:"glycerolShuttle",transport:true}],
  ...atlasGlycolysisSteps.map(([step,label,reversible],i) =>
    atlasVerticalEdge(atlasGlycolysisMain[i][0],atlasGlycolysisMain[i+1][0],"gly",step,label,reversible,
      {main:true,...{
        "R01786-1":{partnerSide:"opposite",partnerReach:24,labelOffset:69,labelRise:40},
        "R01068-4":{forwardArrows:true,labelRise:39},
        "R01061-6":{partnerReach:13},
        "R00658-9":{labelRise:32,partnerPosition:.12},
      }[step]})),
  ["g6p","glucose","neo","R00303-4","M716 263 H858 V163 L722 135",751,91,"G6Pase",false,
    {partnerSide:"default",partnerPosition:.34,partnerReach:27,partnerSpread:12}],
  ["fbp","f6p","neo","R00762-3","M719 686 L880 652 V543 L721 503",754,466,"F1,6BP\nホスファターゼ",false,
    {partnerPosition:.33}],
  ["g6p","storage","glycogen","R00959-1","M560 310 H409",412,315,"ホスホグルコ\nムターゼ",true],
  atlasVerticalEdge("storage","udp-glucose","glycogen","R00289-2","UDP-グルコース\nピロホスホリラーゼ",false),
  atlasVerticalEdge("udp-glucose","glycogen-store","glycogen","R06051-3","グリコーゲン\nシンターゼ",false,{labelRise:-7}),
  ["glycogen-store","storage","glycogen","R06050-4","M252 822 H197 V445 H252",209,695,"グリコーゲン\nホスホリラーゼ",false,
    {partnerPosition:.66}],
  ["g6p","ppp-lactone","ppp","R02736-2","",2025,251,"G6Pデヒドロゲナーゼ",false,{partnerPosition:.77}],
  atlasVerticalEdge("ppp-lactone","ppp-gluconate","ppp","R02035-3","6-ホスホグルコノ\nラクトナーゼ",false),
  atlasVerticalEdge("ppp-gluconate","ppp-ribulose","ppp","R01528-4","6-ホスホグルコン酸\nデヒドロゲナーゼ",false,
    {labelOffset:-215,labelRise:38,partnerSide:"opposite"}),
  ["ppp-ribulose","r5p","ppp","R01056-5","M1241 514 H1094",1097,462,"リボース5-リン酸\nイソメラーゼ",true],
  ["r5p","prpp","purine","R01049-1","M1015 581 V658 H1535 V310 H1560",1450,598,"PRPPシンテターゼ",false,
    {partnerPosition:.86,partnerSpread:15}],
  ...atlasNucleotideEdges,
  atlasVerticalEdge("glycerol","glycerol-3p","neo","R00847-5","グリセロールキナーゼ",
    false,{partnerSide:"opposite",partnerReach:41}),
  ["glycerol-3p","dhap","neo","R00842-6","M1220 989 L1106 785",980,950,
    "グリセロール3-リン酸\nデヒドロゲナーゼ",true,{partnerSide:"default",partnerPosition:.45,partnerReach:33}],
  ["fbp","dhap","gly","R01068-4","M640 796 H949",0,0,""],
  ["dhap","gap","gly","R01015-5","M953 821 L721 877",774,888,"トリオースリン酸\nイソメラーゼ",true],
  ["cori-muscle-glucose","cori-muscle-pyruvate","lactate",null,"",0,0,"",false,
    {summary:true,detail:"map/gly"}],
  ["cori-muscle-pyruvate","cori-muscle-lactate","lactate","R00703-1","",0,0,"",false,
    {studyPath:"gly",partnerPosition:.7}],
  ["cori-muscle-lactate","cori-liver-lactate","lactate",null,"",0,0,"",false,{transport:true}],
  ["cori-liver-lactate","cori-liver-pyruvate","neo","neo-lactate-oxidation","",0,0,"",false,
    {ring:"lactate",studyPath:"lactate",partnerPosition:.3,partnerSpread:28}],
  ["cori-liver-pyruvate","cori-liver-glucose","lactate",null,"",0,0,"",false,
    {summary:true,detail:"map/neo"}],
  ["cori-liver-glucose","cori-muscle-glucose","lactate",null,"",0,0,"",false,{transport:true}],
  atlasVerticalEdge("gln-peripheral","gln","nitrogen-transport","nitrogen-gln-transport","血液で肝へ",false,
    {transport:true,labelOffset:45,labelRise:60}),
  atlasVerticalEdge("alanine-muscle","alanine","nitrogen-transport","nitrogen-ala-transport","血液で肝へ",false,{transport:true,labelRise:37}),
  ["gln","glutamate","aa","R00256-5","M180 1402 L388 1520",115,1440,"グルタミナーゼ",false,
    {inputs:[],outputs:[]}],
  ["gln","ammonia","aa","R00256-5","M284 1461 L48 1598 V1760 L91 1804",0,0,""],
  ["alanine","glutamate","aa","R00258-1","M710 1402 L498 1520",672,1419,"アラニンアミノ基\n転移酵素（ALT）",true,
    {inputs:["C00026"],outputs:[],partnerPosition:.68,partnerInputNudge:[-106,24]}],
  ["alanine","alt-pyruvate","aa","R00258-1","M604 1461 L658 1528 H672",0,0,""],
  ["glutamate","ammonia","aa","R00243-3","M369 1575 L184 1778",268,1707,"グルタミン酸\nデヒドロゲナーゼ",false,
    {partnerPosition:.46}],
  ["glutamate","aspartate","aa","R00355-2","M517 1575 L706 1778",668,1626,"アスパラギン酸アミノ\nトランスフェラーゼ\n（AST）",true,
    {inputs:["C00036"],outputs:["C00026"],partnerPosition:.36}],
  atlasVerticalEdge("ammonia","carbamoyl","urea","R00149-1","カルバモイルリン酸\nシンテターゼ I（CPS I）",false,
    {main:true,labelOffset:27,labelRise:-41,partnerSide:"opposite",inputs:["C00288",{compound:"C00002",count:"2"}],
      outputs:[{compound:"C00008",count:"2"},"C00009"]}),
  ["ornithine","citrulline","urea","R01398-2","",0,0,""],
  ["citrulline","argininosuccinate","urea","R01954-3","",0,0,""],
  ["argininosuccinate","arginine","urea","R01086-4","",0,0,""],
  ["arginine","ornithine","urea","R00551-5","",0,0,""],
  ["carbamoyl","citrulline","urea","R01398-2","",0,0,"",false,{end:false}],
  ["aspartate","argininosuccinate","urea","R01954-3","",0,0,"",false,{end:false}],
  ["argininosuccinate","urea-fumarate","urea","R01086-4","",0,0,""],
  ["arginine","urea","urea","R00551-5","",0,0,""],
  ["pyruvate","coa","pdh","R00209-1","M1450 1904 L1515 1988 H1925 L2395 2058 V2093",1674,1953,
    "PDH複合体",false,{main:true,partnerPosition:.35,partnerReach:22}],
  ["pyruvate","neo-oaa","neo","R00344-1","M713 1821 L1053 1754",975,1827,
    "ピルビン酸\nカルボキシラーゼ",false,{main:true,partnerFromEnd:75,partnerSide:"default",partnerReach:17,partnerSpread:21,partnerInputNudge:[18,13]}],
  ["neo-oaa","pep","neo","R00431-2","M1051 1716 L715 1640",1016,1622,
    "PEP\nカルボキシキナーゼ",false,{main:true,partnerPosition:.105,partnerSide:"default",partnerReach:19,partnerSpread:25}],
  ["coa","citrate","tca",0,"",0,0,"",false,{end:false}],
  ["oaa","citrate","tca",0,"",0,0,""],
  ["citrate","aconitate","tca","R01325-2","",0,0,"",true],
  ["aconitate","isocitrate","tca","R01900-3","",0,0,"",true],
  ["isocitrate","akg","tca","R00709-4","",0,0,""],
  ["akg","succinyl-coa","tca","R08549-5","",0,0,"",false,
    {partnerSide:"inward",partnerPosition:.29,partnerReach:36}],
  ["succinyl-coa","succinate","tca","R00432-6","",0,0,""],
  ["succinate","fumarate","tca","R02164-7","",0,0,"",false,{inputs:["C00399"],outputs:["C00390"]}],
  ["fumarate","malate","tca","R01082-8","",0,0,"",true],
  ["malate","oaa","tca","R00342-9","",0,0,"",true],
  ...atlasRespirationRows.map(([step,label,[from],[to],partners]) =>
    atlasHorizontalEdge(from,to,"ox",step,label,false,partners)),
  ["coa","acetoacetate","ketone",null,"M2280 2142 H1910",2080,2096,"肝でケトン体合成",false,
    {main:true,summary:true,summaryAt:.64,detail:"ketone"}],
  ["acetoacetate","ketone","ketone","R01361-4","M1760 2142 H1565",1587,2091,"β-ヒドロキシ酪酸\nデヒドロゲナーゼ",true,
    {main:true,partnerSide:"opposite"}],
];

const atlasCitrateRing = {
  center:[2160,2673],
  radius:370,
  startAngle:-110,
  labelDrops:{akg:-24},
  nodes:["oaa","citrate","aconitate","isocitrate","akg","succinyl-coa","succinate","fumarate","malate"],
  labels:["クエン酸\nシンターゼ","アコニターゼ","アコニターゼ\n（再水和）",
    "イソクエン酸\nデヒドロゲナーゼ","α-ケトグルタル酸\nデヒドロゲナーゼ",
    "サクシニルCoA\nシンテターゼ","コハク酸\nデヒドロゲナーゼ","フマラーゼ","リンゴ酸\nデヒドロゲナーゼ"],
};
const atlasUreaRing = {
  center:[390,2510],
  radius:274,
  startAngle:-180,
  labelWidth:192,
  labelDrops:{citrulline:28},
  nodes:["ornithine","citrulline","argininosuccinate","arginine"],
  labels:["オルニチン\nトランスカルバミラーゼ","アルギニノコハク酸\nシンテターゼ",
    "アルギニノコハク酸\nリアーゼ","アルギナーゼ"],
};
const atlasCoriRing = {
  center:[2565,1590],
  radius:248,
  startAngle:-150,
  nodes:["cori-muscle-glucose","cori-muscle-pyruvate","cori-muscle-lactate",
    "cori-liver-lactate","cori-liver-pyruvate","cori-liver-glucose"],
  labels:["筋の解糖","筋の乳酸\nデヒドロゲナーゼ","血液で肝へ",
    "肝の乳酸\nデヒドロゲナーゼ","肝の糖新生","血液で筋へ"],
  labelDrops:{"cori-muscle-pyruvate":26,"cori-liver-lactate":-28},
};
const atlasAspartateShuttle = {
  center:[(atlasShuttleFrames[1][1]+atlasShuttleFrames[1][3])/2,atlasShuttleFrames[1][2]+380],
  radius:251,startAngle:30,labelWidth:188,
  labelDrops:{"mas-oaa-cyt":34,"mas-oaa-matrix":-24,"mas-asp-matrix":-129,"mas-asp-cyt":-13,"mas-malate-cyt":-25},
  labelOffsets:{"mas-oaa-cyt":-43,"mas-malate-cyt":66,"mas-oaa-matrix":55,"mas-asp-matrix":146},
  nodes:["mas-oaa-cyt","mas-malate-cyt","mas-malate-matrix","mas-oaa-matrix","mas-asp-matrix","mas-asp-cyt"],
  labels:["リンゴ酸デヒドロゲナーゼ\n（MDH1）","リンゴ酸／α-KG交換\n（SLC25A11）",
    "リンゴ酸デヒドロゲナーゼ\n（MDH2）","アスパラギン酸\nアミノ基転移酵素（GOT2）",
    "アスパラギン酸／Glu交換\n（SLC25A12/13）","アスパラギン酸\nアミノ基転移酵素（GOT1）"],
};
const atlasGlycerolShuttle = {
  center:[(atlasShuttleFrames[0][1]+atlasShuttleFrames[0][3])/2,atlasShuttleFrames[0][2]+380],
  radius:251,startAngle:45,
  clockwise:false,labelWidth:192,
  nodes:["gps-dhap-cyt","gps-g3p-cyt","gps-g3p-ims","gps-dhap-ims"],
  labels:["グリセロール3-リン酸\nデヒドロゲナーゼ（GPD1）","外膜ポリン\n（膜間腔へ）",
    "グリセロール3-リン酸\nデヒドロゲナーゼ（GPD2）","外膜ポリン\n（細胞質へ）"],
};
const atlasFolateRing = {
  center:[4770,1496],radius:166,startAngle:110,labelWidth:108,
  labelOffsets:{thf:52,"methylene-thf":-24},labelDrops:{"methyl-thf":39},
  nodes:["thf","methylene-thf","methyl-thf"],labels:["SHMT","MTHFR","MTR（B₁₂）"],
};
const atlasRings = {tca:atlasCitrateRing,urea:atlasUreaRing,lactate:atlasCoriRing,
  aspartateShuttle:atlasAspartateShuttle,glycerolShuttle:atlasGlycerolShuttle,folate:atlasFolateRing};
const atlasRingJunctions = new Map();
function placeAtlasRing({center:[cx,cy],radius:r,startAngle,nodes,labels,labelWidth=124,labelDrops={},labelOffsets={},clockwise=true}) {
  const direction = clockwise ? 1 : -1;
  const angle = index => startAngle*Math.PI/180 + direction*2*Math.PI*index/nodes.length;
  const at = (theta,radius=r) => [cx+radius*Math.cos(theta),cy+radius*Math.sin(theta)];
  nodes.forEach((key,index) => atlasNodesByKey.get(key).splice(3,2,...at(angle(index))));
  function clearCompound(theta,direction,key,span) {
    const [x,y] = at(theta);
    const label = atlasNodesByKey.get(key)[2];
    const wideOutline = key==="mas-asp-matrix";
    const labelHalfWidth = Math.max(32,label.length*8)+6;
    for (let offset=.02; offset<span*.48; offset+=.01) {
      const candidate = theta+direction*offset;
      const [px,py] = at(candidate);
      const dx = Math.abs(px-x);
      const dy = py-y;
      const byStructure = dx<=65 && dy>=-52 && dy<=33;
      const byName = dx<=labelHalfWidth && dy>=21 && dy<=55;
      const byOutline = wideOutline && dx<=94 && dy>=-49 && dy<=56;
      if (!byStructure && !byName && !byOutline) return candidate;
    }
    return theta+direction*span*.48;
  }
  nodes.forEach((from,index) => {
    const to = nodes[(index+1)%nodes.length];
    const theta = angle(index);
    const next = angle(index+1);
    const span = Math.abs(next-theta);
    const start = clearCompound(theta,direction,from,span);
    const end = clearCompound(next,-direction,to,span);
    const line = `M${at(start)} A${r} ${r} 0 0 ${Number(clockwise)} ${at(end)}`;
    atlasRingJunctions.set(from+"/"+to,at((start+end)/2));
    const [lx,ly] = at((theta+next)/2,r-96);
    const edge = atlasEdges.find(edge => edge[0]===from && edge[1]===to);
    edge.splice(4,4,line,lx-labelWidth/2+(labelOffsets[from] || 0),ly-16+(labelDrops[from] || 0),labels[index]);
    edge[9] = {...edge[9],main:true};
  });
}
Object.values(atlasRings).forEach(placeAtlasRing);
{
  const [,,,x,y] = atlasNodesByKey.get("succinyl-coa");
  const edge = atlasEdges.find(([from,to]) => from==="propionyl-coa" && to==="succinyl-coa");
  edge[4] = `M${atlasPropionylX+75} ${atlasValineY-8} Q1688 3407 1688 3332 V3152 Q1688 3080 1758 ${y+18} H${x-78}`;
}

{
  const folateEntry = atlasEdges.indexOf(atlasFolateEdges[0]);
  const [,,,thfX,thfY] = atlasNodesByKey.get("thf");
  const [,,,dhfX,dhfY] = atlasNodesByKey.get("dhf");
  atlasEdges.splice(folateEntry,0,["dhf","thf","folate-sulfur","folate-thf-reduction",
    `M${dhfX+75} ${dhfY-8} L${thfX-66} ${thfY+3}`,(thfX+dhfX)/2,thfY-47,"DHFR",
    false,{centerLabel:true,principalPartners:true,partnerPosition:.14,partnerSpread:36,partnerReach:62}]);
  // Draw the amino acids on the outside of the folate cycle.
  const serineJunction = atlasRingJunctions.get("thf/methylene-thf");
  // Use separate contacts on the outside of the same ring arc.
  const [cx,cy] = atlasFolateRing.center;
  const folateContact = (degrees,distance) => {
    const angle = degrees*Math.PI/180;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return [cx+atlasFolateRing.radius*cos-distance*sin,cy+atlasFolateRing.radius*sin+distance*cos];
  };
  const [,,,homocysteineX,homocysteineY] = atlasNodesByKey.get("folate-homocysteine");
  const [,,,methionineX,methionineY] = atlasNodesByKey.get("methionine");
  const endX = methionineX-76;
  const endY = methionineY-8;
  const branches = new Map([
    ["folate-serine/methylene-thf",`M4575 1537 L${serineJunction}`],
    ["thf/folate-glycine",`M${serineJunction} L4575 1417`],
    ["folate-homocysteine/thf",
      `M${homocysteineX-75} ${homocysteineY+12} C${homocysteineX-94} ${homocysteineY+69} ${folateContact(28,-44)} ${folateContact(28,0)}`],
    ["methyl-thf/methionine",
      `M${folateContact(45,0)} C${folateContact(45,24)} ${endX-66} ${endY} ${endX} ${endY}`],
  ]);
  for (const edge of atlasFolateEdges) {
    const d = branches.get(edge[0]+"/"+edge[1]);
    if (d) edge[4] = d;
  }
}
{
  const [,,,acetylX,acetylY] = atlasNodesByKey.get("coa");
  const [joinX,joinY] = atlasRingJunctions.get("oaa/citrate");
  // Leave the citrate frame clear and enter the top of the ring along its tangent.
  atlasEdges.find(([from,to]) => from==="coa" && to==="citrate")[4] =
    `M${acetylX-97} ${acetylY+77} C${acetylX-137} ${joinY-38} ${joinX-33} ${joinY-59} ${joinX-33} ${joinY-23}
     C${joinX-33} ${joinY-9} ${joinX-21} ${joinY} ${joinX} ${joinY}`;
}

const atlasFedLayout = {x:32,top:96,width:840,height:236,gap:24};
const atlasFedFastedRows = [
  {state:"摂食後", label:"肝のグリコーゲン合成", priorityPath:"glycogen", uptake:"control/concept-1",
    compounds:["C00092","C00103","C00029","C00182"], reactions:[
      ["glycogen/R00959-1","ホスホグルコムターゼ",true],
      ["glycogen/R00289-2","UDP-グルコース\nピロホスホリラーゼ"],
      ["glycogen/R06051-3","グリコーゲンシンターゼ"],
    ]},
  {state:"絶食時", label:"肝のグリコーゲン分解", priorityPath:"glycogen", stateRoute:"control/concept-2",
    compounds:["C00182","C00103","C00092","C00031"], reactions:[
      ["glycogen/R06050-4","グリコーゲン\nホスホリラーゼ"],
      ["glycogen/R00959-1","ホスホグルコムターゼ",true],
      ["neo/R00303-4","グルコース6-\nホスファターゼ"],
    ]},
  {state:"絶食時", label:"乳酸からの糖新生", priorityPath:"neo", continuation:"neo",
    compoundXs:[99,299,499,727],
    compounds:["C00186","C00022","C00036","C00074"], reactions:[
      ["neo/neo-lactate-oxidation","乳酸\nデヒドロゲナーゼ",true],
      ["neo/R00344-1","ピルビン酸\nカルボキシラーゼ"],
      ["neo/R00431-2","PEP\nカルボキシキナーゼ"],
    ]},
];

// Keep each pathway's internal layout and give neighboring fields their own
// space. Draw the few arrows that connect fields through the intervening gaps.
{
  const shifts = new Map();
  const place = (keys, shift) => {
    for (const key of keys) {
      shifts.set(key, shift);
      atlasNodesByKey.get(key)[3] += shift;
    }
  };
  const {sugar} = atlasCoreShift;
  place([...atlasGlycolysisMain.map(([key]) => key),
    "r5p","ppp-lactone",
    "ppp-gluconate","ppp-ribulose","dhap","glycerol","glycerol-3p","neo-oaa"], sugar);
  const glycogenShift = sugar-66;
  place(["storage","udp-glucose","glycogen-store"],glycogenShift);

  const connectors = new Map([
    ["g6p/glucose", ["M1373 275 L1346 236 V145 Q1346 116 1374 116",1362,219]],
    ["g6p/storage", ["M1372 307 H1150",1161,251]],
    ["g6p/ppp-lactone", ["M1526 307 H2055 L2177 145",1935,341]],
    ["ppp-ribulose/r5p", ["M2325 547 H2415",2336,449]],
    ["r5p/prpp", ["M2565 547 H2665",2632,456]],
    ["glycogen-store/storage", ["M994 736 H943 V307 H994",972,584]],
    ["fbp/dhap", ["M1450 796 H1578 L1628 821",0,0]],
    ["dhap/gap", ["M1628 845 L1525 880",1556,898]],
    ["glycerol-3p/dhap", ["M2125 829 H1860",1934,851]],
    ["pyruvate/neo-oaa", ["M1525 1835 L2004 1760",1940,1839]],
    ["neo-oaa/pep", ["M2004 1727 L1558 1644",1925,1622]],
    ["carbamoyl/citrulline", [`M159 2161 L${atlasRingJunctions.get("ornithine/citrulline")}`, 0, 0]],
    ["aspartate/argininosuccinate", [`M732 1891 L${atlasRingJunctions.get("citrulline/argininosuccinate")}`, 0, 0]],
    ["argininosuccinate/urea-fumarate", [`M${atlasRingJunctions.get("argininosuccinate/arginine")} L676 2759`, 0, 0]],
    ["arginine/urea", [`M${atlasRingJunctions.get("arginine/ornithine")} L145 2825`, 0, 0]],
  ]);
  // The layout offset moves an arc's endpoint while preserving its radius
  // and flags. The other core routes use absolute straight-line commands.
  const translate = (path, dx, dy=0) => path.replace(/([A-Z])([^A-Z]*)/g, (_, command, args) => {
    const values = args.match(/-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?/gi) || [];
    return command + values.map((value, i) => {
      const isX = command === "H" || (command === "A" ? i % 7 === 5 :
        ["M","L","Q","C"].includes(command) && i % 2 === 0);
      const isY = command === "V" || (command === "A" ? i % 7 === 6 :
        ["M","L","Q","C"].includes(command) && i % 2 === 1);
      return isX ? Number(value)+dx : isY ? Number(value)+dy : value;
    }).join(" ");
  });
  const shiftedLipidNodes = new Set();
  const upperLipidIds = new Set(atlasUpperLipidPanels.map(([id]) => id));
  for (const edge of atlasEdges) {
    const [from,to,id,,,,,label] = edge;
    if (upperLipidIds.has(id)) {
      const [dx,dy] = upperLipidOffset(id);
      edge[4] = translate(edge[4],dx,dy);
      if (label) {
        edge[5] += dx;
        edge[6] += dy;
      }
      for (const key of [from,to]) {
        if (shiftedLipidNodes.has(key)) continue;
        const node = atlasNodesByKey.get(key);
        node[3] += dx;
        node[4] += dy;
        shiftedLipidNodes.add(key);
      }
      continue;
    }
    const connector = connectors.get(from+"/"+to);
    if (connector) {
      edge.splice(4,3,...connector);
      continue;
    }
    if (from === "pyruvate" && to === "coa") continue;
    const dx = shifts.get(from) || 0;
    if (!dx) continue;
    edge[4] = translate(edge[4], dx);
    if (label) edge[5] += dx;
  }
}
const atlasSource = "https://github.com/t-k0j0/molecular-illustration-skill/blob/0d4fdfd87c42ed14d21d370cb59312042883be58/outputs/glycolysis-review.html";

// The map treats an unspecified anomer as the shared course-level pool, and
// keeps explicitly identified stereoisomers as separate compounds.
const atlasPool = new Map([["C00668","C00092"],["C01172","C00092"],["C05345","C00085"],["G10495","C00182"]]);

atlasEdges.push(["fasn-acetyl","chol-hmg","chol",null,
  "M6245 517 L6090 440 V167 H5555",0,0,"HMG-CoA合成",false,
  {summary:true,summaryAt:.74,detail:"chol"}]);

// Companion steps connect the inputs and products of the tested reactions.
const atlasExamScope = {
  gly: {pool:[22,25], exam:"2021本 D、2023本 6・再 2、2025本 3",
    steps:"R01786-1 R13199-2 R00756-3 R01068-4 R01015-5 R01061-6 R01512-7 R01518-8 R00658-9 R00200-10"},
  neo: {pool:[21], exam:"2023本 6",
    steps:"neo-pyruvate-import R00344-1 neo-mdh2 neo-malate-export neo-mdh1 R00431-2 neo-enolase neo-pgam neo-pgk neo-gapdh neo-tpi neo-aldolase R00762-3 neo-pgi R00303-4 R00847-5 R00842-6 neo-lactate-oxidation"},
  glycogen: {pool:[19,38], exam:"2023本 6",
    steps:"R00959-1 R00289-2 R06051-3 R06050-4"},
  control: {pool:[19,26,27], exam:"2021本 D、2023本 6、2025本 6",
    steps:"concept-1 insulin-hepatic concept-2 concept-3 glucokinase-sensing beta-gck-threshold"},
  lactate: {pool:[25], exam:"2023本 6・再 2",
    steps:"R00703-1"},
  "yeast-fermentation": {exam:"2025本 3",
    steps:"yeast-pdc yeast-adh yeast-ald yeast-acs"},
  pdh: {pool:[20], exam:"2025本 3の解糖系とクエン酸回路の接続",
    steps:"R00209-1"},
  tca: {pool:[20], exam:"2021本 A、2025本 3",
    steps:"R00351-1 R01325-2 R01900-3 R00709-4 R08549-5 R00432-6 tca-scs-atp R02164-7 R01082-8 R00342-9"},
  ox: {pool:[20,24,25], exam:"2021本 A、2022本 A、2023再 2、2024再 3、2025本 3",
    steps:"concept-1 concept-2 concept-3 concept-4 ox-chemiosmosis concept-5 concept-6 ox-yield ox-inhibitors ox-uncoupling"},
  aa: {pool:[29,30,31], exam:"2021本 C、2022本 D、2024本 3",
    steps:"R00258-1 R00355-2 R00243-3 R00253-4 R00256-5 concept-6 R00945-7"},
  "nitrogen-transport": {pool:[31], exam:"2024本 3の窒素の行き先",
    steps:"nitrogen-gln-transport nitrogen-ala-transport nitrogen-urea-inputs nitrogen-urea-excretion"},
  urea: {pool:[31], exam:"2021本 C、2022本 D、2024本 3",
    steps:"R00149-1 R01398-2 R01954-3 R01086-4 R00551-5 urea-membrane-exchange urea-deficiency-findings urea-otc-orotate"},
  "folate-sulfur": {pool:[28,34], exam:"2021本 C-1・再 2、2022本 D-1",
    steps:"folate-thf-reduction folate-serine folate-methyl folate-methionine folate-mat folate-sam-transfer"},
  ppp: {exam:"2022本 Dのプリン新規合成への接続",
    steps:"R02736-2 R02035-3 R01528-4 R01056-5"},
  pyr: {exam:"UMPからdTMP合成への接続",
    steps:"R01870-5 R00965-6 R00158-7"},
  purine: {exam:"2022本 D",
    steps:"R01049-1 R01072-2 R04144-3 R04325-4 R04560-10 R01127-11 R01135-12 R01083-13 R01130-14 R01231-15"},
  nuc: {pool:[28,32,34], exam:"2021本 C-1・再 2、2022本 D",
    steps:"nuc-adenine-phosphate-series R01132-1 R01229-2 R00190-3 concept-4 R02018-5 nuc-dudp-phosphorylation nuc-dutp-hydrolysis R02101-6 nuc-dtmp-phosphorylation nuc-dtdp-phosphorylation nuc-fdump-inhibition nuc-dhfr-inhibition"},
  "base-degradation": {pool:[33], exam:"2022本 Dのプリン分解",
    steps:"decay-amp-ado R01560-ada R01863-pnp R01769-xor1 R02107-xor2 decay-allopurinol"},
  beta: {pool:[40], exam:"2021本 A、2025本 6",
    steps:"R01280-1 R01279-2 R04738-3 R04737-4 R03991-5"},
  "adipocyte-lipolysis": {pool:[19,38], exam:"2025本 6",
    steps:"adipose-pka-control adipose-atgl adipose-hsl adipose-mgl"},
  "carnitine-shuttle": {pool:[20,40], exam:"2025本 6",
    steps:"cpt1-palmitoylcarnitine cact-acylcarnitine cpt2-palmitoylcoa"},
  fa: {exam:"2024本 2、2025本 2",
    steps:"R00352-1 R00742-2 fasn-acetyl-loading R01626-3 R04355-4 R04533-5 R04428-6 R04430-7 fasn-palmitate-release concept-8"},
  ketone: {pool:[19], exam:"2025本 6",
    steps:"R00238-1 R01978-2 R01360-3 R01361-4 ketolysis-bdh1 R00410-6 ketolysis-thiolase"},
  membrane: {pool:[35,36], exam:"2021本 A、2023再 3、2025本 4・6",
    steps:"R02251-4 R01321-5"},
  chol: {pool:[41,42,43], exam:"2024本 5",
    steps:"R00238-1 R01978-2 R02082-3 R01463-14 concept-15 chol-statins chol-raft"},
  "sterol-homeostasis": {pool:[42,43], exam:"2024本 5",
    steps:"sterol-ldlr-entry sterol-srebp-transport sterol-srebp-s1p sterol-srebp-s2p sterol-sre sterol-insig-retention sterol-insig-hmgcr sterol-lxr-efflux"},
  mediator: {pool:[44,45,46], exam:"2021本 A、2024再 4、2025本 5",
    steps:"lipid-mediator-drug-targets concept-1 R01590-2 R00073-3 concept-4 concept-5 aspirin-exacerbated-airway"},
  "cytosolic-pla2": {pool:[44], exam:"2025本 5のアラキドン酸カスケードの入口",
    steps:"cpla-alpha-aa"},
  prostanoids: {pool:[44,46], exam:"2024再 4、2025本 5",
    steps:"pgi-synthase pgd-synthase pgf-synthase pge-synthase txa-synthase aspirin-cox"},
  leukotrienes: {pool:[44,46], exam:"2025本 5",
    steps:"5lox-oxygenation 5lox-epoxidation lta4-hydrolase ltc4-synthase ltd4-formation lte4-formation"},
  "receptor-second-messengers": {pool:[47,48,49,50], exam:"2021本 A-2、2022本 C-1、2025本 6",
    steps:"receptor-gpcr-gdp-exchange receptor-gs-gi receptor-camp receptor-pka-glycogen receptor-gq-plc receptor-pi3k receptor-insulin-irs receptor-signal-modes receptor-rtk-tyrosine receptor-nuclear-lipids"},
  "lipid-signaling-and-messengers": {pool:[35,49], exam:"2021本 A-2、2022本 C-1、2025本 6",
    steps:"lipid-inositol-positions lipid-phospholipase-sites lipid-plc-two-signals lipid-pi3k-akt-response lipid-pten-hydrolysis"},
  shuttles: {pool:[25],
    steps:"R00342-mdh1 transport-ogc R00342-mdh2 R00355-got2 transport-agc R00355-got1 R00842-gpd1 g3p-outer-transport R08657-gpd2"},
  "leucine-degradation": {pool:[29],
    steps:"leu-bcat leu-bckdh leu-hmgcl leu-msud"},
  "isoleucine-valine-degradation": {pool:[29],
    steps:"ile-bcat ile-bckdh ile-thiolase val-bcat val-bckdh"},
  "phenylalanine-tyrosine": {pool:[30],
    steps:"pah pku pku-phenylpyruvate fah"},
  "lipid-fates": {pool:[35,36,38,39],
    steps:"lipid-classification lipid-membrane-roles lipid-epa-aa-structures"},
  "membrane-protein-transport": {pool:[36,37,48],
    steps:"bilayer-organization membrane-protein-association membrane-carrier-coupling intestine-glucose-transport"},
  "pufa-n3": {pool:[39],
    steps:"pufa-n3-fads2-start pufa-n3-elovl5 pufa-n3-fads1"},
  "pufa-n6": {pool:[39],
    steps:"pufa-n6-fads2-start pufa-n6-elovl5 pufa-n6-fads1"},
  "lipoprotein-transport": {pool:[42,43],
    steps:"lipo-particle lipo-vldl-idl lipo-idl-ldl lipo-hdl-abca1 lipo-lcat lipo-hdl-srbi"},
  "steroid-hormones": {pool:[41,50], exam:"2025本 2-13",
    steps:"steroid-hormone-receptor steroid-hormone-sex-hormones"},
  "biogenic-amines": {pool:[51,52],
    steps:"tyrosine-hydroxylation dopa-decarboxylation"},
  cancer: {pool:[23], exam:"2025再 3",
    steps:"concept-1 cancer-ldh concept-2 cancer-gls cancer-glud concept-3"},
  ferroptosis: {exam:"2026年度の重点（資料14 p.51–59・64）",
    steps:"ferro-acsl4 ferro-pufa-pe peroxidation ferro-fenton gsh-supply gpx4 ferro-control"},
};

// Exam pathways with a continuous molecular sequence. Side branches are
// placed by the graph layout around these reactions.
// The column is relative to the left edge of each field.
const atlasStudyTracks = [
  ["polyunsaturated",0,.45,"pufa-n6","C02050 pufa-n6-fads2-start C03035 pufa-n6-elovl5 C03595 pufa-n6-fads1 pubchem-5497113",null,null,null,-60],
  ["polyunsaturated",0,4.85,"pufa-n3","C16162 pufa-n3-fads2-start C16163 pufa-n3-elovl5 C16164 pufa-n3-fads1 C16165",null,null,null,-60],
  ["tumor",0,.125,"cancer","C00022 cancer-ldh C00186",null,null,null,166],
  ["tumor",2,.125,"cancer","C00064 cancer-gls C00025 cancer-glud C00026 concept-3 C01087",null,null,null,-32],
];

// Short answer cues attached to the relevant map branch.
const atlasExamNotes = {
  "leucine-degradation/leu-msud":"分岐鎖α-ケト酸デヒドロゲナーゼ欠損。ロイシン・イソロイシン・バリンとそのα-ケト酸が蓄積する。講義の治療例は分岐鎖アミノ酸制限と肝移植。",
  "phenylalanine-tyrosine/pku":"PAH欠損でフェニルアラニンが蓄積し、チロシン産生が低下する。講義の治療例は低フェニルアラニン食。",
  "nuc/nuc-fdump-inhibition":"5-FUから生じたFdUMPがチミジル酸シンターゼを阻害する。dTMPとdTTPが不足し、DNA合成が低下する。",
  "lipid-fates/lipid-epa-aa-structures":"ω6はリノール酸・アラキドン酸、ω3はα-リノレン酸・EPA。ヒトが合成できず食事から必要なのはリノール酸とα-リノレン酸で、後の2種は各前駆体から作れる。",
  "lipoprotein-transport/lipo-particle":"LDLはコレステロールを末梢に供給し、酸化LDLは泡沫細胞形成につながる。HDLは末梢から回収して肝への逆輸送を担う。",
  "gly/R00756-3":"解糖系の主要な律速段階。ATPとクエン酸で阻害され、AMPで活性化される。",

  "control/concept-2":"短期は肝グリコーゲン分解、長期は肝・腎の糖新生。肝・腎のG6Paseがグルコースを血中へ供給する。筋はG6Pを解糖に使う。",
  "control/glucokinase-sensing":"グルコキナーゼは肝・膵β細胞で働き、ヘキソキナーゼより高いグルコース濃度で活性が上がる。ヘキソキナーゼはG6Pで阻害される。2021年度本試験D(2)では、ヘテロ欠損でも血糖が上がることと、膵臓だけで再発現するとホモ欠損マウスが生存できることを、別々の比較から読み取る。",
  "control/beta-gck-threshold":"膵β細胞でGCK活性が低下すると、ATP上昇とインスリン分泌に必要な血糖値が上がる。",
  "urea/urea-deficiency-findings":"OTC欠損ではアンモニア↑・シトルリン↓・尿中オロト酸↑。アルギニノコハク酸合成酵素欠損ではシトルリン↑・アルギニン↓。",
  "nuc/nuc-dhfr-inhibition":"メトトレキサートはDHFRを阻害し、THF再生と核酸合成を抑える。トリメトプリムは細菌のDHFRに選択性がある。2021年度本試験C1(2)の耐性の例には、DHFRの薬剤への親和性低下、DHFRの発現増加、薬剤排出の増加がある。",
  "base-degradation/decay-allopurinol":"アロプリノールはヒポキサンチンの構造異性体。キサンチンの酸化を阻害して尿酸生成を抑える。",
  "folate-sulfur/folate-methionine":"ビタミンB₁₂不足でメチオニン合成が滞ると、葉酸が5-メチルTHFに偏り、dTMP合成とDNA複製に必要な葉酸供給が減る。",
  "mediator/lipid-mediator-drug-targets":"NSAIDsはCOXを阻害する。胃粘膜保護のPGが減ると胃障害、血管のPGI₂だけが強く減ると血小板のTXA₂に対して血栓側に傾く。",
  "mediator/aspirin-exacerbated-airway":"COX阻害でシステイニルロイコトリエンが増えると、気管支収縮が強まる。",
  "chol/chol-raft":"膜の流動性を調整する。ステロイドホルモンと胆汁酸の合成材料にもなる。",
  "chol/chol-statins":"スタチンはHMG-CoA還元酵素を阻害。細胞内コレステロールが減ると、SREBP-2を介してLDL受容体の発現が増える。",
  "fa/concept-8":"パルミチン酸の新規合成は主に細胞質。脂肪酸鎖の伸長・不飽和化は主に小胞体で進む。",
  "ox/ox-yield":"NADHは約2.5 ATP、FADH₂に相当する電子入力では約1.5 ATP。グルコースの完全酸化は約30〜32 ATP。パルミチン酸は炭素がより還元されており、完全酸化で炭素あたりに渡せる電子が多い。そのぶん還元当量とATP収量が増える（2025年度本試験3(4)）。",
  "cancer/concept-1":"酸素があっても解糖と乳酸産生が増える。乳酸への還元はNAD⁺を再生する。",
};


// Mechanistic titles stay on detail pages. The reaction line is labeled with
// the enzyme, as in the central map.
const atlasEnzymeNames = {
  "neo-lactate-oxidation":"乳酸デヒドロゲナーゼ（LDH）",
  "urea-nags":"N-アセチルグルタミン酸シンターゼ（NAGS）",
  "cancer-ldh":"乳酸デヒドロゲナーゼ（LDH）",
  "cancer-gls":"グルタミナーゼ（GLS）",
  "cancer-glud":"グルタミン酸デヒドロゲナーゼ（GLUD）",
  "cancer/concept-3":"変異型IDH1／IDH2",
  "R00342-mdh1":"リンゴ酸デヒドロゲナーゼ（MDH1）",
  "R00342-mdh2":"リンゴ酸デヒドロゲナーゼ（MDH2）",
  "R00355-got1":"アスパラギン酸アミノトランスフェラーゼ（GOT1）",
  "R00355-got2":"アスパラギン酸アミノトランスフェラーゼ（GOT2）",
  "R00842-gpd1":"グリセロール3-リン酸デヒドロゲナーゼ（GPD1）",
  "R08657-gpd2":"グリセロール3-リン酸デヒドロゲナーゼ（GPD2）",
  "cpt1-palmitoylcarnitine":"カルニチンパルミトイルトランスフェラーゼ1（CPT1）",
  "cpt2-palmitoylcoa":"カルニチンパルミトイルトランスフェラーゼ2（CPT2）",
  "fasn-acetyl-loading":"FASNのアシル基転移ドメイン（MAT）",
  "R01626-3":"FASNのアシル基転移ドメイン（MAT）",
  "R04355-4":"FASNのβ-ケトアシル合成ドメイン（KS）",
  "R04533-5":"FASNのβ-ケトアシル還元ドメイン（KR）",
  "R04428-6":"FASNの脱水ドメイン（DH）",
  "R04430-7":"FASNのエノイル還元ドメイン（ER）",
  "fasn-palmitate-release":"FASNのチオエステラーゼドメイン（TE）",
  "adipose-atgl":"脂肪組織トリグリセリドリパーゼ（ATGL）",
  "adipose-hsl":"ホルモン感受性リパーゼ（HSL）",
  "adipose-mgl":"モノアシルグリセロールリパーゼ（MGL）",
  "lipo-lcat":"レシチン–コレステロールアシルトランスフェラーゼ（LCAT）",
  "R00073-3":"COXのペルオキシダーゼ活性",
  "5lox-oxygenation":"5-リポキシゲナーゼ（5-LOX）",
  "5lox-epoxidation":"5-リポキシゲナーゼ（5-LOX）",
  "ltd4-formation":"γ-グルタミルトランスフェラーゼ",
  "lte4-formation":"ジペプチダーゼ",
  "pku-phenylpyruvate":"アミノ基転移酵素",
  "dopa-decarboxylation":"芳香族L-アミノ酸脱炭酸酵素（AADC）",
  "htp-decarboxylation":"芳香族L-アミノ酸脱炭酸酵素（AADC）",
  "pnmt":"フェニルエタノールアミンN-メチルトランスフェラーゼ（PNMT）",
  "histamine-decarboxylation":"ヒスチジン脱炭酸酵素（HDC）",
  "gaba-decarboxylation":"グルタミン酸脱炭酸酵素（GAD）",
  "folate-thf-reduction":"ジヒドロ葉酸レダクターゼ（DHFR）",
  "folate-serine":"セリンヒドロキシメチルトランスフェラーゼ（SHMT）",
  "folate-methyl":"メチレンTHFレダクターゼ（MTHFR）",
  "folate-methionine":"メチオニンシンターゼ（MTR）",
  "folate-mat":"メチオニンアデノシルトランスフェラーゼ（MAT）",
  "folate-first-reduction":"ジヒドロ葉酸レダクターゼ（DHFR）",
  "folate-glycine-cleavage":"グリシン開裂系（GCS）",
  "folate-methenyl":"MTHFD1（デヒドロゲナーゼ）",
  "folate-formyl":"MTHFD1（シクロヒドロラーゼ）",
  "folate-formate":"MTHFD1（10-ホルミルTHFシンテターゼ）",
  "folate-sah":"SAHヒドロラーゼ（AHCY）",
  "human-ethanol-adh1b":"アルコールデヒドロゲナーゼ（ADH1B）",
  "human-ethanol-aldh2":"アルデヒドデヒドロゲナーゼ（ALDH2）",
  "decay-amp-ado":"5′-ヌクレオチダーゼ",
  "R01769-xor1":"キサンチンオキシドレダクターゼ（XOR）",
  "R02107-xor2":"キサンチンオキシドレダクターゼ（XOR）",
  "yeast-pdc":"ピルビン酸脱炭酸酵素",
  "yeast-adh":"アルコールデヒドロゲナーゼ",
  "yeast-ald":"アルデヒドデヒドロゲナーゼ",
  "yeast-acs":"アセチルCoAシンテターゼ",
  "leu-bcat":"分岐鎖アミノ基転移酵素（BCAT）",
  "ile-bcat":"分岐鎖アミノ基転移酵素（BCAT）",
  "val-bcat":"分岐鎖アミノ基転移酵素（BCAT）",
  "leu-bckdh":"分岐鎖α-ケト酸デヒドロゲナーゼ複合体",
  "ile-bckdh":"分岐鎖α-ケト酸デヒドロゲナーゼ複合体",
  "val-bckdh":"分岐鎖α-ケト酸デヒドロゲナーゼ複合体",
  "pufa-n3-fads2-start":"FADS2（Δ6不飽和化）",
  "pufa-n6-fads2-start":"FADS2（Δ6不飽和化）",
  "pufa-n3-elovl5":"ELOVL5（鎖の伸長）",
  "pufa-n6-elovl5":"ELOVL5（鎖の伸長）",
  "pufa-n3-fads1":"FADS1（Δ5不飽和化）",
  "pufa-n6-fads1":"FADS1（Δ5不飽和化）",
};
