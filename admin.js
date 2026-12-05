/* لوحة تحكم الشركة — نموذج تجريبي. البيانات محفوظة في متصفح هذا الجهاز فقط. */
(function(){
'use strict';
var KEY='sg_admin_v1', QUEUE='sg_app_bookings';
function pad(n){return (n<10?'0':'')+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function day(o){var d=new Date();d.setDate(d.getDate()+(o||0));return iso(d)}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return (Math.round((+n||0)*100)/100).toLocaleString('en-US')+' ر.س'}
var NATS=['الفلبين','إثيوبيا','كينيا','أوغندا','إندونيسيا'];
var BST=['جديد','مؤكد','في الطريق','جارية','مكتمل','ملغي'];
var TYPES=['بالساعة','أسبوع','شهر'];

/* ---- تعريف الأقسام: [المفتاح، العنوان، النوع، الخيارات] ---- */
var M={};
function def(id,title,cols,rows){M[id]={id:id,title:title,cols:cols.map(function(c){return {k:c[0],l:c[1],t:c[2]||'text',o:c[3]}}),seed:rows}}
function names(t){return function(){return [''].concat(db[t].map(function(r){return r.name}))}}

def('bookings','الطلبات والحجوزات',[['no','رقم الحجز'],['status','الحالة','select',BST],['customer','العميل','select',names('customers')],['worker','العاملة','select',names('workers')],['type','نوع الحجز','select',TYPES],['date','التاريخ','date'],['time','الوقت'],['hours','عدد الساعات','number'],['driver','السائق','select',names('drivers')],['amount','المبلغ قبل الضريبة','number'],['source','المصدر','select',['المكتب','تطبيق العميل']]],
[['BK-1001','مؤكد','عميل تجريبي 1','ماريا سانتوس','بالساعة',day(0),'9:00 ص',4,'سائق تجريبي 1',120,'المكتب'],
 ['BK-1002','جديد','عميل تجريبي 2','هيلين تسفاي','بالساعة',day(0),'2:00 م',5,'',125,'المكتب'],
 ['BK-1003','مؤكد','عميل تجريبي 3','غريس واينجي','شهر',day(2),'',0,'سائق تجريبي 2',2800,'المكتب']]);
def('customers','العملاء',[['name','اسم العميل'],['phone','الجوال'],['city','المدينة'],['address','العنوان'],['notes','ملاحظات']],
[['عميل تجريبي 1','0500000001','الطائف','حي الجال',''],['عميل تجريبي 2','0500000002','الطائف','حي شهار',''],['عميل تجريبي 3','0500000003','الطائف','حي الحوية','']]);
def('contracts','العقود',[['no','رقم العقد'],['customer','العميل','select',names('customers')],['worker','العاملة','select',names('workers')],['type','المدة','select',TYPES],['start','البداية','date'],['end','النهاية','date'],['status','الحالة','select',['بانتظار التوقيع','ساري','منتهي','ملغي']]],
[['CT-2001','عميل تجريبي 3','غريس واينجي','شهر',day(2),day(31),'ساري']]);
def('packages','الباقات ومدة الخدمة',[['name','اسم الباقة'],['type','المدة','select',TYPES],['visits','عدد الزيارات','number'],['hours','ساعات الزيارة','number'],['active','الحالة','select',['مفعلة','متوقفة']]],
[['زيارة مفردة','بالساعة',1,4,'مفعلة'],['باقة 4 زيارات','بالساعة',4,4,'مفعلة'],['إقامة أسبوع','أسبوع',1,0,'مفعلة'],['إقامة شهر','شهر',1,0,'مفعلة']]);
def('prices','أسعار الخدمات حسب الجنسية',[['nat','الجنسية','select',NATS],['hour','سعر الساعة','number'],['week','سعر الأسبوع','number'],['month','سعر الشهر','number']],
[['الفلبين',30,900,3200],['إثيوبيا',25,750,2700],['كينيا',25,750,2800],['أوغندا',22,700,2500],['إندونيسيا',32,950,3400]]);
def('coupons','أكواد الخصم',[['code','الكود'],['percent','نسبة الخصم %','number'],['end','ينتهي في','date']],[['TEST10',10,day(30)]]);

def('workers','العمال',[['name','الاسم'],['nat','الجنسية','select',NATS],['job','المهنة','select',names('jobs')],['iqama','رقم الإقامة'],['iqamaEnd','انتهاء الإقامة','date'],['house','السكن','select',names('housing')],['status','الحالة','select',['متاحة','في خدمة','إجازة','موقوفة']]],
[['ماريا سانتوس','الفلبين','عاملة منزلية','—',day(200),'سكن 1','متاحة'],['هيلين تسفاي','إثيوبيا','عاملة منزلية','—',day(20),'سكن 1','متاحة'],['غريس واينجي','كينيا','طباخة','—',day(340),'سكن 2','متاحة'],['جويس ريفيرا','الفلبين','مربية أطفال','—',day(90),'سكن 2','إجازة']]);
def('employees','الموظفين',[['name','الاسم'],['job','الوظيفة','select',names('jobs')],['grade','الدرجة','select',names('grades')],['phone','الجوال'],['salary','الراتب','number'],['start','تاريخ المباشرة','date']],[['موظف تجريبي','موظف مبيعات','الثانية','0500000010',5000,day(-300)]]);
def('grades','الدرجات الوظيفية',[['name','الدرجة'],['min','أدنى راتب','number'],['max','أعلى راتب','number']],[['الأولى',8000,12000],['الثانية',4000,8000],['الثالثة',1500,4000]]);
def('families','عائلات الوظائف',[['name','العائلة'],['desc','الوصف']],[['خدمات منزلية','العمالة المنزلية'],['إدارة','الوظائف المكتبية'],['نقل','السائقون']]);
def('jobs','الوظائف',[['name','الوظيفة'],['family','العائلة','select',names('families')]],[['عاملة منزلية','خدمات منزلية'],['طباخة','خدمات منزلية'],['مربية أطفال','خدمات منزلية'],['موظف مبيعات','إدارة'],['سائق','نقل']]);
def('reasons','أسباب تغير العمال',[['name','السبب'],['type','التصنيف','select',['استبدال','إيقاف','مغادرة']]],[['طلب العميل','استبدال'],['ظرف صحي','إيقاف'],['انتهاء العقد','مغادرة']]);
def('hiring','مصروفات التوظيف',[['date','التاريخ','date'],['worker','العامل','select',names('workers')],['item','البند'],['amount','المبلغ','number']],[[day(-10),'ماريا سانتوس','تجديد إقامة',650]]);

def('offices','المكاتب الخارجية',[['name','المكتب'],['country','الدولة','select',NATS],['contact','المسؤول'],['phone','الهاتف']],[['مكتب تجريبي','الفلبين','—','—']]);
def('candidates','المرشحون من الخارج',[['name','الاسم'],['office','المكتب','select',names('offices')],['nat','الجنسية','select',NATS],['job','المهنة','select',names('jobs')],['stage','المرحلة','select',['ترشيح','مقابلة','موافقة','تأشيرة','وصل']]],[['مرشحة تجريبية','مكتب تجريبي','الفلبين','عاملة منزلية','مقابلة']]);
def('recruit','إدارة استقدام العمالة',[['no','رقم الطلب'],['candidate','المرشح','select',names('candidates')],['visa','رقم التأشيرة'],['cost','التكلفة','number'],['eta','الوصول المتوقع','date'],['stage','المرحلة','select',['طلب','تأشيرة','فحص طبي','تذكرة','وصل','مكتمل']]],[['RC-1','مرشحة تجريبية','—',9000,day(45),'تأشيرة']]);

def('services','الخدمات',[['name','الخدمة'],['desc','الوصف'],['active','الحالة','select',['مفعلة','متوقفة']]],[['تنظيف','تنظيف منزلي','مفعلة'],['طبخ','طبخ منزلي','مفعلة'],['رعاية أطفال','','مفعلة'],['رعاية كبار السن','','مفعلة']]);
def('housing','الإيواء',[['name','السكن'],['address','العنوان'],['capacity','السعة','number'],['supervisor','المشرفة']],[['سكن 1','الطائف',12,'—'],['سكن 2','الطائف',8,'—']]);
def('catering','الإعاشة',[['date','التاريخ','date'],['house','السكن','select',names('housing')],['meals','عدد الوجبات','number'],['supplier','المورد'],['amount','التكلفة','number']],[[day(0),'سكن 1',24,'مورد تجريبي',360]]);
def('trips','المواصلات والرحلات',[['date','التاريخ','date'],['time','الوقت'],['driver','السائق','select',names('drivers')],['worker','العاملة','select',names('workers')],['kind','النوع','select',['توصيل','إرجاع']],['address','العنوان'],['status','الحالة','select',['مجدولة','في الطريق','تمت']]],[[day(0),'8:30 ص','سائق تجريبي 1','ماريا سانتوس','توصيل','حي الجال','مجدولة']]);
def('drivers','السائقون والمركبات',[['name','السائق'],['phone','الجوال'],['car','المركبة'],['plate','اللوحة'],['licenseEnd','انتهاء الرخصة','date']],[['سائق تجريبي 1','0500000020','سيارة 1','—',day(150)],['سائق تجريبي 2','0500000021','سيارة 2','—',day(25)]]);
def('doctypes','تصنيفات الوثائق',[['name','التصنيف'],['alert','التنبيه قبل (يوم)','number']],[['إقامة',30],['جواز سفر',90],['شهادة صحية',30],['رخصة قيادة',30]]);
def('languages','اللغات',[['name','اللغة'],['code','الرمز']],[['العربية','ar'],['English','en'],['Filipino','tl'],['አማርኛ','am']]);

def('invoices','الفواتير',[['no','رقم الفاتورة'],['date','التاريخ','date'],['customer','العميل','select',names('customers')],['booking','الحجز'],['amount','المبلغ قبل الضريبة','number'],['pay','طريقة الدفع','select',['مدى','Apple Pay','تابي/تمارا','نقدي','تحويل']],['status','الحالة','select',['مدفوعة','غير مدفوعة']]],[['INV-3001',day(0),'عميل تجريبي 1','BK-1001',120,'مدى','مدفوعة']]);
def('expenses','المصروفات',[['date','التاريخ','date'],['item','البند'],['category','التصنيف','select',['رواتب','سكن','إعاشة','مواصلات','رسوم حكومية','أخرى']],['amount','المبلغ','number']],[[day(-1),'وقود','مواصلات',200]]);

def('users','المستخدمين',[['name','الاسم'],['login','اسم الدخول'],['role','الدور','select',names('roles')],['active','الحالة','select',['مفعل','موقوف']]],[['مدير النظام','admin','مدير','مفعل']]);
def('roles','الأدوار والصلاحيات',[['name','الدور'],['perms','الصلاحيات']],[['مدير','كل الأقسام'],['مبيعات','العملاء والحجوزات والعقود'],['محاسب','المالية'],['تشغيل','الجدول والمواصلات والإيواء']]);
def('branches','الفروع',[['name','الفرع'],['city','المدينة'],['phone','الهاتف']],[['الفرع الرئيسي','الطائف','—']]);
def('complaints','شكاوى العملاء',[['date','التاريخ','date'],['customer','العميل','select',names('customers')],['booking','الحجز'],['text','الشكوى'],['owner','المسؤول','select',names('employees')],['status','الحالة','select',['مفتوحة','قيد المعالجة','مغلقة']]],[[day(-1),'عميل تجريبي 2','BK-1002','تأخر الوصول','','مفتوحة']]);

var MENU=[['','home','الرئيسية'],['','notices','الإشعارات'],
['الإدارة',['users','roles','branches']],
['المالية',['invoices','expenses','finreport']],
['الموارد البشرية',['grades','families','employees','jobs','workers','reasons','hiring']],
['التوظيف الدولي',['offices','candidates']],
['التشغيل',['schedule','services','housing','catering','trips','drivers','doctypes','languages']],
['المبيعات',['customers','bookings','contracts','packages','prices','coupons']],
['','recruit','إدارة استقدام العمالة'],['','terms','الشروط والأحكام'],['','settings','الإعدادات'],['','complaints','شكاوى العملاء']];
var CUSTOM={home:'الرئيسية',notices:'الإشعارات',finreport:'التقرير المالي',schedule:'جدول العاملات',terms:'الشروط والأحكام',settings:'الإعدادات'};
function titleOf(id){return CUSTOM[id]||(M[id]&&M[id].title)||id}

/* ---- التخزين ---- */
var db;
function fresh(){var d={nid:1000,settings:{name:'شركة البوابة الاجتماعية للاستقدام',cr:'',vatNo:'',vat:15,phone:'',minHours:4,cancelHours:12,cities:'الطائف'},
 terms:'١. العاملة تابعة للشركة ومكفولة منها، ولا يجوز تشغيلها خارج العنوان المتفق عليه.\n٢. الشركة مسؤولة عن توصيل العاملة وإعادتها.\n٣. في عقود الإقامة يوفر العميل غرفة مستقلة وإعاشة ويوم راحة أسبوعي.\n٤. الإلغاء مجاني قبل الموعد بـ 12 ساعة.'};
 Object.keys(M).forEach(function(id){d[id]=M[id].seed.map(function(r){var o={_id:++d.nid};M[id].cols.forEach(function(c,i){o[c.k]=r[i]});return o})});return d}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
function load(){try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){db=null}if(!db){db=fresh();save()}}
function nextNo(t,p,start){var m=start;db[t].forEach(function(r){var n=parseInt(String(r.no||'').replace(/\D/g,''),10);if(n>m)m=n});return p+(m+1)}
function price(worker,type,hours){var w=db.workers.filter(function(x){return x.name===worker})[0];if(!w)return 0;var p=db.prices.filter(function(x){return x.nat===w.nat})[0];if(!p)return 0;return type==='بالساعة'?(+p.hour||0)*(+hours||0):type==='أسبوع'?+p.week||0:+p.month||0}
function pullApp(){var q;try{q=JSON.parse(localStorage.getItem(QUEUE))||[]}catch(e){q=[]}if(!q.length)return 0;
 q.forEach(function(a){if(!db.customers.some(function(c){return c.name==='عميل التطبيق'}))db.customers.push({_id:++db.nid,name:'عميل التطبيق',phone:'0500000000',city:'الطائف',address:'حي الجال',notes:'حجز من تطبيق العميل'});
  db.bookings.unshift({_id:++db.nid,no:nextNo('bookings','BK-',1000),customer:'عميل التطبيق',worker:a.worker,type:a.type,date:a.date,time:a.time,hours:a.hours,driver:'',amount:price(a.worker,a.type,a.hours),status:'جديد',source:'تطبيق العميل'})});
 localStorage.removeItem(QUEUE);save();return q.length}

/* ---- مساعدات العرض ---- */
var $=function(s){return document.querySelector(s)};
var cur='home',q='',flt='';
function tag(v){var c={'جديد':'b','مؤكد':'y','في الطريق':'y','جارية':'y','مكتمل':'g','ملغي':'r','متاحة':'g','في خدمة':'y','موقوفة':'r','مدفوعة':'g','غير مدفوعة':'r','مفتوحة':'r','قيد المعالجة':'y','مغلقة':'g','ساري':'g','مفعلة':'g','مفعل':'g','تمت':'g'}[v];return c?'<span class="tag '+c+'">'+esc(v)+'</span>':esc(v)}
function table(head,rows){return rows.length?'<div class="scroll"><table><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا توجد بيانات</div>'}
function btn(act,id,label,cls){return '<button class="sm '+(cls||'')+'" data-act="'+act+'" data-id="'+id+'">'+label+'</button> '}
function endOf(b){var n=b.type==='شهر'?29:b.type==='أسبوع'?6:0;var d=new Date(b.date+'T12:00:00');if(isNaN(d))return b.date;d.setDate(d.getDate()+n);return iso(d)}
function conflicts(){var out=[],a=db.bookings.filter(function(b){return b.status!=='ملغي'&&b.status!=='مكتمل'&&b.worker});
 for(var i=0;i<a.length;i++)for(var j=i+1;j<a.length;j++){var x=a[i],y=a[j];
  if(x.worker!==y.worker||x.date>endOf(y)||y.date>endOf(x))continue;
  if(x.type==='بالساعة'&&y.type==='بالساعة'&&x.time!==y.time)continue;
  out.push(x.worker+' محجوزة مرتين: '+x.no+' و '+y.no)}return out}
function notices(){var n=[];db.bookings.filter(function(b){return b.status==='جديد'}).forEach(function(b){n.push(['حجز جديد',b.no+' · '+b.customer+' · '+b.source,'bookings'])});
 conflicts().forEach(function(c){n.push(['تعارض مواعيد',c,'schedule'])});
 var lim=day(30);db.workers.forEach(function(w){if(w.iqamaEnd&&w.iqamaEnd<=lim)n.push(['إقامة قاربت على الانتهاء',w.name+' · '+w.iqamaEnd,'workers'])});
 db.drivers.forEach(function(w){if(w.licenseEnd&&w.licenseEnd<=lim)n.push(['رخصة قاربت على الانتهاء',w.name+' · '+w.licenseEnd,'drivers'])});
 db.complaints.filter(function(c){return c.status!=='مغلقة'}).forEach(function(c){n.push(['شكوى لم تغلق',c.customer+' · '+c.text,'complaints'])});return n}
function sum(a,f){return a.reduce(function(s,r){return s+(+r[f]||0)},0)}

/* ---- الصفحات ---- */
function bookingActions(b){var h='',i=BST.indexOf(b.status);if(i>=0&&i<4)h+=btn('next',b._id,'← '+BST[i+1],'gold');if(i<4)h+=btn('cancel',b._id,'إلغاء','red');return h}
var PAGES={
home:function(){var t=day(0),today=db.bookings.filter(function(b){return b.date===t&&b.status!=='ملغي'});
 var k=[['حجوزات جديدة',db.bookings.filter(function(b){return b.status==='جديد'}).length,'bookings'],['حجوزات اليوم',today.length,'schedule'],['عاملات متاحات',db.workers.filter(function(w){return w.status==='متاحة'}).length,'workers'],['العملاء',db.customers.length,'customers'],['إيرادات الفواتير',money(sum(db.invoices,'amount')),'finreport'],['شكاوى مفتوحة',db.complaints.filter(function(c){return c.status!=='مغلقة'}).length,'complaints']];
 var fromApp=db.bookings.filter(function(b){return b.source==='تطبيق العميل'&&b.status==='جديد'});
 return '<div class="kpis">'+k.map(function(x){return '<a class="kpi" href="#'+x[2]+'"><span>'+x[0]+'</span><b>'+x[1]+'</b></a>'}).join('')+'</div>'+
 (fromApp.length?'<div class="card"><h3>📱 حجوزات جديدة من تطبيق العميل</h3>'+table(['الحجز','التاريخ','الوقت','العاملة','النوع','إجراء'],fromApp.map(function(b){return [esc(b.no),esc(b.date),esc(b.time)||'—',esc(b.worker),esc(b.type),bookingActions(b)]}))+'</div>':'')+
 '<div class="card"><h3>حجوزات اليوم</h3>'+table(['الحجز','الوقت','العميل','العاملة','السائق','الحالة','إجراء'],today.map(function(b){return [esc(b.no),esc(b.time),esc(b.customer),esc(b.worker),esc(b.driver)||'—',tag(b.status),bookingActions(b)]}))+'</div>'+
 '<div class="card"><h3>أحدث التنبيهات</h3>'+table(['النوع','التفاصيل'],notices().slice(0,6).map(function(n){return ['<a href="#'+n[2]+'">'+n[0]+'</a>',esc(n[1])]}))+'</div>'},
notices:function(){return '<div class="card">'+table(['النوع','التفاصيل','فتح'],notices().map(function(n){return [n[0],esc(n[1]),'<a href="#'+n[2]+'">عرض ‹</a>']}))+'</div>'},
schedule:function(){var days=[0,1,2,3,4,5,6].map(day);
 return conflicts().map(function(x){return '<div class="warn">⚠ '+esc(x)+'</div>'}).join('')+'<div class="card"><h3>إشغال العاملات خلال ٧ أيام</h3>'+table(['العاملة'].concat(days.map(function(d){return d.slice(5)})),db.workers.map(function(w){return [esc(w.name)].concat(days.map(function(d){
  var b=db.bookings.filter(function(b){return b.worker===w.name&&b.status!=='ملغي'&&d>=b.date&&d<=endOf(b)});
  return b.length?b.map(function(x){return '<span class="tag y">'+esc(x.type==='بالساعة'?x.time:'إقامة')+'</span>'}).join(' '):(w.status==='متاحة'||w.status==='في خدمة'?'<span class="tag g">فاضية</span>':tag(w.status))}))}))+'</div>'},
finreport:function(){var inv=sum(db.invoices,'amount'),vat=inv*(+db.settings.vat||0)/100,ex=sum(db.expenses,'amount'),hr=sum(db.hiring,'amount'),cat=sum(db.catering,'amount'),sal=sum(db.employees,'salary');
 var un=sum(db.invoices.filter(function(i){return i.status!=='مدفوعة'}),'amount');
 return '<div class="kpis">'+[['الإيرادات قبل الضريبة',money(inv)],['ضريبة المخرجات',money(vat)],['إجمالي المصروفات',money(ex+hr+cat)],['صافي (قبل الرواتب)',money(inv-ex-hr-cat)],['غير محصّل',money(un)]].map(function(x){return '<div class="kpi"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>'}).join('')+'</div><div class="card">'+table(['البند','المبلغ'],[['مصروفات عامة',money(ex)],['مصروفات التوظيف',money(hr)],['الإعاشة',money(cat)],['رواتب الموظفين الشهرية',money(sal)]])+'<div class="bar" style="margin-top:12px"><button data-act="print">طباعة</button></div></div>'},
terms:function(){return '<div class="card"><textarea id="terms" rows="12">'+esc(db.terms)+'</textarea><div class="bar" style="margin-top:12px"><button class="pri" data-act="saveterms">حفظ</button></div></div>'},
settings:function(){var s=db.settings,f=[['name','اسم الشركة'],['cr','السجل التجاري'],['vatNo','الرقم الضريبي'],['vat','نسبة الضريبة %'],['phone','هاتف الشركة'],['minHours','أقل عدد ساعات'],['cancelHours','الإلغاء المجاني قبل (ساعة)'],['cities','المدن المخدومة']];
 return '<div class="card"><div class="kpis">'+f.map(function(x){return '<label>'+x[1]+'<br><input style="width:100%" data-set="'+x[0]+'" value="'+esc(s[x[0]])+'"></label>'}).join('')+'</div><div class="bar"><button class="pri" data-act="saveset">حفظ</button><button class="red" data-act="reset">إرجاع البيانات التجريبية</button></div></div>'}
};
function listRows(m){var rows=db[m.id].filter(function(r){if(m.id==='bookings'&&flt&&r.status!==flt)return false;return !q||m.cols.some(function(c){return String(r[c.k]||'').indexOf(q)>-1})});
 var head=m.cols.map(function(c){return c.l});if(m.id==='invoices')head.push('الإجمالي بالضريبة');head.push('إجراءات');
 return table(head,rows.map(function(r){var cells=m.cols.map(function(c){return tag(r[c.k])});
  if(m.id==='invoices')cells.push('<b>'+money((+r.amount||0)*(1+(+db.settings.vat||0)/100))+'</b>');
  cells.push((m.id==='bookings'?bookingActions(r):'')+btn('edit',r._id,'تعديل')+btn('del',r._id,'حذف','red'));return cells}))}
function listPage(m){return (m.id==='bookings'?conflicts().map(function(x){return '<div class="warn">⚠ '+esc(x)+'</div>'}).join(''):'')+
 '<div class="card"><div class="bar"><button class="pri" data-act="add">+ إضافة</button><input id="q" placeholder="بحث…" value="'+esc(q)+'">'+
 (m.id==='bookings'?'<select id="flt"><option value="">كل الحالات</option>'+BST.map(function(s){return '<option'+(s===flt?' selected':'')+'>'+s+'</option>'}).join('')+'</select>':'')+
 '<button data-act="csv">تصدير Excel</button><button data-act="print">طباعة</button></div><div id="rows">'+listRows(m)+'</div></div>'}

function drawNav(){var nb=db.bookings.filter(function(b){return b.status==='جديد'}).length,nn=notices().length;
 function link(id,l){var c=id==='bookings'?nb:id==='notices'?nn:0;return '<a href="#'+id+'" class="'+(id===cur?'on':'')+'"><span>'+(l||titleOf(id))+'</span>'+(c?'<span class="count">'+c+'</span>':'')+'</a>'}
 $('#nav').innerHTML=MENU.map(function(g){if(!g[0])return link(g[1],g[2]);return '<details '+(g[1].indexOf(cur)>-1||g[0]==='المبيعات'?'open':'')+'><summary>'+g[0]+'</summary>'+g[1].map(function(i){return link(i)}).join('')+'</details>'}).join('')+'<a href="index.html" target="_blank"><span>📱 فتح تطبيق العميل</span></a>'}
function render(){$('#title').textContent=titleOf(cur);$('#view').innerHTML=PAGES[cur]?PAGES[cur]():listPage(M[cur]);drawNav()}
function route(){var h=location.hash.slice(1);cur=(PAGES.hasOwnProperty(h)||M.hasOwnProperty(h))?h:'home';q='';flt='';$('#side').classList.remove('open');render();window.scrollTo(0,0)}

/* ---- نموذج الإضافة والتعديل ---- */
var PREFIX={bookings:['BK-',1000],invoices:['INV-',3000],contracts:['CT-',2000],recruit:['RC-',0]};
function openForm(m,row){var d=$('#dlg');
 var need=function(k){return k==='name'||((m.id==='bookings'||m.id==='contracts')&&(k==='customer'||k==='worker'))?' required':''};
 d.innerHTML='<form method="dialog"><h3>'+(row?'تعديل':'إضافة')+' — '+m.title+'</h3>'+m.cols.map(function(c){var v=row?row[c.k]:(c.k==='no'&&PREFIX[m.id]?nextNo(m.id,PREFIX[m.id][0],PREFIX[m.id][1]):c.t==='date'?day(0):'');
  if(c.t==='select'){var o=typeof c.o==='function'?c.o():c.o;if(v&&o.indexOf(v)<0)o=o.concat(v);return '<label>'+c.l+'<select name="'+c.k+'"'+need(c.k)+'>'+o.map(function(x){return '<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></label>'}
  return '<label>'+c.l+'<input'+need(c.k)+' name="'+c.k+'" type="'+c.t+'" step="any" value="'+esc(v)+'"></label>'}).join('')+
  (m.id==='bookings'?'<label style="grid-column:1/-1">اترك المبلغ فارغًا ليُحسب تلقائيًا من جدول الأسعار</label>':'')+
  '<div class="acts"><button class="pri" value="ok">حفظ</button><button value="no" formnovalidate>إلغاء</button></div></form>';
 d.returnValue='';d.onclose=function(){if(d.returnValue!=='ok')return;var o=row?find(m.id,row._id)||row:{_id:++db.nid};m.cols.forEach(function(c){var el=d.querySelector('[name="'+c.k+'"]');o[c.k]=c.t==='number'&&el.value!==''?+el.value:el.value});
  if(m.id==='bookings'){if(!o.status)o.status='جديد';if(o.amount==='')o.amount=price(o.worker,o.type,o.hours)}
  if(!row)db[m.id].unshift(o);save();render()};d.showModal()}
function find(t,id){return db[t].filter(function(r){return r._id===id})[0]}
function advance(b){var n=BST[BST.indexOf(b.status)+1];
 if(n==='في الطريق'&&!b.driver){alert('اختر السائق أولًا من زر «تعديل» في «الطلبات والحجوزات»');return}
 b.status=n;var w=db.workers.filter(function(x){return x.name===b.worker})[0];
 if(w){if(n==='جارية')w.status='في خدمة';if(n==='مكتمل')w.status='متاحة'}
 if(n==='في الطريق')db.trips.unshift({_id:++db.nid,date:b.date,time:b.time,driver:b.driver,worker:b.worker,kind:'توصيل',address:(db.customers.filter(function(c){return c.name===b.customer})[0]||{}).address||'',status:'في الطريق'});
 if(n==='مكتمل'&&!db.invoices.some(function(v){return v.booking===b.no}))db.invoices.unshift({_id:++db.nid,no:nextNo('invoices','INV-',3000),date:day(0),customer:b.customer,booking:b.no,amount:b.amount,pay:'مدى',status:'غير مدفوعة'})}
function csv(m){var t=[m.cols.map(function(c){return c.l})].concat(db[m.id].map(function(r){return m.cols.map(function(c){var v=String(r[c.k]==null?'':r[c.k]);if(/^[=+\-@]/.test(v))v="'"+v;return v})}));
 var s='﻿'+t.map(function(r){return r.map(function(v){return '"'+v.replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/csv;charset=utf-8'}));a.download=m.id+'.csv';a.click()}

document.addEventListener('click',function(e){if(e.target.id==='menu'){$('#side').classList.toggle('open');return}
 var el=e.target.closest('[data-act]');if(!el)return;var a=el.getAttribute('data-act'),id=+el.getAttribute('data-id'),t=cur==='home'?'bookings':cur;
 if(a==='add')openForm(M[t]);else if(a==='edit')openForm(M[t],find(t,id));
 else if(a==='del'){if(confirm('تأكيد الحذف؟')){db[t]=db[t].filter(function(r){return r._id!==id});save();render()}}
 else if(a==='next'){advance(find('bookings',id));save();render()}
 else if(a==='cancel'){if(confirm('تأكيد إلغاء الحجز؟')){find('bookings',id).status='ملغي';save();render()}}
 else if(a==='csv')csv(M[t]);else if(a==='print')window.print();
 else if(a==='saveterms'){db.terms=$('#terms').value;save();alert('تم الحفظ')}
 else if(a==='saveset'){document.querySelectorAll('[data-set]').forEach(function(i){db.settings[i.getAttribute('data-set')]=i.value});save();alert('تم الحفظ')}
 else if(a==='reset'){if(confirm('سيتم مسح تعديلاتك التجريبية. متابعة؟')){db=fresh();save();render()}}});
document.addEventListener('input',function(e){if(e.target.id==='q'){q=e.target.value;$('#rows').innerHTML=listRows(M[cur])}});
document.addEventListener('change',function(e){if(e.target.id==='flt'){flt=e.target.value;$('#rows').innerHTML=listRows(M[cur])}});
window.addEventListener('storage',function(e){if(e.key===QUEUE){if(pullApp()&&!$('#dlg').open)render()}else if(e.key===KEY){load();if(!$('#dlg').open)render()}});
window.addEventListener('hashchange',route);
load();pullApp();route();
})();
