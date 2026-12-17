(function(){
var cv=document.getElementById('scene'),img,spr,oc,og,L,W,H,dpr,layers=[],streaks=[],trail=[],acc=0;
var tp=RK.puff('rgba(255,255,255,1)','rgba(230,222,240,1)');
var FL={plume:[[0,'rgba(255,238,175,.98)'],[.25,'rgba(255,172,72,.86)'],[.6,'rgba(255,118,52,.42)'],[1,'rgba(255,118,52,0)']],glow:'rgba(255,170,90,.28)'};
RK.rocket('metal',function(i){img=i;if(L)mkspr()});
function mkspr(){spr=RK.raster(img,L.rh);oc=document.createElement('canvas');oc.width=spr.width;oc.height=spr.height;og=oc.getContext('2d');oc.w=spr.w;oc.h=spr.h}
function mk(n,w,h,al,sp,front){var a=[];for(var i=0;i<n;i++){var c=RK.cloud(w*RK.rand(.85,1.2),h*RK.rand(.85,1.2),'rgba(255,253,250,1)','rgba(238,224,234,1)','rgba(206,192,228,.4)');a.push({c:c,x:Math.random(),y:Math.random()*(H+c.h)-c.h})}return{a:a,al:al,sp:sp,front:front}}
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);if(img)mkspr();var k=L.m?.6:1;
 layers=[mk(8,150*k,56*k,.65,26),mk(7,300*k,110*k,.92,72),mk(2,Math.max(420,W*.42)*k,190*k,.9,170,true)];
 streaks=[];for(var i=0;i<26;i++)streaks.push({x:Math.random(),y:Math.random()*H,l:RK.rand(40,140),v:RK.rand(500,1000),a:RK.rand(.25,.6)})},
frame:function(ctx,dt,t){ctx.clearRect(0,0,W,H);if(!L)return;var s=L.s,i,p,j;
 var sxp=W*(L.m?.9:.88),syp=H*(L.m?.04:.03);ctx.save();ctx.translate(sxp,syp);ctx.rotate(t*.02);for(i=0;i<10;i++){var an=i/10*6.2832+Math.sin(t*.3+i)*.04;var len=H*1.25;var g=ctx.createLinearGradient(0,0,Math.cos(an)*len,Math.sin(an)*len);g.addColorStop(0,'rgba(255,246,226,.42)');g.addColorStop(1,'rgba(255,246,226,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(an-.05)*len,Math.sin(an-.05)*len);ctx.lineTo(Math.cos(an+.05)*len,Math.sin(an+.05)*len);ctx.closePath();ctx.fill()}ctx.restore();
 var sg=ctx.createRadialGradient(sxp,syp,0,sxp,syp,H*.32);sg.addColorStop(0,'rgba(255,250,236,.95)');sg.addColorStop(.25,'rgba(255,236,206,.45)');sg.addColorStop(1,'rgba(255,236,206,0)');ctx.fillStyle=sg;ctx.fillRect(0,0,W,H*.7);
 for(j=0;j<2;j++){var ly=layers[j];ctx.globalAlpha=ly.al;for(i=0;i<ly.a.length;i++){p=ly.a[i];p.y+=ly.sp*dt;if(p.y>H+10){p.y=-p.c.h-Math.random()*80;p.x=Math.random()}ctx.drawImage(p.c,p.x*(W+p.c.w)-p.c.w,p.y,p.c.w,p.c.h)}}ctx.globalAlpha=1;
 ctx.lineCap='round';for(i=0;i<streaks.length;i++){p=streaks[i];p.y+=p.v*dt;if(p.y>H+150){p.y=-p.l-Math.random()*200;p.x=Math.random()}var gx=p.x*W;var lg=ctx.createLinearGradient(0,p.y,0,p.y+p.l);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(255,255,255,'+p.a+')');ctx.strokeStyle=lg;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(gx,p.y);ctx.lineTo(gx,p.y+p.l);ctx.stroke()}
 var x=L.rx+Math.sin(t*.5)*6+RK.noise(t*30)*.6,y=L.ry+Math.sin(t*.8)*5,a=Math.sin(t*.5)*.016;var n=RK.nozzle(x,y,L.rh,a),fw=L.rh*.11,fl=L.rh*.95;
 acc+=dt*(L.m?26:38);while(acc>1){acc--;trail.push({x:n.x+RK.rand(-.3,.3)*fw,y:n.y+fl*RK.rand(.5,.85),vx:RK.rand(-20,20)*s,r:RK.rand(10,18)*s,g:RK.rand(24,40)*s,life:0,max:RK.rand(1.8,2.8)})}
 RK.compact(trail,function(p){p.life+=dt;if(p.life>p.max)return false;p.x+=p.vx*dt;p.y+=layers[1].sp*1.6*dt;p.r+=p.g*dt});
 for(i=0;i<trail.length;i++){p=trail[i];var q=p.life/p.max;ctx.globalAlpha=Math.min(1,p.life/.2)*Math.pow(1-q,1.5)*.7;ctx.drawImage(tp,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}ctx.globalAlpha=1;
 RK.flame(ctx,n.x,n.y-2*s,a,fw,fl,t,FL);
 if(spr){og.setTransform(1,0,0,1,0,0);og.globalCompositeOperation='source-over';og.clearRect(0,0,oc.width,oc.height);og.drawImage(spr,0,0);og.globalCompositeOperation='source-atop';var cyc=(t*.32)%1.7-.35,Wd=oc.width,Hd=oc.height;var sw=og.createLinearGradient(Wd*(cyc-.3),Hd*(cyc-.3)*.35,Wd*(cyc+.3),Hd*(cyc+.3)*.35);sw.addColorStop(0,'rgba(255,255,255,0)');sw.addColorStop(.5,'rgba(255,255,255,.6)');sw.addColorStop(1,'rgba(255,255,255,0)');og.fillStyle=sw;og.fillRect(0,0,Wd,Hd);var rim=og.createLinearGradient(Wd*.62,0,Wd,0);rim.addColorStop(0,'rgba(255,190,120,0)');rim.addColorStop(1,'rgba(255,190,120,.28)');og.fillStyle=rim;og.fillRect(0,0,Wd,Hd);RK.drawRocket(ctx,oc,x,y,a)}
 var ly3=layers[2];ctx.globalAlpha=ly3.al;for(i=0;i<ly3.a.length;i++){p=ly3.a[i];p.y+=ly3.sp*dt;if(p.y>H+10){p.y=-p.c.h-Math.random()*400;p.x=Math.random()}ctx.drawImage(p.c,p.x*(W+p.c.w)-p.c.w,p.y,p.c.w,p.c.h)}ctx.globalAlpha=1}});
})();