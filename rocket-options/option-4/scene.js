(function(){
var cv=document.getElementById('scene'),img,spr,L,W,H,dpr,ground,clouds=[],stars=[],smoke=[],rings=[],T=0,gOff=0,acc=0,fadeIn=0,ringsDone=0;
var smk=[RK.puff('rgba(255,255,255,1)','rgba(214,208,238,1)'),RK.puff('rgba(255,247,238,1)','rgba(238,204,192,1)')];
var FL={diamonds:0};
RK.rocket('live',function(i){img=i;if(L)spr=RK.raster(img,L.rh)});
function reset(){T=0;gOff=0;smoke=[];rings=[];ringsDone=0;fadeIn=1}
document.getElementById('replay').addEventListener('click',reset);
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);if(img)spr=RK.raster(img,L.rh);var bw=Math.max(W,1100)*1.3;ground=RK.bank(bw,L.m?200:Math.max(240,H*.3),'rgba(255,255,255,1)','rgba(222,212,240,1)','rgba(196,186,228,.45)');
 clouds=[];var k=L.m?.6:1;for(var i=0;i<5;i++){var cc=RK.cloud(RK.rand(220,340)*k,RK.rand(80,120)*k,'rgba(255,255,255,1)','rgba(218,212,240,1)','rgba(196,188,232,.4)');clouds.push({c:cc,x:Math.random(),y:Math.random()*H})}
 stars=[];for(var j=0;j<110;j++)stars.push([Math.random(),Math.random(),Math.random()*1.2+.4,Math.random()*6])},
