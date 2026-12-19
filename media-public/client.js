(() => {
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  document.documentElement.classList.add('active-js');
  const menu=$('.menu');
  document.addEventListener('click', e=>{ if(!e.target.closest('.menu summary')) menu.open=false; });
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape' && menu.open) {menu.open=false; menu.querySelector('summary').focus()}
  });
  if ($('#trial')) {
    let selected=0, revision=0;
    const fields=[$('#complaint'), $('#history'), $('#exam')];
    const labels=['ЖАЛОБЫ','АНАМНЕЗ ЗАБОЛЕВАНИЯ','ДОПОЛНИТЕЛЬНЫЕ ДАННЫЕ'];
    const result=$('#result'),message=$('#message');
    function paint() {
      revision++;
      message.textContent='';
      result.textContent=selected===3?fields.map((el,i)=>labels[i]+'\n'+el.textContent).join('\n\n'):fields[selected].textContent;
      all('[data-tab]').forEach((el,i)=>el.setAttribute('aria-pressed',String(selected===i)));
    }
    function side(n) {
      fields[0].textContent=['Боль в правой кисти.','Боль в левой кисти.'][n] || 'Боль в кисти.';
      all('[data-side]').forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
      selected=0;
      paint();
    }
    all('[data-side]').forEach((el,i)=>el.onclick=()=>side(i));
    all('[data-tab]').forEach((el,i)=>el.onclick=()=>{ selected=i;paint(); });
    $('#reset').onclick=()=>side(-1);
    $('#copy').onclick=async ()=>{
      const current=++revision;
      try {
        await navigator.clipboard.writeText(result.textContent);
        if(current===revision) message.textContent='Скопировано. Теперь вставьте текст в пустую заметку.';
      } catch {
        if(current!==revision) return;
        result.focus();
        const range=document.createRange(); range.selectNodeContents(result);
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        message.textContent='Браузер ограничил доступ. Выберите «Копировать» в меню выделенного текста.';
      }
    };
  }
  const q=$('#q');
  if(q) {
    const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
    const filter=()=>{
      const words=norm(q.value).split(' ');
      let visible=0;
      all('[data-index]').forEach(el=>{
        el.hidden=!words.every(word=>norm(el.dataset.index).includes(word));
        if(!el.hidden) visible++;
      });
      all('.pair').forEach(el=>el.hidden=!el.querySelector('[data-index]:not([hidden])'));
      $('#found').textContent=q.value?(visible?'Найдено материалов: '+visible:'Совпадений нет. Попробуйте «карта» или «МКБ».'):'';
      $('#clear').hidden=!q.value;
    };
    q.addEventListener('input',filter);
    $('#clear').onclick=()=>{q.value=''; filter(); q.focus()};
    filter();
  }
})();
