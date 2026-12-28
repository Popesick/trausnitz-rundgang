// Gemeinsame Shaderteile: Rauschen, Himmel, Dunst, Sonnen- und Laternenschatten, indirektes Licht, Spiegelung, BRDF.
export const PI = `#define PI 3.14159265
float klemm(float x){return clamp(x,0.,1.);} float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 okt(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 p=n.xz;if(n.y<0.)p=(1.-abs(p.yx))*vec2(p.x>=0.?1.:-1.,p.y>=0.?1.:-1.);return p*.5+.5;}
vec3 oktV(vec2 u){u=u*2.-1.;vec3 n=vec3(u.x,1.-abs(u.x)-abs(u.y),u.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);return normalize(n);}
`;
import { DRINNEN } from './raeume.js';
/* innen(p): 1 in den Räumen und Mauern der inneren Burg. Dort zieht kein Nebel, und nichts ist nass */
const z4 = v => v.toFixed(4), E4 = DRINNEN.flatMap(([l, s, q]) => s.flatMap(a => q.map(b => l.p(a, b)))), R4 = [0, 1].map(i => [Math.min(...E4.map(p => p[i])), Math.max(...E4.map(p => p[i]))]);
export const INNEN = `float innen(vec3 p){vec2 m=vec2(p.x,-p.z);if(m.x<${z4(R4[0][0])}||m.x>${z4(R4[0][1])}||m.y<${z4(R4[1][0])}||m.y>${z4(R4[1][1])}||p.y<${z4(Math.min(...DRINNEN.map(d => d[3][0])))}||p.y>${z4(Math.max(...DRINNEN.map(d => d[3][1])))})return 0.;vec2 g;vec3 h;
${DRINNEN.map(([l, s, q, y]) => ` g=m-vec2(${z4(l.a[0])},${z4(l.a[1])});h=vec3(dot(g,vec2(${z4(l.u[0])},${z4(l.u[1])})),dot(g,vec2(${z4(l.n[0])},${z4(l.n[1])})),p.y);if(all(greaterThan(h,vec3(${z4(s[0])},${z4(q[0])},${z4(y[0])})))&&all(lessThan(h,vec3(${z4(s[1])},${z4(q[1])},${z4(y[1])}))))return 1.;`).join('\n')}
 return 0.;}`;
