/* Block Reader — shared game engine. Each kid page sets window.KID before loading this file. */
(function(){
"use strict";
const KID = window.KID;

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const store = {
  get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
const K = k => 'br-'+KID.id+'-'+k;
const shuffle = a => {a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick = a => a[Math.floor(Math.random()*a.length)];
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let toastT;
function toast(msg){const t=$('#toast');t.textContent=msg;t.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>t.style.display='none',2800)}

/* ---------- speech ---------- */
let voices=[];
function loadVoices(){try{voices=speechSynthesis.getVoices()}catch(e){}}
if('speechSynthesis' in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}
function findVoice(lang){
  const pre = lang==='he'?['he','iw']:['en-us','en-gb','en'];
  for(const p of pre){const v=voices.find(v=>v.lang.replace('_','-').toLowerCase().startsWith(p));if(v)return v}
  return null;
}
function speak(text,lang){
  lang=lang||'en';
  if(!('speechSynthesis' in window)){toast('Sound is not available on this device');return}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text), v=findVoice(lang);
  if(v)u.voice=v;
  u.lang=lang==='he'?'he-IL':'en-US';
  u.rate=lang==='he'?0.95:(KID.age<9?0.75:0.82);
  if(lang==='he'&&voices.length&&!v)toast('אין קול עברי במכשיר הזה – אפשר לקרוא את הטקסט');
  speechSynthesis.speak(u);
}

/* ---------- sounds + confetti ---------- */
let actx;
function beep(ok){
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    (ok?[523,659,784,1047]:[330,247]).forEach((f,i)=>{
      const o=actx.createOscillator(),g=actx.createGain();
      o.type=ok?'triangle':'square';o.frequency.value=f;g.gain.value=ok?.12:.06;
      o.connect(g);g.connect(actx.destination);
      const t=actx.currentTime+i*.1;o.start(t);o.stop(t+.12);
    });
  }catch(e){}
}
function confetti(){
  const bits=['💎','⭐','🟩','🎉','🟨','🟦','✨','🏆'];
  for(let i=0;i<16;i++){
    const s=document.createElement('span');s.className='confetti';s.textContent=pick(bits);
    s.style.left='50%';s.style.top='45%';
    s.style.setProperty('--dx',(Math.random()*600-300)+'px');
    s.style.setProperty('--dy',(Math.random()*-400+80)+'px');
    document.body.appendChild(s);setTimeout(()=>s.remove(),1300);
  }
}

/* ---------- content ---------- */
// [word, emoji, look-alike words]
const WORDS=[
 ['cat','🐱',['cap','cut','hat']],['dog','🐶',['dig','log','dot']],['pig','🐷',['big','pin','dig']],
 ['cow','🐄',['now','how','car']],['sun','☀️',['run','sit','son']],['tree','🌳',['three','free','true']],
 ['fish','🐟',['dish','wish','fist']],['egg','🥚',['leg','beg','end']],['cake','🎂',['lake','make','cape']],
 ['bed','🛏️',['red','bad','bee']],['door','🚪',['floor','dog','poor']],['key','🔑',['kid','keep','bee']],
 ['bee','🐝',['see','bed','tree']],['sheep','🐑',['sleep','ship','shop']],['horse','🐴',['house','hose','mouse']],
 ['house','🏠',['horse','mouse','hose']],['apple','🍎',['ample','table','ape']],['bread','🍞',['bird','read','bed']],
 ['carrot','🥕',['car','parrot','cart']],['sword','🗡️',['word','swim','sore']],['axe','🪓',['ask','fox','ace']],
 ['bow','🏹',['box','cow','boat']],['shield','🛡️',['field','shell','should']],['diamond','💎',['dinner','dragon','domino']],
 ['fire','🔥',['five','fine','tire']],['water','💧',['winter','wait','later']],['moon','🌙',['noon','moan','room']],
 ['star','⭐',['stay','car','start']],['spider','🕷️',['spade','slider','side']],['zombie','🧟',['zebra','combo','zone']],
 ['wolf','🐺',['golf','will','roof']],['chicken','🐔',['kitchen','chimney','thicken']],['box','📦',['fox','bus','books']],
 ['boat','⛵',['goat','coat','bat']],['robot','🤖',['rabbit','rocket','robin']],['rocket','🚀',['pocket','robot','racket']],
 ['crown','👑',['clown','brown','cow']],['heart','❤️',['hat','start','hear']],['snow','❄️',['snake','show','slow']],
 ['bat','🦇',['bag','cat','but']]
];
// short, easy words for young readers
const SHORT=[
 ['cat','🐱',['hat','cut','can']],['dog','🐶',['dig','log','dot']],['pig','🐷',['big','pin','dig']],
 ['sun','☀️',['run','sit','son']],['egg','🥚',['leg','beg','end']],['bed','🛏️',['red','bad','bee']],
 ['box','📦',['fox','bus','boy']],['bat','🦇',['bag','cat','but']],['bee','🐝',['see','bed','tree']],
 ['cow','🐄',['now','how','cup']],['fox','🦊',['box','fix','for']],['hat','🎩',['cat','hot','hit']],
 ['bus','🚌',['box','bun','us']],['cup','☕',['cap','pup','cut']],['key','🔑',['kid','keep','bee']],
 ['fish','🐟',['dish','wish','fist']],['star','⭐',['stay','car','start']],['moon','🌙',['noon','moan','room']],
 ['tree','🌳',['three','free','true']],['cake','🎂',['lake','make','cape']],['car','🚗',['cat','jar','cap']],
 ['ball','⚽',['bell','tall','doll']]
];
const LETTERS=[
 ['a','apple','🍎'],['b','ball','⚽'],['c','cat','🐱'],['d','dog','🐶'],['e','egg','🥚'],['f','fish','🐟'],
 ['g','goat','🐐'],['h','hat','🎩'],['k','key','🔑'],['l','lion','🦁'],['m','moon','🌙'],['n','nose','👃'],
 ['o','octopus','🐙'],['p','pig','🐷'],['r','robot','🤖'],['s','sun','☀️'],['t','tree','🌳'],['u','umbrella','☂️'],
 ['v','violin','🎻'],['w','wolf','🐺'],['z','zombie','🧟']
];
const EMO={};
WORDS.concat(SHORT).forEach(w=>EMO[w[0]]=w[1]);
LETTERS.forEach(l=>EMO[l[1]]=l[2]);
const LISTEN=[...new Set(SHORT.map(w=>w[0]).concat(['zombie','robot','diamond','rocket','sword','crown','spider','chicken','apple','house','horse','sheep','lion','octopus','umbrella']))];

const SENT={
 easy:[
  ['I see a cat.','cat',['dog','pig','fish']],['The dog is big.','dog',['cat','cow','bee']],
  ['The pig is pink.','pig',['dog','fox','cow']],['The sun is hot.','sun',['moon','star','tree']],
  ['I have a red apple.','apple',['egg','cake','ball']],['A fish can swim.','fish',['bee','cat','car']],
  ['I am in my bed.','bed',['bus','box','car']],['The bee can fly.','bee',['pig','fish','dog']],
  ['I see a big tree.','tree',['sun','star','moon']],['The cow says moo.','cow',['cat','pig','fox']],
  ['I have a hat.','hat',['cup','key','ball']],['The zombie is green.','zombie',['robot','cat','fox']],
  ['I ride the bus.','bus',['car','bed','box']],['The fox is red.','fox',['dog','cow','bee']],
  ['I kick the ball.','ball',['cup','hat','cake']],['I drink from a cup.','cup',['hat','ball','box']]
 ],
 mid:[
  ['I eat it. It is red.','apple',['carrot','bread','diamond']],['It is in the sky at night.','moon',['sun','tree','fish']],
  ['You use it to open a door.','key',['sword','egg','bee']],['It says "moo".','cow',['pig','dog','cat']],
  ['It can fly and it makes honey.','bee',['bat','fish','spider']],['It is hot. Do not touch it!','fire',['water','snow','tree']],
  ['You sleep in it.','bed',['boat','box','cake']],['It is wet. You can drink it.','water',['fire','bread','star']],
  ['A king wears it on his head.','crown',['shield','key','heart']],['It has eight legs.','spider',['horse','chicken','fish']],
  ['It is pink and it says "oink".','pig',['cow','sheep','wolf']],['You mine it. It is rare and blue.','diamond',['apple','egg','snow']],
  ['It flies up to space.','rocket',['boat','robot','house']],['You live in it with your family.','house',['tree','boat','bed']],
  ['It is cold and white.','snow',['fire','sun','cake']],['It flies at night. It is not a bird.','bat',['chicken','bee','sun']],
  ['You use it to shoot arrows.','bow',['axe','key','crown']],['You use it to cut down trees.','axe',['bow','shield','key']],
  ['It gives us wool.','sheep',['pig','chicken','fish']],['It swims in the water.','fish',['dog','horse','zombie']]
 ]
};
const FILL=[
 ['I use a pickaxe to ___ stone.','mine',['sleep','sing']],['At night in Minecraft, ___ come out.','zombies',['cakes','rainbows']],
 ['In Roblox, you can change your ___.','avatar',['school','teacher']],['I use wood to make a ___.','table',['cloud','river']],
 ['Sheep give us ___.','wool',['milk','eggs']],['A cow gives us ___.','milk',['wool','stone']],
 ['Chickens lay ___.','eggs',['rocks','swords']],['I sleep in my bed at ___.','night',['lunch','school']],
 ['The creeper makes a big ___!','boom',['cake','song']],['My friend and I play Roblox ___.','together',['never','under']],
 ['I build my house with ___.','blocks',['water','music']],['I eat food when I am ___.','hungry',['tall','blue']],
 ['Diamonds are very ___ to find.','hard',['hot','loud']],['In the obby, I jump over the ___.','lava',['bed','book']],
 ['In Roblox, Robux is a kind of ___.','money',['food','animal']],['Water puts out the ___.','fire',['trees','dogs']],
 ['The Nether is very ___.','hot',['cold','wet']],['Endermen do not like ___.','water',['blocks','dirt']],
 ['Torches give ___ in a dark cave.','light',['food','water']],['I need a boat to cross the ___.','sea',['sky','cave']],
 ['My pet wolf ___ me everywhere.','follows',['eats','builds']],['I ___ seeds to grow wheat.','plant',['throw','cook']]
];
const STORIES={
 short:[
  ['Sam plays Minecraft every day. He likes to build big houses. Today he built a house with a red roof.','What color is the roof?','red',['blue','green']],
  ['Maya has a pet dog in Minecraft. The dog\'s name is Max. Max follows Maya everywhere.','What is the dog\'s name?','Max',['Maya','Sam']],
  ['Noam plays an obby in Roblox. He jumps from block to block. He falls in the lava three times, but then he wins!','How many times did Noam fall?','three times',['one time','five times']],
  ['It is night in Minecraft. Lior hears a zombie. He runs to his house and closes the door.','Why did Lior run home?','He heard a zombie.',['He was hungry.','He wanted to swim.']],
  ['Dana wants to make a cake. She needs milk, sugar, eggs and wheat. She has everything but the eggs.','What does Dana need to find?','eggs',['milk','sugar']],
  ['Tom has 10 Robux. He buys a hat for 7 Robux.','How many Robux does Tom have now?','3',['17','10']],
  ['Yael found a cave. It was very dark, so she put torches on the walls. Now she can see the diamonds!','Why did Yael put torches on the walls?','It was dark.',['To cook food.','To scare the pigs.']],
  ['Ben and his sister play Roblox together. Ben likes racing games. His sister likes pet games.','What games does Ben like?','racing games',['pet games','building games']],
  ['The pig was in the field. Alex gave it a carrot. The pig was happy and followed Alex home.','What did Alex give the pig?','a carrot',['an apple','some bread']],
  ['Omer built a tall tower. It had 50 blocks. At the top, he put a flag.','What is at the top of the tower?','a flag',['a door','a bed']],
  ['In the morning, Gal plants seeds. After a few days, the wheat grows. Then Gal makes bread.','What does Gal make from the wheat?','bread',['cake','a house']],
  ['Ari\'s Roblox avatar has a blue shirt and black shoes. Today he bought a new yellow hat.','What did Ari buy today?','a yellow hat',['a blue shirt','black shoes']]
 ],
 long:[
  ['Every night, Shira goes into her Minecraft house before the sun goes down. She knows that monsters come out when it is dark. One night, she was far from home. She quickly built a small hut from dirt and stayed inside until morning.','Why did Shira build a small hut?','To stay safe from the monsters.',['She wanted a new house.','It was raining.']],
  ['Itay and his friends wanted to win the Roblox team game. Itay was fast, so he ran to get the flag. His friend Dor was good at building, so he built walls to protect their base. Working together, they won.','What is the main idea of the story?','Teamwork helped them win.',['Itay is the fastest kid.','Dor likes walls.']],
  ['Noa\'s farm had no water, so her plants did not grow. She dug a small river from the lake to her farm. A week later, her farm was full of carrots and potatoes.','Why did the plants start to grow?','They got water.',['Noa bought new seeds.','It was very sunny.']],
  ['Eli opened a chest in an old temple. Inside, he found gold, bones, and a map. The map showed an X on a far island. Eli smiled and started building a boat.','What will Eli probably do next?','Sail to the island.',['Go to sleep.','Throw away the map.']],
  ['Rotem lost all her items when she fell into lava. She was sad, but her brother said, "Don\'t worry. We can mine more iron together." Rotem felt better.','How did Rotem feel at the end?','happier',['angrier','more scared']],
  ['In the Roblox game, players must not touch red blocks. Uri touched a red block and went back to the start. The second time, he looked carefully before every jump and reached the end.','What did Uri learn?','To look carefully before jumping.',['Red blocks are good.','To jump with his eyes closed.']],
  ['Michal tamed a wolf by giving it bones. The wolf got a red collar. Now, when a skeleton attacks Michal, the wolf fights it.','How did Michal tame the wolf?','She gave it bones.',['She gave it fish.','She gave it a collar.']],
  ['Adam wanted to build a castle, but he had only a little stone. He did not stop. He used wood for the walls and stone only for the towers. His castle was smaller, but it looked great.','What did Adam do when he did not have enough stone?','He used wood too.',['He stopped building.','He asked for Robux.']],
  ['The sun was rising. The zombies in the field began to burn, and the skeletons ran to the shade. Lia opened her door. It was safe to go out.','Why was it safe to go out?','Morning came and the monsters left.',['Lia had a big sword.','It started to rain.']],
  ['Yoni saved 400 Robux in one month. He wanted a cool sword that costs 500 Robux. For his birthday, his grandma gave him 100 Robux.','Can Yoni buy the sword now?','Yes, he has 500 Robux.',['No, he needs more.','No, he has only 100.']]
 ]
};

const INSTR={
 listen:['Listen to the word. Tap the right picture.','הקשב למילה. לחץ על התמונה הנכונה.'],
 letter:['Look at the letter. Which picture starts with this letter?','הסתכל על האות. איזו תמונה מתחילה באות הזאת?'],
 word2pic:['Read the word. Tap the right picture.','קרא את המילה. לחץ על התמונה הנכונה.'],
 pic2word:['Look at the picture. Tap the right word.','הסתכל על התמונה. לחץ על המילה הנכונה.'],
 sent2pic:['Read the sentence. Tap the right picture.','קרא את המשפט. לחץ על התמונה המתאימה.'],
 fill:['Read the sentence. Choose the missing word.','קרא את המשפט. בחר את המילה שחסרה.'],
 story:['Read the story. Answer the question.','קרא את הסיפור. ענה על השאלה.']
};
const PRAISE=[['Great job!','כל הכבוד!'],['Awesome!','מעולה!'],['You got it!','צדקת!'],['Super reader!','קורא אלוף!'],['Wow, well done!','וואו, יפה מאוד!']];
const MAXL=KID.levels.length;

/* ---------- question builder ---------- */
function makeQ(li,used){
  const L=KID.levels[li];
  const fresh=(key,n)=>{const free=[...Array(n).keys()].filter(i=>!used.includes(key+i));return free.length?pick(free):Math.floor(Math.random()*n)};
  const emojiOpts=(ans,pool)=>shuffle([ans,...shuffle(pool.filter(x=>x!==ans)).slice(0,3)]);
  let q;
  if(L.t==='listen'){
    const i=fresh('li',LISTEN.length),w=LISTEN[i],opts=emojiOpts(w,LISTEN);
    q={id:'li'+i,display:'<div class="listen">👂</div>',hear:w,auto:true,
       options:opts.map(o=>({label:EMO[o],word:o})),emoji:true,answer:opts.indexOf(w),summary:'Listen: "'+w+'"',correct:EMO[w]+' '+w};
  }else if(L.t==='letter'){
    const i=fresh('le',LETTERS.length),[l,w]=LETTERS[i];
    const others=shuffle(LETTERS.filter(x=>x[0]!==l)).slice(0,3).map(x=>x[1]);
    const opts=shuffle([w,...others]);
    q={id:'le'+i,display:`<div class="bigletter">${l.toUpperCase()} ${l}</div>`,hear:'The letter '+l.toUpperCase(),after:w+' starts with '+l.toUpperCase(),
       options:opts.map(o=>({label:EMO[o],word:o})),emoji:true,answer:opts.indexOf(w),summary:'Letter '+l.toUpperCase(),correct:EMO[w]+' '+w};
  }else if(L.t==='word2pic'||L.t==='pic2word'){
    const list=L.list==='short'?SHORT:WORDS, key=(L.t==='word2pic'?'wp':'pw')+L.list;
    const i=fresh(key,list.length),[w,e,sim]=list[i];
    if(L.t==='word2pic'){
      const opts=emojiOpts(w,list.map(x=>x[0]));
      q={id:key+i,display:`<div class="bigword">${w}</div>`,hear:w,options:opts.map(o=>({label:EMO[o],word:o})),emoji:true,answer:opts.indexOf(w),summary:w,correct:EMO[w]+' '+w};
    }else{
      const opts=shuffle([w,...sim]);
      q={id:key+i,display:`<div class="bigemoji">${e}</div>`,hear:w,options:opts.map(o=>({label:o,word:o})),answer:opts.indexOf(w),summary:e,correct:w};
    }
  }else if(L.t==='sent2pic'){
    const bank=SENT[L.bank],key='s'+L.bank,i=fresh(key,bank.length),[s,a,d]=bank[i],opts=shuffle([a,...d]);
    q={id:key+i,display:`<div class="sentence">${s}</div>`,hear:s,options:opts.map(o=>({label:EMO[o],word:o})),emoji:true,answer:opts.indexOf(a),summary:s,correct:EMO[a]+' '+a};
  }else if(L.t==='fill'){
    const i=fresh('f',FILL.length),[s,a,d]=FILL[i],opts=shuffle([a,...d]);
    q={id:'f'+i,display:`<div class="sentence">${s.replace('___','<u>&nbsp;❓&nbsp;</u>')}</div>`,hear:s.replace('___','blank'),
       options:opts.map(o=>({label:o,word:o})),answer:opts.indexOf(a),summary:s,correct:a};
  }else{
    const bank=STORIES[L.bank],key='t'+L.bank,i=fresh(key,bank.length),[st,qq,a,d]=bank[i],opts=shuffle([a,...d]);
    q={id:key+i,display:`<div class="story">${st}</div><div class="question">${qq}</div>`,hear:st+' ... '+qq,
       options:opts.map(o=>({label:o,word:o})),answer:opts.indexOf(a),summary:qq,correct:a};
  }
  q.type=L.t;q.level=li+1;return q;
}

/* ---------- GitHub saving ---------- */
function ghCfg(){
  const c=store.get('br-gh',{})||{};
  const auto={};
  if(/\.github\.io$/i.test(location.hostname)){
    auto.owner=location.hostname.split('.')[0];
    const seg=location.pathname.split('/').filter(Boolean);
    auto.repo=(seg.length&&!/\.html?$/i.test(seg[0]))?seg[0]:location.hostname;
  }
  const d=window.BR_REPO||{};
  return {owner:c.owner||auto.owner||d.owner||'',repo:c.repo||auto.repo||d.repo||'',branch:c.branch||d.branch||'main',
          dir:(c.dir!==undefined?c.dir:(d.dir||'')),token:c.token||''};
}
const b64enc=s=>{const b=new TextEncoder().encode(s);let bin='';b.forEach(x=>bin+=String.fromCharCode(x));return btoa(bin)};
const b64dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
function resultsPath(cfg){return (cfg.dir?cfg.dir.replace(/\/+$/,'')+'/':'')+'results/'+KID.id+'.json'}

async function pushPending(){
  const pending=store.get(K('pending'),[]);
  if(!pending.length)return {ok:true,count:0};
  const cfg=ghCfg();
  if(!cfg.token||!cfg.owner||!cfg.repo)return {ok:false,why:'notoken'};
  const api=`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${resultsPath(cfg)}`;
  const h={Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json'};
  try{
    for(let attempt=0;attempt<3;attempt++){
      let data={kid:KID.name,age:KID.age,sessions:[]},sha;
      const r=await fetch(api+'?ref='+encodeURIComponent(cfg.branch)+'&_='+Date.now(),{headers:h,cache:'no-store'});
      if(r.ok){const j=await r.json();sha=j.sha;try{data=JSON.parse(b64dec(j.content))}catch(e){}}
      else if(r.status!==404)return {ok:false,why:'GitHub error '+r.status};
      data.sessions=data.sessions||[];
      const have=new Set(data.sessions.map(s=>s.id));
      pending.forEach(s=>{if(!have.has(s.id))data.sessions.push(s)});
      const last=pending[pending.length-1];
      const body={message:`${KID.name}: reading session ${last.date} (${last.correct}/${last.total})`,content:b64enc(JSON.stringify(data,null,2)+'\n'),branch:cfg.branch};
      if(sha)body.sha=sha;
      const p=await fetch(api,{method:'PUT',headers:Object.assign({'Content-Type':'application/json'},h),body:JSON.stringify(body)});
      if(p.ok){store.set(K('pending'),[]);return {ok:true,count:pending.length}}
      if(p.status!==409&&p.status!==422)return {ok:false,why:'GitHub error '+p.status};
    }
    return {ok:false,why:'conflict'};
  }catch(e){return {ok:false,why:'offline'}}
}

/* ---------- page markup ---------- */
document.title=KID.name+' – Block Reader';
document.body.innerHTML=`
<div class="wrap">
<section id="start">
  <div class="card">
    <div class="hero"><div class="mascot">${KID.mascot}</div>
      <div><h1>Hi ${esc(KID.name)}!</h1><div style="font-size:1.2rem">Let's read and level up! <span class="he" style="display:inline">בוא נקרא ונעלה שלבים!</span></div></div></div>
  </div>
  <div class="card">
    <b style="font-size:1.2rem">How long do you play?</b> <span class="he muted">כמה זמן משחקים?</span>
    <div class="row" id="mins" style="margin:12px 0 18px">
      ${[10,15,20,30].map(m=>`<button class="btn${m===KID.defaultMinutes?' sel':''}" data-m="${m}">⏱ ${m} min</button>`).join('')}
    </div>
    <div class="row">
      <button class="btn primary" id="go" style="font-size:1.6rem;padding:16px 30px">▶ Play!</button>
      <button class="btn small" id="lastReport">📋 Last report</button>
      <a class="btn small" href="index.html" style="text-decoration:none">🏠 Home</a>
    </div>
    <p id="startLevel" style="font-size:1.1rem;margin-top:14px"></p>
    <div id="pendingNote" class="save warn hidden"></div>
  </div>
  <div class="card">
    <h2>For parents <span class="he muted" style="font-size:1rem">(להורים)</span></h2>
    <p class="he">${KID.parentNote}</p>
    <p class="he">2 תשובות נכונות ברצף = עולים רמה. טעות = יורדים רמה. הילד רואה מיד אם צדק. בסוף הזמן מופיע דו"ח להראות לכם, והתוצאות נשמרות בקובץ <b>results/${KID.id}.json</b> ב-Git (אחרי שמגדירים טוקן בדף הבית).</p>
    <div id="history"></div>
    <button class="btn small" id="resetLevel">Reset level to 1</button>
  </div>
</section>

<section id="game" class="hidden">
  <div class="hud">
    <span id="hudLevel">Level 1</span>
    <span>Next <span class="bar"><i id="hudBar"></i></span></span>
    <span id="hudScore">💎 0</span>
    <span id="hudTime">⏱</span>
  </div>
  <div class="card">
    <div class="instr">
      <div><p id="instrEn"></p><p class="he muted" id="instrHe"></p></div>
      <div class="row">
        <button class="btn small" id="sayEn">🔊 English</button>
        <button class="btn small" id="sayHe">🔊 עברית</button>
      </div>
    </div>
    <div class="display" id="display"></div>
    <div class="row" style="justify-content:center;margin-bottom:16px">
      <button class="btn small" id="hearIt">👂 Help: hear it</button>
    </div>
    <div class="opts" id="opts"></div>
    <div class="feedback" id="feedback"></div>
    <div class="row" style="justify-content:space-between;margin-top:18px">
      <button class="btn small" id="stopNow">👨‍👩‍👦 Show parents now</button>
      <button class="btn primary hidden" id="next" style="font-size:1.4rem">Next ➜</button>
    </div>
  </div>
</section>

<section id="report" class="hidden">
  <div class="card">
    <div class="hero"><div class="mascot">🏆</div><h1 id="repTitle"></h1></div>
    <p style="font-size:1.3rem"><b>Show this to Mom or Dad!</b></p>
    <p class="he" style="font-size:1.3rem"><b>הראה את המסך הזה לאמא או לאבא!</b></p>
    <div class="stats" id="repStats"></div>
    <div id="saveStatus"></div>
    <h2 style="margin-top:16px">Practice together <span class="he muted" style="font-size:1rem">(תרגול משותף)</span></h2>
    <div id="repWrong"></div>
    <h2 style="margin-top:18px">All answers</h2>
    <div style="overflow-x:auto"><table id="repTable"></table></div>
    <div class="row no-print" style="margin-top:18px">
      <button class="btn primary" id="again">▶ Play again</button>
      <button class="btn small" onclick="window.print()">🖨 Print</button>
      <a class="btn small" href="index.html" style="text-decoration:none">🏠 Home</a>
    </div>
  </div>
</section>
</div>
<div class="toast" id="toast"></div>`;

/* ---------- state ---------- */
let S=null,timer=null,minutes=KID.defaultMinutes;
document.querySelectorAll('#mins .btn').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#mins .btn').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');minutes=+b.dataset.m;
});
function show(id){['start','game','report'].forEach(s=>$('#'+s).classList.toggle('hidden',s!==id));window.scrollTo(0,0)}

