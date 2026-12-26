/* مِداد: إضافات التحسين. لا تغيّر البيانات القديمة. */
(()=>{
const norm=s=>String(s||'').replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,'').toLowerCase();
const content=$('content'),bar=document.createElement('div');content.before(bar);
let sort='',cat='',lent=false;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const el=(tag,cls,text)=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x};
const obs=new MutationObserver(()=>decorate());
function decorate(){
 obs.disconnect();
 const lib=['owned','read','reading','wish'].includes(tab),cards=[...content.querySelectorAll('.book')];
 let html='';
 if(books.length>4&&Date.now()-(+get('midad-last-backup')||0)>2592e6)html+='<div class="panel">لم تحفظي نسخة احتياطية منذ فترة. <button onclick="exportData()">احفظي نسخة الآن</button></div>';
 if(tab==='wish'){const t=books.filter(b=>b.isWish).reduce((n,b)=>n+(+b.price||0),0);html+=`<div class="panel">ميزانية الرغبات: <b>${t.toLocaleString('ar-EG')} جنيه</b></div>`}
 if(lib){const cats=[...new Set(books.map(b=>b.category).filter(Boolean))];
  html+=`<div class="formgrid"><div><label>الترتيب</label><select id="xs"><option value="">الافتراضي</option><option value="title">العنوان</option><option value="author">المؤلف</option><option value="rating">التقييم</option></select></div><div><label>التصنيف</label><select id="xc"><option value="">الكل</option>${cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div></div><label><input type="checkbox" id="xl" style="width:auto" ${lent?'checked':''}> المُعارة فقط</label>`}
 bar.innerHTML=html;
 if(lib){$('xs').value=sort;$('xc').value=cat;
  $('xs').onchange=e=>{sort=e.target.value;render()};$('xc').onchange=e=>{cat=e.target.value;render()};$('xl').onchange=e=>{lent=e.target.checked;render()};
  const L=cards.map(c=>{const m=c.querySelector('[onclick^="editBook("]')?.getAttribute('onclick').match(/\d+/);return{c,b:m&&books[m[0]]}}).filter(x=>x.b);
  if(sort)L.sort((x,y)=>sort==='rating'?(+y.b.rating||0)-(+x.b.rating||0):String(x.b[sort]||'').localeCompare(String(y.b[sort]||''),'ar'));
  for(const{c,b}of L){
   if((cat&&b.category!==cat)||(lent&&!b.lentTo)){c.remove();continue}
   content.appendChild(c);const info=c.querySelector('.bookinfo');
   if(b.lentTo)info.appendChild(el('div','small',`معار إلى ${b.lentTo} ${b.lentDate||''}`));
   if(b.status==='reading'&&+b.pages&&+b.currentPage){const p=document.createElement('progress');p.max=+b.pages;p.value=+b.currentPage;p.style.width='100%';info.appendChild(p);info.appendChild(el('div','small',`صفحة ${b.currentPage} من ${b.pages}`))}
  }}
 if(tab==='catalog'){const mine=new Set(books.filter(b=>b.isOwned).map(b=>norm(b.title)));
  cards.forEach((c,i)=>{const b=catalogResults[i];if(b&&mine.has(norm(b.title)))c.querySelector('.bookinfo').appendChild(el('span','chip','✓ عندك بالفعل'))})}
 obs.observe(content,{childList:true});
}
const add=openAdd,save=saveBook,exp=exportData;
openAdd=function(b={}){add(b);const g=$('modalBody').querySelector('.formgrid');
 g.insertAdjacentHTML('beforeend',`<div><label>وصلتِ لصفحة</label><input id="xPage" type="number" min="0" value="${esc(b.currentPage||'')}"></div><div><label>معار إلى (امسحيه عند رجوعه)</label><input id="xLend" value="${esc(b.lentTo||'')}"></div><div><label>تاريخ الإعارة</label><input id="xLendDate" type="date" value="${esc(b.lentDate||'')}"></div><div class="full"><label>صوّري الغلاف أو اختاري صورة</label><input id="xPhoto" type="file" accept="image/*"></div>`);
 $('xPhoto').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const im=await createImageBitmap(f),c=document.createElement('canvas');c.width=200;c.height=Math.round(200*im.height/im.width);c.getContext('2d').drawImage(im,0,0,c.width,c.height);$('fCover').value=c.toDataURL('image/jpeg',.65)}catch(_){alert('تعذرت قراءة الصورة')}};
};
saveBook=function(id){const x={currentPage:$('xPage').value,lentTo:$('xLend').value.trim(),lentDate:$('xLendDate').value};if(!x.lentTo)x.lentDate='';
 const before=new Set(books.map(b=>b.id));
 try{save(id);const b=books.find(b=>id?b.id===id:!before.has(b.id));if(b){Object.assign(b,x);persist()}}
 catch(e){alert('مساحة التخزين امتلأت ولم يُحفظ التعديل. خذي نسخة احتياطية واحذفي بعض صور الأغلفة.')}};
exportData=function(){exp();try{localStorage.setItem('midad-last-backup',Date.now())}catch(e){}decorate()};
document.querySelector('[onclick="exportData()"]').onclick=()=>exportData();
decorate();
})();
