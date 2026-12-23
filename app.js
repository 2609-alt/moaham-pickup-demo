const STORE_KEY = 'moaham-demo-v1';
const initialState = {
  student: null,
  slots: [
    { id: 'A', item: '그래프용 자 세트', category: '수학 도구', state: 'available', borrower: null, due: null },
    { id: 'B', item: '조도 센서 키트', category: '과학 실험 도구', state: 'available', borrower: null, due: null },
    { id: 'C', item: '보드마카 4색 세트', category: '교실 공용 물품', state: 'available', borrower: null, due: null }
  ],
  activity: [
    { text: 'A 그래프용 자 60° · B 조도 센서 0° · C 보드마카 140°', time: '품목별 서보 위치' },
    { text: '장치 연결 확인 완료', time: '오늘 09:10 · 시연 장치' }
  ],
  activeAction: null,
  currentView: 'dashboard',
  deviceUrl: 'http://10.150.2.74',
  deviceConnected: false,
  currentAngle: 60
};
function cloneInitialState(){return JSON.parse(JSON.stringify(initialState));}
let state = readState();
state.deviceStatus = 'disconnected';
state.deviceError = '';
state.lastDeviceCheck = null;
let toastTimer;
function readState(){
 try{
  const stored=JSON.parse(localStorage.getItem(STORE_KEY));
  const result=stored?{...cloneInitialState(),...stored,activeAction:null,currentView:'dashboard',deviceConnected:false,deviceUrl:stored.deviceUrl||initialState.deviceUrl,currentAngle:stored.currentAngle===20?60:stored.currentAngle??60}:cloneInitialState();
  if(Array.isArray(result.slots)){
   const demoBorrow=result.slots.find(s=>s.id==='B'&&s.borrower==='학생 B');
   if(demoBorrow){demoBorrow.state='available';demoBorrow.borrower=null;demoBorrow.due=null;}
  }
  return result;
 }catch{return cloneInitialState();}
}
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
const icons={
  home:'<svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
  box:'<svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v9l9 5 9-5V8M12 13v9"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  cpu:'<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 1v4m6-4v4m-6 14v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4"/></svg>',
  settings:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1L13 7.3h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 2Z" transform="translate(-1 -1)"/></svg>',
  bell:'<svg viewBox="0 0 24 24"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
  arrow:'<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  chevron:'<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  borrow:'<svg viewBox="0 0 24 24"><path d="M5 7h14v14H5zM8 3v8m8-8v8M9 15h6"/></svg>',
  wifi:'<svg viewBox="0 0 24 24"><path d="M5 9a11 11 0 0 1 14 0M8 12a6.5 6.5 0 0 1 8 0m-5 4h2m-1 4h.01"/></svg>'
};
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function wheelSvg(){return `<svg class="wheel" viewBox="0 0 240 240" aria-label="A, B, C 세 칸 회전판"><circle cx="120" cy="120" r="111" fill="#eaf3e8"/><path d="M120 120V9A111 111 0 0 1 216.1 64.5Z" fill="#d4f17a"/><path d="M120 120 216.1 64.5A111 111 0 0 1 120 231Z" fill="#57c3a3"/><path d="M120 120v111A111 111 0 0 1 23.9 64.5Z" fill="#f9a875"/><path d="M120 120 23.9 64.5A111 111 0 0 1 120 9Z" fill="#e8f0e5"/><circle cx="120" cy="120" r="111" fill="none" stroke="#b5c7b9" stroke-width="3"/><path d="M120 120V10M120 120l96-55M120 120v111M120 120 24 65" stroke="#fff" stroke-width="4"/><text x="120" y="54" text-anchor="middle" class="wheel-label">A</text><text x="174" y="104" text-anchor="middle" class="wheel-label">B</text><text x="120" y="194" text-anchor="middle" class="wheel-label-light">C</text><text x="66" y="104" text-anchor="middle" class="wheel-label">●</text></svg>`;}
function slotIcon(){return `<div class="loan-icon">${icons.box}</div>`;}
function formatNow(){return new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});}
function renderLogin(){
 document.getElementById('app').innerHTML=`<div class="login-page"><section class="login-visual"><div class="brand"><div class="brand-mark">${icons.box}</div><div class="brand-name">모아함 <span>pick-up</span></div></div><div><div class="eyebrow" style="color:#b8ded4">SMART CLASSROOM PICKUP</div><h1>필요한 물품을<br>더 간편하게 빌려요.</h1><p>학교 계정으로 접속해 칸을 고르면, 회전형 픽업 스테이션이 선택한 물품을 찾아줍니다.</p></div><div class="login-orbit"><div class="wheel-wrap"><div class="wheel-notch"></div>${wheelSvg()}<div class="wheel-center"></div></div></div><small style="color:#9bb2b5;position:relative;z-index:1">공용 물품 대여 시연 · Wi-Fi 장치 연동 UI</small></section><section class="login-form-side"><form class="login-form" id="login-form"><div class="eyebrow">STUDENT ACCESS</div><h2>시연 계정으로 시작</h2><p>실제 학교 로그인 연동 전, 화면 기능을 체험할 수 있어요.</p><label class="field-label" for="student-name">표시할 이름</label><input id="student-name" class="field" name="name" placeholder="예: 학생 A" value="학생 A" required maxlength="24"><div class="demo-note"><b>시연 모드 안내</b><br>현재는 학교 계정 서버와 연결되지 않습니다. 비밀번호나 실제 학교 로그인 정보는 입력하지 말고, 이름만 넣어 체험하세요.</div><button class="btn btn-primary" type="submit">시연 계정으로 로그인 ${icons.arrow}</button><div class="login-footer">대여 내역은 이 브라우저에만 저장됩니다.</div></form></section></div>`;
}
function navItem(id,label,icon,badge=''){return `<button class="nav-item ${state.currentView===id?'active':''}" data-view="${id}">${icons[icon]}<span>${label}</span>${badge?`<span class="nav-badge">${badge}</span>`:''}</button>`;}
function sidebar(){
 const myCount=state.slots.filter(s=>s.borrower===state.student?.name).length;
 return `<aside class="sidebar"><div class="brand"><div class="brand-mark">${icons.box}</div><div class="brand-name">모아함 <span>pick-up</span></div></div><div class="nav-group"><p class="side-label">WORKSPACE</p><div class="nav-list">${navItem('dashboard','대시보드','home')}${navItem('loans','내 대여','box',myCount?String(myCount):'')}${navItem('activity','활동 기록','clock')}${navItem('device','기기 상태','cpu')}</div></div><div class="side-bottom"><div class="support-card"><b>장치 연결 도움말</b><p>현재 브라우저에서 동작을 시뮬레이션합니다.</p><button class="text-btn" data-view="device">연결 방식 보기 ${icons.arrow}</button></div><div class="profile"><div class="avatar">${esc((state.student?.name||'학').slice(0,1))}</div><div class="profile-text"><b>${esc(state.student?.name||'시연 학생')}</b><small>시연 계정 · 학생</small></div><button class="icon-btn" style="width:30px;height:30px;border:0;background:transparent" data-action="logout" title="로그아웃">⋯</button></div></div></aside>`;
}
function topbar(){return `<div class="topbar"><div class="breadcrumb">모아함 <span style="color:#c2cccb">/</span> ${({dashboard:'대시보드',loans:'내 대여',activity:'활동 기록',device:'기기 상태'})[state.currentView]}</div><div class="top-actions"><div class="date-chip">${new Date().toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})}</div><button class="icon-btn" title="알림">${icons.bell}<i class="notif-dot"></i></button><div class="avatar">${esc((state.student?.name||'학').slice(0,1))}</div></div></div>`;}
function slotCard(s){const available=s.state==='available';return `<article class="slot-card"><div class="slot-top"><div class="slot-letter">${s.id}</div><span class="status ${available?'available':'loaned'}">${available?'대여 가능':'대여 중'}</span></div><h3>${esc(s.item)}</h3><p>${esc(s.category)}</p><div class="slot-meta"><small>${available?'픽업 스테이션':'대여자'}</small><b>${available?'준비 완료':esc(s.borrower||'학생')}</b></div>${available?`<button class="btn btn-soft" data-action="borrow" data-slot="${s.id}">이 칸 대여하기 ${icons.chevron}</button>`:s.borrower===state.student?.name?`<button class="btn btn-secondary" data-action="return" data-slot="${s.id}">반납하기</button>`:`<button class="btn btn-secondary" disabled>현재 대여 중</button>`}</article>`;}
function myLoans(){const mine=state.slots.filter(s=>s.borrower===state.student?.name);if(!mine.length)return `<div class="empty-state">아직 대여 중인 물품이 없어요.<br>위에서 필요한 물품을 선택해 보세요.</div>`;return mine.map(s=>`<div class="loan-row">${slotIcon()}<div class="loan-info"><b>${esc(s.item)}</b><small>${s.id}칸 · 오늘 ${esc(s.due||'반납 시간 확인')}</small></div><button class="btn btn-secondary" data-action="return" data-slot="${s.id}">반납</button></div>`).join('');}
function activities(){return state.activity.slice(0,5).map(a=>`<div class="activity-row"><i class="activity-dot"></i><div class="activity-text">${esc(a.text)}<small>${esc(a.time)}</small></div></div>`).join('')||'<div class="empty-state">아직 기록이 없습니다.</div>';}
function welcome(){return `<div class="welcome-row"><div><div class="eyebrow">YOUR CLASSROOM, READY</div><h1>안녕하세요, ${esc(state.student.name)}님 👋</h1><p>필요한 공용 물품을 선택하고 바로 대여해 보세요.</p></div><div class="welcome-actions"><button class="btn btn-secondary" data-view="activity">${icons.clock} 기록 보기</button><button class="btn btn-primary" data-action="scroll-slots">물품 둘러보기 ${icons.arrow}</button></div></div>`;}
function dashboard(){
 const available=state.slots.filter(s=>s.state==='available').length; const mine=state.slots.filter(s=>s.borrower===state.student.name).length;
 return `${welcome()}<div class="hero-grid"><section class="hero-card"><div class="hero-copy"><div class="hero-tag"><i class="live-dot"></i> SMART PICKUP STATION · DEMO</div><h2>${state.activeAction?activeHeadline():`웹 버튼으로<br>서보를 움직여요.`}</h2><p>${state.activeAction?activeDescription():'D6 서보는 A 그래프용 자 60° · B 조도 센서 0° · C 보드마카 140°로 이동합니다. A/B/C 회전판은 화면 시연입니다.'}</p>${state.activeAction?activeActionButton():`<button class="btn hero-cta" data-action="scroll-slots">대여 가능한 물품 보기 ${icons.arrow}</button>`}</div><div class="hero-visual"><div class="wheel-wrap"><div class="wheel-notch"></div>${wheelSvg()}<div class="wheel-center"></div></div></div></section><div class="device-side"><section class="device-card"><div class="device-head"><b>스테이션 연결</b><div class="device-mini">${icons.wifi}</div></div><div class="connect-state"><i class="live-dot"></i> ${state.deviceConnected?'UNO R4 WiFi 연결됨':'시연 모드'}</div><p>${state.deviceConnected?`실제 서보 · 현재 ${state.currentAngle}°`:state.deviceUrl?'연결 주소 저장됨 · 연결 테스트 필요':'브라우저에서만 동작 중'}</p><div class="device-meta"><div><small>기기</small><b>MOAHAM-01</b></div><div><small>출력</small><b>D6 Servo</b></div></div></section><div class="metrics"><div class="metric-card"><div class="metric-label">대여 가능</div><div class="metric-value">${available}<span> / 3칸</span></div></div><div class="metric-card"><div class="metric-label">내 대여</div><div class="metric-value">${mine}<span>개</span></div></div></div></div></div><div id="slots-area"><div class="section-head"><div><h2>픽업 스테이션 <span class="sub">필요한 칸을 선택하세요</span></h2></div><button class="section-link" data-view="device">기기 안내 보기 ${icons.arrow}</button></div><div class="slots-grid">${state.slots.map(slotCard).join('')}</div></div><div class="lower-grid"><section class="panel"><div class="panel-head"><h2>내가 대여 중인 물품</h2><span>${mine}개</span></div>${myLoans()}</section><section class="panel"><div class="panel-head"><h2>최근 활동</h2><button class="section-link" data-view="activity">전체 보기</button></div>${activities()}</section></div>`;
}
function activeHeadline(){
 const a=state.activeAction,s=slot(a.slotId);
 if(!s)return '서보 동작을 준비하고 있어요.';
 if(a.stage==='moving')return s.id+'칸 위치로<br>이동하고 있어요.';
 if(a.stage==='ready')return s.id+'칸 위치 선택 완료';
 if(a.stage==='verifying')return '대여 기록을<br>반영하고 있어요.';
 return s.id+'칸을 정리하고 있어요.';
}
function activeDescription(){
 const a=state.activeAction;
 if(a.stage==='moving')return '선택한 물품의 각도 '+a.angle+'°를 D6 서보에 보냅니다.';
 if(a.stage==='ready')return '실제 물품을 직접 확인한 뒤 버튼을 누르세요. 대여 기록은 이 브라우저의 시연 데이터입니다.';
 if(a.stage==='verifying')return '선택한 각도를 유지하고 이 브라우저의 대여 기록을 업데이트합니다.';
 return '기기 상태를 확인하고 있어요.';
}
function activeActionButton(){const a=state.activeAction;if(a.stage==='moving')return `<button class="btn hero-cta" data-action="cancel-action">동작 취소</button>`;if(a.stage==='ready')return `<button class="btn hero-cta" data-action="${a.type==='borrow'?'confirm-pickup':'confirm-return'}">${a.type==='borrow'?'물품을 꺼냈어요':'물품을 넣고 반납 확인'} ${icons.arrow}</button>`;return `<button class="btn hero-cta" disabled>센서 확인 중…</button>`;}
function loansPage(){return `<div class="welcome-row"><div><div class="eyebrow">MY CHECKOUTS</div><h1>내 대여</h1><p>현재 내가 대여 중인 공용 물품을 확인하고 반납할 수 있어요.</p></div></div><section class="page-card"><div class="panel-head"><h2>대여 목록</h2><span>브라우저 시연 데이터</span></div>${myLoans()}</section><div class="notice">대여 현황은 현재 브라우저에 저장되는 시연 데이터입니다. 실제 학교 계정 및 공용 서버와는 연결되어 있지 않습니다.</div>`;}
function activityPage(){return `<div class="welcome-row"><div><div class="eyebrow">ACTIVITY LOG</div><h1>활동 기록</h1><p>대여와 반납 동작의 최근 기록입니다.</p></div><button class="btn btn-secondary" data-action="clear-history">기록 지우기</button></div><section class="page-card"><div class="table-wrap"><table class="data-table"><thead><tr><th>내용</th><th>사용자</th><th>시각</th><th>상태</th></tr></thead><tbody>${state.activity.map(a=>`<tr><td>${esc(a.text)}</td><td>${esc(a.actor||'기기')}</td><td>${esc(a.time)}</td><td><span class="status available">완료</span></td></tr>`).join('')||'<tr><td colspan="4">기록이 없습니다.</td></tr>'}</tbody></table></div></section>`;}
function wheelBlock(){return `<div class="device-illustration"><div class="wheel-wrap"><div class="wheel-notch"></div>${wheelSvg()}<div class="wheel-center"></div></div></div>`;}
function devicePage(){const linkState=state.deviceConnected?'UNO R4 WiFi 연결됨':state.deviceUrl?'주소 저장됨 · 미연결':'시연 모드';return `<div class="welcome-row"><div><div class="eyebrow">DEVICE CONTROL</div><h1>서보 제어</h1><p>A 그래프용 자 60° · B 조도 센서 0° · C 보드마카 140°</p></div></div><section class="page-card"><div class="device-layout">${wheelBlock()}<div><div class="eyebrow">MOAHAM-01</div><h2 class="page-title" style="font-size:21px;margin-top:7px">UNO R4 WiFi 연결</h2><p class="page-desc">보드 IP 주소를 입력한 뒤 연결 확인을 눌러 주세요. 첫 연결은 버튼을 직접 눌러 브라우저의 로컬 네트워크 권한을 요청합니다.</p><form id="device-connect-form" class="connect-form"><label class="field-label" for="device-url">기기 주소</label><div class="connect-input-row"><input class="field" id="device-url" name="url" placeholder="http://192.168.0.42" value="${esc(state.deviceUrl)}"><button class="btn btn-primary" type="submit">연결 확인</button></div></form><div style="margin:10px 0 16px"><a class="btn btn-secondary" href="${esc((state.deviceUrl||initialState.deviceUrl).replace(/\/+$/,''))}/" target="_blank" rel="noopener">기기 자체 제어 페이지 열기 ↗</a><small style="display:block;color:var(--muted);margin-top:7px">브라우저가 GitHub Pages의 로컬 장치 연결을 차단하면 이 페이지에서 직접 서보를 제어할 수 있어요.</small></div><div class="setting-row"><div><b>상태</b><small>${state.deviceConnected?'선택한 물품의 서보 명령을 실제 보드로 전송합니다.':'연결 주소를 입력하고 확인하세요.'}</small></div><span class="pill-muted">${linkState}</span></div><div class="servo-test"><div class="servo-test-head"><div><b>물품별 서보 위치</b><small>대여할 때 해당 칸의 각도를 보냅니다.</small></div><strong>${state.currentAngle}°</strong></div><div class="servo-buttons"><button class="btn btn-secondary" data-action="servo-angle" data-angle="60">A 그래프용 자 · 60°</button><button class="btn btn-secondary" data-action="servo-angle" data-angle="0">B 조도 센서 · 0°</button><button class="btn btn-soft" data-action="servo-angle" data-angle="140">C 보드마카 · 140°</button></div></div><div class="notice">UNO R4 WiFi의 D6 서보가 선택한 각도로 움직입니다. 0°와 140°는 링크 구조에 따라 기계적 끝에 닿을 수 있으니 걸림이 없는지 확인하세요. A/B/C 회전판, 센서와 대여 기록은 화면 시연입니다.</div></div></div></section><div class="section-head"><h2>슬롯 위치 · 화면 시연</h2></div><div class="slots-grid">${state.slots.map(s=>`<article class="slot-card"><div class="slot-top"><div class="slot-letter">${s.id}</div><span class="status ${s.state==='available'?'available':'loaned'}">${s.state==='available'?'비어 있음':'대여 중'}</span></div><h3>${esc(s.item)}</h3><p>${esc(s.category)}</p></article>`).join('')}</div>`;}