async function refreshStart(){
  $('#startLevel').innerHTML=`⭐ Your level: <b>${store.get(K('level'),1)}</b> / ${MAXL}`;
  const pend=store.get(K('pending'),[]);
  const pn=$('#pendingNote');
  if(pend.length){pn.classList.remove('hidden');pn.textContent=`${pend.length} session(s) not saved to Git yet – trying again…`;
    const r=await pushPending();
    if(r.ok){pn.classList.add('hidden');toast('Saved to Git ✅')}
    else pn.textContent=`${pend.length} session(s) waiting to be saved to Git (${r.why==='notoken'?'set the GitHub token on the home page':r.why}).`;}
  else pn.classList.add('hidden');
  // history: prefer the results file from the site, fall back to this device
  let sessions=null;
  try{const r=await fetch('results/'+KID.id+'.json?_='+Date.now(),{cache:'no-store'});if(r.ok)sessions=(await r.json()).sessions}catch(e){}
  const local=store.get(K('history'),[]);
  if(!sessions||sessions.length<local.length)sessions=local;
  const last=sessions.slice(-6).reverse();
  $('#history').innerHTML=last.length?`<h3>Recent sessions</h3><div style="overflow-x:auto"><table><tr><th>Date</th><th>Min</th><th>Correct</th><th>Level</th></tr>${
    last.map(s=>`<tr><td>${esc(s.date)}</td><td>${s.minutes}</td><td>${s.correct}/${s.total}</td><td>${s.startLevel} → ${s.endLevel}</td></tr>`).join('')}</table></div>`:'';
}
refreshStart();
$('#resetLevel').onclick=()=>{store.set(K('level'),1);refreshStart();toast('Level reset to 1')};
$('#lastReport').onclick=()=>{const r=store.get(K('last'),null);if(r){S=r;showReport(null)}else toast('No report yet')};

