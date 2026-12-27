'use strict';
const icons={
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 help:'<circle cx="12" cy="12" r="9.2"/><path d="M9.3 9a2.8 2.8 0 1 1 4.4 2.3c-1.2.8-1.7 1.1-1.7 2.3M12 17h.01"/>',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="M16.5 7.5 14 14l-6.5 2.5L10 10z"/><path d="m10 10 4 4"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 undo:'<path d="M4 9V4M4 9h5M4 9a8.5 8.5 0 1 1 .4 7"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
 check:'<circle cx="12" cy="12" r="9.5"/><path d="m8 12 3 3 5-6"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.25"/>',
 save:'<path d="M3 7v14h18V7l-4-4H3v4z"/><path d="M7 3v6h9V3M7 21v-8h10v8"/>',
 find:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 leaf:'<circle cx="12" cy="12" r="8"/><path d="M12 1v1m0 20v1M1 12h1m20 0h1"/>'
};
function ico(name){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
const el=id=>document.getElementById(id);
const main=el('main'),modal=el('modal'),sheet=el('sheet');
const {cities,sources}=dataset;
const {sample,shortlist,active,analyze,optionFit}=matchEngine;
let state='home',size=20,answers=[],pos=0,viewId,searchVal='',lastScroll=0,toastTimer,picks=[],resume=false;
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=ico(e.dataset.icon));
const btn=(act,cls,copy)=>'<button data-act="'+act+'" class="'+cls+'">'+copy+'</button>';
const tag=s=>'<span class="tag">'+s+'</span>';
const label=(i,k)=>questions[i].options[ABC.indexOf(k)][0];
const names=(i,choices)=>[...choices].map(k=>label(i,k)).join('、');
const pad=i=>String(i).padStart(2,'0');
const regions=['全球','亚洲','欧洲','非洲','北美洲','南美洲','大洋洲'];
let scope='全球', atlasZone='全球', featuredOnly=false, atlasFeatured=false, atlasTheme='';
const specials=cities.filter(c=>c.theme);
const themes=[...new Set(specials.map(c=>c.theme))];
function collectionNav(featured,act){
 return '<div class="collections" role="group" aria-label="城市范围">'+['全部城市','特色城市'].map((t,i)=>
  `<button data-act="${act}" data-i="${i}" aria-pressed="${featured===!!i}">${t}<span>${i?specials.length:cities.length}</span></button>`).join('')+'</div>'
}
const collection=(zone,featured)=>(featured?specials:cities).filter(c=>zone==='全球'||c.zone===zone);
const infoLabel=c=>c.theme?'特色城市 · '+({macau:'老街与会展',zhuhai:'海滨与科技'}[c.slug]||c.theme):formatPop(c);
const province=c=>c.p+' · '+c.zone;
const formatPop=c=>'城区约 '+(c.pop/10000).toLocaleString('zh-CN',{maximumFractionDigits:1,minimumFractionDigits:1})+' 万人';
const locationLine=c=>'<p class="geo">'+c.en+' · '+infoLabel(c)+'</p>';
const regionsNav=(sel,act)=>'<div class="regions" role="group" aria-label="按洲筛选">'+regions.map(area=>'<button data-act="'+act+'" data-zone="'+area+'" aria-pressed="'+(sel===area)+'">'+area+'</button>').join('')+'</div>';
const riskNote=c=>'<p class="minor footnote">'+([172,494,56,99,168,192,394,68,405,95,310,111,311,467,270,411,276,190,258,289,354].includes(c.id+1)?'这里只展示生活偏好与当地风物。现实情况或通行条件可能与资料有很大差异，请勿据此安排行程。':'结果按生活偏好匹配。未评估目的地的实时安全、居留资格、语言门槛或实际租金。')+'</p>';
function notify(s){let e=el('toast');e.textContent=s;e.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.style.display='none',2800)}
function paint(page,html){
  state=page;document.body.className=page;main.innerHTML=html;
  document.title=({home:'哪座城市最适合你？',quiz:'选择你的生活',result:'城市匹配结果'})[page]+' · 城市人格全球版';
  window.scrollTo(0,0);let head=main.querySelector('[tabindex="-1"]');if(head)head.focus({preventScroll:true});
}
function home(){
 answers=[];scope='全球';featuredOnly=false;
 paint('home',`<div class="landing">
 <h1>世界这么大，<br>你适合<span>住哪<svg aria-hidden="true" class="swipe" viewBox="0 0 281 23" fill="#db582d"><path d="M2 15Q92-4 199 4Q247 6 280 16L267 16L274 19Q146 5 12 21Z"/><path d="M26 21Q135 5 239 16Q117 11 26 23Z"/></svg></span>？</h1>
 <p>从全球 <b>${cities.length}</b> 座城市里，找一座想住下来的城。</p>
 <div class="launch">${btn('start20','primary',ico('compass')+'开始测试<small>20 题</small>')}${btn('start5','secondary',ico('bolt')+'5 题速测')}</div></div>`)
}
function start(n,extend=false){
 if(!extend){scope='全球';featuredOnly=false}
 const earlier=answers;
 size=n;pos=extend?5:0;resume=false;picks=[];
 answers=Array.from({length:n},(_,i)=>extend&&i<5?earlier[i]:null);
 quiz()
}
function quiz(){
 const q=questions[pos];
 const line=answers.map((a,i)=>'<i class="'+(i===pos?'current':a?'filled':a===''?'skipped':'')+'"></i>').join('');
 const opts=q.options.map(([title,desc],i)=>`<button type="button" aria-pressed="false" class="pick" data-act="choose" data-index="${i}">
 <span class="letter">${ABC[i]}</span><span class="choiceText"><strong>${title}</strong><span class="sub">${desc}</span></span></button>`).join('');
 const count=answers.filter(x=>x!==null).length;
 const end=pos===size-1;
 const go=resume&&count===size?'更新结果':end?(count<size-1||count===size-1&&answers[pos]!==null?'继续作答':'查看结果'):'下一题';
 paint('quiz',`<section class="panel questionnaire">
 <div class="between"><span class="kicker">${size===20?'完整测试':'快速测试'} · ${q.title}</span><span class="counter"><b>${pad(pos+1)}</b> / ${pad(size)}</span></div>
 <div class="progress" aria-hidden="true">${line}</div>
 <h2 class="prompt" tabindex="-1">${q.prompt}</h2>
 <div class="pickline"><p class="minor">${pos===18?'选 1 或 2 种想避开的情况':pos===19?'选 1 或 2 项，提高它们的权重':pos===6?'按日常感受选 1 或 2 种规模':'选 1 或 2 项，顺序不限'}</p><span id="counter" role="status"></span></div>
 <div class="choices" role="group" aria-label="最多选择两项">${opts}</div>
 <button type="button" class="neutral" data-act="neutral" aria-pressed="false"><span class="checkblank">${ico('check')}</span>${q.skip}</button>
 <div class="navline between">${btn('back','bare',ico('undo')+(pos?'上一题':'返回首页'))}
 <span class="keys">按字母选择，回车确认</span><button class="primary" data-act="next" id="next" disabled>${go}</button></div></section>`);
 sync()
}
function sync(){
 const v=answers[pos];
 main.querySelectorAll('.pick').forEach((b,i)=>{
  const on=!!v&&v.includes(ABC[i]);
  b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));
  b.querySelector('.letter').innerHTML=on?ico('check')+'<span class="sr">'+ABC[i]+'</span>':ABC[i]
 });
 main.querySelector('.neutral').setAttribute('aria-pressed',String(v===''));
 el('counter').textContent=v===''?(pos===19?'采用默认权重':'本题不计分'):'已选 '+(v||'').length+' / 2';
 el('next').disabled=v===null
}
function select(i){
 if(state!=='quiz'||i<0||i>=questions[pos].options.length)return;
 const cur=answers[pos]||'',k=ABC[i];
 if(cur.includes(k))answers[pos]=cur.replace(k,'')||null;
 else if(cur.length<2) answers[pos]=[...cur,k].sort().join('');
 else{notify('最多选两项，点已选项可以取消。');return}
 sync()
}
function next(){
 if(answers[pos]===null)return;
 if(!answers.includes(null)&&(resume||pos===size-1))return finish();
 pos=pos<size-1?pos+1:answers.indexOf(null);quiz()
}
function back(){
 if(pos===0)return home();
 pos--;quiz()
}
function finish(){
 if(answers.includes(null)){pos=answers.indexOf(null);quiz();return}
 if(!active(answers).length){review('还没有可用的偏好。请选一道感兴趣的题，补充至少一项具体选择。');return}
 picks=shortlist(collection(scope,featuredOnly),answers);
 viewId=picks[0].c.id;resume=false;report()
}
function review(warning=''){
 const rows=answers.map((v,i)=>`<button class="answerRow" data-act="edit" data-i="${i}"><span class="num">${pad(i+1)}</span><strong>${questions[i].title}</strong><span class="${!v?'dim':''}">${v?names(i,v):v===null?'还没作答':i===19?'默认权重':'不计入匹配'}</span></button>`).join('');
 openSheet('检查答案',`<p class="minor ${warning?'gap':''}">${warning||'点任意一题修改。已经作答的其他题目会保留。'}</p><div class="answers">${rows}</div>${answers.includes(null)?btn('continue','primary','继续未答题目'):btn('finish','primary','查看结果')}`)
}
const tips=[
 '同一座城的不同街区，窗外景色可以完全不同。','先核对目标岗位的数量、薪资和实际工作地点。','可以挑不太适应的季节先去住几天。','建议按生活半径实地看看几处社区。','可以先查常去的活动场所和开放时间。',
 '建议按高峰时段走一趟从家门到单位的路线。','市中心和郊区的生活半径可能相差很大，选住处时可以分别看看。','先查近期活动日历，看看你喜欢的活动是否常办。','可先看看住处附近的家常菜菜单。','住处到市场的距离也值得留意。','比起全城格局，你每天经过的几条路更重要。',
 '留意目的地与住处的距离和季节限制。','建议先和几位本地同行聊聊，再确定发展空间。','可先查住处附近的店铺类型。','夜间的噪声和回家交通都值得实地体验。','比较具体房源时，记得把交通成本算进去。',
 '可以先试一次当地的社群活动。','学校、医院和交通站点要按具体住址核实。','可以把这一点放在实地考察清单的第一位。'
];
function explain(c){
 const ev=analyze(c,answers),order=(a,b)=>b.weight-a.weight||a.i-b.i;
 const positive=ev.filter(x=>x.i!==18),direct=positive.filter(x=>x.direct).sort(order);
 const matches=direct.filter(x=>(x.value.length===x.direct.length||(x.i===6&&x.direct)));
 const likely=direct.flatMap(x=>[...x.direct].map(v=>label(x.i,v))).slice(0,4);
 const avoid=ev.find(x=>x.i===18);
 const conflict=avoid?[...avoid.value].filter(v=>c.traits[18].includes(v)).join(''):'';
 const difference=positive.filter(x=>x.value.length!==x.direct.length&&!(x.i===6&&x.direct)).sort((a,b)=>b.weight*(100-b.fit)-a.weight*(100-a.fit))[0];
 let caution='建议把目标岗位、租住开销和高峰通勤放在一起比较。';
 if(conflict)caution='你想避开「'+names(18,conflict)+'」，这里有这方面的提示。'+tips[18];
 else if(difference){
  const rest=[...difference.value].filter(v=>!difference.direct.includes(v)).join('');
  caution='「'+names(difference.i,rest)+'」没有直接匹配到这座城的主要特征。'+tips[difference.i]
 }
 let reason=likely.length?'你看重的「'+likely.slice(0,2).join('」和「')+'」与这里的生活特点相符。':'直接命中的偏好较少，可以再比较其他候选城市。';
 if(!positive.length)reason='这次只按你想避开的情况筛选，补充正向偏好后更容易区分候选城市。';
 const note=c.note+'。';
 return {ev,positive,likely,reason,note,caution,conflict,matches}
}
function report(){
 const c=cities[viewId],chosen=picks[0].c,isMain=c===chosen;
 const {ev,positive,likely,reason,note,caution,conflict,matches}=explain(c);
 const pr=answers[19]||'';
 const nextBest=picks.find(x=>x.c!==c).c;
 const edge=positive.filter(x=>x.direct&&x.fit>matchEngine.fit(nextBest,x.i,x.value)).sort((a,b)=>b.weight*(b.fit-matchEngine.fit(nextBest,b.i,b.value))-a.weight*(a.fit-matchEngine.fit(nextBest,a.i,a.value)))[0];
 const diff=edge?'与'+nextBest.n+'相比，'+c.n+'更符合你对「'+names(edge.i,edge.direct)+'」的偏好。':'';
 const body=ev.map(r=>{
  const neg=r.i===18;
  const status=neg?(conflict?'有冲突':'未见冲突'):(r.direct.length===r.value.length||(r.i===6&&r.direct))?'相符':r.direct?'部分相符':'待核实';
  const value=neg?(conflict?names(18,conflict):'未标记此项'):names(r.i,[...new Set([...r.direct,...c.traits[r.i]])].slice(0,2).join(''));
  return `<tr><td>${r.q.title}${r.q.group&&pr.includes(r.q.group)?'<small>优先</small>':''}</td><td>${names(r.i,r.value)}</td><td>${value}</td><td class="${status==='相符'||status==='未见冲突'?'ok':'gap'}">${status}</td></tr>`
 }).join('');
 const others=picks.filter(x=>x.c!==c).map(({c:t,points})=>`<button class="alt" data-act="switch" data-i="${t.id}"><b>${t.n}${t===chosen?' · 首选':points===picks[0].points?' · 同分':''}</b><span>${t.p+' · '+label(0,t.traits[0][0])}</span></button>`).join('');
 const summary=scope+(featuredOnly?' · 特色城市':'')+' · '+(isMain?(ev.length<3?'初步匹配':'适合你的城市'):'候选城市对比');
 const ties=picks[0].points===picks[1].points;
 paint('result',`<section class="panel report"><div class="filterhead">保留答案，换个范围比较</div>${collectionNav(featuredOnly,"pool")}${regionsNav(scope,'scope')}<div class="between resultop"><div><div class="kicker">${ico('pin')}${summary}</div>
 <h2 tabindex="-1" class="city">${c.n}<small>${province(c)}</small></h2>${locationLine(c)}<div class="tags">${likely.map(tag).join('')}</div>
 <p class="scene">${c.scene}。</p></div><figure class="stamp" aria-hidden="true"><img src="journey.webp" alt=""></figure></div>
 <div class="reportgrid"><div class="note"><h3>${ico('check')}和你合拍的地方</h3><p>${diff||reason}</p><p>${c.weather}。</p></div>
 <div class="note caution"><h3>${ico('info')}${'住下来要考虑什么'}</h3><p>${note}</p><p>${caution}</p></div></div>
 ${pr?'<p class="minor">优先考虑「'+names(19,pr)+'」</p>':''}
 <details><summary>查看逐项对照 · ${positive.length?matches.length+' / '+positive.length+' 项正向偏好相符':'查看想避开的情况'}</summary>
 <table class="compare"><thead><tr><th>维度</th><th>你的选择</th><th>城市特点</th><th>对照</th></tr></thead><tbody>${body}</tbody></table>
 <p class="minor">城市规模符合任意一档即可，其余双选要同时匹配才计为相符。跳过的题不参与排名。生活取舍单独检查冲突，优先顺序影响权重。标签只反映部分城市特点，具体情况请按工作地和社区核实。</p></details>
 <div class="swap"><h3>再比较一下这三座城市</h3>${ties?'<p class="minor tie">有多座城市得分相同，补充偏好可以帮助区分。</p>':''}<div class="recommend">${others}</div></div>
 ${riskNote(c)}<div class="actions">${btn('save','primary',ico('save')+'保存结果卡')}${size===5?btn('extend','soft','继续做 20 题版'):btn('restart','soft','重新测试')}${btn('review','bare','修改答案')}${btn('home','bare','返回首页')}</div>
 </section>`)
}

