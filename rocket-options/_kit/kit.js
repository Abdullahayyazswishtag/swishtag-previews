(function(){
var RK=window.RK={};
RK.clamp=function(v,a,b){return v<a?a:v>b?b:v};
RK.lerp=function(a,b,t){return a+(b-a)*t};
RK.rand=function(a,b){return a+Math.random()*(b-a)};
RK.ease={inOut:function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},out:function(t){return 1-Math.pow(1-t,3)},inn:function(t){return t*t*t}};
var P=[];for(var i=0;i<1024;i++)P.push(Math.random()*2-1);
RK.noise=function(x){var i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return P[i&1023]*(1-u)+P[(i+1)&1023]*u};
RK.Spring=function(v,k,d){this.x=v;this.v=0;this.t=v;this.k=k||60;this.d=d||12};
RK.Spring.prototype.step=function(dt){var h=dt/2;for(var j=0;j<2;j++){var a=this.k*(this.t-this.x)-this.d*this.v;this.v+=a*h;this.x+=this.v*h;}return this.x};
RK.dpr=function(){return Math.min(window.devicePixelRatio||1,2)};
RK.ptr={x:0,y:0,last:-1e9};
addEventListener('pointermove',function(e){RK.ptr.x=e.clientX/innerWidth*2-1;RK.ptr.y=e.clientY/innerHeight*2-1;RK.ptr.last=performance.now()},{passive:true});
RK.ptrActive=function(ms){return performance.now()-RK.ptr.last<(ms||2500)};
RK.layout=function(W,H){var rh;if(W>=900){rh=RK.clamp(H*.46,280,470);return{m:false,rx:RK.clamp(W*.72,560,W-170),ry:H*.44,rh:rh,s:rh/490}}rh=RK.clamp(W*.56,190,240);return{m:true,rx:W*.5,ry:H-(rh*.5+250),rh:rh,s:rh/490}};
RK.PAL={
 live:{nose:['#ffc98a','#f37f2b','#b8501a'],fin:['#ffb766','#ee7426','#b34914'],tip:'#c2ff02',band:'#202124',ring:'#c2ff02'},
 graphite:{nose:['#6a707b','#2b2e34','#121315'],fin:['#565b65','#26292e','#111214'],tip:'#c2ff02',band:'#c2ff02',ring:'#202124'},
 metal:{nose:['#7a808b','#2c2f35','#111214'],fin:['#ffb766','#ee7426','#b34914'],tip:'#c2ff02',band:'#c2ff02',ring:'#202124'},
 luxe:{nose:['#fff0c4','#e6b65e','#b8842e'],fin:['#ffffff','#ebe7f4','#c6c0d6'],tip:'#e6b65e',band:'#202124',ring:'#c2ff02'}
};
RK.rocketSVG=function(p){
 var B='M100 6 C126 40 138 96 138 160 L138 404 C138 420 132 430 122 434 L78 434 C68 430 62 420 62 404 L62 160 C62 96 74 40 100 6 Z';
 function st(o,c,a){return '<stop offset="'+o+'" stop-color="'+c+'"'+(a!=null?' stop-opacity="'+a+'"':'')+'/>'}
 var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 490" width="400" height="980"><defs>'+
 '<linearGradient id="bd" x1="0" x2="1">'+st(0,'#aeb5c2')+st(.16,'#e3e7ee')+st(.36,'#ffffff')+st(.52,'#f6f7fa')+st(.8,'#cfd4de')+st(1,'#929aa8')+'</linearGradient>'+
 '<linearGradient id="sh" x1="0" x2="1">'+st(0,'#000',.3)+st(.22,'#000',0)+st(.34,'#fff',.4)+st(.46,'#fff',0)+st(.74,'#000',.06)+st(1,'#000',.36)+'</linearGradient>'+
 '<linearGradient id="nc" x1="0" x2="1">'+st(0,p.nose[2])+st(.38,p.nose[0])+st(.62,p.nose[1])+st(1,p.nose[2])+'</linearGradient>'+
 '<linearGradient id="fn" x1="0" y1="0" x2="0" y2="1">'+st(0,p.fin[0])+st(.55,p.fin[1])+st(1,p.fin[2])+'</linearGradient>'+
 '<linearGradient id="nz" x1="0" x2="1">'+st(0,'#1a1b1f')+st(.34,'#868c98')+st(.55,'#3b3e45')+st(1,'#101114')+'</linearGradient>'+
 '<radialGradient id="pt" cx=".38" cy=".34" r=".75">'+st(0,'#c8fff8')+st(.35,'#33d6c7')+st(.78,'#0a7c80')+st(1,'#04434a')+'</radialGradient>'+
 '<linearGradient id="pr" x1="0" y1="0" x2="1" y2="1">'+st(0,'#ffffff')+st(.5,'#949baa')+st(1,'#e6e9ef')+'</linearGradient>'+
 '<radialGradient id="ex" cx=".5" cy=".5" r=".5">'+st(0,'#fffbe8')+st(.5,'#ffc36a')+st(1,'#4a3020')+'</radialGradient>'+
 '<linearGradient id="sp" x1="0" x2="1">'+st(0,'#fff',0)+st(.5,'#fff',.75)+st(1,'#fff',0)+'</linearGradient>'+
 '<clipPath id="bc"><path d="'+B+'"/></clipPath></defs>'+
 '<path d="M66 318 C44 350 24 398 16 470 C32 452 50 444 68 440 Z" fill="url(#fn)"/>'+
 '<path d="M134 318 C156 350 176 398 184 470 C168 452 150 444 132 440 Z" fill="url(#fn)"/>'+
 '<path d="M66 318 C44 350 24 398 16 470" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>'+
 '<path d="M16 470 C32 452 50 444 68 440" stroke="'+p.tip+'" stroke-width="6" fill="none" stroke-linecap="round"/>'+
 '<path d="M184 470 C168 452 150 444 132 440" stroke="'+p.tip+'" stroke-width="6" fill="none" stroke-linecap="round"/>'+
 '<path d="M78 430 L122 430 L130 476 Q100 484 70 476 Z" fill="url(#nz)"/>'+
 '<path d="M74 470 Q100 477 126 470" stroke="#fff" stroke-opacity=".25" stroke-width="1.5" fill="none"/>'+
 '<ellipse cx="100" cy="477" rx="30" ry="6" fill="url(#ex)"/>'+
 '<path d="'+B+'" fill="url(#bd)"/>'+
 '<g clip-path="url(#bc)">'+
 '<path d="M0 0 H200 V112 Q100 130 0 112 Z" fill="url(#nc)"/>'+
 '<path d="M0 112 Q100 130 200 112 V121 Q100 139 0 121 Z" fill="'+p.band+'"/>'+
 '<path d="M0 296 Q100 314 200 296 V310 Q100 328 0 310 Z" fill="'+p.ring+'"/>'+
 '<path d="M0 236 Q100 252 200 236 M0 372 Q100 388 200 372" stroke="#202124" stroke-opacity=".13" stroke-width="1.2" fill="none"/>'+
 '<path d="M118 140 V292 M118 330 V430" stroke="#202124" stroke-opacity=".07" stroke-width="1"/>'+
 '<g fill="#202124" fill-opacity=".18"><circle cx="74" cy="252" r="1.4"/><circle cx="88" cy="256" r="1.4"/><circle cx="112" cy="256" r="1.4"/><circle cx="126" cy="252" r="1.4"/><circle cx="74" cy="388" r="1.4"/><circle cx="88" cy="392" r="1.4"/><circle cx="112" cy="392" r="1.4"/><circle cx="126" cy="388" r="1.4"/></g>'+
 '<rect width="200" height="490" fill="url(#sh)"/>'+
 '<rect x="76" y="0" width="16" height="490" fill="url(#sp)" opacity=".7"/>'+
 '</g>'+
 '<circle cx="100" cy="190" r="19.5" fill="url(#pr)"/><circle cx="100" cy="190" r="14" fill="url(#pt)"/>'+
 '<circle cx="100" cy="190" r="14" fill="none" stroke="#063a3f" stroke-opacity=".55" stroke-width="1.2"/>'+
 '<ellipse cx="94.5" cy="184.5" rx="5.2" ry="3" fill="#fff" opacity=".9" transform="rotate(-35 94.5 184.5)"/>'+
 '<circle cx="106" cy="197" r="1.6" fill="#fff" opacity=".6"/>'+
 '<path d="M100 352 C104 380 106 410 106 440 Q100 444 94 440 C94 410 96 380 100 352Z" fill="url(#fn)"/>'+
 '<path d="M100 352 C102 380 103 410 103 440" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" fill="none"/>'+
 '</svg>';return s};
RK.rocket=function(pal,cb){var img=new Image();img.onload=function(){cb(img)};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(RK.rocketSVG(RK.PAL[pal]||pal))};
RK.raster=function(img,h){var d=RK.dpr(),w=h*200/490,c=document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);var g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);c.w=w;c.h=h;return c};
RK.drawRocket=function(ctx,spr,x,y,ang,sx){ctx.save();ctx.translate(x,y);ctx.rotate(ang||0);ctx.scale(sx||1,1);ctx.drawImage(spr,-spr.w/2,-spr.h/2,spr.w,spr.h);ctx.restore()};
RK.nozzle=function(x,y,h,ang){var off=h*(478/490-.5);return{x:x-Math.sin(ang)*off,y:y+Math.cos(ang)*off,ang:ang}};
RK.glow=function(r,stops){var S=Math.ceil(r*2),c=document.createElement('canvas');c.width=c.height=S;var g=c.getContext('2d'),gr=g.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);stops.forEach(function(s){gr.addColorStop(s[0],s[1])});g.fillStyle=gr;g.fillRect(0,0,S,S);return c};
RK.puff=function(light,shadow,lx,ly){var S=128,c=document.createElement('canvas');c.width=c.height=S;var g=c.getContext('2d');var gr=g.createRadialGradient(S*(lx||.42),S*(ly||.3),0,S*.5,S*.5,S*.56);gr.addColorStop(0,light);gr.addColorStop(.45,light);gr.addColorStop(1,shadow);g.fillStyle=gr;g.fillRect(0,0,S,S);g.globalCompositeOperation='destination-in';var m=g.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(.38,'rgba(0,0,0,.9)');m.addColorStop(.7,'rgba(0,0,0,.42)');m.addColorStop(.88,'rgba(0,0,0,.12)');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(0,0,S,S);return c};
function shade(g,w,h,col,from){g.globalCompositeOperation='source-atop';var lg=g.createLinearGradient(0,h*(from||.35),0,h);lg.addColorStop(0,col.replace(/[\d.]+\)$/,'0)'));lg.addColorStop(1,col);g.fillStyle=lg;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
RK.cloud=function(w,h,light,shadow,sh){var d=Math.min(RK.dpr(),1.5),c=document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);var g=c.getContext('2d');g.scale(d,d);var pf=RK.puff(light,shadow),it=[],n=Math.round(w/12),i,u,hump,r;
 for(i=0;i<n;i++){u=Math.random();hump=Math.sin(u*Math.PI);r=h*(.14+.26*hump*(.5+.5*Math.random()));it.push([w*(.12+.76*u),h-r*.95-hump*h*.32*Math.random(),r])}
 for(i=0;i<n*.7;i++){u=Math.random();it.push([w*(.08+.84*u),h*.8,h*(.12+.08*Math.random())])}
 it.sort(function(a,b){return a[1]-b[1]});it.forEach(function(p){g.drawImage(pf,p[0]-p[2],p[1]-p[2],p[2]*2,p[2]*2)});if(sh)shade(g,w,h,sh,.3);c.w=w;c.h=h;return c};
