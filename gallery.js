// Gallery folders are independent of the chapter reader.
const collections = [
  {key:'novel', preview:'assets/ep-1.webp', title:'Novel', folders:{covers:'Chapter Covers', interiors:'Interior Art'}},
  {key:'characters', preview:'assets/ep-4.webp', title:'Character Concept Art', folders:{designs:'Character Designs', sheets:'Model Sheets'}},
  {key:'environments', preview:'assets/ep-13.webp', title:'Environment Art', folders:{locations:'Locations', studies:'Environment Studies'}},
  {key:'illustrations', preview:'assets/drop-forge.webp', title:'Illustration', folders:{keyart:'Key Art', sketches:'Sketches'}},
  {key:'music', preview:'assets/ep-5.webp', title:'Music', folders:{soundtrack:'Soundtrack', demos:'Demos'}},
  {key:'other', preview:'assets/ep-18.webp', title:'Other', summary:'Additional artwork', folders:{}}
];
const galleryWorks = [
  ...Array.from({length:31},(_,index)=>({
    id:'cover-'+(index+1), collection:'novel', folder:'covers', chapter:index+1, src:'assets/ep-'+(index+1)+'.webp'
  })),
  {id:'drop-forge', collection:'illustrations', folder:'keyart', chapter:21, src:'assets/drop-forge.webp'}
];
function galleryRoute(parts){
  const collection=collections.find(item=>item.key===parts[2]);
  const folder=collection && Object.hasOwn(collection.folders,parts[3]) ? parts[3] : '';
  return {collection,folder};
}
function galleryLink(key,folder){
  return url('art',key+(folder?'/'+folder:''));
}
function workName(work){return work.title?.[lang] ?? titles[lang][work.chapter]}
function artIndex(){
  const featured=collections.find(item=>item.key==='illustrations');
  const rows=collections.map(item=>`<li><a data-preview="${item.key}" style="--preview-image:url('${item.preview}')" href="${galleryLink(item.key)}"><strong>${item.title}</strong><span>${item.summary || Object.values(item.folders).join(' / ')}</span></a></li>`).join('');
  const images=collections.map(item=>`<img data-collection="${item.key}" class="${item===featured?'is-active':''}" src="${item.preview}" alt="" decoding="async">`).join('');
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
  const tiles=works.map(work=>`<button class="art-tile" data-work="${work.id}"><img loading="lazy" draggable="false" alt="" src="${work.src}"><span>${workName(work)}</span></button>`).join('');
  return `<section class="frame page gallery"><a class="smallnav all" href="${url('art')}">Art Archive</a><div class="sectionhead"><h1>${collection.title}</h1></div>${controls}${tiles?'<div class="art-grid">'+tiles+'</div>':'<p class="sectionnote">'+tr('아직 등록된 작품이 없습니다.','No works published yet.')+'</p>'}</section>`;
}
