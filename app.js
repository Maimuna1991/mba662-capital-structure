
function $(id){return document.getElementById(id);}

function filterTOC(){
  const q = ($('search')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#toc a').forEach(a=>{
    a.style.display = a.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

function grade(qid, ans, explain){
  const sel = document.querySelector('input[name="'+qid+'"]:checked');
  const fb = $(qid+'_fb');
  if(!sel){
    fb.className='feedback bad';
    fb.textContent='Select an option first.';
    return;
  }
  const ok = parseInt(sel.value,10) === ans;
  fb.className = ok ? 'feedback good' : 'feedback bad';
  fb.textContent = (ok ? '✅ Correct. ' : '❌ Not quite. ') + explain;
}
function resetQuiz(qid){
  document.querySelectorAll('input[name="'+qid+'"]').forEach(x=>x.checked=false);
  const fb = $(qid+'_fb');
  fb.className='feedback';
  fb.textContent='';
}

function copyTextFrom(id){
  const el = $(id);
  if(!el) return;
  const txt = el.value ?? el.textContent ?? '';
  if(!txt) return;
  navigator.clipboard.writeText(txt);
  alert('Copied!');
}

// Simple local poll (per device, per refresh)
const poll = {yes:0,no:0,unsure:0};
function vote(k){ poll[k]++; renderPoll(); }
function resetPoll(){ poll.yes=0; poll.no=0; poll.unsure=0; renderPoll(); }
function renderPoll(){
  const total = poll.yes + poll.no + poll.unsure;
  const pct = (x)=> total? Math.round((x/total)*100):0;
  const el = $('poll_out');
  if(!el) return;
  el.textContent = `Yes: ${poll.yes} (${pct(poll.yes)}%) • No: ${poll.no} (${pct(poll.no)}%) • Unsure: ${poll.unsure} (${pct(poll.unsure)}%)`;
}
window.addEventListener('load', renderPoll);


// --- Boardroom mode toggle (per page) ---
function toggleBoardroom(){
  document.body.classList.toggle('boardroom');
  const on = document.body.classList.contains('boardroom');
  try{ localStorage.setItem('boardroom', on ? '1':'0'); }catch(e){}
}
function restoreBoardroom(){
  try{
    const on = localStorage.getItem('boardroom') === '1';
    if(on) document.body.classList.add('boardroom');
  }catch(e){}
}
window.addEventListener('load', restoreBoardroom);

// --- Slide progress tracker (Capital Structure page) ---
function initSlideProgress(){
  const slides = document.querySelectorAll('.slide[id^="s"]');
  if(!slides.length) return;
  const key = 'progress_capital_structure_seen';
  let seen = new Set();
  try{
    const raw = localStorage.getItem(key);
    if(raw) seen = new Set(JSON.parse(raw));
  }catch(e){}
  function save(){
    try{ localStorage.setItem(key, JSON.stringify(Array.from(seen))); }catch(e){}
  }
  const progBar = document.getElementById('progbar');
  const progTxt = document.getElementById('progtxt');
  function render(){
    const pct = Math.round((seen.size / slides.length) * 100);
    if(progBar) progBar.style.width = pct + '%';
    if(progTxt) progTxt.textContent = `Progress: ${pct}% (${seen.size}/${slides.length})`;
  }

  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        const id = e.target.id;
        if(id && !seen.has(id)){
          seen.add(id);
          save();
          render();
        }
      }
    });
  }, {threshold:[0.55]});

  slides.forEach(s=>obs.observe(s));
  render();
}
window.addEventListener('load', initSlideProgress);

// --- Arrow-key navigation on slide pages ---
function initArrowNav(){
  const slides = Array.from(document.querySelectorAll('.slide[id^="s"]'));
  if(!slides.length) return;
  function currentIndex(){
    let best = 0;
    let bestTop = Infinity;
    slides.forEach((s,i)=>{
      const r = s.getBoundingClientRect();
      const dist = Math.abs(r.top - 90);
      if(dist < bestTop){ bestTop = dist; best = i; }
    });
    return best;
  }
  function go(i){
    i = Math.max(0, Math.min(slides.length-1, i));
    slides[i].scrollIntoView({behavior:'smooth', block:'start'});
  }
  window.addEventListener('keydown', (ev)=>{
    // avoid interfering with typing
    const t = ev.target;
    if(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if(ev.key === 'ArrowRight' || ev.key === 'PageDown'){
      ev.preventDefault(); go(currentIndex()+1);
    }
    if(ev.key === 'ArrowLeft' || ev.key === 'PageUp'){
      ev.preventDefault(); go(currentIndex()-1);
    }
  });
}
window.addEventListener('load', initArrowNav);

// --- Scenario slider (for case discussion prompts) ---
function setScenario(val){
  const map = {
    1: {name:'Conservative', text:'Prioritize flexibility: low leverage, strong liquidity, avoid covenant tightness.'},
    2: {name:'Balanced', text:'Moderate leverage: capture some tax benefits while protecting rating/strategic options.'},
    3: {name:'Aggressive', text:'Higher leverage: maximize tax shield/discipline, accept higher distress risk and tighter monitoring.'}
  };
  const s = map[val] || map[2];
  const elName = document.getElementById('sc_name');
  const elText = document.getElementById('sc_text');
  if(elName) elName.textContent = s.name;
  if(elText) elText.textContent = s.text;
}
function initScenario(){
  const slider = document.getElementById('scenario');
  if(!slider) return;
  setScenario(parseInt(slider.value,10));
  slider.addEventListener('input', ()=>setScenario(parseInt(slider.value,10)));
}
window.addEventListener('load', initScenario);
