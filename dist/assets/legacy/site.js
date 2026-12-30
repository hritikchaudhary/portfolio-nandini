(function(){
  'use strict';
  document.documentElement.classList.add('js');
  var motion=window.matchMedia('(prefers-reduced-motion: reduce)'), reduced=motion.matches;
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
  // A focused card should never wait for the viewport observer.
  document.addEventListener('focusin',function(event){
    var reveal=event.target.closest('.reveal');
    if(reveal)reveal.classList.add('is-visible');
  });

  var fill=document.querySelector('.spine-fill'),track=document.querySelector('.line-layout');
  var header=document.querySelector('.site-head'),queued=false;
  var sections=Array.from(document.querySelectorAll('.nav a[href^="#"]')).map(function(link){
    return {link:link,section:document.querySelector(link.hash)};
  });
  function paint(){
    queued=false;
    if(fill && track){
      var r=track.getBoundingClientRect(),travelled=innerHeight*.55-r.top;
      var progress=Math.max(0,Math.min(1,travelled/r.height));
      fill.style.setProperty('--progress',progress.toFixed(4));
      sections.forEach(function(item){
        var box=item.section.getBoundingClientRect(),line=Math.min(innerHeight*.4,180);
        if(box.top<=line && box.bottom>line)item.link.setAttribute('aria-current','location');
        else item.link.removeAttribute('aria-current');
      });
    }else if(header && !motion.matches){
      var range=document.documentElement.scrollHeight-innerHeight;
      var read=range>0?Math.min(1,Math.max(0,scrollY/range)):0;
      header.style.setProperty('--read',read.toFixed(4));
    }
  }
  function schedulePaint(){
    if(!queued){queued=true;requestAnimationFrame(paint)}
  }
  addEventListener('scroll',schedulePaint,{passive:true});
  addEventListener('resize',schedulePaint);
  addEventListener('pageshow',schedulePaint);
  paint();

  // Keep the mailto link usable even when clipboard access is unavailable.
  document.querySelectorAll('.actions a[href^="mailto:"]').forEach(function(link){
    if(!navigator.clipboard || !navigator.clipboard.writeText)return;
    var email=link.href.slice(7).split('?')[0],timer;
    var copy=document.createElement('button'),message=document.createElement('span');
    copy.type='button';
    copy.className='button copy-email';
    copy.textContent='Copy email';
    copy.setAttribute('aria-live','polite');
    message.className='copy-message';
    message.setAttribute('role','status');
    link.after(copy);
    link.parentNode.appendChild(message);
    copy.addEventListener('click',async function(){
      clearTimeout(timer);
      message.textContent='';
      try{
        await navigator.clipboard.writeText(email);
        copy.textContent='Copied ✓';
        copy.setAttribute('data-copied','');
        timer=setTimeout(function(){
          copy.textContent='Copy email';
          copy.removeAttribute('data-copied');
        },2000);
      }catch(error){
        copy.textContent='Copy email';
        copy.removeAttribute('data-copied');
        message.textContent=email;
      }
    });
  });
  document.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});

  /* A quiet pixel companion: it wanders, rests, notices sections and can be
     dragged. Five quick taps say goodbye for the rest of this tab's visit. */
  var petAway=false,returnTaps=[];
  try{petAway=sessionStorage.getItem('nandini-pet-away')==='1'}catch(e){}
  function recallPet(){
    try{sessionStorage.removeItem('nandini-pet-away')}catch(e){}
    var star=document.querySelector('.pet-recall');
    if(star)star.remove();
    petAway=false;
    petTapTimes=[];
    pixelPet.classList.remove('is-leaving');
    document.body.appendChild(pixelPet);
    pixelPet.focus({preventScroll:true});
    startWalking();
  }
  function addRecallStar(){
    if(document.querySelector('.pet-recall'))return;
    var footer=document.querySelector('.footer'),star=document.createElement('button');
    star.type='button';
    star.className='pet-recall';
    star.setAttribute('aria-label','Call the pixel unicorn back');
    star.innerHTML='<span aria-hidden="true">✦</span>';
    star.addEventListener('click',recallPet);
    (footer||document.body).appendChild(star);
  }
  // Let each ordinary home link navigate, even while the companion is away.
  document.querySelectorAll('.brand').forEach(function(brand){
    brand.addEventListener('click',function(){
      if(!petAway)return;
      try{
        var now=Date.now();
        returnTaps=JSON.parse(sessionStorage.getItem('nandini-return-taps')||'[]')
          .filter(function(t){return now-t<4000});
        returnTaps.push(now);
        sessionStorage.setItem('nandini-return-taps',JSON.stringify(returnTaps));
        if(returnTaps.length>=5)recallPet();
      }catch(e){}
    });
  });
  var pixelPet=document.createElement('button');
  pixelPet.type='button';pixelPet.className='pixel-unicorn is-walking';pixelPet.setAttribute('aria-label','Pixel unicorn. Drag or tap to play; tap five times quickly to say goodbye.');
  pixelPet.innerHTML='<span class="pet-thought" aria-hidden="true">•</span><svg viewBox="0 0 26 21" aria-hidden="true"><g fill="currentColor"><rect x="6" y="8" width="11" height="7"/><rect x="15" y="5" width="7" height="7"/><rect x="19" y="3" width="2" height="2"/><rect x="20" y="1" width="1" height="2"/><rect x="7" y="15" width="2" height="4"/><rect x="14" y="15" width="2" height="4"/><rect x="4" y="9" width="2" height="2"/><rect x="2" y="7" width="2" height="2"/><rect x="17" y="12" width="2" height="3"/></g><rect x="20" y="7" width="1" height="1" fill="#fcfbf7"/><rect x="9" y="10" width="5" height="2" fill="#12a18f"/></svg><span class="pixel-heart" aria-hidden="true">♥</span>';
  var petX=24,petTarget=null,petDir=1,petLast=performance.now(),petPauseUntil=0,petRestAt=performance.now()+14000,petDragging=false,petReduced=reduced,petRaf,petDownX=0,petTapTimes=[];
  function petBounds(){
    // Keep the walker in the left margin when it floats beside the page.
    var width=getComputedStyle(pixelPet).position==='fixed'
      ? document.querySelector('.shell').getBoundingClientRect().left+48
      : document.documentElement.clientWidth;
    return Math.max(0,width-pixelPet.offsetWidth-6);
  }
  function placePet(){pixelPet.style.setProperty('--pet-x',petX.toFixed(1)+'px');pixelPet.classList.toggle('is-left',petDir<0)}
  function setMood(mark){var thought=pixelPet.querySelector('.pet-thought');thought.textContent=mark;pixelPet.classList.remove('is-noticing');void pixelPet.offsetWidth;pixelPet.classList.add('is-noticing')}
  function delightPet(){pixelPet.classList.remove('is-playing','is-resting');void pixelPet.offsetWidth;pixelPet.classList.add('is-playing');pixelPet.classList.remove('is-walking');petPauseUntil=performance.now()+2400;setMood('♥')}
  function countTap(){
    if(petAway)return;
    delightPet();
    var now=Date.now();
    petTapTimes=petTapTimes.filter(function(t){return now-t<4000});
    petTapTimes.push(now);
    if(petTapTimes.length<5)return;
    petAway=true;
    pixelPet.classList.add('is-leaving');
    cancelAnimationFrame(petRaf);
    try{
      sessionStorage.setItem('nandini-pet-away','1');
      sessionStorage.removeItem('nandini-return-taps');
    }catch(e){}
    setTimeout(function(){
      var focused=document.activeElement===pixelPet;
      pixelPet.remove();
      addRecallStar();
      if(focused)document.querySelector('.pet-recall').focus();
    },petReduced?0:650);
  }
  var pointer=null,grabOffset=0,dragged=false;
  pixelPet.addEventListener('pointerdown',function(e){
    if(pointer!==null || e.button!==0 || petAway)return;
    pointer=e.pointerId;
    petDragging=true;
    dragged=false;
    petDownX=e.clientX;
    grabOffset=e.clientX-petX;
    pixelPet.setPointerCapture(pointer);
    petTarget=null;
  });
  pixelPet.addEventListener('pointermove',function(e){
    if(e.pointerId!==pointer)return;
    if(Math.abs(e.clientX-petDownX)>=7)dragged=true;
    if(!dragged)return;
    var next=Math.max(0,Math.min(petBounds(),e.clientX-grabOffset));
    petDir=next<petX?-1:1;
    petX=next;
    placePet();
  });
  function endDrag(e){
    if(pointer!==e.pointerId)return;
    pointer=null;
    petDragging=false;
    petPauseUntil=performance.now()+1800;
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(type){
    pixelPet.addEventListener(type,endDrag);
  });
  pixelPet.addEventListener('click',function(e){
    if(!e.detail || !dragged)countTap();
  });
  document.addEventListener('pointerdown',function(e){if(petAway||petReduced||e.target!==document.body)return;petTarget=Math.max(0,Math.min(petBounds(),e.clientX-pixelPet.offsetWidth/2));petDir=petTarget<petX?-1:1;pixelPet.classList.remove('is-resting');petPauseUntil=0});
  if('IntersectionObserver' in window){var petSections=document.querySelectorAll('.station,.case-section,.contact');var petObserver=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(!entry.isIntersecting||petAway||petReduced)return;var text=(entry.target.id+' '+entry.target.textContent).toLowerCase(),mark=text.indexOf('contact')>-1||text.indexOf('talk')>-1?'♥':text.indexOf('research')>-1||text.indexOf('problem')>-1?'?':text.indexOf('impact')>-1||text.indexOf('result')>-1?'✦':'•';setMood(mark)})},{rootMargin:'-35% 0px -50% 0px'});petSections.forEach(function(section){petObserver.observe(section)})}
  function petWalk(now){var dt=Math.min(40,now-petLast);petLast=now;if(!petReduced&&!petDragging&&now>petPauseUntil){if(now>petRestAt){pixelPet.classList.add('is-resting');pixelPet.classList.remove('is-walking','is-playing');petPauseUntil=now+4200;petRestAt=now+18000+Math.random()*9000;setMood('z');}else{pixelPet.classList.add('is-walking');pixelPet.classList.remove('is-playing','is-resting');var speed=petTarget===null ? .025 : .06;petX+=petDir*speed*dt;var max=walkLimit;if(petTarget!==null&&Math.abs(petX-petTarget)<3){petX=petTarget;petTarget=null;petPauseUntil=now+1800;setMood('•')}else if(petX>=max){petX=max;petDir=-1}else if(petX<=0){petX=0;petDir=1}placePet()}}petRaf=requestAnimationFrame(petWalk)}
  var walkLimit=0;
  function measureWalk(){
    walkLimit=petBounds();
    petX=Math.min(petX,walkLimit);
    petTarget=null;
    placePet();
  }
  function startWalking(){
    cancelAnimationFrame(petRaf);
    if(petAway)return;
    measureWalk();
    if(!petReduced)petRaf=requestAnimationFrame(petWalk);
  }
  addEventListener('resize',function(){if(!petAway)measureWalk()});
  if(motion.addEventListener)motion.addEventListener('change',function(){
    petReduced=motion.matches;
    startWalking();
    schedulePaint();
  });
  if(petAway)addRecallStar();
  else{document.body.appendChild(pixelPet);startWalking()}
})();