function openSheet(title,html){
 el('modalTitle').textContent=title;sheet.innerHTML=html;
 if(!modal.open) modal.showModal();sheet.scrollTop=0;
}
function atlas(restore=false,featured=false){
 if(!restore){searchVal='';lastScroll=0;atlasZone='全球';atlasFeatured=featured;atlasTheme=''}
 openSheet('城市图鉴',`<div class="searchline"><label class="search">${ico('find')}<input type="search" id="searchbox" placeholder="搜城市或风物" autocomplete="off" aria-label="搜索城市、国家或地区、风物或行业"></label>${btn('export','bare',ico('save')+'导出全表')}</div>
 <div id="atlasCollection"></div><div id="atlasRegions">${regionsNav(atlasZone,"zone")}</div>
 <div class="minor" id="hitcount" role="status"></div><div class="groups" id="groups"></div>`);
 const box=el('searchbox');box.value=searchVal;box.oninput=()=>{searchVal=box.value;showCities()};
 atlasFilters();showCities();sheet.scrollTop=lastScroll
}
function atlasFilters(){
 const filter=atlasFeatured?`<div class="themes" role="group" aria-label="按特色筛选">${['',...themes].map((t,i)=>`<button data-act="theme" data-i="${i}" aria-pressed="${atlasTheme===t}">${t||'全部主题'}</button>`).join('')}</div>`:'';
 el('atlasCollection').innerHTML=collectionNav(atlasFeatured,'atlasPool')+filter
}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
const searchIndex=cities.map(c=>{
 const namesOfCity=[c.n,c.n+'市',c.en,...(c.aliases||[])].map(norm);
 const fields=[...namesOfCity,province(c),c.country,c.theme||'',c.scene,c.weather,c.note,...c.traits.slice(0,18).map((v,i)=>names(i,v+c.more[i]))].map(norm);
 return {namesOfCity,fields}
});
function showCities(){
 const term=norm(searchVal);
 const list=collection(atlasZone,atlasFeatured).filter(c=>(!atlasTheme||atlasTheme===c.theme)&&(!term||searchIndex[c.id].fields.some(s=>s.includes(term))));
 if(term)list.sort((a,b)=>Number(searchIndex[b.id].namesOfCity.includes(term))-Number(searchIndex[a.id].namesOfCity.includes(term)));
 el('hitcount').textContent=atlasZone+' · '+list.length+' 座城市。点城市名查看资料和示例答案。';
 const groupName=c=>atlasFeatured?c.theme:c.p;
 const grouped=new Map();
 for(const c of list){
  const key=groupName(c);
  if(!grouped.has(key))grouped.set(key,[]);
  grouped.get(key).push(c)
 }
 el('groups').innerHTML=[...grouped].map(([p,group])=>
 `<div class="province"><b>${p} <span class="tiny">${group.length}</span></b><div>${group.map(c=>`<button class="place" data-act="detail" data-i="${c.id}">${c.n}${atlasFeatured?'<small>'+c.p+'</small>':''}</button>`).join('')}</div></div>`
 ).join('')||'<p class="minor">没有找到匹配的城市，试试其他地区或简短的关键词。</p>'
}
function cityPage(c){
 lastScroll=sheet.scrollTop;
 const full=sample(c,20);
 openSheet('城市资料',`<article class="info inside">${btn('atlasBack','bare',ico('undo')+'回到图鉴')}
 <h3 class="cardtitle city">${c.n}<small>${province(c)}</small></h3>${locationLine(c)}<p class="scene">${c.scene}。</p>
 <div class="tags">${c.traits.slice(0,5).flatMap((t,i)=>[...t].map(k=>tag(label(i,k)))).join('')}</div>
 <section class="note"><h3>气候和生活</h3><p>${c.weather}。${c.note}。</p></section>${riskNote(c)}
 <details><summary>怎么测到${c.n}？</summary><p class="minor">速测可依次选 <b>${full.slice(0,5).join(" · ")}</b>。完整测试每行选一项。这是一组示例，其他组合也可能得到这个结果。</p>
 <table class="recipes"><thead><tr><th>题号</th><th>选项</th><th>示例偏好</th></tr></thead>
 <tbody>${full.map((v,i)=>`<tr><td>${pad(i+1)}</td><td class="data">${v||'跳过'}</td><td>${i===18?'想避开 · ':i===19?'优先 · ':''}${names(i,v)}</td></tr>`).join('')}</tbody></table></details>
 <p class="minor">${c.theme?(c.theme==='澳门与珠海'?'原统计表把澳门和珠海计入同一片城区。这里按各自的生活特点分别匹配，不拆分合计人口。':'收录依据为城市特色，不套用周边连片城区的人口。'):'人口为 2025 年连续城市区域估计值，与市辖区人口可能相差很大。风物和产业涵盖周边生活圈。'}</p>
 ${c.ref?`<p class="refline">延伸阅读 · <a href="${c.ref[1]}" target="_blank" rel="noopener noreferrer">${c.ref[0]}</a></p>`:''}<p class="minor"></p></article>`)
}
function help(){
 const partial=state==='quiz';
 openSheet('测试说明',`<article class="info bodytext"><section><h3>按你想长期过的日子来选</h3>
 <p>每题可选一或两项，顺序不限。再次点选可以取消。选中下方的中性选项后再确认，这道题就不参与计分。实在找不到合适的描述，也可以这样跳过。</p>
 <p>5 题速测包括窗景、工作、气候、社区和周末。20 题完整版还会问到通勤、城市规模、饮食、文化、住房取舍和社交。做完速测可以保留答案接着答。</p></section>
 <section><h3>怎么修改？</h3><p>打开“检查答案”就能跳回任意题。键盘可按选项字母选择，按回车确认。只有最后提交才会显示结果。</p></section>
 <section><h3>你可以决定什么更重要</h3>
 <p>完整版倒数第二题用于标记想避开的情况。最后一题给你最在意的方面增加 70% 的权重，也可选用默认权重。之前跳过的题不会因为加权而重新计分。</p>
 <details><summary>查看两种模式的基础权重</summary>
 <table><thead><tr><th>偏好</th><th>完整版</th><th>速测版</th></tr></thead><tbody>${questions.slice(0,19).map((q,i)=>'<tr><td>'+q.title+'</td><td>'+q.weight+'</td><td>'+(quickWeights[i]||'—')+'</td></tr>').join('')}</tbody></table>
 <p>城市的首要、次要、相近及其余特征依次得 100、89、44、10 分。双选同时符合首要和次要特征时得满分，其余取均值。城市规模双选时符合任一档即可。第 19 题若碰到一项想避开的情况，该题得零分，否则得满分。按加权总分排名，同分先看满分项数，仍同分按资料表顺序展示。</p></details></section>
 ${partial?'':`<section><h3>这 620 座城市怎么选的？</h3>
 <p>第一版按联合国《世界城镇化展望 2025》收录了年中估计人口至少 100 万的 511 个连续城市区域。连片城区按人口密度与空间连续性划界，可能横跨多个行政市。分洲沿用联合国统计分区。</p>
 <p>这次保留其中 510 个区域，把表中合列的澳门与珠海按实际生活圈拆开，两地各有独立的通勤、行业和社区标签。</p>
 <p>另外，从六大洲各选 18 座有代表性的城市。每洲按老城与手艺、海港与岛屿、河岸与湖畔、山林与户外、大学与研究、音乐与艺术六个主题各选 3 座。每座城市都有独立的生活场景、就业与居住提示和资料链接。</p>
 <p>上述 108 座城市加上澳门、珠海，组成可单独筛选的 110 座特色城市。它们无需达到百万人口。同一都市圈可以包含多个生活圈，图鉴仅给原样保留的区域显示人口。第 7 题按日常感受区分城市规模。</p>
 <p>两种模式都验证了每座城市能单独排在首位。速测已遍历全部 32,768 种单选组合。图鉴里可以逐一查看，各城市出现频率会有差异。答完后可以用同一组答案按洲或仅在特色城市中重新匹配。</p></section>`}
 <section><h3>如何理解结果？</h3><p>城市风物、产业和气候标签由编辑归纳，住房、社交、配套等偏好根据社区和生活场景推断。测试仅供探索，不衡量实际租房负担、就业资格、签证、语言或安全状况。部分地区的现实条件可能与历史风物差别很大。答案只在本页计算。</p></section>
 ${partial?'':`<details class="refs"><summary>区域与专题参考资料（${sources.length}）</summary><p class="minor">基础库的人口与原名取自联合国人口司 World Urbanization Prospects 2025（经欧盟 JRC 的 GHSL WUP 2025 及 Dishbo 城市清单核对）。按门槛筛选，中文译名、生活标签和匹配为本工具整理。人口数据遵循 <a href="https://creativecommons.org/licenses/by/3.0/igo/" target="_blank" rel="noopener noreferrer">CC BY 3.0 IGO</a>。下列专题资料供查阅，未逐项核验所有生活标签。</p>${sources.map(([t,u])=>'<a target="_blank" rel="noopener noreferrer" href="'+u+'">'+t+'</a>').join('')}</details>`}</article>`)
}
function download(url,name){
 const a=document.createElement('a');a.href=url;a.download=name;(modal.open?sheet:document.body).append(a);a.click();a.remove();if(url.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function exportAll(){
 const fields=['大洲','国家或地区','城市','英文或原名','收录类别','主题','城市资料链接','2025 年连片城区估计人口（人）','气候','人文风物','就业与生活提示',...questions.slice(0,18).map(q=>q.title+'侧重'),'生活取舍提示','5题示例（空格分题，每题可多选）','20题示例（空格分题，每题可多选）'];
 const rows=cities.map(c=>[c.zone,c.p,c.n,c.en,c.theme?"特色城市":"基础城市",c.theme||"",c.ref?.[1]||sources[0][1],c.pop??"",c.weather,c.scene,c.note,...c.traits.map((v,i)=>names(i,v)),sample(c,5).join(' '),sample(c,20).map(v=>v||'跳过').join(' ')]);
 const csv=[fields,...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 download(URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),'城市人格全球版-'+cities.length+'城资料与答题路径.csv')
}
async function save(){
 const c=cities[viewId],chosen=picks[0].c;
 let img=new Image();img.src='journey.webp';await img.decode();
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1450;
 const g=canvas.getContext('2d');g.fillStyle='#fffefa';g.fillRect(0,0,1080,1450);g.drawImage(img,0,0,1080,608);
 const fog=g.createLinearGradient(0,0,740,0);fog.addColorStop(0,'#fff0d5ef');fog.addColorStop(.6,'#fff0d5b5');fog.addColorStop(1,'#fff0d500');g.fillStyle=fog;g.fillRect(0,0,1080,608);
 function line(s,x,y,sz,w=500,col='#12385a',limit=925){
  g.font=w+' '+sz+'px "PingFang SC","Microsoft Yahei","Noto Sans CJK SC",sans-serif';g.fillStyle=col;g.fillText(s,x,y,limit)
 }
 function wrap(text,y){
  let row='',lines=[];g.font='500 35px "PingFang SC","Microsoft Yahei","Noto Sans CJK SC",sans-serif';
  for(let v of text){if(g.measureText(row+v).width>914&&!('，。；、'.includes(v))){lines.push(row);row=''}row+=v}
  lines.push(row);lines.forEach((v,i)=>line(v,76,y+i*55,35));return y+lines.length*55
 }
 line('城市人格    全球版    /    '+size+' 题版',67,88,32,700);
 line(scope+(featuredOnly?' · 特色城市':'')+' · '+(chosen===c?'适合我的城市':'我的候选城市'),67,184,40,600);
 line(c.n,60,318,116,900,'#103450',520);
 line(province(c),67,385,33,600);line(c.en,67,432,25,500,'#28504f',490);
 line('这里的日常',76,700,34,750,'#1466b1');
 let y=wrap(c.scene+'。',768);
 const tags=explain(c).likely;
 if(tags.length){line(tags.join('  ·  '),76,y+12,33,650,'#127466');y+=58}
 line('住在这里',76,y+66,34,750,'#1466b1');wrap(c.weather+'。'+c.note+'。',y+133);
 g.fillStyle='#d5e2eb';g.fillRect(76,1299,928,2);
 line('全球 '+cities.length+' 座城市  ·  生活偏好探索',76,1367,28,550,'#557086');
 line('仅供参考',860,1367,28,550,'#557086');
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 const preview=URL.createObjectURL(blob);
 openSheet('保存结果卡', '<div class="poster"><img alt="'+c.n+'城市生活结果卡" src="'+preview+'"><p class="minor">可长按图片或使用右键保存。</p><a class="primary" href="'+preview+'" download="城市人格-'+c.n+'.png">下载图片</a></div>');
 modal.addEventListener('close',()=>URL.revokeObjectURL(preview),{once:true});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b)return;
 const act=b.dataset.act;
 switch(act){
  case 'home':home();break;
  case 'cities':atlas();break;
  case 'scope':scope=b.dataset.zone;finish();break;
  case 'pool':featuredOnly=!!Number(b.dataset.i);finish();break;
  case 'atlasPool':atlasFeatured=!!Number(b.dataset.i);atlasTheme='';atlasFilters();showCities();break;
  case 'theme':atlasTheme=['',...themes][Number(b.dataset.i)];if(atlasTheme&&!collection(atlasZone,true).some(c=>c.theme===atlasTheme)){atlasZone='全球';el('atlasRegions').innerHTML=regionsNav(atlasZone,'zone')}atlasFilters();showCities();break;
  case 'zone':atlasZone=b.dataset.zone;if(atlasTheme&&!collection(atlasZone,true).some(c=>c.theme===atlasTheme))atlasTheme='';atlasFilters();el('atlasRegions').innerHTML=regionsNav(atlasZone,'zone');showCities();break;
  case 'help':help();break;
  case 'dismiss':modal.close();break;
  case 'start20':start(20);break;
  case 'start5':start(5);break;
  case 'restart':start(size);break;
  case 'extend':start(20,true);notify('已保留速测答案，接下来还有 15 题。');break;
  case 'back':back();break;
  case 'review':review();break;
  case 'edit':modal.close();resume=!answers.includes(null);pos=Number(b.dataset.i);quiz();break;
  case 'continue':modal.close();pos=answers.indexOf(null);quiz();break;
  case 'finish':modal.close();finish();break;
  case 'choose':select(Number(b.dataset.index));break;
  case 'next':next();break;
  case 'neutral':answers[pos]=answers[pos]===''?null:'';sync();break;
  case 'switch':viewId=Number(b.dataset.i);report();break;
  case 'detail':cityPage(cities[Number(b.dataset.i)]);break;
  case 'atlasBack':atlas(true);break;
  case 'export':exportAll();break;
  case 'save':save().catch(()=>notify('未能保存，请使用截屏功能。'));break;
 }
});
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||modal.open||state!=='quiz')return;
 
 const i=ABC.indexOf(e.key.toUpperCase());
 if(i>=0&&e.key.length===1){e.preventDefault();select(i)}
 if(e.key==='Enter'&&(e.target.tagName!=='BUTTON'||['choose','neutral'].includes(e.target.dataset.act))){e.preventDefault();next()}
});
home();

// Share a catalogue entry without changing any preferences.
function openLink(){
 const hash=window.location?.hash?.toLowerCase();
 if(!hash||state==='quiz')return;
 if(hash==='#featured'){atlas(false,true);return}
 const c=cities.find(c=>'#city-'+c.id===hash||(c.slug&&'#'+c.slug===hash));
 if(c){atlas(false,!!c.theme);cityPage(c)}
}
window.addEventListener?.('hashchange',openLink);
modal.addEventListener('close',()=>{
 if(window.location?.hash&&/^(#featured|#city-\d+|#macau|#zhuhai|#venice|#florence|#lucerne|#reykjavik)$/.test(window.location.hash)){
  try{window.history.replaceState(null,'',window.location.href.split('#')[0])}catch{}
 }
});
openLink();
