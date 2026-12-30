const bookChapters={1:'متطلبات البدء',2:'الخوارزميات',3:'الخرائط التدفقية',4:'صياغة أوامر بايثون',5:'الأنواع',6:'المتغيّرات والثوابت',7:'العوامل',8:'الإدخال والإخراج',9:'الدوال العددية',10:'القوائم والنصوص',11:'الشرط البسيط',12:'الشرط الكامل',13:'التكرار',14:'حلقة for',20:'الأخطاء الشائعة',21:'الأخلاقيات',22:'الحماية الرقمية'};
const listOperations=[
 ['a.index(10)','0','[10, 20, 10]','توقّف البحث عند أول 10 في الموضع صفر. لم تتغيّر القائمة.'],
 ['a.pop(1)','20','[10, 10]','حذفنا العنصر عند الفهرس 1 وحصلنا على قيمته.'],
 ['a.append(40)','None','[10, 10, 40]','أضيفت 40 في النهاية. غيّرت الدالة القائمة وأعادت None.'],
 ['a.remove(10)','None','[10, 40]','حذفنا أول قيمة تساوي 10 وبقيت النسخة الثانية.']
];
function listLab(){
  return `<section class="sandbox panel" id="list-lab"><h2>ما القيمة المُعادة؟ وماذا بقي؟</h2>
  <p>ابدأ بالقائمة <bdi dir="ltr">a = [10, 20, 10]</bdi>. نفّذ الأسطر بالترتيب أو اختر خطوة لترى ما حدث بعد تنفيذها.</p>
  <div class="list-ops" dir="ltr">${listOperations.map(([expr],i)=>`<button type="button" data-operation="${i}" aria-pressed="${!i}">${i+1}. ${expr}</button>`).join('')}</div>
  <div role="status" aria-live="polite" class="list-state">${listState(0)}</div></section>`;
}
function listState(i){
 const [,value,after,why]=listOperations[i];
 return `<div class="list-output"><div>القيمة المُعادة<output dir="ltr">${value}</output></div><div>القائمة الآن<output dir="ltr">${after}</output></div></div><p>${why}</p>`;
}
document.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-operation]');
 if(!trigger)return;
 const parent=trigger.closest('#list-lab');
 parent.querySelectorAll('[data-operation]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===trigger)));
 parent.querySelector('.list-state').innerHTML=listState(Number(trigger.dataset.operation));
});
function sheetView(paper,requested){
 const list=examIndex.get(paper.id);
 const pages=[...new Set(list.map(q=>q.page))];
 const current=pages.includes(Number(requested))?Number(requested):pages[0];
 return `<section class="section subpage exam-hub">${crumb('#exams/'+paper.id,'مجموعات الأسئلة')}
 ${sectionHead('2025 / 2026 · تقن 107',paper.name,'تصفّح الأسئلة بحسب صفحات الورقة. اختر أي فقرة لتبدأ الحل أو تتابعه.')}
 <nav class="sheet-tabs" aria-label="صفحات الورقة">${pages.map(n=>`<a href="#sheet/${paper.id}/${n}" ${n===current?'aria-current="page"':''}>ص ${n}</a>`).join('')}</nav>
 ${paper.note&&current===1?`<p class="exam-disclaimer">${paper.note}</p>`:''}
 <div class="question-pages">${list.map((q,i)=>q.page===current?`<article class="panel"><p class="eyebrow">${q.group} · <bdi>${q.number}</bdi> · ${markLabel(q.marks)}</p><h2>${rich(q.prompt)}</h2>
 ${q.id==='final-1-1'?flowQuestion(''):''}
 ${q.code&&list[i-1]?.code!==q.code?codeBlock(numberedBlanks(q.code)):''}
 ${q.options?`<ol type="A">${q.options.map(o=>`<li><bdi>${rich(o)}</bdi></li>`).join('')}</ol>`:''}
 ${link(questionLink(paper.id,i+1),'حلّ هذه الفقرة','soft')}</article>`:'').join('')}</div></section>`
}
function flowQuestion(num){
 return `<figure class="chart-question"><span>البداية</span>${['تعيين القائمة','حفظ المجموع','اختبار الشرط','اختيار المسارين'].map((t,i)=>`<b class="${num==='1.'+(i+1)?'active':''}"><bdi>1.${i+1}</bdi> · ${t}</b>`).join('')}<div><i>أقل من 100</i><i>تنبيه</i></div><span>النهاية</span></figure>`
}