RK.bank=function(w,h,light,shadow,sh){var d=Math.min(RK.dpr(),1.5),c=document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);var g=c.getContext('2d');g.scale(d,d);var pf=RK.puff(light,shadow),it=[],n=Math.round(w/9),ph=Math.random()*6,i,x,cr;
 var lg=g.createLinearGradient(0,h*.6,0,h);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(.5,light);lg.addColorStop(1,light);g.fillStyle=lg;g.fillRect(0,h*.6,w,h*.4);
 for(i=0;i<n;i++){x=Math.random()*w;cr=.55+.3*Math.sin(x/w*Math.PI*6+ph)+.15*Math.sin(x/w*Math.PI*14+ph*2);var r=h*(.1+.2*Math.random());it.push([x,h*(1-.85*cr*Math.pow(Math.random(),.7))+r*.3,r])}
 it.sort(function(a,b){return a[1]-b[1]});it.forEach(function(p){for(var o=-1;o<=1;o++)g.drawImage(pf,p[0]+o*w-p[2],p[1]-p[2],p[2]*2,p[2]*2)});if(sh)shade(g,w,h,sh,.4);c.w=w;c.h=h;return c};
RK.tile=function(ctx,c,off,y,W){var x=-(((off%c.w)+c.w)%c.w);while(x<W){ctx.drawImage(c,x,y,c.w,c.h);x+=c.w}};
RK.tear=function(ctx,w,L){ctx.beginPath();ctx.moveTo(-w/2,0);ctx.bezierCurveTo(-w*.8,L*.22,-w*.3,L*.7,0,L);ctx.bezierCurveTo(w*.3,L*.7,w*.8,L*.22,w/2,0);ctx.quadraticCurveTo(0,-w*.14,-w/2,0);ctx.closePath()};
RK.flame=function(ctx,x,y,ang,w,L,t,o){o=o||{};var fk=o.flick==null?1:o.flick;var f=1+fk*(.11*RK.noise(t*13+(o.seed||0))+.06*RK.noise(t*31+7));L*=f;if(L<2)return;ctx.save();ctx.translate(x,y);ctx.rotate(ang);
 ctx.save();ctx.translate(0,L*.25);ctx.scale(Math.max(w*2.4,1)/(L*.8),1);var g=ctx.createRadialGradient(0,0,0,0,0,L*.8);var gc=o.glow||'rgba(194,255,2,.22)';g.addColorStop(0,gc);g.addColorStop(.5,gc.replace(/[\d.]+\)$/,function(m){return (parseFloat(m)*.35).toFixed(3)+')'}));g.addColorStop(1,gc.replace(/[\d.]+\)$/,'0)'));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,L*.8,0,6.2832);ctx.fill();ctx.restore();
 var lg=ctx.createLinearGradient(0,0,0,L);(o.plume||[[0,'rgba(255,226,140,.97)'],[.28,'rgba(255,160,64,.8)'],[.62,'rgba(194,255,2,.55)'],[1,'rgba(194,255,2,0)']]).forEach(function(s){lg.addColorStop(s[0],s[1])});ctx.fillStyle=lg;RK.tear(ctx,w*(1+.06*fk*RK.noise(t*21)),L);ctx.fill();
 var cg=ctx.createLinearGradient(0,0,0,L*.5);cg.addColorStop(0,'rgba(255,255,255,1)');cg.addColorStop(.45,o.core||'rgba(255,248,210,.9)');cg.addColorStop(1,'rgba(255,240,180,0)');ctx.fillStyle=cg;RK.tear(ctx,w*.56,L*.5);ctx.fill();
 if(o.diamonds){for(var i=1;i<=o.diamonds;i++){var yy=L*.11*i;var a=.75*(1-i/(o.diamonds+1))*(.8+.2*Math.sin(t*30+i));ctx.fillStyle='rgba(255,255,255,'+a.toFixed(3)+')';ctx.beginPath();ctx.ellipse(0,yy,w*.2,w*.34,0,0,6.2832);ctx.fill()}}
 ctx.restore()};
