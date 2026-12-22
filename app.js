{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const HRS=[8,9,10,14,15,16,18,19,20],TZ='Asia/Ho_Chi_Minh',C=window.CONFIG||{};
const DEMO=!!window.DEMO,RESET=!!window.RESET;let changed=false,first=true,boot=true,drawn=0,sig='',ops=0,line=Promise.resolve();
const link0=location.hash+location.search;
let db,me=null,D={p:[],t:[],a:[],b:[],r:[],c:{lesson_minutes:60,cancel_hours:24}},busy=[],up=false,fp=/error_code=|error=/.test(link0),dead=fp,acct='',healed=false,cfg={},setpw=RESET||/type=(invite|recovery)/.test(link0),wait=false;
const U={lang:'vi',view:'home',max:20,t:'',d:1,f:'',q:'',dlg:null};try{U.lang=localStorage.getItem('lang')||'vi'}catch{}
const L=(v,z)=>U.lang==='zh'?z:v;
const vn=x=>new Date(+new Date(x)+7*36e5),plus=n=>vn(Date.now()+n*864e5),p2=n=>String(n).padStart(2,'0');
const iso=(d,h)=>`${d.getUTCFullYear()}-${p2(d.getUTCMonth()+1)}-${p2(d.getUTCDate())}T${p2(h)}:00:00+07:00`;
const N=()=>L(['CN','T2','T3','T4','T5','T6','T7'],['日','一','二','三','四','五','六']);
const at=b=>+new Date(b.starts_at),end=b=>at(b)+D.c.lesson_minutes*6e4,hm=x=>{const d=vn(x);return p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())};
const when=b=>{const d=vn(b.starts_at);return `${L('','周')}${N()[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth()+1}, ${hm(at(b))}-${hm(end(b))}`};
const P=id=>D.p.find(x=>x.id===id)||{},T=id=>D.t.find(x=>x.id===id)||{},name=p=>p.full_name||L('Chưa có tên','未填写姓名')+(p.id?' · '+p.id.slice(0,8):'');
const ERR={'Could not find the function':['Supabase thiếu phần cập nhật. Chạy file cap-nhat.sql rồi thử lại.','Supabase 缺少更新，请运行 cap-nhat.sql 后重试。'],'different from the old':['Mật khẩu mới phải khác mật khẩu cũ.','新密码不能与旧密码相同。'],'security purposes':['Vừa gửi rồi. Chờ khoảng 1 phút rồi bấm lại.','刚刚已发送，请约一分钟后再试。'],'session missing':['Link đã hết hạn. Hãy lấy link mới.','链接已过期，请重新获取。'],'already registered':['Email này đã có tài khoản. Hãy đăng nhập.','该邮箱已注册，请直接登录。'],'not authorized':['Hệ thống chưa gửi được email xác nhận. Báo quản lý trung tâm.','系统暂时无法发送确认邮件，请联系管理员。'],'rate limit':['Hệ thống đang gửi quá nhiều email. Thử lại sau 1 giờ.','邮件发送过于频繁，请一小时后再试。'],'Email not confirmed':['Email chưa được xác nhận. Mở thư xác nhận rồi thử lại.','邮箱尚未确认，请先点击确认邮件。'],'not allowed for this instance':['Trung tâm chưa mở tự đăng ký.','机构尚未开放注册。'],'Password should':['Mật khẩu quá ngắn hoặc quá dễ đoán.','密码太短或过于简单。'],'Gio nay da co lich':['Giờ này vừa có người đặt. Hãy chọn giờ khác.','该时间已被预约，请选择其他时间。'],'Da het buoi':['Bạn đã hết buổi. Liên hệ quản lý để cộng thêm.','课时已用完，请联系管理员。'],'Gio nay da qua':['Giờ này đã qua.','该时间已过。'],'Giao vien khong mo gio nay':['Giáo viên không mở giờ này.','老师未开放该时间。'],'Khong the huy buoi nay':['Buổi này không hủy được nữa.','该课程已无法取消。'],'Khong co quyen':['Bạn không có quyền làm việc này.','您没有权限。'],'Khong the diem danh buoi nay':['Chưa điểm danh được buổi này.','暂时无法为该课程考勤。'],'Invalid login credentials':['Sai email hoặc mật khẩu.','邮箱或密码错误。'],'Failed to fetch':['Không kết nối được. Kiểm tra mạng và Project URL.','无法连接，请检查网络和 Project URL。']};
const bad=e=>{const m=e?.message||String(e),k=Object.keys(ERR).find(k=>m.includes(k));return k?L(...ERR[k]):/schema cache|does not exist/.test(m)?L('Kho data chưa có bảng. Hãy chạy file SQL trước. ','数据库尚未建表，请先运行 SQL 文件。')+m:/credits_check/.test(m)?L('Số buổi không thể âm.','课时不能为负数。'):m};
const say=m=>{$('msg').textContent=m;clearTimeout(say.t);say.t=setTimeout(()=>$('msg').textContent='',5000)};
const ok=async q=>{const r=await q;if(r.error)throw r.error;return r.data};
const btn=(a,id,txt,c='')=>`<button data-a="${a}" data-id="${esc(id)}" class="${c}">${txt}</button>`;
const sel=(id,arr,v)=>`<select id="${id}">${arr.map(([k,n])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
const none=x=>`<p class="m">${x}</p>`;
async function getBusy(){if(!U.t)return busy=[];const r=await ok(db.rpc('busy_slots',{p_teacher:U.t,p_from:iso(plus(0),0),p_to:iso(plus(7),0)}));busy=r.map(x=>+new Date(typeof x==='string'?x:Object.values(x)[0]))}
async function load(){
  const s=(await db.auth.getSession()).data.session;acct=s?.user?.email||'';first=false;if(RESET){me=null;return}if(!s){me=null;return}
  const ut=U.t,bz=ut&&me?.role==='student'?getBusy():null;bz?.catch(()=>{});
  const [p,t,a,b,r,c]=await Promise.all([ok(db.from('profiles').select('*').order('created_at',{ascending:false})),ok(db.from('teachers').select('*').order('display_name')),ok(db.from('availability').select('*')),
    ok(db.from('bookings').select('*').gte('starts_at',new Date(Date.now()-90*864e5).toISOString()).order('starts_at')),ok(db.from('rooms').select('*')),ok(db.from('settings').select('*').single())]);
  D={p,t,a,b,r,c};me=P(s.user.id);if(!me.id&&!healed){healed=true;try{await ok(db.rpc('ensure_me'))}catch{throw Error(L('Tài khoản này chưa có hồ sơ. Chạy file cap-nhat.sql trong Supabase rồi đăng nhập lại.','该账号没有资料，请在 Supabase 运行 cap-nhat.sql 后重新登录。'))}return load()}if(!me.id)throw Error(L('Tài khoản này chưa có hồ sơ. Tài khoản phải được tạo sau khi chạy file SQL.','该账号没有资料，请在运行 SQL 后再创建账号。'));
  if(!T(U.t).active)U.t=(t.find(x=>x.active)||{}).id||'';if(me.role==='student')await(bz&&ut===U.t?bz:getBusy());sig=JSON.stringify([D,busy])}
const tile=c=>`<svg viewBox="0 0 100 100"><path d="M2 2h96v96H2z"/><path d="M2 50h96M50 2v96"/><text x="50" y="78">${esc(c)}</text></svg>`;
const tz=(s,n=4)=>`<span class="tz" aria-hidden="true">${[...s].slice(0,n).map(tile).join('')}</span>`;
const han=s=>[...(s||'')].filter(c=>/\p{Script=Han}/u.test(c)).join('');
const ini=s=>[...(s||'?')][0].toUpperCase();
const av=s=>`<span class="tz av" aria-hidden="true">${tile(han(s)[0]||ini(s))}</span>`;
const big=s=>tz(han(s)||ini(s),3);
const WORDS=[['坚持','jiānchí','kiên trì'],['进步','jìnbù','tiến bộ'],['练习','liànxí','luyện tập'],['发音','fāyīn','phát âm'],['交流','jiāoliú','giao lưu'],['复习','fùxí','ôn tập'],['努力','nǔlì','nỗ lực']];
const IC={home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',book:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M12 12.5v5M9.5 15h5',mine:'M5 4h14v16H5zM9 9h6M9 13h6',week:'M4 5h16v15H4zM4 10h16M4 15h16M10 5v15M15 5v15',people:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 100-6M17 14c2.5.5 4 2.5 4 6',all:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',rules:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4'};
const NAV={student:[['home','Trang chủ','首页'],['book','Đặt lịch','约课'],['mine','Lịch của tôi','我的课程']],teacher:[['home','Tổng quan','概览'],['week','Giờ dạy','授课时间'],['people','Học viên','学员']],admin:[['home','Tổng quan','概览'],['people','Thành viên','成员'],['week','Giờ dạy','授课时间'],['all','Lịch học','课程'],['rules','Quy tắc','规则']]};
const view=()=>{const n=NAV[me.role];return n.find(x=>x[0]===U.view)||n[0]};
const live=b=>b.status==='booked'&&end(b)>Date.now();
const roomOf=b=>{const r=D.r.find(r=>r.teacher_id===b.teacher_id);return /^https:\/\//.test(r?.link||'')?r.link:''};
const inApp=l=>/^https:\/\/[a-z0-9-]+\.(daily\.co|digitalsamba\.com)\/[\w-]+\/?(\?|$)/i.test(l);
const joinA=(l,c)=>!l?'':inApp(l)?btn('klass',l,L('Vào lớp','进入课堂'),c):`<a class="${c}" href="${esc(l)}" target="_blank" rel="noopener">${L('Vào lớp','进入课堂')}</a>`;
const left=b=>{const h=Math.floor((at(b)-Date.now())/36e5);return h<0?L('Đang diễn ra','正在上课'):h<1?L('Còn dưới 1 giờ','不到 1 小时后开始'):h<24?L(`Còn ${h} giờ nữa`,`${h} 小时后开始`):L(`Còn ${Math.floor(h/24)} ngày ${h%24} giờ`,`${Math.floor(h/24)} 天 ${h%24} 小时后开始`)};
const nil=(c,t,p,b='')=>`<div class="nil">${tz(c)}<h3>${t}</h3><p class="m">${p}</p>${b}</div>`;
const stp=(ok,i,t,p,b='')=>`<div class="stp${ok?' ok':''}"><b>${ok?'✓':i}</b><div><h3>${t}</h3>${ok?'':`<p class="m">${p}</p>`}</div>${ok?'':b}</div>`;
const tid=()=>me.role==='teacher'?me.id:T(U.tc).id||(D.t[0]||{}).id;
function hours(){
  const id=tid(),W=[1,2,3,4,5,6,0],n=N(),room=D.r.find(r=>r.teacher_id===id),mt=new Set(D.a.filter(a=>a.teacher_id===id).map(a=>a.dow+'-'+a.hour));
  if(!id)return `<section>${nil('老师',L('Chưa có giáo viên','暂无老师'),L('Vào mục Thành viên, bấm Sửa ở một người rồi chọn chuyển thành giáo viên.','请在“成员”中点击“编辑”，把某人设为老师。'),btn('view','people',L('Tới mục Thành viên','前往成员'),'go'))}</section>`;
  return `${me.role==='admin'?`<section><label>${L('Mở giờ cho giáo viên','为老师设置时间')}${sel('tc',D.t.map(t=>[t.id,t.display_name]),id)}</label></section>`:''}<div class="cols"><section><h2>${L('Giờ dạy hằng tuần','每周授课时间')}</h2><p class="m">${L('Ô xanh là giờ học viên đặt được. Bấm vào ô để mở hoặc đóng.','蓝色为可预约时间，点击可开放或关闭。')}</p><div class="act">${btn('fill','',L('Mở tất cả giờ','全部开放'),mt.size?'':'go')}${mt.size?btn('clear','',L('Đóng tất cả','全部关闭')):''}</div><div class="grid"><span></span>${W.map(d=>`<b>${n[d]}</b>`).join('')}${HRS.map(h=>`<span>${h}:00</span>`+W.map(d=>{const k=d+'-'+h,o=mt.has(k);return `<button data-a="open" data-id="${k}" class="${o?'on':''}" aria-pressed="${o}" aria-label="${n[d]} ${h}:00">${o?'✓':''}</button>`}).join('')).join('')}</div></section>
