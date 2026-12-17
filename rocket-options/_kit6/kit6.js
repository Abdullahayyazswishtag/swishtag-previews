(function(){var K=window.K6={};
K.hold=function(btn,noCanvas){var s={on:false};function d(){s.on=true;if(btn)btn.classList.add('on')}function u(){s.on=false;if(btn)btn.classList.remove('on')}
 if(btn)btn.addEventListener('pointerdown',function(e){e.preventDefault();d()});
 if(!noCanvas){var cv=document.getElementById('scene');cv.addEventListener('pointerdown',d)}
 addEventListener('pointerup',u);addEventListener('pointercancel',u);addEventListener('blur',u);
 addEventListener('keydown',function(e){if(e.code==='Space'&&(e.target===document.body||e.target===btn)){e.preventDefault();d()}});addEventListener('keyup',function(e){if(e.code==='Space')u()});
 return s};
K.meter=function(v){var m=document.querySelector('.meter i');if(m)m.style.width=(Math.max(0,Math.min(1,v))*100).toFixed(1)+'%'};
K.img=function(src,cb){var i=new Image();i.onload=function(){cb(i)};i.src=src};
K.lerpHex=function(a,b,t){var pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);var r=Math.round(((pa>>16)&255)*(1-t)+((pb>>16)&255)*t),g=Math.round(((pa>>8)&255)*(1-t)+((pb>>8)&255)*t),bl=Math.round((pa&255)*(1-t)+(pb&255)*t);return 'rgb('+r+','+g+','+bl+')'};
K.smooth=function(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
})();