RK.shimmer=function(ctx,cv,dpr,x,y,w,h,t,amp){var X=Math.round((x-w/2)*dpr),Y=Math.round(y*dpr),Wd=Math.round(w*dpr),Hd=Math.round(h*dpr),st=Math.max(3,Math.round(4*dpr));if(X<0||Y<0||X+Wd>cv.width||Y+Hd>cv.height)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);for(var j=0;j<Hd;j+=st){var k=j/Hd;var off=Math.sin(j*.1/dpr+t*9)*amp*dpr*Math.sin(k*Math.PI);ctx.drawImage(cv,X,Y+j,Wd,st,X+off,Y+j,Wd,st)}ctx.restore()};
RK.planet=function(ctx,x,y,r,a){ctx.save();ctx.globalAlpha=a==null?.6:a;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=Math.max(1,r*.05);ctx.beginPath();ctx.ellipse(x,y,r*1.9,r*.42,-.32,Math.PI,2*Math.PI);ctx.stroke();var g=ctx.createRadialGradient(x-r*.35,y-r*.35,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.65,'rgba(214,210,252,.6)');g.addColorStop(1,'rgba(190,184,240,.35)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=Math.max(1,r*.05);ctx.beginPath();ctx.ellipse(x,y,r*1.9,r*.42,-.32,0,Math.PI);ctx.stroke();ctx.restore()};
RK.compact=function(a,fn){var j=0;for(var i=0;i<a.length;i++){var p=a[i];if(fn(p)!==false)a[j++]=p}a.length=j};
RK.run=function(cv,api){var ctx=cv.getContext('2d'),W=0,H=0,d=1;function rs(){var r=cv.getBoundingClientRect();if(Math.abs(r.width-W)<1&&Math.abs(r.height-H)<1&&d===RK.dpr())return;d=RK.dpr();W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);api.resize(ctx,W,H,d)}
 if(window.ResizeObserver)new ResizeObserver(rs).observe(cv);addEventListener('resize',rs);rs();var last=performance.now(),t=0;
 function loop(now){var dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;t+=dt;ctx.setTransform(d,0,0,d,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';api.frame(ctx,dt,t,W,H);requestAnimationFrame(loop)}requestAnimationFrame(loop)};
})();