<section><h2>${L('Link lớp học','课堂链接')}</h2><label>${L('Link phòng Digital Samba, Google Meet, VooV hoặc Zoom','Digital Samba、腾讯会议、Google Meet 或 Zoom 链接')}<input id="link" type="url" placeholder="https://" value="${esc(room?.link)}"></label><p class="m">${L('Link Digital Samba (dạng ten.digitalsamba.com/phong) mở phòng học ngay trong web. Link khác sẽ mở ứng dụng riêng.','Digital Samba 链接（如 ten.digitalsamba.com/phong）会在网站内直接打开课堂，其他链接会打开对应的应用。')}</p><div>${btn('link','',L('Lưu link','保存链接'),'go')}</div></section></div>`}
function item(b,role){
  const now=Date.now(),on=b.status==='booked',up=live(b),t=T(b.teacher_id),s=P(b.student_id),d=vn(b.starts_at);let a='';
  if(up&&role!=='m')a+=joinA(roomOf(b),'go');
  if(on&&at(b)>now)a+=btn('cancel',b.id,L('Hủy','取消'));
  if(role!=='s'&&on&&at(b)<=now)a+=btn('mark',b.id,L('Điểm danh','考勤'),'go');
  if(role==='t'&&(b.status==='done'||b.status==='absent'))a+=btn('mark',b.id,L('Sửa nhận xét','修改评语'));
  const st={done:L('Đã học','已上课'),absent:L('Vắng','缺课'),cancelled:L('Đã hủy','已取消')}[b.status]||(up?L('Đã đặt','已预约'):L('Chờ điểm danh','待考勤'));
  return `<div class="li"><div class="dt">${L('','周')}${N()[d.getUTCDay()]}<b>${d.getUTCDate()}</b>${L('Th ','')}${d.getUTCMonth()+1}${L('','月')}</div><div><div class="hd"><div><h3>${hm(at(b))} - ${hm(end(b))}</h3><p>${esc(role==='s'?t.display_name:role==='t'?name(s)+(s.level?' · '+s.level:''):name(s)+' → '+t.display_name)}</p></div><span class="st${b.status==='absent'||(on&&!up)?' x':''}">${st}</span></div>${role==='s'&&up&&!roomOf(b)?none(L('Giáo viên chưa thêm link lớp','老师尚未添加课堂链接')):''}${b.note?`<p class="note">${esc(b.note)}</p>`:''}${a?`<div class="act">${a}</div>`:''}</div></div>`}
const list=(a,r,empty)=>a.slice(0,U.max).map(b=>item(b,r)).join('')+(a.length>U.max?btn('more','',L(`Xem thêm ${a.length-U.max} buổi`,`再显示 ${a.length-U.max} 节`)):'')||none(empty);
const mineB=()=>D.b.filter(b=>me.role==='student'?b.student_id===me.id:me.role==='teacher'?b.teacher_id===me.id:true);
const nums=a=>`<div class="nums">${a.map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('')}</div>`;
const slots=i=>{const d=plus(i);return D.a.filter(a=>a.teacher_id===U.t&&a.dow===d.getUTCDay()).map(a=>a.hour).sort((x,y)=>x-y).map(h=>{const x=+new Date(iso(d,h));return{h,free:x>Date.now()&&!busy.includes(x)}})};
function hero(){
  const v=view(),h=$('hero');h.className=v[0]==='home'?'w':'w sub';if(v[0]!=='home')return h.innerHTML=`<h1>${L(v[1],v[2])}</h1>`;
  if(me.role==='admin')return h.innerHTML=`<h1>${L('Hôm nay ở trung tâm','今日概览')}</h1><p>${L('Lịch học, số buổi và điểm danh của mọi người.','查看课程、课时与考勤。')}</p>`;
  const b=mineB().filter(live)[0],st=me.role==='student',hi=L('Chào ','你好，')+esc(st?name(me):T(me.id).display_name||name(me));
  if(!b)return h.innerHTML=`<h1>${hi}</h1><div class="next"><div><p>${st?L('Bạn chưa có buổi học nào sắp tới.','您暂无即将开始的课程。'):L('Chưa có học viên đặt lịch.','暂无学员预约。')}</p>${st?`<div class="act">${btn('view','book',L('Đặt buổi học','预约课程'),'cta')}</div>`:''}</div>${tz('学习')}</div>`;
  const d=vn(b.starts_at),who=st?T(b.teacher_id).display_name:name(P(b.student_id)),l=roomOf(b);
  h.innerHTML=`<h1>${hi}</h1><div class="next"><div><p>${st?L('Buổi học tiếp theo với ','下一节课，老师：'):L('Buổi dạy tiếp theo với ','下一节课，学员：')}${esc(who)}</p><div class="big">${hm(at(b))}</div><p>${L('','周')}${N()[d.getUTCDay()]}, ${d.getUTCDate()}/${d.getUTCMonth()+1} · ${left(b)}</p><div class="act">${joinA(l,'cta')}${st?btn('view','book',L('Đặt thêm buổi','继续约课'),l?'':'cta'):''}</div></div>${big(who)}</div>`}
function student(){
  const v=view()[0],mine=mineB(),up=mine.filter(live),old=mine.filter(b=>!live(b)).reverse();
  if(v==='home'){const dn=mine.filter(b=>b.status==='done').length,ab=mine.filter(b=>b.status==='absent').length,w=WORDS[plus(0).getUTCDay()],nt=old.find(b=>b.note);
    return nums([[me.credits,L('buổi còn lại','剩余课时')],[dn,L('buổi đã học (90 ngày)','已上课（90 天）')],[dn+ab?Math.round(dn/(dn+ab)*100)+'%':'–',L('tỷ lệ có mặt','出勤率')]])+`<div class="cols">${up.length?`<section><h2>${L('Sắp tới','即将上课')}</h2>${list(up.slice(0,3),'s','')}</section>`:`<section><h2>${L('Bắt đầu học trong 3 bước','三步开始学习')}</h2>${stp(me.credits>0,1,L('Có số buổi học','获得课时'),L('Nhắn quản lý cộng buổi cho bạn.','请联系管理员为您充值课时。'))}${stp(false,2,L('Chọn giáo viên và giờ','选择老师和时间'),L('Mỗi lần đặt trừ 1 buổi.','每次预约扣 1 课时。'),btn('view','book',L('Đặt lịch','约课'),'go'))}${stp(false,3,L('Vào lớp','进入课堂'),L('Tới giờ, bấm nút Vào lớp ở trang chủ.','到时间后，点击首页的“进入课堂”。'))}</section>`}<section><h2>${L('Từ hôm nay','今日词语')}</h2><div class="word">${tz(w[0])}<div><h3>${w[1]}</h3><p>${w[2]}</p></div></div>${nt?`<h2>${L('Nhận xét mới nhất','最新评语')}</h2><p class="note">${esc(nt.note)}</p>`:''}</section></div>`}
  if(v==='mine')return `<div class="cols"><section><h2>${L('Sắp tới','即将上课')}</h2>${list(up,'s',L('Chưa có buổi nào.','暂无课程。'))}</section><section><h2>${L('Đã qua','历史课程')}</h2>${list(old,'s',L('Chưa có buổi học nào.','暂无记录。'))}</section></div>`;
  const ts=D.t.filter(t=>t.active),sl=slots(U.d);
  const back=btn('view','home',L('Về trang chủ','返回首页'));
  if(!ts.length)return `<section>${nil('老师',L('Trung tâm chưa có giáo viên','机构暂无老师'),L('Quản lý cần thêm giáo viên và mở giờ dạy thì bạn mới đặt lịch được.','管理员添加老师并开放时间后即可预约。'),back)}</section>`;
  const none7=!D.a.some(a=>a.teacher_id===U.t);
  return `<section><h2>${L('Chọn giáo viên','选择老师')}</h2><div class="ts">${ts.map(t=>`<button class="p" data-a="t" data-id="${t.id}" aria-pressed="${t.id===U.t}">${av(t.display_name)}<span>${esc(t.display_name)}<span class="m">${esc(t.bio)}</span></span></button>`).join('')}</div></section>
