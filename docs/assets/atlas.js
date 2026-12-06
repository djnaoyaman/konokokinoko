'use strict';
const root=document.documentElement;
let hideRuby=false;
try{hideRuby=localStorage.getItem('kinoko-ruby')==='off';}catch{}
function ruby(){root.classList.toggle('no-ruby',hideRuby);for(const b of document.querySelectorAll('[data-ruby]')){b.textContent=hideRuby?'ふりがなを表示':'ふりがなを隠す';b.setAttribute('aria-pressed',String(hideRuby));}}
ruby();
for(const b of document.querySelectorAll('[data-ruby]'))b.addEventListener('click',()=>{hideRuby=!hideRuby;try{localStorage.setItem('kinoko-ruby',hideRuby?'off':'on');}catch{}ruby();});
const key=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCodePoint(c.codePointAt(0)-96)).trim();
function initSearch(box){
 const input=box.querySelector('input'); if(!input)return;
 const cards=[...document.querySelectorAll(box.dataset.searchPanel==='facts'?'[data-fact]':'[data-species]')];
 let forma='';const readout=box.querySelector('output');
 function evaluate(){
  const q=key(input.value).split(/\s+/).filter(Boolean);
  const area=box.querySelector('select[name=region]')?.value||'';
  const habitat=box.querySelector('select[name=habitat]')?.value||'';
  const season=box.querySelector('select[name=season]')?.value||'';
  let total=0;
  for(const el of cards){const hay=key(`${el.dataset.terms||''} ${el.textContent}`);const has=(attr,v)=>!v||(el.dataset[attr]||'').split(',').includes(v);
   el.hidden=!q.every(x=>hay.includes(x))||!has('region',area)||!has('habitat',habitat)||!has('season',season)||!has('shape',forma);if(!el.hidden)total++;}
  for(const g of document.querySelectorAll('.fact-group'))g.hidden=![...g.querySelectorAll('[data-fact]')].some(x=>!x.hidden);
  if(readout)readout.textContent=total?`${total}件`:'該当しません。入力や条件をひとつずつ外してみてください。';
 }
 try{const q=new URLSearchParams(location.search).get('q');if(q&&!input.value)input.value=q;}catch{}
 for(const x of box.querySelectorAll('input,select')){x.addEventListener('input',evaluate);x.addEventListener('change',evaluate);}
 for(const b of box.querySelectorAll('[data-filter-shape]'))b.addEventListener('click',()=>{forma=forma===b.dataset.filterShape?'':b.dataset.filterShape;for(const other of box.querySelectorAll('[data-filter-shape]'))other.setAttribute('aria-pressed',String(!!forma&&forma===other.dataset.filterShape));evaluate();});
 box.addEventListener('submit',e=>{e.preventDefault();evaluate();});evaluate();
}
document.querySelectorAll('[data-search-panel]').forEach(initSearch);
function factAnchor(){const id=location.hash.slice(1);if(!/^f(?:[1-9]|[1-9]\d|1[01]\d|120)$/.test(id))return;const e=document.getElementById(id);if(e?.hidden){const f=document.querySelector('[data-search-panel=facts] input');if(f){f.value='';f.dispatchEvent(new Event('input'));}}if(e)e.scrollIntoView({block:'start'});}
window.addEventListener('hashchange',factAnchor);
if(location.hash&&document.querySelector('[data-fact]'))factAnchor();
const nz=document.querySelector('[data-record-nz]'), japan=document.querySelector('[data-record-jp]');
if(nz&&japan&&new URLSearchParams(location.search).get('region')==='nz')japan.before(nz);
