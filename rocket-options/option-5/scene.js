(function(){
var cv=document.getElementById('scene'),img,spr,L,W,H,dpr,clouds=[],motes=[],vap=[],acc=0;
var aura=RK.glow(80,[[0,'rgba(236,255,150,.6)'],[.35,'rgba(230,200,110,.28)'],[1,'rgba(230,200,110,0)']]);
var mG=RK.glow(8,[[0,'rgba(255,248,220,1)'],[.35,'rgba(230,182,94,.8)'],[1,'rgba(230,182,94,0)']]);
var mL=RK.glow(8,[[0,'rgba(250,255,225,1)'],[.35,'rgba(178,236,0,.75)'],[1,'rgba(178,236,0,0)']]);
var vp=RK.puff('rgba(255,255,255,1)','rgba(240,226,236,1)');
var FL={flick:.35,plume:[[0,'rgba(255,240,200,.95)'],[.35,'rgba(240,196,110,.7)'],[.7,'rgba(200,250,60,.35)'],[1,'rgba(200,250,60,0)']],glow:'rgba(220,240,120,.2)'};
var px=new RK.Spring(0,10,5),py=new RK.Spring(0,10,5);
RK.rocket('luxe',function(i){img=i;if(L)spr=RK.raster(img,L.rh)});
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);if(img)spr=RK.raster(img,L.rh);var k=L.m?.6:1;
 clouds=[];var cfg=[[.62,.7,420,150,7],[.9,.84,520,180,11],[.4,.88,360,130,9],[.95,.35,260,90,5]];for(var i=0;i<cfg.length;i++){var f=cfg[i];clouds.push({c:RK.cloud(f[2]*k,f[3]*k,'rgba(255,253,250,1)','rgba(242,220,232,1)','rgba(214,196,232,.4)'),x:f[0]*W,y:(L.m?H-420+ (f[1]-.3)*520:f[1]*H)-f[3]*k*.6,v:f[4],al:.8})}
 motes=[];for(var j=0;j<(L.m?28:46);j++)motes.push({x:RK.rand(L.m?0:.42,1)*W,y:Math.random()*H,v:RK.rand(6,18),ph:Math.random()*6,z:RK.rand(3,6.5),g:Math.random()<.6})},
frame:function(ctx,dt,t){ctx.clearRect(0,0,W,H);if(!L)return;var s=L.s,i,p;
 px.t=RK.ptr.x;py.t=RK.ptr.y;px.step(dt);py.step(dt);
 for(i=0;i<clouds.length;i++){p=clouds[i];p.x+=p.v*dt;if(p.x>W+p.c.w*.5)p.x=-p.c.w*.6;ctx.globalAlpha=p.al;ctx.drawImage(p.c,p.x-p.c.w/2-px.x*(8+i*4),p.y-py.x*4,p.c.w,p.c.h)}ctx.globalAlpha=1;
 var cx=L.rx-px.x*6,cy=L.ry-py.x*4,R=L.rh*.62;
 ctx.lineWidth=1.4;var rg=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R);rg.addColorStop(0,'rgba(194,255,2,.55)');rg.addColorStop(1,'rgba(230,182,94,.45)');ctx.strokeStyle=rg;ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.stroke();
 ctx.setLineDash([2,7]);ctx.strokeStyle='rgba(150,140,200,.28)';ctx.beginPath();ctx.arc(cx,cy,R*1.28,0,6.2832);ctx.stroke();ctx.setLineDash([]);
 var oa=t*.45;var ox=cx+Math.cos(oa)*R,oy=cy+Math.sin(oa)*R;ctx.drawImage(mL,ox-9,oy-9,18,18);
 var x=L.rx+px.x*10,y=L.ry+Math.sin(t*.8)*10*s*1.6+Math.sin(t*.33)*5+py.x*7,a=Math.sin(t*.6)*.02+px.x*.02;var n=RK.nozzle(x,y,L.rh,a);
 var br=1+.13*Math.sin(t*1.6),az=L.rh*.55*br;ctx.globalAlpha=.85;ctx.drawImage(aura,n.x-az,n.y-az*.55,az*2,az*2);ctx.globalAlpha=1;
 acc+=dt*7;while(acc>1){acc--;vap.push({x:n.x+RK.rand(-4,4)*s,y:n.y+L.rh*.35,vx:RK.rand(-8,8)*s,vy:RK.rand(30,50)*s,r:RK.rand(12,20)*s,g:RK.rand(14,22)*s,life:0,max:RK.rand(3,4.5)})}
 RK.compact(vap,function(p){p.life+=dt;if(p.life>p.max)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy*=Math.pow(.7,dt);p.r+=p.g*dt});
 for(i=0;i<vap.length;i++){p=vap[i];var q=p.life/p.max;ctx.globalAlpha=Math.min(1,p.life/.5)*Math.pow(1-q,1.6)*.4;ctx.drawImage(vp,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}ctx.globalAlpha=1;
 RK.flame(ctx,n.x,n.y-2*s,a,L.rh*.095,L.rh*(.5+.05*Math.sin(t*1.6)),t,FL);
 if(spr)RK.drawRocket(ctx,spr,x,y,a);
 for(i=0;i<motes.length;i++){p=motes[i];p.y-=p.v*dt;if(p.y<-10){p.y=H+10}var mx=p.x+Math.sin(t*.5+p.ph)*14;ctx.globalAlpha=.35+.45*Math.max(0,Math.sin(t*1.2+p.ph*2));ctx.drawImage(p.g?mG:mL,mx-p.z,p.y-p.z,p.z*2,p.z*2)}ctx.globalAlpha=1}});
})();