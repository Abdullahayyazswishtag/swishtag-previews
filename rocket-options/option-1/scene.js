(function(){
var cv=document.getElementById('scene'),img,spr,L,W,H,dpr,bankB,bankF,smoke=[],sparks=[],stars=[],acc=0,accS=0;
var smk=[RK.puff('rgba(255,255,255,1)','rgba(184,174,222,1)'),RK.puff('rgba(255,250,244,1)','rgba(226,190,188,1)'),RK.puff('rgba(255,242,226,1)','rgba(222,176,160,1)')];
var emA=RK.glow(10,[[0,'rgba(255,255,255,1)'],[.25,'rgba(255,214,120,.95)'],[1,'rgba(255,150,50,0)']]);
var emL=RK.glow(10,[[0,'rgba(250,255,215,1)'],[.3,'rgba(178,240,0,.95)'],[1,'rgba(160,230,0,0)']]);
var heat=RK.glow(64,[[0,'rgba(255,214,160,.55)'],[.5,'rgba(255,190,140,.18)'],[1,'rgba(255,190,140,0)']]);
var px=new RK.Spring(0,38,10),py=new RK.Spring(0,38,10);
RK.rocket('live',function(i){img=i;if(L)spr=RK.raster(img,L.rh)});
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);if(img)spr=RK.raster(img,L.rh);
 var bh=L.m?220:Math.max(260,H*.4),bw=Math.max(W,1100)*1.3;bankB=RK.bank(bw,bh,'rgba(255,255,255,1)','rgba(212,202,236,1)','rgba(176,166,220,.5)');bankF=RK.bank(bw,bh*.55,'rgba(255,251,247,1)','rgba(240,214,214,1)','rgba(214,190,214,.4)');
 stars=[];for(var i=0;i<60;i++)stars.push([.45+Math.random()*.55,Math.random()*.55,Math.random()*1.1+.4,Math.random()*6])},
frame:function(ctx,dt,t){ctx.clearRect(0,0,W,H);if(!L)return;var s=L.s;
 px.t=RK.ptr.x;py.t=RK.ptr.y;px.step(dt);py.step(dt);
 ctx.fillStyle='#8f8ad0';for(var i=0;i<stars.length;i++){var st=stars[i];ctx.globalAlpha=.2+.25*Math.sin(t*1.4+st[3]);ctx.beginPath();ctx.arc(st[0]*W-px.x*5,st[1]*H-py.x*4,st[2],0,6.2832);ctx.fill()}ctx.globalAlpha=1;
 RK.planet(ctx,W*(L.m?.86:.92)-px.x*12,H*(L.m?.62:.2)-py.x*9,L.m?14:30,.55);
 var floorY=H-bankB.h*.62;
 RK.tile(ctx,bankB,t*6+px.x*30,H-bankB.h+8,W);
 var x=L.rx+px.x*16+RK.noise(t*36)*1.1,y=L.ry+Math.sin(t*.9)*7+py.x*10+RK.noise(t*40+50)*.9,a=RK.noise(t*2.6+9)*.012+px.x*.035;
 var n=RK.nozzle(x,y,L.rh,a),fw=L.rh*.115,fl=L.rh*(1.02+.1*Math.sin(t*2.1));
 var hg=fl*1.6;ctx.globalAlpha=.9;ctx.drawImage(heat,x-hg,floorY-hg*.55,hg*2,hg*1.1);ctx.globalAlpha=1;
 acc+=dt*(L.m?30:50);while(acc>1){acc--;var dd=RK.rand(.45,.9)*fl;smoke.push({x:n.x-Math.sin(a)*dd+RK.rand(-5,5)*s,y:n.y+Math.cos(a)*dd,vx:RK.rand(-55,55)*s,vy:RK.rand(150,280)*s,r:RK.rand(20,32)*s,g:RK.rand(34,56)*s,life:0,max:RK.rand(3.2,4.4),sp:smk[(Math.random()*3)|0],k:Math.random()*99})}
 RK.compact(smoke,function(p){p.life+=dt;if(p.life>p.max)return false;p.vx*=Math.pow(.6,dt);p.vy*=Math.pow(.32,dt);if(p.y>floorY){p.vy*=Math.pow(.2,dt);p.vx+=(p.x<x?-1:1)*70*s*dt}p.vy-=10*s*dt;p.x+=p.vx*dt+RK.noise(p.life*.9+p.k)*16*s*dt;p.y+=p.vy*dt;p.r+=p.g*dt*(1-.5*p.life/p.max)});
 for(i=0;i<smoke.length;i++){var p=smoke[i],q=p.life/p.max;ctx.globalAlpha=Math.min(1,p.life/.3)*Math.pow(1-q,1.2)*.95;ctx.drawImage(p.sp,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}ctx.globalAlpha=1;
 RK.tile(ctx,bankF,-t*10-px.x*50,H-bankF.h+10,W);
 RK.flame(ctx,n.x,n.y-2*s,a,fw,fl,t,{diamonds:3});
 accS+=dt*(L.m?28:46);while(accS>1){accS--;var d2=RK.rand(.15,.6)*fl;sparks.push({x:n.x-Math.sin(a)*d2+RK.rand(-.4,.4)*fw,y:n.y+Math.cos(a)*d2,vx:RK.rand(-110,110)*s,vy:RK.rand(160,420)*s,life:0,max:RK.rand(.6,1.5),z:RK.rand(5,10)*s,l:Math.random()<.45,k:Math.random()*99})}
 RK.compact(sparks,function(p){p.life+=dt;if(p.life>p.max)return false;p.vy*=Math.pow(.35,dt);p.vx*=Math.pow(.5,dt);p.vy-=50*s*dt;p.vx+=RK.noise(p.life*3+p.k)*240*s*dt;p.x+=p.vx*dt;p.y+=p.vy*dt});
 for(i=0;i<sparks.length;i++){p=sparks[i];var f=1-p.life/p.max;ctx.globalAlpha=f;var z=p.z*(.5+.5*f);ctx.drawImage(p.l?emL:emA,p.x-z,p.y-z,z*2,z*2)}ctx.globalAlpha=1;
 if(!L.m)RK.shimmer(ctx,cv,dpr,n.x,n.y+fl*.3,fw*5,fl*.95,t,1.6);
 if(spr)RK.drawRocket(ctx,spr,x,y,a)}});
})();