${none7?`<section>${nil('时间',L('Giáo viên này chưa mở giờ dạy','该老师尚未开放时间'),L('Hãy chọn giáo viên khác, hoặc nhắn quản lý mở giờ.','请选择其他老师，或联系管理员开放时间。'))}</section>`:`<section><h2>${L('Chọn ngày và giờ','选择日期和时间')}</h2>${me.credits<1?`<p class="warn">${L('Bạn còn 0 buổi nên chưa đặt được. Nhắn quản lý cộng buổi cho bạn.','您的课时为 0，暂时无法预约，请联系管理员充值。')}</p>`:''}<div class="days">${[0,1,2,3,4,5,6].map(i=>{const x=plus(i),n=slots(i).filter(s=>s.free).length;return `<button data-a="d" data-id="${i}" aria-pressed="${i===U.d}" aria-label="${N()[x.getUTCDay()]} ${x.getUTCDate()}, ${n} ${L('giờ trống','个空闲时间')}"><small>${N()[x.getUTCDay()]}</small>${x.getUTCDate()}<i style="--n:${n*9}%"></i></button>`}).join('')}</div>
<p class="m">${L('Vạch màu càng dài, ngày đó càng nhiều giờ trống.','彩线越长，空闲时间越多。')}</p>
${[[0,12,'Sáng','上午'],[12,18,'Chiều','下午'],[18,24,'Tối','晚上']].map(([a,z,x,y])=>{const g=sl.filter(s=>s.h>=a&&s.h<z);return g.length?`<div class="part"><b>${L(x,y)}</b><div class="sl">${g.map(s=>`<button data-a="slot" data-id="${s.h}"${s.free?'':' disabled'}>${p2(s.h)}:00</button>`).join('')}</div></div>`:''}).join('')||none(L('Giáo viên không mở giờ nào trong ngày này. Hãy chọn ngày khác.','当天没有开放时间，请选择其他日期。'))}
<p class="m">${L(`Còn ${me.credits} buổi. Mỗi buổi ${D.c.lesson_minutes} phút. Hủy trước ${D.c.cancel_hours} giờ để được hoàn buổi.`,`剩余 ${me.credits} 课时。每节课 ${D.c.lesson_minutes} 分钟。提前 ${D.c.cancel_hours} 小时取消可退课时。`)}</p></section>`}`}
function teacher(){
  const v=view()[0],mine=mineB(),todo=mine.filter(b=>b.status==='booked'&&!live(b)),up=mine.filter(live),ids=[...new Set(mine.map(b=>b.student_id))];
  if(v==='home')return nums([[up.length,L('buổi sắp tới','节待上课')],[todo.length,L('buổi chờ điểm danh','节待考勤')],[ids.length,L('học viên','名学员')]])+`${D.a.some(a=>a.teacher_id===me.id)?'':`<section>${nil('时间',L('Bạn chưa mở giờ dạy','您尚未开放授课时间'),L('Mở giờ thì học viên mới đặt lịch được.','开放时间后学员才能预约。'),btn('view','week',L('Mở giờ dạy','开放时间'),'go'))}</section>`}<div class="cols"><section>${todo.length?`<h2>${L('Cần điểm danh','待考勤')}</h2>${list(todo,'t','')}`:''}<h2>${L('Lịch dạy sắp tới','即将授课')}</h2>${list(up,'t',L('Chưa có học viên đặt lịch.','暂无预约。'))}</section><section><h2>${L('Đã kết thúc','已结束')}</h2>${list(mine.filter(b=>b.status!=='booked').reverse(),'t',L('Chưa có buổi nào.','暂无记录。'))}</section></div>`;
  if(v==='people')return `<section><h2>${L('Học viên đã đặt lịch với bạn','预约过您课程的学员')}</h2>${ids.map(i=>{const s=P(i),b=mine.filter(b=>b.student_id===i),nx=b.find(live),k=b.filter(x=>x.status==='done').length;return `<div class="row">${av(s.full_name)}<div><h3>${esc(name(s))}</h3><p class="m">${esc(s.level)}${s.level?' · ':''}${L(`đã học ${k} buổi`,`已上 ${k} 节`)}</p></div><p class="m">${nx?L('Buổi tới: ','下节课：')+when(nx):L('Chưa có buổi tới','暂无下节课')}</p></div>`}).join('')||none(L('Chưa có học viên.','暂无学员。'))}</section>`;
  return hours()}
function setup(st){const a=D.t.some(t=>t.active),b=D.a.length>0,c=st.some(s=>s.credits>0)||D.b.length>0,d=D.r.length>0;if(a&&b&&c&&d)return '';
  return `<div class="set"><h2>${L('Việc cần làm để học viên đặt được lịch','开放预约前的准备')}</h2>${stp(a,1,L('Thêm giáo viên','添加老师'),L('Người đó đăng ký tài khoản, rồi bạn bấm Sửa và chọn chuyển thành giáo viên.','对方先注册，再由您点击“编辑”设为老师。'),btn('view','people',L('Thành viên','成员'),'go'))}${stp(b,2,L('Mở giờ dạy','开放授课时间'),L('Chọn các giờ học viên được đặt.','选择学员可预约的时间。'),btn('view','week',L('Mở giờ','开放'),'go'))}${stp(c,3,L('Cộng buổi cho học viên','为学员充值课时'),L('Học viên mới có 0 buổi nên chưa đặt được.','新学员课时为 0，无法预约。'),btn('view','people',L('Cộng buổi','充值'),'go'))}${stp(d,4,L('Thêm link phòng học','添加课堂链接'),L('Để học viên có nút Vào lớp.','学员才能看到“进入课堂”。'),btn('view','week',L('Thêm link','添加'),'go'))}</div>`}
function admin(){
  const v=view()[0],up=D.b.filter(live),todo=D.b.filter(b=>b.status==='booked'&&!live(b)),st=D.p.filter(p=>p.role==='student'),q=U.q.toLowerCase(),f=b=>!U.f||b.teacher_id===U.f;
  if(v==='home'){const c=[0,1,2,3,4,5,6].map(i=>[plus(i),up.filter(b=>iso(vn(b.starts_at),0)===iso(plus(i),0)).length]),mx=Math.max(1,...c.map(x=>x[1])),low=st.filter(s=>s.credits<=2);
    return nums([[up.length,L('buổi sắp tới','节待上课')],[todo.length,L('buổi chờ điểm danh','节待考勤')],[st.length,L('học viên','名学员')]])+setup(st)+`<div class="cols"><section><h2>${L('Số buổi trong 7 ngày tới','未来 7 天课程数')}</h2><div class="bars">${c.map(([d,n])=>`<div><b>${n}</b><i style="height:${n/mx*130}px"></i>${N()[d.getUTCDay()]} ${d.getUTCDate()}</div>`).join('')}</div></section><section><h2>${L('Sắp hết buổi','课时不足')}</h2>${low.slice(0,20).map(s=>`<div class="row">${av(s.full_name)}<div><h3>${esc(name(s))}</h3><p class="low">${L(`còn ${s.credits} buổi`,`剩 ${s.credits} 课时`)}</p></div>${btn('credit',s.id,L('Cộng buổi','充值'))}</div>`).join('')||none(L('Mọi học viên còn đủ buổi.','所有学员课时充足。'))}</section></div>`}
  if(v==='week')return hours();
  if(v==='people'){const hit=st.filter(p=>(p.full_name+' '+p.level+' '+p.id).toLowerCase().includes(q));
    return `<div class="cols"><section><h2>${L('Học viên','学员')} (${st.length})</h2><label>${L('Tìm theo tên, trình độ hoặc mã','按姓名、水平或编号搜索')}<input id="q" value="${esc(U.q)}"></label>${hit.slice(0,50).map(s=>`<div class="row">${av(s.full_name)}<div><h3>${esc(name(s))}</h3><p class="m">${esc(s.level)}${s.level?' · ':''}${s.credits} ${L('buổi','课时')}</p></div><div class="act">${btn('credit',s.id,L('Cộng/trừ','调整课时'))}${btn('edit',s.id,L('Sửa','编辑'))}</div></div>`).join('')||none(L('Không tìm thấy học viên.','没有找到学员。'))}${hit.length>50?none(L(`Đang hiện 50/${hit.length}. Gõ tên để tìm.`,`显示 50/${hit.length}，请搜索姓名。`)):''}${none(L('Người mới tự bấm Đăng ký trên web, tên sẽ hiện ở đây.','新成员在网站上注册后会显示在这里。'))}</section>
