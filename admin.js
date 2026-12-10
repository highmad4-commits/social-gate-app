/* لوحة تحكم الشركة.
   مع السيرفر (server.js): دخول موظفين وقاعدة بيانات واحدة لكل الأجهزة.
   من غير سيرفر (الرابط العام): نسخة تجريبية محفوظة في متصفح الجهاز فقط. */
(function(){
'use strict';
var KEY='sg_admin_v2', QUEUE='sg_app_bookings';
var M=SG.M, BST=SG.BST, day=SG.day, endOf=SG.endOf;
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return (Math.round((+n||0)*100)/100).toLocaleString('en-US')+' ر.س'}

var MENU=[['','home','الرئيسية'],['','notices','الإشعارات'],
['الإدارة',['users','roles','branches']],
['المالية',['invoices','expenses','finreport']],
['الموارد البشرية',['grades','families','employees','jobs','workers','reasons','hiring']],
['التوظيف الدولي',['offices','candidates']],
['التشغيل',['schedule','services','housing','catering','trips','drivers','doctypes','languages']],
['المبيعات',['customers','bookings','contracts','mediation','packages','prices','coupons','ads']],
['','recruit','إدارة استقدام العمالة'],['','terms','الشروط والأحكام'],['','settings','الإعدادات'],['','complaints','شكاوى العملاء']];
var CUSTOM={home:'الرئيسية',notices:'الإشعارات',finreport:'التقرير المالي',schedule:'جدول العاملات',terms:'الشروط والأحكام',settings:'الإعدادات'};
function titleOf(id){return CUSTOM[id]||(M[id]&&M[id].title)||id}

var SERVER=false, db=null, perms=null, me=null, rev=0, demoData=false, ready=false;
var $=function(s){return document.querySelector(s)};
var cur='home',q='',flt='';

/* ---- الصلاحيات (في النسخة التجريبية كل شيء متاح) ---- */
function canRead(id){return !SERVER||perms.read.indexOf(id)>-1}
function canWrite(id){return !SERVER||(id!=='roles'&&perms.write.indexOf(id)>-1)}
function isAdmin(){return !SERVER||perms.admin}
function canSee(id){
 if(id==='home'||id==='notices')return true;
 if(id==='terms'||id==='settings')return isAdmin();
 if(id==='schedule')return canRead('bookings')&&canRead('workers');
 if(id==='finreport')return canRead('invoices');
 if(id==='users'||id==='roles')return isAdmin();
 return M.hasOwnProperty(id)&&canRead(id)}

/* ---- النسخة التجريبية: التخزين في المتصفح ---- */
function fresh(){var d={nid:1000,settings:Object.assign({},SG.SETTINGS),terms:SG.TERMS};
 Object.keys(M).forEach(function(id){d[id]=SG.seedRows(id).map(function(o){o._id=++d.nid;return o})});return d}
function save(){if(SERVER)return;try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
function load(){try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){db=null}if(!db){db=fresh();save()}
 var grew=0;Object.keys(M).forEach(function(id){if(!db[id]){db[id]=SG.seedRows(id).map(function(o){o._id=++db.nid;return o});grew=1}});if(grew)save()}
function add(t,o){o._id=++db.nid;db[t].unshift(o);return o}
function pullApp(){var a;try{a=JSON.parse(localStorage.getItem(QUEUE))||[]}catch(e){a=[]}if(!a.length)return 0;
 a.forEach(function(x){if(!db.customers.some(function(c){return c.name==='عميل التطبيق'}))add('customers',{name:'عميل التطبيق',phone:'0500000000',city:'الطائف',address:'حي الجال',notes:'حجز من تطبيق العميل'});
  add('bookings',{no:SG.nextNo(db,'bookings'),status:'جديد',customer:'عميل التطبيق',worker:x.worker,type:x.type,date:x.date,time:x.time,hours:x.hours,driver:'',address:'حي الجال',phone:'0500000000',note:'',amount:SG.price(db,x.worker,x.type,x.hours),source:'تطبيق العميل'})});
 localStorage.removeItem(QUEUE);save();return a.length}

/* ---- مع السيرفر ---- */
function api(method,path,body){
 return fetch('api/'+path,{method:method,credentials:'same-origin',headers:method==='GET'?{}:{'Content-Type':'application/json'},body:method==='GET'?undefined:JSON.stringify(body||{})})
 .then(function(r){return r.json().catch(function(){return {}}).then(function(j){
  if(r.ok)return j;var e=new Error(j.error||'تعذر الاتصال بالسيرفر');e.code=r.status;
  if(r.status===401&&ready&&path!=='login')showAuth(false,false);throw e})},
 function(){throw new Error('تعذر الاتصال بالسيرفر — تأكد إنه شغال')})}
function busy(){var a=document.activeElement;return $('#dlg').open||cur==='terms'||cur==='settings'||(a&&a.id==='flt')}
function refresh(force){
 return api('GET','state?rev='+(force?0:rev)).then(function(s){
  online(true);if(s.same)return;var first=!ready;rev=s.rev;db=s.db;perms=s.perms;me=s.me;demoData=s.demo;ready=true;
  hideAuth();header();
  if(first||force)route();else if(!busy()){var el=document.activeElement,typing=el&&el.id==='q';if(typing){$('#rows').innerHTML=listRows(M[cur]);drawNav()}else render()}else drawNav()
 })}
function online(ok){var d=$('#mode');if(!SERVER)return;d.textContent=ok?(demoData?'متصل بالسيرفر · بيانات تجريبية':'متصل بالسيرفر'):'⚠ لا يوجد اتصال بالسيرفر';d.className='demo'+(ok?'':' off')}
function header(){var u=$('#user');if(!SERVER){u.innerHTML='';return}u.innerHTML='<span>'+esc(me.name)+' · '+esc(me.role)+'</span> <button class="sm" data-act="logout">خروج</button>';online(true)}
function act(method,path,body){return api(method,path,body).then(function(){return refresh(true)}).catch(function(e){alert(e.message);if(e.code===409)refresh(true)})}

/* ---- شاشة الدخول والإعداد الأول ---- */
function showAuth(setup,canSetup,keySetup){ready=false;rev=0;var a=$('#auth');a.hidden=false;$('#app').hidden=true;if($('#dlg').open)$('#dlg').close();
 var head='<img src="logo.png?v=3" alt=""><h2>شركة البوابة الاجتماعية للاستقدام</h2>';
 if(setup&&!canSetup&&!keySetup){a.innerHTML='<div class="box">'+head+'<p>السيرفر لسه ما اتجهزش. افتح البرنامج أول مرة من جهاز السيرفر نفسه على العنوان <b dir="ltr">localhost</b> وأنشئ حساب المدير.</p></div>';return}
 a.innerHTML='<form class="box" data-auth="'+(setup?'setup':'login')+'">'+head+
 '<p>'+(setup?'أول تشغيل: أنشئ حساب مدير النظام':'دخول الموظفين')+'</p>'+
 (setup&&!canSetup?'<label>مفتاح الإعداد (من لوحة الاستضافة)<input name="setupKey" type="password" required autocomplete="off" dir="ltr"></label>':'')+
 (setup?'<label>اسمك<input name="name" required maxlength="60" autocomplete="name"></label>':'')+
 '<label>اسم الدخول<input name="login" required maxlength="40" autocomplete="username" dir="ltr"></label>'+
 '<label>كلمة المرور'+(setup?' (٨ خانات على الأقل)':'')+'<input name="password" type="password" required '+(setup?'minlength="8" autocomplete="new-password"':'autocomplete="current-password"')+' dir="ltr"></label>'+
 (setup?'<label class="chk"><input type="checkbox" name="demo"'+(canSetup?' checked':'')+'> ابدأ ببيانات تجريبية للتجربة</label>':'')+
 '<div class="err" role="alert"></div><button class="pri">'+(setup?'إنشاء الحساب':'دخول')+'</button></form>'}
function hideAuth(){$('#auth').hidden=true;$('#auth').innerHTML='';$('#app').hidden=false}

/* ---- مساعدات العرض ---- */
function tag(v){var c={'جديد':'b','مؤكد':'y','في الطريق':'y','جارية':'y','مكتمل':'g','ملغي':'r','متاحة':'g','في خدمة':'y','موقوفة':'r','موقوف':'r','مدفوعة':'g','غير مدفوعة':'r','مفتوحة':'r','قيد المعالجة':'y','مغلقة':'g','ساري':'g','مفعلة':'g','مفعل':'g','تمت':'g','وصل للمملكة العربية السعودية':'y','تم استلام العاملة':'g','منشور':'g','متوقف':'r'}[v];return c?'<span class="tag '+c+'">'+esc(v)+'</span>':esc(v)}
function table(head,rows){return rows.length?'<div class="scroll"><table><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا توجد بيانات</div>'}
function btn(a,id,label,cls){return '<button class="sm '+(cls||'')+'" data-act="'+a+'" data-id="'+id+'">'+label+'</button> '}
function notices(){var n=[];db.bookings.filter(function(b){return b.status==='جديد'}).forEach(function(b){n.push(['حجز جديد',b.no+' · '+b.customer+' · '+b.source,'bookings'])});
 if(canSee('schedule'))SG.conflicts(db).forEach(function(c){n.push(['تعارض مواعيد',c,'schedule'])});
 var lim=day(30);db.workers.forEach(function(w){if(w.iqamaEnd&&w.iqamaEnd<=lim)n.push(['إقامة قاربت على الانتهاء',w.name+' · '+w.iqamaEnd,'workers'])});
 db.drivers.forEach(function(w){if(w.licenseEnd&&w.licenseEnd<=lim)n.push(['رخصة قاربت على الانتهاء',w.name+' · '+w.licenseEnd,'drivers'])});
 db.complaints.filter(function(c){return c.status&&c.status!=='مغلقة'}).forEach(function(c){n.push(['شكوى لم تغلق',c.customer+' · '+c.text,'complaints'])});db.bookings.filter(function(b){return b.paid==='أرسل التحويل'&&b.status!=='ملغي'}).forEach(function(b){n.unshift(['تحويل بانتظار التأكيد',b.no+' · '+b.customer+' · '+money(b.amount)+' قبل الضريبة','bookings'])});
 db.bookings.filter(function(b){return b.paid==='مدفوع'&&b.status==='ملغي'}).forEach(function(b){n.unshift(['حجز ملغي ومدفوع — راجع الاسترجاع',b.no+' · '+b.customer,'bookings'])});return n}
function sum(a,f){return a.reduce(function(s,r){return s+(+r[f]||0)},0)}

/* ---- الصفحات ---- */
function payAction(b){return (canWrite('bookings')||canWrite('invoices'))&&b.paid!=='مدفوع'&&b.status!=='ملغي'&&b.status!=='جديد'?btn('paid',b._id,'تأكيد التحويل'):''}
function bookingActions(b){if(!canWrite('bookings'))return payAction(b);var h=payAction(b),i=BST.indexOf(b.status);if(i>=0&&i<4)h+=btn('next',b._id,'← '+BST[i+1],'gold')+btn('cancel',b._id,'إلغاء','red');return h}
var PAGES={
home:function(){var t=day(0),today=db.bookings.filter(function(b){return b.date===t&&b.status!=='ملغي'});
 var k=[['حجوزات جديدة',db.bookings.filter(function(b){return b.status==='جديد'}).length,'bookings'],['حجوزات اليوم',today.length,'schedule'],['عاملات متاحات',db.workers.filter(function(w){return w.status==='متاحة'}).length,'workers'],['العملاء',db.customers.length,'customers'],['إيرادات الفواتير',money(sum(db.invoices,'amount')),'finreport'],['شكاوى مفتوحة',db.complaints.filter(function(c){return c.status&&c.status!=='مغلقة'}).length,'complaints']].filter(function(x){return canSee(x[2])});
 var fromApp=db.bookings.filter(function(b){return b.source==='تطبيق العميل'&&b.status==='جديد'});
 return '<div class="kpis">'+k.map(function(x){return '<a class="kpi" href="#'+x[2]+'"><span>'+x[0]+'</span><b>'+x[1]+'</b></a>'}).join('')+'</div>'+
 (canRead('bookings')?(fromApp.length?'<div class="card"><h3>📱 حجوزات جديدة من تطبيق العميل</h3>'+table(['الحجز','التاريخ','الوقت','العميل','الجوال','العاملة','النوع','إجراء'],fromApp.map(function(b){return [esc(b.no),esc(b.date),esc(b.time)||'—',esc(b.customer),esc(b.phone),esc(b.worker),esc(b.type),bookingActions(b)]}))+'</div>':'')+
 '<div class="card"><h3>حجوزات اليوم</h3>'+table(['الحجز','الوقت','العميل','العاملة','السائق','الحالة','إجراء'],today.map(function(b){return [esc(b.no),esc(b.time),esc(b.customer),esc(b.worker),esc(b.driver)||'—',tag(b.status),bookingActions(b)]}))+'</div>':'')+
 '<div class="card"><h3>أحدث التنبيهات</h3>'+table(['النوع','التفاصيل'],notices().slice(0,6).map(function(n){return ['<a href="#'+n[2]+'">'+n[0]+'</a>',esc(n[1])]}))+'</div>'},
notices:function(){return '<div class="card">'+table(['النوع','التفاصيل','فتح'],notices().map(function(n){return [n[0],esc(n[1]),'<a href="#'+n[2]+'">عرض ‹</a>']}))+'</div>'},
schedule:function(){var days=[0,1,2,3,4,5,6].map(day);
 return SG.conflicts(db).map(function(x){return '<div class="warn">⚠ '+esc(x)+'</div>'}).join('')+'<div class="card"><h3>إشغال العاملات خلال ٧ أيام</h3>'+table(['العاملة'].concat(days.map(function(d){return d.slice(5)})),db.workers.map(function(w){return [esc(w.name)].concat(days.map(function(d){
  var b=db.bookings.filter(function(b){return b.worker===w.name&&b.status!=='ملغي'&&d>=b.date&&d<=endOf(b)});
  return b.length?b.map(function(x){return '<span class="tag y">'+esc(x.type==='بالساعة'?x.time:'إقامة')+'</span>'}).join(' '):(w.status==='متاحة'||w.status==='في خدمة'?'<span class="tag g">فاضية</span>':tag(w.status))}))}))+'</div>'},
finreport:function(){var inv=sum(db.invoices,'amount'),vat=inv*(+db.settings.vat||0)/100,ex=sum(db.expenses,'amount'),hr=sum(db.hiring,'amount'),cat=sum(db.catering,'amount'),sal=sum(db.employees,'salary');
 var un=sum(db.invoices.filter(function(i){return i.status!=='مدفوعة'}),'amount');
 return '<div class="kpis">'+[['الإيرادات قبل الضريبة',money(inv)],['ضريبة المخرجات',money(vat)],['إجمالي المصروفات',money(ex+hr+cat)],['صافي (قبل الرواتب)',money(inv-ex-hr-cat)],['غير محصّل',money(un)]].map(function(x){return '<div class="kpi"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>'}).join('')+'</div><div class="card">'+table(['البند','المبلغ'],[['مصروفات عامة',money(ex)],['مصروفات التوظيف',money(hr)],['الإعاشة',money(cat)],['رواتب الموظفين الشهرية',money(sal)]])+'<div class="bar" style="margin-top:12px"><button data-act="print">طباعة</button></div></div>'},
terms:function(){return '<div class="card"><textarea id="terms" rows="12">'+esc(db.terms)+'</textarea><div class="bar" style="margin-top:12px"><button class="pri" data-act="saveterms">حفظ</button></div></div>'},
settings:function(){var s=db.settings,f=[['name','اسم الشركة'],['cr','السجل التجاري'],['vatNo','الرقم الضريبي'],['vat','نسبة الضريبة %'],['phone','هاتف الشركة'],['minHours','أقل عدد ساعات'],['cancelHours','الإلغاء المجاني قبل (ساعة)'],['cities','المدن المخدومة'],['bankName','البنك (للتحويل)'],['bankHolder','اسم صاحب الحساب'],['iban','رقم الآيبان'],['hourOn','حجز بالساعة في تطبيق العميل'],['weekOn','حجز بالأسبوع في تطبيق العميل'],['monthOn','حجز بالشهر في تطبيق العميل']];
 return '<div class="card"><div class="kpis">'+f.map(function(x){if(/On$/.test(x[0])){var v=s[x[0]]||SG.SETTINGS[x[0]];return '<label>'+x[1]+'<br><select style="width:100%" data-set="'+x[0]+'">'+['مفعل','متوقف'].map(function(o){return '<option'+(o===v?' selected':'')+'>'+o+'</option>'}).join('')+'</select></label>'}return '<label>'+x[1]+'<br><input style="width:100%" data-set="'+x[0]+'" value="'+esc(s[x[0]])+'"></label>'}).join('')+'</div><div class="bar"><button class="pri" data-act="saveset">حفظ</button>'+(SERVER?'':'<button class="red" data-act="reset">إرجاع البيانات التجريبية</button>')+(SERVER?'<a class="dl" href="api/backup" download>⬇ تنزيل نسخة احتياطية</a>':'')+'</div></div>'}
};
function listRows(m){var w=canWrite(m.id);var rows=db[m.id].filter(function(r){if((m.id==='bookings'||m.id==='mediation')&&flt&&r.status!==flt)return false;return !q||m.cols.some(function(c){return String(r[c.k]||'').indexOf(q)>-1})});
 var head=m.cols.map(function(c){return c.l});if(m.id==='mediation')head.splice(2,0,'الاستلام');if(m.id==='invoices')head.push('الإجمالي بالضريبة');if(w)head.push('إجراءات');
 return table(head,rows.map(function(r){var cells=m.cols.map(function(c){return tag(r[c.k])});
  if(m.id==='mediation')cells.splice(2,0,r.rcvAt?'<b>'+esc(r.rcvAt)+'</b>':r.rcvPlan?'موعد: '+esc(r.rcvPlan):'—');
  if(m.id==='invoices')cells.push('<b>'+money((+r.amount||0)*(1+(+db.settings.vat||0)/100))+'</b>');
  if(w)cells.push((m.id==='bookings'?bookingActions(r):'')+(m.id==='mediation'?stageAction(r):'')+(m.id==='ads'?btn('wa',r._id,'إرسال للعملاء','gold'):'')+(m.id==='mediation'&&r.status===SG.RCV?'':btn('edit',r._id,'تعديل')+btn('del',r._id,'حذف','red')));return cells}))}
function stageAction(r){if(r.status===SG.RCV)return btn('receipt',r._id,'ورقة الاستلام','gold');if(r.status===SG.MST[SG.MST.length-1])return btn('rcv',r._id,'استلام العاملة','gold');var i=SG.MST.indexOf(r.status||SG.MST[0]);return i>-1&&i<SG.MST.length-1?btn('stage',r._id,'← '+SG.MST[i+1],'gold'):''}
function stageTabs(){var all=db.mediation;return '<div class="card"><div class="bar" style="margin:0">'+[''].concat(SG.MST,SG.RCV).map(function(s,i){var n=s?all.filter(function(r){return r.status===s}).length:all.length;return '<button class="sm'+(s===flt?' gold':'')+'" data-act="tab" data-id="'+i+'">'+(s||'الكل')+' ('+n+')</button>'}).join('')+'</div></div>'}
function waNumber(p){var d=String(p||'').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/\D/g,'').replace(/^00/,'');if(/^05\d{8}$/.test(d))return '966'+d.slice(1);if(/^5\d{8}$/.test(d))return '966'+d;return d.length>=11?d:''}
/* واتساب: الموظف يرسل لكل عميل من جواله أو واتساب ويب، من غير خدمة مدفوعة */
function openSend(ad){var d=$('#dlg'),msg=encodeURIComponent(ad.title+'\n'+ad.text),list=db.customers.filter(function(c){return waNumber(c.phone)});
 d.innerHTML='<form><h3>إرسال الإعلان للعملاء</h3><label style="grid-column:1/-1">اضغط «واتساب» جنب كل عميل، فتفتح المحادثة والإعلان مكتوب فيها.</label><div style="grid-column:1/-1;max-height:50vh;overflow:auto">'+
 (list.map(function(c){return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--line)"><span>'+esc(c.name)+' — <span dir="ltr">'+esc(c.phone)+'</span></span><a class="dl" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+waNumber(c.phone)+'?text='+msg+'">واتساب</a></div>'}).join('')||'<p>لا يوجد عملاء بأرقام جوال.</p>')+'</div><div class="acts"><button type="button" data-close>إغلاق</button></div></form>';
 d.querySelector('[data-close]').onclick=function(){d.close()};d.querySelector('form').onsubmit=function(e){e.preventDefault()};d.showModal()}
/* ---- استلام العاملة: كود يوصل جوال العميل، والعميل يعطيه للموظف عند الاستلام ---- */
function openReceive(id){var d=$('#dlg'),r=find('mediation',id),c=db.customers.filter(function(x){return x.name===r.customer})[0]||{};
 var now=SG.nowStamp(),plan=(r.rcvPlan||now).split(' ');
 d.innerHTML='<form><h3>استلام العاملة — '+esc(r.no)+'</h3><div style="grid-column:1/-1">'+esc(r.customer)+' · <span dir="ltr">'+esc(c.phone||'لا يوجد جوال')+'</span> · '+esc(r.maid)+'</div>'+
  '<label>تاريخ الاستلام<input type="date" name="d" value="'+esc(plan[0])+'"></label><label>ساعة الاستلام<input type="time" name="t" value="'+esc(plan[1])+'"></label>'+
  '<div style="grid-column:1/-1"><button type="button" class="gold" data-send>١. إنشاء كود وإرساله للعميل</button><div data-sent style="margin-top:8px"></div></div>'+
  '<label style="grid-column:1/-1">٢. الكود الذي مع العميل<input name="code" inputmode="numeric" maxlength="6" autocomplete="off" dir="ltr"></label>'+
  '<details style="grid-column:1/-1"><summary>تفويض شخص آخر لاستلام العاملة (اختياري)</summary><div class="dgrid">'+DLG.map(function(x){return '<label>'+x[1]+'<input name="'+x[0]+'" maxlength="80" autocomplete="off"></label>'}).join('')+'</div></details>'+
  '<div class="err" role="alert" style="grid-column:1/-1"></div><div class="acts"><button class="pri">تأكيد الاستلام</button><button type="button" data-close>إغلاق</button></div></form>';
 var f=d.querySelector('form'),err=f.querySelector('.err'),sent=f.querySelector('[data-sent]');
 if(r.rcvSentAt)sent.textContent='آخر كود أُرسل: '+r.rcvSentAt;
 f.querySelector('[data-close]').onclick=function(){d.close();render()};
 function show(code,phone){var msg='عزيزنا العميل '+r.customer+'\nموعد استلام العاملة '+r.maid+': '+f.d.value+' الساعة '+f.t.value+'\nكود الاستلام: '+code+'\nلا تعطِ الكود للموظف إلا عند استلام العاملة. وإن فوّضت شخصًا بالاستلام فأعطه الكود.\n'+db.settings.name;
  var n=waNumber(phone);
  sent.innerHTML=(n?'<a class="dl" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+n+'?text='+encodeURIComponent(msg)+'">إرسال الكود بالواتساب</a>':'<span class="err">رقم الجوال غير صالح للواتساب</span>')+
   (SERVER?'':'<p>نسخة تجريبية، الكود هو: <b dir="ltr">'+esc(code)+'</b></p>')}
 f.querySelector('[data-send]').onclick=function(){err.textContent='';
  if(!f.d.value||!f.t.value){err.textContent='حدد تاريخ وساعة الاستلام';return}
  if(SERVER){var b=this;b.disabled=true;api('POST','mediation/'+id+'/code',{date:f.d.value,time:f.t.value,ver:r._v}).then(function(j){show(j.code,j.phone);return refresh(false).then(function(){r=find('mediation',id)})}).catch(function(x){err.textContent=x.message}).then(function(){b.disabled=false});return}
  if(!c.phone){err.textContent='أضف رقم جوال العميل أولًا';return}
  var miss=paperMissing(r,c);if(miss){err.textContent=miss;return}
  r._code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);r.rcvPlan=f.d.value+' '+f.t.value;r.rcvSentAt=SG.nowStamp();save();show(r._code,c.phone)};
 f.onsubmit=function(e){e.preventDefault();err.textContent='';var code=f.code.value.replace(/[٠-٩]/g,function(x){return '٠١٢٣٤٥٦٧٨٩'.indexOf(x)}).replace(/\D/g,'');
  if(code.length!==6){err.textContent='اكتب الكود المكوّن من ٦ أرقام';return}
  var g={};DLG.forEach(function(x){g[x[0]]=f[x[0]].value.trim()});
  if((g.dName||g.dId||g.dRole)&&!(g.dName&&g.dId)){err.textContent='للتفويض اكتب اسم المفوَّض ورقم هويته';return}
  if(SERVER){api('POST','mediation/'+id+'/receive',Object.assign({code:code,ver:r._v},g)).then(function(){d.close();return refresh(false)}).then(function(){var n=find('mediation',id);if(n&&n.status===SG.RCV)openReceipt(n)}).catch(function(x){err.textContent=x.message});return}
  if(code!==r._code){err.textContent=r._code?'الكود غير صحيح':'أنشئ الكود أولًا';return}
  r.status=SG.RCV;r.rcvAt=SG.nowStamp();r.rcvBy='موظف تجريبي';Object.assign(r,g);delete r._code;save();d.close();render();openReceipt(r)};
 d.showModal()}
/* إقرار الاستلام بنفس نص الورقة المعتمدة في المكتب */
var DLG=[['dName','اسم المفوَّض بالاستلام'],['dId','هوية المفوَّض الوطنية'],['dRole','صفته / رقم الوكالة الشرعية']];
function paperMissing(r,c){var m=[];if(!c.nid)m.push('رقم هوية العميل (من «العملاء»)');if(!r.passport)m.push('رقم جواز العاملة');if(!r.arrival)m.push('تاريخ الوصول');
 return m.length?'أكمل أولًا من «تعديل»: '+m.join('، '):''}
function dmy(s){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return m?+m[3]+'/'+ +m[2]+'/'+m[1]:''}
function receiptHtml(r){var c=db.customers.filter(function(x){return x.name===r.customer})[0]||{};
 var line='................................';
 function fill(l,v){return '<p class="pf">'+l+' <b>'+esc(v||line)+'</b></p>'}
 return '<div class="paper"><div class="phead lh"><div dir="ltr">Social Gate Recruitment Office<br>Lic. No.: 412723</div><img src="logo.png?v=3" alt=""><div>مكتب البوابة الاجتماعية للاستقدام<br>ترخيص رقم / ٤١٢٧٢٣</div></div>'+
 '<h2>إقرار استلام عاملة منزلية</h2>'+
 fill('أقر أنا الموقع أدناه السيد – ة /',r.customer)+fill('هوية وطنية رقم /',c.nid)+
 fill('بأنني استلمت العاملة المنزلية /',r.maid)+fill('جواز سفر رقم /',r.passport)+fill('تاريخ الوصول إلى المملكة',dmy(r.arrival))+
 '<p>من مكتب البوابة الاجتماعية للاستقدام بمحافظة الطائف، واستلمت أصل جواز السفر، وفي حال حدوث أي خلافات مع العاملة لا سمح الله أتعهد بتسليمها إلى المكتب في الطائف.</p>'+
 '<p class="sign">التوقيع / '+line+'</p>'+
 '<p class="sub">في حال تفويض شخص آخر لاستلام العاملة</p>'+
 DLG.map(function(x,i){return fill(['اسم المفوَّض بالاستلام /','هوية وطنية رقم /','صفته / رقم الوكالة الشرعية /'][i],r[x[0]])}).join('')+
 (r.dName?'<p class="sign">توقيع المفوَّض / '+line+'</p>':'')+
 '<p class="foot">عقد رقم '+esc(r.no)+' · تم الاستلام '+esc(r.rcvAt)+' · مؤكد بكود أُرسل إلى جوال العميل · سجّله: '+esc(r.rcvBy)+'</p></div>'}
function openReceipt(r){var d=$('#dlg'),h=receiptHtml(r);
 d.innerHTML=h+'<div class="bar" style="margin:12px 0 0"><button class="pri" data-print>طباعة</button><button data-close>إغلاق</button></div>';
 d.querySelector('[data-close]').onclick=function(){d.close()};
 d.querySelector('[data-print]').onclick=function(){$('#print').innerHTML=h;document.body.classList.add('printing');window.print()};
 d.showModal()}
window.addEventListener('afterprint',function(){document.body.classList.remove('printing')});
function listPage(m){var w=canWrite(m.id);return (m.id==='bookings'?SG.conflicts(db).map(function(x){return '<div class="warn">⚠ '+esc(x)+'</div>'}).join(''):'')+
 (m.id==='mediation'?stageTabs():'')+
 '<div class="card"><div class="bar">'+(w?'<button class="pri" data-act="add">+ إضافة</button>':'')+'<input id="q" placeholder="بحث…" value="'+esc(q)+'">'+
 (m.id==='bookings'?'<select id="flt"><option value="">كل الحالات</option>'+BST.map(function(s){return '<option'+(s===flt?' selected':'')+'>'+s+'</option>'}).join('')+'</select>':'')+
 '<button data-act="csv">تصدير Excel</button><button data-act="print">طباعة</button></div><div id="'+(w?'rows':'rows-ro')+'" data-rows>'+listRows(m)+'</div></div>'}
function rowsBox(){return $('[data-rows]')}

function drawNav(){var nb=db.bookings.filter(function(b){return b.status==='جديد'}).length,nn=notices().length;
 function link(id,l){if(!canSee(id))return '';var c=id==='bookings'?nb:id==='notices'?nn:0;return '<a href="#'+id+'" class="'+(id===cur?'on':'')+'"><span>'+(l||titleOf(id))+'</span>'+(c?'<span class="count">'+c+'</span>':'')+'</a>'}
 $('#nav').innerHTML=MENU.map(function(g){if(!g[0])return link(g[1],g[2]);var items=g[1].map(function(i){return link(i)}).join('');if(!items)return '';return '<details '+(g[1].indexOf(cur)>-1||g[0]==='المبيعات'?'open':'')+'><summary>'+g[0]+'</summary>'+items+'</details>'}).join('')+'<a href="./" target="_blank"><span>📱 فتح تطبيق العميل</span></a>';
 document.title=(nb?'('+nb+') ':'')+'البوابة الاجتماعية — لوحة تحكم الشركة'}
function render(){$('#title').textContent=titleOf(cur);$('#view').innerHTML=PAGES[cur]?PAGES[cur]():listPage(M[cur]);drawNav()}
function route(){if(!db)return;var h=location.hash.slice(1);cur=(PAGES.hasOwnProperty(h)||M.hasOwnProperty(h))&&canSee(h)?h:'home';q='';flt='';$('#side').classList.remove('open');render();window.scrollTo(0,0)}

/* ---- نموذج الإضافة والتعديل ---- */
function find(t,id){return db[t].filter(function(r){return r._id===id})[0]}
function openForm(m,row){var d=$('#dlg'),isUser=SERVER&&m.id==='users';
 var need=function(k){return k==='name'||((m.id==='bookings'||m.id==='contracts')&&(k==='customer'||k==='worker'))||(m.id==='mediation'&&k==='customer')||(m.id==='ads'&&(k==='title'||k==='text'))?' required':''};
 d.innerHTML='<form novalidate><h3>'+(row?'تعديل':'إضافة')+' — '+m.title+'</h3>'+m.cols.filter(function(c){return !(m.id==='bookings'&&c.k==='paid')}).map(function(c){
  if(SERVER&&c.k==='no')return '<label>'+c.l+'<input disabled value="'+esc(row?row.no:'يُحدد عند الحفظ')+'"></label>';
  var v=row?row[c.k]:(c.k==='no'&&SG.PREFIX[m.id]?SG.nextNo(db,m.id):c.t==='date'&&c.k!=='arrival'?day(0):'');
  if(c.t==='select'){var o=typeof c.o==='function'?c.o(db):c.o;if(v&&o.indexOf(v)<0)o=o.concat(v);return '<label>'+c.l+'<select name="'+c.k+'"'+need(c.k)+'>'+o.map(function(x){return '<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></label>'}
  return '<label>'+c.l+'<input'+need(c.k)+' name="'+c.k+'" type="'+c.t+'" step="any" value="'+esc(v)+'"></label>'}).join('')+
  (isUser?'<label>كلمة المرور'+(row?' (اتركها فارغة بدون تغيير)':' (٨ خانات على الأقل)')+'<input name="password" type="password" autocomplete="new-password" dir="ltr"></label>':'')+
  (m.id==='bookings'?'<label style="grid-column:1/-1">اترك المبلغ فارغًا ليُحسب تلقائيًا من جدول الأسعار</label>':'')+
  '<div class="err" role="alert" style="grid-column:1/-1"></div><div class="acts"><button class="pri">حفظ</button><button type="button" data-close>إلغاء</button></div></form>';
 var f=d.querySelector('form'),err=f.querySelector('.err'),ver=row&&row._v;
 f.querySelector('[data-close]').onclick=function(){d.close()};
 f.onsubmit=function(e){e.preventDefault();
  var missing=Array.prototype.filter.call(f.querySelectorAll('[required]'),function(el){return !el.value.trim()})[0];
  if(missing){err.textContent='أكمل الحقول المطلوبة';missing.focus();return}
  var o={};m.cols.forEach(function(c){var el=f.querySelector('[name="'+c.k+'"]');if(el)o[c.k]=c.t==='number'&&el.value!==''?+el.value:el.value});
  if(SERVER){if(isUser)o.password=f.password.value;var b=f.querySelector('button.pri');b.disabled=true;
   api(row?'PUT':'POST','rec/'+m.id+(row?'/'+row._id:''),{data:o,ver:ver}).then(function(){d.close();return refresh(true)}).catch(function(x){err.textContent=x.message;b.disabled=false});return}
  if(m.id==='bookings'){if(!o.status)o.status='جديد';if(!o.source)o.source='المكتب';if(o.amount==='')o.amount=SG.price(db,o.worker,o.type,o.hours)}
  if(row)Object.assign(find(m.id,row._id)||row,o);else add(m.id,o);save();d.close();render()};
 d.showModal()}
function csv(m){var t=[m.cols.map(function(c){return c.l})].concat(db[m.id].map(function(r){return m.cols.map(function(c){var v=String(r[c.k]==null?'':r[c.k]);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return v})}));
 var s='﻿'+t.map(function(r){return r.map(function(v){return '"'+v.replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/csv;charset=utf-8'}));a.download=m.id+'.csv';a.click()}

/* ---- الأحداث ---- */
document.addEventListener('click',function(e){if(e.target.id==='menu'){$('#side').classList.toggle('open');return}
 var el=e.target.closest('[data-act]');if(!el)return;var a=el.getAttribute('data-act'),id=+el.getAttribute('data-id'),t=cur==='home'?'bookings':cur;
 if(a==='add')openForm(M[t]);else if(a==='edit')openForm(M[t],find(t,id));
 else if(a==='del'){if(!confirm('تأكيد الحذف؟'))return;if(SERVER)act('DELETE','rec/'+t+'/'+id);else{db[t]=db[t].filter(function(r){return r._id!==id});save();render()}}
 else if(a==='next'||a==='cancel'){if(a==='cancel'&&!confirm('تأكيد إلغاء الحجز؟'))return;var b=find('bookings',id);
  if(SERVER){el.disabled=true;act('POST','bookings/'+id+'/'+a,{ver:b._v});return}
  if(a==='cancel')b.status='ملغي';else{var x=SG.advance(db,b,add,function(){});if(x)alert(x)}save();render()}
 else if(a==='paid'){var p=find('bookings',id);if(!confirm('تأكدت من وصول المبلغ في حساب الشركة للحجز '+p.no+'؟'))return;
  if(SERVER){el.disabled=true;act('POST','bookings/'+id+'/paid',{ver:p._v});return}
  SG.markPaid(db,p,function(){});save();render()}
 else if(a==='tab'){flt=id?SG.MST.concat(SG.RCV)[id-1]:'';render()}
 else if(a==='rcv')openReceive(id);
 else if(a==='receipt')openReceipt(find('mediation',id));
 else if(a==='stage'){var c=find('mediation',id),nx=SG.MST[SG.MST.indexOf(c.status||SG.MST[0])+1];if(!nx||!confirm('نقل العقد '+c.no+' إلى «'+nx+'»؟'))return;
  if(SERVER){var o={};M.mediation.cols.forEach(function(k){o[k.k]=c[k.k]});o.status=nx;if(nx===SG.MST[SG.MST.length-1]&&!o.arrival)o.arrival=day(0);el.disabled=true;act('PUT','rec/mediation/'+id,{data:o,ver:c._v});return}
  c.status=nx;if(nx===SG.MST[SG.MST.length-1]&&!c.arrival)c.arrival=day(0);save();render()}
 else if(a==='wa')openSend(find('ads',id));
 else if(a==='csv')csv(M[t]);else if(a==='print')window.print();
 else if(a==='saveterms'){var tx=$('#terms').value;if(SERVER)api('POST','terms',{terms:tx}).then(function(){alert('تم الحفظ');return refresh(true)}).catch(function(x){alert(x.message)});else{db.terms=tx;save();alert('تم الحفظ')}}
 else if(a==='saveset'){var s={};document.querySelectorAll('[data-set]').forEach(function(i){s[i.getAttribute('data-set')]=i.value});
  if(SERVER)api('POST','settings',s).then(function(){alert('تم الحفظ');return refresh(true)}).catch(function(x){alert(x.message)});else{Object.assign(db.settings,s);save();alert('تم الحفظ')}}
 else if(a==='logout'){api('POST','logout').then(function(){location.hash='';showAuth(false,false)}).catch(function(x){alert(x.message)})}
 else if(a==='reset'){if(confirm('سيتم مسح تعديلاتك التجريبية. متابعة؟')){db=fresh();save();render()}}});
document.addEventListener('submit',function(e){var f=e.target,kind=f.getAttribute('data-auth');if(!kind)return;e.preventDefault();
 var o={login:f.login.value,password:f.password.value},b=f.querySelector('button');if(kind==='setup'){o.name=f.elements.name.value;o.demo=f.demo.checked;if(f.setupKey)o.setupKey=f.setupKey.value}
 b.disabled=true;api('POST',kind,o).then(function(){return refresh(true)}).catch(function(x){f.querySelector('.err').textContent=x.message;b.disabled=false})});
document.addEventListener('input',function(e){if(e.target.id==='q'){q=e.target.value;rowsBox().innerHTML=listRows(M[cur])}});
document.addEventListener('change',function(e){if(e.target.id==='flt'){flt=e.target.value;rowsBox().innerHTML=listRows(M[cur])}});
window.addEventListener('hashchange',route);

/* ---- التشغيل ---- */
function startDemo(){SERVER=false;load();ready=true;hideAuth();pullApp();route();
 window.addEventListener('storage',function(e){if(e.key===QUEUE){if(pullApp()&&!$('#dlg').open)render()}else if(e.key===KEY){load();if(!$('#dlg').open)render()}})}
function startServer(s){SERVER=true;
 if(s.me)refresh(true).catch(function(x){alert(x.message)});else showAuth(s.needSetup,s.canSetup,s.keySetup);
 setInterval(function(){if(ready&&!document.hidden)refresh(false).catch(function(){online(false)})},5000)}
function boot(){fetch('api/status',{credentials:'same-origin'}).then(function(r){if(r.status===404)return null;if(!r.ok)throw new Error(r.status);return r.json()})
.then(function(s){if(s&&s.server)startServer(s);else startDemo()})
/* عطل مؤقت: لا نعرض النسخة التجريبية مكان البيانات الحقيقية */
.catch(function(){var a=$('#auth');a.hidden=false;a.innerHTML='<div class="box"><p>تعذر الاتصال بالسيرفر، نعيد المحاولة…</p></div>';setTimeout(boot,3000)})}
boot();
})();
