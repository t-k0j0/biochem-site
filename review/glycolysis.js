const image=document.getElementById('figure');
const figureScroll=document.getElementById('figure-scroll');
const figureWidth=image.viewBox.baseVal.width;
document.getElementById('figure-download').href=URL.createObjectURL(
  new Blob([new XMLSerializer().serializeToString(image)],{type:'image/svg+xml'})
);
const jump=document.getElementById('review-jump');
const returnButton=document.getElementById('review-return');
const nextButton=document.getElementById('review-next');
const mechanismButton=document.getElementById('review-mechanism');
const insetButton=document.getElementById('review-inset');
const insetChoices=document.getElementById('review-inset-choices');
const insetMenu=document.getElementById('review-inset-menu');
const copyView=document.getElementById('copy-view');
const copyStatus=document.getElementById('copy-status');
const sourceButton=document.getElementById('section-sources');
const zoomTools=document.getElementById('zoom-tools');
const reviewMore=document.getElementById('review-more');
const reviewNavigation=document.getElementById('review-navigation');
function setCompactExpanded(expanded){
  zoomTools.toggleAttribute('data-expanded',expanded);
  reviewMore.setAttribute('aria-expanded',String(expanded));
  reserveControlsSpace();
}
function closeCompactControls(){
  if(!zoomTools.hasAttribute('data-expanded')||!reviewMore.getClientRects().length)return false;
  setCompactExpanded(false);
  reviewMore.focus({preventScroll:true});
  return true;
}
reviewMore.addEventListener('click',()=>{
  if(closeCompactControls())return;
  setCompactExpanded(true);
  const control=jump??copyView;
  if(control.disabled)return;
  control.focus({preventScroll:true});
  if(!jump)return;
  const choice=jump.getBoundingClientRect();
  const pane=reviewNavigation.getBoundingClientRect();
  // Reveal the focused selector without moving the page behind the controls.
  reviewNavigation.scrollTop+=choice.bottom>pane.bottom
    ? choice.bottom-pane.bottom : Math.min(0,choice.top-pane.top);
});
zoomTools.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!event.defaultPrevented&&closeCompactControls())event.preventDefault();
});
const sectionSourceIndices=new Map([["step-1",[27]],["step-2",[11,12,13]],["step-3",[28,29]],["steps-4-5",[6,17,18,14,15,16]],["step-6",[2]],["step-7",[9,20]],["step-8",[7]],["step-9",[4,5,32,33]],["step-10",[3,30,31]],["step-1-glucose-phosphorylation",[[27,"A \u9396\u306e BGC 501 O6 \u3068 ANP 600 PG\u30fbN3B\u3002\u985e\u4f3c\u4f53\u3067\u306f PG\u2013N3B\u2013PB \u304c\u7d50\u5408\u3002"]]],["step-2-ring-opening",[[36,"A \u9396\u306e G6P 900\uff08altLoc A\u3001\u74b0\u72b6 \u03b1 \u578b\uff09\u3068 G6Q 901\uff08altLoc B\u3001\u958b\u9396\u578b\uff09\u3002\u74b0\u72b6\u578b\u306b\u63a5\u3059\u308b\u306e\u306f A \u9396 Lys518 \u3068 B \u9396 His388"]]],["step-2-g6p-anomers",[[36,"A \u9396 G6P 900 \u306e O1 \u306b altLoc A \u3068 B\u3002A \u9396 Lys518 \u306e NZ \u307e\u3067\u306e\u8ddd\u96e2\u3092\u6bd4\u8f03"]]],["step-2-isomerization",[11,12,13,34]],["step-2-c1-protonation",[11,40]],["step-2-ring-closure",[12,[13,"A \u9396\u306e F6P 1001\u3001B \u9396\u306e F6P 1002\u3002\u74b0\u306e O5 \u306b\u63a5\u3059\u308b\u5225\u9396\u306e His388"]]],["step-3-fructose-phosphorylation",[[28,"B\u30fbD \u9396\u306e F6P 803\uff08O1\u3001O2\uff09\u3068\u540c\u3058\u9396\u306e Asp175 OD2\u3002\u5404\u9396\u306b ADP 801 \u3082\u7d50\u5408\u3002"],29]],["step-4-aldol-cleavage",[[17,"A \u9396\u3067 Lys229 \u306e N\u03b6 \u306b\u7d50\u5408\u3057\u305f 2FP 3001\uff08\u57fa\u8cea\u7531\u6765\u306e\u30b7\u30c3\u30d5\u5869\u57fa\uff09"],[18,"A \u9396\u3067 Lys229 \u306e N\u03b6 \u306b\u7d50\u5408\u3057\u305f 13P 3001\uff08DHAP \u7531\u6765\u306e\u30a8\u30ca\u30df\u30f3\uff09"]]],["step-5-triose-isomerization",[14,15,16]],["step-5-c2-protonation",[[14,"A \u9396\u306e 13P 5001 \u3068 B \u9396\u306e 13P 6001\u3002\u5404\u9396\u306e Glu165 \u306b\u63a5\u3059\u308b DHAP"],41]],["step-5-isotope-products",[41]],["step-6-hydride",[8,37,38,[2,"\u7b2c3.4\u7bc0\u30fb\u56f34\u30027C7K \u306e Q \u9396\u3067\u30c1\u30aa\u30a2\u30b7\u30eb\u4e2d\u9593\u4f53\u306b\u5171\u5b58\u3059\u308b\u88dc\u9175\u7d20\u3092 NADH \u3068\u5e30\u5c5e"],[21,"Q \u9396\u306e G3H 402 C1 \u3068 Cys150 S\u03b3 \u306e\u5171\u6709\u7d50\u5408\u3002mmCIF \u306e covale3\u3001\u767b\u9332\u5ea7\u6a19\u3067 1.71 \u00c5\u3002\u5171\u5b58\u3059\u308b\u88dc\u9175\u7d20\u306e\u91cd\u539f\u5b50\u5ea7\u6a19\u306f Q \u9396 NAD 401\uff08C4N \u306a\u3069\uff09"],[26,"\u5316\u5b66\u6210\u5206\u8f9e\u66f8\u306e NAD \u306f\u30d4\u30ea\u30b8\u30cb\u30a6\u30e0\u74b0\u3092\u6301\u3064\u9178\u5316\u578b"]]],["step-6-phosphorolysis",[[2,"\u7b2c3.5\u7bc0\u30fb\u56f35F\u3001\u7b2c4.2\u7bc0\u3002\u69cb\u9020\u3092\u91cd\u306d\u305f\u56f3\u3067\u3001\u30ea\u30f3\u9178\u306e P \u304b\u3089\u30c1\u30aa\u30a2\u30b7\u30eb\u4f53 C1 \u307e\u3067 new Pi \u3067\u306f 4.32 \u00c5\u3001Ps \u3067\u306f 6.13 \u00c5 \u3068\u5831\u544a"],[21,"\u91ce\u751f\u578b Q \u9396\u3002Cys150 S\u03b3 \u3068 G3H 402 C1 \u306e\u5171\u6709\u7d50\u5408"],[22,"C150S \u306e O \u9396 DG4 402\u3002\u767b\u9332\u5ea7\u6a19\u304b\u3089 C2 \u306f S"],[23,"H177A \u306e P \u9396 DG4 402\u3002\u767b\u9332\u5ea7\u6a19\u304b\u3089 C2 \u306f S"],24,25,[42,"\u8a66\u9a13\u7ba1\u5185\u306e GAPDH\u30fbLDH \u5171\u5f79\u53cd\u5fdc\u3002LC\u2013MS \u306e\u4fdd\u6301\u6642\u9593\u3067 1,3-BPG \u3068 2,3-BPG \u3092\u5206\u3051\u3001PGK \u6d3b\u6027\u8a66\u9a13\u3067\u57fa\u8cea\u3092\u78ba\u8a8d\u3002C2 \u306e\u7d76\u5bfe\u914d\u7f6e\u306f KEGG [16] \u3092\u53c2\u7167"]]],["step-7-phosphoryl-transfer",[9,[20,"A \u9396\u306e ADP 1419 O3B \u3068 3PG 1420 O2 \u304c MGF 1421 \u306e Mg \u306b\u914d\u4f4d\u3002mmCIF \u306e metalc6\u30fbmetalc7\u3002\u5de6\u56f3\u306f MGF 1421 \u306e F1\u30fbF2\u30fbF3 \u306e\u5e73\u9762\u3078\u306e\u6295\u5f71"],[42,"\u8a66\u9a13\u7ba1\u5185\u3067\u7cbe\u88fd\u3057\u305f 1,3-BPG \u3092 ADP \u3068\u3068\u3082\u306b PGK \u306b\u52a0\u3048\u3001\u57fa\u8cea\u3068\u3057\u3066\u50cd\u304f\u3053\u3068\u3092 LC\u2013MS \u3067\u78ba\u8a8d"],[43,"\u9178\u7d20\u540c\u4f4d\u4f53\u3067\u533a\u5225\u3057\u305f\u30c1\u30aa\u30ea\u30f3\u9178\u3092\u7528\u3044\u3001\u751f\u6210\u7269\u306e \u00b3\u00b9P NMR \u3068\u5171\u5f79\u6bb5\u968e\u306e\u65e2\u77e5\u306e\u7acb\u4f53\u5316\u5b66\u304b\u3089\u3001PGK \u6bb5\u968e\u3067\u306e\u53cd\u8ee2\u3092\u5e30\u5c5e"]]],["step-8-phosphoryl-groups",[[7,"A\u30fbB \u9396\u306e NEP 11\uff08\u30ea\u30f3\u9178\u5316 His11\uff09"],19,[35,"\u5225\u9175\u7d20 BPGM \u306e A \u9396\u306e DG2 1002\u3001B \u9396\u306e DG2 1001\u30022,3-BPG \u3068 His11 \u306e\u4f4d\u7f6e\u95a2\u4fc2"]]],["step-9-elimination",[4,5,10,39]],["step-9-magnesium",[32,[33,"A\u30fbB \u9396\u306e PEP 440\u30012PG 441\u3001MG 438\u30fb439\u3002\u30ab\u30eb\u30dc\u30ad\u30b7\u30e9\u30fc\u30c8\u9178\u7d20\u3068 Mg\u00b2\u207a \u306e\u914d\u4f4d"]]],["step-10-phosphoryl-transfer",[30,31]],["step-10-protonation",[3]]]);
const viewport=document.documentElement;
const sourceList=document.getElementById('review-source-notes');
const sourceEntries=Array.from(sourceList?.querySelectorAll('li')??[]);
const sourcesByHref=new Map();
for(const item of sourceEntries){
  const href=item.firstElementChild.getAttribute('href');
  if(!sourcesByHref.has(href))sourcesByHref.set(href,[]);
  sourcesByHref.get(href).push(item);
}
const sectionProbeY=24;
const sectionLandingY=16;
function reserveControlsSpace(){
  const clearance=Math.ceil(viewport.clientHeight-zoomTools.getBoundingClientRect().top);
  document.body.style.setProperty('--review-controls-clearance',clearance+'px');
}
reserveControlsSpace();
new ResizeObserver(reserveControlsSpace).observe(zoomTools);
const positionKey='figure-review:v1:'+location.pathname+':'+document.title;
const historyViews=new Map();
const unsavedHistoryViews=new Set();
let historySequence=0;
const sections=[["entry",0.0,0.023209428830462377],["step-1",0.023209428830462377,0.04496826835902085],["step-2",0.04496826835902085,0.06672710788757932],["step-3",0.06672710788757932,0.0884859474161378],["steps-4-5",0.0884859474161378,0.11205802357207616],["step-6",0.11205802357207616,0.13381686310063462],["step-7",0.13381686310063462,0.1555757026291931],["step-8",0.1555757026291931,0.17733454215775157],["step-8b",0.17733454215775157,0.19909338168631005],["step-9",0.19909338168631005,0.22085222121486853],["step-10",0.22085222121486853,0.2514959202175884],["step-1-glucose-phosphorylation",0.2514959202175884,0.300090661831369],["step-2-ring-opening",0.300090661831369,0.3301903898458749],["step-2-g6p-anomers",0.3301903898458749,0.35521305530371716],["step-2-isomerization",0.35521305530371716,0.38658204895738896],["step-2-c1-protonation",0.38658204895738896,0.4159564823209429],["step-2-ring-closure",0.4159564823209429,0.44261106074342704],["step-3-fructose-phosphorylation",0.44261106074342704,0.49483227561196735],["step-4-aldol-cleavage",0.49483227561196735,0.5247506799637353],["step-5-triose-isomerization",0.5247506799637353,0.5548504079782411],["step-5-c2-protonation",0.5548504079782411,0.5847688123300091],["step-5-isotope-products",0.5847688123300091,0.6029011786038078],["step-6-hydride",0.6029011786038078,0.6409791477787852],["step-6-phosphorolysis",0.6409791477787852,0.6730734360834089],["step-7-phosphoryl-transfer",0.6730734360834089,0.7243880326382592],["step-8-phosphoryl-groups",0.7243880326382592,0.7590208522212148],["step-9-elimination",0.7590208522212148,0.7970988213961921],["step-9-magnesium",0.7970988213961921,0.8255666364460562],["step-10-phosphoryl-transfer",0.8255666364460562,0.8531278331822303],["step-10-protonation",0.8531278331822303,0.885040797824116],["summary-and-cofactors",0.885040797824116,0.956663644605621],["references",0.956663644605621,1.0]];
const detailPositions=new Map([["step-1-glucose-phosphorylation",0.2514959202175884],["step-2-ring-opening",0.300090661831369],["step-2-isomerization",0.35521305530371716],["step-2-c1-protonation",0.38658204895738896],["step-2-ring-closure",0.4159564823209429],["step-3-fructose-phosphorylation",0.44261106074342704],["step-4-aldol-cleavage",0.49483227561196735],["step-5-triose-isomerization",0.5247506799637353],["step-5-c2-protonation",0.5548504079782411],["step-6-addition",0.11640979147778785],["step-6-hydride",0.6029011786038078],["step-6-phosphorolysis",0.6409791477787852],["step-7-phosphoryl-transfer",0.6730734360834089],["step-8-phosphoryl-groups",0.7243880326382592],["step-9-deprotonation",0.1999637352674524],["step-9-elimination",0.7590208522212148],["step-10-phosphoryl-transfer",0.8255666364460562],["step-10-protonation",0.8531278331822303]]);
const focusPoints=new Map([["step-6-addition",[0.15312083333333334,0.1280014505893019]],["step-6-hydride",[0.47434583333333336,0.6122204895738894]],["step-9-deprotonation",[0.24396666666666667,0.20888667271078876]],["step-9-elimination",[0.44942499999999996,0.7660130553037172]],["step-2-ring-opening",[0.2747375,0.3149639165911151]],["step-2-isomerization",[0.08397083333333333,0.37178893925657297]],["step-2-c1-protonation",[0.14120833333333332,0.4014835902085222]],["step-5-triose-isomerization",[0.134275,0.5389446962828649]],["step-5-c2-protonation",[0.30827916666666666,0.5693820489573889]],["step-4-aldol-cleavage",[0.23425833333333335,0.5116453309156845]],["step-8-phosphoryl-groups:step-8",[0.19340833333333335,0.7436576609247507]],["step-8-phosphoryl-groups:step-8b",[0.5525458333333333,0.741909338168631]],["step-7-phosphoryl-transfer",[0.46817499999999995,0.6930922937443337]],["step-6-phosphorolysis",[0.15699166666666667,0.6538451495920217]],["step-1-glucose-phosphorylation",[0.4064875,0.2745468721668178]],["step-2-ring-closure",[0.1967875,0.4301809610154125]],["step-3-fructose-phosphorylation",[0.4064875,0.4692884859474161]],["step-10-phosphoryl-transfer",[0.46817499999999995,0.8376072529465095]],["step-10-protonation",[0.7479291666666666,0.858096826835902]]]);
const returnTargets=new Map([["step-1-glucose-phosphorylation",["step-1"]],["step-2-ring-opening",["step-2"]],["step-2-g6p-anomers",["step-2"]],["step-2-isomerization",["step-2"]],["step-2-c1-protonation",["step-2"]],["step-2-ring-closure",["step-2"]],["step-3-fructose-phosphorylation",["step-3"]],["step-4-aldol-cleavage",["steps-4-5"]],["step-5-triose-isomerization",["steps-4-5"]],["step-5-c2-protonation",["steps-4-5"]],["step-5-isotope-products",["steps-4-5"]],["step-6-hydride",["step-6"]],["step-6-phosphorolysis",["step-6"]],["step-7-phosphoryl-transfer",["step-7"]],["step-8-phosphoryl-groups",["step-8","step-8b"]],["step-9-elimination",["step-9"]],["step-9-magnesium",["step-9"]],["step-10-phosphoryl-transfer",["step-10"]],["step-10-protonation",["step-10"]]]);
const successors=new Map([["step-2-ring-opening","step-2-isomerization"],["step-2-isomerization","step-2-c1-protonation"],["step-2-c1-protonation","step-2-ring-closure"],["step-5-triose-isomerization","step-5-c2-protonation"],["step-5-c2-protonation","step-5-isotope-products"],["step-6-hydride","step-6-phosphorolysis"],["step-10-phosphoryl-transfer","step-10-protonation"]]);
const sectionChoices=new Map([["step-1",[["step-1-glucose-phosphorylation",true]]],["step-2",[["step-2-ring-opening",true],["step-2-isomerization",true],["step-2-c1-protonation",true],["step-2-ring-closure",true],["step-2-g6p-anomers",false]]],["step-3",[["step-3-fructose-phosphorylation",true]]],["steps-4-5",[["step-4-aldol-cleavage",true],["step-5-triose-isomerization",true],["step-5-c2-protonation",true],["step-5-isotope-products",false]]],["step-6",[["step-6-addition",true],["step-6-hydride",true],["step-6-phosphorolysis",true]]],["step-7",[["step-7-phosphoryl-transfer",true]]],["step-8",[["step-8-phosphoryl-groups",true]]],["step-8b",[["step-8-phosphoryl-groups",true]]],["step-9",[["step-9-deprotonation",true],["step-9-elimination",true],["step-9-magnesium",false]]],["step-10",[["step-10-phosphoryl-transfer",true],["step-10-protonation",true]]]]);
const jumpLabels=new Map(Array.from(jump?.options??[],option=>[option.value,option.textContent]));
let returnDestination, insetDestination, activeSection;
let insetOrigin;
let fitted=true, scale=100;
let fittedReading;
let fittedHeading;
let manualReading;
let readingWidth=window.innerWidth,readingHeight=window.innerHeight;
let viewReady=false;
function fitScale(){
  return document.body.clientWidth/figureWidth*100;
}
function scrollToFigure(left,top){
  figureScroll.scrollLeft=left;
  window.scrollTo(0,top);
}
function panFigure(dx,dy){
  figureScroll.scrollLeft-=dx;
  window.scrollBy(0,-dy);
}
function clampZoom(value,initialScale){
  const fit=fitScale();
  return Math.max(Math.min(10,fit,initialScale),Math.min(Math.max(250,fit,initialScale),value));
}
function stepZoom(factor,anchor,destination){
  const next=clampZoom(scale*factor,scale);
  if(next===scale){
    panFigure(destination.x-anchor.x,destination.y-anchor.y);
    return;
  }
  fitted=false;
  setScale(next,true,anchor,destination);
  rememberHistoryView();
}
function setScale(value,keepCentre=true,anchor,destination){
  if(!figureWidth)return;
  const old=image.getBoundingClientRect();
  const sourcesBefore=keepCentre&&sourceList?.getBoundingClientRect();
  const readingSources=sourcesBefore&&sourcesBefore.top<=sectionProbeY&&sourcesBefore.bottom>sectionProbeY;
  const centreX=viewport.clientWidth/2,centreY=viewport.clientHeight/2;
  const x=Math.max(old.left,Math.min(old.right,anchor?.x??centreX));
  const y=anchor?.fractionY===undefined
    ? Math.max(old.top,Math.min(old.bottom,anchor?.y??centreY)) : anchor.y;
  const fx=anchor?.fractionX??(x-old.left)/old.width,fy=anchor?.fractionY??(y-old.top)/old.height;
  scale=value;
  image.style.width=(figureWidth*scale/100)+'px';
  if(keepCentre&&old.width&&old.height){
    const now=image.getBoundingClientRect();
    const targetX=destination?.x??(anchor?x:x+viewport.clientWidth/2-centreX);
    const targetY=destination?.y??(anchor?y:y+viewport.clientHeight/2-centreY);
    const left=readingSources?0:figureScroll.scrollLeft+now.left+fx*now.width-targetX;
    let top=0;
    if(readingSources)top=window.scrollY+sourceList.getBoundingClientRect().top-sourcesBefore.top;
    else if(!anchor?.keepPageTop)top=window.scrollY+now.top+fy*now.height-targetY;
    reserveJumpSpace(top);
    scrollToFigure(left,top);
  }
  updateSectionActions();
}
function fit(keepCentre=true,anchor){
  if(!figureWidth)return;
  fitted=true;
  setScale(fitScale(),keepCentre,anchor);
}
function sectionAt(y){
  return sections.find(([,start,end])=>y>=start&&y<end);
}
function sectionAtTop(box){
  // The page heading can sit above the first visible row of the figure.
  const visibleY=Math.max(sectionProbeY,box.top);
  if(visibleY>=Math.min(box.bottom,viewport.clientHeight))return;
  return sectionAt((visibleY-box.top)/box.height)?.[0];
}
function headingPosition(id){
  return detailPositions.get(id)??sections.find(([sectionId])=>sectionId===id)?.[1];
}
function headingAtLanding(box,id){
  // An inline mechanism heading can lie inside a different pathway section.
  let closest;
  let closestGap=Infinity;
  for(const [candidate,position] of [[id,headingPosition(id)],...detailPositions]){
    if(position===undefined)continue;
    const gap=Math.abs(box.top+position*box.height-sectionLandingY);
    if(gap<=2&&gap<closestGap){
      closest={id:candidate,position};
      closestGap=gap;
    }
  }
  return closest;
}
function updateSectionActions(){
  if(!figureWidth)return;
  const box=image.getBoundingClientRect();
  // A width change can clamp scrollY before the resize handler runs.
  if(fitted&&box.height&&Math.abs(box.width-document.body.clientWidth)<1){
    if(fittedHeading!==undefined&&Math.abs(box.top+fittedHeading*box.height-sectionLandingY)>1){
      fittedHeading=undefined;
    }
    const y=fittedHeading===undefined?sectionProbeY:sectionLandingY;
    fittedReading={y,fractionY:fittedHeading??(y-box.top)/box.height,atTop:window.scrollY===0,
                   source:box.bottom<=sectionProbeY?sourceReadingPoint():undefined};
  }
  // A resize can clamp scrolling before its resize event arrives.
  if(!fitted&&window.innerWidth===readingWidth&&window.innerHeight===readingHeight){
    fittedHeading=undefined;
    const reading=currentView(box);
    manualReading=reading&&(reading.source||reading.y>=0&&reading.y<=1)
      ? reading : null;
  }
  const section=sectionAtTop(box);
  if(sourceButton)sourceButton.hidden=!sectionSourceIndices.has(section);
  if(!returnButton)return;
  const targets=returnTargets.get(section)??[];
  const fromPathway=insetOrigin?.inset===section&&targets.includes(insetOrigin?.stage);
  const previousInset=history.state?.reviewInsetFrom;
  const canReturn=previousInset&&(previousInset.inset===section||
    (!returnTargets.has(previousInset.inset)&&previousInset.stage===section));
  returnDestination=canReturn?previousInset.stage:fromPathway?insetOrigin.stage:targets[0];
  returnButton.hidden=!returnDestination;
  const returnLabel=canReturn?'前の表示に戻る':'連続図の対応箇所へ';
  returnButton.setAttribute('aria-label',returnLabel);
  returnButton.title=returnLabel;
  if(section===activeSection)return;
  activeSection=section;
  if(nextButton){
    const following=successors.get(section);
    nextButton.hidden=!following;
    if(following){
      const name=jumpLabels.get(following);
      const title=name?'次の拡大図 '+name:'次の拡大図';
      nextButton.setAttribute('aria-label',title);
      nextButton.title=title;
    }
  }
  const choices=sectionChoices.get(section)??[];
  const [destination,hasMechanism]=choices[0]??[];
  insetDestination=destination;
  mechanismButton.hidden=choices.length!==1||!hasMechanism;
  insetButton.hidden=choices.length!==1||hasMechanism;
  insetChoices.hidden=choices.length<2;
  if(!insetChoices.hidden){
    insetMenu.replaceChildren(insetMenu.options[0]);
    const mixed=choices.some(([,mechanism])=>mechanism!==hasMechanism);
    let group,previousType;
    for(const [id,mechanism] of choices){
      if(mixed&&mechanism!==previousType){
        group=document.createElement('optgroup');
        group.label=mechanism?'巻き矢印つき拡大図':'補足図';
        insetMenu.append(group);
        previousType=mechanism;
      }
      (group??insetMenu).append(new Option(jumpLabels.get(id)??'対応する拡大図',id));
    }
    insetMenu.value='';
  }
}
function sourceReadingPoint(){
  const sources=sourceList?.getBoundingClientRect();
  if(!sources||sources.top>sectionProbeY||sources.bottom<=sectionProbeY)return;
  for(const item of sourceEntries){
    const row=item.getBoundingClientRect();
    if(row.top<=sectionProbeY&&row.bottom>sectionProbeY){
      const href=item.firstElementChild.getAttribute('href');
      return {href,offset:(sectionProbeY-row.top)/row.height,occurrence:sourcesByHref.get(href).indexOf(item)};
    }
  }
  return {href:'',offset:0};
}
function currentView(box=image.getBoundingClientRect()){
  if(!figureWidth||!box.width||!box.height)return null;
  const centreY=viewport.clientHeight/2;
  // At fit zoom, use the same reading point as the section controls.
  const anchorAtTop=box.top<=sectionProbeY&&box.bottom>sectionProbeY&&
    (fitted||box.bottom<centreY);
  const state={
    fitted,
    scale,
    atPageTop:window.scrollY===0,
    fragment:location.hash,
    x:(viewport.clientWidth/2-box.left)/box.width,
    y:((anchorAtTop?sectionProbeY:centreY)-box.top)/box.height
  };
  const source=sourceReadingPoint();
  if(source){
    state.source=source;
    return state;
  }
  if(anchorAtTop)state.anchor='top';
  const region=sectionAt(state.y);
  if(region){
    const [id,start,end]=region;
    state.section={id,offset:(state.y-start)/(end-start)};
  }
  // Keep the origin tied to the inset shown by the section controls.
  const section=sectionAtTop(box);
  const heading=!state.atPageTop&&headingAtLanding(box,section);
  if(heading)state.heading=heading.id;
  if(insetOrigin?.inset===section)state.insetOrigin=insetOrigin;
  if(!fitted&&insetOrigin){
    const {inset,stage}=insetOrigin;
    const atInlineStage=section===stage&&!returnTargets.has(inset)&&offersArrow(inset,stage);
    const landing=(state.insetOrigin||atInlineStage)&&arrowLanding(inset,stage,box);
    if(landing){
      const x=Math.max(0,Math.min(figureScroll.scrollWidth-figureScroll.clientWidth,landing.x));
      if(Math.abs(figureScroll.scrollLeft-x)<=2&&Math.abs(window.scrollY-landing.y)<=2)state.arrow={inset,stage};
    }
  }
  return state;
}
function savePosition(){
  // A measurable image can appear before the saved view has been restored.
  if(!viewReady)return;
  const state=currentView();
  if(!state)return;
  cacheHistoryView(history.state?.reviewEntry,state);
  try{
    sessionStorage.setItem(positionKey,JSON.stringify(state));
    for(const entry of unsavedHistoryViews){
      sessionStorage.setItem(historyViewKey(entry),JSON.stringify(historyViews.get(entry)));
      unsavedHistoryViews.delete(entry);
    }
  }
  catch{ /* Zoom still works when storage is disabled. */ }
}
function readPosition(key=positionKey){
  try{
    const state=JSON.parse(sessionStorage.getItem(key));
    if(state&&typeof state.fitted==='boolean'&&state.scale>0&&
       [state.scale,state.x,state.y].every(Number.isFinite))return state;
  }catch{ /* Open at the default fit when storage is unavailable. */ }
  return null;
}
function ready(){
  viewReady=true;
  copyView.disabled=false;
  if(!history.state?.reviewEntry)history.replaceState({...history.state,reviewEntry:newReviewEntry()},'');
  const navigation=performance.getEntriesByType('navigation')[0];
  const returning=navigation?.type==='reload'||navigation?.type==='back_forward';
  const entryState=returning?savedHistoryView(history.state?.reviewEntry):null;
  const state=entryState??readPosition();
  if(!state||state.fitted)fit(false);
  else{
    fitted=false;
    setScale(state.scale,false);
  }
  const restoringFragment=entryState||(returning&&state?.fragment===location.hash);
  if(!restoringFragment&&jumpToFragment())return;
  if(state){
    if(restoreArrow(state.arrow,state.insetOrigin))return;
    restoreReadingPoint(state);
  }
  updateSectionActions();
}
function restoreReadingPoint(state){
  if(state.source&&sourceList){
    sourceList.open=true;
    const {href,offset,occurrence}=state.source;
    const matches=sourcesByHref.get(href);
    const index=Number.isSafeInteger(occurrence)&&occurrence>=0?occurrence:0;
    const item=matches?.[index]??matches?.[0];
    const row=(item??sourceList).getBoundingClientRect();
    const fraction=item&&Number.isFinite(offset)?Math.max(0,Math.min(1,offset)):0;
    const top=window.scrollY+row.top+fraction*row.height-(item?sectionProbeY:0);
    reserveJumpSpace(top);
    scrollToFigure(0,top);
    insetOrigin=undefined;
    return;
  }
  const box=image.getBoundingClientRect();
  let y=state.y;
  const region=sections.find(([id])=>id===state.section?.id);
  const offset=state.section?.offset;
  if(region&&Number.isFinite(offset)&&offset>=0&&offset<1){
    const [,start,end]=region;
    y=start+offset*(end-start);
  }
  let anchorY=state.anchor==='top'?sectionProbeY:viewport.clientHeight/2;
  const heading=state.atPageTop?undefined:headingPosition(state.heading);
  fittedHeading=fitted?heading:undefined;
  if(heading!==undefined){
    y=heading;
    anchorY=sectionLandingY;
  }
  const targetY=state.atPageTop?0:window.scrollY+box.top+y*box.height-anchorY;
  const targetX=figureScroll.scrollLeft+box.left+state.x*box.width-viewport.clientWidth/2;
  reserveJumpSpace(targetY);
  scrollToFigure(targetX,targetY);
  insetOrigin=state.insetOrigin;
}
function arrowLanding(id,stage,box=image.getBoundingClientRect()){
  const focus=focusPoints.get(id+':'+stage)??focusPoints.get(id);
  const heading=detailPositions.get(id);
  if(!focus||heading===undefined)return;
  const imageLeft=figureScroll.scrollLeft+box.left;
  const imageTop=window.scrollY+box.top;
  const pointX=imageLeft+focus[0]*box.width;
  const x=pointX-viewport.clientWidth/2;
  const clampedX=Math.max(0,Math.min(figureScroll.scrollWidth-figureScroll.clientWidth,x));
  const clientX=pointX-clampedX;
  const controls=zoomTools.getBoundingClientRect();
  const centreY=viewport.clientHeight/2;
  const aboveControls=controls.left<=clientX&&clientX<=controls.right&&centreY>controls.top-12;
  const clientY=aboveControls?Math.max(0,controls.top-12)/2:centreY;
  return {
    x,
    y:imageTop+Math.max(heading*box.height-sectionLandingY,focus[1]*box.height-clientY)
  };
}
function scrollToArrow(id,stage,landing){
  reserveJumpSpace(landing.y);
  scrollToFigure(landing.x,landing.y);
  updateSectionActions();
  // Section actions can change the height of the floating controls after the jump.
  const adjusted=arrowLanding(id,stage);
  if(Math.abs(adjusted.y-landing.y)>1){
    reserveJumpSpace(adjusted.y);
    scrollToFigure(adjusted.x,adjusted.y);
    updateSectionActions();
  }
}
function offersArrow(id,stage){
  return sectionChoices.get(stage)?.some(([detail,mechanism])=>detail===id&&mechanism);
}
function restoreArrow(arrow,origin){
  if(!arrow)return false;
  const {inset,stage}=arrow;
  const matchingOrigin=returnTargets.has(inset)
    ? origin?.inset===inset&&origin?.stage===stage
    : !origin;
  const landing=matchingOrigin&&offersArrow(inset,stage)&&arrowLanding(inset,stage);
  if(!landing)return false;
  insetOrigin=origin??{inset,stage};
  scrollToArrow(inset,stage,landing);
  return true;
}
function viewLink(state){
  const clamp=value=>Math.max(0,Math.min(1,value)).toFixed(6);
  const params=new URLSearchParams({view:'1',zoom:state.scale.toFixed(6),x:clamp(state.x),y:clamp(state.y)});
  if(state.fitted)params.set('fit','1');
  if(state.atPageTop)params.set('top','1');
  if(state.anchor==='top')params.set('anchor','top');
  if(state.heading)params.set('heading',state.heading);
  if(state.source){
    params.set('source',state.source.href);
    params.set('sourceOffset',clamp(state.source.offset));
    if(state.source.occurrence>0)params.set('sourceOccurrence',state.source.occurrence);
  }
  if(state.section){
    params.set('section',state.section.id);
    params.set('offset',clamp(state.section.offset));
  }
  if(state.insetOrigin){
    const {inset,stage,position}=state.insetOrigin;
    params.set('inset',inset);
    params.set('returnTo',stage);
    if(position?.section?.id===stage){
      params.set('returnX',clamp(position.x));
      params.set('returnOffset',clamp(position.section.offset));
      if(position.heading)params.set('returnHeading',position.heading);
      if(position.fitted)params.set('returnFit','1');
      else if(Number.isFinite(position.scale)&&position.scale>0)params.set('returnZoom',position.scale.toFixed(6));
    }
  }
  if(state.arrow){
    params.set('arrow',state.arrow.inset);
    params.set('arrowStage',state.arrow.stage);
  }
  const url=new URL(location.href);
  url.hash=params.toString();
  return url.href;
}
function setViewScale(zoom,fitToWidth){
  if(fitToWidth)fit(false);
  else{
    fitted=false;
    const fittedScale=fitScale();
    setScale(Math.max(Math.min(10,fittedScale),Math.min(Math.max(250,fittedScale),zoom)),false);
  }
}
function openViewLink(fragment){
  const params=new URLSearchParams(fragment);
  const number=key=>params.get(key)?.trim()?Number(params.get(key)):NaN;
  const x=number('x'),y=number('y'),zoom=number('zoom');
  if(params.get('view')!=='1'||![x,y,zoom].every(Number.isFinite)||
     x<0||x>1||y<0||y>1||zoom<=0||!figureWidth)return false;
  setViewScale(zoom,params.get('fit')==='1');
  const inset=params.get('inset'),stage=params.get('returnTo');
  let origin;
  if(returnTargets.get(inset)?.includes(stage)){
    origin={inset,stage};
    const returnX=number('returnX'),offset=number('returnOffset');
    const region=sections.find(([id])=>id===stage);
    if(region&&returnX>=0&&returnX<=1&&offset>=0&&offset<1){
      const [,start,end]=region;
      const heading=params.get('returnHeading');
      const at=headingPosition(heading);
      origin.position={x:returnX,y:start,anchor:'top',section:{id:stage,offset}};
      if(at>=start&&at<end)origin.position.heading=heading;
      const returnZoom=number('returnZoom');
      if(params.get('returnFit')==='1')origin.position.fitted=true;
      else if(Number.isFinite(returnZoom)&&returnZoom>0)origin.position.scale=returnZoom;
    }
  }
  const arrow={inset:params.get('arrow'),stage:params.get('arrowStage')};
  if(!fitted&&restoreArrow(arrow,origin))return true;
  restoreReadingPoint({x,y,atPageTop:params.get('top')==='1',anchor:params.get('anchor'),
                       heading:params.get('heading'),
                       source:params.has('source')?{href:params.get('source'),offset:number('sourceOffset'),
                                                   occurrence:number('sourceOccurrence')}:undefined,
                       section:{id:params.get('section'),offset:number('offset')},
                       insetOrigin:origin});
  updateSectionActions();
  return true;
}
function reserveJumpSpace(targetY){
  const body=document.body;
  const style=getComputedStyle(body);
  // Exclude the current padding so an earlier jump cannot inflate the result.
  const contentEnd=window.scrollY+body.getBoundingClientRect().bottom
    -parseFloat(style.paddingBottom)+parseFloat(style.marginBottom);
  const padding=Math.max(0,Math.ceil(targetY+viewport.clientHeight-contentEnd));
  body.style.setProperty('--review-jump-clearance',padding+'px');
}
function jumpTo(id,centre=false,origin){
  if(id==='@sources'){
    if(!sourceList)return false;
    sourceList.open=true;
    insetOrigin=undefined;
    sourceList.focus({preventScroll:true});
    reserveJumpSpace(window.scrollY+sourceList.getBoundingClientRect().top);
    sourceList.scrollIntoView({block:'start',inline:'nearest'});
    updateSectionActions();
    return true;
  }
  const detail=detailPositions.get(id);
  const position=headingPosition(id);
  if(position===undefined||!figureWidth)return false;
  fittedHeading=fitted?position:undefined;
  insetOrigin=origin?{...origin,inset:id}:undefined;
  const box=image.getBoundingClientRect();
  let x=detail===undefined?figureScroll.scrollLeft:0;
  if(centre)x=figureScroll.scrollLeft+box.left+(box.width-viewport.clientWidth)/2;
  const y=window.scrollY+box.top+position*box.height-sectionLandingY;
  const landing=origin&&box.width>viewport.clientWidth&&arrowLanding(id,origin.stage,box);
  if(landing){
    scrollToArrow(id,origin.stage,landing);
    return true;
  }
  reserveJumpSpace(y);
  scrollToFigure(x,y);
  updateSectionActions();
  return true;
}
function jumpToFragment(){
  const fragment=location.hash.slice(1);
  if(fragment.startsWith('view='))return openViewLink(fragment);
  return fragment.length>0&&jumpTo(fragment);
}
function navigateReview(action,insetFromHistory){
  const previous=currentView();
  if(!action()||!previous)return;
  const next=currentView();
  if(!next)return;
  const from=viewLink(previous),to=viewLink(next);
  if(from===to)return;
  const departure=history.state?.reviewEntry??newReviewEntry();
  const arrival=newReviewEntry();
  history.replaceState({...history.state,reviewEntry:departure},'',from);
  history.pushState({
    reviewEntry:arrival,
    reviewBack:true,
    reviewInsetFrom:insetFromHistory,
  },'',to);
  cacheHistoryView(departure,previous);
  cacheHistoryView(arrival,next);
  updateSectionActions();
  updateSiteReturn();
}
function newReviewEntry(){
  return performance.timeOrigin+':'+(++historySequence);
}
function historyViewKey(entry){
  return positionKey+':entry:'+entry;
}
function savedHistoryView(entry){
  if(typeof entry!=='string')return null;
  const state=historyViews.get(entry)??readPosition(historyViewKey(entry));
  if(state)historyViews.set(entry,state);
  return state;
}
function cacheHistoryView(entry,state){
  if(typeof entry!=='string'||!state)return;
  historyViews.set(entry,state);
  unsavedHistoryViews.add(entry);
}
function rememberHistoryView(){
  const entry=history.state?.reviewEntry;
  if(typeof entry==='string')cacheHistoryView(entry,currentView());
}
copyView.addEventListener('click',async()=>{
  const state=currentView();
  if(!state)return;
  const address=viewLink(state);
  copyStatus.textContent='';
  try{
    await navigator.clipboard.writeText(address);
    copyStatus.textContent='表示リンクをコピーした';
  }catch{
    const dialog=document.getElementById('view-dialog');
    const url=document.getElementById('view-url');
    url.value=address;
    dialog.showModal();
    url.focus();
    url.select();
  }
});
sourceButton?.addEventListener('click',()=>{
  const section=sectionAtTop(image.getBoundingClientRect());
  const entries=sectionSourceIndices.get(section);
  if(!entries)return;
  const heading=document.getElementById('citation-heading');
  const title=document.getElementById('citation-title-'+section);
  heading.replaceChildren(title.content.cloneNode(true));
  const items=entries.map(entry=>{
    const [index,locator]=Array.isArray(entry)?entry:[entry];
    const item=sourceEntries[index].cloneNode(true);
    if(locator){
      const label=document.createElement('span');
      label.className='source-locator';
      label.textContent=locator;
      item.append(label);
    }
    return item;
  });
  const list=document.getElementById('citation-list');
  list.replaceChildren(...items);
  document.getElementById('citation-dialog').showModal();
  list.scrollTop=0;
});
jump?.addEventListener('change',()=>{
  const destination=jump.value;
  jump.value='';
  if(!destination)return;
  navigateReview(()=>{
    closeCompactControls();
    return jumpTo(destination);
  });
});
function closeReviewDialogs(){
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
}
window.addEventListener('popstate',event=>{
  closeReviewDialogs();
  const saved=savedHistoryView(event.state?.reviewEntry);
  if(saved)openViewLink(new URL(viewLink(saved)).hash.slice(1));
});
window.addEventListener('hashchange',()=>{
  if(!historyViews.has(history.state?.reviewEntry))jumpToFragment();
});
figureScroll.addEventListener('scroll',rememberHistoryView,{passive:true});
window.addEventListener('scroll',()=>{
  updateSectionActions();
  rememberHistoryView();
},{passive:true});
if(returnButton){
  returnButton.addEventListener('click',()=>{
    if(!returnDestination)return;
    const source=history.state?.reviewInsetFrom;
    if(source?.stage===returnDestination&&(source.inset===activeSection||!returnTargets.has(source.inset))){
      closeCompactControls();
      savePosition();
      history.back();
      return;
    }
    navigateReview(()=>{
      if(!closeCompactControls())jump?.focus({preventScroll:true});
      const position=insetOrigin?.inset===activeSection?insetOrigin.position:undefined;
      if(!position||![position.x,position.y].every(Number.isFinite))return jumpTo(returnDestination,true);
      if(position.fitted||Number.isFinite(position.scale))setViewScale(position.scale,position.fitted);
      restoreReadingPoint(position);
      updateSectionActions();
      return true;
    });
  });
  nextButton?.addEventListener('click',()=>{
    const following=successors.get(activeSection);
    if(!following)return;
    const origin=returnTargets.get(following).includes(returnDestination)
      ? (insetOrigin?.inset===activeSection?insetOrigin:{stage:returnDestination})
      : undefined;
    navigateReview(()=>{
      const closed=closeCompactControls();
      const moved=jumpTo(following,false,origin);
      if(moved&&!closed&&nextButton.hidden)returnButton.focus({preventScroll:true});
      return moved;
    });
  });
  const openStageInset=id=>{
    const box=image.getBoundingClientRect();
    const x=(viewport.clientWidth/2-box.left)/box.width;
    const y=(sectionProbeY-box.top)/box.height;
    const region=sectionAt(y);
    const position={x,y,anchor:'top',fitted,scale};
    if(region?.[0]===activeSection){
      const [,start,end]=region;
      position.section={id:activeSection,offset:(y-start)/(end-start)};
      const heading=headingAtLanding(box,activeSection);
      if(heading&&heading.position>=start&&heading.position<end)position.heading=heading.id;
    }
    navigateReview(()=>{
      if(!closeCompactControls())jump?.focus({preventScroll:true});
      return jumpTo(id,false,{stage:activeSection,position});
    },{inset:id,stage:activeSection});
  };
  const openInset=()=>{
    if(insetDestination)openStageInset(insetDestination);
  };
  mechanismButton.addEventListener('click',openInset);
  insetButton.addEventListener('click',openInset);
  insetMenu.addEventListener('change',()=>{
    const id=insetMenu.value;
    if(!id)return;
    insetMenu.value='';
    openStageInset(id);
  });
}
FigureZoom.gestures(image, {
  beginPan: () => FigureZoom.scrollPan(figureScroll,[document.scrollingElement]),
  zoom: stepZoom,
  beginPinch: from => {
    const box=image.getBoundingClientRect();
    const anchor={...from,fractionX:(from.x-box.left)/box.width,fractionY:(from.y-box.top)/box.height};
    const initialScale=scale;
    const baseLeft=box.left+figureScroll.scrollLeft;
    const baseTop=box.top+window.scrollY;
    const scrollWidth=figureScroll.clientWidth;
    const documentHeight=viewport.scrollHeight;
    const visibleHeight=viewport.clientHeight;
    let value,scrollTarget;
    return {
      update(factor,to){
        value=clampZoom(initialScale*factor,initialScale);
        const ratio=value/initialScale;
        const x=anchor.fractionX*box.width*ratio;
        const y=anchor.fractionY*box.height*ratio;
        const rightward=Math.max(0,box.width*ratio-scrollWidth);
        const downward=Math.max(0,documentHeight+box.height*(ratio-1)-visibleHeight);
        const left=Math.max(baseLeft-rightward,Math.min(baseLeft,to.x-x));
        const top=Math.max(baseTop-downward,Math.min(baseTop,to.y-y));
        scrollTarget={left:baseLeft-left,top:baseTop-top};
        image.style.transform=`translate(${left-box.left}px, ${top-box.top}px) scale(${ratio})`;
      },
      finish(){
        if(!scrollTarget)return;
        image.style.transform='';
        fitted=false;
        setScale(value,false);
        reserveJumpSpace(scrollTarget.top);
        scrollToFigure(scrollTarget.left,scrollTarget.top);
        updateSectionActions();
        rememberHistoryView();
      },
    };
  },
});
window.addEventListener('resize',()=>{
  if(!figureWidth)return;
  const resized=window.innerWidth!==readingWidth||window.innerHeight!==readingHeight;
  readingWidth=window.innerWidth;
  readingHeight=window.innerHeight;
  if(fitted){
    const reading=fittedReading;
    if(resized&&reading?.source){
      fit(false);
      restoreReadingPoint({source:reading.source});
    }else{
      const moved=reading?!reading.atTop:window.scrollY>0;
      fit(moved,{y:reading?.y??sectionProbeY,fractionY:reading?.fractionY});
    }
  }
  else{
    if(resized&&manualReading&&!restoreArrow(manualReading.arrow,manualReading.insetOrigin)){
      restoreReadingPoint({...manualReading,insetOrigin});
    }
  }
  updateSectionActions();
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden')savePosition();
});
const siteReturn=document.getElementById('review-site-return');
if(!history.state?.reviewBack&&studyHistory.previousLabel()){
  history.replaceState({...history.state,reviewBack:true},'');
}
studyHistory.track(()=>'解糖系の連続図');
function hasReviewHistory(){
  return history.state?.reviewBack===true||Number.isInteger(history.state?.reviewSiteDepth);
}
function updateSiteReturn(){
  siteReturn.textContent=hasReviewHistory()?'← 前の表示に戻る':'← 解糖系の経路図へ';
}
siteReturn.addEventListener('click',event=>{
  if(!hasReviewHistory()||!studyHistory.clickedLink(event))return;
  event.preventDefault();
  savePosition();
  history.back();
});
window.addEventListener('popstate',updateSiteReturn);
updateSiteReturn();
window.addEventListener('pagehide',()=>{
  closeReviewDialogs();
  savePosition();
});
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  const entry=history.state?.reviewEntry;
  setTimeout(()=>{
    const view=savedHistoryView(entry);
    if(entry===history.state?.reviewEntry&&view)openViewLink(new URL(viewLink(view)).hash.slice(1));
  },0);
});
requestAnimationFrame(ready);
