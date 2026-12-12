(function(){
  var FORM_TO=window.FM_FORM_TO||'finitemediama@gmail.com';
  // stream full-quality films in small pieces; load only when the viewer presses play
  document.querySelectorAll('video[data-hls]').forEach(function(v){
    var url=v.getAttribute('data-hls');
    if(window.Hls&&Hls.isSupported()){
      var hls=new Hls({autoStartLoad:false,startLevel:-1,maxBufferLength:30});
      hls.loadSource(url);hls.attachMedia(v);
      var started=false;v.addEventListener('play',function(){if(!started){started=true;hls.startLoad(-1);}});
    } else { v.src=url; } // Safari without MSE plays the playlist natively
  });
  var NICHES=['weddings','quinceaneras','events','portraits'];var PAGE=document.body.getAttribute('data-page');
  var CFG={
    weddings:{word:'your wedding.',bg:'/img/dusk.webp',cta:'Check your date',date:'Wedding date',venue:'Venue or town',note:'What matters most to you about the day?',cov:true},
    quinceaneras:{word:'her celebration.',bg:'/img/eventsHero.webp',cta:'Check your date',date:'Party date',venue:'Venue or town',note:'Theme, court size, surprises I shouldn’t miss',cov:true},
    events:{word:'your celebration.',bg:'/img/poolside.webp',cta:'Check your date',date:'Event date',venue:'Venue or town',note:'What are you celebrating, and roughly how many guests?',cov:true},
    portraits:{word:'your session.',bg:'/img/maternity.webp',cta:'Plan a session',date:'Preferred date',venue:'Location idea',note:'Who’s in the photos, and what are they for?',cov:false}
  };
  var top=document.getElementById('top'),dock=document.getElementById('dock'),shared=document.getElementById('shared');
  var views=[].slice.call(document.querySelectorAll('[data-view]'));
  var homeTitle=document.title;
  var current='home';

  function syncVideos(){
    document.querySelectorAll('video[autoplay]').forEach(function(v){
      var visible=!v.closest('[hidden]');
      var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(visible&&!reduce){var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){});}else{try{v.pause()}catch(e){}}
    });
    document.querySelectorAll('video[controls]').forEach(function(v){if(v.closest('[hidden]')){try{v.pause()}catch(e){}}});
  }

  function route(){
    var h=(location.hash||'').replace('#','');
    if(h==='inquire'){ if(current==='home'){show('weddings',false);} scrollToId('inquire'); return; }
    var target=NICHES.indexOf(h)>-1?h:(h===''?'home':null);
    if(target===null){ // in-page anchor inside current view
      var el=document.getElementById(h); if(el){scrollToId(h);} return;
    }
    show(target,true);
  }
  function scrollToId(id){var el=document.getElementById(id);if(el){requestAnimationFrame(function(){el.scrollIntoView({behavior:'smooth'})});}}

  function show(name,toTop){
    current=name;
    views.forEach(function(v){v.hidden=v.getAttribute('data-view')!==name});
    if(shared)shared.hidden=name==='home';
    top.classList.toggle('is-home',name==='home');
    document.body.classList.toggle('is-home-body',name==='home');
    document.querySelectorAll('[data-nav]').forEach(function(a){if(a.getAttribute('data-nav')===name)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    if(name!=='home'){
      var c=CFG[name],view=document.querySelector('[data-view="'+name+'"]');
      
      document.querySelector('[data-inq-word]').textContent=c.word;
      document.getElementById('inqBg').src=c.bg;
      document.getElementById('dateLabel').textContent=c.date;
      document.getElementById('venueLabel').textContent=c.venue;
      document.getElementById('noteLabel').textContent=c.note;
      document.getElementById('covField').hidden=!c.cov;
      var r=document.getElementById('k-'+name);if(r)r.checked=true;
      document.querySelectorAll('[data-cta]').forEach(function(a){a.textContent=c.cta});
      dock.querySelector('a').textContent=c.cta;
      document.querySelectorAll('#minidoors a').forEach(function(a){a.hidden=a.getAttribute('data-door')===name});
    }
    if(toTop) window.scrollTo(0,0);
    syncVideos(); onScroll();
  }

  function onScroll(){
    var y=window.scrollY||0;
    top.classList.toggle('is-solid',current!=='home'&&y>window.innerHeight*0.6 || current==='home'&&y>window.innerHeight*0.9);
    var inq=document.getElementById('inquire');
    var below=inq?inq.getBoundingClientRect().top>window.innerHeight:false;
    var hero=document.querySelector('[data-view="'+current+'"] .hero');
    var pastHero=hero?hero.getBoundingClientRect().bottom<80:false;
    dock.classList.toggle('show',current!=='home'&&pastHero&&below);
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  
  // review carousel
  document.querySelectorAll('.words').forEach(function(sec){
    var q=sec.querySelector('.quotes'),n=q.children.length,count=sec.querySelector('[data-qcount]');
    function idx(){return Math.round(q.scrollLeft/q.clientWidth)}
    function go(i){i=(i+n)%n;q.scrollTo({left:i*q.clientWidth,behavior:'smooth'})}
    sec.querySelector('[data-qprev]').onclick=function(){go(idx()-1)};
    sec.querySelector('[data-qnext]').onclick=function(){go(idx()+1)};
    q.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(idx()+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(idx()-1)}});
    q.addEventListener('scroll',function(){count.textContent=(idx()+1)+' / '+n},{passive:true});
  });

  // form
  var f=document.getElementById('inqForm'),err=document.getElementById('formErr'),sent=document.getElementById('sent');
  if(f)f.addEventListener('submit',function(e){
    e.preventDefault();
    var checks={date:function(v){return !!v},venue:function(v){return v.trim().length>1},name:function(v){return v.trim().length>1},email:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())},phone:function(v){return v.replace(/\D/g,'').length>=10},note:function(v){return v.trim().length>1}};
    var bad=[];
    Object.keys(checks).forEach(function(k){var el=f[k];var good=checks[k](el.value);el.setAttribute('aria-invalid',good?'false':'true');el.style.borderBottomColor=good?'':'#9b3b2a';if(!good)bad.push(el)});
    var kindPicked=!!f.querySelector('input[name=kind]:checked');
    if(bad.length||!kindPicked){err.textContent=bad.some(function(el){return el.name==='email'})&&bad.length===1?'Please enter a valid email address.':bad.some(function(el){return el.name==='phone'})&&bad.length===1?'Please enter a phone number with area code.':'Please fill in every field.';err.hidden=false;if(bad[0])bad[0].focus();return}
    err.hidden=true;
    var btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Sending…';
    var data={_subject:'New inquiry: '+f.querySelector('input[name=kind]:checked').value+' on '+f.date.value,_template:'table',_captcha:'false',
      service:f.querySelector('input[name=kind]:checked').value,coverage:(f.querySelector('input[name=cov]:checked')&&!document.getElementById('covField').hidden)?f.querySelector('input[name=cov]:checked').value:'n/a',
      date:f.date.value,venue:f.venue.value,name:f.name.value,email:f.email.value,phone:f.phone.value,message:f.note.value,page:location.pathname,_honey:f._honey.value};
    fetch('https://formsubmit.co/ajax/'+FORM_TO,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
      .then(function(r){return r.json()}).then(function(j){if(String(j.success)!=='true')throw 0;f.hidden=true;sent.hidden=false;if(window.gtag)gtag('event','generate_lead',{service:data.service});})
      .catch(function(){btn.disabled=false;btn.textContent='Check my date';err.textContent='Something went wrong sending your message. Please email finitemediama@gmail.com or text 857-701-3123.';err.hidden=false;});
  });

  show(PAGE,false);
})();
