// Esc e tasto Indietro: chiudono prima ciò che è aperto (menu, finestre, pannelli) e non fanno mai uscire dall'app per sbaglio
function closeTop(){{const ie=document.querySelector('.ie-ov');if(ie&&ie._close){ie._close();return true}}{const ff=document.querySelector('.fig-full');if(ff&&ff._close){ff._close();return true}}if(figBack&&view==='pages'){figReturn();return true}if(mPop.classList.contains('show')&&!mPop._hT){hideMenu();return true}if(vRec)return true;if(srchEl){closeSearch();return true}
  const bgs=[...document.querySelectorAll('.sheet-bg')].filter(b=>!b.hidden&&!b.classList.contains('closing')&&!b.classList.contains('vc-bg')),top=bgs[bgs.length-1];
  if(top){if(top===tsEl)closeTask();else if(top===stDlg)document.getElementById('stDone').click();else if(top===sheetEl)closeSheet();else animOut(top,()=>top.remove());return true}
  const ae=document.activeElement;if(ae&&ae!==document.body&&(ae.isContentEditable||/^(INPUT|TEXTAREA)$/.test(ae.tagName))){ae.blur();return true}
  if(isPhone()&&panelOpen&&view==='lib'){panelOpen=false;renderLib();return true}
  if(view==='pages'||view==='cover'){document.getElementById('toLib').click();return true}
  if(view==='lib'&&libTab.includes(':')){const s=libTab.split(':')[0];goSec(s==='dl'?'p':s);return true}return false}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.preventDefault();const t=e.target;if(t&&t!==document.body&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))&&!srchEl)return;closeTop()});
let exitArm=0;try{history.pushState({orbita:1},'')}catch(_){}
addEventListener('popstate',()=>{if(closeTop()){history.pushState({orbita:1},'');return}if(exitArm>Date.now()){history.back();return}exitArm=Date.now()+2000;toast('Premi di nuovo Indietro per uscire');history.pushState({orbita:1},'')});
// a schermo intero il tasto Esc resta all'app (per uscire dallo schermo intero: tienilo premuto o usa Riduci)
document.addEventListener('fullscreenchange',()=>{try{if(fsOn()&&navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(()=>{});else if(navigator.keyboard&&navigator.keyboard.unlock)navigator.keyboard.unlock()}catch(_){}});
