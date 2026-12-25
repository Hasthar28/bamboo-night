'use strict';
/* Hàm dùng chung: số ngẫu nhiên có seed, nhiễu, tia nhìn, tìm đường */
const $=i=>document.getElementById(i);
let seed=11;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,TAU=Math.PI*2;
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const perm=new Float32Array(65536).map(R);
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(a,b)=>perm[(a&255)+((b&255)<<8)];return lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),v)};
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1+9,y*2.1)*.3+vn(x*4.3,y*4.3+5)*.15;

const rayRect=(x,y,dx,dy,r)=>{if(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h)return 1e9;const ix=1/(dx||1e-9),iy=1/(dy||1e-9),a=(r.x-x)*ix,b=(r.x+r.w-x)*ix,c=(r.y-y)*iy,d=(r.y+r.h-y)*iy,n=Math.max(Math.min(a,b),Math.min(c,d)),f=Math.min(Math.max(a,b),Math.max(c,d));return f>=n&&n>=0?n:1e9};
const rayCirc=(x,y,dx,dy,c)=>{const ox=c.x-x,oy=c.y-y,q=ox*ox+oy*oy;if(q<c.r*c.r)return 1e9;const t=ox*dx+oy*dy;if(t<0)return 1e9;const k=c.r*c.r-q+t*t;return k<0?1e9:t-Math.sqrt(k)};
const ray=(x,y,a,M,rs,cs)=>{const dx=Math.cos(a),dy=Math.sin(a);let m=M;for(const r of rs)m=Math.min(m,rayRect(x,y,dx,dy,r));for(const c of cs)m=Math.min(m,rayCirc(x,y,dx,dy,c));return m};
const los=(x,y,X,Y,rs,cs)=>{const d=hyp(X-x,Y-y);return ray(x,y,Math.atan2(Y-y,X-x),d,rs,cs)>=d-.02};
const fan=(x,y,mid,hf,M,rs,cs)=>{rs=rs.filter(r=>x>r.x-M&&x<r.x+r.w+M&&y>r.y-M&&y<r.y+r.h+M);cs=cs.filter(c=>hyp(c.x-x,c.y-y)<M+c.r);const as=[];for(let i=0;i<=28;i++)as.push(mid-hf+i/28*2*hf);
  for(const r of rs)for(const q of [[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]]){const d=angd(mid,Math.atan2(q[1]-y,q[0]-x));if(Math.abs(d)<hf)as.push(mid+d-.001,mid+d+.001)}
  return as.sort((a,b)=>a-b).map(a=>{const t=ray(x,y,a,M,rs,cs);return[x+Math.cos(a)*t,y+Math.sin(a)*t]})};
const clear=(g,x,y,X,Y)=>{const n=Math.ceil(hyp(X-x,Y-y)/.18);for(let i=0;i<=n;i++)if(g[(lerp(y,Y,i/n||0)/G|0)*NAV.w+(lerp(x,X,i/n||0)/G|0)])return false;return true};
const route=(g,x,y,X,Y)=>{const s=clamp(y/G|0,0,NAV.h-1)*NAV.w+clamp(x/G|0,0,NAV.w-1),tx=clamp(X/G|0,0,NAV.w-1),ty=clamp(Y/G|0,0,NAV.h-1),e=ty*NAV.w+tx,cost=new Float32Array(NAV.w*NAV.h).fill(1e9),from=new Int32Array(NAV.w*NAV.h).fill(-1),done=new Uint8Array(NAV.w*NAV.h),h=k=>hyp(k%NAV.w-tx,(k/NAV.w|0)-ty);
  const hp=[[h(s),s]],put=v=>{let i=hp.push(v)-1;while(i){const p=(i-1)>>1;if(hp[p][0]<=v[0])break;hp[i]=hp[p];i=p}hp[i]=v},get=()=>{const r=hp[0],v=hp.pop();if(hp.length){let i=0;for(;;){let c=2*i+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[c][0]>=v[0])break;hp[i]=hp[c];i=c}hp[i]=v}return r};
  cost[s]=0;let best=s,bh=h(s);while(hp.length){const k=get()[1];if(done[k])continue;done[k]=1;const q=h(k);if(q<bh){bh=q;best=k}if(k===e)break;const i=k%NAV.w,j=k/NAV.w|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=i+a,v=j+b,n=v*NAV.w+u;if((!a&&!b)||u<0||v<0||u>=NAV.w||v>=NAV.h||g[n]||done[n]||(a&&b&&(g[j*NAV.w+u]||g[v*NAV.w+i])))continue;const c=cost[k]+(a&&b?1.414:1);if(c<cost[n]){cost[n]=c;from[n]=k;put([c+h(n),n])}}}
  const p=[];for(let k=best;k!==s&&k>=0;k=from[k])p.push([(k%NAV.w+.5)*G,((k/NAV.w|0)+.5)*G]);p.reverse();if(best===e&&!g[e])p.push([X,Y]);const o=[];let cx=x,cy=y,i=0;while(i<p.length){let j=p.length-1;while(j>i&&!clear(g,cx,cy,...p[j]))j--;o.push(p[j]);[cx,cy]=p[j];i=j+1}return o};

const G=.5,NAV={w:0,h:0}; // lưới tìm đường, ô nửa mét