<section><h2>${L('Giáo viên','老师')} (${D.t.length})</h2>${D.t.map(t=>`<div class="row">${av(t.display_name)}<div><h3>${esc(t.display_name)}</h3><p class="m">${esc(t.bio)}</p></div>${btn('active',t.id,t.active?L('Tạm ẩn','隐藏'):L('Hiện lại','显示'))}</div>`).join('')||none(L('Chưa có. Bấm Sửa ở một người rồi chọn chuyển thành giáo viên.','暂无。点击某人的“编辑”，再设为老师。'))}</section></div>`}
  if(v==='all')return `<section><label>${L('Lọc theo giáo viên','按老师筛选')}${sel('f',[['',L('Tất cả','全部')],...D.t.map(t=>[t.id,t.display_name])],U.f)}</label>${list([...todo,...up].filter(f),'m',L('Không có lịch nào.','暂无预约。'))}</section>`;
  return `<div class="two"><label>${L('Thời lượng mỗi buổi','每节课时长')}${sel('lesson_minutes',[30,45,60].map(n=>[n,n+L(' phút',' 分钟')]),D.c.lesson_minutes)}</label><label>${L('Được hoàn buổi nếu hủy trước','提前多久取消可退课时')}${sel('cancel_hours',[2,6,12,24,48].map(n=>[n,n+L(' giờ',' 小时')]),D.c.cancel_hours)}</label></div>`}
const UI0={theme:'auto',color:'lam',glass:'tat',size:'vua',fx:'bat'};let UI={...UI0};
try{const o=JSON.parse(localStorage.getItem('giao-dien'))||{};for(const k in UI0)if(/^[a-z]+$/.test(o[k]||''))UI[k]=o[k]}catch{}
const mq=matchMedia('(prefers-color-scheme:dark)'),host=()=>DEMO&&document.documentElement.dataset.theme;
function paint(){const d=document.documentElement.dataset;for(const k of ['color','glass','size','fx'])d[k]=UI[k];d.mode=UI.theme==='auto'?host()||(mq.matches?'dark':'light'):UI.theme;const t=document.querySelector('meta[name=theme-color]');if(t)t.content=getComputedStyle(document.documentElement).getPropertyValue('--h1').trim()}
mq.addEventListener?.('change',paint);if(DEMO)new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
if((navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=2||navigator.connection?.saveData)document.documentElement.dataset.lite='';
paint();
const app=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
const phone=()=>matchMedia('(pointer:coarse)').matches;
function full(){if(DEMO||!phone()||(app()&&!document.fullscreenElement))return '';
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),on=!!document.fullscreenElement;
  return `<div class="st2">${document.fullscreenEnabled?`<div class="opt"><b>${L('Toàn màn hình','全屏')}</b><button type="button" class="sw" role="switch" data-a="fs" aria-checked="${on}" aria-label="${L('Toàn màn hình','全屏')}"><i></i></button></div>`:''}<p class="m">${ios?L('Toàn màn hình: mở bằng Safari, bấm Chia sẻ, chọn Thêm vào MH chính.','全屏：用 Safari 打开，点“分享”，选择“添加到主屏幕”。'):L('Để luôn toàn màn hình: menu ⋮ của Chrome, chọn Thêm vào màn hình chính.','始终全屏：Chrome 菜单 ⋮，选择“添加到主屏幕”。')}</p></div>`}
function setBox(d){
  const row=(t,x)=>`<div class="opt"><b>${t}</b>${x}</div>`,b=(k,x,n,l)=>`<button type="button" data-a="ui" data-id="${k}:${x}" aria-pressed="${UI[k]===x}"${l?` aria-label="${l}"`:''}>${n}</button>`;
  const seg=(k,a)=>`<div class="seg">${a.map(([x,n])=>b(k,x,n)).join('')}</div>`,sw=(k,t)=>`<button type="button" class="sw" role="switch" data-a="ui" data-id="${k}:${UI[k]==='bat'?'tat':'bat'}" aria-checked="${UI[k]==='bat'}" aria-label="${t}"><i></i></button>`;
  const tb2=(a,t)=>btn(a,'',t).replace('<button','<button type="button"'),g=L('Kính lỏng','液态玻璃'),m=L('Chuyển động','动画效果');
  return `<form id="df" class="cd"><div class="hdr"><h2>${L('Cài đặt','设置')}</h2><button type="button" data-a="close" aria-label="${L('Đóng','关闭')}">×</button></div>
