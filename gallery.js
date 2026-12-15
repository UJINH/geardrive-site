// Gallery folders are independent of the chapter reader.
const collections = [
  {key:'novel', preview:'assets/ep-1.webp', title:'Novel', folders:{covers:'Chapter Covers', interiors:'Interior Art'}},
  {key:'characters', preview:'assets/ep-4.webp', title:'Character Concept Art', folders:{designs:'Character Designs', sheets:'Model Sheets'}},
  {key:'environments', preview:'assets/ep-13.webp', title:'Environment Art', folders:{locations:'Locations', studies:'Environment Studies'},
   intro:{title:{ko:'림 (Rim)',en:'The Rim'},
     text:{ko:'가운데가 지워진 죽은 수도, 그 서쪽 가장자리에 붙은 도시. 어느 나라 지도에서도 국경 밖으로 남은 곳이자 준이 태어나 자란 곳이다. 조밀한 건물 사이로 고스트런 러너들이 지붕을 달리고, 재의 회랑에서 흘러온 미세 방전이 밤공기 속에서 별가루처럼 반짝인다. 아르카의 귀족들은 성환의 분노가 닿은 곳이라며 이곳에 발을 들이지 않는다.',
           en:'A city clinging to the western edge of the dead capital, whose center has been erased. It lies outside the borders on every nation’s map, and it is where Jun was born and raised. Ghost Run racers sprint across its crowded rooftops, and motes of discharge drifting in from the Ash Corridor sparkle like stardust in the night air. The nobles of Arka refuse to set foot here, saying it was touched by the Ring’s Wrath.'}}},
  {key:'illustrations', preview:'assets/art/main-illustration.webp', previewPosition:'center', title:'Illustration', folders:{keyart:'Key Art', sketches:'Sketches'}},
  {key:'music', preview:'assets/art/locked.svg', title:'Music', locked:true, folders:{soundtrack:'Soundtrack', demos:'Demos'}},
  {key:'other', preview:'assets/art/locked.svg', title:'Other', summary:'Additional artwork', locked:true, folders:{}}
];
const galleryWorks = [
  ...Array.from({length:31},(_,index)=>({
    id:'cover-'+(index+1), collection:'novel', folder:'covers', chapter:index+1, src:'assets/ep-'+(index+1)+'.webp'
  })),
  {id:'main-illustration', collection:'illustrations', folder:'keyart', title:{ko:'메인 일러스트',en:'Key Art'}, src:'assets/art/main-illustration.webp'},
  ...(typeof extraWorks!=='undefined'?extraWorks:[])
];
function galleryRoute(parts){
  const collection=collections.find(item=>item.key===parts[2] && !item.locked);
  const folder=collection && Object.hasOwn(collection.folders,parts[3]) ? parts[3] : '';
  return {collection,folder};
}
function galleryLink(key,folder){
  return url('art',key+(folder?'/'+folder:''));
}
function workName(work){return work.title?.[lang] ?? titles[lang][work.chapter]}
function artIndex(){
  const featured=collections.find(item=>item.key==='illustrations');
  const rows=collections.map(item=>item.locked
    ? `<li><div class="collection-locked" aria-disabled="true" style="--preview-image:url('${item.preview}')"><strong>${item.title}</strong><span>${icon('lock')} ${tr('준비 중','Coming soon')}</span></div></li>`
    : `<li><a data-preview="${item.key}" style="--preview-image:url('${item.preview}')" href="${galleryLink(item.key)}"><strong>${item.title}</strong><span>${item.summary || Object.values(item.folders).join(' / ')}</span></a></li>`).join('');
  const images=collections.filter(item=>!item.locked).map(item=>`<img data-collection="${item.key}" class="${item===featured?'is-active':''}" src="${item.preview}" alt="" decoding="async"${item.previewPosition?` style="object-position:${item.previewPosition}"`:''}>`).join('');
  return `<section class="frame art-index"><div class="section-label">JINN Studio</div><div class="sectionhead"><h1>Art Archive</h1></div><div class="art-layout"><ul class="collection-list">${rows}</ul><a class="art-feature" href="${galleryLink(featured.key)}">${images}<div><strong>${featured.title}</strong></div></a></div></section>`;
}
function bindArtPreviews(){
  const index=main.querySelector('.art-index');
  if(!index)return;
  const feature=index.querySelector('.art-feature');
  const images=feature.querySelectorAll('[data-collection]');
  const caption=feature.querySelector('strong');
  for(const link of index.querySelectorAll('[data-preview]')){
    function showPreview(){
      for(const image of images){
        image.classList.toggle('is-active',image.dataset.collection===link.dataset.preview);
      }
      caption.textContent=link.querySelector('strong').textContent;
      feature.href=link.href;
    }
    link.addEventListener('pointerenter',showPreview);
    link.addEventListener('focus',showPreview);
  }
}
function galleryPage(route){
  const {collection,folder}=route;
  if(!collection)return artIndex();
  const works=galleryWorks.filter(work=>work.collection===collection.key && (!folder||work.folder===folder));
  const filters=[['','All'],...Object.entries(collection.folders)].map(([key,title])=>
    `<a href="${galleryLink(collection.key,key)}" ${key===folder?'aria-current="page"':''}>${title}</a>`).join('');
  const controls = Object.keys(collection.folders).length
    ? `<div class="filters" aria-label="Subcategories">${filters}</div>`
    : `<p class="sectionnote">${tr('다른 아트 분류에 속하지 않는 작업을 모아 둔 곳입니다.','Artwork outside the other collections.')}</p>`;
  const intro=collection.intro?`<div class="art-intro"><div class="section-label">${tr('소개','About')}</div><h2>${collection.intro.title[lang]}</h2><p>${collection.intro.text[lang]}</p></div>`:'';
  const tiles=works.map(work=>`<button class="art-tile" data-work="${work.id}"><img loading="lazy" draggable="false" alt="" src="${work.src}"><span>${workName(work)}</span></button>`).join('');
  return `<section class="frame page gallery"><a class="smallnav all" href="${url('art')}">Art Archive</a><div class="sectionhead"><h1>${collection.title}</h1></div>${intro}${controls}${tiles?'<div class="art-grid">'+tiles+'</div>':'<p class="sectionnote">'+tr('아직 등록된 작품이 없습니다.','No works published yet.')+'</p>'}</section>`;
}
