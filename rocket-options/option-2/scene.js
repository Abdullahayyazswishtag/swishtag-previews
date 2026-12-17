(function(){
var cv=document.getElementById('scene'),img,spr,L,W,H,dpr,layers=[],stars=[],hist=[],ions=[],lines=[],lt=-1,accI=0;
var ion=RK.glow(8,[[0,'rgba(250,255,220,1)'],[.35,'rgba(178,240,0,.9)'],[1,'rgba(160,230,0,0)']]);
var rx=new RK.Spring(0,14,6.2),ry=new RK.Spring(0,14,6.2),bank=new RK.Spring(0,30,9);
var FL={plume:[[0,'rgba(244,255,200,.97)'],[.3,'rgba(194,255,2,.85)'],[.7,'rgba(120,226,206,.4)'],[1,'rgba(120,226,206,0)']],glow:'rgba(178,240,0,.3)',core:'rgba(250,255,225,.95)'};
RK.rocket('graphite',function(i){img=i;if(L)spr=RK.raster(img,L.rh)});
document.getElementById('replay').addEventListener('click',function(){lt=0});
setTimeout(function(){if(lt<0)lt=0},900);
function mk(n,w,h,al,sp,par,sh){var a=[];for(var i=0;i<n;i++){var c=RK.cloud(w*RK.rand(.8,1.2),h*RK.rand(.8,1.2),'rgba(255,255,255,1)','rgba(224,222,246,1)',sh);a.push({c:c,x:Math.random(),y:Math.random()*(H+c.h)-c.h})}return{a:a,al:al,sp:sp,par:par}}
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);if(img)spr=RK.raster(img,L.rh);rx.x=rx.t=L.rx;ry.x=ry.t=L.ry;var k=L.m?.6:1;
 layers=[mk(6,170*k,62*k,.5,22,.05,'rgba(200,196,236,.35)'),mk(5,280*k,104*k,.78,52,.12,'rgba(196,190,234,.4)'),mk(3,440*k,160*k,.92,110,.26,'rgba(190,184,230,.45)')];
 stars=[];for(var i=0;i<80;i++)stars.push([Math.random(),Math.random(),Math.random()*1.1+.4,Math.random()*6]);hist=[]},