${me?`<div class="ten"><label>${L('Tên hiển thị','显示名称')}<input id="x1" required maxlength="100" value="${esc(d.n??me.full_name)}"></label><button class="go">${L('Lưu','保存')}</button></div>`:''}
<div>${row(L('Nền','外观'),seg('theme',[['auto',L('Tự động','自动')],['light',L('Sáng','浅色')],['dark',L('Tối','深色')]]))}
${row(L('Màu','主题色'),`<div class="cl">${[['lam','#1f3db3',L('Men lam','青花')],['son','#c22f24',L('Đỏ son','朱红')],['ngoc','#0f7d6b',L('Ngọc','翡翠')],['tim','#7a42c2',L('Tím','紫色')]].map(([x,c,n])=>b('color',x,`<i style="--c:${c}"></i>`,n)).join('')}</div>`)}
${row(L('Cỡ chữ','字号'),seg('size',[['vua',L('Vừa','标准')],['lon',L('Lớn','大')]]))}${row(g,sw('glass',g))}${row(m,sw('fx',m))}${full()}</div>
${me&&!DEMO?`<div class="lk">${tb2('pass',L('Đổi mật khẩu','修改密码'))}${tb2('out',L('Đăng xuất','退出'))}</div>`:''}</form>`}
const tb=(a,t)=>btn(a,'',t).replace('<button','<button type="button"');
const web=/^http/.test(location.protocol),root=new URL('./',location.href.split(/[?#]/)[0].replace(/doi-mat-khau(\/(index\.html)?|\.html)?$/,'')).href,back=()=>web?{redirectTo:root+'doi-mat-khau.html'}:{};
function gate(){
  const see=`<label class="see"><input id="see" type="checkbox">${L('Hiện mật khẩu','显示密码')}</label>`;
  if(RESET&&changed)return `<section class="gate">${nil('成功',L('Đã đổi mật khẩu','密码已修改'),L('Lần sau hãy đăng nhập bằng mật khẩu mới.','下次请使用新密码登录。'),tb('login',L('Vào trang chính','进入首页')).replace('class=""','class="go"'))}</section>`;
  if(RESET&&first)return `<section class="gate"><p>${L('Đang kiểm tra link...','正在验证链接……')}</p></section>`;
  if(setpw&&acct)return `<form id="pw" class="gate"><h2>${L('Đặt mật khẩu mới','设置新密码')}</h2><label>${L('Tài khoản','账号')}<input id="ac" type="email" value="${esc(acct)}" readonly autocomplete="username"></label><label>${L('Mật khẩu mới, ít nhất 8 ký tự','新密码（至少 8 位）')}<input id="np" type="password" minlength="8" required autocomplete="new-password"></label><label>${L('Nhập lại mật khẩu mới','再次输入新密码')}<input id="np2" type="password" minlength="8" required autocomplete="new-password"></label>${see}<button class="go">${L('Đổi mật khẩu','修改密码')}</button>${me?tb('nopass',L('Để sau','稍后再改')):''}</form>`;
  if(setpw||fp)return `<form id="fg" class="gate"><h2>${L('Quên mật khẩu','忘记密码')}</h2>${(setpw&&!RESET)||dead||(RESET&&/access_token|code=/.test(link0))?`<p class="warn">${L('Link đã hết hạn hoặc đã dùng rồi. Nhập email để nhận link mới.','链接已过期或已使用，请输入邮箱重新获取。')}</p>`:`<p class="m">${L('Nhập email tài khoản. Bấm link trong thư để mở trang đặt mật khẩu mới.','请输入账号邮箱，点击邮件中的链接即可设置新密码。')}</p>`}<label>Email<input id="em" type="email" required autocomplete="username"></label><button class="go">${L('Gửi link đổi mật khẩu','发送重置链接')}</button>${tb('login',L('Quay lại đăng nhập','返回登录'))}</form>`;
  const su=up&&!cfg.off;
  return `<form id="${su?'su':'in'}" class="gate"><h2>${su?L('Đăng ký học viên','学员注册'):L('Đăng nhập','登录')}</h2>${cfg.google?web?tb('google',L('Tiếp tục với Google','使用 Google 账号继续')):none(L('Đăng nhập Google chỉ dùng được khi web đã đưa lên mạng.','Google 登录仅在网站上线后可用。')):''}