$('#go').onclick=()=>{
  const lv=Math.min(store.get(K('level'),1),MAXL);
  S={level:lv,startLevel:lv,maxLevel:lv,streak:0,score:0,log:[],used:[],start:Date.now(),end:Date.now()+minutes*60000,minutes,timeUp:false,q:null,helped:false};
  show('game');tick();clearInterval(timer);timer=setInterval(tick,1000);nextQ();
};
function tick(){
  const left=Math.max(0,S.end-Date.now()),m=Math.floor(left/60000),s=Math.floor(left/1000)%60;
  $('#hudTime').textContent=left?`⏱ ${m}:${String(s).padStart(2,'0')}`:'⏱ Last one!';
  if(!left&&!S.timeUp){S.timeUp=true;toast('Time is up! Finish this one. / הזמן נגמר!')}
}
function hud(){
  $('#hudLevel').textContent=`${KID.mascot} Level ${S.level}`;
  $('#hudScore').textContent='💎 '+S.score;
  $('#hudBar').style.width=(S.level>=MAXL?100:S.streak/KID.upAfter*100)+'%';
}
function nextQ(){
  if(S.timeUp)return finish();
  const q=makeQ(S.level-1,S.used);S.used.push(q.id);S.q=q;S.helped=false;
  $('#instrEn').textContent=INSTR[q.type][0];$('#instrHe').textContent=INSTR[q.type][1];
  $('#display').innerHTML=q.display;
  $('#hearIt').textContent=q.auto?'🔊 Play the word again':'👂 Help: hear it';
  const o=$('#opts');o.innerHTML='';
  q.options.forEach((opt,i)=>{
    const b=document.createElement('button');b.className='btn opt'+(q.emoji?' emoji':'');b.textContent=opt.label;
    if(q.emoji)b.setAttribute('aria-label',opt.word);
    b.onclick=()=>answer(i);o.appendChild(b);
  });
  $('#feedback').style.display='none';$('#next').classList.add('hidden');hud();
  if(q.auto)setTimeout(()=>speak(q.hear),300);
}
$('#sayEn').onclick=()=>speak(INSTR[S.q.type][0],'en');
$('#sayHe').onclick=()=>speak(INSTR[S.q.type][1],'he');
$('#hearIt').onclick=()=>{if(!S.q.auto)S.helped=true;speak(S.q.hear)};

