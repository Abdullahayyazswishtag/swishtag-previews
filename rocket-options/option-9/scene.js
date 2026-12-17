(function(){
var cv=document.getElementById('scene'),img,spr,L,W,H,dpr,layers=[],stars=[],alt=0,hold=K6.hold(document.getElementById('ctrl')),bo=new RK.Spring(0,10,5),rx=new RK.Spring(0,14,6.5),bank=new RK.Spring(0,28,9),topHold=0,fade=0;
var PAL={nose:['#6a707b','#2b2e34','#121315'],fin:['#f6f7fa','#d4d8e0','#959cab'],tip:'#c2ff02',band:'#c2ff02',ring:'#202124'};
var K=[[0,'#cfe0ff','#e3ecff','#fff0e4'],[.45,'#7fa7ef','#b8ccf6','#e9eefc'],[.75,'#3f4392','#7c79c8','#efc8c2'],[1,'#1b1e4a','#4a4999','#e8b8b8']];
var fill=document.getElementById('altfill'),dot=document.getElementById('altdot');
var aura=RK.glow(80,[[0,'rgba(236,255,150,.65)'],[.4,'rgba(194,255,2,.25)'],[1,'rgba(194,255,2,0)']]);
RK.rocket(PAL,function(i){img=i;if(L)spr=RK.raster(img,L.rh)});
function sky(a){for(var i=0;i<K.length-1;i++){if(a<=K[i+1][0]){var t=(a-K[i][0])/(K[i+1][0]-K[i][0]);return [K6.lerpHex(K[i][1],K[i+1][1],t),K6.lerpHex(K[i][2],K[i+1][2],t),K6.lerpHex(K[i][3],K[i+1][3],t)]}}return [K[3][1],K[3][2],K[3][3]]}
function mk(n,w,h,al,sp,par){var a=[];for(var i=0;i<n;i++){var c=RK.cloud(w*RK.rand(.8,1.2),h*RK.rand(.8,1.2),'rgba(255,255,255,1)','rgba(222,222,244,1)','rgba(190,190,232,.4)');a.push({c:c,x:Math.random(),y:Math.random()*(H+c.h)-c.h})}return{a:a,al:al,sp:sp,par:par}}
RK.run(cv,{resize:function(c,w,h,d){W=w;H=h;dpr=d;L=RK.layout(w,h);if(img)spr=RK.raster(img,L.rh);rx.x=rx.t=L.rx;var k=L.m?.6:1;layers=[mk(6,190*k,70*k,.6,40,.05),mk(4,320*k,120*k,.85,95,.14),mk(2,460*k,170*k,.9,190,.3)];stars=[];for(var i=0;i<140;i++)stars.push([Math.random(),Math.random(),Math.random()*1.2+.4,Math.random()*6])},
frame:function(ctx,dt,t){if(!L)return;var s=L.s,i,j,p;
 bo.t=hold.on?1:0;bo.step(dt);var b=RK.clamp(bo.x,0,1.2);K6.meter(b);
 if(alt<1){alt=Math.min(1,alt+dt*(.016+.11*b))}else{topHold+=dt;if(topHold>5){fade+=dt*1.5;if(fade>=1){alt=0;topHold=0}}}if(alt<.5&&fade>0)fade=Math.max(0,fade-dt*1.5);
 if(fill){fill.style.height=(alt*100).toFixed(1)+'%';dot.style.bottom=(alt*100).toFixed(1)+'%'}
 var cs=sky(alt),g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,cs[0]);g.addColorStop(.55,cs[1]);g.addColorStop(1,cs[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 var sa=K6.smooth(.5,.95,alt);if(sa>0){ctx.fillStyle='#ffffff';for(i=0;i<stars.length;i++){var st=stars[i];ctx.globalAlpha=sa*(.35+.45*Math.sin(t*1.6+st[3]));ctx.beginPath();ctx.arc(st[0]*W,st[1]*H*.8,st[2],0,6.2832);ctx.fill()}ctx.globalAlpha=1}
 var hz=K6.smooth(.55,1,alt);if(hz>0){var R=W*1.6,cy=H+R-H*.12*hz;var hg=ctx.createRadialGradient(W*.7,cy,R*.985,W*.7,cy,R*1.06);hg.addColorStop(0,'rgba(140,200,255,'+(.0).toFixed(3)+')');hg.addColorStop(.25,'rgba(150,210,255,'+(.55*hz).toFixed(3)+')');hg.addColorStop(.6,'rgba(200,190,255,'+(.2*hz).toFixed(3)+')');hg.addColorStop(1,'rgba(200,190,255,0)');ctx.fillStyle=hg;ctx.fillRect(0,0,W,H)}
 var act=RK.ptrActive(2600),bx=L.rx;rx.t=act?RK.clamp(bx+RK.ptr.x*W*.18,L.m?W*.25:W*.56,L.m?W*.75:W*.9):bx+Math.sin(t*.4)*W*(L.m?.1:.05);rx.step(dt);bank.t=RK.clamp(rx.v*.0015,-.45,.45);bank.step(dt);
 var cl=1-K6.smooth(.25,.7,alt),spd=(1+2.6*b);
 for(j=0;j<3;j++){var ly=layers[j];ctx.globalAlpha=ly.al*cl;for(i=0;i<ly.a.length;i++){p=ly.a[i];p.y+=ly.sp*spd*dt*(L.m?.7:1);if(p.y>H+10){p.y=-p.c.h-Math.random()*120;p.x=Math.random()}if(cl>0.01&&j<2)ctx.drawImage(p.c,p.x*(W+p.c.w)-p.c.w-(rx.x-bx)*ly.par,p.y,p.c.w,p.c.h)}}ctx.globalAlpha=1;
 var x=rx.x,y=L.ry-b*20*s+Math.sin(t*1.1)*4,a=bank.x,sc=1-.14*Math.min(1,Math.abs(a)/.45);
 var n=RK.nozzle(x,y,L.rh,a),fw=L.rh*.11*sc,fl=L.rh*(.8+.7*b)*(1+.06*Math.sin(t*14));
 var az=L.rh*(.4+.35*b);ctx.globalAlpha=.6+.4*b;ctx.drawImage(aura,n.x-az,n.y-az*.5,az*2,az*2);ctx.globalAlpha=1;
 RK.flame(ctx,n.x,n.y-2*s,a,fw,fl,t,{diamonds:b>.4?4:2});
 ctx.save();ctx.translate(x,y);ctx.rotate(a);var va=(.25+.55*b)*(1-alt*.55);var bw=L.rh*.2;ctx.lineCap='round';
 for(i=0;i<8;i++){var sd=i%2?1:-1,k2=(i>>1);var x0=sd*bw*.18,y0=-L.rh*.42+k2*L.rh*.04,x1=sd*(bw*.55+k2*10*s),x2=sd*(bw*.75+k2*22*s),y2=L.rh*(.45+k2*.08);
  ctx.setLineDash([L.rh*.09,L.rh*.11]);ctx.lineDashOffset=-t*L.rh*(1.2+2.4*b)-i*13;ctx.strokeStyle='rgba(255,255,255,'+(va*(1-k2*.18)).toFixed(3)+')';ctx.lineWidth=(1.6-k2*.25)*Math.max(.7,s);ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x1,y0+L.rh*.2,x2,y2);ctx.stroke()}ctx.setLineDash([]);ctx.restore();
 if(spr)RK.drawRocket(ctx,spr,x,y,a,sc);
 var ly3=layers[2];if(cl>.01){ctx.globalAlpha=ly3.al*cl;for(i=0;i<ly3.a.length;i++){p=ly3.a[i];ctx.drawImage(p.c,p.x*(W+p.c.w)-p.c.w-(rx.x-bx)*ly3.par,p.y,p.c.w,p.c.h)}ctx.globalAlpha=1}
 if(fade>0){ctx.fillStyle='rgba(236,242,255,'+Math.min(1,fade).toFixed(3)+')';ctx.fillRect(0,0,W,H)}}});
})();