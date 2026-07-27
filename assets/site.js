(function(){
  'use strict';
  document.documentElement.classList.add('js');
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVGNS='http://www.w3.org/2000/svg';

  /* Proven fan mechanic from The Line: all attempts remain visible;
     answered calls draw individually into the result node. */
  document.querySelectorAll('.fan-diagram').forEach(function(svg){
    var ghost=svg.querySelector('.fan-ghost'),live=svg.querySelector('.fan-live');
    if(!ghost||!live)return;
    var total=352,hit=88,tx=400,ty=292,y0=28,x0=22,x1=778,d='';
    for(var i=0;i<total;i++){var x=x0+(x1-x0)*(i/(total-1));d+='M'+x.toFixed(1)+' '+y0+'L'+tx+' '+ty;}
    ghost.setAttribute('d',d);
    for(var k=0;k<hit;k++){
      var idx=Math.round(k*(total/hit)),lx=x0+(x1-x0)*(idx/(total-1));
      var path=document.createElementNS(SVGNS,'path');
      path.setAttribute('d','M'+lx.toFixed(1)+' '+y0+'L'+tx+' '+ty);
      var len=Math.hypot(tx-lx,ty-y0);
      path.style.setProperty('--len',len.toFixed(1));path.style.strokeDasharray=len.toFixed(1);
      path.style.transitionDelay=reduced?'0s':(k*11)+'ms';live.appendChild(path);
    }
  });

  /* Explicit measured lengths render consistently in Safari and Chromium. */
  document.querySelectorAll('.draw-path').forEach(function(path){
    if(!path.getTotalLength)return;var len=path.getTotalLength();
    path.style.setProperty('--len',len.toFixed(1));path.style.strokeDasharray=len.toFixed(1);
  });
  var items=document.querySelectorAll('.station,.reveal');
  if(!('IntersectionObserver' in window)||reduced){items.forEach(function(el){el.classList.add('is-visible')});}
  else{
    var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});},{threshold:.14,rootMargin:'0px 0px -8% 0px'});
    items.forEach(function(el){observer.observe(el)});
  }
  var visuals=document.querySelectorAll('.viz');
  if(!('IntersectionObserver' in window)||reduced){visuals.forEach(function(el){el.classList.add('viz-active')});}
  else{
    var visualObserver=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('viz-active');visualObserver.unobserve(entry.target);}});},{threshold:.32,rootMargin:'0px 0px -6% 0px'});
    visuals.forEach(function(el){visualObserver.observe(el)});
  }
  var fill=document.querySelector('.spine-fill'),track=document.querySelector('.line-layout'),queued=false;
  function paint(){if(!fill||!track)return;var r=track.getBoundingClientRect(),travelled=innerHeight*.55-r.top,p=Math.max(0,Math.min(1,travelled/r.height));fill.style.setProperty('--progress',p.toFixed(4));queued=false;}
  addEventListener('scroll',function(){if(!queued){queued=true;requestAnimationFrame(paint)}},{passive:true});addEventListener('resize',paint);paint();
  document.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});

  /* Easter egg: type "unicorn" or tap the brand five times. */
  var typed='',brandTaps=0,brandTimer;
  addEventListener('keydown',function(e){if(e.key==='Escape'){closeGame();return}if(e.metaKey||e.ctrlKey||e.altKey)return;typed=(typed+e.key.toLowerCase()).slice(-7);if(typed==='unicorn')openGame()});
  document.querySelectorAll('.brand').forEach(function(brand){brand.addEventListener('click',function(e){brandTaps++;clearTimeout(brandTimer);brandTimer=setTimeout(function(){brandTaps=0},1800);if(brandTaps>=5){e.preventDefault();brandTaps=0;openGame()}})});
  var game,stage,unicorn,scoreEl,raf,running=false,last=0,score=0,jumpY=0,jumpV=0,obstacles=[],spawnIn=900;
  function makeGame(){game=document.createElement('div');game.className='unicorn-game';game.hidden=true;game.innerHTML='<div class="game-panel" role="dialog" aria-modal="true" aria-labelledby="game-title"><div class="game-head"><div><p class="kicker">Easter egg</p><h2 id="game-title">Unblock the roadmap</h2></div><button class="game-close" type="button" aria-label="Close game">×</button></div><div class="game-stage" tabindex="0" aria-label="Tap or press Space to make the unicorn jump"><div class="game-ground"></div><div class="game-unicorn" aria-hidden="true">🦄</div></div><div class="game-hud"><span>Evidence collected: <b class="game-score">0</b></span><span>Best: <b class="game-best">0</b></span></div><p class="game-help">Tap the field or press Space to jump over bad assumptions.</p></div>';document.body.appendChild(game);stage=game.querySelector('.game-stage');unicorn=game.querySelector('.game-unicorn');scoreEl=game.querySelector('.game-score');game.querySelector('.game-best').textContent=localStorage.getItem('nandini-unicorn-best')||0;game.querySelector('.game-close').addEventListener('click',closeGame);stage.addEventListener('pointerdown',jump)}
  function openGame(){if(!game)makeGame();game.hidden=false;document.body.style.overflow='hidden';resetGame();stage.focus()}
  function closeGame(){if(!game||game.hidden)return;game.hidden=true;document.body.style.overflow='';running=false;cancelAnimationFrame(raf)}
  function resetGame(){obstacles.forEach(function(o){o.el.remove()});obstacles=[];score=0;scoreEl.textContent='0';jumpY=0;jumpV=0;spawnIn=900;last=performance.now();stage.classList.remove('is-over');running=true;raf=requestAnimationFrame(gameLoop)}
  function jump(e){if(e)e.preventDefault();if(!running){resetGame();return}if(jumpY===0)jumpV=-.72}
  addEventListener('keydown',function(e){if(game&&!game.hidden&&(e.code==='Space'||e.code==='ArrowUp'))jump(e)});
  function gameLoop(now){if(!running)return;var dt=Math.min(32,now-last);last=now;jumpV+=.0024*dt;jumpY=Math.min(0,jumpY+jumpV*dt);if(jumpY===0&&jumpV>0)jumpV=0;unicorn.style.setProperty('--jump',jumpY+'px');spawnIn-=dt;if(spawnIn<=0){var el=document.createElement('i'),h=30+Math.random()*35;el.className='game-obstacle';el.style.setProperty('--height',h+'px');stage.appendChild(el);obstacles.push({el:el,x:stage.clientWidth+30,h:h,passed:false});spawnIn=1050+Math.random()*700}var ux=54,uy=stage.clientHeight-82+jumpY,dead=false;obstacles.forEach(function(o){o.x-=.28*dt;o.el.style.transform='translateX('+o.x+'px)';if(!o.passed&&o.x<ux){o.passed=true;score++;scoreEl.textContent=score}if(o.x<ux+38&&o.x+20>ux&&uy+38>stage.clientHeight-40-o.h)dead=true});obstacles=obstacles.filter(function(o){if(o.x<-40){o.el.remove();return false}return true});if(dead){running=false;stage.classList.add('is-over');var best=Math.max(score,Number(localStorage.getItem('nandini-unicorn-best')||0));localStorage.setItem('nandini-unicorn-best',best);game.querySelector('.game-best').textContent=best;return}raf=requestAnimationFrame(gameLoop)}
})();