frame:function(ctx,dt,t){ctx.clearRect(0,0,W,H);if(!L)return;var s=L.s,i,p;T+=dt;if(T>15.8)reset();
 var padY=L.m?H-150-L.rh*.5:H*.6,cruY=L.ry;
 var rise=RK.ease.inOut(RK.clamp((T-1.9)/2.3,0,1)),fall=RK.ease.inOut(RK.clamp((T-4.2)/2.8,0,1)),exit=RK.ease.inn(RK.clamp((T-14.4)/1,0,1));
 var speed=(rise*(70+520*(1-fall))+exit*900)*s*(L.m?.8:1.15);gOff+=speed*dt;
 var night=RK.clamp((T-5)/3,0,1)*(1-exit*.6);
 if(night>0){var sk=ctx.createLinearGradient(0,0,0,H*.75);sk.addColorStop(0,'rgba(160,150,226,'+(.28*night).toFixed(3)+')');sk.addColorStop(1,'rgba(160,150,226,0)');ctx.fillStyle=sk;ctx.fillRect(0,0,W,H*.75);ctx.fillStyle='#7d77c4';for(i=0;i<stars.length;i++){var st=stars[i];st[1]=(st[1]+speed*dt/H*.06)%1;ctx.globalAlpha=night*(.25+.3*Math.sin(t*1.6+st[3]));ctx.beginPath();ctx.arc(st[0]*W,st[1]*H,st[2],0,6.2832);ctx.fill()}ctx.globalAlpha=1}
 if(T>4){for(i=0;i<clouds.length;i++){p=clouds[i];p.y+=speed*dt*.5;if(p.y>H+20){p.y=-p.c.h-Math.random()*200;p.x=Math.random()}ctx.globalAlpha=.75*RK.clamp((T-4)/1.5,0,1);ctx.drawImage(p.c,p.x*(W+p.c.w)-p.c.w,p.y,p.c.w,p.c.h)}ctx.globalAlpha=1}
 var gy=H-ground.h+10+gOff;if(gy<H+20)RK.tile(ctx,ground,t*5,gy,W);
 var rum=T<2.2?RK.clamp(T/1.7,0,1)*2.2:T<5?1.4*(1-RK.clamp((T-2.2)/2.8,0,1))+.3:.3;
 var x=L.rx+RK.noise(t*40)*rum,y=RK.lerp(padY,cruY,RK.ease.inOut(RK.clamp((T-1.9)/3.6,0,1)))+RK.noise(t*43+20)*rum-exit*H*1.1;if(T>6)y+=Math.sin((T-6)*.9)*6;var a=RK.noise(t*2+3)*.01;
 var n=RK.nozzle(x,y,L.rh,a),fw=L.rh*.115;
 var fl=T<1.7?L.rh*(.12+.4*RK.ease.out(T/1.7)):T<5?L.rh*(1.25+.1*Math.sin(t*20)):L.rh*(.95+.08*Math.sin(t*2));fl*=1+exit*.6;
 FL.diamonds=T>5.2?4:0;FL.flick=T<1.7?1.8:1;
 var rate=T<1.9?70:T<5?55:T<14.4?26:40;acc+=dt*rate*(L.m?.65:1);
 while(acc>1){acc--;if(T<2.4){var dir=Math.random()<.5?-1:1;smoke.push({x:n.x+RK.rand(-8,8)*s,y:n.y+fl*.8,vx:dir*RK.rand(120,420)*s,vy:RK.rand(-30,40)*s,r:RK.rand(18,34)*s,g:RK.rand(40,80)*s,life:0,max:RK.rand(3,4.6),sp:smk[(Math.random()*2)|0],k:Math.random()*99})}else{var dd=RK.rand(.6,1)*fl;smoke.push({x:n.x-Math.sin(a)*dd+RK.rand(-6,6)*s,y:n.y+Math.cos(a)*dd,vx:RK.rand(-50,50)*s,vy:RK.rand(60,160)*s,r:RK.rand(16,28)*s,g:RK.rand(36,64)*s,life:0,max:RK.rand(2.6,4),sp:smk[(Math.random()*2)|0],k:Math.random()*99})}}
 RK.compact(smoke,function(p){p.life+=dt;if(p.life>p.max||p.y-p.r>H+40)return false;p.vx*=Math.pow(.45,dt);p.vy*=Math.pow(.4,dt);p.x+=p.vx*dt+RK.noise(p.life+p.k)*14*s*dt;p.y+=p.vy*dt+speed*dt;p.r+=p.g*dt*(1-.5*p.life/p.max)});
 for(i=0;i<smoke.length;i++){p=smoke[i];var q=p.life/p.max;ctx.globalAlpha=Math.min(1,p.life/.25)*Math.pow(1-q,1.3)*.85;ctx.drawImage(p.sp,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}ctx.globalAlpha=1;
 var rt=[1.7,1.95,2.2];while(ringsDone<3&&T>=rt[ringsDone]){rings.push({x:n.x,y:n.y+fl*.35,t:0});ringsDone++}
 RK.compact(rings,function(r){r.t+=dt;r.y+=speed*dt;return r.t<1.4});
 for(i=0;i<rings.length;i++){var r=rings[i],e=RK.ease.out(r.t/1.4),R=e*Math.max(W,700)*.42;ctx.globalAlpha=(1-r.t/1.4)*.9;ctx.strokeStyle=i%2?'rgba(255,255,255,1)':'rgba(170,230,0,1)';ctx.lineWidth=Math.max(1,9*(1-e))*s;ctx.beginPath();ctx.ellipse(r.x,r.y,R,R*.3,0,0,6.2832);ctx.stroke()}ctx.globalAlpha=1;
 var fla=T>1.55&&T<2.4?Math.sin((T-1.55)/.85*Math.PI):0;if(fla>0){var fg=ctx.createRadialGradient(n.x,n.y+fl*.3,0,n.x,n.y+fl*.3,L.rh*1.4);fg.addColorStop(0,'rgba(255,252,236,'+(.9*fla).toFixed(3)+')');fg.addColorStop(.4,'rgba(220,255,120,'+(.35*fla).toFixed(3)+')');fg.addColorStop(1,'rgba(220,255,120,0)');ctx.fillStyle=fg;ctx.fillRect(0,0,W,H)}
 RK.flame(ctx,n.x,n.y-2*s,a,fw*(T<1.7?.8:1),fl,t,FL);
 if(spr)RK.drawRocket(ctx,spr,x,y,a);
 var wf=Math.max(fadeIn,RK.clamp((T-15.1)/.7,0,1));if(fadeIn>0)fadeIn=Math.max(0,fadeIn-dt*1.6);if(wf>0){ctx.fillStyle='rgba(248,248,255,'+wf.toFixed(3)+')';ctx.fillRect(0,0,W,H)}}});
})();