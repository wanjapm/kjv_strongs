const NAMES="Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalms,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation".split(",");
let IDS=[];const cache={},$=s=>document.querySelector(s);
const get=n=>cache[n]??=fetch(`data/${n}.json`).then(r=>{if(!r.ok)throw Error(n);return r.json()}).catch(e=>{delete cache[n];throw e});
const store={get(k,d){try{return JSON.parse(localStorage[k])??d}catch{return d}},set(k,v){try{localStorage[k]=JSON.stringify(v)}catch{}}};
const chunk=(p,s)=>get(p+s[0]+Math.floor(s.slice(1)/500));
const fmt=t=>t.replace(/\[([HG]\d+)\]/g,(m,s)=>`<sup><button data-s="${s}">${s.slice(1)}</button></sup>`);

async function route(){
  const [b,c,v]=location.hash.slice(1).split("."),i=IDS.indexOf(b),m=$("#main");close();
  $("#back").style.visibility=b?"visible":"hidden";scrollTo(0,0);
  if(i<0){
    $("#title").textContent="Books";
    const grid=(a,z)=>`<div class="grid">${IDS.slice(a,z).map((id,k)=>`<a href="#${id}">${NAMES[a+k]}</a>`).join("")}</div>`;
    m.innerHTML=`<h2>Hebrew-Aramaic Scriptures</h2>${grid(0,39)}<h2>Christian Greek Scriptures</h2>${grid(39,66)}
    <p><button class="more" id="offline">Save whole Bible for offline use</button></p><p><small>Text: King James Version with Strong’s tags from github.com/kaiserlik/kjv, with missing verse endings restored from github.com/1John419/kjs. Dictionaries: Open Scriptures Strong’s, CC BY-SA.</small></p>`;
    return;
  }
  const book=await get(b),n=+c;
  if(!n){$("#title").textContent=NAMES[i];m.innerHTML=`<h1>${NAMES[i]}</h1><div class="grid nums">${book.map((_,k)=>`<a href="#${b}.${k+1}">${k+1}</a>`).join("")}</div>`;return}
  $("#title").textContent=`${NAMES[i]} ${n}`;
  const marks=store.get("marks",{});
  const link=(k,l)=>book[k-1]?`<a href="#${b}.${k}">${l}</a>`:"<span></span>";
  m.innerHTML=`<h1>${NAMES[i]} ${n}</h1><div class="text">${book[n-1].map((t,k)=>{const r=`${b}.${n}.${k+1}`;return `<p class="v" id="v${k+1}"><button class="mark c${marks[r]||0}" data-m="${r}" aria-label="Highlight verse ${k+1}"></button><span class="vn">${k+1}</span>${fmt(t)}</p>`}).join("")}</div><nav class="pager">${link(n-1,"Previous chapter")}${link(n+1,"Next chapter")}</nav>`;
  if(v){const e=$("#v"+v);if(e){e.classList.add("target");e.scrollIntoView()}}
}

async function show(s){
  const ref=$("#ref");$("#panel").hidden=false;document.body.classList.add("open");ref.textContent="Loading…";ref.scrollTop=0;
  try{
    const d=(await chunk("d-",s))[s]||{},list=(await chunk("o-",s))[s]||[];
    const row=(k,x)=>x?`<p><small>${k}</small><br>${x}</p>`:"";
    const linked=x=>x&&x.replace(/[HG]\d+/g,r=>`<a href="#" data-s="${r}">${r}</a>`);
    ref.innerHTML=`<div class="lemma" lang="${s[0]=="H"?"he":"el"}">${d.lemma||""}</div><b>${s}</b> ${d.xlit||d.translit||""} ${d.pron?`(${d.pron})`:""}${row("Definition",d.strongs_def)}${row("KJV renders it",d.kjv_def)}${row("Origin",linked(d.derivation))}<h2>Found in ${list.length} verse${list.length==1?"":"s"}</h2><div id="occ"></div><button class="more" id="more">Show more</button>`;
    let at=0;
    const more=async()=>{
      const part=list.slice(at,at+=30);$("#more").hidden=at>=list.length;
      const html=await Promise.all(part.map(async([i,c,v])=>{const t=(await get(IDS[i]))[c-1][v-1].replace(/([^\s\[\]]+)((?:\[[HG]\d+\])+)/g,(m,w,g)=>g.includes(`[${s}]`)?`<mark>${w}</mark>`:w).replace(/\[[HG]\d+\]/g,"");return `<div class="occ"><a href="#${IDS[i]}.${c}.${v}">${NAMES[i]} ${c}:${v}</a><br>${t}</div>`}));
      $("#occ").insertAdjacentHTML("beforeend",html.join(""));
    };
    $("#more").onclick=more;await more();
  }catch{ref.textContent="Could not load this entry. Connect to the internet and tap the number again."}
}
function close(){$("#panel").hidden=true;document.body.classList.remove("open");document.querySelector("sup .on")?.classList.remove("on")}

document.addEventListener("click",async e=>{
  const t=e.target.closest("button,a");if(!t)return;
  if(t.dataset.s){e.preventDefault();document.querySelector("sup .on")?.classList.remove("on");if(t.closest("sup"))t.classList.add("on");show(t.dataset.s)}
  else if(t.dataset.m){const m=store.get("marks",{}),c=((m[t.dataset.m]||0)+1)%5;c?m[t.dataset.m]=c:delete m[t.dataset.m];store.set("marks",m);t.className="mark c"+c}
  else if(t.id=="close")close();
  else if(t.id=="back"){const p=location.hash.slice(1).split(".");location.hash=p.length>1?p[0]:""}
  else if(t.id=="size"){const s=store.get("fs",19),n=s>=25?16:s+3;store.set("fs",n);document.documentElement.style.setProperty("--fs",n+"px")}
  else if(t.id=="offline"){
    t.textContent="Saving…";
    try{await navigator.serviceWorker.ready;const all=[...IDS];
      for(const p of["H","G"])for(let k=0;k<=(p=="H"?17:11);k++)all.push("d-"+p+k,"o-"+p+k);
      for(const n of all){const r=await fetch(`data/${n}.json`);if(!r.ok)throw 0;await(await caches.open("kjv-v2")).put(`data/${n}.json`,r)}
      t.textContent="Saved for offline use"}
    catch{t.textContent="Saving failed. Tap to try again"}
  }
});
document.documentElement.style.setProperty("--fs",store.get("fs",19)+"px");
navigator.serviceWorker?.register("sw.js");
get("index").then(x=>{IDS=x.books;onhashchange=route;route()});
