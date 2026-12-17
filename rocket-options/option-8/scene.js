(function(){
var cv=document.getElementById('scene'),img,spr,L,W,H,dpr,smoke=[],vent=[],stars=[],T=0,gOff=0,acc=0,accV=0,fadeIn=0,clouds=[];
var PAL={nose:['#6a707b','#2b2e34','#121315'],fin:['#f6f7fa','#d4d8e0','#959cab'],tip:'#202124',band:'#c2ff02',ring:'#c2ff02'};
var smk=[RK.puff('rgba(255,255,255,1)','rgba(196,190,222,1)'),RK.puff('rgba(255,252,248,1)','rgba(214,204,222,1)'),RK.puff('rgba(255,244,230,1)','rgba(232,196,178,1)')];
var vp=RK.puff('rgba(255,255,255,1)','rgba(230,234,246,1)');
var FL={diamonds:5,plume:[[0,'rgba(255,250,225,1)'],[.22,'rgba(255,196,96,.9)'],[.55,'rgba(194,255,2,.6)'],[1,'rgba(194,255,2,0)']],glow:'rgba(255,200,110,.25)'};
RK.rocket(PAL,function(i){img=i;if(L)spr=RK.raster(img,L.rh)});
function reset(){T=0;gOff=0;smoke=[];vent=[];fadeIn=1}
document.getElementById('replay').addEventListener('click',reset);
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);if(img)spr=RK.raster(img,L.rh);clouds=[];var k=L.m?.6:1;for(var i=0;i<5;i++){var cc=RK.cloud(RK.rand(220,340)*k,RK.rand(80,120)*k,'rgba(255,255,255,1)','rgba(220,214,240,1)','rgba(196,188,232,.4)');clouds.push({c:cc,x:Math.random(),y:Math.random()*H*.6})}stars=[];for(var j=0;j<80;j++)stars.push([Math.random(),Math.random(),Math.random()*1.1+.4,Math.random()*6])},
frame:function(ctx,dt,t){ctx.clearRect(0,0,W,H);if(!L)return;var s=L.s,i,p;T+=dt;if(T>16.2)reset();
 var padTop=H-(L.m?96:H*.15),padY=padTop-L.rh*.49-2,cruY=L.ry;
 var lift=RK.ease.inn(RK.clamp((T-4.4)/3.2,0,1)),climb=RK.ease.inOut(RK.clamp((T-4.4)/5.5,0,1));
 var speed=(RK.clamp((T-4.4)/2.5,0,1)*(T<9.5?420:420*Math.max(.25,1-(T-9.5)/2)))*s*(L.m?.8:1.2);gOff+=speed*dt;
 var hi=K6.smooth(7,11,T);
 if(hi>0){ctx.fillStyle='#8a86c8';for(i=0;i<stars.length;i++){var st=stars[i];st[1]=(st[1]+speed*dt/H*.05)%1;ctx.globalAlpha=hi*(.2+.25*Math.sin(t*1.5+st[3]));ctx.beginPath();ctx.arc(st[0]*W,st[1]*H*.7,st[2],0,6.2832);ctx.fill()}ctx.globalAlpha=1}
 for(i=0;i<clouds.length;i++){p=clouds[i];p.y+=speed*dt*.45;if(p.y>H+20){p.y=-p.c.h-Math.random()*200;p.x=Math.random()}ctx.globalAlpha=.7;ctx.drawImage(p.c,p.x*(W+p.c.w)-p.c.w,p.y,p.c.w,p.c.h)}ctx.globalAlpha=1;
 var shake=T>2.6&&T<6.5?(T<4.4?RK.clamp((T-2.6)/1.2,0,1):1-RK.clamp((T-4.4)/2.1,0,1))*3.2:0;
 ctx.save();ctx.translate(RK.noise(t*44)*shake,RK.noise(t*47+9)*shake);
 var gy=padTop+gOff;
 var x=L.rx,y=RK.lerp(padY,cruY,climb)-lift*0+ (T>10?Math.sin((T-10)*.9)*5:0);if(T>4.4){y=RK.lerp(padY,cruY,climb)}
 var a=T>4.4?RK.noise(t*2+3)*.012:0,n=RK.nozzle(x,y,L.rh,a),fw=L.rh*.12;
 var ign=K6.smooth(2.4,3.2,T),fl=L.rh*(.18+.95*ign+.25*K6.smooth(4,5,T))*(1+.05*Math.sin(t*25));
 if(gy<H+260){var tw=L.rh*.1,tx=x-L.rh*.42,th=L.rh*1.12;ctx.strokeStyle='#3a3d45';ctx.lineWidth=2.2*s+.6;ctx.beginPath();ctx.moveTo(tx-tw/2,gy);ctx.lineTo(tx-tw/2,gy-th);ctx.moveTo(tx+tw/2,gy);ctx.lineTo(tx+tw/2,gy-th);ctx.stroke();ctx.lineWidth=1.1*s+.4;ctx.beginPath();for(var k=0;k<th-tw*.99;k+=tw){ctx.moveTo(tx-tw/2,gy-k);ctx.lineTo(tx+tw/2,gy-k-tw);ctx.moveTo(tx+tw/2,gy-k);ctx.lineTo(tx-tw/2,gy-k-tw)}ctx.stroke();
  var arm=1-K6.smooth(1.2,2.4,T);ctx.lineWidth=5*s+1;ctx.strokeStyle='#2b2e34';ctx.beginPath();var ay=gy-th*.62,ax=tx+tw/2;ctx.moveTo(ax,ay);var ang=-(1-arm)*1.1;ctx.lineTo(ax+Math.cos(ang)*L.rh*.27,ay+Math.sin(ang)*L.rh*.27);ctx.stroke();
  ctx.fillStyle='#c2ff02';ctx.beginPath();ctx.arc(tx,gy-th-6*s,3.5*s+1,0,6.2832);ctx.fill();
  var pg=ctx.createLinearGradient(0,gy,0,gy+40*s);pg.addColorStop(0,'#5b5f69');pg.addColorStop(1,'#2a2c31');ctx.fillStyle=pg;ctx.beginPath();ctx.moveTo(x-L.rh*.62,gy);ctx.lineTo(x+L.rh*.62,gy);ctx.lineTo(x+L.rh*.72,gy+44*s);ctx.lineTo(x-L.rh*.72,gy+44*s);ctx.closePath();ctx.fill();ctx.fillStyle='#c2ff02';ctx.fillRect(x-L.rh*.62,gy-2,L.rh*1.24,3);
  ctx.fillStyle='#e8e4f6';ctx.fillRect(0,gy+44*s,W,H);
  if(ign>0){var tg=ctx.createRadialGradient(x,gy,0,x,gy,L.rh*.9);tg.addColorStop(0,'rgba(255,220,150,'+(.7*ign).toFixed(3)+')');tg.addColorStop(1,'rgba(255,220,150,0)');ctx.fillStyle=tg;ctx.fillRect(x-L.rh,gy-L.rh,L.rh*2,L.rh*2)}}
 if(T<4.6){accV+=dt*(L.m?14:22);while(accV>1){accV--;var sd=Math.random()<.5?-1:1;vent.push({x:x+sd*L.rh*.08,y:y+RK.rand(-.2,.25)*L.rh,vx:sd*RK.rand(8,30)*s,vy:RK.rand(20,60)*s,r:RK.rand(6,12)*s,g:RK.rand(10,22)*s,life:0,max:RK.rand(1.6,2.6)})}}
 RK.compact(vent,function(p){p.life+=dt;if(p.life>p.max)return false;p.x+=p.vx*dt;p.y+=p.vy*dt+speed*dt;p.vy+=30*s*dt;p.r+=p.g*dt});
 for(i=0;i<vent.length;i++){p=vent[i];var q=p.life/p.max;ctx.globalAlpha=Math.sin(q*Math.PI)*.45;ctx.drawImage(vp,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}ctx.globalAlpha=1;
 var rate=T<2.4?10:T<4.4?70:T<7?48:26;acc+=dt*rate*(L.m?.6:1);
 while(acc>1){acc--;var base=gy<H+60&&T<7.5;if(base){var dir=Math.random()<.5?-1:1;smoke.push({x:x+dir*RK.rand(.2,.6)*L.rh*.6,y:gy-RK.rand(0,20)*s,vx:dir*RK.rand(150,520)*s*(T<2.4?.3:1),vy:-RK.rand(10,60)*s,r:RK.rand(22,40)*s,g:RK.rand(40,90)*s,life:0,max:RK.rand(3.2,4.6),sp:smk[(Math.random()*3)|0],k:Math.random()*99})}else{var dd=RK.rand(.6,1)*fl;smoke.push({x:n.x+RK.rand(-6,6)*s,y:n.y+dd,vx:RK.rand(-40,40)*s,vy:RK.rand(40,120)*s,r:RK.rand(16,26)*s,g:RK.rand(30,56)*s,life:0,max:RK.rand(2.4,3.6),sp:smk[(Math.random()*3)|0],k:Math.random()*99})}}
 RK.compact(smoke,function(p){p.life+=dt;if(p.life>p.max||p.y-p.r>H+60)return false;p.vx*=Math.pow(.42,dt);p.vy*=Math.pow(.5,dt);p.vy-=14*s*dt;p.x+=p.vx*dt+RK.noise(p.life+p.k)*14*s*dt;p.y+=p.vy*dt+speed*dt;p.r+=p.g*dt*(1-.5*p.life/p.max)});
 if(ign>.05)RK.flame(ctx,n.x,n.y-2*s,a,fw*(.7+.3*ign),fl,t,FL);
 for(i=0;i<smoke.length;i++){p=smoke[i];var q2=p.life/p.max;ctx.globalAlpha=Math.min(1,p.life/.25)*Math.pow(1-q2,1.25)*.92;ctx.drawImage(p.sp,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}ctx.globalAlpha=1;
 if(spr)RK.drawRocket(ctx,spr,x,y,a);
 ctx.restore();
 var wf=Math.max(fadeIn,RK.clamp((T-15.5)/.7,0,1));if(fadeIn>0)fadeIn=Math.max(0,fadeIn-dt*1.6);if(wf>0){ctx.fillStyle='rgba(246,247,255,'+wf.toFixed(3)+')';ctx.fillRect(0,0,W,H)}}});
})();