export const LAMPEN = 10; // so viele Lichter werfen gleichzeitig Schatten
export const HIMMEL = `uniform highp sampler3D tR; uniform vec3 uSonne;
vec3 himmelGrund(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSonne),0.);vec3 c=mix(vec3(.50,.60,.74),vec3(.095,.205,.46),pow(h,.6));
 float w=pow(s,5.)*exp(-h*1.6);c=mix(c,vec3(1.25,.62,.25),w*.85);c+=vec3(1.,.55,.20)*(pow(s,30.)*1.1+pow(s,350.)*9.);return c;}
vec3 dunstFarbe(vec3 d){float s=max(dot(normalize(vec3(d.x,max(d.y,0.)*.5+.02,d.z)),normalize(vec3(uSonne.x,uSonne.y*.5,uSonne.z))),0.);return mix(vec3(.36,.45,.59),vec3(1.15,.62,.29),pow(s,9.)*.85+.04*s);}
`;
export const DUNST = `// Fernsicht: weit weg wird alles zu Dunst, unten im Tal dichter
vec3 dunst(vec3 f,vec3 o,vec3 p){vec3 r=p-o;float l=length(r);vec3 d=r/l;float hs=70.,b=.00085,y=clamp(o.y,-60.,200.);float k=abs(d.y)<1e-3?1.:(1.-exp(-l*d.y/hs))/(l*d.y/hs);
 float t=b*exp(-y/hs)*l*clamp(k,0.,30.)+l*.0005;return mix(f,dunstFarbe(d),1.-exp(-t));}
`;
export const LICHT = `
uniform highp sampler2D tSonne,tLaubT,tSonneW; uniform mat4 mSonne,mSonneW; uniform sampler2D tBoden; uniform vec3 uBoden;
// Karte des Bodens: Höhe, Kies, Erde, Abstand zur Mauer
vec4 bodenK(vec2 p){return textureLod(tBoden,(p-uBoden.xy)*uBoden.z,0.);} float ueber(vec3 p){vec2 u=(p.xz-uBoden.xy)*uBoden.z;return any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))?20.:p.y-textureLod(tBoden,u,0.).r;}
 uniform highp sampler3D tGI; uniform vec3 uGIa,uGIn,uGIb,uGIm; uniform vec2 uGIz; uniform vec4 uLat[LAMPEN]; uniform vec4 uLatF[LAMPEN]; uniform highp sampler2DShadow tLat;
uniform highp sampler2D tSonden; uniform vec3 uSondK; uniform vec3 uSonnenlicht,uWarm; uniform float uZeit,uGuete;
const vec2 VG[16]=vec2[](vec2(.1768,0.),vec2(-.2258,.2068),vec2(.0345,-.3939),vec2(.2846,.3711),vec2(-.5222,-.0924),vec2(.4940,-.3151),vec2(-.1642,.6155),vec2(-.3154,-.6076),vec2(.6845,.2500),vec2(-.7117,.2944),vec2(.3414,-.7345),vec2(.2535,.8089),vec2(-.7640,-.4433),vec2(.8980,-.1975),vec2(-.5470,.7788),vec2(-.1267,-.9761));
float laubS(vec3 q,float dreh,float rad){float s=0.;float c=cos(dreh),i=sin(dreh);mat2 M=mat2(c,i,-i,c);int n=uGuete>1.5?5:3;for(int k=0;k<n;k++){vec2 u=q.xy+M*VG[k*3]*rad;s+=step(q.z,textureLod(tLaubT,u,0.).r);}return s/float(n);}
// Weite Karte über die ganze Burg, gröber und mit den Bäumen darin
float sonneWeit(vec3 p,vec3 n,mat2 M,int k){vec3 q=(mSonneW*vec4(p+n*.16,1.)).xyz;if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998)))||q.z>1.)return 1.;float s=0.;vec2 t=1.6/vec2(textureSize(tSonneW,0));for(int i=0;i<k;i++)s+=step(q.z-.0002,textureLod(tSonneW,q.xy+M*VG[i*3+1]*t,0.).r);return s/float(k);}
// Sparfassung für Gras und Blätter, je Eckpunkt
float sonneKurz(vec3 p,vec3 n){vec3 q=(mSonne*vec4(p+n*.06,1.)).xyz;if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998))))return sonneWeit(p,n*.4,mat2(1.),2);return step(q.z,textureLod(tSonne,q.xy,0.).r)*(.25+.75*step(q.z,textureLod(tLaubT,q.xy,0.).r));}
float wesenS(vec3 p,vec3 n,float dreh);
float sonnenS(vec3 p,vec3 n,float dreh){
 vec3 q=(mSonne*vec4(p+n*.045,1.)).xyz;float c=cos(dreh),i=sin(dreh);mat2 M=mat2(c,i,-i,c);vec2 rd=min(q.xy,1.-q.xy);float rn=min(rd.x,rd.y);if(rn<.012)return sonneWeit(p,n,M,uGuete>.5?4:2);
 float bl=0.,nb=0.;int nB=uGuete>1.5?5:uGuete>.5?3:0,nP=uGuete>1.5?8:5;
 for(int k=0;k<nB;k++){float t=textureLod(tSonne,q.xy+M*VG[k*3]*.0075,0.).r;if(t<q.z){bl+=t;nb+=1.;}}
 float s=1.;if(uGuete<.5){s=0.;for(int k=0;k<4;k++)s+=step(q.z,textureLod(tSonne,q.xy+M*VG[k*3+1]*.0011,0.).r);s*=.25;}else if(nb>0.){float rad=clamp((q.z-bl/nb)*SONNE_TIEFE*.022/SONNE_BREITE,.0002,.0075);s=0.;for(int k=0;k<nP;k++)s+=step(q.z,textureLod(tSonne,q.xy+M*VG[(k*2+1)&15]*rad,0.).r);s/=float(nP);}
 vec2 wd=vec2(sin(uZeit*.9+p.z*.3),cos(uZeit*.7+p.x*.3))*.0009;if(s>0.)s*=laubS(vec3(q.xy+wd,q.z),dreh,.0024);if(s>0.)s*=wesenS(p,n,dreh);return s;}
${INNEN}
// Zwei Gitter in einer Karte: hinter dem für draußen liegt ein feineres für die Räume, sonst sickerte das Tageslicht durch die Mauern
vec3 gi(vec3 p,vec3 n,out float lampe){bool d=innen(p+n*.45)>.5;vec3 u=d?(p+n*.7-uGIb)*uGIm:(p+n*GISTOSS-uGIa)*uGIn;float N=d?uGIz.y:uGIz.x,T=1./float(textureSize(tGI,0).z),z=((d?4.*uGIz.x:0.)+clamp(u.z*N,.5,N-.5))*T;N*=T;vec4 a=texture(tGI,vec3(u.xy,z)),x=texture(tGI,vec3(u.xy,z+N)),y=texture(tGI,vec3(u.xy,z+2.*N)),w=texture(tGI,vec3(u.xy,z+3.*N));
 vec4 r=max(a*.12,a+x*n.x+y*n.y+w*n.z);lampe=r.a;return r.rgb*vec3(2.15,2.35,2.65);}
float latS(int k,vec3 p,vec3 n){vec3 d=p+n*.05-uLat[k].xyz,a=abs(d);vec3 f,o=vec3(0,1,0);float nr;if(a.x>=a.y&&a.x>=a.z){f=vec3(sign(d.x),0,0);nr=d.x>0.?0.:1.;}else if(a.y>=a.z){f=vec3(0,sign(d.y),0);o=vec3(0,0,1);nr=d.y>0.?2.:3.;}else{f=vec3(0,0,sign(d.z));nr=d.z>0.?4.:5.;}
 float m=dot(d,f);vec3 r=cross(f,o);vec2 u=.5+.5*vec2(dot(d,r),dot(d,o))/(m*1.03);float t=12./(12.-.12)-(12.*.12/(12.-.12))/m;vec2 T=vec2(1./6.,1./float(LAMPEN)),b=(vec2(nr,float(k))+clamp(u,.004,.996))*T;float s=0.;vec2 h=T*.0045;t-=.0006;if(uGuete<.5)return .5*(texture(tLat,vec3(b+h*.6,t))+texture(tLat,vec3(b-h*.6,t)));
 s+=texture(tLat,vec3(b+vec2(h.x,h.y*.4),t))+texture(tLat,vec3(b+vec2(-h.x*.4,h.y),t))+texture(tLat,vec3(b-vec2(h.x,h.y*.4),t))+texture(tLat,vec3(b+vec2(h.x*.4,-h.y),t));return s*.25;}
vec3 sondeEins(float k,vec3 r,float rau){vec2 u=okt(r);float l=rau*4.,a=floor(l),f=l-a;vec2 T=1./vec2(SONDEN,5.);u=clamp(u,.5/128.,1.-.5/128.);vec3 x=texture(tSonden,(vec2(k,a)+u)*T).rgb;if(f>.01)x=mix(x,texture(tSonden,(vec2(k,min(a+1.,4.))+u)*T).rgb,f);return x;}
vec3 sonde(vec3 p,vec3 r,float rau){vec3 a=sondeEins(uSondK.x,r,rau);return uSondK.z<.01?a:mix(a,sondeEins(uSondK.y,r,rau),uSondK.z);} // die zwei nächsten Rundblicke wählt licht.js
// Schatten der Zombies: eigene kleine Karte, links aus Sicht der Sonne, rechts aus Sicht der nächsten Laterne
uniform highp sampler2DShadow tWes;uniform mat4 mWesS,mWesL;uniform float uWesL;
float wesenS(vec3 p,vec3 n,float dreh){if(uWesL<-1.5)return 1.;vec4 q=mWesS*vec4(p+n*.020,1.);if(any(lessThan(q.xyz,vec3(.004,.004,0.)))||q.x>.496||q.y>.996||q.z>1.)return 1.;float c=cos(dreh),i=sin(dreh),s=0.;mat2 M=mat2(c,i,-i,c);for(int k=0;k<5;k++)s+=texture(tWes,vec3(q.xy+M*VG[k*3]*vec2(.0055,.011),q.z-.0015));return s*.2;}
float wesenL(int k,vec3 p,vec3 n){if(float(k)!=uWesL)return 1.;vec4 q=mWesL*vec4(p+n*.02,1.);if(q.w<.1)return 1.;q.xyz/=q.w;if(q.x<.504||q.x>.996||q.y<.004||q.y>.996||q.z>1.)return 1.;float s=0.;for(int j=0;j<4;j++)s+=texture(tWes,vec3(q.xy+VG[j*4]*vec2(.0035,.007),q.z-.0008));return s*.25;}
float D_GGX(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float V_S(float nv,float nl,float a){return .5/(mix(2.*nl*nv,nl+nv,a)+1e-4);}
vec2 dfg(float nv,float r){vec4 c=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(c.x*c.x,exp2(-9.28*nv))*c.x+c.y;return vec2(-1.04,1.04)*a+c.zw;}
`;
