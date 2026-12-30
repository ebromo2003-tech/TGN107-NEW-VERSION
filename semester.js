function resolveAlias(){
 const [path,key]=location.hash.slice(2).split('/');
 if(!location.hash.startsWith('#/'))return;
 const dest={learn:'catalog',exam:'exams','mock-exam':'practice',results:'results',videos:'lessons','':'home'}[path];
 const target={operations:'operators',flowcharts:'flow',conditions:'simple-if',loops:'for-loop',functions:'lists'}[key]||key;
 if(dest)history.replaceState(null,'','#'+(path==='learn'&&lessonIndex.has(target)?'lesson/'+target:dest));
}
const ranks=[
 ['( )','احسب الداخل أولًا','(2 + 3) * 4','20'],
 ['**','جمّع من اليمين','2 ** 3 ** 2','512'],
 ['+x  -x','إشارة العدد','-2 ** 2','-4'],
 ['*  /  //  %','من اليسار','10 / 2 * 3','15.0'],
 ['+  -','من اليسار','10 - 3 + 2','9'],
 ['<  >  <=  >=  ==  !=','قارن القيم','3 + 2 > 4','True'],
 ['not','اعكس المنطق','not (2 > 4)','True'],
 ['and','تحقّق الشرطين','3 > 2 and 2 > 1','True'],
 ['or','يكفي شرط واحد','True or False and False','True']
];
function rankTable(){
 return `<div class="ranking">${ranks.map(([op,rule,exp,answer],i)=>`<div><b>${i+1}</b><code dir="ltr">${op}</code><span>${rule}</span><code dir="ltr">${exp} → <strong>${answer}</strong></code></div>`).join('')}</div>`
}
function positionMap(id){
 const list=id==='lists',cells=list?[10,20,10,40]:'BANANA'.split('');
 return `<div class="sandbox panel"><h3>${list?'ما العنصر في هذا الموضع؟':'أيّ حرف تختار؟'}</h3><p>اضغط على خانة واقرأ فهرسها من الطرفين.</p><div class="pos-cells" dir="ltr">${cells.map((v,i)=>`<button type="button" data-index="${i}" aria-pressed="${i===1}"><span>${i}</span><b>${v}</b><span>${i-cells.length}</span></button>`).join('')}</div><output dir="ltr">${list?'a[1] = a[-3] → 20':'s[1] = s[-5] → A'}</output></div>`
}
function pairsLab(){
 return `<div class="sandbox panel"><label>كوّن أزواجًا من <bdi data-number>9</bdi> عناصر<input type="range" min="0" max="16" value="9" dir="ltr" data-pairs></label><div class="pairs" dir="ltr">${balls(9)}</div><output dir="ltr">9 // 2 = 4  ·  9 % 2 = 1</output><strong>فردي</strong></div>`
}
function balls(n){return '<i>● ●</i>'.repeat(Math.floor(n/2))+(n%2?'<i class="odd">●</i>':'')}
function inputLab(){
 return `<section class="sandbox panel"><h2>ما الفرق الذي يصنعه التحويل؟</h2><label>أدخل أرقامًا مثل 07<input dir="ltr" type="text" maxlength="6" inputmode="numeric" value="07" data-txt></label><output dir="ltr">"07" * 2 → "0707"\nint("07") * 2 → 14</output></section>`
}
const rounding=[[14.5,14],[15.5,16],[4.5,4],[5.5,6],[1.9,2]];
function roundingLab(){return `<section class="sandbox panel"><h2>أيّ جار أقرب؟</h2><div class="round-picks" dir="ltr">${rounding.map(([x],i)=>`<button type="button" data-round="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div><output dir="ltr">round(14.5) → 14</output><p>الجاران متساويان في البعد، فنختار الزوجي.</p></section>`}
if(document.getElementById('main')){
 document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-round],button[data-index]');if(!b)return;
 const root=b.closest('.sandbox'),buttons=[...b.parentElement.children];
 buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));
 if(b.hasAttribute('data-index')){
 const name=buttons.length===4?'a':'s',i=buttons.indexOf(b);
 root.querySelector('output').textContent=`${name}[${i}] = ${name}[${i-buttons.length}] → ${b.querySelector('b').textContent}`
 }else{
 const [n,r]=rounding[b.dataset.round];
 root.querySelector('output').textContent=`round(${n}) → ${r}`;
 root.querySelector('p').textContent=n===1.9?'المسافة إلى 2 هي 0.1 فقط، فلا يوجد تعادل.':'الجاران متساويان في البعد، فنختار الزوجي.'
 }
 });
 document.addEventListener('input',({target:t})=>{
 const root=t.closest('.sandbox');if(!root)return;
 if(t.hasAttribute('data-pairs')){
 const n=+t.value;root.querySelector('.pairs').innerHTML=balls(n);
 root.querySelector('[data-number]').textContent=n;
 root.querySelector('output').textContent=`${n} // 2 = ${Math.floor(n/2)}  ·  ${n} % 2 = ${n%2}`;
 root.querySelector('strong').textContent=n%2?'فردي':'زوجي';
 }else if(t.hasAttribute('data-txt')){
 const v=t.value.replace(/[٠-٩۰-۹]/g,x=>String(x.charCodeAt(0)&15));
 root.querySelector('output').textContent=/^\d+$/.test(v)?`"${v}" * 2 → "${v+v}"\nint("${v}") * 2 → ${2*Number(v)}`:'أدخل من رقم واحد إلى ستة أرقام.';
 }
 });
}