${su?`<label>${L('Họ tên','姓名')}<input id="fn" required maxlength="100" autocomplete="name"></label>`:''}<label>Email<input id="em" type="email" required autocomplete="username"></label><label>${su?L('Mật khẩu, ít nhất 8 ký tự','密码（至少 8 位）'):L('Mật khẩu','密码')}<input id="pwd" type="password" required${su?' minlength="8"':''} autocomplete="${su?'new':'current'}-password"></label>${see}
<button class="go">${su?L('Tạo tài khoản','创建账号'):L('Đăng nhập','登录')}</button>${su?tb('swap',L('Đã có tài khoản? Đăng nhập','已有账号？登录')):(cfg.off?'':tb('swap',L('Chưa có tài khoản? Đăng ký','没有账号？注册')))+tb('forgot',L('Quên mật khẩu','忘记密码'))}</form>`}
function draw(){
  document.documentElement.lang=U.lang;$('brand').textContent=L('Đặt lịch học tiếng Trung','汉语线上约课');$('lang').textContent=L('中文','Tiếng Việt');
  drawn=Date.now();const f=document.activeElement?.id,inn=me&&!setpw;
  $('nav').innerHTML=inn?NAV[me.role].map(([k,v,z])=>`<button data-a="view" data-id="${k}" aria-pressed="${view()[0]===k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>${L(v,z)}</button>`).join(''):'';
  $('tabs').innerHTML=btn('acc','',L('Cài đặt','设置'));
  if(DEMO&&me){$('who').innerHTML=D.p.map(p=>`<option value="${p.id}"${p.id===me.id?' selected':''}>${esc(p.full_name)}${({student:L(' · Học viên',' · 学员'),teacher:L(' · Giáo viên',' · 老师')})[p.role]||''}</option>`).join('');$('demot').textContent=L('Bản xem thử, dữ liệu mẫu','演示版，示例数据')}
  if(inn)hero();else{$('hero').className='w';$('hero').innerHTML=`<h1>${L('Học tiếng Trung đúng giờ bạn chọn','选好时间，和老师一起学汉语')}</h1><div class="next">${tz("学汉语")}</div>`}
  $('app').innerHTML=inn?({student,teacher,admin})[me.role]():DEMO?'':boot&&!RESET?'<div class="sk"></div><div class="sk"></div>':gate();document.documentElement.toggleAttribute('data-out',!inn&&!DEMO);if(f&&$(f)){$(f).focus({preventScroll:true});if(f==='q')$(f).setSelectionRange(99,99)}}
