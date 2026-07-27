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

  /* A quiet pixel companion: it wanders, rests, notices sections and can be
     dragged. Five quick taps say goodbye for the rest of this tab's visit. */
  var petAway=false,returnTaps=[];
  try{petAway=sessionStorage.getItem('nandini-pet-away')==='1'}catch(e){}
  function addRecallStar(){
    if(document.querySelector('.pet-recall'))return;
    var footer=document.querySelector('.footer'),star=document.createElement('button');
    star.type='button';star.className='pet-recall';star.setAttribute('aria-label','Call the pixel unicorn back');star.title='Something wandered this way…';star.innerHTML='<span aria-hidden="true">✦</span>';
    star.addEventListener('click',function(){star.classList.add('is-calling');try{sessionStorage.removeItem('nandini-pet-away')}catch(e){}setTimeout(function(){location.reload()},420)});
    (footer||document.body).appendChild(star);
  }
  if(petAway){
    document.querySelectorAll('.brand').forEach(function(brand){brand.addEventListener('click',function(e){var now=Date.now();returnTaps=returnTaps.filter(function(t){return now-t<4000});returnTaps.push(now);e.preventDefault();if(returnTaps.length<5)return;try{sessionStorage.removeItem('nandini-pet-away')}catch(err){}location.reload()})});
    addRecallStar();
    return;
  }
  var pixelPet=document.createElement('button');
  pixelPet.type='button';pixelPet.className='pixel-unicorn is-walking';pixelPet.setAttribute('aria-label','Pixel unicorn. Drag or tap to play; tap five times quickly to say goodbye.');
  pixelPet.innerHTML='<span class="pet-thought" aria-hidden="true">•</span><svg viewBox="0 0 26 21" aria-hidden="true"><g fill="currentColor"><rect x="6" y="8" width="11" height="7"/><rect x="15" y="5" width="7" height="7"/><rect x="19" y="3" width="2" height="2"/><rect x="20" y="1" width="1" height="2"/><rect x="7" y="15" width="2" height="4"/><rect x="14" y="15" width="2" height="4"/><rect x="4" y="9" width="2" height="2"/><rect x="2" y="7" width="2" height="2"/><rect x="17" y="12" width="2" height="3"/></g><rect x="20" y="7" width="1" height="1" fill="#fcfbf7"/><rect x="9" y="10" width="5" height="2" fill="#12a18f"/></svg><span class="pixel-heart" aria-hidden="true">♥</span>';
  document.body.appendChild(pixelPet);
  var petX=24,petTarget=null,petDir=1,petLast=performance.now(),petPauseUntil=0,petRestAt=performance.now()+14000,petDragging=false,petReduced=reduced,petRaf,petDownX=0,petTapTimes=[];
  function petBounds(){return Math.max(0,innerWidth-pixelPet.offsetWidth)}
  function placePet(){pixelPet.style.setProperty('--pet-x',petX.toFixed(1)+'px');pixelPet.classList.toggle('is-left',petDir<0)}
  function setMood(mark){var thought=pixelPet.querySelector('.pet-thought');thought.textContent=mark;pixelPet.classList.remove('is-noticing');void pixelPet.offsetWidth;pixelPet.classList.add('is-noticing')}
  function delightPet(){pixelPet.classList.remove('is-playing','is-resting');void pixelPet.offsetWidth;pixelPet.classList.add('is-playing');pixelPet.classList.remove('is-walking');petPauseUntil=performance.now()+2400;setMood('♥')}
  function countTap(){var now=Date.now();petTapTimes=petTapTimes.filter(function(t){return now-t<4000});petTapTimes.push(now);if(petTapTimes.length<5)return;pixelPet.classList.add('is-leaving');pixelPet.setAttribute('aria-label','Pixel unicorn has wandered away');try{sessionStorage.setItem('nandini-pet-away','1')}catch(e){}setTimeout(function(){cancelAnimationFrame(petRaf);pixelPet.remove();addRecallStar()},650)}
  pixelPet.addEventListener('pointerdown',function(e){e.preventDefault();petDragging=true;petDownX=e.clientX;pixelPet.setPointerCapture(e.pointerId);petX=Math.max(0,Math.min(petBounds(),e.clientX-pixelPet.offsetWidth/2));petTarget=null;placePet()});
  pixelPet.addEventListener('pointermove',function(e){if(!petDragging)return;var next=Math.max(0,Math.min(petBounds(),e.clientX-pixelPet.offsetWidth/2));petDir=next<petX?-1:1;petX=next;placePet()});
  pixelPet.addEventListener('pointerup',function(e){petDragging=false;pixelPet.releasePointerCapture(e.pointerId);if(Math.abs(e.clientX-petDownX)<7){countTap();delightPet()}else petPauseUntil=performance.now()+1800});
  pixelPet.addEventListener('keydown',function(e){if(e.code==='Space'||e.code==='Enter'){e.preventDefault();countTap();delightPet()}});
  document.addEventListener('pointerdown',function(e){if(petReduced||e.target!==document.body)return;petTarget=Math.max(0,Math.min(petBounds(),e.clientX-pixelPet.offsetWidth/2));petDir=petTarget<petX?-1:1;pixelPet.classList.remove('is-resting');petPauseUntil=0});
  if('IntersectionObserver' in window){var petSections=document.querySelectorAll('.station,.case-section,.contact');var petObserver=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(!entry.isIntersecting)return;var text=(entry.id+' '+entry.textContent).toLowerCase(),mark=text.indexOf('contact')>-1||text.indexOf('talk')>-1?'♥':text.indexOf('research')>-1||text.indexOf('problem')>-1?'?':text.indexOf('impact')>-1||text.indexOf('result')>-1?'✦':'•';setMood(mark)})},{rootMargin:'-35% 0px -50% 0px'});petSections.forEach(function(section){petObserver.observe(section)})}
  function petWalk(now){var dt=Math.min(40,now-petLast);petLast=now;if(!petReduced&&!petDragging&&now>petPauseUntil){if(now>petRestAt){pixelPet.classList.add('is-resting');pixelPet.classList.remove('is-walking','is-playing');petPauseUntil=now+4200;petRestAt=now+18000+Math.random()*9000;setMood('z');}else{pixelPet.classList.add('is-walking');pixelPet.classList.remove('is-playing','is-resting');var speed=petTarget===null ? .025 : .06;petX+=petDir*speed*dt;var max=petBounds();if(petTarget!==null&&Math.abs(petX-petTarget)<3){petX=petTarget;petTarget=null;petPauseUntil=now+1800;setMood('•')}else if(petX>=max){petX=max;petDir=-1}else if(petX<=0){petX=0;petDir=1}placePet()}}petRaf=requestAnimationFrame(petWalk)}
  placePet();petRaf=requestAnimationFrame(petWalk);
})();
