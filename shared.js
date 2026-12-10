/* تعريفات الأقسام وقواعد العمل — نفس الملف يستخدمه المتصفح والسيرفر */
(function(root){
'use strict';
function pad(n){return (n<10?'0':'')+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function day(o){var d=new Date();d.setDate(d.getDate()+(o||0));return iso(d)}
var NATS=['الفلبين','إثيوبيا','كينيا','أوغندا','إندونيسيا'];
var BST=['جديد','مؤكد','في الطريق','جارية','مكتمل','ملغي'];
var TYPES=['بالساعة','أسبوع','شهر'];
/* مراحل عقد التوسط (استقدام عاملة للعميل من الخارج) */
var MST=['جديد','موافقة السفارة الأجنبية','الفحص المهني','موافقة مكتب الإرسال الخارجي','تم القبول من مكتب الإرسال الخارجي','موافقة وزارة العمل الأجنبية','تم القبول من وزارة العمل الأجنبية','تم الإرسال للسفارة السعودية','تم إصدار التأشيرة','وصل للمملكة العربية السعودية'];

/* لا تُختار يدويًا: العقد يوصلها بتأكيد كود الاستلام فقط */
var RCV='تم استلام العاملة';
function nowStamp(){var d=new Date();return iso(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())}

/* ---- تعريف الأقسام: [المفتاح، العنوان، النوع، الخيارات] ---- */
var M={};
function def(id,title,cols,rows){M[id]={id:id,title:title,cols:cols.map(function(c){return {k:c[0],l:c[1],t:c[2]||'text',o:c[3]}}),seed:rows}}
function names(t){return function(db){return [''].concat(db[t].map(function(r){return r.name}))}}

def('bookings','الطلبات والحجوزات',[['no','رقم الحجز'],['status','الحالة','select',BST],['customer','العميل','select',names('customers')],['worker','العاملة','select',names('workers')],['type','نوع الحجز','select',TYPES],['date','التاريخ','date'],['time','الوقت'],['hours','عدد الساعات','number'],['driver','السائق','select',names('drivers')],['address','العنوان'],['phone','جوال العميل'],['note','ملاحظات'],['amount','المبلغ قبل الضريبة','number'],['source','المصدر','select',['المكتب','تطبيق العميل']],['paid','الدفع','select',['','أرسل التحويل','مدفوع']]],
[['BK-1001','مؤكد','عميل تجريبي 1','ماريا سانتوس','بالساعة',day(0),'9:00 ص',4,'سائق تجريبي 1','حي الجال','0500000001','',120,'المكتب',''],
 ['BK-1002','جديد','عميل تجريبي 2','هيلين تسفاي','بالساعة',day(0),'2:00 م',5,'','حي شهار','0500000002','',125,'المكتب','أرسل التحويل'],
 ['BK-1003','مؤكد','عميل تجريبي 3','غريس واينجي','شهر',day(2),'',0,'سائق تجريبي 2','حي الحوية','0500000003','',2800,'المكتب','']]);
def('customers','العملاء',[['name','اسم العميل'],['phone','الجوال'],['city','المدينة'],['address','العنوان'],['notes','ملاحظات'],['nid','رقم الهوية الوطنية']],
[['عميل تجريبي 1','0500000001','الطائف','حي الجال','','1000000001'],['عميل تجريبي 2','0500000002','الطائف','حي شهار','','1000000002'],['عميل تجريبي 3','0500000003','الطائف','حي الحوية','','1000000003']]);
def('contracts','العقود',[['no','رقم العقد'],['customer','العميل','select',names('customers')],['worker','العاملة','select',names('workers')],['type','المدة','select',TYPES],['start','البداية','date'],['end','النهاية','date'],['status','الحالة','select',['بانتظار التوقيع','ساري','منتهي','ملغي']]],
[['CT-2001','عميل تجريبي 3','غريس واينجي','شهر',day(2),day(31),'ساري']]);
def('mediation','عقود التوسط',[['no','رقم العقد'],['status','المرحلة','select',MST],['customer','العميل','select',names('customers')],['office','المكتب الخارجي','select',names('offices')],['nat','الجنسية','select',NATS],['job','المهنة','select',names('jobs')],['maid','اسم المرشحة'],['visa','رقم التأشيرة'],['amount','قيمة العقد','number'],['date','تاريخ العقد','date'],['notes','ملاحظات'],['passport','رقم جواز العاملة'],['arrival','تاريخ الوصول','date']],
[['MD-5001','موافقة السفارة الأجنبية','عميل تجريبي 1','مكتب تجريبي','الفلبين','عاملة منزلية','مرشحة تجريبية','—',9000,day(-5),'','',''],
 ['MD-5002','وصل للمملكة العربية السعودية','عميل تجريبي 2','مكتب تجريبي','إثيوبيا','عاملة منزلية','مرشحة تجريبية ٢','—',7500,day(-60),'','X0000002',day(-1)]]);
def('ads','الإعلانات',[['title','عنوان الإعلان'],['text','نص الإعلان'],['status','الحالة','select',['منشور','متوقف']],['date','يبدأ من','date'],['end','ينتهي في','date']],
[['عرض تجريبي','عرض تجريبي على الإقامة الشهرية.','منشور',day(0),day(7)]]);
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


var PREFIX={bookings:['BK-',1000],invoices:['INV-',3000],contracts:['CT-',2000],mediation:['MD-',5000],recruit:['RC-',0]};
var TERMS='١. العاملة تابعة للشركة ومكفولة منها، ولا يجوز تشغيلها خارج العنوان المتفق عليه.\n٢. الشركة مسؤولة عن توصيل العاملة وإعادتها.\n٣. في عقود الإقامة يوفر العميل غرفة مستقلة وإعاشة ويوم راحة أسبوعي.\n٤. الإلغاء مجاني قبل الموعد بـ 12 ساعة.';
var SETTINGS={name:'شركة البوابة الاجتماعية للاستقدام',cr:'',vatNo:'',vat:15,phone:'',minHours:4,cancelHours:12,cities:'الطائف',bankName:'',bankHolder:'',iban:'',hourOn:'متوقف',weekOn:'متوقف',monthOn:'مفعل'};
/* أنواع الحجز المفتوحة للعميل في التطبيق (المكتب يقدر يسجّل أي نوع) */
var TYPE_KEY={'بالساعة':'hourOn','أسبوع':'weekOn','شهر':'monthOn'};
function openTypes(s){return TYPES.filter(function(t){return s[TYPE_KEY[t]]==='مفعل'})}
var SLOTS=['9:00 ص','11:00 ص','1:00 م','3:00 م','5:00 م','7:00 م'];
/* الأقسام التي تبدأ بها قاعدة بيانات جديدة حتى لو بدون بيانات تجريبية */
var LOOKUPS=['packages','prices','grades','families','jobs','reasons','services','doctypes','languages','roles','branches'];
function seedRows(id){return M[id].seed.map(function(r){var o={};M[id].cols.forEach(function(c,i){o[c.k]=r[i]});return o})}
function nextNo(db,t){var p=PREFIX[t],m=p[1];db[t].forEach(function(r){var n=parseInt(String(r.no||'').replace(/\D/g,''),10);if(n>m)m=n});return p[0]+(m+1)}
function price(db,worker,type,hours){var w=db.workers.filter(function(x){return x.name===worker})[0];if(!w)return 0;var p=db.prices.filter(function(x){return x.nat===w.nat})[0];if(!p)return 0;return type==='بالساعة'?(+p.hour||0)*(+hours||0):type==='أسبوع'?+p.week||0:+p.month||0}
function endOf(b){var n=b.type==='شهر'?29:b.type==='أسبوع'?6:0;var d=new Date(b.date+'T12:00:00');if(isNaN(d))return b.date;d.setDate(d.getDate()+n);return iso(d)}
/* وقت مثل «9:00 ص» إلى ساعة من ٠ إلى ٢٣ */
function hourOf(t){var m=/^\s*(\d{1,2})(?::(\d{2}))?\s*([صم])?/.exec(String(t||''));if(!m)return null;var h=+m[1];if(m[3]){h=h%12;if(m[3]==='م')h+=12}return h+(+m[2]||0)/60}
function clash(x,y){if(x.worker!==y.worker||x.date>endOf(y)||y.date>endOf(x))return false;
 if(x.type==='بالساعة'&&y.type==='بالساعة'){var a=hourOf(x.time),b=hourOf(y.time);if(a===null||b===null)return true;return a<b+(+y.hours||1)&&b<a+(+x.hours||1)}return true}
function active(b){return b.status!=='ملغي'&&b.status!=='مكتمل'&&!!b.worker}
function conflicts(db){var out=[],a=db.bookings.filter(active);
 for(var i=0;i<a.length;i++)for(var j=i+1;j<a.length;j++)if(clash(a[i],a[j]))out.push(a[i].worker+' محجوزة مرتين: '+a[i].no+' و '+a[j].no);return out}
/* المكتب تأكد من وصول التحويل: يتعلّم الحجز وفاتورته مدفوعين */
function markPaid(db,b,touch){b.paid='مدفوع';touch('bookings',b);db.invoices.forEach(function(v){if(v.booking===b.no&&v.status!=='مدفوعة'){v.status='مدفوعة';v.pay='تحويل';touch('invoices',v)}})}
/* ينقل الحجز للمرحلة التالية. add(قسم, سجل) و touch(قسم, سجل) يحفظان التغيير. يرجّع رسالة خطأ أو '' */
function advance(db,b,add,touch){var i=BST.indexOf(b.status),n=BST[i+1];
 if(i<0||i>=4)return 'لا يمكن تغيير حالة هذا الحجز';
 if(n==='في الطريق'&&!b.driver)return 'اختر السائق أولًا من زر «تعديل» في «الطلبات والحجوزات»';
 b.status=n;touch('bookings',b);var w=db.workers.filter(function(x){return x.name===b.worker})[0];
 if(w&&(n==='جارية'||n==='مكتمل')){w.status=n==='جارية'?'في خدمة':'متاحة';touch('workers',w)}
 if(n==='في الطريق')add('trips',{date:b.date,time:b.time,driver:b.driver,worker:b.worker,kind:'توصيل',address:b.address||(db.customers.filter(function(c){return c.name===b.customer})[0]||{}).address||'',status:'في الطريق'});
 if(n==='جارية')db.trips.forEach(function(t){if(t.worker===b.worker&&t.date===b.date&&t.status==='في الطريق'){t.status='تمت';touch('trips',t)}});
 if(n==='مكتمل'&&!db.invoices.some(function(v){return v.booking===b.no}))add('invoices',{no:nextNo(db,'invoices'),date:day(0),customer:b.customer,booking:b.no,amount:b.amount,pay:b.paid==='مدفوع'?'تحويل':'نقدي',status:b.paid==='مدفوع'?'مدفوعة':'غير مدفوعة'});
 return ''}
var SG={M:M,NATS:NATS,BST:BST,MST:MST,RCV:RCV,nowStamp:nowStamp,TYPES:TYPES,PREFIX:PREFIX,TERMS:TERMS,SETTINGS:SETTINGS,SLOTS:SLOTS,LOOKUPS:LOOKUPS,pad:pad,iso:iso,day:day,seedRows:seedRows,nextNo:nextNo,price:price,endOf:endOf,hourOf:hourOf,clash:clash,active:active,conflicts:conflicts,advance:advance,markPaid:markPaid,openTypes:openTypes};
if(typeof module!=='undefined'&&module.exports)module.exports=SG;else root.SG=SG;
})(this);
