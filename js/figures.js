'use strict';
/* Nhân vật có khớp, hướng mặt là +x */
const OUT={men:{top:'#5c6642',leg:'#3a3a2c',skin:'#bd8a5f'},bay:{top:'#6d8293',leg:'#39424b',skin:'#b98258'},nam:{top:'#8d7b58',leg:'#4a4236',skin:'#b07e54'},giao:{top:'#d9d5c8',leg:'#c4bfae',skin:'#c99a72'},son:{top:'#3b4656',leg:'#2c343f',skin:'#bd8a5f'},lai:{top:'#7a5538',leg:'#40352d',skin:'#c39066'},guard:{top:'#b3a06b',leg:'#96855a',skin:'#d0a27c'},officer:{top:'#3f5680',leg:'#b9ad8c',skin:'#d0a27c'},strip:{top:'#d8d2c0',leg:'#96855a',skin:'#d0a27c'}};
let matP,matSil={};
function figure(kind){
  const o=OUT[kind],top=colr(o.top),leg=colr(o.leg),skin=colr(o.skin),dk=colr('#2a1f18'),strap=colr('#5b3d25'),mil=kind==='guard'||kind==='officer'||kind==='strip',part=f=>{const b=new Bld();f(b);const m=new T.Mesh(b.geo(),matP);m.castShadow=true;m.renderOrder=3;return m};
  const root=new T.Group(),body=new T.Group();root.add(body);
  const torso=part(b=>{b.cyl(V3(0,-.06,0),V3(0,.12,0),.17,.165,10,leg);b.ell(0,.3,0,.155,.33,.235,top,null,12,9);b.ell(0,.48,0,.13,.12,.27,top,null,10,7);b.cyl(V3(.01,.5,0),V3(.03,.66,0),.06,.06,8,skin);b.cyl(V3(0,.06,0),V3(0,.12,0),.18,.18,12,strap);
    if(kind==='men'){b.box(0,.33,0,.33,.05,.58,colr('#4a3520'),[-.85,0,0]);b.cyl(V3(-.2,.12,-.1),V3(-.13,.56,-.2),.06,.07,8,colr('#7a5433'));for(let i=0;i<4;i++)b.cyl(V3(-.15+i*.02,.5,-.2+i*.015),V3(-.13+i*.02,.68,-.22+i*.015),.01,.01,4,colr('#e4dcc0'));b.box(-.17,.36,.06,.04,.05,.62,colr('#8a5f38'),[.5,0,0]);b.cyl(V3(-.2,.5,-.2),V3(-.2,.22,.3),.014,.014,5,colr('#c9a56a'))}
    if(kind==='bay'){b.box(-.22,.32,0,.2,.4,.36,colr('#6b5a38'));b.box(-.23,.55,0,.16,.06,.3,colr('#8d7a4e'));for(const q of [-.1,0,.1])b.cyl(V3(-.35,.2,q),V3(-.35,.46,q),.038,.038,7,colr('#b2402c'));for(const q of [-1,1])b.box(.02,.34,q*.13,.33,.4,.04,colr('#4a3520'))}
    if(kind==='giao'){b.cyl(V3(0,.1,0),V3(0,-.42,0),.18,.23,12,top);b.ell(.12,.6,0,.05,.09,.05,colr('#dedad2'))}
    if(kind==='son'){b.box(0,.33,0,.34,.05,.6,colr('#8d6d44'),[.85,0,0]);b.ell(-.06,.06,.25,.13,.13,.07,colr('#7b5c38'));b.box(.145,.3,0,.03,.42,.02,colr('#59657a'))}
    if(kind==='lai'){b.ell(.02,.55,0,.15,.075,.16,colr('#ded8c8'));for(let i=0;i<7;i++)b.ell(.02+Math.cos(i*.9)*.12,.56,Math.sin(i*.9)*.13,.035,.05,.03,colr('#33333a'));b.box(.14,.38,.08,.03,.26,.07,colr('#ded8c8'),[.1,0,.12]);b.cyl(V3(-.17,.12,-.12),V3(-.17,.5,.14),.045,.045,8,colr('#9a8350'))}
    if(kind==='guard'||kind==='officer'){for(const s of [-1,1])b.box(.01,.33,s*.12,.33,.42,.045,strap);for(const s of [-.1,.1])b.box(.17,.1,s,.06,.1,.09,strap);for(let i=0;i<4;i++)b.ell(.155-.008*i,.2+i*.09,0,.02,.018,.018,colr('#e2c270'))}
    if(kind==='guard'){b.box(-.19,.34,0,.13,.32,.3,colr('#6d5a3a'));b.cyl(V3(-.19,.53,-.18),V3(-.19,.53,.18),.06,.06,8,colr('#8b7d57'));
      // arms and rifle held across the chest
      b.cyl(V3(0,.5,.26),V3(.05,.22,.31),.07,.06,8,top);b.cyl(V3(.05,.22,.31),V3(.26,.2,.14),.055,.05,8,top);b.ell(.27,.2,.12,.055,.05,.05,skin);b.cyl(V3(0,.5,-.26),V3(.1,.27,-.3),.07,.06,8,top);b.cyl(V3(.1,.27,-.3),V3(.28,.36,-.16),.055,.05,8,top);b.ell(.29,.37,-.14,.055,.05,.05,skin);
      b.box(.28,.17,.22,.07,.12,.34,colr('#7a4d2c'),[-.42,0,0]);b.cyl(V3(.29,.22,.1),V3(.3,.48,-.42),.03,.025,7,colr('#7a4d2c'));b.cyl(V3(.3,.46,-.36),V3(.31,.68,-.82),.016,.013,6,colr('#a5adb0'))}
    if(kind==='officer'){for(const s of [-1,1])b.box(0,.53,s*.24,.13,.04,.11,colr('#e2c270'));b.box(.02,.02,.2,.12,.18,.06,strap)}});
  const head=part(b=>{b.ell(.01,.12,0,.125,.15,.115,skin,null,12,9);b.ell(.135,.1,0,.025,.03,.022,skin);for(const s of [-1,1])b.ell(.118,.14,s*.045,.012,.014,.016,dk);
    if(kind==='strip')b.ell(-.02,.17,0,.135,.125,.128,colr('#4e3423'),null,12,7,0,.62);
    else if(mil){const c=kind==='officer'?'#a5382e':'#d9caa0';b.cyl(V3(0,.17,0),V3(-.005,.27,0),.135,.14,14,colr(kind==='officer'?'#33476b':'#c9b98c'));b.cyl(V3(-.005,.27,0),V3(-.005,.34,0),.14,.125,14,colr(c));b.box(.15,.18,0,.12,.02,.19,colr('#1d1a1c'),[0,0,-.3]);b.ell(.135,.25,0,.02,.03,.03,colr('#e2c270'))}
    if(kind==='men'){b.ell(-.02,.17,0,.145,.14,.138,colr('#3d4a30'),null,12,7,0,.6);b.cyl(V3(-.01,.17,0),V3(-.01,.24,0),.155,.15,14,colr('#566344'),false);b.box(-.17,.1,.03,.05,.16,.06,colr('#566344'))}
    if(kind==='bay'){b.ell(-.02,.17,0,.135,.12,.127,colr('#241d1e'),null,12,7,0,.6);b.ell(-.01,.255,0,.165,.05,.16,colr('#4a4038'));b.box(.14,.235,0,.1,.02,.17,colr('#352c26'))}
    if(kind==='nam'){b.ell(-.02,.17,0,.135,.125,.128,colr('#241d1e'),null,12,7,0,.62);b.cyl(V3(0,.15,0),V3(0,.21,0),.145,.145,14,colr('#c9b98c'),false)}
    if(kind==='giao'){b.ell(-.02,.17,0,.135,.125,.128,colr('#b9b6ae'),null,12,7,0,.6);b.ell(.1,.02,0,.045,.08,.05,colr('#d8d5cc'));for(const q of [-1,1])b.cyl(V3(.137,.14,q*.045),V3(.142,.14,q*.045),.032,.032,8,colr('#241d1e'))}
    if(kind==='son'){b.ell(-.02,.17,0,.14,.135,.13,colr('#1f1a1e'),null,12,7,0,.62);b.cyl(V3(0,.165,0),V3(0,.215,0),.143,.143,14,colr('#d2412c'),false);for(const s of [-1,1])b.box(-.24,.12,s*.045,.24,.045,.012,colr('#d2412c'),[0,s*.25,.45])}
    if(kind==='lai'){b.ell(-.02,.15,0,.132,.12,.125,colr('#1f1a1e'),null,10,6,0,.62);b.cyl(V3(0,.17,0),V3(0,.4,0),.36,.012,18,colr('#dcc78e'),true);for(let i=1;i<5;i++)b.cyl(V3(0,.17+i*.045,0),V3(0,.178+i*.045,0),.365-i*.07,.35-i*.07,18,colr('#a98f58'),false)}});
  head.position.y=.62;torso.add(head);torso.position.y=.9;body.add(torso);
  const limb=(l,r0,r1,c,end)=>part(b=>{b.cyl(V3(0,0,0),V3(0,-l,0),r0,r1,9,c);b.ell(0,0,0,r0,r0,r0,c,null,8,6);end&&end(b)}),L={};
  if(kind!=='guard')for(const s of [-1,1]){const a=limb(.27,.068,.056,top),f=limb(.24,.055,.045,kind==='strip'?skin:top,b=>b.ell(0,-.28,0,.05,.06,.04,skin));a.position.set(0,.5,s*.27);a.rotation.x=s*-.12;f.position.y=-.27;a.add(f);torso.add(a);L['a'+s]=a;L['f'+s]=f}
  for(const s of [-1,1]){const t=limb(.44,.1,.075,leg),h=limb(.42,.075,mil?.07:.06,mil&&kind!=='strip'?strap:leg,b=>{b.ell(.05,-.45,0,.13,.055,.062,mil?dk:colr('#6b4a30'))});t.position.set(0,.88,s*.11);h.position.y=-.44;t.add(h);body.add(t);L['t'+s]=t;L['h'+s]=h}
  root.scale.setScalar(1.2);const b={root,body,torso,head,L,kind,c:0,k:0,hit:0,amt:0};
  if(matSil[kind]||matSil.x){const src=[];root.traverse(m=>m.isMesh&&src.push(m));for(const m of src){const s=new T.Mesh(m.geometry,'son lai men bay giao nam'.includes(kind)?matSil.h:matSil.g);s.renderOrder=2;s.castShadow=false;m.add(s)}}
  return b}
