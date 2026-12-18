/* Live mini rounds for the six originals cards. Vector scenes match the card art,
   play on hover (mouse) or while on screen (touch), and stay still for reduced motion. */
(function(){
  var NS='http://www.w3.org/2000/svg';
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var C={tile:'#36384A',tileSh:'#272937',dark:'#15161D',orange:'#F0631A',green:'#3CCA7F',red:'#F1706A',white:'#F2F4F5',peg:'#C4C6CC',card:'#F4F0E8',cardRed:'#C74123',ink:'#1B1D28',chip:'#262935',muted:'#8C90A0',gold:'#E8B64C'};
  var uid=0;

  function el(tag,a,p){var e=document.createElementNS(NS,tag);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function tween(ms,fn,ease){ease=ease||outCubic;return new Promise(function(res){var t0=performance.now();
    (function f(now){var p=Math.min(1,(now-t0)/ms);fn(ease(p));if(p<1)requestAnimationFrame(f);else res()})(t0)})}
  function outCubic(t){return 1-Math.pow(1-t,3)}
  function inOut(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function outBack(t){var c=1.6;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}
  function lin(t){return t}
  function rnd(n){return Math.floor(Math.random()*n)}
  function pick(a){return a[rnd(a.length)]}
  function tf(g,x,y,s,r,sx){g.setAttribute('transform','translate('+x+' '+y+')'+(r?' rotate('+r+')':'')+' scale('+(sx==null?s:sx)+' '+s+')')}
  function txt(p,x,y,str,size,fill,extra){var t=el('text',Object.assign({x:x,y:y,'font-size':size,fill:fill,'font-weight':800,'text-anchor':'middle'},extra||{}),p);t.textContent=str;return t}
  function pop(g,x,y,big){return tween(320,function(t){tf(g,x,y,1+(big||.18)*Math.sin(Math.PI*t))},lin)}

  function scene(){var id='g'+(++uid);
    var s=el('svg',{viewBox:'0 0 560 365','class':'scene-svg','aria-hidden':'true','font-family':'Archivo,system-ui,sans-serif',style:'font-stretch:112%'});
    var d=el('defs',{},s), rg=el('radialGradient',{id:id+'bg',cx:'50%',cy:'35%',r:'75%'},d);
    el('stop',{offset:'0','stop-color':'#1D2030'},rg);el('stop',{offset:'1','stop-color':'#171923'},rg);
    el('rect',{width:560,height:365,fill:'url(#'+id+'bg)'},s);
    s._id=id; s._defs=d; return s}

  /* suits drawn as paths so they look the same everywhere */
  function suit(p,type,cx,cy,size,color){var g=el('g',{},p),k=size/100;
    g.setAttribute('transform','translate('+(cx-50*k)+' '+(cy-50*k)+') scale('+k+')');
    if(type==='h')el('path',{d:'M50 90C20 66 4 49 4 31 4 16 15 6 28 6c10 0 18 6 22 14 4-8 12-14 22-14 13 0 24 10 24 25 0 18-16 35-46 59z',fill:color},g);
    else if(type==='d')el('path',{d:'M50 4 88 50 50 96 12 50z',fill:color},g);
    else if(type==='s')el('path',{d:'M50 5C30 28 6 42 6 61c0 13 10 22 22 22 8 0 15-4 19-10-1 10-5 17-13 23h32c-8-6-12-13-13-23 4 6 11 10 19 10 12 0 22-9 22-22C94 42 70 28 50 5z',fill:color},g);
    else{el('circle',{cx:50,cy:28,r:20,fill:color},g);el('circle',{cx:27,cy:58,r:20,fill:color},g);el('circle',{cx:73,cy:58,r:20,fill:color},g);
      el('path',{d:'M46 50h8c0 20 4 32 14 46H32c10-14 14-26 14-46z',fill:color},g)}
    return g}
  function isRed(s){return s==='h'||s==='d'}

  /* ---------------- Plinko ---------------- */
  function plinko(s){
    var cx=279,dx=46.5,y0=36,dy=43.6,pegs=[];
    for(var r=0;r<6;r++){pegs[r]=[];for(var i=0;i<r+3;i++)pegs[r].push(el('circle',{cx:cx+(i-(r+2)/2)*dx,cy:y0+r*dy,r:7,fill:C.peg},s))}
    var cols=['#F9CC15','#F4405D','#FF8B4C','#C84C0B','#FF8B4C','#F4405D','#F9CC15'],mult=['9×','2×','1.2×','0.5×','1.2×','2×','9×'],bins=[];
    for(var k=0;k<7;k++){var g=el('g',{},s),bx=cx+(k-3)*dx;tf(g,bx,315,1);
      el('rect',{x:-19,y:-17,width:38,height:34,rx:7,fill:cols[k]},g);bins.push({g:g,x:bx,m:mult[k],c:cols[k]})}
    var id=s._id,bg=el('radialGradient',{id:id+'ball',cx:'35%',cy:'30%',r:'70%'},s._defs);
    el('stop',{offset:'0','stop-color':'#FFE7A6'},bg);el('stop',{offset:'1','stop-color':'#E9A93A'},bg);
    var layer=el('g',{},s);
    function flash(c){c.setAttribute('fill','#fff');c.setAttribute('r',9.5);setTimeout(function(){c.setAttribute('fill',C.peg);c.setAttribute('r',7)},140)}
    function drop(){
      var ball=el('circle',{r:13,fill:'url(#'+id+'ball)',cx:cx,cy:-20},layer),off=0,pts=[[cx,-20]],hit=[];
      for(var r=0;r<6;r++){var col=(off/dx)+(r+2)/2;hit.push(pegs[r][Math.round(col)]);pts.push([cx+off,y0+r*dy-19]);off+=Math.random()<.5?-dx/2:dx/2}
      pts.push([cx+off,300]);
      var bin=bins[Math.round(off/dx)+3];
      return (async function(){
        for(var i=0;i<pts.length-1;i++){var a=pts[i],b=pts[i+1],first=i===0;
          await tween(first?280:200,function(t){ball.setAttribute('cx',a[0]+(b[0]-a[0])*t);
            ball.setAttribute('cy',first?a[1]+(b[1]-a[1])*t*t:a[1]+(b[1]-a[1])*t*t-12*Math.sin(Math.PI*t))},lin);
          if(hit[i])flash(hit[i])}
        ball.remove();var f=txt(layer,bin.x,282,bin.m,24,bin.c);
        pop(bin.g,bin.x,315,.22);await tween(700,function(t){f.setAttribute('y',282-26*t);f.setAttribute('opacity',t<.6?1:1-(t-.6)/.4)},outCubic);f.remove()})()}
    return {round:async function(){drop();await sleep(560)}}}

  /* ---------------- Keno ---------------- */
  function keno(s){
    var tiles=[],pays=[0,0,1.4,4.2,9,30,100];
    for(var r=0;r<4;r++)for(var c=0;c<8;c++){var g=el('g',{},s),x=77+c*58,y=80+r*63;tf(g,x,y,1);
      var rc=el('rect',{x:-23,y:-25,width:46,height:50,rx:9,fill:C.tile},g);tiles.push({g:g,r:rc,x:x,y:y})}
    var res=txt(s,280,343,'',17,'#fff',{opacity:0});
    [5,10,13,22,26,29].forEach(function(i){tiles[i].r.setAttribute('fill',i%3?C.orange:C.green)});
    return {round:async function(){
      tiles.forEach(function(t){t.r.setAttribute('fill',C.tile);t.r.setAttribute('opacity',1)});res.setAttribute('opacity',0);
      var order=tiles.map(function(_,i){return i}).sort(function(){return Math.random()-.5});
      var picks=order.slice(0,6),draws=tiles.map(function(_,i){return i}).sort(function(){return Math.random()-.5}).slice(0,10),hits=0;
      await sleep(250);
      for(var i=0;i<6;i++){var t=tiles[picks[i]];t.r.setAttribute('fill',C.orange);pop(t.g,t.x,t.y,.15);await sleep(85)}
      await sleep(300);
      for(var j=0;j<10;j++){var d=tiles[draws[j]];
        if(picks.indexOf(draws[j])>-1){hits++;d.r.setAttribute('fill',C.green);pop(d.g,d.x,d.y,.25)}
        else{d.r.setAttribute('fill',C.dark);pop(d.g,d.x,d.y,-.12)}
        await sleep(150)}
      res.textContent=hits+(hits===1?' hit':' hits')+(pays[hits]?'  ·  '+pays[hits]+'×':'');res.setAttribute('fill',pays[hits]?C.green:'#C5C8D1');
      await tween(250,function(t){res.setAttribute('opacity',t)});await sleep(1300);
      await tween(250,function(t){res.setAttribute('opacity',1-t)})}}}

  /* ---------------- Dice ---------------- */
  function dice(s){
    var target=50.5,L=60,W=440,num=txt(s,280,160,'62.48',104,C.green,{'letter-spacing':'-2','style':'font-variant-numeric:tabular-nums'});
    var hx=L+W*target/100;
    el('rect',{x:L,y:233,width:W,height:30,rx:15,fill:C.green},s);
    el('rect',{x:L,y:233,width:hx-L,height:30,rx:15,fill:C.red},s);
    el('rect',{x:hx-20,y:233,width:30,height:30,fill:C.red},s);
    var mk=el('g',{},s),mkr=el('path',{d:'M-46 -20h92a12 12 0 0 1 12 12v12a12 12 0 0 1-12 12H10L0 28-10 16h-36a12 12 0 0 1-12-12V-8a12 12 0 0 1 12-12z',fill:C.green},mk);
    var mkt=txt(mk,0,3,'',15,'#0E2A1B');var mx=L+W*.6248;tf(mk,mx,196,1);
    var h=el('g',{},s);tf(h,hx,248,1);el('rect',{x:-22,y:-31,width:44,height:62,rx:10,fill:C.white},h);
    el('rect',{x:-6,y:-12,width:3,height:24,rx:1.5,fill:'#C7CAD2'},h);el('rect',{x:3,y:-12,width:3,height:24,rx:1.5,fill:'#C7CAD2'},h);
    return {round:async function(){
      var roll=Math.round(Math.random()*10000)/100,win=roll>target,from=mx,to=L+W*roll/100,col=win?C.green:C.red;
      tf(mk,mx,196,1);mkt.textContent='';mkr.setAttribute('fill','#5A5E70');num.setAttribute('fill','#E9EAEE');
      var last=0;
      await tween(760,function(t){if(performance.now()-last>45){last=performance.now();num.textContent=(Math.random()*100).toFixed(2)}
        mx=from+(to-from)*t;tf(mk,mx,196,1)},inOut);
      num.textContent=roll.toFixed(2);num.setAttribute('fill',col);mkr.setAttribute('fill',col);mkt.textContent=win?'1.96×':'';
      mkt.setAttribute('fill',win?'#0E2A1B':'#3A0F0C');
      await pop(mk,mx,196,.2);await sleep(1100)}}}

  /* ---------------- HiLo ---------------- */
  var RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],SUITS=['h','d','s','c'];
  function face(p,rank,su,w,h){var g=el('g',{},p);
    el('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:16,fill:C.card},g);
    var col=isRed(su)?C.cardRed:C.ink;
    txt(g,-w/2+(rank==='10'?26:20),-h/2+46,rank,40,col,{'text-anchor':rank==='10'?'middle':'start','x':-w/2+(rank==='10'?32:18)});
    suit(g,su,0,14,Math.min(w,h)*.5,col);return g}
  function hilo(s){
    var id=s._id,lg=el('linearGradient',{id:id+'back',x1:0,y1:0,x2:1,y2:1},s._defs);
    el('stop',{offset:'0','stop-color':'#44475A'},lg);el('stop',{offset:'1','stop-color':'#1E1F29'},lg);
    var back=el('g',{},s);tf(back,165,182,1,-6);el('rect',{x:-76,y:-113,width:152,height:226,rx:16,fill:'url(#'+id+'back)',stroke:'#E8E9EE','stroke-width':6},back);
    var holder=el('g',{},s),glow=el('rect',{x:233-6,y:55-6,width:181,height:247,rx:20,fill:'none','stroke-width':5,stroke:C.green,opacity:0},s);
    var cur={r:6,s:'h'},card=face(holder,'7','h',169,235);tf(holder,317.5,172.5,1);
    var up=el('g',{},s),dn=el('g',{},s);tf(up,488,118,1);tf(dn,488,232,1);
    el('path',{d:'M0-24 35 22H-35z',fill:C.green},up);el('path',{d:'M0 24 35-22H-35z',fill:C.red},dn);
    var streak=0,lab=txt(s,317,338,'',16,'#C5C8D1',{opacity:0});
    return {round:async function(){
      var guessUp=cur.r<6||(cur.r===6&&Math.random()<.5),arrow=guessUp?up:dn,ay=guessUp?118:232;
      glow.setAttribute('opacity',0);
      await tween(420,function(t){tf(arrow,488,ay,1+.28*Math.sin(Math.PI*t))},lin);
      var nr=rnd(13),ns=pick(SUITS);
      await tween(150,function(t){tf(holder,317.5,172.5,1,0,1-t)},lin);
      card.remove();card=face(holder,RANKS[nr],ns,169,235);
      await tween(190,function(t){tf(holder,317.5,172.5,1,0,t)},outCubic);
      var win=guessUp?nr>=cur.r:nr<=cur.r;cur={r:nr,s:ns};
      streak=win?streak+1:0;glow.setAttribute('stroke',win?C.green:C.red);
      lab.textContent=win?'Streak '+streak+'  ·  '+(Math.pow(1.45,streak)).toFixed(2)+'×':'Bust · streak reset';lab.setAttribute('fill',win?C.green:C.red);
      await tween(200,function(t){glow.setAttribute('opacity',t);lab.setAttribute('opacity',t)});
      await sleep(950);await tween(200,function(t){lab.setAttribute('opacity',1-t)})}}}

  /* ---------------- Mines ---------------- */
  function gem(p){var g=el('g',{},p);
    [['-32,-10 -18,-28 18,-28 32,-10','#6FE3A9'],['-18,-28 18,-28 10,-10 -10,-10','#A2F3CC'],['-32,-10 -18,-28 -10,-10','#4FCB8C'],['32,-10 18,-28 10,-10','#3EB87A'],
     ['-32,-10 -10,-10 0,32','#43C283'],['-10,-10 10,-10 0,32','#62DA9E'],['10,-10 32,-10 0,32','#2FA56B']].forEach(function(f){el('polygon',{points:f[0],fill:f[1]},g)});
    return g}
  function bomb(p,id){var g=el('g',{},p);
    el('path',{d:'M14-20q8-14 20-10',fill:'none',stroke:'#3A2A24','stroke-width':5,'stroke-linecap':'round'},g);
    el('circle',{cx:0,cy:4,r:27,fill:'url(#'+id+'bomb)',stroke:'#8A4426','stroke-width':2.5},g);
    el('ellipse',{cx:-9,cy:-6,rx:9,ry:6,fill:'rgba(255,255,255,.22)',transform:'rotate(-30)'},g);
    el('circle',{cx:35,cy:-31,r:7,fill:'#FFD36B'},g);el('circle',{cx:35,cy:-31,r:13,fill:'#FFD36B',opacity:.3},g);return g}
  function mines(s){
    var id=s._id,bg=el('radialGradient',{id:id+'bomb',cx:'35%',cy:'30%',r:'75%'},s._defs);
    el('stop',{offset:'0','stop-color':'#6A4234'},bg);el('stop',{offset:'1','stop-color':'#24130F'},bg);
    var grid=el('g',{},s),tiles=[],X0=118,Y0=27,S=90,G=10;
    for(var i=0;i<9;i++){var x=X0+(i%3)*(S+G)+S/2,y=Y0+Math.floor(i/3)*(S+G)+S/2,g=el('g',{},grid);tf(g,x,y,1);
      var sh=el('rect',{x:-S/2,y:-S/2+5,width:S,height:S,rx:14,fill:C.tileSh},g),top=el('rect',{x:-S/2,y:-S/2,width:S,height:S,rx:14,fill:C.tile},g),cont=el('g',{},g);
      tiles.push({g:g,x:x,y:y,top:top,sh:sh,cont:cont})}
    el('text',{x:478,y:150,'font-size':13,'font-weight':600,fill:C.muted,'text-anchor':'middle'},s).textContent='Multiplier';
    var chip=el('g',{},s);tf(chip,478,178,1);var chipR=el('rect',{x:-56,y:-21,width:112,height:42,rx:21,fill:C.chip},chip),chipT=txt(chip,0,7,'1.00×',19,'#fff');
    function reset(){tiles.forEach(function(t){t.cont.innerHTML='';t.top.setAttribute('fill',C.tile);t.sh.setAttribute('fill',C.tileSh);t.g.setAttribute('opacity',1)});
      chipR.setAttribute('fill',C.chip);chipT.textContent='1.00×';chipT.setAttribute('fill','#fff')}
    async function flip(t,fn){await tween(110,function(k){tf(t.g,t.x,t.y,1,0,1-k)},lin);
      t.top.setAttribute('fill',C.dark);t.sh.setAttribute('fill','#0E0F14');fn();await tween(160,function(k){tf(t.g,t.x,t.y,1,0,k)},outCubic)}
    gem(tiles[0].cont);gem(tiles[4].cont);gem(tiles[7].cont);bomb(tiles[5].cont,id);[0,4,7,5].forEach(function(i){tiles[i].top.setAttribute('fill',C.dark);tiles[i].sh.setAttribute('fill','#0E0F14')});
    return {round:async function(){
      reset();await sleep(300);
      var order=[0,1,2,3,4,5,6,7,8].sort(function(){return Math.random()-.5}),bombs=order.slice(0,2),safe=order.slice(2),m=1,left=9,safeLeft=7;
      var goal=2+rnd(3),bust=Math.random()<.35;
      for(var k=0;k<=goal;k++){
        var hitBomb=bust&&k===goal,i=hitBomb?bombs[0]:safe[k],t=tiles[i];if(!hitBomb&&k===goal)break;
        await tween(140,function(q){tf(t.g,t.x,t.y,1-.08*Math.sin(Math.PI*q))},lin);
        if(hitBomb){await flip(t,function(){bomb(t.cont,id)});t.top.setAttribute('fill','#4A1D1A');
          chipR.setAttribute('fill','#4A1D1A');chipT.textContent='Boom';chipT.setAttribute('fill',C.red);
          await tween(380,function(q){grid.setAttribute('transform','translate('+(Math.sin(q*30)*7*(1-q))+' 0)')},lin);
          break}
        await flip(t,function(){gem(t.cont)});pop(t.cont,0,0,.2);
        m*=left/safeLeft*.99;left--;safeLeft--;chipT.textContent=m.toFixed(2)+'×';pop(chip,478,178,.12);
        await sleep(230)}
      if(!bust){chipR.setAttribute('fill',C.orange);chipT.textContent='Cash out '+m.toFixed(2)+'×';chipT.setAttribute('font-size',13);await pop(chip,478,178,.15)}
      await sleep(400);
      for(var j=0;j<9;j++){var tt=tiles[j];if(tt.cont.childNodes.length)continue;tt.g.setAttribute('opacity',.45);tt.top.setAttribute('fill',C.dark);
        if(bombs.indexOf(j)>-1)bomb(tt.cont,id);else gem(tt.cont)}
      await sleep(1200);chipT.setAttribute('font-size',19)}}}

  /* ---------------- Blackjack ---------------- */
  function blackjack(s){
    el('ellipse',{cx:280,cy:333,rx:205,ry:22,fill:'#10111A',opacity:.85},s);
    var table=el('g',{},s);
    var chip=el('g',{},s);tf(chip,486,292,1);
    el('circle',{r:37,fill:'#E07B0E'},chip);el('circle',{r:34,fill:'none',stroke:'#FBE3B8','stroke-width':6,'stroke-dasharray':'9 9'},chip);el('circle',{r:24,fill:'#EA8A12'},chip);
    var badge=el('g',{opacity:0},s);tf(badge,280,336,1);var bR=el('rect',{x:-66,y:-20,width:132,height:40,rx:20,fill:C.chip},badge),bT=txt(badge,0,7,'',17,'#fff');
    var HANDS=[[['A','s'],['K','h']],[['9','c'],['7','d'],['4','s']],[['10','h'],['6','s'],['K','c']],[['Q','d'],['8','c']],[['5','h'],['6','d'],['10','s']]];
    var hi=0,cards=[];
    function val(h){var v=0,a=0;h.forEach(function(c){var r=c[0];if(r==='A'){a++;v+=11}else v+=(r==='K'||r==='Q'||r==='J')?10:+r});while(v>21&&a){v-=10;a--}return v}
    function slot(i,n){var o=i-(n-1)/2;return {x:265+o*108,y:160+Math.abs(o)*8,r:o*9}}
    function place(c,p){tf(c.g,p.x,p.y,1,p.r);c.p=p}
    // resting state matches the card art
    [['A','s'],['K','h']].forEach(function(cd,i){var g=face(table,cd[0],cd[1],150,210);var c={g:g};place(c,slot(i,2));cards.push(c)});
    return {round:async function(){
      await tween(300,function(t){cards.forEach(function(c){tf(c.g,c.p.x-260*t*t,c.p.y+30*t,1,c.p.r-20*t);c.g.setAttribute('opacity',1-t)})},lin);
      cards.forEach(function(c){c.g.remove()});cards=[];badge.setAttribute('opacity',0);
      var hand=HANDS[hi++%HANDS.length];
      for(var i=0;i<hand.length;i++){
        var n=i<2?2:i+1,g=face(table,hand[i][0],hand[i][1],150,210),c={g:g};cards.push(c);
        if(i>=2){var olds=cards.slice(0,i).map(function(o){return o.p});
          (function(cs,olds,n){tween(300,function(t){cs.forEach(function(o,k){var a=olds[k],b=slot(k,n);tf(o.g,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,1,a.r+(b.r-a.r)*t);o.p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,r:a.r+(b.r-a.r)*t}})})})(cards.slice(0,i),olds,n)}
        var to=slot(i,n);
        await tween(380,function(t){tf(g,600+(to.x-600)*t,-140+(to.y+140)*t,1,30+(to.r-30)*t)},outBack);c.p=to;
        await sleep(i===1&&hand.length>2?420:160)}
      var v=val(hand),bj=v===21&&hand.length===2,bust=v>21;
      bR.setAttribute('fill',bj?C.gold:bust?'#4A1D1A':C.chip);bT.setAttribute('fill',bj?'#2A1C05':bust?C.red:'#fff');
      bT.textContent=bj?'Blackjack!':bust?'Bust · '+v:'Stand · '+v;
      badge.setAttribute('opacity',1);await pop(badge,280,336,.18);
      if(!bust)tween(520,function(t){tf(chip,486,292-22*Math.sin(Math.PI*t),1)},lin);
      await sleep(1300)}}}

  var MAKERS={plinko:plinko,keno:keno,dice:dice,hilo:hilo,mines:mines,blackjack:blackjack};

  function init(){
    var cards=[].slice.call(document.querySelectorAll('.game[data-game]'));
    if(!cards.length)return;
    var ctl=cards.map(function(card){
      var img=card.querySelector('img'),s=scene(),g=MAKERS[card.dataset.game](s);
      var wrap=document.createElement('span');wrap.className='scene';wrap.appendChild(s);
      if(img)img.replaceWith(wrap);else card.prepend(wrap);
      var c={active:false,running:false,g:g,card:card};
      c.start=function(){c.active=true;card.classList.add('playing');if(c.running)return;c.running=true;
        (async function(){try{while(c.active){await c.g.round()}}finally{c.running=false;card.classList.remove('playing')}})()};
      c.stop=function(){c.active=false};
      c.once=function(){if(c.running)return;c.running=true;card.classList.add('playing');c.g.round().finally(function(){c.running=false;if(c.active)c.start();else card.classList.remove('playing')})};
      return c});
    if(RM)return;
    if(FINE){
      ctl.forEach(function(c){c.card.addEventListener('mouseenter',c.start);c.card.addEventListener('mouseleave',c.stop);
        c.card.addEventListener('focus',c.start);c.card.addEventListener('blur',c.stop)});
      // one demo round each when the grid first shows, so people see they move
      var grid=cards[0].parentNode,seen=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;seen.disconnect();
        ctl.forEach(function(c,i){setTimeout(c.once,250+i*260)})},{threshold:.35});seen.observe(grid);
    }else{
      var io=new IntersectionObserver(function(es){es.forEach(function(x){var c=ctl[cards.indexOf(x.target)];x.isIntersecting?c.start():c.stop()})},{threshold:.6});
      cards.forEach(function(card){io.observe(card)});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