function glide(fn,dir=0){
  const r=document.documentElement;r.dataset.dir=dir>0?'f':dir<0?'b':'n';
  if(UI.fx==='tat'||!document.startViewTransition||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches)return fn();
  const t=document.startViewTransition(fn);t.ready.catch(()=>{});t.finished.catch(()=>{})}
function box(d){U.dlg=d;const el=$('dlg');if(!d){el.close();return}
  const b=D.b.find(x=>x.id===d.id),s=P(d.id);let h,body,y=L('Lưu','保存');
  if(d.k==='book'){h=L('Xác nhận đặt lịch?','确认预约？');body=`<p>${esc(T(U.t).display_name)}<br><b>${when({starts_at:d.at})}</b></p><p class="m">${L('Trừ 1 buổi.','扣除 1 课时。')}</p>`;y=L('Đặt lịch','确认预约')}
  if(d.k==='cancel'){const r=me.role!=='student'||at(b)-Date.now()>=D.c.cancel_hours*36e5;h=L('Hủy buổi học này?','取消这节课？');body=`<p><b>${when(b)}</b></p><p>${r?L('Học viên được hoàn 1 buổi.','将退还 1 课时。'):L('Đã quá hạn hủy nên buổi này không được hoàn.','已超过取消时限，不退还课时。')}</p>`;y=L('Hủy buổi học','确认取消')}
  if(d.k==='mark'){h=L('Điểm danh','考勤');body=`<label>${L('Kết quả','结果')}${sel('x1',[['done',L('Có mặt','出勤')],['absent',L('Vắng','缺课')]],b.status)}</label><label>${L('Nhận xét, học viên sẽ thấy','评语（学员可见）')}<textarea id="x2" rows="4" maxlength="1000">${esc(b.note)}</textarea></label>`}
  if(d.k==='credit'){h=esc(name(s));body=`<label>${L(`Đang có ${s.credits} buổi. Nhập 10 để cộng, -1 để trừ`,`现有 ${s.credits} 课时。输入 10 增加，-1 扣除`)}<input id="x1" type="number" step="1" min="-500" max="500" required></label><label>${L('Lý do','原因')}<input id="x2" required maxlength="100"></label>`}
  if(d.k==='edit'){h=L('Sửa thông tin','编辑资料');body=`<p class="m">${L('Mã tài khoản','账号编号')}: ${esc(s.id.slice(0,8))}</p><label>${L('Họ tên','姓名')}<input id="x1" required maxlength="100" value="${esc(s.full_name)}"></label><label>${L('Trình độ hoặc chuyên môn','水平或专长')}<input id="x2" maxlength="100" value="${esc(s.level)}"></label><label>${L('Vai trò','角色')}${sel('x3',[['student',L('Học viên','学员')],['teacher',L('Chuyển thành giáo viên','设为老师')]],'student')}</label>`}
  if(d.k==='set'){const y=el.scrollTop;el.innerHTML=setBox(d);if(!el.open)el.showModal();el.scrollTop=y;return}
  el.innerHTML=`<form id="df"><h2>${h}</h2>${body}<div class="act"><button class="go">${y}</button><button type="button" data-a="close">${L('Đóng','关闭')}</button></div></form>`;if(!el.open)el.showModal()}
async function run(fn,done){if(wait)return;wait=true;const was=me?.id;document.body.style.cursor='progress';let e;try{await line;await fn()}catch(x){e=x}
  try{await load()}catch(x){e=e||x}wait=boot=false;document.body.style.cursor='';if(was!==me?.id)glide(()=>{draw();scrollTo(0,0)},1);else draw();say(e?bad(e):done||'')}
const saved=()=>L('Đã lưu','已保存');
const act={
  lang(){U.lang=U.lang==='zh'?'vi':'zh';try{localStorage.setItem('lang',U.lang)}catch{}glide(draw)},view(id){const n=NAV[me.role].map(x=>x[0]),k=n.indexOf(id)-n.indexOf(view()[0]);glide(()=>{U.view=id;U.max=20;draw();scrollTo(0,0)},k)},acc(){box({k:'set'})},ui(x){const[k,v]=x.split(':');UI[k]=v;try{localStorage.setItem('giao-dien',JSON.stringify(UI))}catch{}paint();box({k:'set',n:$('x1')?.value})},t(id){if(U.t===id)return;U.t=id;getBusy().then(()=>{if(U.t===id)draw()}).catch(e=>say(bad(e)))},d(i){const k=+i-U.d;glide(()=>{U.d=+i;draw()},k)},close(){box(null)},
  slot(h){box({k:'book',at:iso(plus(U.d),+h)})},cancel(id){box({k:'cancel',id})},mark(id){box({k:'mark',id})},credit(id){box({k:'credit',id})},edit(id){box({k:'edit',id})},
  open(k){const[dow,hour]=k.split('-').map(Number),id=tid(),r={teacher_id:id,dow,hour},is=a=>a.teacher_id===id&&a.dow===dow&&a.hour===hour,on=D.a.some(is);
    D.a=on?D.a.filter(a=>!is(a)):[...D.a,r];draw();ops++;line=line.then(()=>ok(on?db.from('availability').delete().match(r):db.from('availability').insert(r))).catch(e=>{say(bad(e));return load().then(draw).catch(()=>{})}).finally(()=>{ops--})},more(){U.max+=50;draw()},async fs(){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{say(L('Trình duyệt này không cho bật toàn màn hình.','此浏览器不支持全屏。'))}if(U.dlg)box({k:'set',n:$('x1')?.value})},
  link(){const v=$('link').value.trim();if(v&&!/^https:\/\/\S+\.\S+/.test(v))return say(L('Link cần bắt đầu bằng https://','链接需以 https:// 开头'));run(()=>ok(v?db.from('rooms').upsert({teacher_id:tid(),link:v}):db.from('rooms').delete().eq('teacher_id',tid())),saved())},
  fill(){const id=tid(),r=[];for(let dow=0;dow<7;dow++)for(const hour of HRS)if(!D.a.some(a=>a.teacher_id===id&&a.dow===dow&&a.hour===hour))r.push({teacher_id:id,dow,hour});if(r.length)run(()=>ok(db.from('availability').insert(r)),saved())},clear(){run(()=>ok(db.from('availability').delete().eq('teacher_id',tid())),saved())},
  klass(l){if(!inApp(l))return;const r=$('room');r.innerHTML=`<div><b>${L('Phòng học','在线课堂')}</b>${btn('leave','',L('Rời lớp','离开课堂'))}</div>`;const f=document.createElement('iframe');f.title=L('Phòng học video','视频课堂');f.allow='camera; microphone; autoplay; display-capture; fullscreen';f.src=l;r.append(f);r.hidden=false;document.body.style.overflow='hidden'},leave(){const r=$('room');r.innerHTML='';r.hidden=true;document.body.style.overflow=''},
  active(id){run(()=>ok(db.from('teachers').update({active:!T(id).active}).eq('id',id)),saved())},
  out(){box(null);U.view='home';run(()=>db.auth.signOut())},pass(){box(null);setpw=true;draw()},
  swap(){glide(()=>{up=!up;draw()})},google(){run(()=>ok(db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}})))},
  forgot(){glide(()=>{fp=true;up=false;draw()},1)},login(){if(RESET)return location.assign(root);glide(()=>{fp=dead=setpw=false;draw()},-1)},nopass(){glide(()=>{setpw=false;draw()},-1)}};
