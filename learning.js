// Each snapshot describes the state immediately after the highlighted Python line.
function executionSteps(id) {
  const frames = [];
  let variables = {}, output = '';
  function line(number, reason, changed = {}, printed) {
    variables = {...variables, ...changed};
    if(printed !== undefined) output += (output ? '\n':'') + printed;
    frames.push({number, reason, variables, output});
  }
  switch(id) {
    case 'simple-if':
      line(1,'نضع درجة الطالب في المتغيّر.',{grade:50});
      line(2,'تُقبل المساواة. ندخل الكتلة المزاحة.');
      line(3,'نطبع رسالة النجاح.',{},'Pass');
      line(4,'هذا السطر خارج الشرط ويعمل في الحالتين.',{},'Done');
      break;
    case 'if-else':
      line(1,'نبدأ بعمر 15 سنة.',{age:15});
      line(2,'العمر أكبر من 12، فنتجاوز كتلة السعر الأول.');
      line(5,'نأخذ السعر من الفرع البديل.',{price:5});
      line(6,'نطبع النص والقيمة بينهما مسافة.',{},'Ticket Price = 5');
      break;
    case 'for-loop': {
      let total=0;
      line(1,'نهيّئ المجموع مرة واحدة قبل الحلقة.',{total});
      for(let i=2;i<8;i+=2){
        line(2,`الدورة ${i/2} · نأخذ القيمة ${i} من النطاق.`,{i});
        const previous = total;
        total+=i;
        line(3,`نضيف ${i} إلى ${previous} فيصبح المجموع ${total}.`,{total});
      }
      line(2,'انتهى النطاق. الحد 8 مستبعد، وتبقى آخر قيمة للعدّاد 6.');
      line(4,'انتهت الحلقة، فنطبع المجموع مرة واحدة.',{},total);
      line(5,'نبدأ من 9 ونطرح 3 في كل مرة. نتوقّف قبل تجاوز الحد 1.',{},'[9, 6, 3]');
      break;
    }
    case 'trace':{
      let count=0,total=0;
      line(1,'ابدأ العدّ من الصفر.',{count});line(2,'صفّر المجموع.',{total});
      for(const x of [3,8,0,5,6]){
        line(3,'اقرأ العنصر التالي.',{x});
        line(4,x%2?'عدد فردي، انتقل إلى التالي.':'الباقي صفر، نفّذ السطرين المزاحين.');
        if(x%2===0){count++;total+=x;line(5,'زِد العدد واحدًا.',{count});line(6,'أضف قيمة العنصر للمجموع.',{total})}
      }
      line(7,'اطبع النتيجة مرّة واحدة.',{},'3 14');break;
    }
  }
  return frames;
}