function slot(id){return state.slots.find(s=>s.id===id);}
function slotTargetAngle(id){return ({A:60,B:0,C:140})[id]??60;}
function render(){if(!state.student){renderLogin();return;}const pages={dashboard,loans:loansPage,activity:activityPage,device:devicePage};document.getElementById('app').innerHTML=`<div class="app-shell">${sidebar()}<main class="main">${topbar()}${(pages[state.currentView]||dashboard)()}</main></div>`;if(state.activeAction?.stage==='moving'){document.querySelectorAll('.wheel').forEach(w=>w.classList.add('spin-wheel'));}enhanceUI();}
function showToast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);}
function addActivity(text,actor=state.student?.name||'기기'){state.activity.unshift({text,actor,time:`오늘 ${formatNow()}`});state.activity=state.activity.slice(0,30);}
function normalizeDeviceUrl(value){let url=value.trim();if(!url)return '';if(!/^https?:\/\//i.test(url))url='http://'+url;return url.replace(/\/+$/,'');}
async function requestDevice(path, timeoutMs=4500){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),timeoutMs);
 try{return await fetch(state.deviceUrl+path,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});}
 finally{clearTimeout(timeout);}
}
async function connectDevice(options={}){
 const silent=options.silent===true;
 const input=document.getElementById('device-url');
 const url=normalizeDeviceUrl(silent?state.deviceUrl:(input?.value||state.deviceUrl));
 if(!url){if(!silent)showToast('기기 IP 주소를 입력해 주세요.');return false;}
 if(state.deviceStatus==='connecting')return false;
 state.deviceUrl=url;
 state.deviceConnected=false;
 state.deviceStatus='connecting';
 state.deviceError='';
 save();
 render();
 if(!silent)showToast('보드 상태를 확인하는 중…');
 try{
  const response=await requestDevice('/api/status');
  if(!response.ok)throw new Error('http');
  const data=await response.json();
  if(!data.ok)throw new Error('response');
  state.deviceConnected=true;
  state.deviceStatus='online';
  state.deviceError='';
  state.lastDeviceCheck=Date.now();
  if(Number.isFinite(Number(data.angle)))state.currentAngle=Number(data.angle);
  if(!silent)addActivity('UNO R4 WiFi 연결 확인','MOAHAM-01');
  save();
  render();
  if(!silent)showToast('UNO R4 WiFi 연결 완료');
  return true;
 }catch(error){
  state.deviceConnected=false;
  state.deviceStatus='offline';
  state.deviceError=error.name==='AbortError'
   ?'보드 응답 시간이 초과됐어요. 보드 전원과 같은 Wi-Fi 연결을 확인하세요.'
   :error.name==='TypeError'
    ?'브라우저가 GitHub Pages에서 로컬 장치로의 연결을 차단했을 수 있어요. 연결 확인을 다시 누르거나 아래 기기 자체 제어 페이지를 열어 주세요.'
    :'보드 응답이 없어요. IP 주소와 같은 Wi-Fi 연결을 확인하세요.';
  state.lastDeviceCheck=Date.now();
  save();
  render();
  if(!silent)showToast('연결 실패 · 기기 상태 안내를 확인하세요.');
  return false;
 }
}
async function sendServoAngle(angle){
 if(![0,60,140].includes(angle))return false;
 if(!state.deviceUrl){
  state.currentAngle=angle;
  save();
  return true;
 }
 if(!state.deviceConnected&&!await connectDevice({silent:true})){
  showToast('보드에 연결하지 못했어요. 기기 상태를 확인해 주세요.');
  return false;
 }
 state.deviceStatus='sending';
 enhanceUI();
 try{
  const response=await requestDevice('/api/servo?angle='+angle);
  const data=await response.json();
  if(!response.ok||!data.ok)throw new Error('command');
  state.currentAngle=Number.isFinite(Number(data.angle))?Number(data.angle):angle;
  state.deviceConnected=true;
  state.deviceStatus='online';
  state.deviceError='';
  state.lastDeviceCheck=Date.now();
  addActivity('서보 '+state.currentAngle+'° 명령 전송','MOAHAM-01');
  save();
  return true;
 }catch(error){
  state.deviceConnected=false;
  state.deviceStatus='offline';
  state.deviceError='서보 명령에 실패했어요. 연결 상태와 브라우저 로컬 네트워크 권한을 확인하세요.';
  state.lastDeviceCheck=Date.now();
  save();
  render();
  showToast('서보 명령 실패 · 연결 상태를 확인하세요.');
  return false;
 }
}
async function startAction(type,id){
 if(state.activeAction){showToast('진행 중인 동작을 먼저 마쳐 주세요.');return;}
 const s=slot(id);
 if(!s)return;
 if(type==='borrow'&&s.state!=='available'){showToast('이미 대여 중인 칸이에요.');return;}
 if(type==='return'&&s.borrower!==state.student.name){showToast('내가 대여한 물품만 반납할 수 있어요.');return;}
 const angle=slotTargetAngle(id);
 const previousAngle=state.currentAngle;
 if(!await sendServoAngle(angle))return;
 state.activeAction={type,slotId:id,angle,previousAngle,stage:'moving'};
 save();
 render();
 setTimeout(()=>{
  if(!state.activeAction||state.activeAction.slotId!==id)return;
  state.activeAction.stage='ready';
  save();
  render();
  showToast(s.id+'칸 · 서보 '+angle+'° 위치 선택 완료');
 },1800);
}
async function finishAction(type){
 const a=state.activeAction;
 if(!a||a.type!==type)return;
 a.stage='verifying';
 save();
 render();
 setTimeout(()=>{
  const current=slot(a.slotId);
  if(!current){state.activeAction=null;render();return;}
  if(type==='borrow'){
   current.state='loaned';current.borrower=state.student.name;current.due='오늘 16:30';
   addActivity(current.id+'칸 '+current.item+' 대여 완료');
  }else{
   current.state='available';current.borrower=null;current.due=null;
   addActivity(current.id+'칸 '+current.item+' 반납 완료');
  }
  const selectedAngle=a.angle;
  state.activeAction=null;
  save();
  render();
  showToast((type==='borrow'?'대여 기록 저장':'반납 기록 저장')+' · 서보 '+selectedAngle+'° 유지');
 },900);
}
function openModal(html){const wrap=document.createElement('div');wrap.className='modal-backdrop';wrap.id='modal-backdrop';wrap.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(wrap);wrap.addEventListener('click',e=>{if(e.target===wrap)wrap.remove();});}
document.addEventListener('submit',e=>{if(e.target.id==='device-connect-form'){e.preventDefault();connectDevice();return;}if(e.target.id==='login-form'){e.preventDefault();const name=new FormData(e.target).get('name').trim();if(!name)return;state.student={name};state.currentView='dashboard';addActivity('시연 계정 로그인',name);save();render();showToast(`${name}님, 환영합니다.`);}});
document.addEventListener('click',e=>{
 const view=e.target.closest('[data-view]');if(view){state.currentView=view.dataset.view;save();render();return;}
 const btn=e.target.closest('[data-action]');if(!btn)return;const action=btn.dataset.action,id=btn.dataset.slot;
 if(action==='scroll-slots'){document.getElementById('slots-area')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(action==='logout'){state.student=null;state.currentView='dashboard';state.activeAction=null;save();render();return;}
 if(action==='borrow'||action==='return'){
  const s=slot(id);const type=action;
  openModal(`<h2>${type==='borrow'?'물품 대여 요청':'물품 반납 요청'}</h2><p>${id}칸 · ${esc(s.item)} · ${esc(s.category)}</p><div class="action-step"><div class="device-mini">${icons.cpu}</div><div><b style="font-size:12px">선택 위치 ${slotTargetAngle(id)}°로 이동</b><small style="display:block;color:var(--muted);font-size:10px">서보만 실제 작동하며 슬롯 회전과 대여 처리는 화면 시연입니다.</small></div></div><div class="modal-actions"><button class="btn btn-secondary" data-action="close-modal">취소</button><button class="btn btn-primary" data-action="begin-${type}" data-slot="${id}">기기에 요청 보내기 ${icons.arrow}</button></div>`);return;
 }
 if(action==='close-modal'){document.getElementById('modal-backdrop')?.remove();return;}
 if(action==='begin-borrow'||action==='begin-return'){document.getElementById('modal-backdrop')?.remove();startAction(action==='begin-borrow'?'borrow':'return',id);return;}
 if(action==='confirm-pickup'){finishAction('borrow');return;}
 if(action==='confirm-return'){finishAction('return');return;}
 if(action==='cancel-action'){const previous=state.activeAction?.previousAngle??60;sendServoAngle(previous).then(ok=>{if(!ok)return;state.activeAction=null;save();render();showToast('동작 취소 · 이전 각도 '+previous+'° 복귀');});return;}
 if(action==='servo-angle'){sendServoAngle(Number(btn.dataset.angle)).then(ok=>{if(ok){render();showToast(state.deviceConnected?`실제 서보에 ${btn.dataset.angle}° 명령 전송`:`시연 모드 · ${btn.dataset.angle}°`);}});return;}
 if(action==='disconnect-device'){state.deviceConnected=false;state.deviceStatus='disconnected';state.deviceError='';save();render();showToast('웹 제어 연결을 해제했어요.');return;}
 if(action==='clear-history'){state.activity=[];save();render();showToast('활동 기록을 지웠어요.');return;}
});
render();

function enhanceUI(){
 const connected=state.deviceConnected;
 const busy=state.deviceStatus==='connecting'||state.deviceStatus==='sending';
 const support=document.querySelector('.support-card p');
 if(support)support.textContent='A 60° · B 0° · C 140° 서보 위치';
 const heroTag=document.querySelector('.hero-tag');
 if(heroTag)heroTag.textContent=connected?'MOAHAM · LIVE SERVO CONTROL':'MOAHAM · DEVICE DEMO';
 const heroText=document.querySelector('.hero-copy>p');
 if(heroText&&!state.activeAction){
  heroText.textContent=connected
   ?'UNO R4 WiFi에 연결됨 · D6 서보를 품목별 각도로 조종합니다: 자 세트 60°, 조도 센서 0°, 보드마카 140°.'
   :'기기 상태에서 연결하면 A/B/C 품목 선택에 따라 D6 서보를 60°/0°/140°로 이동합니다. 슬롯 회전판은 화면 시연입니다.';
 }
 const deviceCard=document.querySelector('.device-card');
 if(deviceCard){
  const stateLine=deviceCard.querySelector('.connect-state');
  const detail=deviceCard.querySelector('p');
  if(stateLine){stateLine.textContent=connected?'● UNO R4 WiFi 연결됨':busy?'● 연결 확인 중':state.deviceUrl?'● 연결 끊김':'● 보드 미연결';stateLine.classList.toggle('is-online',connected);stateLine.classList.toggle('is-offline',!connected&&!busy);}
  if(detail)detail.textContent=connected?'실제 서보 · 현재 '+state.currentAngle+'°':state.deviceError||'서보 제어를 시작하려면 기기를 연결하세요.';
  let controls=document.getElementById('dashboard-servo-controls');
  if(!controls){
   controls=document.createElement('div');
   controls.id='dashboard-servo-controls';
   controls.className='dashboard-servo-controls';
   const ruler=document.createElement('button');
   ruler.type='button';ruler.className='btn btn-secondary';
   ruler.dataset.action='servo-angle';ruler.dataset.angle='60';ruler.textContent='A 자 · 60°';
   const sensor=document.createElement('button');
   sensor.type='button';sensor.className='btn btn-secondary';
   sensor.dataset.action='servo-angle';sensor.dataset.angle='0';sensor.textContent='B 조도 · 0°';
   const marker=document.createElement('button');
   marker.type='button';marker.className='btn btn-soft';
   marker.dataset.action='servo-angle';marker.dataset.angle='140';marker.textContent='C 마카 · 140°';
   controls.append(ruler,sensor,marker);
   deviceCard.appendChild(controls);
   const setup=document.createElement('button');
   setup.type='button';setup.className='text-btn device-settings-link';
   setup.dataset.view='device';setup.textContent='기기 연결 설정 보기 →';
   deviceCard.appendChild(setup);
  }
  controls.querySelectorAll('[data-action="servo-angle"]').forEach(button=>{
   button.disabled=busy;
   button.setAttribute('aria-label',button.dataset.angle+'도 서보 명령');
  });
 }
 const deviceIntro=state.currentView==='device'?document.querySelector('.welcome-row p'):null;
 if(deviceIntro)deviceIntro.textContent='A 그래프용 자 60° · B 조도 센서 0° · C 보드마카 140°';
 const pageDesc=document.querySelector('.device-layout .page-desc');
 if(pageDesc)pageDesc.textContent='A 그래프용 자 60° · B 조도 센서 0° · C 보드마카 140°로 D6 서보 위치를 선택합니다.';
 const statusSmall=document.querySelector('.setting-row small');
 if(statusSmall){
  statusSmall.textContent=connected
   ?'실제 보드에 명령을 보냅니다. 마지막 응답 '+(state.lastDeviceCheck?new Date(state.lastDeviceCheck).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}):'방금')
   :state.deviceError|| (busy?'보드 상태를 확인하고 있어요.':'주소를 저장하면 다시 열 때 자동 연결을 시도합니다.');
 }
 const statusPill=document.querySelector('.setting-row .pill-muted');
 if(statusPill){
  statusPill.textContent=connected?'실제 연결':busy?'확인 중':state.deviceUrl?'연결 끊김':'미연결';
  statusPill.classList.add('connection-badge');
  statusPill.classList.toggle('is-online',connected);
  statusPill.classList.toggle('is-offline',!connected&&!busy);
 }
 const deviceButtons=document.querySelectorAll('.servo-test [data-action="servo-angle"]');
 deviceButtons.forEach(button=>{
  button.disabled=busy;
  if(!state.deviceUrl)button.title='기기 연결 전에는 화면 시연만 바뀝니다.';
 });
 const notice=document.querySelector('.device-layout .notice');
 if(notice)notice.textContent='실제로 움직이는 부품은 D6 서보입니다. A/B/C 회전판 애니메이션과 대여 기록은 화면 시연입니다. 0°는 서보 끝 범위이므로 처음에는 연결 고리가 기구물에 걸리지 않는지 확인하세요.';
 const formButton=document.querySelector('#device-connect-form button[type="submit"]');
 if(formButton){formButton.disabled=busy;formButton.textContent=busy?'연결 확인 중…':'연결 확인';}
 const settingRow=document.querySelector('.device-layout .setting-row');
 if(settingRow&&connected&&!document.getElementById('disconnect-device-button')){
  const disconnect=document.createElement('button');
  disconnect.id='disconnect-device-button';disconnect.type='button';
  disconnect.className='btn btn-secondary disconnect-device-button';
  disconnect.dataset.action='disconnect-device';disconnect.textContent='연결 해제';
  settingRow.appendChild(disconnect);
 }
}