const go={
  set:d=>{const n=$('x1').value.trim();return[async()=>{if(!n)throw Error(L('Tên không được để trống.','名称不能为空。'));await ok(db.rpc('rename_me',{p_name:n}))},L('Đã đổi tên','名称已修改')]},
  book:d=>[()=>ok(db.rpc('book_lesson',{p_teacher:U.t,p_start:d.at})),L('Đã đặt lịch','预约成功')],
  cancel:d=>[()=>ok(db.rpc('cancel_lesson',{p_booking:d.id})),L('Đã hủy','已取消')],
  mark:d=>{const a=$('x1').value,n=$('x2').value.trim();return[()=>ok(db.rpc('mark_lesson',{p_booking:d.id,p_status:a,p_note:n})),saved()]},
  credit:d=>{const n=parseInt($('x1').value,10),r=$('x2').value.trim();return[()=>ok(db.rpc('adjust_credits',{p_student:d.id,p_change:n,p_reason:r})),saved()]},
  edit:d=>{const n=$('x1').value.trim(),l=$('x2').value.trim(),r=$('x3').value;return[async()=>{await ok(db.from('profiles').update({full_name:n,level:l}).eq('id',d.id));if(r==='teacher')await ok(db.rpc('make_teacher',{p_user:d.id,p_name:n,p_bio:l}))},saved()]}};
document.addEventListener('click',e=>{const x=e.target.closest('[data-a]');if(x&&!x.disabled)act[x.dataset.a](x.dataset.id)});
document.addEventListener('change',e=>{const i=e.target.id;if(i==='who'){db.auth.as(e.target.value);U.view='home';run(()=>{})}if(i==='see')document.querySelectorAll('#np,#np2,#pwd').forEach(x=>x.type=e.target.checked?'text':'password');if(i==='tc'){U.tc=e.target.value;draw()}if(i==='f'){U.f=e.target.value;draw()}if(i==='lesson_minutes'||i==='cancel_hours'){const v=+e.target.value;run(()=>ok(db.from('settings').update({[i]:v}).eq('id',1)),saved())}});
document.addEventListener('input',e=>{if(e.target.id==='q'&&!e.isComposing){U.q=e.target.value;draw()}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.id;
  if(f==='in'){const c={email:$('em').value.trim(),password:$('pwd').value};run(()=>ok(db.auth.signInWithPassword(c)))}
  if(f==='su'){const c={email:$('em').value.trim(),password:$('pwd').value,options:{data:{full_name:$('fn').value.trim()}}};if(/^http/.test(location.protocol))c.options.emailRedirectTo=location.origin+location.pathname;let m='';run(async()=>{const r=await ok(db.auth.signUp(c));up=false;$('msg').dataset.m=r.session?'':'1'}).then(()=>{if($('msg').dataset.m==='1'){$('msg').dataset.m='';say(L('Mở email và bấm link xác nhận để hoàn tất đăng ký.','请打开邮箱，点击确认链接完成注册。'))}})}
  if(f==='fg'){const m=$('em').value.trim();run(()=>ok(db.auth.resetPasswordForEmail(m,back())),L('Nếu email có tài khoản, thư đổi mật khẩu sẽ tới trong vài phút. Kiểm tra cả mục Spam.','如果该邮箱已有账号，几分钟内会收到邮件，请同时检查垃圾邮件。'))}
  if(f==='pw'){const password=$('np').value;if(password!==$('np2').value)return say(L('Hai mật khẩu chưa giống nhau.','两次输入的密码不一致。'));run(async()=>{await ok(db.auth.updateUser({password}));if(RESET)changed=true;else setpw=fp=dead=false;if(web)history.replaceState(null,'',location.pathname)},L('Đã đổi mật khẩu','密码已修改'))}
  if(f==='df'){const[fn,m]=go[U.dlg.k](U.dlg);box(null);run(fn,m)}});
const danger=k=>{if(/^sb_secret_/.test(k))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch{return false}};
const stop=(h,p)=>{$('app').innerHTML=`<section><h2>${h}</h2><p>${p}</p></section>`};
const url=(C.url||'').trim().replace(/\/(rest\/v1\/?)?$/,''),key=(C.key||'').trim();
if(DEMO){db=window.DEMO;run(()=>{})}
else if(danger(key))stop('Sai loại khóa, hãy dừng lại','Bạn đang dán khóa bí mật (Secret key hoặc service_role). Nếu đã đưa web lên mạng với khóa này, hãy vào Supabase thu hồi và tạo khóa mới ngay. Sau đó dán Publishable key vào config.js.');
else if(!/^https:\/\/\S+/.test(url)||!key)stop('Chưa nối với Supabase','Mở file config.js, dán Project URL và Publishable key vào 2 dòng trống, lưu lại rồi mở web lần nữa.');
else{db=supabase.createClient(url,key);db.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){setpw=true;draw()}});draw();run(()=>{});
  fetch(url+'/auth/v1/settings',{headers:{apikey:key}}).then(r=>r.json()).then(j=>{cfg={google:!!j.external?.google,off:!!j.disable_signup};if(!me&&!wait&&!$('em')?.value)draw()}).catch(()=>{});
  const tick=()=>{if(!me||setpw||wait||ops||document.hidden||$('dlg').open||/^(link)$/.test(document.activeElement?.id))return;const o=sig;load().then(()=>{if(sig!==o||Date.now()-drawn>3e5)draw()}).catch(()=>{})};setInterval(tick,30000);document.addEventListener('visibilitychange',tick)}
}
