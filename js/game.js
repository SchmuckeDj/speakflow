
// ══════════════════════════════════════════════
// WORD ATTACK — motor RAF (reemplaza CSS animation)
// ══════════════════════════════════════════════
var G={running:false,score:0,lives:5,level:1,destroyed:0,meteors:[],spawnTimer:null,wordsThisLevel:0,raf:null,lastSpawn:0};

var wordBank=[
  {w:'cat',s:'gato',d:1},{w:'dog',s:'perro',d:1},{w:'run',s:'correr',d:1},{w:'eat',s:'comer',d:1},
  {w:'big',s:'grande',d:1},{w:'sun',s:'sol',d:1},{w:'red',s:'rojo',d:1},{w:'hot',s:'caliente',d:1},
  {w:'blue',s:'azul',d:1},{w:'book',s:'libro',d:1},{w:'door',s:'puerta',d:1},{w:'fish',s:'pez',d:1},
  {w:'tree',s:'árbol',d:1},{w:'home',s:'hogar',d:1},{w:'work',s:'trabajo',d:1},{w:'play',s:'jugar',d:1},
  {w:'friend',s:'amigo',d:2},{w:'money',s:'dinero',d:2},{w:'water',s:'agua',d:2},{w:'happy',s:'feliz',d:2},
  {w:'school',s:'escuela',d:2},{w:'travel',s:'viajar',d:2},{w:'family',s:'familia',d:2},{w:'garden',s:'jardín',d:2},
  {w:'bridge',s:'puente',d:2},{w:'castle',s:'castillo',d:2},{w:'jungle',s:'selva',d:2},{w:'purple',s:'morado',d:2},
  {w:'window',s:'ventana',d:2},{w:'flower',s:'flor',d:2},{w:'planet',s:'planeta',d:2},{w:'finger',s:'dedo',d:2},
  {w:'beautiful',s:'hermoso',d:3},{w:'yesterday',s:'ayer',d:3},{w:'important',s:'importante',d:3},
  {w:'knowledge',s:'conocimiento',d:3},{w:'certainly',s:'ciertamente',d:3},{w:'carefully',s:'cuidadosamente',d:3},
  {w:'beginning',s:'comienzo',d:3},{w:'wonderful',s:'maravilloso',d:3},{w:'different',s:'diferente',d:3},
  {w:'challenge',s:'desafío',d:3},{w:'adventure',s:'aventura',d:3},{w:'dangerous',s:'peligroso',d:3},
  {w:'comfortable',s:'cómodo',d:4},{w:'complicated',s:'complicado',d:4},{w:'particularly',s:'particularmente',d:4},
  {w:'entrepreneur',s:'empresario',d:4},{w:'approximately',s:'aproximadamente',d:4},{w:'extraordinary',s:'extraordinario',d:4},
  {w:'sophisticated',s:'sofisticado',d:4},{w:'determination',s:'determinación',d:4},{w:'collaboration',s:'colaboración',d:4},
  {w:'communication',s:'comunicación',d:4},{w:'professionally',s:'profesionalmente',d:4},{w:'accomplishment',s:'logro',d:4},
];

function getPool(lvl){var d=lvl<=2?1:lvl<=4?2:lvl<=6?3:4;return wordBank.filter(function(w){return w.d<=d})}
function randomWord(lvl){var p=getPool(lvl);return p[Math.floor(Math.random()*p.length)]}
function fallSpeed(lvl){return Math.max(40,160-(lvl-1)*13)}  // px/s — nivel 1=160px/s (~6s arena 960px), nivel 10=47px/s
function spawnInterval(lvl){return Math.max(900,3400-(lvl-1)*260)} // ms
function maxMeteors(lvl){return Math.min(1+Math.floor((lvl-1)/2),5)}

function startGame(){
  document.getElementById('gameOverlay').style.display='none';
  // clear leftover meteors
  G.meteors.slice().forEach(function(m){if(m.el.parentNode)m.el.parentNode.removeChild(m.el)});
  G.meteors=[];
  G.running=true;G.score=0;G.lives=5;G.level=1;G.destroyed=0;G.wordsThisLevel=0;G.lastSpawn=0;
  updateHUD();
  if(G.raf){cancelAnimationFrame(G.raf);G.raf=null}
  G.raf=requestAnimationFrame(gameLoop);
  document.getElementById('gameInput').focus();
}
window.startGame=startGame;