frame:function(ctx,dt,t){ctx.clearRect(0,0,W,H);if(!L)return;var s=L.s,i,j,p;
 var off=0,boost=1,fm=1,shake=0;
 if(lt>=0){lt+=dt;if(lt<.45){off=Math.sin(lt/.45*Math.PI)*16*s;fm=.7}else if(lt<1.35){var e=(lt-.45)/.9;off=-RK.ease.inn(e)*H*.95;boost=1+6*e;fm=1.4+1.2*e;shake=1-e}else if(lt<3.2){var e2=(lt-1.35)/1.85;if(hist.length&&lt-dt<1.35)hist=[];off=H*.8*(1-RK.ease.out(e2));boost=1+5*(1-e2);fm=1+.8*(1-e2)}else lt=-1}
 var act=RK.ptrActive(2600),bx=L.rx,by=L.ry;
 if(act){rx.t=RK.clamp(bx+RK.ptr.x*W*.17,L.m?W*.25:W*.56,L.m?W*.75:W*.9);ry.t=RK.clamp(by+RK.ptr.y*H*.13,L.m?H-L.rh*1.2-200:H*.3,L.m?H-L.rh*.5-230:H*.58)}else{rx.t=bx+Math.sin(t*.45)*W*(L.m?.12:.06)+Math.sin(t*.17)*W*.02;ry.t=by+Math.sin(t*.36+1)*(L.m?18:H*.05)}
 rx.step(dt);ry.step(dt);bank.t=RK.clamp(rx.v*.0016,-.5,.5);bank.step(dt);
 var sx=(Math.random()-.5)*shake*5,sy=(Math.random()-.5)*shake*5;
 ctx.fillStyle='#8f8ad0';for(i=0;i<stars.length;i++){var st=stars[i];st[1]=(st[1]+dt*.004*boost)%1;ctx.globalAlpha=.18+.22*Math.sin(t*1.3+st[3]);ctx.beginPath();ctx.arc(st[0]*W-(rx.x-bx)*.03,st[1]*H,st[2],0,6.2832);ctx.fill()}ctx.globalAlpha=1;
 RK.planet(ctx,W*(L.m?.85:.9)-(rx.x-bx)*.04,H*(L.m?.6:.2),L.m?16:36,.55);
 for(j=0;j<2;j++){var ly=layers[j];ctx.globalAlpha=ly.al;for(i=0;i<ly.a.length;i++){p=ly.a[i];p.y+=ly.sp*boost*dt*(L.m?.7:1);if(p.y>H+10){p.y=-p.c.h-Math.random()*80;p.x=Math.random()}ctx.drawImage(p.c,p.x*(W+p.c.w)-p.c.w-(rx.x-bx)*ly.par,p.y,p.c.w,p.c.h)}}ctx.globalAlpha=1;
 var x=rx.x+sx,y=ry.x+off+sy,a=bank.x,sc=1-.16*Math.min(1,Math.abs(a)/.5);
 var n=RK.nozzle(x,y,L.rh,a),fw=L.rh*.1*sc,fl=L.rh*.75*fm*(1+.08*Math.sin(t*9));
 var drift=layers[1].sp*boost*dt*.9;for(i=0;i<hist.length;i++)hist[i].y+=drift;hist.push({x:n.x,y:n.y+fl*.25});while(hist.length>46)hist.shift();
 ctx.lineCap='round';var pul=1+.18*Math.sin(t*10);for(i=1;i<hist.length;i++){var q=i/hist.length,A=hist[i-1],Bq=hist[i];ctx.strokeStyle='rgba(178,240,0,'+(q*.5).toFixed(3)+')';ctx.lineWidth=fw*q*1.1*pul;ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(Bq.x,Bq.y);ctx.stroke();ctx.strokeStyle='rgba(255,255,240,'+(q*q*.7).toFixed(3)+')';ctx.lineWidth=fw*q*.35;ctx.stroke()}
 accI+=dt*40*Math.min(3,boost);while(accI>1){accI--;ions.push({x:n.x+RK.rand(-.4,.4)*fw,y:n.y+fl*RK.rand(.2,.7),vx:RK.rand(-40,40)*s,vy:RK.rand(40,120)*s,life:0,max:RK.rand(.6,1.4),z:RK.rand(4,8)*s})}
 RK.compact(ions,function(p){p.life+=dt;if(p.life>p.max)return false;p.x+=p.vx*dt;p.y+=(p.vy+layers[1].sp*boost)*dt});
 for(i=0;i<ions.length;i++){p=ions[i];var f=1-p.life/p.max;ctx.globalAlpha=f;ctx.drawImage(ion,p.x-p.z,p.y-p.z,p.z*2,p.z*2)}ctx.globalAlpha=1;
 if(boost>2){if(Math.random()<.6*dt*60)lines.push({x:Math.random()*W,y:-60,l:RK.rand(60,160),v:RK.rand(900,1500)})}
 RK.compact(lines,function(p){p.y+=p.v*dt;return p.y<H+200});ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.5;for(i=0;i<lines.length;i++){p=lines[i];ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x,p.y+p.l);ctx.stroke()}
 RK.flame(ctx,n.x,n.y-2*s,a,fw,fl,t,FL);
 if(spr)RK.drawRocket(ctx,spr,x,y,a,sc);
 var ly3=layers[2];ctx.globalAlpha=ly3.al;for(i=0;i<ly3.a.length;i++){p=ly3.a[i];p.y+=ly3.sp*boost*dt*(L.m?.7:1);if(p.y>H+10){p.y=-p.c.h-Math.random()*240;p.x=Math.random()}ctx.drawImage(p.c,p.x*(W+p.c.w)-p.c.w-(rx.x-bx)*ly3.par,p.y,p.c.w,p.c.h)}ctx.globalAlpha=1}});
})();