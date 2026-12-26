import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cfg = window.MIDAD_CLOUD_CONFIG || {};
const ready = /^https:\/\/.+/.test(cfg.supabaseUrl || '') && (cfg.supabaseAnonKey || '').length > 20 && !String(cfg.supabaseUrl).includes('YOUR_') && !String(cfg.supabaseAnonKey).includes('YOUR_');
const $ = id => document.getElementById(id);
let client = null, user = null, syncTimer = null;
function status(s){const el=$('cloudStatus');if(el)el.textContent=s;}
function localPayload(){try{return JSON.parse(localStorage.getItem('midad-data-v2')||'{}')}catch(e){return {}}}
function mergeCloud(payload){const current=localPayload();const merge=(local,remote)=>{const map=new Map((local||[]).map(x=>[String(x.id),x]));(remote||[]).forEach(x=>{const k=String(x.id);const old=map.get(k);if(!old){map.set(k,x);return;}const oldTime=Date.parse(old.updatedAt||old.createdAt||'')||0;const newTime=Date.parse(x.updatedAt||x.createdAt||'')||0;if(newTime>oldTime)map.set(k,{...old,...x});});return [...map.values()]};const merged={app:'Midad',version:2,books:merge(current.books,payload.books),sessions:merge(current.sessions,payload.sessions),actions:merge(current.actions,payload.actions),updatedAt:new Date().toISOString()};localStorage.setItem('midad-data-v2',JSON.stringify(merged));location.reload();}
if(!ready){status('لم تُضبط بيانات Supabase بعد. يمكنك استخدام المكتبة والنسخ الاحتياطي المحلي الآن.');}
else {
 client=createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
 client.auth.getSession().then(({data})=>{user=data.session?.user||null;status(user?`تم تسجيل الدخول: ${user.email}. يمكنك المزامنة أو الاسترداد.`:'أدخلي بريدك الإلكتروني لإرسال رابط دخول آمن.');});
 client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;status(user?`الحساب متصل: ${user.email}`:'لم يتم تسجيل الدخول.');});
}
window.MIDADCloud={
 queueSync(){if(!user||localStorage.getItem('midad-cloud-sync-enabled')!=='true')return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>window.MIDADCloud.sync(),1400);},
 async sendLogin(){if(!ready)return status('لم يتم إعداد الاتصال السحابي بعد.');const email=$('cloudEmail')?.value?.trim();if(!email)return status('أدخلي البريد الإلكتروني أولًا.');status('جارٍ إرسال رابط الدخول…');const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:location.href.split('#')[0]}});status(error?'تعذر إرسال الرابط: '+error.message:'أرسلنا رابط دخول إلى بريدك. افتحيه من الهاتف نفسه لإكمال تسجيل الدخول.');},
 async sync(){if(!ready)return status('لم يتم إعداد الاتصال السحابي بعد.');if(!user)return status('سجلي الدخول أولًا من خلال رابط البريد.');status('جارٍ حفظ نسخة سحابية…');const payload=localPayload();const row={user_id:user.id,payload,updated_at:new Date().toISOString()};const backup=await client.from('midad_backup_history').insert({user_id:user.id,payload});if(backup.error)return status('تعذر حفظ نسخة الاسترداد: '+backup.error.message);let {error}=await client.from('midad_user_data').upsert(row,{onConflict:'user_id'});if(error)return status('حُفظت نسخة استرداد، لكن فشلت المزامنة: '+error.message);localStorage.setItem('midad-cloud-sync-enabled','true');status('اكتملت المزامنة وحُفظت نسخة استرداد سحابية. ستتم مزامنة التعديلات التالية تلقائيًا عند الاتصال.')},
 async restore(){if(!ready)return status('لم يتم إعداد الاتصال السحابي بعد.');if(!user)return status('سجلي الدخول أولًا.');status('جارٍ البحث عن أحدث نسخة…');const {data,error}=await client.from('midad_backup_history').select('payload,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(1).maybeSingle();if(error)return status('تعذر قراءة النسخة: '+error.message);if(!data)return status('لا توجد نسخة سحابية لهذا الحساب بعد.');if(!confirm('سيتم دمج النسخة السحابية مع البيانات الموجودة على هذا الجهاز، دون حذف الكتب الحالية. متابعة؟'))return;mergeCloud(data.payload||{});}
};
