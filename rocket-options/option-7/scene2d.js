(function(){
var cv=document.getElementById('scene'),L,W,H,dpr,bankB,bankF,smoke=[],ex=[],stars=[],img,spr,acc=0,accE=0;
var R7=window.R7=window.R7||{};R7.thr=.3;
var hold=K6.hold(document.getElementById('ctrl')),th=new RK.Spring(.3,9,4.6),fx=new RK.Spring(0,20,7);
var smk=[RK.puff('rgba(255,255,255,1)','rgba(196,188,228,1)'),RK.puff('rgba(255,250,244,1)','rgba(226,196,196,1)')];
var emL=RK.glow(10,[[0,'rgba(250,255,215,1)'],[.3,'rgba(178,240,0,.95)'],[1,'rgba(160,230,0,0)']]);
var emA=RK.glow(10,[[0,'rgba(255,255,255,1)'],[.25,'rgba(255,214,120,.95)'],[1,'rgba(255,150,50,0)']]);
RK.rocket('live',function(i){img=i;if(L)spr=RK.raster(img,L.rh)});
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);R7.L=L;if(img)spr=RK.raster(img,L.rh);var bh=L.m?200:Math.max(240,H*.34),bw=Math.max(W,1100)*1.3;bankB=RK.bank(bw,bh,'rgba(255,255,255,1)','rgba(216,208,240,1)','rgba(180,170,222,.45)');bankF=RK.bank(bw,bh*.5,'rgba(255,252,248,1)','rgba(236,214,220,1)','rgba(206,190,220,.4)');stars=[];for(var i=0;i<60;i++)stars.push([.45+Math.random()*.55,Math.random()*.55,Math.random()*1.1+.4,Math.random()*6])},
frame:function(ctx,dt,t){ctx.clearRect(0,0,W,H);if(!L)return;var s=L.s,i,p;
 th.t=hold.on?1:.3;th.step(dt);var b=RK.clamp(th.x,0,1.15);R7.thr=b;K6.meter(b);
 ctx.fillStyle='#8f8ad0';for(i=0;i<stars.length;i++){var st=stars[i];ctx.globalAlpha=.2+.25*Math.sin(t*1.4+st[3]);ctx.beginPath();ctx.arc(st[0]*W,st[1]*H,st[2],0,6.2832);ctx.fill()}ctx.globalAlpha=1;
 RK.planet(ctx,W*(L.m?.86:.92),H*(L.m?.62:.2),L.m?14:30,.55);
 var floorY=H-bankB.h*.6;RK.tile(ctx,bankB,t*(6+30*b),H-bankB.h+8,W);
 var N=null,fw=L.rh*.13;
 if(R7.ok){N={x:R7.nx,y:R7.ny,ang:R7.ang};fw=R7.nw||fw}else if(R7.failed&&spr){fx.t=RK.ptr.x*.15;fx.step(dt);var fxx=L.rx,fyy=L.ry-b*20*s,fa=fx.x;N=RK.nozzle(fxx,fyy,L.rh,fa);N.fb=[fxx,fyy,fa]}
 if(N){var a=N.ang,fl=L.rh*(.55+.95*b)*(1+.06*Math.sin(t*16));
  acc+=dt*(L.m?24:40)*(.6+b);while(acc>1){acc--;var dd=RK.rand(.5,.95)*fl;smoke.push({x:N.x-Math.sin(a)*dd+RK.rand(-6,6)*s,y:N.y+Math.cos(a)*dd,vx:-Math.sin(a)*RK.rand(80,200)*s+RK.rand(-40,40)*s,vy:Math.cos(a)*RK.rand(120,240)*s*(1+b),r:RK.rand(18,28)*s,g:RK.rand(30,52)*s,life:0,max:RK.rand(2.8,4),sp:smk[(Math.random()*2)|0],k:Math.random()*99})}
  RK.compact(smoke,function(p){p.life+=dt;if(p.life>p.max)return false;p.vx*=Math.pow(.5,dt);p.vy*=Math.pow(.34,dt);if(p.y>floorY){p.vy*=Math.pow(.2,dt)}p.vy-=10*s*dt;p.x+=p.vx*dt+RK.noise(p.life+p.k)*14*s*dt;p.y+=p.vy*dt;p.r+=p.g*dt*(1-.5*p.life/p.max)});
  for(i=0;i<smoke.length;i++){p=smoke[i];var q=p.life/p.max;ctx.globalAlpha=Math.min(1,p.life/.3)*Math.pow(1-q,1.2)*.9;ctx.drawImage(p.sp,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}ctx.globalAlpha=1;
  RK.tile(ctx,bankF,-t*(10+50*b),H-bankF.h+10,W);
  RK.flame(ctx,N.x,N.y-2*s,a,fw,fl,t,{diamonds:b>.5?4:2});
  accE+=dt*(L.m?30:50)*(.5+b*1.3);while(accE>1){accE--;var d2=RK.rand(.1,.5)*fl,sp2=RK.rand(200,480)*s*(.6+b);var ja=a+RK.rand(-.25,.25);ex.push({x:N.x-Math.sin(a)*d2,y:N.y+Math.cos(a)*d2,vx:-Math.sin(ja)*sp2,vy:Math.cos(ja)*sp2,life:0,max:RK.rand(.5,1.2),z:RK.rand(4,9)*s,l:Math.random()<.55,k:Math.random()*99})}
  RK.compact(ex,function(p){p.life+=dt;if(p.life>p.max)return false;p.vx*=Math.pow(.4,dt);p.vy*=Math.pow(.4,dt);p.vx+=RK.noise(p.life*3+p.k)*200*s*dt;p.x+=p.vx*dt;p.y+=p.vy*dt});
  for(i=0;i<ex.length;i++){p=ex[i];var f=1-p.life/p.max;ctx.globalAlpha=f;var z=p.z*(.5+.5*f);ctx.drawImage(p.l?emL:emA,p.x-z,p.y-z,z*2,z*2)}ctx.globalAlpha=1;
  if(N.fb)RK.drawRocket(ctx,spr,N.fb[0],N.fb[1],N.fb[2])}else{RK.tile(ctx,bankF,-t*10,H-bankF.h+10,W)}}});
})();