function pauseGame(){
  G.running=false;
  if(G.raf){cancelAnimationFrame(G.raf);G.raf=null}
  G.meteors.slice().forEach(function(m){if(m.el.parentNode)m.el.parentNode.removeChild(m.el)});
  G.meteors=[];
}

var lastTime=0;
function gameLoop(ts){
  if(!G.running) return;
  var dt=Math.min((ts-lastTime)/1000,0.1); // seconds, capped at 100ms
  lastTime=ts;

  var arena=document.getElementById('gameArena');
  if(!arena){G.running=false;return}
  var arenaH=arena.offsetHeight||600;

  // spawn
  if(ts-G.lastSpawn>spawnInterval(G.level) && G.meteors.length<maxMeteors(G.level)){
    spawnMeteor();
    G.lastSpawn=ts;
  }

  // move all meteors
  var missed=[];
  G.meteors.forEach(function(m){
    m.y+=fallSpeed(G.level)*dt;
    m.el.style.top=m.y+'px';
    if(m.y>arenaH-20) missed.push(m);
  });

  // process misses
  missed.forEach(function(m){
    removeMeteor(m);
    G.lives--;
    updateHUD();
    var gs=document.getElementById('gameScreen');
    gs.classList.add('shake');
    setTimeout(function(){gs.classList.remove('shake')},400);
    if(G.lives<=0){gameOver();return}
  });

  if(G.running) G.raf=requestAnimationFrame(gameLoop);
}

function spawnMeteor(){
  var arena=document.getElementById('gameArena');
  if(!arena) return;
  var arenaW=arena.offsetWidth||800;

  var wobj=randomWord(G.level);
  var onScreen=G.meteors.map(function(m){return m.word});
  var tries=0;
  while(onScreen.indexOf(wobj.w)!==-1&&tries<20){wobj=randomWord(G.level);tries++}

  var minX=60,maxX=Math.max(minX+60,arenaW-160);
  var x=minX+Math.random()*(maxX-minX);

  var el=document.createElement('div');
  el.className='meteor';
  el.style.cssText='position:absolute;left:'+x+'px;top:-60px;display:flex;flex-direction:column;align-items:center;z-index:5;';
  el.innerHTML='<div class="meteor-body">'+wobj.w+'</div>'
    +'<div class="meteor-rock"><div class="meteor-trail"></div></div>';
  arena.appendChild(el);

  G.meteors.push({el:el,word:wobj.w,spa:wobj.s,x:x,y:-60});
}

function removeMeteor(m){
  var idx=G.meteors.indexOf(m);
  if(idx!==-1) G.meteors.splice(idx,1);
  if(m.el.parentNode) m.el.parentNode.removeChild(m.el);
}

function destroyMeteor(m){
  G.destroyed++;G.wordsThisLevel++;
  G.score+=10*G.level;
  spawnParticles(m.el);
  // flash destroy
  var body=m.el.querySelector('.meteor-body');
  var rock=m.el.querySelector('.meteor-rock');
  if(body) body.style.animation='explodeBurst .35s ease forwards';
  if(rock) rock.style.animation='explodeBurst .35s ease forwards';
  var elRef=m.el;
  setTimeout(function(){if(elRef.parentNode)elRef.parentNode.removeChild(elRef)},350);
  var idx=G.meteors.indexOf(m);
  if(idx!==-1) G.meteors.splice(idx,1);
  updateHUD();
  checkLevelUp();
}

function spawnParticles(el){
  var arena=document.getElementById('gameArena');
  if(!arena) return;
  var rect=el.getBoundingClientRect();
  var arenaRect=arena.getBoundingClientRect();
  var cx=rect.left-arenaRect.left+rect.width/2;
  var cy=rect.top-arenaRect.top+rect.height/2;
  var cols=['#a78bfa','#34d399','#f5c542','#4d9fff','#ff4d6a'];
  for(var i=0;i<10;i++){
    var p=document.createElement('div');
    p.className='particle';
    var ang=Math.random()*Math.PI*2,dist=30+Math.random()*60;
    p.style.cssText='position:absolute;width:6px;height:6px;border-radius:50%;pointer-events:none;z-index:20;'
      +'left:'+cx+'px;top:'+cy+'px;background:'+cols[Math.floor(Math.random()*cols.length)]+';'
      +'animation:particleFly .5s ease forwards;'
      +'--dx:'+Math.cos(ang)*dist+'px;--dy:'+Math.sin(ang)*dist+'px;';
    arena.appendChild(p);
    setTimeout(function(pp){if(pp.parentNode)pp.parentNode.removeChild(pp)},500,p);
  }
}

