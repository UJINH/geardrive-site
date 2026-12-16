const main=document.querySelector('main'), header=document.querySelector('header'), footer=document.querySelector('footer'), light=document.querySelector('dialog');
const shapes={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',book:'<path d="M3 4.5c3.5-1 6-.5 9 1.5 3-2 5.5-2.5 9-1.5v14c-3.5-1-6-.5-9 1.5-3-2-5.5-2.5-9-1.5zM12 6v14"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7L22 6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',play:'<path d="M8 5v14l11-7z"/>',instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.8" r=".7"/>'};
const icon=k=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">'+shapes[k]+'</svg>';
const brandMark='<svg aria-hidden="true" viewBox="0 0 66 32"><path d="M19.0000 2 L40.0000 2 L36.0000 9 L23.0000 9 L15.0000 23 L26.0000 23 L28.8571 18 L20.1571 18 L23.5857 12 L40.2857 12 L30.0000 30 L3.0000 30 Z"/><path d="M43 2H55.1C62.5 2 65.75 5.65 64.55 10.55C63.95 13 62.55 15.45 61.15 17.9L59.15 21.4C56.15 26.65 53.35 30 46.5 30H32.4L36.4 23H44.75C48.75 23 50.5566 21.7 52.2503 19.1L53.032 17.9C54.3023 15.95 55.5726 14 56.4395 12.05C57.133 10.49 55.4 8.7 52.5 8.7H39.1714Z"/></svg>';
const logo=brandMark+'<img class="brand-word" src="assets/geardrive-wordmark.png" alt="GEARDRIVE">';
const names={home:'Home',novel:'Novel',art:'Art',animation:'Animation',games:'Games',news:'News',contact:'Contact'};
let site={},gv={art:[],clips:[],features:[],links:[]};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const pick=(o,k)=>o?.[k+'_'+lang]||o?.[k+'_ko']||'';
const openUntil=()=>Number.isFinite(+site.english_open_until)?+site.english_open_until:9;
let lang='ko',page='home',ep=0,revision=0,artRoute={},gameSub='';
const tr=(k,e)=>lang==='ko'?k:e, label=k=>names[k];
const url=(p,n,l=lang)=>'#'+l+'/'+p+(n==null?'':'/'+n);
const chap=i=>i===0?tr('프롤로그','Prologue'):i===31?tr('에필로그','Epilogue'):tr(i+'화','Chapter '+i);
const serial=i=>i===31?'EPILOGUE':'EP. '+String(i).padStart(2,'0');
const artSrc=i=>'assets/ep-'+i+'.webp';
function shell(){
 header.innerHTML='<a class="brand" aria-label="GEARDRIVE '+label('home')+'" href="'+url('home')+'">'+logo+'</a><nav id="nav">'+Object.keys(names).map(k=>'<a '+((page==='read'?'novel':page)===k?'class="on" aria-current="page"':'')+' href="'+url(k)+'">'+label(k)+'</a>').join('')+'</nav><div class="lang" role="group" aria-label="'+tr('언어 선택','Language')+'">'+icon('globe')+['ko','en'].map(l=>'<a lang="'+l+'" aria-label="'+(l==='ko'?'한국어':'English')+'" class="'+(lang===l?'on':'')+'" href="'+url(page,page==='read'?ep:page==='games'&&gameSub?gameSub:(page==='art'&&artRoute.collection?[artRoute.collection.key,artRoute.folder].filter(Boolean).join('/'):null),l)+'">'+(l==='ko'?'KR':'EN')+'</a>').join('<i>/</i>')+'</div><button class="menu" aria-controls="nav" aria-expanded="false" aria-label="'+tr('메뉴','Menu')+'">'+icon('menu')+'</button>';
 const toggle=header.querySelector('.menu');
 const navigation=header.querySelector('nav');
 function setMenu(open){
   navigation.classList.toggle('open',open);
   toggle.setAttribute('aria-expanded',String(open));
   toggle.setAttribute('aria-label',open?tr('메뉴 닫기','Close menu'):tr('메뉴 열기','Open menu'));
 }
 setMenu(false);
 toggle.onclick=()=>setMenu(toggle.getAttribute('aria-expanded')!=='true');
 navigation.onclick=()=>setMenu(false);
 header.onkeydown=event=>{
   if(event.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){setMenu(false);toggle.focus()}
 };
 footer.innerHTML='<a class="brand" href="'+url('home')+'">'+logo+'</a><span>© JINN Studio</span><div class="contacts">'+contactLinks(['instagram','mail'])+'</div>';
}
function isPublished(language, number) {
  if (language === 'en' && number > openUntil()) return false;
  return Object.hasOwn(chapterText, language + '-' + number);
}
const isLocked = (language, number) => language === 'en' && number > openUntil();
function contactLinks(order){
  return order.map(kind=>{
    const href = kind==='mail' ? (site.email ? 'mailto:'+site.email : '') : site.instagram_url;
    const text = icon(kind==='mail'?'mail':'instagram')+' '+(kind==='mail'?'Email':'Instagram');
    return href ? '<a href="'+esc(href)+'" target="_blank" rel="noopener">'+text+'</a>' : '<button data-contact="'+kind+'">'+text+'</button>';
  }).join('');
}
function availableNote(){
  if (lang==='ko') return '30화 + 에필로그';
  let last=-1; while(isPublished('en',last+1)) last++;
  return last>=31 ? 'Season 1 complete' : last>=1 ? 'Prologue and chapters 1–'+last+' available' : 'Prologue available';
}
function cards(ids) {
  const items = ids.map(i => {
    const released = isPublished(lang, i);
    const status = released ? '' : isLocked(lang, i) ? '<span class="release-label locked">'+icon('lock')+' Locked</span>' : '<span class="release-label">Coming soon</span>';
    const content = `<div class="cover"><img loading="lazy" draggable="false" alt="" src="${artSrc(i)}">${status}</div><div class="serial">${serial(i)}</div><div class="card-title">${titles[lang][i]}</div>`;
    return released ? `<a class="card" href="${url('read', i)}">${content}</a>` : `<div class="card unreleased">${content}</div>`;
  });
  return '<div class="grid">' + items.join('') + '</div>';
}
const homeConfig = {
  sections: ['novel', 'art', 'games', 'animation'],
  hero: {
    get image(){ return site.hero_image || 'assets/drop-forge.webp'; },
    get mobile(){ return site.hero_image_mobile || site.hero_image || 'assets/drop-forge-mobile.webp'; },
    get alt(){ return {ko: site.hero_alt_ko || '21화 드랍포지 일러스트', en: site.hero_alt_en || 'Chapter 21, The Drop Forge illustration'}; },
    links: [
      {page: 'read', chapter: 0, ko: '처음부터 읽기', en: 'Start reading'},
      {page: 'art', ko: 'Art 보기', en: 'Explore art'}
    ]
  }
};
function rail(name, content) {
  const id = 'rail-' + name.toLowerCase();
  const arrow = (direction, label) => `<button type="button" class="rail-arrow" data-step="${direction}" aria-controls="${id}" aria-label="${name} · ${label}"><svg aria-hidden="true" viewBox="0 0 16 24"><path d="${direction < 0 ? 'M13 2 3 12l10 10' : 'M3 2l10 10L3 22'}"/></svg></button>`;
  return `<div class="rail" data-rail="${name}"><div class="rail-stage"><div class="rail-view" id="${id}" role="group" aria-label="${name}">${content}</div>${arrow(-1,tr('이전','Previous'))}${arrow(1,tr('다음','Next'))}</div><input class="rail-position" type="range" min="1" value="1" step="1" aria-controls="${id}" aria-label="${name} · ${tr('슬라이드 위치','Slide position')}"></div>`;
}
function homeNovel(){
 return '<section class="frame home-shelf" id="shelf"><div class="section-label">NOVEL ARCHIVE</div><div class="sectionhead"><h2>Season 1 Bookshelf</h2><div class="side"><span class="count">'+availableNote()+'</span><a href="'+url('novel')+'">'+tr('전체 보기','View all')+'</a></div></div>'+rail('Novel',cards(ids))+'</section>';
}
function homeArt(){
 const panels = [
   {title:'Chapter Covers', path:'novel/covers', image:'assets/art/covers/ep-4.webp'},
   {title:'Key Art', path:'illustrations/keyart', image:collections.find(item=>item.key==='illustrations').preview},
   ...collections.filter(item=>!['novel','illustrations'].includes(item.key))
     .map(item=>({title:item.title, path:item.key, image:item.preview, locked:item.locked}))
 ];
 const tiles=panels.map(panel=>panel.locked?`<div class="art-panel locked" aria-disabled="true"><img loading="lazy" src="${panel.image}" alt=""><span class="art-caption">${icon('lock')} ${panel.title}</span></div>`:`<a class="art-panel" href="${url('art',panel.path)}"><img loading="lazy" src="${panel.image}" alt=""${panel.path==='illustrations/keyart'?' style="object-position:center"':''}><span class="art-caption">${panel.title}</span></a>`).join('');
 return `<section class="frame home-collection"><div class="sectionhead"><h2>Art</h2><div class="side"><a href="${url('art')}">${tr('전체 보기','View all')}</a></div></div>${rail('Art', '<div class="art-panels">'+tiles+'</div>')}</section>`;
}

