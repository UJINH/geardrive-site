// Gallery folders are independent of the chapter reader.
const collections = [
  {key:'novel', preview:'assets/art/covers/ep-4.webp', title:'Novel', folders:{covers:'Chapter Covers', interiors:'Interior Art'}},
  {key:'characters', preview:'assets/art/characters/jun-03.webp', previewPosition:'center 20%', title:'Character Concept Art', folders:{designs:'Character Designs', sheets:'Model Sheets'}},
  {key:'environments', preview:'assets/art/environments/rim-concept.webp', title:'Environment Art', folders:{locations:'Locations', studies:'Environment Studies'},
   intro:{title:{ko:'림 (Rim)',en:'The Rim'},
     text:{ko:'42년 전 무너진 수도의 외곽에 다시 세워진 무국적 도시. 아르카와 카르단 사이에 있지만 어느 쪽의 통치도 받지 않는다. 낡은 건물과 개조한 기계가 얽힌 미로 속에서, 사람들은 어느 나라의 보호도 없이 살아간다. 준이 태어나 자란 곳이다.',
           en:'A stateless city rebuilt on the outskirts of a capital destroyed 42 years ago. Between Arka and Kardan, but ruled by neither. A maze of old buildings and modified machinery, where people survive without a nation’s protection. It is where Jun was born and raised.'}}},
  {key:'illustrations', preview:'assets/art/main-illustration.webp', previewPosition:'center', title:'Illustration', folders:{keyart:'Key Art', sketches:'Sketches'}},
  {key:'music', preview:'assets/art/locked.svg', title:'Music', locked:true, folders:{soundtrack:'Soundtrack', demos:'Demos'}},
  {key:'other', preview:'assets/art/locked.svg', title:'Other', summary:'Additional artwork', locked:true, folders:{}}
];
const galleryWorks = [
  ...Array.from({length:31},(_,index)=>({
    id:'cover-'+(index+1), collection:'novel', folder:'covers', chapter:index+1, src:'assets/art/covers/ep-'+(index+1)+'.webp'
  })),
  {id:'main-illustration', collection:'illustrations', folder:'keyart', title:{ko:'메인 일러스트',en:'Key Art'}, src:'assets/art/main-illustration.webp'},
  ...[
    ['jun-03','designs','준 단독샷','Jun, solo shot'],
    ['seze-vaien-solo','designs','세즈 단독 삽화','Seze, solo illustration'],
    ['jun','sheets','준 (June)','Jun'],
    ['jun-02','sheets','준 장비 설정','Jun, gear sheet'],
    ['seze-vaien','sheets','세즈 바이엔 (Seze Vaien)','Seze Vaien'],
    ['seze-vaien-02','sheets','세즈 장비 설정','Seze, gear sheet'],
    ['seze-vaien-03','sheets','세즈 초기 설정','Seze, early sketches'],
    ['leviathan','sheets','레비아탄 (Leviathan)','Leviathan'],
    ['leviathan-02','sheets','레비아탄 설정','Leviathan, design sheet']
  ].map(([id,folder,ko,en])=>({id:'char-'+id, collection:'characters', folder, title:{ko,en}, src:'assets/art/characters/'+id+'.webp'})),
  {id:'rim-concept', collection:'environments', folder:'locations', title:{ko:'림 컨셉',en:'The Rim, concept'}, src:'assets/art/environments/rim-concept.webp'},
  {id:'rim-intro', collection:'environments', folder:'locations', title:{ko:'림 소개 카드',en:'The Rim, intro card'}, src:'assets/art/environments/rim-intro-en.webp'}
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
  const tiles=works.map(work=>`<button class="art-tile" data-work="${work.id}" aria-label="${workName(work)}"><img loading="lazy" draggable="false" alt="" src="${work.src}">${collection.key==='novel'?`<span>${workName(work)}</span>`:''}</button>`).join('');
  return `<section class="frame page gallery"><a class="smallnav all" href="${url('art')}">Art Archive</a><div class="sectionhead"><h1>${collection.title}</h1></div>${intro}${controls}${tiles?'<div class="art-grid">'+tiles+'</div>':'<p class="sectionnote">'+tr('아직 등록된 작품이 없습니다.','No works published yet.')+'</p>'}</section>`;
}
