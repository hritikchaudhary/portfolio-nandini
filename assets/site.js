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

  /* Easter egg: a quiet digital pet, opened by typing "unicorn"
     or tapping the brand five times. */
  var typed='',brandTaps=0,brandTimer,pet;
  addEventListener('keydown',function(e){if(e.key==='Escape'){closePet();return}if(e.metaKey||e.ctrlKey||e.altKey)return;typed=(typed+e.key.toLowerCase()).slice(-7);if(typed==='unicorn')openPet()});
  document.querySelectorAll('.brand').forEach(function(brand){brand.addEventListener('click',function(e){brandTaps++;clearTimeout(brandTimer);brandTimer=setTimeout(function(){brandTaps=0},1800);if(brandTaps>=5){e.preventDefault();brandTaps=0;openPet()}})});
  function loadPet(){try{return JSON.parse(localStorage.getItem('nandini-unicorn-pet'))||{energy:72,curiosity:64,trust:58}}catch(e){return{energy:72,curiosity:64,trust:58}}}
  function savePet(state){try{localStorage.setItem('nandini-unicorn-pet',JSON.stringify(state))}catch(e){}}
  function clamp(n){return Math.max(0,Math.min(100,n))}
  function makePet(){pet=document.createElement('aside');pet.className='unicorn-pet';pet.hidden=true;pet.setAttribute('aria-labelledby','pet-title');pet.innerHTML='<div class="pet-head"><div><p class="kicker">A small hypothesis</p><h2 id="pet-title">Meet Aster</h2></div><button class="pet-close" type="button" aria-label="Hide Aster">×</button></div><div class="pet-scene"><svg class="pet-unicorn" viewBox="0 0 180 150" aria-label="Aster, a line-drawn unicorn"><path d="M38 102C42 72 64 57 94 61C118 64 133 80 137 103"/><path d="M103 64C108 43 124 31 145 35C158 38 164 48 159 58C154 68 140 69 126 65"/><path d="M133 35L139 13L148 37"/><path d="M116 39L109 27L124 33"/><path d="M51 91L43 132M76 102L72 134M119 101L124 134M137 99L145 130"/><path d="M40 77C22 68 20 52 31 43C26 61 38 64 49 64"/><path d="M38 102C68 111 108 111 137 103"/><circle class="pet-eye" cx="148" cy="47" r="2.5"/></svg><p class="pet-message"><strong>Curious, cautiously.</strong>Aster is waiting for one good question.</p></div><div class="pet-meters"><div class="pet-meter" data-meter="energy"><span>Energy</span><i></i><b></b></div><div class="pet-meter" data-meter="curiosity"><span>Curiosity</span><i></i><b></b></div><div class="pet-meter" data-meter="trust"><span>Trust</span><i></i><b></b></div></div><div class="pet-actions"><button type="button" data-action="evidence">Feed evidence</button><button type="button" data-action="explore">Explore</button><button type="button" data-action="rest">Rest</button></div>';document.body.appendChild(pet);pet.querySelector('.pet-close').addEventListener('click',closePet);pet.querySelectorAll('[data-action]').forEach(function(button){button.addEventListener('click',function(){care(button.dataset.action)})})}
  function openPet(){if(!pet)makePet();pet.hidden=false;renderPet(loadPet())}
  function closePet(){if(pet)pet.hidden=true}
  function renderPet(state,message){['energy','curiosity','trust'].forEach(function(key){var row=pet.querySelector('[data-meter="'+key+'"]');row.style.setProperty('--value',state[key]+'%');row.querySelector('b').textContent=state[key]});if(message)pet.querySelector('.pet-message').innerHTML=message;var art=pet.querySelector('.pet-unicorn');art.classList.remove('is-reacting');void art.offsetWidth;art.classList.add('is-reacting')}
  function care(action){var state=loadPet(),message;if(action==='evidence'){state.curiosity=clamp(state.curiosity+14);state.trust=clamp(state.trust+8);state.energy=clamp(state.energy-4);message='<strong>That changes the prior.</strong>Aster has one fewer assumption to carry.'}else if(action==='explore'){state.curiosity=clamp(state.curiosity+9);state.energy=clamp(state.energy-9);state.trust=clamp(state.trust+3);message='<strong>A useful unknown appeared.</strong>Aster would like to look closer.'}else{state.energy=clamp(state.energy+18);state.curiosity=clamp(state.curiosity-2);message='<strong>Rest is part of the method.</strong>Aster will return with a clearer head.'}savePet(state);renderPet(state,message)}
  if(location.hash==='#aster')openPet();
})();
