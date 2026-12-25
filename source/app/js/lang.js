// The language of the app. The Pashto stands in the code itself; the other languages come from lang/<id>.js, which the head loads before this.
'use strict';
const TONGUE=RAW({ps:['پښتو','rtl','ps'],prs:['دری','rtl','fa-AF'],ur:['اردو','rtl','ur'],en:['English','ltr','en']});
function RAW(x){return x}                                   // not a text to translate
function KEY(x){return x}                                   // translated later, where it is shown
const LANG=TONGUE[window.LANG_]?window.LANG_:'ps',RTL=TONGUE[LANG][1]==='rtl';
const L=(k,...a)=>{const t=LANG==='ps'?k:window.DICT?.[k]??k;return a.length?t.replace(/\{(\d)\}/g,(_,i)=>a[i]):t};
// the fixed parts of the page
if(LANG!=='ps'){
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.data.trim();if(t&&window.DICT?.[t])n.data=n.data.replace(t,window.DICT[t])}
  for(const e of document.querySelectorAll('[aria-label]')){const t=window.DICT?.[e.getAttribute('aria-label')];if(t)e.setAttribute('aria-label',t)}
  document.title=L('قرآن کریم او لمونځ');
}
