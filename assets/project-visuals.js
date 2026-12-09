/* Project diagrams. Each keeps its original image until an inline scene is mounted. */
(() => {
  'use strict';

  const diagrams = {
    ayusphere: ['A simulated route to an isometric hospital', healthcare],
    inventory: ['Exploded inventory trays on a warehouse loading platform', inventory],
    streaming: ['Layered, perforated film frames with a moving projection', film]
  };
  const instances = [];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const svgNS = 'http://www.w3.org/2000/svg';

  function plane(ox, oy, sx, sy) {
    return {
      point(x, y, z = 0) { return [ox + (x - y) * sx, oy + (x + y) * sy - z]; },
      matrix: 'matrix(' + [sx, sy, -sx, sy, ox, oy].join(' ') + ')'
    };
  }
  function position(point) {
    return point.map(n => Math.round(n * 100) / 100).join(',');
  }
  function polygon(points, fill, stroke, strokeWidth = 1) {
    return '<polygon points="' + points.map(position).join(' ') + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + strokeWidth + '" stroke-linejoin="round"/>';
  }
  function line(points, color, width = 1, attrs = '') {
    return '<polyline points="' + points.map(position).join(' ') + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linejoin="round" stroke-linecap="round" ' + attrs + '/>';
  }
  function block(p, x, y, w, d, bottom, top, faces, edge, weight = .8) {
    const a=p.point(x,y,top), b=p.point(x+w,y,top), c=p.point(x+w,y+d,top), e=p.point(x,y+d,top);
    return polygon([e,c,p.point(x+w,y+d,bottom),p.point(x,y+d,bottom)], faces[1],edge,weight) +
      polygon([b,c,p.point(x+w,y+d,bottom),p.point(x+w,y,bottom)],faces[2],edge,weight) + polygon([a,b,c,e],faces[0],edge,weight);
  }
  function face(p, x, y, w, d, z, fill, edge, weight) {
    return polygon([p.point(x,y,z),p.point(x+w,y,z),p.point(x+w,y+d,z),p.point(x,y+d,z)],fill,edge,weight);
  }
  function halo(id, tint) {
    return '<radialGradient id="'+id+'"><stop stop-color="'+tint+'" stop-opacity=".48"/><stop offset="1" stop-color="'+tint+'" stop-opacity="0"/></radialGradient>';
  }
  function mounts(tint) {
    return '<g fill="none" stroke="'+tint+'" stroke-width=".85" opacity=".5"><path d="M26 40V25h15m518 0h15v15M26 360v15h15m518 0h15v-15"/><path stroke-dasharray="1 8" opacity=".46" d="M57 25h110m265 350h113"/></g>';
  }
  function field(id, tint, bg, atmosphere) {
    return '<defs>'+halo(id+'-halo',atmosphere)+'<pattern id="'+id+'-grid" width="23" height="23" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="'+tint+'" opacity=".35"/></pattern></defs>' +
      '<rect width="600" height="400" fill="'+bg+'"/><rect width="600" height="400" fill="url(#'+id+'-grid)"/><ellipse cx="316" cy="193" rx="300" ry="193" fill="url(#'+id+'-halo)"/>'+mounts(tint);
  }

  function healthcare() {
    const p=plane(256,80,1.61,.72);
    const route='M18 108 H48 Q54 108 54 102 V96 Q54 90 60 90 H84 Q90 90 90 84 V60 Q90 54 96 54 H108';
    let scene=field('pv-med','#8492c6','#0c1024','#37246b');
    scene+='<defs><linearGradient id="pv-med-ground" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#253154"/><stop offset=".54" stop-color="#232848"/><stop offset="1" stop-color="#3b285c"/></linearGradient><filter id="pv-med-glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2.1"/></filter></defs>';
    scene+='<g class="pv-scene"><ellipse cx="293" cy="296" rx="178" ry="22" fill="#040713" opacity=".35"/>';
    scene+=block(p,0,0,177,137,-15,0,['url(#pv-med-ground)','#27213e','#171c36'],'#5a6095',.95);
    scene+=line([p.point(0,137,-10),p.point(177,137,-10),p.point(177,0,-10)],'#7574be',1.15);
    scene+='<g transform="'+p.matrix+'">';
    for(let x=0;x<177;x+=18) scene+='<path d="M'+x+' 0v137" stroke="#7584ad" stroke-opacity=".56" stroke-width="1.1"/>';
    for(let y=0;y<137;y+=18) scene+='<path d="M0 '+y+'h177" stroke="#7885ab" stroke-opacity=".48" stroke-width="1.1"/>';
    scene+='</g>';
    const lots=[];
    for(let i=0;i<9;i++) for(let j=0;j<7;j++){
      const x=4+i*18, y=4+j*18;
      if (x>90 && x<160 && y>24 && y<87) continue;
      const seed=(i*17+j*31+i*j*7)%13;
      if(seed===0) continue;
      lots.push({x,y,w:seed%2?9:11,d:seed%3?9:12,h:3+seed%7});
    }
    lots.sort((a,b)=>a.x+a.y-b.x-b.y);
    for(const l of lots){
      scene+=block(p,l.x,l.y,l.w,l.d,0,l.h,['#354063','#232c4b','#292442'],'#69769a',.65);
      if(l.h>7) scene+=face(p,l.x+2,l.y+2,l.w-4,2,l.h+.2,'#64759a','none',0);
    }
    scene+='<g transform="'+p.matrix+'">';
    scene+='<path d="'+route+'" fill="none" stroke="#70ffe9" stroke-width="6" opacity=".41" filter="url(#pv-med-glow)"/><path id="pv-med-route" d="'+route+'" fill="none" stroke="#a0ffef" stroke-width="1.8" stroke-linecap="round"/><circle cx="18" cy="108" r="4.1" fill="#275562" stroke="#98ffec" stroke-width="1.4"/><circle cx="18" cy="108" r="1.8" fill="#c3fff3"/><circle class="pv-route-halo" cx="18" cy="108" r="7.5" fill="none" stroke="#9effe5" stroke-width=".75"/><g><circle r="4.6" fill="#5ffff2" opacity=".28"/><circle r="2.2" fill="#e7fff7"/><animateMotion dur="4.5s" repeatCount="indefinite"><mpath href="#pv-med-route"/></animateMotion></g></g>';
    function building(x,y,w,d,h,colour){
      let b=block(p,x,y,w,d,0,h,[colour,'#45547b','#363455'],'#949ec6',1.2);
      for(let z=7;z<h-4;z+=8){
        for(let e=2;e<w-3;e+=5) b+=line([p.point(x+e,y+d,z),p.point(x+e+2,y+d,z)],'#a8d9ee',1.4);
        for(let e=2;e<d-3;e+=5) b+=line([p.point(x+w,y+e,z),p.point(x+w,y+e+2,z)],'#919bdf',1.2);
      }
      b+=face(p,x+1.3,y+1.3,w-2.6,d-2.6,h+.4,'none','#b4c9e8',.7);
      return b;
    }
    scene+=building(117,28,32,26,22,'#6d7399');
    scene+=building(104,46,41,27,68,'#bec4e9');
    scene+=block(p,109,49,30,18,68,71,['#c3ccc9','#7384a7','#6c6b99'],'#b6c1dc',.8);
    const roofCross=[[119,51],[123,51],[123,55],[127,55],[127,59],[123,59],[123,63],[119,63],[119,59],[115,59],[115,55],[119,55]];
    scene+=polygon(roofCross.map(([x,y])=>p.point(x,y,72)),'#67ffed','#ecfffc',.65);
    const cross=p.point(107,73,56);
    scene+='<g transform="translate('+position(cross)+') skewY(24)"><path d="M5-4h8v6h6v8h-6v6H5v-6h-6V2h6z" fill="#80fdec" stroke="#d2fff3" stroke-width=".8"/></g>';
    scene+=building(133,69,19,12,13,'#92a6bd');
    scene+=line([p.point(0,141,-20),p.point(177,141,-20),p.point(181,137,-20)],'#6c79a6',.7,'stroke-dasharray="2 6"');
    return scene+'</g>';
  }

  function inventory() {
    const p=plane(282,219,1.57,.68);
    let scene=field('pv-stock','#7a98d0','#09172d','#123e8b');
    scene+='<g class="pv-scene">';
    for(let i=-40;i<=116;i+=14){
      scene+=line([p.point(i,-29,-51),p.point(i,99,-51)],'#2f517d',.65);
      scene+=line([p.point(-42,i,-51),p.point(118,i,-51)],'#2f517d',.65);
    }
    scene+=block(p,-10,-8,106,71,-37,-26,['#273d64','#172951','#0f2347'],'#688fd1',1.1);
    for(const [x,y] of [[-2,-1],[86,-1],[-2,56],[86,56]]) scene+=block(p,x,y,6,6,-49,-37,['#304b79','#172c4f','#182944'],'#6783ab',.85);
    function tray(z, layer){
      let t='<g class="pv-stock-layer pv-stock-layer-'+layer+'">';
      const x=0,y=0,w=86,d=53;
      t+=block(p,x,y,w,d,z,z+13,['#4a6194','#2e477a','#233867'],'#96b7ed',1.2);
      t+=face(p,3,3,w-6,d-6,z+13.6,'#1d3158','#8faee0',1);
      t+=face(p,6,6,w-12,d-12,z+13.8,'#355184','#6f92c4',.8);
      for(let i=14;i<=w-10;i+=14) t+=line([p.point(i,7,z+14),p.point(i,d-7,z+14)],'#a0b8e3',1.2);
      for(let i=5;i<w-5;i+=4) t+=line([p.point(i,d,z+4),p.point(i,d,z+9)],'#aec4ed',i%3===0?1.7:.65);
      for(let i=6;i<d-6;i+=5) t+=line([p.point(w,i,z+5),p.point(w,i+2,z+5)],'#87a8de',1.4);
      t+=line([p.point(0,d,z+12),p.point(w,d,z+12),p.point(w,0,z+12)],'#bbdeff',1.8);
      for(const e of [4,w-11]) t+=block(p,e,3,7,8,z+14,z+16,['#a5c1ed','#4d74a4','#4c6394'],'#b4d2f6',.6);
      return t+'</g>';
    }
    for(const [x,y] of [[0,0],[86,0],[0,53],[86,53]]) scene+=line([p.point(x,y,-24),p.point(x,y,113)],'#92b9ea',.85,'stroke-dasharray="3 6" opacity=".6"');
    scene+=tray(-14,1)+tray(29,2)+tray(74,3);
    for(const z of [-7,37,82]){
      const q=p.point(86,0,z);
      scene+=line([q,[q[0]+28,q[1]-11],[q[0]+57,q[1]-11]],'#698cb9',.85);
      scene+='<circle cx="'+(q[0]+59)+'" cy="'+(q[1]-11)+'" r="2" fill="#bbdcff"/>';
    }
    const lid='<g class="pv-stock-lid">'+block(p,-1,-1,88,55,113,116,['#6688bf','#466da0','#3a5786'],'#c1dafa',1.1)+
      face(p,4,4,78,45,116.3,'none','#a1bee6',1)+face(p,16,14,55,23,116.4,'#486ea3','#b0cee7',.8)+
      line([p.point(20,25,117),p.point(66,25,117)],'#c6e2ff',1.3)+'</g>';
    return scene+lid+'</g>';
  }

  function film() {
    let scene=field('pv-film','#9378aa','#171125','#673971');
    scene+='<defs><pattern id="pv-film-lines" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 3h4" stroke="#271c43" opacity=".22"/></pattern><clipPath id="pv-screen-mask"><rect x="26" y="14" width="230" height="146" rx="3"/></clipPath><linearGradient id="pv-film-sky" x2="0" y2="1"><stop stop-color="#493962"/><stop offset="1" stop-color="#d49ba8"/></linearGradient></defs>';
    scene+='<g class="pv-scene">';
    scene+='<g fill="none" stroke="#8d69a1" stroke-dasharray="3 7" opacity=".55"><path d="M81 301 456 351l80-127M74 137l77-90 317 4"/></g>';
    function frame(layer,transform,body,edge){
      let f='<g transform="'+transform+'"><g class="pv-film-plane pv-film-plane-'+layer+'"><rect x="1" y="5" width="280" height="174" rx="9" fill="#21192f" stroke="'+edge+'" stroke-width="1"/><rect width="280" height="174" rx="9" fill="'+body+'" stroke="'+edge+'" stroke-width="1.4"/>';
      for(let y=9;y<156;y+=14) for(const x of [8,263]) f+='<rect x="'+x+'" y="'+y+'" width="8" height="8.5" rx="1.2" fill="#241b36" stroke="'+edge+'" stroke-width=".55"/>';
      f+='<rect x="24" y="12" width="234" height="150" rx="4" fill="#332842" stroke="'+edge+'"/>';
      if(layer===3){
        f+='<g clip-path="url(#pv-screen-mask)"><rect x="26" y="14" width="230" height="146" fill="url(#pv-film-sky)"/><g class="pv-film-orbit"><circle cx="169" cy="64" r="29" fill="#f8cfbd"/><path d="M131 82q42-28 79-37" stroke="#493951" fill="none" stroke-width="2"/></g><path d="M21 128 76 91l35 22 46-28 72 17 36 4v55H20z" fill="#776080"/><path d="M22 146 99 98l54 38 43-26 72 46v14H21z" fill="#503d64"/><g fill="none" stroke="#b58ea9" stroke-width=".7">';
        for(let i=0;i<8;i++) f+='<path d="M24 '+(157+i*3)+' 99 '+(102+i*3)+'l54 38 43-26 70 45"/>';
        f+='</g><rect x="26" y="14" width="230" height="146" fill="url(#pv-film-lines)"/></g>';
      }else {
        f+='<path d="M30 143 96 77l40 25 29-15 81 55v13H30z" fill="'+edge+'" opacity=".48"/><circle cx="182" cy="62" r="22" fill="'+edge+'" opacity=".55"/>';
      }
      return f+'</g></g>';
    }
    scene+=frame(1,'matrix(.94 .15 -.15 .86 180 55)','#8a729c','#cfafd9');
    scene+=frame(2,'matrix(.95 .025 -.01 .87 154 106)','#ae859b','#ebbbbf');
    scene+=frame(3,'matrix(.99 -.11 .18 .88 124 169)','#a89dc6','#e1ceec');
    return scene+'</g>';
  }

  Object.entries(diagrams).forEach(([id,[label,render]]) => {
    const stage=document.querySelector('#'+id+' .project-art');
    if (!stage) return;
    const art=document.createElementNS(svgNS,'svg');
    art.setAttribute('viewBox','0 0 600 400');
    art.setAttribute('class','pv-art');
    art.setAttribute('role','img');
    art.setAttribute('aria-label',label);
    art.setAttribute('focusable','false');
    art.innerHTML=render();
    stage.append(art);
    stage.classList.add('pv-stage');
    instances.push({stage,art,inView:false,live:false});
  });

  function synchronize() {
    const enabled=!reduceMotion.matches && document.documentElement.dataset.motion!=='off' && !document.hidden;
    instances.forEach(item => {
      item.live=enabled && item.inView;
      item.stage.classList.toggle('pv-live',item.live);
      if(typeof item.art.pauseAnimations==='function'){
        if(item.live) item.art.unpauseAnimations();
        else item.art.pauseAnimations();
      }
      if(!enabled) item.stage.style.removeProperty('--pv-scroll');
    });
    queueUpdate();
  }
  let pending=false;
  function queueUpdate() {
    if(pending || !instances.some(item=>item.live)) return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      instances.forEach(item=>{
        if(!item.live) return;
        const rect=item.stage.getBoundingClientRect();
        const viewport=Math.max(innerHeight,1);
        const depth=Math.max(-1,Math.min(1,(viewport*.5-(rect.top+rect.height*.5))/viewport));
        item.stage.style.setProperty('--pv-scroll',(depth*11).toFixed(2)+'px');
      });
    });
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        const item=instances.find(item=>item.stage===entry.target);
        if(item) item.inView=entry.isIntersecting;
      });
      synchronize();
    });
    instances.forEach(item=>observer.observe(item.stage));
  }else{instances.forEach(item=>item.inView=true);}
  window.addEventListener('scroll',queueUpdate,{passive:true});
  window.addEventListener('resize',queueUpdate,{passive:true});
  document.addEventListener('visibilitychange',synchronize);
  if(reduceMotion.addEventListener) reduceMotion.addEventListener('change',synchronize);
  else reduceMotion.addListener(synchronize);
  new MutationObserver(synchronize).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  synchronize();
})();