function answer(i){
  const q=S.q,ok=i===q.answer,btns=[...document.querySelectorAll('#opts .btn')];
  btns.forEach((b,j)=>{b.disabled=true;if(j!==q.answer&&j!==i)b.classList.add('dim')});
  btns[q.answer].classList.add('ok');if(!ok)btns[i].classList.add('no');
  beep(ok);if(ok)confetti();
  const from=S.level;let change='';
  if(ok){S.score+=S.level;S.streak++;if(S.streak>=KID.upAfter&&S.level<MAXL){S.level++;S.streak=0;change='up'}}
  else{S.streak=0;if(S.level>1){S.level--;change='down'}}
  S.maxLevel=Math.max(S.maxLevel,S.level);store.set(K('level'),S.level);
  const given=q.emoji?q.options[i].label+' '+q.options[i].word:q.options[i].label;
  S.log.push({level:from,q:q.summary,given,correct:q.correct,ok,helped:S.helped,hear:q.hear});
  const f=$('#feedback');f.style.display='block';f.className='feedback '+(ok?'ok':'no');
  if(ok){const p=pick(PRAISE);
    f.innerHTML=`🎉 ${p[0]} <span class="he" style="display:inline">${p[1]}</span>`+(change==='up'?`<div class="levelup">⬆ LEVEL UP! Now level ${S.level} ${KID.mascot}</div>`:'');
    if(KID.sayPraise)speak(q.after?p[0]+' '+q.after:p[0]);}
  else{f.innerHTML=`❌ Oops! The answer is: <b>${esc(q.correct)}</b><div class="he">לא נורא! התשובה הנכונה מסומנת ב-✔</div>`+(change==='down'?`<div class="muted">Let's try an easier one.</div>`:'');
    if(KID.sayPraise)speak(q.after?'Oops! '+q.after:'Oops! It is '+q.options[q.answer].word);}
  const n=$('#next');n.classList.remove('hidden');n.textContent=S.timeUp?'👨‍👩‍👦 Show my parents':'Next ➜';n.focus();
  hud();
}
$('#next').onclick=nextQ;
$('#stopNow').onclick=()=>{if(S.log.length)finish();else{clearInterval(timer);show('start');refreshStart()}};