function checkLevelUp(){
  var needed=6+G.level*2;
  if(G.wordsThisLevel>=needed){
    G.level++;G.wordsThisLevel=0;
    var div=document.createElement('div');
    div.className='lvlup-flash';
    div.innerHTML='<div class="lvlup-text">LEVEL '+G.level+'</div>';
    document.body.appendChild(div);
    setTimeout(function(){if(div.parentNode)div.parentNode.removeChild(div)},800);
    updateHUD();
  }
}

function gameOver(){
  G.running=false;
  if(G.raf){cancelAnimationFrame(G.raf);G.raf=null}
  G.meteors.slice().forEach(function(m){if(m.el.parentNode)m.el.parentNode.removeChild(m.el)});
  G.meteors=[];
  var overlay=document.getElementById('gameOverlay');
  overlay.style.display='grid';
  overlay.innerHTML='<div class="overlay-card">'
    +'<div style="font-size:48px;margin-bottom:8px">💀</div>'
    +'<h2>Game Over</h2>'
    +'<div class="big-num">'+G.score+'</div>'
    +'<p style="color:var(--ink2);margin-bottom:24px">Nivel '+G.level+' · '+G.destroyed+' palabras destruidas</p>'
    +(G.score>=200?'<p style="color:var(--green);margin-bottom:16px">🏆 +'+Math.round(G.score/10)+' XP ganados!</p>':'')
    +'<button class="btn-primary" style="margin:0 auto" onclick="startGame()">Jugar de nuevo</button>'
    +'</div>';
}

function updateHUD(){
  document.getElementById('g-score').textContent=G.score;
  document.getElementById('g-level').textContent=G.level;
  document.getElementById('g-destroyed').textContent=G.destroyed;
  var el=document.getElementById('g-lives');el.innerHTML='';
  for(var i=0;i<5;i++){var h=document.createElement('span');h.className='life-heart'+(i>=G.lives?' lost':'');h.textContent='❤️';el.appendChild(h)}
}

function onGameInput(){
  if(!G.running) return;
  var val=document.getElementById('gameInput').value.toLowerCase().trim();
  document.getElementById('gameTranslation').textContent='';
  G.meteors.forEach(function(m){m.el.querySelector('.meteor-body').classList.remove('typing-match')});
  if(!val) return;
  var matched=null;
  G.meteors.forEach(function(m){
    if(m.word.toLowerCase().startsWith(val)){
      m.el.querySelector('.meteor-body').classList.add('typing-match');
      if(!matched||m.y>matched.y) matched=m; // target lowest meteor that matches
    }
  });
  if(matched) document.getElementById('gameTranslation').textContent='→ '+matched.spa;
}
window.onGameInput=onGameInput;

function onGameKey(e){
  if(!G.running) return;
  if(e.key==='Enter'){
    var val=document.getElementById('gameInput').value.toLowerCase().trim();
    if(!val) return;
    // find lowest matching meteor
    var hit=null;
    G.meteors.forEach(function(m){if(m.word.toLowerCase()===val&&(!hit||m.y>hit.y)) hit=m});
    var wrap=document.getElementById('gameInputWrap');
    if(hit){
      destroyMeteor(hit);
      document.getElementById('gameInput').value='';
      document.getElementById('gameTranslation').textContent='✓ +'+10*G.level+' pts';
      setTimeout(function(){document.getElementById('gameTranslation').textContent=''},700);
      wrap.classList.add('hit');setTimeout(function(){wrap.classList.remove('hit')},300);
    } else {
      wrap.classList.add('miss');setTimeout(function(){wrap.classList.remove('miss')},300);
    }
    G.meteors.forEach(function(m){m.el.querySelector('.meteor-body').classList.remove('typing-match')});
  }
}
window.onGameKey=onGameKey;
