// schermo intero
const FS_IN='<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',FS_OUT='<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function toggleFS(){const d=document.documentElement;
  try{const p=fsOn()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(d.requestFullscreen||d.webkitRequestFullscreen).call(d,{navigationUI:'hide'});if(p&&p.catch)p.catch(()=>toast('Schermo intero non disponibile qui'))}
  catch(_){toast('Schermo intero non disponibile qui')}}
function updFS(){const on=fsOn();for(const b of document.querySelectorAll('.fs-b')){b.innerHTML=(on?FS_OUT:FS_IN)+(b.dataset.lbl?'<span>'+(on?'Riduci':'Espandi')+'</span>':'');b.setAttribute('aria-label',on?'Esci da schermo intero':'Schermo intero');b.classList.toggle('on',on)}
  setTimeout(()=>{if(typeof resize==='function')resize()},150)}
for(const b of document.querySelectorAll('.fs-b'))b.onclick=toggleFS;
document.addEventListener('fullscreenchange',updFS);document.addEventListener('webkitfullscreenchange',updFS);updFS();
