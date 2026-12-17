(function(){
var cv=document.getElementById('scene'),img,spr,L,W,H,dpr,streaks=[],puffs=[],rings=[],cstreak=[],hold=K6.hold(document.getElementById('ctrl')),sp=new RK.Spring(.25,9,4.2),lastSup=false,auto=0,boomT=-9,px=new RK.Spring(0,20,7);
var PAL={nose:['#ecff9a','#c2ff02','#7fa800'],fin:['#565b65','#26292e','#111214'],tip:'#c2ff02',band:'#202124',ring:'#c2ff02'};
var vp=RK.puff('rgba(255,255,255,1)','rgba(226,230,246,1)');
var FL={diamonds:4,plume:[[0,'rgba(248,255,214,1)'],[.25,'rgba(194,255,2,.9)'],[.65,'rgba(150,235,60,.42)'],[1,'rgba(150,235,60,0)']],glow:'rgba(178,240,0,.3)',core:'rgba(250,255,230,.95)'};
var plasma=RK.glow(80,[[0,'rgba(230,255,140,.7)'],[.35,'rgba(194,255,2,.3)'],[1,'rgba(194,255,2,0)']]);
RK.rocket(PAL,function(i){img=i;if(L)spr=RK.raster(img,L.rh)});
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);if(img)spr=RK.raster(img,L.rh);streaks=[];for(var i=0;i<70;i++)streaks.push({x:Math.random(),y:Math.random()*H,l:RK.rand(.5,1.5),v:RK.rand(.7,1.3),a:RK.rand(.25,.7)});cstreak=[];for(i=0;i<9;i++)cstreak.push({x:Math.random(),y:Math.random()*H,w:RK.rand(60,140),h:RK.rand(30,60),v:RK.rand(.6,1.2)})},
frame:function(ctx,dt,t){ctx.clearRect(0,0,W,H);if(!L)return;var s=L.s,i,p;
 var near=RK.ptrActive(800)&&Math.abs((RK.ptr.x+1)/2*innerWidth-L.rx)<L.rh*.4&&Math.abs((RK.ptr.y+1)/2*innerHeight-L.ry)<L.rh*.55;
 auto+=dt;var autoOn=(auto%8)>5.6&&(auto%8)<7;
 sp.t=hold.on||near||autoOn?1.05:.22;sp.step(dt);var v=RK.clamp(sp.x,0,1.15);K6.meter(v);
 if(v>.82&&!lastSup){boomT=t;rings.push({t:0});var cyb=L.ry-L.rh*.05;for(var k=0;k<70;k++){var th=Math.random()*6.2832,u=Math.random();puffs.push({th:th,u:u,life:0,max:RK.rand(.9,1.5),r:RK.rand(10,20)*s,ox:0,oy:0})}}lastSup=v>.82;if(v<.6)lastSup=false;
 px.t=RK.ptr.x;px.step(dt);
 var spd=(500+2600*v)*(L.m?.6:1);
 for(i=0;i<cstreak.length;i++){p=cstreak[i];p.y+=spd*.35*p.v*dt;if(p.y>H+200){p.y=-300;p.x=Math.random()}ctx.globalAlpha=.55;var st=1+v*3.5;ctx.drawImage(vp,p.x*W-p.w/2,p.y,p.w,p.h*st)}ctx.globalAlpha=1;
 ctx.lineCap='round';for(i=0;i<streaks.length;i++){p=streaks[i];p.y+=spd*p.v*dt;var len=(30+260*v*v)*p.l;if(p.y>H+len){p.y=-len-Math.random()*200;p.x=Math.random()}var gx=p.x*W;var lg=ctx.createLinearGradient(0,p.y,0,p.y+len);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(1,i%5===0?'rgba(178,240,0,'+(p.a*.8).toFixed(3)+')':'rgba(255,255,255,'+p.a.toFixed(3)+')');ctx.strokeStyle=lg;ctx.lineWidth=1.2+v;ctx.beginPath();ctx.moveTo(gx,p.y);ctx.lineTo(gx,p.y+len);ctx.stroke()}
 var bs=Math.max(0,1-(t-boomT)/.6)*4;
 var x=L.rx+px.x*14+RK.noise(t*30)*(.6+v*1.6)+RK.noise(t*50)*bs,y=L.ry-(v-.22)*30*s*2+Math.sin(t*1.3)*4+RK.noise(t*53+5)*bs,a=RK.noise(t*1.7+2)*.02+px.x*.03;
 var n=RK.nozzle(x,y,L.rh,a),fw=L.rh*.12,fl=L.rh*(.55+1.15*v)*(1+.05*Math.sin(t*22));
 var pz=L.rh*(.45+.5*v);ctx.globalAlpha=.55+.45*v;ctx.drawImage(plasma,n.x-pz,n.y-pz*.45,pz*2,pz*2);ctx.globalAlpha=1;
 RK.flame(ctx,n.x,n.y-2*s,a,fw,fl,t,FL);
 if(spr)RK.drawRocket(ctx,spr,x,y,a);
 RK.compact(rings,function(r){r.t+=dt;return r.t<1});for(i=0;i<rings.length;i++){var r=rings[i],e=RK.ease.out(r.t);ctx.globalAlpha=(1-r.t)*.8;ctx.strokeStyle=i%2?'#c2ff02':'#ffffff';ctx.lineWidth=Math.max(1,7*(1-e))*s+.5;ctx.beginPath();ctx.ellipse(x,y-L.rh*.02+e*L.rh*.25,L.rh*(.15+e*1.3),L.rh*(.05+e*.36),a,0,6.2832);ctx.stroke()}ctx.globalAlpha=1;
 var cone=Math.max(0,1-(t-boomT)/1.4);if(cone>0){var cy=y-L.rh*.08,R0=L.rh*.13,R1=L.rh*.62,Ln=L.rh*.55;ctx.save();ctx.translate(x,cy);ctx.rotate(a);
  var cg=ctx.createLinearGradient(0,0,0,Ln);cg.addColorStop(0,'rgba(255,255,255,'+(.85*cone).toFixed(3)+')');cg.addColorStop(.6,'rgba(240,244,255,'+(.4*cone).toFixed(3)+')');cg.addColorStop(1,'rgba(240,244,255,0)');ctx.fillStyle=cg;var fr=1+(1-cone)*.35;
  ctx.beginPath();ctx.moveTo(-R0,0);ctx.quadraticCurveTo(-R1*.7*fr,Ln*.35,-R1*fr,Ln);ctx.ellipse(0,Ln,R1*fr,R1*.26*fr,0,Math.PI,0,true);ctx.quadraticCurveTo(R1*.7*fr,Ln*.35,R0,0);ctx.ellipse(0,0,R0,R0*.28,0,0,Math.PI,true);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,'+(.9*cone).toFixed(3)+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,R0*1.05,R0*.3,0,0,6.2832);ctx.stroke();
  for(i=0;i<puffs.length;i++){p=puffs[i];p.life+=dt;var q=p.life/p.max;if(q>=1)continue;var rr=(R0+(R1-R0)*p.u)*fr,px2=Math.cos(p.th)*rr,py2=p.u*Ln+Math.sin(p.th)*rr*.26+q*Ln*.4;var fa=(.55+.45*Math.sin(p.th))*(1-q);ctx.globalAlpha=fa*.8;var pr=p.r*(1+q*1.4);ctx.drawImage(vp,px2-pr,py2-pr,pr*2,pr*2)}ctx.globalAlpha=1;ctx.restore()}else puffs=[];}});
})();