function statusDisc(passed) {
  return `<svg class="status-disc ${passed?'yes':'no'}" aria-hidden="true" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="15" fill="none" stroke="currentColor"/>
    <circle cx="16" cy="16" r="12.5" fill="currentColor"/>
    <path d="${passed?'M10 16l4 4 8-8':'M11 11l10 10m0-10L11 21'}" stroke="white" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function mountExecution(item) {
  const frames=executionSteps(item.id);
  if(!frames.length) return () => {};
  const example=document.querySelector('.lesson-example');
  const code=example.querySelector('pre code');
  const walkthrough=example.querySelector('.walkthrough');
  const toggle=document.createElement('button');
  toggle.type='button';
  toggle.className='button button-outline run-toggle';
  toggle.setAttribute('aria-controls','execution');
  toggle.setAttribute('aria-expanded','false');
  toggle.innerHTML=glyph('steps')+'<span>نفّذ سطرًا بسطر</span>';
  example.querySelector('h2').after(toggle);
  const player=document.createElement('div');
  player.className='execution';
  player.id='execution';
  player.hidden=true;
  player.innerHTML=`<div class="execution-heading"><strong>تتبّع التنفيذ</strong><bdi></bdi></div>
    <input type="range" dir="ltr" min="1" max="${frames.length}" value="1" aria-label="خطوة التنفيذ">
    <div class="execution-nav"><button type="button" data-action="prev">السابق</button><button type="button" data-action="play">تشغيل</button><button type="button" data-action="next">التالي</button></div>
    <div role="status" aria-live="polite" aria-atomic="true"><p class="execution-why"></p>
    <div class="variables"></div><strong>ما طُبع حتى الآن</strong><pre dir="ltr" class="printed"></pre></div>`;
  walkthrough.after(player);
  const slider=player.querySelector('input');
  const controls=player.querySelectorAll('button');
  const [previous, play, next]=controls;
  const lines=item.example.code.split('\n');
  const outcome=example.querySelector('details');
  let position=0, timer=0;
  function pause(){
    clearInterval(timer);
    timer=0;
    play.textContent=position===frames.length-1?'إعادة':'تشغيل';
    play.setAttribute('aria-pressed','false');
  }
  function draw(index) {
    position=Math.min(frames.length-1,Math.max(0,index));
    const frame=frames[position];
    const prior=frames[position-1]?.variables ?? {};
    code.innerHTML=lines.map((text,i)=>`<span class="exec-line"${frame.number===i+1?' data-running="true"':''}>${pythonMarkup(text)}</span>`).join('\n');
    player.querySelector('.execution-heading bdi').textContent=`${position+1} / ${frames.length}`;
    player.querySelector('.execution-why').textContent=`السطر ${frame.number} · ${frame.reason}`;
    player.querySelector('.variables').innerHTML=Object.entries(frame.variables).map(([name,value])=>
      `<bdi dir="ltr" class="${value!==prior[name]?'changed':''}">${name} = <strong>${value}</strong></bdi>`).join('');
    const printed=player.querySelector('.printed');
    printed.textContent=frame.output || 'لم يُطبع شيء';
    printed.dir=frame.output?'ltr':'rtl';
    slider.value=String(position+1);
    previous.disabled=position===0;
    next.disabled=position===frames.length-1;
    if(next.disabled || !timer) pause();
  }
  toggle.addEventListener('click',()=>{
    const open=player.hidden;
    pause();
    player.hidden=!open;
    walkthrough.hidden=open;
    outcome.hidden=open;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.querySelector('span').textContent=open?'العودة إلى الشرح':'نفّذ سطرًا بسطر';
    if(open) draw(0);
    else code.innerHTML=pythonMarkup(item.example.code);
  });
  slider.addEventListener('input',()=>{pause();draw(Number(slider.value)-1);});
  next.addEventListener('click',()=>{pause();draw(position+1);});
  previous.addEventListener('click',()=>{pause();draw(position-1);});
  play.addEventListener('click',()=>{
    if(timer) return pause();
    if(next.disabled) draw(0);
    play.textContent='إيقاف';
    play.setAttribute('aria-pressed','true');
    timer=setInterval(()=>draw(position+1),2000);
  });
  document.addEventListener('visibilitychange',pause);
  window.addEventListener('pagehide',pause);
  return ()=>{pause(); document.removeEventListener('visibilitychange',pause);window.removeEventListener('pagehide',pause);};
}

function mountLessonPreviews() {
  const host=document.querySelector('.course-catalog');
  if (!host) return ()=>{};
  const events=new AbortController();
  const opts={signal:events.signal};
  const hover=matchMedia('(hover:hover) and (pointer:fine)');
  const preview=document.createElement('div');
  preview.className='lesson-preview';
  preview.hidden=true;
  preview.id='lesson-preview';
  preview.setAttribute('role','tooltip');
  document.body.append(preview);
  let trigger=null,timer=0;
  function close(){
    clearTimeout(timer);
    trigger?.removeAttribute('aria-describedby');
    trigger=null;
    preview.hidden=true;
  }
  function show(a,delay){
    close();
    trigger=a;
    timer=setTimeout(()=>{
      const item=lessonIndex.get(a.hash.split('/')[1]);
      if(!item||!a.isConnected||!a.getClientRects().length||document.querySelector('dialog[open]')) return;
      preview.innerHTML=`<strong>${glyph('aim')} ${item.title}</strong><p>${item.goal}</p><div>${focusTopics[item.id].map(t=>`<span>${t}</span>`).join('')}</div>`;
      preview.hidden=false;
      const rect=a.getBoundingClientRect();
      const height=preview.offsetHeight;
      const top=rect.bottom+height+16<innerHeight?rect.bottom+6:rect.top-height-6;
      if(top<10)return close();
      preview.style.left=Math.min(innerWidth-preview.offsetWidth-12,Math.max(12,rect.left+(rect.width-preview.offsetWidth)/2))+'px';
      preview.style.top=top+'px';
      a.setAttribute('aria-describedby',preview.id);
    },delay);
  }
  for(const a of host.querySelectorAll('.unit-lessons a')){
    a.addEventListener('pointerenter',event=>{if(hover.matches&&event.pointerType==='mouse')show(a,320);},opts);
    a.addEventListener('pointerleave',()=>{clearTimeout(timer);timer=setTimeout(close,140);},opts);
    a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))show(a,0);},opts);
    a.addEventListener('blur',close,opts);
  }
  preview.addEventListener('pointerenter',()=>clearTimeout(timer),opts);
  preview.addEventListener('pointerleave',close,opts);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();},opts);
  document.addEventListener('pointerdown',close,opts);
  window.addEventListener('scroll',()=>{
    if(!preview.hidden || !trigger?.matches(':hover,:focus-visible')) close();
  },opts);
  window.addEventListener('resize',close,opts);
  return ()=>{close();events.abort();preview.remove();};
}
