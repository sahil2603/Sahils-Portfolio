/* Small live demos for the Services grid. Each runs only while its tile is on screen. */
(function(){
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function h(tag,cls,html,p){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(p)p.appendChild(e);return e}
  function fmt(n){return '$'+Math.round(n).toLocaleString('en-US')}
  function count(el,from,to,ms,f){f=f||fmt;var t0=performance.now();return new Promise(function(res){(function s(now){var p=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-p,3);el.textContent=f(from+(to-from)*e);if(p<1)requestAnimationFrame(s);else res()})(t0)})}
  var NAMES=['dr*****ke','ja*****ty','mo*****x7','sp****in','kr*****ed','vi*****91','lu****ky','ne*****on'];

  var D={};

  /* wager race: bars grow, rows re-sort */
  D.lb=function(el){
    var top=h('div','d-top','<b>Weekly race</b><span class="d-cd">ends in 2d 14h</span>',el),list=h('div','lb',null,el),rows=[],H=29;
    [9200,7800,6100,4300].forEach(function(v,i){var r=h('div','lb-r','<span class="n">'+(i+1)+'</span><span class="u">'+NAMES[i]+'</span><span class="bar"><i></i></span><span class="v">'+fmt(v)+'</span>',list);
      rows.push({el:r,v:v,bar:r.querySelector('i'),val:r.querySelector('.v'),n:r.querySelector('.n')})});
    function lay(){var s=rows.slice().sort(function(a,b){return b.v-a.v}),max=s[0].v;
      s.forEach(function(r,i){r.el.style.transform='translateY('+(i*H)+'px)';r.n.textContent=i+1;r.el.classList.toggle('first',i===0);r.bar.style.width=(r.v/max*100)+'%';r.val.textContent=fmt(r.v)})}
    lay();var cd=top.querySelector('.d-cd'),s=2*86400+14*3600+33*60;
    return async function(alive){while(alive()){
      var r=rows[Math.floor(Math.random()*rows.length)],sorted=rows.slice().sort(function(a,b){return b.v-a.v}),i=sorted.indexOf(r);
      r.v+= i>0&&Math.random()<.4 ? sorted[i-1].v-r.v+150+Math.random()*900 : 120+Math.random()*700;
      r.el.classList.remove('tick');void r.el.offsetWidth;r.el.classList.add('tick');lay();
      s-=37;cd.textContent='ends in '+Math.floor(s/86400)+'d '+Math.floor(s%86400/3600)+'h '+Math.floor(s%3600/60)+'m';
      if(rows.some(function(x){return x.v>60000}))rows.forEach(function(x,k){x.v=[9200,7800,6100,4300][k]});
      await sleep(1300)}};
  };

  /* Discord login then daily coins */
  D.discord=function(el){
    var btn=h('button','dc-btn','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 4.6A18 18 0 0 0 15.6 3l-.6 1.1a16 16 0 0 0-6 0L8.4 3A18 18 0 0 0 4 4.6C1.2 8.8.5 12.9.8 17a18 18 0 0 0 5.4 2.7l1.2-1.9c-.7-.2-1.3-.6-1.9-1l.5-.4a12.7 12.7 0 0 0 11 0l.5.4-1.9 1 1.2 1.9a18 18 0 0 0 5.4-2.7c.4-4.7-.7-8.8-2.9-12.4zM8.5 14.6c-1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2zm7 0c-1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.9 2.2-1.9 2.2z"/></svg>Login with Discord',el);
    btn.tabIndex=-1;btn.setAttribute('aria-hidden','true');
    var prof=h('div','dc-prof','<span class="av">V</span><span><b>viewer91</b><small>Silver · day 12 streak</small></span><span class="coins"><i></i><b class="c">1,240</b></span>',el),
        toast=h('div','dc-toast','+250 daily coins',el),c=prof.querySelector('.c'),bal=1240;
    return async function(alive){while(alive()){
      el.classList.remove('in');btn.classList.remove('press');toast.classList.remove('on');await sleep(700);
      btn.classList.add('press');await sleep(450);el.classList.add('in');await sleep(700);
      toast.classList.add('on');await count(c,bal,bal+250,700,function(v){return Math.round(v).toLocaleString('en-US')});bal+=250;
      await sleep(1800)}};
  };

  /* progress fills, rank changes, toast */
  D.rank=function(el){
    var tiers=[['Bronze','#C98A5A'],['Silver','#B9BECB'],['Gold','#E8B64C'],['Platinum','#7FD8E6'],['Diamond','#8AA8FF']];
    var head=h('div','rk-head','<span class="rk-badge"></span><span><b class="rk-name"></b><small class="rk-sub"></small></span>',el),
        bar=h('div','rk-bar','<i></i>',el),lab=h('div','rk-lab','<span class="rk-w"></span><span class="rk-next"></span>',el),toast=h('div','rk-toast','',el);
    var t=1,fill=bar.querySelector('i');
    function set(){var a=tiers[t],b=tiers[t+1];head.querySelector('.rk-badge').style.background=a[1];head.querySelector('.rk-name').textContent=a[0];
      head.querySelector('.rk-sub').textContent='Next: '+b[0];lab.querySelector('.rk-next').textContent=b[0]+' at '+fmt((t+1)*25000);fill.style.background=b[1]}
    set();
    return async function(alive){while(alive()){
      toast.classList.remove('on');fill.style.transition='none';fill.style.width='12%';void fill.offsetWidth;fill.style.transition='';
      await sleep(400);fill.style.width='100%';
      await count(lab.querySelector('.rk-w'),t*25000,(t+1)*25000,1500);
      var nb=tiers[t+1];toast.innerHTML='<b>viewer91</b> ranked up to <b style="color:'+nb[1]+'">'+nb[0]+'</b> · reward sent';
      t=t+1>=tiers.length-1?0:t+1;head.classList.add('pop');set();toast.classList.add('on');
      await sleep(400);head.classList.remove('pop');await sleep(1800)}};
  };

  /* casino APIs -> secure proxy -> your site */
  D.api=function(el){
    el.innerHTML='<div class="ap"><span class="ap-n">Stake</span><span class="ap-n">Thrill</span><span class="ap-n">Roobet</span></div>'+
      '<svg class="ap-l" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 18C40 18 40 50 70 50M0 50H70M0 82C40 82 40 50 70 50"/></svg>'+
      '<div class="ap-p"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5zm0 6a2 2 0 0 1 2 2v1h1v5H9v-5h1v-1a2 2 0 0 1 2-2zm0 1.3a.7.7 0 0 0-.7.7v1h1.4v-1a.7.7 0 0 0-.7-.7z"/></svg><small>Proxy</small></div>'+
      '<div class="ap-s">Your site</div>';
    return async function(alive){el.classList.add('flow');while(alive())await sleep(500);el.classList.remove('flow')};
  };

  /* WDK bot posting into a Discord channel */
  D.bot=function(el){
    h('div','bt-ch','<span>#</span>rewards',el);var feed=h('div','bt-feed',null,el);
    var msgs=[['🏆','Leaderboard updated: <b>kr*****ed</b> moved up to #2'],['🎁','<b>sp****in</b> claimed the Gold rank reward'],['🔴','<b>Stream is live on Kick</b>, race multiplier on for 2h'],
      ['💸','Payout sent: <b>$120</b> to <b>lu****ky</b>'],['⚡','Role synced: <b>vi*****91</b> is now Platinum'],['📊','Weekly staff report posted to #mods']];
    var i=0;
    function add(){var m=msgs[i++%msgs.length],r=h('div','bt-m','<span class="bt-av">W</span><div><span class="bt-who">WDK BOT <em>APP</em> <small>now</small></span><p><span class="e">'+m[0]+'</span> '+m[1]+'</p></div>',feed);
      requestAnimationFrame(function(){r.classList.add('on')});while(feed.children.length>3)feed.removeChild(feed.firstChild)}
    add();add();
    return async function(alive){while(alive()){await sleep(1800);if(alive())add()}};
  };

  /* admin: stats, chart, flags */
  D.admin=function(el){
    el.innerHTML='<div class="ad-s"><span><small>Users</small><b class="a1">1,284</b></span><span><small>Paid out</small><b class="a2">$3,410</b></span><span class="flag"><small>Flags</small><b>2 VPN</b></span></div>'+
      '<svg class="ad-c" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="adg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F0631A" stop-opacity=".35"/><stop offset="1" stop-color="#F0631A" stop-opacity="0"/></linearGradient></defs><path class="ar" d=""/><path class="ln" d=""/></svg>';
    var ln=el.querySelector('.ln'),ar=el.querySelector('.ar'),a1=el.querySelector('.a1'),a2=el.querySelector('.a2'),u=1284,p=3410;
    function draw(){var y=40,pts=[];for(var i=0;i<=10;i++){y=Math.max(8,Math.min(54,y-6+Math.random()*9-i*.4));pts.push([i*20,y])}
      var d='M'+pts.map(function(q){return q[0]+' '+q[1].toFixed(1)}).join('L');ln.setAttribute('d',d);ar.setAttribute('d',d+'L200 60L0 60Z');
      var L=ln.getTotalLength();ln.style.strokeDasharray=L;ln.style.strokeDashoffset=L;ar.style.opacity=0;void ln.getBoundingClientRect();
      ln.style.transition='stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)';ar.style.transition='opacity .8s .9s';ln.style.strokeDashoffset=0;ar.style.opacity=1}
    draw();
    return async function(alive){while(alive()){
      ln.style.transition='none';draw();
      count(a1,u,u+=7+Math.floor(Math.random()*20),1200,function(v){return Math.round(v).toLocaleString('en-US')});count(a2,p,p+=40+Math.floor(Math.random()*200),1200);
      await sleep(2800)}};
  };

  /* wagers streaming into the database */
  D.db=function(el){
    h('div','db-h','<span>wagers</span><b class="db-c">1,204,331 rows</b>',el);var t=h('div','db-t',null,el),n=1204331;
    function row(){var r=h('div','db-r','<span>'+new Date().toTimeString().slice(0,8)+'</span><span>'+NAMES[Math.floor(Math.random()*NAMES.length)]+'</span><span>'+fmt(5+Math.random()*900)+'</span>',t);
      requestAnimationFrame(function(){r.classList.add('on')});while(t.children.length>4)t.removeChild(t.firstChild);
      el.querySelector('.db-c').textContent=(++n).toLocaleString('en-US')+' rows'}
    row();row();row();
    return async function(alive){while(alive()){await sleep(700+Math.random()*600);if(alive())row()}};
  };

  /* the six originals, cycling */
  D.orig=function(el){
    var g=['blackjack','mines','plinko','hilo','keno','dice'],wrap=h('div','og',null,el),cells=[];
    for(var i=0;i<3;i++){var c=h('div','og-c',null,wrap);c.innerHTML='<img src="/game-'+g[i]+'.webp" alt="" width="560" height="365" loading="lazy">';cells.push(c)}
    var k=3;
    return async function(alive){while(alive()){await sleep(1500);if(!alive())break;
      var c=cells[k%3],img=c.querySelector('img');c.classList.add('flip');await sleep(220);img.src='/game-'+g[k%6]+'.webp';c.classList.remove('flip');k++}};
  };

  /* Google: typing a name, the site comes up first */
  D.seo=function(el){
    el.innerHTML='<div class="se-q"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 3a7 7 0 0 1 5.6 11.2l5 5-1.4 1.4-5-5A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg><span class="se-t"></span><i class="se-cur"></i></div>'+
      '<div class="se-r"><small>jammmyrewards.com</small><b>Jammmy Rewards: races, games, payouts</b><span>Climb the monthly race and cash out in crypto.</span><em>#1</em></div>';
    var t=el.querySelector('.se-t'),r=el.querySelector('.se-r'),q='jammmy rewards';
    return async function(alive){while(alive()){
      r.classList.remove('on');t.textContent='';await sleep(500);
      for(var i=1;i<=q.length&&alive();i++){t.textContent=q.slice(0,i);await sleep(70+Math.random()*60)}
      await sleep(350);r.classList.add('on');await sleep(2600)}};
  };

  /* smooth on cheap phones */
  D.motion=function(el){
    el.innerHTML='<div class="mo-ph"><div class="mo-s"><i></i><i></i><i></i></div></div><div class="mo-m"><b class="mo-f">60</b><small>fps on a budget phone</small><div class="mo-g"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>';
    var f=el.querySelector('.mo-f');
    return async function(alive){el.classList.add('run');while(alive()){f.textContent=58+Math.round(Math.random()*2);await sleep(600)}el.classList.remove('run')};
  };

  function init(){
    var tiles=[].slice.call(document.querySelectorAll('.bt[data-demo]'));if(!tiles.length)return;
    var ctl=tiles.map(function(t){var el=t.querySelector('.demo');el.innerHTML='';el.classList.add('d-'+t.dataset.demo);
      var run=D[t.dataset.demo](el),c={on:false,busy:false};
      c.start=function(){c.on=true;if(c.busy)return;c.busy=true;run(function(){return c.on}).finally(function(){c.busy=false;if(c.on)c.start()})};
      c.stop=function(){c.on=false};return c});
    if(RM)return;
    var io=new IntersectionObserver(function(es){es.forEach(function(x){var c=ctl[tiles.indexOf(x.target)];x.isIntersecting?c.start():c.stop()})},{threshold:.4});
    tiles.forEach(function(t){io.observe(t)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