/* o: x,y,a hướng, ph pha bước, cr cúi, mv đang đi, ko gục, lift độ cao khi được vác, carrying đang vác */
function pose(b,dt,o,time){
  b.c=lerp(b.c,o.cr?1:0,1-Math.exp(-dt*11));b.amt=lerp(b.amt,o.mv?1:0,1-Math.exp(-dt*12));b.k=clamp(b.k+(o.ko?dt*2.6:-dt*2),0,1);b.hit=Math.max(0,b.hit-dt*2.8);
  const dr=b.dr=lerp(b.dr||0,o.lift?1:0,1-Math.exp(-dt*9)),c=b.c,m=b.amt,s=Math.sin(o.ph),k=b.k*b.k*(3-2*b.k),L=b.L,br=Math.sin(time*2+o.ph)*.012;
  for(const g of [-1,1]){const w=s*g*m,up=Math.max(0,Math.cos(o.ph)*g)*m;L['t'+g].rotation.z=lerp(w*.58,1.12+w*.35,c);L['h'+g].rotation.z=lerp(-.08-up*.75,-1.72-up*.25,c);L['t'+g].position.y=lerp(.88,.57,c);L['t'+g].rotation.z+=dr*(.62+g*.08);L['h'+g].rotation.z-=dr*.12;
    if(L['a'+g]){const h=g===1&&b.hit>0?Math.sin(b.hit*Math.PI):0;L['a'+g].rotation.z=lerp(-w*.6+.05,.75-w*.2,c)+h*2.2+(o.carrying?2.1:0);L['f'+g].rotation.z=lerp(.25+.2*m,.95,c)*(1-h*.7)}}
  b.torso.position.y=lerp(.9+Math.abs(s)*.035*m,.58,c)+br;b.torso.rotation.z=lerp(-.05*m,-.62,c)-(b.hit>0?Math.sin(b.hit*Math.PI)*.3:0);b.torso.rotation.z-=dr*.6;b.head.rotation.z=.5*c-dr*.35;b.torso.rotation.y=s*.09*m;
  b.body.rotation.z=-HP*k*.98;b.body.position.y=.17*k;b.body.rotation.x=k*.25;b.root.position.set(o.x,o.lift||0,o.y);b.root.rotation.y=-o.a}