function media(item, cls=''){
 const video=item.video||'', poster=item.poster||item.image||'';
 if (/\.gif$/i.test(video)) return '<img class="'+cls+'" loading="lazy" src="'+esc(video)+'" alt="">';
 if (video) return '<video class="'+cls+'" src="'+esc(video)+'" '+(poster?'poster="'+esc(poster)+'" ':'')+'autoplay muted loop playsinline preload="metadata"></video>';
 return '<img class="'+cls+'" loading="lazy" src="'+esc(poster)+'" alt="">';
}
function gearboltPage(){
 const paras=t=>String(t||'').split(/\n\s*\n/).filter(x=>x.trim()).map(x=>'<p>'+esc(x).replace(/\n/g,'<br>')+'</p>').join('');
 const features=gv.features.map(f=>`<li><strong>${esc(pick(f,'title'))}</strong><span>${esc(pick(f,'text'))}</span></li>`).join('');
 const clips=gv.clips.map(c=>`<figure class="gv-clip">${media(c)}${!c.video?'<span class="gv-soon">'+icon('play')+tr('영상 준비 중','Clip coming soon')+'</span>':''}${pick(c,'caption')?`<figcaption>${esc(pick(c,'caption'))}</figcaption>`:''}</figure>`).join('');
 const art=gv.art.map((a,i)=>`<button class="art-tile" data-gv="${i}"><img loading="lazy" draggable="false" alt="" src="${esc(a.image)}">${pick(a,'caption')?`<span>${esc(pick(a,'caption'))}</span>`:''}</button>`).join('');
 const links=(gv.links||[]).filter(l=>l.url).map((l,i)=>`<a class="${i?'quiet':'cta'}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
 return `<section class="gv-hero">${media({video:gv.key_video, poster:gv.key_art},'gv-hero-media')}<div class="gv-hero-copy"><div class="section-label">GEARDRIVE SPIN-OFF · ${esc(pick(gv,'status'))}</div><h1>GEARBOLT</h1><p class="tagline">${esc(pick(gv,'tagline'))}</p>${links?'<div class="hero-actions">'+links+'</div>':''}</div></section>
 <section class="frame page gearbolt"><a class="smallnav all" href="${url('games')}">Games</a><div class="gv-about"><div class="section-label">About</div><div class="gv-desc">${paras(pick(gv,'description'))}</div>${features?'<ul class="gv-features">'+features+'</ul>':''}</div>
 ${gv.nations_image?'<div class="sectionhead"><h2>'+tr('네 개의 나라','Four Nations')+'</h2></div><div class="gv-nations"><img loading="lazy" draggable="false" alt="ARKA, KARDAN, RIM, NORR" src="'+esc(gv.nations_image)+'"></div>':''}
 ${gv.trailer?'<div class="sectionhead"><h2>'+tr('트레일러','Trailer')+'</h2></div><div class="gv-trailer"><video src="'+esc(gv.trailer)+'" '+(gv.trailer_poster?'poster="'+esc(gv.trailer_poster)+'" ':'')+'controls playsinline preload="none" controlslist="nodownload noplaybackrate" disablepictureinpicture></video></div>':''}
 ${clips?'<div class="sectionhead"><h2>'+tr('플레이 영상','Gameplay')+'</h2></div><div class="gv-clips">'+clips+'</div>':''}
 ${art?'<div class="sectionhead"><h2>'+tr('스크린샷','Screenshots')+'</h2></div><div class="art-grid gv-shots">'+art+'</div>':''}</section>`;
}

function gamesPage(sub){
 if (sub==='gearbolt') return gearboltPage();
 const gdImg = site.geardrive_game_image || 'assets/drop-forge.webp';
 const card = (href, img, title, note, locked) => (locked?'<div class="game-card locked">':'<a class="game-card" href="'+href+'">')+'<div class="game-art"><img loading="lazy" draggable="false" alt="" src="'+esc(img)+'">'+(locked?'<span class="release-label locked">'+icon('lock')+' Locked</span>':'')+'</div><div class="game-copy"><h2>'+title+'</h2><p>'+esc(note)+'</p>'+(locked?'':'<span class="all">'+tr('자세히 보기','Learn more')+'</span>')+'</div>'+(locked?'</div>':'</a>');
 return '<section class="frame page games"><div class="section-label">JINN Studio</div><div class="sectionhead"><h1>Games</h1></div><div class="game-list">'
  + card(url('games','gearbolt'), gv.key_art, 'GEARBOLT', pick(gv,'tagline'), false).replace(/<img [^>]*>/, media({video:gv.key_video, poster:gv.key_art}))
  + card('', gdImg, 'GEARDRIVE', pick(site,'geardrive_game_note') || tr('기어드라이브 게임은 아직 공개 전입니다.','The GEARDRIVE game has not been announced yet.'), true)
  + '</div></section>';
}

let unbindRails = () => {};
function bindHomeRails() {
  const controller = new AbortController();
  const options = {signal:controller.signal};
  const compact = matchMedia('(max-width:940px)');
  const allowHover = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const cleanups = [];

  for (const root of main.querySelectorAll('.rail')) {
    const view = root.querySelector('.rail-view');
    const range = root.querySelector('.rail-position');
    const arrows = [...root.querySelectorAll('[data-step]')];
    const layout = view.firstElementChild.className;
    const items = [...view.firstElementChild.children];
    let perPage = 0, current = 0, count = 0, width = 0, hoverTimer = 0;
    const stop = () => clearTimeout(hoverTimer);
    const setPosition = index => {
      current = Math.max(0, Math.min(count-1, index));
      range.value = current + 1;
      range.setAttribute('aria-valuetext',tr(count+'쪽 중 '+(current+1)+'쪽','Page '+(current+1)+' of '+count));
      arrows[0].setAttribute('aria-disabled', String(current===0));
      arrows[1].setAttribute('aria-disabled', String(current===count-1));
    };
    function move(index, instant=false) {
      setPosition(index);
      view.scrollTo({left:view.clientWidth*current, behavior:instant||reduced.matches?'instant':'smooth'});
    }
    function sizePages() {
      const size = root.dataset.rail === 'Art' ? 2 : compact.matches ? 4 : 6;
      if (size === perPage && width === view.clientWidth) return;
      stop();
      const first = current * perPage;
      if (size !== perPage) {
        perPage = size;
        count = Math.ceil(items.length / size);
        const pages = [];
        for (let i=0; i<items.length; i+=size) {
          const group = document.createElement('div');
          group.className = 'rail-page '+layout;
          group.append(...items.slice(i,i+size));
          pages.push(group);
        }
        view.replaceChildren(...pages);
        range.max = count;
        root.classList.toggle('single-page',count<2);
      }
      // Align to the artwork, excluding the title and episode number below it.
      const page = view.firstElementChild;
      const pageRect = page.getBoundingClientRect();
      const firstPicture = page.querySelector('.cover, .art-panel').getBoundingClientRect();
      root.style.setProperty('--arrow-y', (firstPicture.top - pageRect.top + firstPicture.height / 2) + 'px');
      width = view.clientWidth;
      move(Math.floor(first/perPage),true);
    }
    sizePages();
    const observer = new ResizeObserver(sizePages);
    observer.observe(view);
    compact.addEventListener('change',sizePages,options);
    view.addEventListener('scroll',()=>{
      if (width) setPosition(Math.round(view.scrollLeft / width));
    },options);
    range.addEventListener('input',()=>move(Number(range.value)-1,true),options);
    for (const button of arrows) {
      const step = Number(button.dataset.step);
      const advance = () => move(Math.round(view.scrollLeft / view.clientWidth)+step);
      button.addEventListener('click',()=>{stop();advance()},options);
      button.addEventListener('pointerenter',event=>{
        if (event.pointerType!=='mouse' || !allowHover.matches) return;
        stop();
        function repeat() {
          if (!allowHover.matches || document.hidden || button.getAttribute('aria-disabled')==='true') return;
          advance();
          hoverTimer = setTimeout(repeat,1100);
        }
        hoverTimer=setTimeout(repeat,550);
      },options);
      button.addEventListener('pointerleave',stop,options);
      button.addEventListener('pointerdown',stop,options);
    }
    window.addEventListener('blur',stop,options);
    document.addEventListener('visibilitychange',stop,options);
    cleanups.push(()=>{stop();observer.disconnect()});
  }
  unbindRails=()=>{controller.abort();cleanups.forEach(clean=>clean())};
}
function homeGames(){
 return `<section class="frame home-collection home-games"><div class="sectionhead"><h2>Games</h2><div class="side"><a href="${url('games')}">${tr('전체 보기','View all')}</a></div></div><a class="home-game" href="${url('games','gearbolt')}"><div class="home-game-art">${media({video:gv.key_video, poster:gv.key_art})}</div><div class="home-game-copy"><strong>GEARBOLT</strong><span>${esc(pick(gv,'tagline'))}</span></div></a></section>`;
}
function homeAnimation(){
 return `<section class="frame home-collection home-animation"><a href="${url('animation')}"><div class="animation-copy"><h2>Animation</h2><span>${tr('제작 준비 중','In development')}</span></div><div class="animation-mark" aria-hidden="true">${brandMark}</div></a></section>`;
}
function home(){
 const sections={novel:homeNovel,art:homeArt,games:homeGames,animation:homeAnimation};
 return '<section class="hero"><div class="hero-image"><picture><source media="(max-width: 720px)" srcset="'+homeConfig.hero.mobile+'"><img src="'+homeConfig.hero.image+'" alt="'+homeConfig.hero.alt[lang]+'" fetchpriority="high" draggable="false"></picture></div><div class="hero-register" aria-hidden="true"></div><div class="hero-copy"><div class="eyebrow"><span class="by-mark" aria-hidden="true"><i></i><i></i><i></i></span> BY JINN</div><h1><img class="hero-word" src="assets/geardrive-wordmark.png" alt="GEARDRIVE" width="1993" height="480"></h1><p class="tagline">'+tr('너는 스스로 도는 기어인가,<br>누군가의 기계에 맞물린 톱니인가.','Are you a gear that turns of its own accord,<br>or a cog in someone else’s machine?')+'</p><div class="hero-actions">'+homeConfig.hero.links.map((link,i)=>'<a class="'+(i?'quiet':'cta')+'" href="'+url(link.page,link.chapter)+'">'+link[lang]+'</a>').join('')+'</div></div><div class="hero-base"><a href="#home-sections" data-shelf><b class="scroll-line"></b><span class="meta">SCROLL</span></a></div></section><div id="home-sections">'+homeConfig.sections.map(key=>sections[key]()).join('')+'</div>';
}
const ids=Array.from({length:31},(_,i)=>i+1);
function archive(){
 return '<section class="frame page bookshelf"><div class="section-label">Novel Archive</div><div class="sectionhead"><h1>Season 1 Bookshelf</h1></div><div class="book-tools"><span>'+tr('시즌 1 완결 · 30화 + 에필로그',availableNote())+'</span><a class="all" href="'+url('read',0)+'">'+tr('프롤로그 읽기','Read the prologue')+'</a></div>'+cards(ids)+'</section>';
}
async function reader(id){
 const l=lang, number=ep;
 if (!isPublished(l, number)) {
   const rr = site.royal_road_url ? `<p><a class="all" href="${esc(site.royal_road_url)}" target="_blank" rel="noopener">Follow GEARDRIVE on Royal Road</a></p>` : '';
   main.innerHTML = `<article><div class="reader-head"><a class="smallnav" href="${url('novel')}">${icon('book')} ${tr('회차 목록','All chapters')}</a><div class="technical">${chap(ep)}</div><h1>${titles[l][ep]}</h1>${isLocked(l,number)?'<p class="locked-note">'+icon('lock')+' This chapter is locked for now. New chapters open here as they are released.</p>'+rr:'<p>Coming soon</p>'}</div></article>`;
   return;
 }
 main.innerHTML='<article><div class="reader-head"><a class="smallnav" href="'+url('novel')+'">'+icon('book')+' '+tr('회차 목록','All chapters')+'</a><div class="technical">SEASON 01 / '+(ep===0?'PROLOGUE':serial(ep))+'</div><h1>'+titles[lang][ep]+'</h1>'+(ep?'<img src="'+artSrc(ep)+'" alt="'+titles[lang][ep]+'">':'')+'</div><div class="prose" aria-busy="true"></div><div class="reader-foot"><a class="all" href="'+url('novel')+'">'+tr('책장으로','Bookshelf')+'</a>'+(isPublished(l, ep+1)?'<a class="cta" href="'+url('read',ep+1)+'">'+icon('book')+tr('다음 회차','Read next')+' · '+chap(ep+1)+'</a>':ep===31?'<span class="technical">END OF SEASON 01</span>':'<span class="next-release">'+(isLocked(l,ep+1)?icon('lock')+' ':'')+chap(ep+1)+' · '+(isLocked(l,ep+1)?'Locked':'Coming soon')+'</span>')+'</div></article>';
 try{const body=chapterText[l+'-'+number];if(typeof body!=='string')throw Error();if(id===revision){const prose=main.querySelector('.prose');prose.innerHTML=body;prose.removeAttribute('aria-busy')}}catch{if(id===revision)main.querySelector('.prose').innerHTML='<button id="retry">'+tr('본문 다시 불러오기','Reload chapter')+'</button>'}
}
function simple(){
 const info={
   animation:tr('기어드라이브 애니메이션은 제작을 준비하고 있습니다.','The GEARDRIVE animation is in development.'),
   news:tr('아직 등록된 공지가 없습니다.','There are no announcements yet.'),
   contact:tr('기어드라이브를 쓰고 그리는 진입니다.','I’m JINN, the writer and illustrator of GEARDRIVE.')
 };
 const contacts=page==='contact'?'<div class="contacts contact-list">'+contactLinks(['mail','instagram'])+'</div>':'';
 return '<section class="frame page simple"><div class="section-label">'+(page==='contact'?'JINN Studio':'GEARDRIVE')+'</div><h1>'+label(page)+'</h1><p>'+info[page]+'</p>'+contacts+'</section>';
}
function render(){unbindRails();const parts=location.hash.slice(1).split('/');lang=parts[0]==='en'?'en':'ko';artRoute=galleryRoute(parts);page=parts[1]==='studio'?'contact':parts[1]==='game'?'games':Object.hasOwn(names,parts[1])||parts[1]==='read'?parts[1]:'home';ep=/^(0|[1-9]\d?)$/.test(parts[2])&&+parts[2]<=31?+parts[2]:0;gameSub=page==='games'&&parts[2]==='gearbolt'?'gearbolt':'';const id=++revision;if(light.open)light.close();document.documentElement.lang=lang;document.querySelector('.skip').textContent=tr('본문으로 이동','Skip to content');document.title=(page==='home'?'':(page==='read'?titles[lang][ep]:label(page))+' · ')+'GEARDRIVE';shell();if(page==='read')reader(id);else main.innerHTML=page==='home'?home():page==='art'?galleryPage(artRoute):page==='games'?gamesPage(gameSub):page==='novel'?archive():simple();if(page==='home')bindHomeRails();if(page==='art'&&!artRoute.collection)bindArtPreviews();window.scrollTo({top:0,behavior:'instant'});const hero=main.querySelector('.hero');if(hero&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){hero.onpointermove=e=>{const box=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-box.left)/box.width-.5)*10+'px');hero.style.setProperty('--my',((e.clientY-box.top)/box.height-.5)*6+'px')};hero.onpointerleave=()=>{hero.style.removeProperty('--mx');hero.style.removeProperty('--my')}}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-work],[data-gv],[data-contact],[data-shelf],#retry');if(!a)return;if(a.hasAttribute('data-shelf')){e.preventDefault();document.querySelector('#home-sections').scrollIntoView();return}if(a.id==='retry'){reader(++revision);return}const image=document.querySelector('#large');if(a.dataset.gv){const work=gv.art[+a.dataset.gv];if(!work)return;image.src=work.image;image.alt=pick(work,'caption');image.hidden=false;document.querySelector('#caption').textContent=image.alt}else if(a.dataset.work){const work=galleryWorks.find(w=>w.id===a.dataset.work);if(!work)return;image.src=work.src;image.alt='';image.hidden=false;document.querySelector('#caption').textContent=''}else{image.hidden=true;document.querySelector('#caption').textContent=a.dataset.contact==='mail'?tr('문의 이메일 주소를 준비 중입니다.','Contact email coming soon.'):tr('인스타그램 계정 연결을 준비 중입니다.','Instagram link coming soon.')}light.showModal()});
document.querySelector('#close').onclick=()=>light.close();light.onclick=e=>{if(e.target===light)light.close()};
document.addEventListener('pointerdown',event=>{if(!header.contains(event.target)&&header.querySelector('.menu[aria-expanded="true"]'))header.querySelector('.menu').click()});
document.addEventListener('copy',e=>{if(e.target.closest?.('.prose,.reader-head')||document.getSelection()?.anchorNode?.parentElement?.closest('.prose'))e.preventDefault()});document.addEventListener('cut',e=>{if(e.target.closest?.('.prose'))e.preventDefault()});document.addEventListener('contextmenu',e=>{if(e.target.closest('.prose,.reader-head,img,video,picture,.art-panel,.art-tile,.cover,.hero,.gv-clip,dialog'))e.preventDefault()});document.addEventListener('dragstart',e=>{if(e.target.closest?.('img,video,.prose'))e.preventDefault()});document.addEventListener('selectstart',e=>{if(e.target.closest?.('.prose'))e.preventDefault()});document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&(k==='s'||k==='p'||(k==='a'&&main.querySelector('.prose'))||(k==='c'&&main.querySelector('.prose'))))e.preventDefault()});window.addEventListener('hashchange',render);
async function loadJSON(path){try{const r=await fetch(path,{cache:'no-cache'});if(r.ok)return await r.json()}catch{}return null}
Promise.all([loadJSON('content/site.json'),loadJSON('content/gearbolt.json')]).then(([s,g])=>{site=s||{};gv=Object.assign(gv,g||{});for(const k of ['art','clips','features','links'])if(!Array.isArray(gv[k]))gv[k]=[];render()});