async function finish(){
  clearInterval(timer);
  const total=S.log.length,correct=S.log.filter(l=>l.ok).length;
  const d=new Date(),pad=n=>String(n).padStart(2,'0');
  const rec={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),
    date:`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
    minutes:Math.max(1,Math.round((Date.now()-S.start)/60000)),plannedMinutes:S.minutes,
    startLevel:S.startLevel,endLevel:S.level,maxLevel:S.maxLevel,total,correct,
    helped:S.log.filter(l=>l.helped).length,
    answers:S.log.map(l=>({level:l.level,question:l.q,answer:l.given,correct:l.correct,ok:l.ok,heardHelp:l.helped}))};
  S.rec=rec;S.q=null;store.set(K('last'),S);
  const hist=store.get(K('history'),[]);hist.push(Object.assign({},rec,{answers:undefined}));store.set(K('history'),hist.slice(-60));
  const pend=store.get(K('pending'),[]);pend.push(rec);store.set(K('pending'),pend);
  showReport('saving');
  const r=await pushPending();
  showSave(r.ok?'ok':r.why);
}
function showSave(st){
  const el=$('#saveStatus');
  if(!st){el.innerHTML='';return}
  if(st==='saving')el.innerHTML='<div class="save warn">⏳ Saving to Git…</div>';
  else if(st==='ok')el.innerHTML=`<div class="save ok">✅ Saved to Git (results/${KID.id}.json)</div>`;
  else if(st==='notoken')el.innerHTML='<div class="save warn">💾 Saved on this device. To save to Git, a parent sets the GitHub token on the home page.</div>';
  else el.innerHTML=`<div class="save warn">💾 Saved on this device. Git save failed (${esc(st)}), will retry next time.</div>`;
}
function showReport(saveState){
  if('speechSynthesis' in window)speechSynthesis.cancel();
  const log=S.log,total=log.length,right=log.filter(l=>l.ok).length,pct=total?Math.round(right/total*100):0;
  const mins=S.rec?S.rec.minutes:1;
  $('#repTitle').textContent=`${KID.name}, ${pct>=70?'great work!':'good effort!'} ${pct>=70?'🌟':'💪'}`;
  $('#repStats').innerHTML=[
    ['Questions',total],['Correct',`${right} (${pct}%)`],['Level',`${S.startLevel} → ${S.level}`],
    ['Best level',S.maxLevel],['Time',mins+' min'],['Used 👂 help',log.filter(l=>l.helped).length]
  ].map(([k,v])=>`<div class="stat"><b>${v}</b>${k}</div>`).join('');
  showSave(saveState);
  const wrong=log.filter(l=>!l.ok);
  $('#repWrong').innerHTML=wrong.length?
    `<p class="he">כדאי לעבור יחד על השאלות האלה. לחצו 🔊 כדי לשמוע.</p>`+
    wrong.map((l,i)=>`<div class="row wrong"><div><b>${esc(l.q)}</b><br>Answered: ${esc(l.given)} · Correct: <b>${esc(l.correct)}</b></div>
      <button class="btn small no-print" data-h="${i}">🔊</button></div>`).join('')
    :'<p style="font-size:1.2rem">🌟 No mistakes! / בלי טעויות!</p>';
  document.querySelectorAll('#repWrong [data-h]').forEach(b=>b.onclick=()=>speak(wrong[+b.dataset.h].hear));
  $('#repTable').innerHTML='<tr><th>#</th><th>Lvl</th><th>Question</th><th>Answer</th><th>Correct</th><th></th></tr>'+
    log.map((l,i)=>`<tr><td>${i+1}</td><td>${l.level}</td><td>${esc(l.q)}</td><td>${esc(l.given)}</td><td>${esc(l.correct)}</td><td>${l.ok?'✅':'❌'}${l.helped?' 👂':''}</td></tr>`).join('');
  show('report');
}
$('#again').onclick=()=>{show('start');refreshStart()};

window.BR_TEST={makeQ,KID};
})();
