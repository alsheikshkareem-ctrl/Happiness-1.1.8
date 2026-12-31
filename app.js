import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=id=>document.getElementById(id),today=()=>new Date().toISOString().slice(0,10);
const DEFAULT={items:[],xp:0,world:[],profile:{name:'Player',goal:''},settings:{theme:'dark',lang:'ar'},reminder:{time:'20:00',enabled:false}};
let data=load(),filter='all',editId=null,toastTimer=null,scene,camera,renderer,raycaster,ground,objects=[],selected=null,mode='place',pending=null,activeCat='الكل',dragging=false,prev={x:0,y:0},clock=new THREE.Clock(),lastReminderDay='';
function load(){try{return {...DEFAULT,...JSON.parse(localStorage.getItem('happiness_118')||'{}')}}catch{return structuredClone(DEFAULT)}}
function save(){localStorage.setItem('happiness_118',JSON.stringify(data));refresh()}
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200)}
function xp(){return Math.max(0,Number(data.xp)||0)}
function level(){return Math.floor(xp()/100)+1}
function doneCount(){return data.items.filter(x=>x.doneDate===today()).length}
function refresh(){ if(typeof renderShop==='function')renderShop(); $('xpTop').textContent=xp()+' XP';$('homeXP').textContent=xp()+' XP';$('worldXP').textContent=xp()+' XP';$('shopBalance').textContent=xp()+' XP';$('homeLevel').textContent=level();$('homeDone').textContent=doneCount();$('sXP').textContent=xp();$('sDone').textContent=data.items.filter(x=>x.doneDate).length;$('sTotal').textContent=data.items.length;let rate=data.items.length?Math.round(data.items.filter(x=>x.doneDate===today()).length/data.items.length*100):0;$('sRate').textContent=rate+'%';$('progressBar').style.width=rate+'%';$('statsBar').style.width=rate+'%';$('progressText').textContent=rate+'%';renderItems();renderHome();renderChallenges();renderReports();$('profileName').value=data.profile.name||'';$('profileGoal').value=data.profile.goal||''}
function go(p){document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));$('page-'+p).classList.add('active');document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x.dataset.page===p));if(p==='world')resize3D()}
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
$('menuBtn').onclick=()=>$('sidebar').classList.toggle('open');
function openItem(id){editId=id||null;let x=data.items.find(z=>z.id===id);$('modalTitle').textContent=x?'تعديل العنصر':'إضافة عنصر';$('itemName').value=x?.name||'';$('itemType').value=x?.type||'habit';$('itemGoal').value=x?.goal||5;$('modal').classList.add('show')}
function closeModal(){$('modal').classList.remove('show')}
function saveItem(){let name=$('itemName').value.trim();if(!name)return notify('اكتب اسم العنصر');let type=$('itemType').value,goal=+$('itemGoal').value;if(editId){let x=data.items.find(z=>z.id===editId);if(x)Object.assign(x,{name,type,goal})}else data.items.push({id:crypto.randomUUID(),name,type,goal,doneDate:null,created:today()});closeModal();save();notify('تم حفظ العنصر')}
function toggleItem(id){let x=data.items.find(z=>z.id===id);if(!x)return;if(x.doneDate===today()){x.doneDate=null;notify('تم إلغاء الإنجاز')}else{x.doneDate=today();data.xp+=x.type==='habit'?10:15;notify('أحسنت! تمت إضافة XP')}save()}
function removeItem(id){if(!confirm('حذف هذا العنصر؟'))return;data.items=data.items.filter(x=>x.id!==id);save()}
function renderItems(){let arr=data.items.filter(x=>filter==='all'||(filter==='done'?!!x.doneDate:x.type===filter));$('taskList').innerHTML=arr.map(x=>`<div class="taskrow ${x.doneDate===today()?'done':''}"><button class="tick" onclick="toggleItem('${x.id}')">${x.doneDate===today()?'✓':'○'}</button><div class="name" title="${esc(x.name)}">${esc(x.name)} <small>${x.type==='habit'?'عادة':'مهمة'}</small></div><div class="taskactions"><button onclick="openItem('${x.id}')">✎</button><button onclick="removeItem('${x.id}')">×</button></div></div>`).join('');$('emptyTasks').style.display=arr.length?'none':'block'}
function renderHome(){$('homeList').innerHTML=data.items.slice(0,5).map(x=>`<div class="taskrow"><button class="tick" onclick="toggleItem('${x.id}')">${x.doneDate===today()?'✓':'○'}</button><div class="name">${esc(x.name)}</div><small>${x.type==='habit'?'عادة':'مهمة'}</small></div>`).join('')||'<p class="muted">أضف أول مهمة أو عادة.</p>'}
function renderChallenges(){$('challengeCards').innerHTML=[['إنجاز 3 عناصر','أكمل ثلاثة عناصر اليوم',data.items.filter(x=>x.doneDate===today()).length,3],['اجمع 100 XP','واصل إنجازك لتصل إلى 100 XP',xp(),100],['ابنِ عالمك','ضع 5 مجسمات في عالمك',data.world.length,5]].map(c=>`<article class="card"><h2>${c[0]}</h2><p class="muted">${c[1]}</p><b>${Math.min(c[2],c[3])} / ${c[3]}</b><div class="progress"><div style="width:${Math.min(100,c[2]/c[3]*100)}%"></div></div></article>`).join('')}
function renderReports(){$('reportContent').innerHTML=`<h2>تقريرك الحالي</h2><p>نقاط الخبرة: <b>${xp()} XP</b></p><p>المستوى: <b>${level()}</b></p><p>العناصر: <b>${data.items.length}</b></p><p>إنجازات اليوم: <b>${doneCount()}</b></p><p>مجسمات العالم: <b>${data.world.length}</b></p>`}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;renderItems()});
function saveProfile(){data.profile={name:$('profileName').value.trim()||'Player',goal:$('profileGoal').value.trim()};save();notify('تم حفظ الملف')}
function coach(){let n=data.items.filter(x=>x.doneDate===today()).length;$('coachAdvice').textContent=n>=3?'ممتاز! حافظ على هذا الإيقاع وخذ استراحة قصيرة.':n?'بداية جيدة. اختر مهمة صغيرة إضافية وأنجزها الآن.':'ابدأ بعنصر واحد سهل اليوم؛ الإنجاز الصغير يبني الاستمرارية.'}
function saveReminder(){data.reminder={time:$('reminderTime').value,enabled:true};save();notify('تم حفظ وقت التذكير')}
async function enableNotifications(){if(!('Notification'in window))return $('notifyStatus').textContent='هذا المتصفح لا يدعم الإشعارات';let p=await Notification.requestPermission();$('notifyStatus').textContent='حالة الإشعارات: '+p}
setInterval(()=>{if(data.reminder?.enabled&&('Notification'in window)&&Notification.permission==='granted'){let d=new Date(),key=today();if(d.toTimeString().slice(0,5)===data.reminder.time&&lastReminderDay!==key){new Notification('Happiness',{body:'حان وقت متابعة مهامك وعاداتك!'});lastReminderDay=key}}},20000);
function toggleTheme(){document.body.classList.toggle('light');data.settings.theme=document.body.classList.contains('light')?'light':'dark';save()}
function toggleLang(){let en=data.settings.lang!=='en';data.settings.lang=en?'en':'ar';document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';$('langBtn').textContent=en?'AR':'EN';document.querySelectorAll('[data-ar]').forEach(x=>x.textContent=en?x.dataset.en:x.dataset.ar);notify(en?'Language switched':'تم تغيير اللغة');save()}
$('langBtn').onclick=toggleLang;
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Happiness-backup.json';a.click();URL.revokeObjectURL(a.href)}
$('importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());data={...DEFAULT,...d};save();notify('تم استيراد النسخة')}catch{notify('ملف غير صالح')}};
function clearData(){if(confirm('سيتم حذف بيانات Happiness من هذا المتصفح. متأكد؟')){localStorage.removeItem('happiness_118');location.reload()}}
function duplicateSelected(){if(!selected)return;let c=selected.clone(true);c.position.x+=3;c.position.z+=3;scene.add(c);objects.push(c);saveWorld()}
function deleteSelected(){if(!selected)return;scene.remove(selected);objects=objects.filter(x=>x!==selected);selected=null;saveWorld();updateSelected()}
function updateSelected(){let i=selected?.userData.item;$('selectedName').textContent=i?.name||'لا يوجد مجسم محدد';$('selectedInfo').textContent=selected?'يمكنك تحريكه أو تدويره أو نسخه أو حذفه.':'حدد مجسماً من العالم للتعديل عليه.'}
const catalog=[
['شجرة','tree','طبيعة',30,'🌳'],['شجرة صنوبر','pine','طبيعة',35,'🌲'],['زهرة','flower','طبيعة',8,'🌷'],['صخرة','rock','طبيعة',12,'🪨'],['جبل','mountain','طبيعة',90,'⛰️'],['بحيرة','lake','طبيعة',110,'🏞️'],['غيوم','cloud','سماء',25,'☁️'],['شمس','sun','سماء',60,'☀️'],['قمر','moon','سماء',60,'🌙'],['نجوم','stars','سماء',40,'✨'],['بيت صغير','house','مبانٍ',160,'🏠'],['فيلا','villa','مبانٍ',350,'🏡'],['برج','tower','مبانٍ',260,'🏢'],['قلعة','castle','مبانٍ',600,'🏰'],['كوخ','cabin','مبانٍ',120,'🛖'],['طاحونة','windmill','مبانٍ',190,'🌬️'],['سيارة','car','مركبات',180,'🚙'],['شاحنة','truck','مركبات',230,'🚚'],['جسر','bridge','مبانٍ',140,'🌉'],['نافورة','fountain','ديكور',95,'⛲'],['مصباح شارع','lamp','ديكور',45,'💡'],['مقعد','bench','ديكور',35,'🪑'],['سياج','fence','ديكور',20,'🚧'],['لوحة شمسية','solar','ديكور',80,'🔆'],['طريق','road','أرضيات',70,'🛣️'],['عشب','grass','أرضيات',18,'🌱'],['رمل','sand','أرضيات',18,'🏖️'],['بلاط','tile','أرضيات',22,'🟫'],['بركة','pond','طبيعة',75,'💧'],['سور حجري','wall','مبانٍ',55,'🧱']
];
let categories=['الكل',...new Set(catalog.map(x=>x[2]))];
function renderShop(){ $('filters').innerHTML=categories.map(c=>`<button class="${activeCat===c?'primary':''}" data-cat="${c}">${c}</button>`).join('');$('filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{activeCat=b.dataset.cat;renderShop()});let q=$('shopSearch').value.toLowerCase();$('shopItems').innerHTML=catalog.filter(x=>(activeCat==='الكل'||x[2]===activeCat)&&(x[0].includes(q)||x[1].includes(q))).map(x=>`<div class="shopitem"><div class="emoji">${x[4]}</div><b>${x[0]}</b><small>${x[3]} XP</small><button onclick="buyModel('${x[1]}')" ${xp()<x[3]?'disabled':''}>شراء</button></div>`).join('')}
$('shopSearch').oninput=renderShop;
function buyModel(id){let item=catalog.find(x=>x[1]===id);if(!item||xp()<item[3])return notify('XP غير كافية');data.xp-=item[3];pending=item;mode='place';$('sceneHelp').textContent='تم الشراء: '+item[0]+' — اضغط على الأرض لتحديد مكانه.';save();notify('تم الشراء، اختر مكان البناء')}
function init3D(){const host=$('scene');scene=new THREE.Scene();scene.background=new THREE.Color(0x9dd8ef);scene.fog=new THREE.Fog(0x9dd8ef,110,250);camera=new THREE.PerspectiveCamera(55,host.clientWidth/host.clientHeight,.1,500);camera.position.set(48,45,55);renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);scene.add(new THREE.HemisphereLight(0xe5f8ff,0x566c45,2));let sun=new THREE.DirectionalLight(0xfff1d2,2.4);sun.position.set(-35,70,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),new THREE.MeshStandardMaterial({color:0x6eaa64,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.userData.ground=true;scene.add(ground);
let grid=new THREE.GridHelper(220,44,0x527b4c,0x7aa16c);grid.position.y=.03;scene.add(grid);
let water=new THREE.Mesh(new THREE.CircleGeometry(13,48),new THREE.MeshStandardMaterial({color:0x3e9fbe,roughness:.25,metalness:.1}));water.rotation.x=-Math.PI/2;water.position.set(-55,.08,45);scene.add(water);water.userData.decor=true;
raycaster=new THREE.Raycaster();resize3D();host.addEventListener('pointerdown',onDown);host.addEventListener('pointermove',onMove);host.addEventListener('pointerup',()=>dragging=false);host.addEventListener('wheel',e=>{camera.position.multiplyScalar(e.deltaY>0?1.08:.92);clampCamera()},{passive:true});loadWorld();animate()}
function resize3D(){if(!renderer)return;let h=$('scene');camera.aspect=h.clientWidth/h.clientHeight;camera.updateProjectionMatrix();renderer.setSize(h.clientWidth,h.clientHeight)}
let yaw=Math.PI/4,pitch=.7,dist=75,target=new THREE.Vector3(0,0,0);
function updateCamera(){camera.position.set(target.x+dist*Math.sin(yaw)*Math.cos(pitch),target.y+dist*Math.sin(pitch),target.z+dist*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(target)}
function clampCamera(){dist=Math.max(12,Math.min(170,camera.position.distanceTo(target)));camera.position.sub(target).normalize().multiplyScalar(dist).add(target)}
function onDown(e){if(e.button===2||e.shiftKey){dragging=true;prev={x:e.clientX,y:e.clientY};return}let r=renderer.domElement.getBoundingClientRect(),mouse=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(mouse,camera);if(mode==='move'&&selected){let groundHit=raycaster.intersectObject(ground);if(groundHit.length){selected.position.x=groundHit[0].point.x;selected.position.z=groundHit[0].point.z;saveWorld();return}}let hits=raycaster.intersectObjects(objects,true);if(mode==='place'&&pending){let hit=raycaster.intersectObject(ground);if(hit.length){let obj=makeModel(pending);obj.position.copy(hit[0].point);obj.position.y=0;scene.add(obj);objects.push(obj);pending=null;$('sceneHelp').textContent='تم وضع المجسم. اشترِ مجسماً آخر أو حدد الموجود.';saveWorld();updateSelected()}return}if(hits.length){let o=hits[0].object;while(o.parent&&o.parent!==scene)o=o.parent;selected=o;if(mode==='move'){let hit=raycaster.intersectObject(ground);if(hit.length){o.position.x=hit[0].point.x;o.position.z=hit[0].point.z;saveWorld()}}else if(mode==='rotate'){o.rotation.y+=Math.PI/4;saveWorld()}updateSelected()}else if(mode==='place')notify('اشترِ مجسماً أولاً')}
function onMove(e){if(!dragging)return;let dx=e.clientX-prev.x,dy=e.clientY-prev.y;prev={x:e.clientX,y:e.clientY};yaw-=dx*.008;pitch=Math.max(.15,Math.min(1.35,pitch+dy*.006));updateCamera()}
function makeModel(item){let g=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.82}),box=(x,y,z,c,px=0,py=0,pz=0)=>{let m=new THREE.Mesh(new THREE.BoxGeometry(x,y,z),mat(c));m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m},cyl=(r1,r2,h,c,px=0,py=0,pz=0)=>{let m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),mat(c));m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m},sphere=(r,c,px=0,py=0,pz=0)=>{let m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat(c));m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m};
switch(item[1]){
case'tree':cyl(.25,.45,3.5,0x765033,0,1.7,0);sphere(1.7,0x287b42,0,4,0);sphere(1.2,0x36964e,.8,3.6,.2);break;
case'pine':cyl(.22,.35,2.7,0x765033,0,1.3,0);for(let i=0;i<3;i++){let m=new THREE.Mesh(new THREE.ConeGeometry(1.7-i*.35,2.2,9),mat(0x17613b));m.position.y=2+i*1.1;g.add(m)}break;
case'flower':cyl(.06,.06,.7,0x3a8b3b,0,.35,0);for(let i=0;i<5;i++){let a=i*Math.PI*2/5;sphere(.18,0xff8cb4,Math.cos(a)*.25,.8,Math.sin(a)*.25)}sphere(.14,0xffd64f,0,.8,0);break;
case'rock':{let m=new THREE.Mesh(new THREE.DodecahedronGeometry(1.3,0),mat(0x777e7b));m.position.y=.9;m.scale.set(1.3,.8,1);g.add(m);break}
case'mountain':{let m=new THREE.Mesh(new THREE.ConeGeometry(7,11,7),mat(0x777c79));m.position.y=5.5;g.add(m);let cap=new THREE.Mesh(new THREE.ConeGeometry(2.2,3,7),mat(0xe8f0ec));cap.position.y=10;g.add(cap);break}
case'lake':{let m=new THREE.Mesh(new THREE.CircleGeometry(6,40),new THREE.MeshStandardMaterial({color:0x309cc4,roughness:.2}));m.rotation.x=-Math.PI/2;m.position.y=.1;g.add(m);break}
case'cloud':for(let i=0;i<5;i++)sphere(1.4,0xf5fbff,(i-2)*1.15,0.4+(i%2)*.35,0);g.position.y=15;break;
case'sun':sphere(2.4,0xffd34e,0,0,0);for(let i=0;i<10;i++){let a=i*Math.PI/5,ray=box(.18,1.1,.18,0xffe18a,Math.cos(a)*3.2,Math.sin(a)*3.2,0);ray.rotation.z=a}g.position.y=17;break;
case'moon':sphere(2.5,0xe9e4c6);sphere(2.25,0x9dd8ef,.9,.4,.2);g.position.y=15;break;
case'stars':for(let i=0;i<9;i++)sphere(.25,0xffef9c,(Math.random()-.5)*10,Math.random()*3,(Math.random()-.5)*10);g.position.y=13;break;
case'house':case'cabin':case'villa':{let size=item[1]==='villa'?1.5:item[1]==='cabin'?.8:1;box(7*size,4*size,6*size,item[1]==='cabin'?0x95663f:0xe4d4b7,0,2*size,0);let roof=new THREE.Mesh(new THREE.ConeGeometry(5.3*size,3*size,4),mat(0x8b4538));roof.rotation.y=Math.PI/4;roof.position.y=5.4*size;g.add(roof);box(1.2*size,2.3*size,.2,0x573c2c,0,1.1*size,3*size);box(1.2*size,1.1*size,.2,0x75b9d2,-2*size,2.5*size,3*size);break}
case'tower':cyl(2,2.5,12,0xb2b7ae,0,6,0);cyl(2.7,2.7,1.4,0x8a4e3d,0,12,0);break;
case'castle':for(let x of [-4,4])for(let z of [-4,4]){box(2,9,2,0xb9b8a9,x,4.5,z);cyl(1.5,1.5,2,0x784d43,x,10,z)}box(9,6,9,0xc8c3b3,0,3,0);break;
case'windmill':box(2,8,2,0xe9e0c9,0,4,0);cyl(1.1,1.1,.7,0x654a31,0,7,1.2);for(let i=0;i<4;i++){let a=i*Math.PI/2,b=box(.45,5,.25,0xf0e9d8,0,7,1.3);b.rotation.z=a}break;
case'car':box(6,1.5,3,0x2672a8,0,1.4,0);box(3,1.4,2.7,0x4d9ec4,0,2.8,0);for(let x of [-2,2])for(let z of [-1.7,1.7])cyl(.65,.65,.4,0x222222,x,.65,z).rotation.z=Math.PI/2;break;
case'truck':box(6,2,3,0xb7b9bb,0,1.5,0);box(2.3,2.5,2.8,0x397da1,2,2,0);for(let x of [-2,2])for(let z of [-1.7,1.7])cyl(.65,.65,.4,0x222222,x,.65,z).rotation.z=Math.PI/2;break;
case'bridge':box(15,.6,4,0x9a7049,0,2,0);for(let x=-7;x<=7;x+=3)box(.3,2,.3,0x65452f,x,3,0);break;
case'fountain':cyl(3,3,.7,0x9baeb0,0,.35,0);cyl(.45,.45,2,0x9baeb0,0,1.4,0);cyl(.12,.12,2,0x5bc4e2,0,2.8,0);break;
case'lamp':cyl(.12,.18,5,0x343b3b,0,2.5,0);box(1.2,.4,.6,0xffe59a,0,5,0);break;
case'bench':box(4,.3,1.2,0x98633c,0,1.3,0);for(let x of [-1.5,1.5])box(.25,1.2,.25,0x414b47,x,.6,0);box(4,1.5,.25,0x98633c,0,2,-.5);break;
case'fence':for(let x=-3;x<=3;x+=1.5)box(.2,1.6,.2,0x8d633c,x,.8,0);box(7,.2,.2,0x9c7044,0,1.2,0);box(7,.2,.2,0x9c7044,0,.5,0);break;
case'solar':box(5,.25,3,0x293f64,0,1.5,0);for(let x=-1.5;x<=1.5;x+=1.5)box(.07,.1,3,0x9bbbd2,x,1.65,0);box(.15,1.5,.15,0x777,0,.7,0);break;
case'road':box(14,.12,5,0x4b5053,0,.1,0);for(let x=-5;x<=5;x+=3)box(1,.08,.12,0xf0d87b,x,.2,0);break;
case'grass':box(8,.3,8,0x4f9c50,0,.1,0);break;
case'sand':box(8,.25,8,0xd9c28a,0,.1,0);break;
case'tile':box(8,.25,8,0x9a9f9c,0,.1,0);break;
case'pond':{let m=new THREE.Mesh(new THREE.CircleGeometry(3.5,32),new THREE.MeshStandardMaterial({color:0x4daac8,roughness:.2}));m.rotation.x=-Math.PI/2;m.position.y=.12;g.add(m);break}
case'wall':box(8,2.5,1,0x8e9991,0,1.25,0);break;
}
g.userData.item={id:item[1],name:item[0],cost:item[3]};return g}
function saveWorld(){data.world=objects.map(o=>({id:o.userData.item.id,x:o.position.x,y:o.position.y,z:o.position.z,ry:o.rotation.y,scale:o.scale.toArray()}));save();updateSelected()}
function loadWorld(){for(let w of data.world){let it=catalog.find(x=>x[1]===w.id);if(it){let o=makeModel(it);o.position.set(w.x,w.y,w.z);o.rotation.y=w.ry||0;if(w.scale)o.scale.fromArray(w.scale);scene.add(o);objects.push(o)}}}
function animate(){requestAnimationFrame(animate);if(renderer){updateCamera();renderer.render(scene,camera)}}
$('placeMode').onclick=()=>{mode='place';pending=null;$('sceneHelp').textContent='اختر مجسماً من المتجر ثم اضغط على الأرض لوضعه.'};
$('moveMode').onclick=()=>{mode='move';pending=null;$('sceneHelp').textContent='اضغط على مجسم لتحديده ثم اضغط على الأرض لنقله.'};
$('rotateMode').onclick=()=>{mode='rotate';pending=null;$('sceneHelp').textContent='اضغط على مجسم لتدويره 45 درجة.'};
$('deleteMode').onclick=deleteSelected;$('saveWorld').onclick=()=>{saveWorld();notify('تم حفظ العالم')};
$('resetCam').onclick=()=>{yaw=Math.PI/4;pitch=.7;dist=75;target.set(0,0,0)};
window.addEventListener('resize',resize3D);
document.addEventListener('contextmenu',e=>{if(e.target.closest('#scene'))e.preventDefault()});
Object.assign(window,{go,openItem,closeModal,saveItem,toggleItem,removeItem,saveProfile,coach,saveReminder,enableNotifications,toggleTheme,toggleLang,exportData,clearData,duplicateSelected,deleteSelected,buyModel});
function start(){if(!renderer)init3D();renderShop();refresh();if(data.settings.theme==='light')document.body.classList.add('light');if(data.settings.lang==='en')toggleLang()}
start();
