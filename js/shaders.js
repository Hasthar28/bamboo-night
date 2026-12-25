'use strict';
/* Lớp phủ cuối: lọc nét cọ, viền, sương, mưa, chớp */
const FS=`precision highp float;varying vec2 v;uniform sampler2D t,d,nz;uniform vec2 px;uniform mat4 inv;uniform float time,wet;uniform vec4 lp[6];uniform vec3 pool[3];uniform vec3 fogc;uniform vec4 edg;uniform float flash,fogk;
vec3 tm(vec3 c){c=max(c,0.)*1.25;return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(.4545));}
float fb(vec2 p){return texture2D(nz,p).r*.55+texture2D(nz,p*2.13+.3).r*.3+texture2D(nz,p*4.7+.6).r*.15;}float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 wp(vec2 u){vec4 q=inv*vec4(u*2.-1.,texture2D(d,u).r*2.-1.,1.);return q.xyz/q.w;}
float st(vec2 p,float s,float sp){p.x+=p.y*.15;vec2 g=vec2(p.x*s,p.y*9.+time*sp);float c=floor(g.x);g.y+=h1(vec2(c,1.))*17.;float f=fract(g.y);return step(.9,h1(vec2(c,floor(g.y))))*smoothstep(0.,.5,f)*smoothstep(.75,.5,f)*smoothstep(.5,.05,abs(fract(g.x)-.5));}
void main(){vec3 m[4];float s[4];for(int i=0;i<4;i++){m[i]=vec3(0);s[i]=0.;}
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec3 c=tm(texture2D(t,v+vec2(i,j)*px*1.15).rgb);float l=dot(c,vec3(.3,.6,.1));l*=l;if(i<=0&&j<=0){m[0]+=c;s[0]+=l;}if(i>=0&&j<=0){m[1]+=c;s[1]+=l;}if(i<=0&&j>=0){m[2]+=c;s[2]+=l;}if(i>=0&&j>=0){m[3]+=c;s[3]+=l;}}
 vec3 col=vec3(0);float bv=1e9;for(int i=0;i<4;i++){vec3 a=m[i]/9.;float l=dot(a,vec3(.3,.6,.1)),q=s[i]/9.-l*l;if(q<bv){bv=q;col=a;}}col=mix(col,tm(texture2D(t,v).rgb),.34);
 vec3 w=wp(v);float e=0.;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);e=max(e,length(wp(v+o*px*1.2)-w)-.0);}col*=1.-.42*smoothstep(.45,1.6,e);
 float hgt=max(w.y,0.),n=fb(w.xz/30.+vec2(time*.012,time*.005))*.6+fb(w.xz/17.-vec2(time*.015,0.))*.5;float f=smoothstep(.34,.86,n)*exp(-hgt/2.6)*fogk;float edge=smoothstep(7.,-3.,w.x)+smoothstep(4.,-4.,w.z)+smoothstep(edg.x-7.,edg.x+2.,w.x)+smoothstep(edg.y-3.,edg.y+4.,w.z);f=clamp(f+edge*.38,0.,.9);
 float wm=0.;for(int i=0;i<6;i++){vec3 q=w-lp[i].xyz;wm+=exp(-dot(q,q)/7.)*lp[i].w;}float pl=0.;for(int i=0;i<3;i++)pl+=exp(-dot(w.xz-pool[i].xy,w.xz-pool[i].xy)/4.)*pool[i].z;
 col=mix(col,fogc+vec3(.55,.34,.13)*min(wm,1.)+vec3(.45,.45,.38)*pl,f);
 vec2 r=vec2(v.x*px.y/px.x,v.y);col+=(st(r,210.,3.2)*.5+st(r+.37,140.,2.7)*.6)*wet*(vec3(.13,.17,.21)+vec3(.3,.18,.06)*wm);
 col*=1.+flash*.9;col+=flash*vec3(.10,.13,.18);float g=dot(col,vec3(.3,.6,.1));col=mix(vec3(g),col,1.14);vec2 cl=v*2.-1.;col*=1.-.32*pow(length(cl*vec2(.8,.88)),2.6);col*=1.+(texture2D(nz,gl_FragCoord.xy/256.).g-.5)*.10;gl_FragColor=vec4(col,1.);}`;
