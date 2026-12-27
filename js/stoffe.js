// Ein großer Shader für alles, was in der Welt steht. Je Stoff ein #define, damit nur bezahlt wird, was gebraucht wird.
import * as T from '../lib/three.module.js';
import { PI, HIMMEL, DUNST, LICHT } from './glsl.js';

export const U = {}; // gemeinsame Uniforms, von allen Materialien geteilt
export const SONNE_BREITE = 58, SONNE_TIEFE = 260, SONDEN = 14; // nahe Schattenkarte in Metern; Zahl der Spiegelsonden

const BREIT = `#define SONNE_BREITE ${SONNE_BREITE}.
#define SONNE_TIEFE ${SONNE_TIEFE}.
#define SONDEN ${SONDEN}.
#define GISTOSS 1.1
`;
// Bei der Waffe wird der Sonnenschatten je Eckpunkt berechnet: ganz nah am Auge sähe man sonst das Korn der weichen Schatten.
const VERT = `
#ifdef WAFFE
#define ECKLICHT
#endif
#ifdef ECKLICHT
${PI}${BREIT}${LICHT}
out float vSs;
#else
uniform float uZeit;
#endif
#ifdef LEICHT
uniform vec3 uSonne; out vec3 vUm;
#endif
invariant gl_Position;
in vec4 d,e;
#ifdef FALL
in vec4 mitte;
#endif
#if defined(FALL)||defined(GRAS)
#ifndef ECKLICHT
uniform sampler2D tBoden;uniform vec3 uBoden;vec4 bodenK(vec2 p){return textureLod(tBoden,(p-uBoden.xy)*uBoden.z,0.);}
#endif
#endif
#ifdef KNOCHEN
in vec4 kn,kg;uniform highp sampler2D tKn;uniform mat4 uPVg,uPVvor;out vec3 vR;out vec3 vJetzt,vVor;
void knochen(int z,out vec4 a,out vec4 b,out vec4 c){a=b=c=vec4(0.);for(int i=0;i<4;i++){float w=kg[i];if(w<=0.)continue;int k=int(kn[i]+.5)*3;a+=w*texelFetch(tKn,ivec2(k,z),0);b+=w*texelFetch(tKn,ivec2(k+1,z),0);c+=w*texelFetch(tKn,ivec2(k+2,z),0);}}
#endif
 out vec3 vP,vN; out vec2 vU; out vec4 vD,vE; uniform mat4 uPW;
void main(){
#ifdef KNOCHEN
 vec4 r=vec4(position*2.,1.),a,b,c;knochen(0,a,b,c);vec4 p=vec4(dot(a,r),dot(b,r),dot(c,r),1.);vN=vec3(dot(a.xyz,normal),dot(b.xyz,normal),dot(c.xyz,normal));vR=r.xyz;
 vec4 q=uPVg*p;vJetzt=q.xyw;knochen(1,a,b,c);q=uPVvor*vec4(dot(a,r),dot(b,r),dot(c,r),1.);vVor=q.xyw;
#else
#ifdef USE_INSTANCING
 mat4 MM=modelMatrix*instanceMatrix;
#else
 mat4 MM=modelMatrix;
#endif
 vec4 p=MM*vec4(position,1.); vN=mat3(MM)*normal;
#endif
#ifdef GRAS
 // Grasfeld, das mit dem Auge mitwandert: Büschel sitzen auf einem festen Raster und rücken am Rand nach
 {vec2 a=mod(instanceMatrix[3].xz-cameraPosition.xz+GRASWEIT,2.*GRASWEIT)-GRASWEIT+cameraPosition.xz;vec4 bk=bodenK(a);float zz=fract(sin(dot(floor(a*7.),vec2(12.9898,78.233)))*43758.5453),fe=length(a-cameraPosition.xz)/GRASWEIT;
  float da=(1.-smoothstep(.12,.45,bk.g+(zz-.5)*.3))*(1.-smoothstep(.25,.8,bk.b+(zz-.5)*.5))*step(.06,bk.a+zz*.1)*(1.-smoothstep(.72,.98,fe));vec3 r=mat3(instanceMatrix)*position;float ho=.55+.75*zz;p=vec4(a.x+r.x,bk.r-.015+r.y*da*ho,a.y+r.z,1.);p.xz+=e.w*.06*vec2(sin(uZeit*1.7+a.x*.7+a.y*.4),cos(uZeit*1.3+a.y*.8));vN=normalize(mix(vN,vec3(0.,1.,0.),.55));if(da<.05)p.y-=9.;}
#endif
#ifdef FALL
 {float t=uZeit*mitte.w+mitte.z,f=fract(t),i=floor(t),k=mitte.z*40.+i*2.4,w=uZeit*(1.1+mitte.z)+k;float a=sin(w)*1.1,b=k+uZeit*.9;mat3 M=mat3(cos(b),0.,-sin(b),0.,1.,0.,sin(b),0.,cos(b))*mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a))*mat3(cos(w*.7),sin(w*.7),0.,-sin(w*.7),cos(w*.7),0.,0.,0.,1.);p.xyz=M*position;vN=M*normal;
  vec2 m=vec2(mitte.x+3.4*f+.42*sin(w)*cos(b*.3)+(fract(k)-.5)*5.,mitte.y-2.2*f+.42*sin(w*.8+1.)+(fract(k*3.)-.5)*5.);float gr=bodenK(m).r;p.xyz+=vec3(m.x,mix(gr+7.2,gr-.6,f)+.10*cos(w*2.),m.y);}
#endif
#ifdef BLATT
 float w=e.w; p.xyz+=w*vec3(sin(uZeit*1.3+p.x*1.1+p.z*.7),.6*sin(uZeit*1.9+p.x*2.+p.y),cos(uZeit*1.1+p.z*1.3+p.y*.6))*.05+w*vec3(sin(uZeit*5.3+d.w*40.),sin(uZeit*6.1+d.w*70.),0.)*.008;
#endif
 vP=p.xyz; vU=uv; vD=d; vE=e;
#ifdef USE_INSTANCING_COLOR
 vD.w=fract(vD.w*.35+instanceColor.r);vE.y*=instanceColor.g;vD.z=instanceColor.b;
#endif
#ifdef KNOCHEN
 vU*=5.2;
#endif
#ifdef WAFFE
 gl_Position=uPW*viewMatrix*p; gl_Position.z=mix(-gl_Position.w,gl_Position.z,.06);vSs=.5*(sonnenS(p.xyz,normalize(vN),0.)+sonnenS(p.xyz,normalize(vN),1.1));
#else
 gl_Position=projectionMatrix*viewMatrix*p;
#endif
#ifdef LEICHT
 {vec3 n=normalize(vN);if(dot(n,cameraPosition-p.xyz)<0.)n=-n;vSs=sonneKurz(p.xyz,uSonne*3.);float lam;vUm=gi(p.xyz,n,lam);vUm+=uWarm*lam*uLatF[0].y;for(int k=0;k<5;k++){vec3 l=uLat[k].xyz-p.xyz;float d2=dot(l,l),r=uLat[k].w;if(d2<r*r){float ab=1.-pow(sqrt(d2)/r,4.);vUm+=uWarm*uLatF[k].x*ab*ab/(d2+.75)*(.25+.75*max(dot(n,l)/sqrt(d2),0.))*latS(k,p.xyz,n)*wesenL(k,p.xyz,n);}}}
#endif
}`;

// Moos und Nässe gelten für fast alle Stoffe
const NASS = `
float moosM=0.,deck=1.;
void moosig(float h,float off,float auf,vec4 g,vec4 m,float s){float n=vD.z*.95+auf*.16+(1.-off)*.55+(m.g-.5)*.95+(g.b-.5)*1.1-h*.55-.66;n+=.20;moosM=smoothstep(.0,.40,n)*s;if(moosM<.004)return;vec3 a=abs(N0);vec2 u=a.y>.6?vP.xz:a.x>a.z?vP.zy:vP.xy;vec4 t=texture(tM,u*1.35);
 vec3 c=mix(vec3(.038,.050,.018),vec3(.105,.112,.034),g.r*.6+m.b*.4)*t.g/.13;c=mix(c,vec3(.10,.082,.045)*t.g/.13,smoothstep(.45,.75,m.r)*.6);farbe=mix(farbe,c*mix(.45,1.15,t.a),moosM);rau=mix(rau,.96,moosM);N=normalize(mix(N,beule(N0,(moosM*.6+t.a*.5)*.03,1.),moosM*.85));ao*=mix(1.,mix(.6,1.,t.a),moosM);}
void nassen(float h,float off,float auf,vec4 g,vec4 m,float s){float platz=0.;
 float film=smoothstep(.30,.72,m.r*.55+g.a*.55+auf*.30-h*.32+platz*.5-.12)*s*uNass*mix(1.,.25,moosM);float feucht=klemm(uNass*s*(.45+.4*auf+.35*g.g+platz*.4));
 farbe*=mix(1.,.50,feucht*(1.-moosM*.5));rau=mix(rau,mix(.42,.13,film),film*.95);N=normalize(mix(N,N0,film*.62));
 float pf=smoothstep(.25,.62,vE.x+(m.g-.5)*.35-h*.22)*step(.5,N0.y+vE.x*.3)*uNass;if(pf>.01){farbe*=mix(1.,.55,pf);vec3 w=normalize(vec3((m.rg-.5)*.012,1.).xzy);N=normalize(mix(N,w,pf));rau=mix(rau,.045,pf);ao=mix(ao,1.,pf*.7);}}
`;

const FRAG = `precision highp float; precision highp int;
in vec3 vP,vN; in vec2 vU; in vec4 vD,vE; layout(location=0) out vec4 aus;
uniform sampler2D tF,tN,tM; uniform float uNass,uSonde; uniform vec2 uBild; uniform sampler2D tAO;
${PI}${HIMMEL}${DUNST}
${BREIT}${LICHT}
#if defined(WAFFE)||defined(LEICHT)
in float vSs;
#endif
#ifdef LEICHT
in vec3 vUm;
#endif
#ifdef KNOCHEN
in vec3 vR,vJetzt,vVor;uniform float uWeg;uniform vec4 uHieb[5];
#endif
uniform sampler2D tNebel;uniform float uKorn;vec4 nebel=vec4(0.,0.,0.,1.);
vec3 N0,V; vec3 farbe,N; float rau,metall,ao,durch; vec3 glut;
mat3 tbn(vec3 n,vec2 uv){vec3 a=dFdx(vP),b=dFdy(vP);vec2 s=dFdx(uv),t=dFdy(uv);vec3 p=cross(b,n),q=cross(n,a),x=p*s.x+q*t.x,y=p*s.y+q*t.y;float m=inversesqrt(max(dot(x,x),dot(y,y))+1e-12);return mat3(x*m,y*m,n);}
uniform highp sampler2D tTiefe,tVor;uniform mat4 uPV,uPVvor;uniform vec4 uPr;
float aoHol(){vec2 p=gl_FragCoord.xy*.5-.5,f=fract(p);ivec2 b=ivec2(floor(p)),M=textureSize(tAO,0)-1;float z=1./gl_FragCoord.w,s=0.,g=0.;vec4 nb=vec4(0.);
#ifdef WAFFE
 z=dot(vP-cameraPosition,-vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z));
#endif
 for(int i=0;i<4;i++){ivec2 o=ivec2(i&1,i>>1);vec2 t=texelFetch(tAO,clamp(b+o,ivec2(0),M),0).rg;float w=((o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y)+.02)*(max(0.,1.-abs(t.g-z)/(z*.03+.02))+.001);s+=t.r*w;g+=w;nb+=texelFetch(tNebel,clamp(b+o,ivec2(0),M),0)*w;}
#ifndef WAFFE
 nebel=nb/g;
#endif
 return s/g;}
// Spiegelung im Bildraum: Strahl durch das Tiefenbild, Farbe aus dem letzten Bild
vec4 spiegel(vec3 p,vec3 r,float rauh){if(uGuete<.5||uSonde>.5)return vec4(0.);int n=uGuete>1.5?26:14;float j=ign(gl_FragCoord.xy+3.+uKorn),t=.05,dt=.10,lt=0.;for(int i=0;i<n;i++){lt=t;t+=dt*(.6+.8*j*float(i==0));dt*=uGuete>1.5?1.22:1.42;vec4 q=uPV*vec4(p+r*t,1.);if(q.w<.05)break;vec2 u=q.xy/q.w*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float zs=uPr.z*uPr.w/(uPr.w-texture(tTiefe,u).r*(uPr.w-uPr.z));float d=q.w-zs;
  if(d>0.){float a=lt,b=t;for(int k=0;k<5;k++){float m=(a+b)*.5;q=uPV*vec4(p+r*m,1.);u=q.xy/q.w*.5+.5;zs=uPr.z*uPr.w/(uPr.w-texture(tTiefe,u).r*(uPr.w-uPr.z));if(q.w>zs)b=m;else a=m;}if(abs(q.w-zs)>.12+t*.05){continue;}vec4 v=uPVvor*vec4(p+r*b,1.);vec2 w=v.xy/v.w*.5+.5;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)break;vec2 e=smoothstep(vec2(0.),vec2(.09,.07),w)*smoothstep(vec2(0.),vec2(.09,.05),1.-w);return vec4(textureLod(tVor,w,max(0.,rauh-.05)*b*6.).rgb,e.x*e.y);}}return vec4(0.);}
vec3 beule(vec3 n,float h,float s){vec3 a=dFdx(vP),b=dFdy(vP),r=cross(b,n),q=cross(n,a);float dt=dot(a,r);vec3 g=sign(dt)*(dFdx(h)*r+dFdy(h)*q);return normalize((abs(dt)+1e-14)*n-s*g);}
vec4 R3(vec3 p){return texture(tR,p);}
${NASS}
/* STOFF */
void main(){
 V=normalize(cameraPosition-vP);N0=normalize(vN);
#ifdef ZWEI
 if(!gl_FrontFacing)N0=-N0;
#endif
 N=N0;metall=0.;ao=1.;durch=0.;glut=vec3(0.);rau=.8;farbe=vec3(.5);float sao=1.;if(uSonde<.5)sao=aoHol();
 stoff();
 float nv=max(dot(N,V),.02);
 // Glanz-Kantenglättung: wo die Normale im Pixel stark schwankt, wird es rauer statt zu flimmern
 vec3 na=dFdx(N),nb=dFdy(N);float a=max(rau*rau,.002);a=sqrt(klemm(a*a+min(.18,.35*(dot(na,na)+dot(nb,nb)))));rau=sqrt(a);
 vec3 F0=mix(vec3(.04),farbe,metall),diff=farbe*(1.-metall);float ss=1.;
#ifndef FERN
 float dr=ign(gl_FragCoord.xy+uKorn)*6.2832;ss=1.;
#else
 float dr=0.;
#endif
 vec3 L=uSonne;float nl=dot(N,L);vec3 licht=vec3(0.),glanz=vec3(0.);
 if((nl>0.&&dot(N0,L)>-.05)||durch>0.){
#if defined(WAFFE)||defined(LEICHT)
  ss=vSs;
#elif !defined(FERN)
  ss=sonnenS(vP,N0*(dot(N0,L)<0.?-1.:1.),dr);
#else
  ss=sonneWeit(vP,N0*3.,mat2(1.),2);
#endif
  vec3 S=uSonnenlicht*ss;float nn=max(nl,0.);licht+=S*nn;if(durch>0.)licht+=S*durch*(.35*max(-nl,0.)+.55*pow(max(dot(-V,L),0.),4.));
  vec3 H=normalize(V+L);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);if(nn>0.)glanz+=S*nn*D_GGX(nh,a)*V_S(nv,nn,a)*(F0+(1.-F0)*pow(klemm(1.-vh),5.))*PI;}
#ifdef LEICHT
 licht+=vUm*ao*sao;glanz+=vUm*ao*sao*.05;
#elif !defined(FERN)
 for(int k=0;k<5;k++){vec3 l=uLat[k].xyz-vP;float d2=dot(l,l),r=uLat[k].w;if(d2>r*r)continue;float d=sqrt(d2);l/=d;float n=dot(N,l),w=durch>0.?.4:0.;if(n<=0.&&w==0.)continue;float ab=klemm(1.-pow(d/r,4.));ab*=ab/(d2+.75);float s=latS(k,vP,N0)*wesenL(k,vP,N0);vec3 S=uWarm*uLatF[k].x*ab*s;n=max(n,0.);
  licht+=S*(n+w*.5);vec3 H=normalize(V+l);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);glanz+=S*n*D_GGX(nh,max(a,.012))*V_S(nv,n,a)*(F0+(1.-F0)*pow(klemm(1.-vh),5.))*PI;}
 float lam;vec3 G=gi(vP,N,lam);ao*=sao;licht+=(G+uWarm*lam*uLatF[0].y)*ao;
 vec3 rf=reflect(-V,N);rf=normalize(mix(rf,N,a*a));float lr=lam,frei=.8;vec3 sp=sonde(vP,rf,rau);if(uGuete>.5){vec3 Gr=gi(vP,rf,lr);frei=klemm(dot(Gr,vec3(.33))/(dot(sonde(vP,rf,1.),vec3(.33))+.02)*.85);}float so=klemm(pow(nv+ao,exp2(-16.*a-1.))-1.+ao);
 vec2 e=dfg(nv,rau);sp*=mix(frei,1.,metall*.35);
#if !defined(BLATT)&&!defined(WAFFE)
 if(rau<.34){vec4 sr=spiegel(vP+N0*.01,rf,rau);sp=mix(sp,sr.rgb,sr.a*smoothstep(.34,.2,rau));}
#endif
 sp*=so;
 glanz+=(sp+uWarm*lr*uLatF[0].y*.25*ao)*(F0*e.x+e.y);
#else
 vec3 am=mix(vec3(.16,.15,.13),vec3(.42,.50,.62),N.y*.5+.5);licht+=am*ao;
#endif
 vec3 c=diff*licht+glanz+glut;
 c=dunst(c,cameraPosition,vP);c=c*nebel.a+nebel.rgb;
 c=min(c,vec3(60.));if(uSonde<.5)c/=1.+max(c.r,max(c.g,c.b)); // gestaucht, damit die Kantenglättung auch bei Glanzlichtern greift; bild.js macht es rückgängig
#ifdef WASSER
 if(uSonde>.5)discard;float Fw=klemm(F0.x+(1.-F0.x)*pow(1.-nv,4.)),ti=smoothstep(.10,.26,vE.x);aus=vec4(c*ti,ti*(Fw+(1.-Fw)*mix(.35,.8,klemm(vE.x))));
#else
#ifdef KNOCHEN
 // Bildbewegung in Pixeln, in den Alphakanal gepackt: die zeitliche Glättung holt sich damit das richtige alte Pixel
 vec2 v=(vJetzt.xy/vJetzt.z-vVor.xy/vVor.z)*.5*uBild,k=clamp(floor(sign(v)*sqrt(abs(v)/24.)*15.+.5),-15.,15.)+16.;aus=vec4(c,2.+k.x+32.*k.y);
#else
 aus=vec4(c,1.);
#endif
#endif
}`;

const TEIL = {
  ziegel: `
// Backstein im Klosterformat: Läufer und Binder im Wechsel, helle Fugen, Reste von Kalk. Maße in Metern, damit die Schichten um die Ecke laufen.
void stoff(){ vec4 g=R3(vP*.085),m=R3(vP*.47),k=R3(vP*2.1),f=R3(vP*8.3);vec2 u=vU+vec2(0.,(m.a-.5)*.012);float px=max(length(dFdx(vU)),length(dFdy(vU))),nahe=1.-smoothstep(.012,.05,px);
 float H=.088,r=floor(u.y/H),v=mod(r,2.),L=v<.5?.32:.165,x=u.x/L+v*.25+fract(r*.37)*.12;vec2 z=vec2(floor(x),r),q=vec2(fract(x)*L,fract(u.y/H)*H),e=min(q,vec2(L,H)-q);vec4 w=R3(vec3(z.x*.173+.07,z.y*.117,v*.5+.2)),w2=R3(vec3(z.x*.071,z.y*.219+.4,.7));
 float rd=min(e.x,e.y)+(k.g-.5)*.006+(f.r-.5)*.004,fu=1.-smoothstep(.0055,.0105+px,rd);fu=mix(.20,fu,nahe);
 vec3 st=mix(vec3(.225,.092,.055),vec3(.365,.185,.115),w.r);st=mix(st,vec3(.40,.265,.165),smoothstep(.60,.85,w2.g));st=mix(st,vec3(.115,.070,.060),smoothstep(.66,.84,w.b)*.8);st=mix(st,vec3(.30,.145,.09),1.-nahe*.85);st*=mix(.72,1.2,f.g)*mix(.72,1.2,m.g)*mix(.8,1.12,g.r);
 vec3 mo=mix(vec3(.30,.27,.22),vec3(.44,.41,.35),k.r)*mix(.75,1.1,m.r);farbe=mix(st,mo,fu);
 float ka=smoothstep(.72-vE.z*.62,.92-vE.z*.62,g.g*.45+m.b*.35+k.b*.20)*step(.01,vE.z);farbe=mix(farbe,mix(vec3(.46,.43,.37),vec3(.56,.53,.47),k.r)*mix(1.,.86,fu),ka*mix(.55,.9,f.b));
 float b=ueber(vP),fuss=smoothstep(1.5,.0,b+(m.r-.5)*1.4);farbe*=mix(1.,.62,fuss);farbe=mix(farbe,vec3(.105,.115,.065),fuss*smoothstep(.45,.75,g.b)*.45);farbe*=mix(vec3(1.),vec3(.55,.52,.48),smoothstep(.56,.84,R3(vec3(vP.x*1.3,vP.y*.12,vP.z*1.3)).r)*.6);
 float ho=-fu*.0065*(1.-ka*.7)+(f.r-.5)*.004+(k.g-.5)*.004;if(nahe>.02)N=beule(N0,ho*nahe,1.);rau=.92;ao=mix(1.,.78,fu*nahe)*vD.y;farbe*=mix(.5,1.,vD.y);moosig(.5,vD.y,N0.y,g,m,.75);nassen(.5,vD.y,N0.y,g,m,.55+.4*fuss);
}`,
  fassade: `
// Verputzte Wand. vE.y: 0 weiß, .6 gelb wie im Innenhof, 1 Fensterrahmen; vE.z: aufgemalte Quader
void stoff(){ vec4 g=R3(vP*.085),m=R3(vP*.6),k=R3(vP*3.1),l=R3(vec3(vP.x*1.7,vP.y*.13,vP.z*1.7));vec2 u=vU*.5,u2=mat2(.8,-.6,.6,.8)*vU*.41+.37;vec4 t=texture(tF,u),n=texture(tN,u),t2=texture(tF,u2),n2=texture(tN,u2);float w=smoothstep(.4,.6,g.g+(t.a-t2.a)*.25);t=mix(t,t2,w);n=mix(n,n2,w);
 float b=ueber(vP),px=max(length(dFdx(vU)),length(dFdy(vU)));float gelb=smoothstep(.3,.5,vE.y),rahm=step(.9,vE.y);vec3 c=mix(mix(vec3(.55,.535,.49),vec3(.62,.61,.57),g.r),mix(vec3(.56,.395,.165),vec3(.63,.475,.225),g.r),gelb);c=mix(c,vec3(.45,.35,.19),rahm);
 if(vE.z>.5){float nahe=1.-smoothstep(.02,.09,px),H=.46,r=floor(b/H),L=.92,x=vU.x/L+mod(r,2.)*.5;vec2 q=vec2(fract(x)*L,fract(b/H)*H),e=min(q,vec2(L,H)-q);float d=min(e.x,e.y),un=smoothstep(4.65,4.5,b),li=(1.-smoothstep(.012,.020+px,d)),fe=smoothstep(.05,.062+px,d);vec4 z=R3(vec3(floor(x)*.17,r*.13,.3));
  vec3 q1=c*mix(1.12,1.12-.30*fe*mix(.75,1.15,k.g),nahe*.9+.1)*mix(.90,1.08,z.r);q1=mix(q1,c*.62,li*nahe*.8);c=mix(c*1.04,q1,un);float bd=smoothstep(4.42,4.48,b)*smoothstep(4.80,4.74,b);c=mix(c,c*.80,bd*.7);}
 float alt=smoothstep(.50,.78,g.b*.6+m.b*.4);farbe=c*mix(vec3(1.),t.rgb/vec3(.5,.49,.45),mix(.12,.50,alt))*mix(.86,1.08,m.g);float rand=vD.y,fuss=smoothstep(1.1,.0,b+(m.r-.5)*1.1);farbe*=mix(vec3(.5,.46,.40),vec3(1.),smoothstep(.1,.75,rand+m.r*.4-.2));farbe*=mix(vec3(1.),vec3(.60,.57,.50),fuss*.85);farbe*=mix(vec3(1.),vec3(.66,.63,.56),smoothstep(.52,.85,l.r)*.55);
 mat3 M=tbn(N0,vU);N=normalize(M*vec3((n.xy*2.-1.)*mix(.30,.8,alt),1.));rau=mix(.90,.62,smoothstep(.5,.8,l.r)*uNass*.7);ao=mix(.55,1.,rand);nassen(t.a,1.,N0.y,g,m,.30*fuss+.08);}`,
  ziegeldach: `
// Mönch und Nonne: Reihen aus Hohlziegeln. vU.x quer, vU.y die Schräge hinab
void stoff(){ vec4 g=R3(vP*.10),m=R3(vP*.55),k=R3(vP*2.7);float px=max(length(dFdx(vU)),length(dFdy(vU))),nahe=1.-smoothstep(.03,.12,px);vec2 q=vec2(vU.x/.20,vU.y/.33);float sp=floor(q.x);q.y+=fract(sp*.61803)*.10;float r=floor(q.y),x=fract(q.x)-.5,y=fract(q.y);vec4 w=R3(vec3(sp*.137+.05,r*.173,.4)),w2=R3(vec3(sp*.031,r*.29+.3,.8));
 float mo=cos(x*6.28319),berg=mo*.5+.5;vec3 c=mix(vec3(.235,.085,.045),vec3(.42,.175,.085),w.r);c=mix(c,vec3(.47,.255,.13),smoothstep(.62,.85,w2.g)*.8);c=mix(c,vec3(.125,.070,.052),smoothstep(.60,.80,w.b)*.75);c=mix(c,vec3(.31,.128,.066),1.-nahe*.8);c*=mix(.70,1.16,g.r)*mix(.8,1.15,m.g);
 float na=smoothstep(.10,.0,y)*.75+smoothstep(.30,.0,berg)*.55;c*=1.-na*nahe*.75-(1.-nahe)*.16;c=mix(c,mix(vec3(.10,.105,.055),vec3(.16,.15,.085),k.r),smoothstep(.55,.80,g.b*.6+m.b*.4)*(.35+.4*(1.-berg)));farbe=c*mix(.45,1.,vD.y);
 mat3 M=tbn(N0,vU);vec3 h=vec3(sin(x*6.28319)*.95,-.20-.9*smoothstep(.06,.0,y),1.);N=normalize(M*mix(vec3(0.,0.,1.),h,nahe*.85));rau=mix(.62,.86,k.g);ao=(1.-.35*na*nahe)*vD.y;nassen(.4,vD.y,.5,g,m,.42);}`,
  kupfer: `
void stoff(){ vec4 g=R3(vP*.7),m=R3(vP*2.9);farbe=mix(vec3(.085,.19,.165),vec3(.17,.32,.27),g.r)*mix(.7,1.2,m.g);farbe=mix(farbe,vec3(.07,.06,.045),smoothstep(.6,.85,m.b)*.5);rau=.55;N=beule(N0,m.r*.01,1.);}`,
  boden: `
// Boden: Rasen, Kies und Erde nach der Karte (vE.y Kies, vE.z Erde und Laub)
uniform sampler2D tL;
vec4 h4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
// Gefallenes Laub: in jedem Kästchen höchstens ein Blatt, gedreht und verrückt
vec4 laub(vec2 u,float s,float n,float dicht,float px,out vec4 z){vec2 q=u*s+n*3.7,b=floor(q);z=h4(b+n*57.);if(z.x>dicht)return vec4(0.);float w=z.y*6.2832,c=cos(w),i=sin(w);vec2 p=mat2(c,i,-i,c)*(q-b-.5-(z.zw-.5)*.30)*(1.30+.5*z.z)+.5;if(any(lessThan(p,vec2(.02)))||any(greaterThan(p,vec2(.98))))return vec4(0.);int k=int(z.w*5.99);vec2 a=k<3?vec2(float(k),0.):k==3?vec2(0.,1.):k==4?vec2(2.,1.):vec2(1.,2.);vec4 t=textureLod(tL,vec2((a.x+p.x)/6.,1.-(a.y+1.-p.y)/3.),log2(max(1e-4,px*s*1.5*float(textureSize(tL,0).x)/6.)));return t;}
void stoff(){ vec2 u=vP.xz;vec4 g=R3(vP*.071),m=R3(vP*.43),k=R3(vP*1.9),f=R3(vec3(u*7.1,.3).xzy);vec4 t=texture(tF,u*.55),n=texture(tN,u*.55),o=texture(tM,u*.8);
 // An Steilhängen kommt das Muster von der Seite, sonst zieht es Fäden; dort hält sich weniger Gras
 float sh=smoothstep(.80,.55,N0.y);bool qx=abs(N0.x)>abs(N0.z);{vec3 a=dFdx(vP),c=dFdy(vP);if(sh>0.){vec2 v=qx?vP.zy:vP.xy,vx=qx?a.zy:a.xy,vy=qx?c.zy:c.xy;t=mix(t,textureGrad(tF,v*.55,vx*.55,vy*.55),sh);n=mix(n,textureGrad(tN,v*.55,vx*.55,vy*.55),sh);o=mix(o,textureGrad(tM,v*.8,vx*.8,vy*.8),sh);}}
 float px=length(fwidth(u)),nahe=1.-smoothstep(.015,.07,px);
 float ki=smoothstep(.36,.64,vE.y+(m.g-.5)*.55+(f.r-.5)*.25)*(1.-sh),er=smoothstep(.30,.75,vE.z+sh*.42+(m.b-.5)*.5+(k.g-.5)*.3)*(1.-ki);
 // Rasen, herbstlich und feucht
 float w=smoothstep(.25,.6,g.g*.5+m.r*.5+(o.a-t.a)*.3);vec3 ra=mix(t.rgb*.55,mix(vec3(.072,.098,.024),vec3(.125,.115,.034),smoothstep(.3,.75,g.b*.6+k.b*.4))*o.g/.12,mix(.72,1.,w))*mix(.70,1.18,f.g)*mix(.8,1.15,m.b);
 // Erde mit Laub
 vec3 ed=t.rgb*vec3(.62,.55,.48);
 // Kies: helle Steinchen, festgefahrener Sand dazwischen
 vec3 sa=mix(vec3(.225,.195,.150),vec3(.330,.295,.235),g.r*.5+m.r*.5)*mix(.8,1.15,t.g/.2);float st=0.,hs=0.;vec2 gr=vec2(0.);if(nahe>.02&&uGuete>.5){vec2 q=u*26.,b=floor(q),fr=fract(q);float d1=9.;vec2 zi=b;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=b+vec2(i,j);vec2 r=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);vec2 e=vec2(i,j)+r*.8+.1-fr;float d=dot(e,e);if(d<d1){d1=d;zi=c;gr=e;}}float a=fract(sin(dot(zi,vec2(41.3,289.1)))*24634.63);st=smoothstep(.20,.10,d1)*step(.30,a)*nahe;hs=a;sa=mix(sa*.92,mix(vec3(.20,.185,.165),vec3(.47,.43,.36),fract(a*7.3)),st*.75);}
 farbe=mix(ra,ed,er*.85);farbe=mix(farbe,sa,ki);
 vec2 kipp=vec2(0.);float lb=0.;{float da=clamp(er*1.1+vE.z*.35+smoothstep(.55,.8,g.r)*.05+.012,0.,.93)*(1.-ki*.55)*(1.-sh),nl=1.-smoothstep(.02,.09,px);int nL=uGuete>1.5?4:uGuete>.5?3:2;for(int i=0;i<nL;i++){vec4 z,l=laub(u,6.4+float(i)*.9,float(i)+1.,da,px,z);float al=smoothstep(.25,.55,l.a);if(al<=0.)continue;float gr=dot(l.rgb,vec3(.35,.5,.15));vec3 c=mix(vec3(gr)*1.1,l.rgb,.45)*mix(mix(vec3(1.7,1.02,.32),vec3(1.5,.60,.24),smoothstep(.3,.8,z.z)),vec3(.62,.42,.28),smoothstep(.55,.95,z.w))*mix(.55,1.05,z.y);farbe=mix(farbe,c,al);kipp=mix(kipp,(z.yz-.5)*.7,al);lb=max(lb,al);}lb*=nl;farbe=mix(farbe,mix(farbe,vec3(.17,.092,.030),da*.6),1.-nl);}float rand=clamp(vD.y,0.,1.);farbe*=mix(.55,1.,rand);mat3 M=tbn(N0,u);vec3 nn=vec3((n.xy*2.-1.)*mix(1.2,.45,ki),1.);nn.xy-=gr*st*ki*1.5*(1.-lb);nn.xy=mix(nn.xy,kipp,lb*.8);N=normalize(M*nn);if(sh>0.){vec2 s=n.xy*2.-1.;N=normalize(mix(N,normalize(N0+(qx?vec3(0.,s.y,s.x):vec3(s,0.))*1.1),sh));}if(dot(N,N0)<0.)N=N0;rau=mix(.95,.86,ki);ao=mix(1.,.85,ki*(1.-st)*nahe);
 nassen(t.a,1.,N0.y,g,m,mix(.35,.85,ki));}`,
  stein: `
void stoff(){ vec4 t=texture(tF,vU),n=texture(tN,vU);vec4 g=R3(vP*.11),m=R3(vP*.57),k=R3(vP*2.3);float h=t.a;
 vec3 b=t.rgb/vec3(.27,.202,.13);float gr=dot(b,vec3(.33));float id=vD.w,ton=vE.y;
 vec3 pal=mix(vec3(.175,.182,.192),vec3(.262,.250,.228),smoothstep(.2,.8,id));pal=mix(pal,vec3(.245,.205,.162),smoothstep(.86,.97,id));pal=mix(pal,vec3(.135,.145,.158),smoothstep(.16,.05,id));
 farbe=pal*mix(vec3(gr),b,.30)*mix(.62,1.32,ton)*mix(.72,1.25,g.r);
 mat3 M=tbn(N0,vU);vec3 q=vec3(n.xy*2.-1.,0.);q.xy*=1.15;q.z=sqrt(max(.05,1.-dot(q.xy,q.xy)));N=normalize(M*q);rau=mix(.62,.95,n.b);
 float off=vD.y,kante=vD.x;farbe*=mix(.35,1.,smoothstep(.0,.75,off));ao=mix(.45,1.,off)*mix(.75,1.,h);
 farbe=mix(farbe,farbe*1.35+.012,kante*smoothstep(.35,.7,m.g+h*.3)*.6);
 float auf=N0.y;moosig(h,off,auf,g,m,1.);
 // Schmutz läuft aus den Fugen, Flechten in Flecken
 farbe=mix(farbe,vec3(.24,.24,.19),smoothstep(.66,.74,k.b)*smoothstep(.55,.7,m.b)*.45*(1.-moosM));
 nassen(h,off,auf,g,m,1.);
}`,
  dach: `
void stoff(){ vec4 t=texture(tF,vU),n=texture(tN,vU);vec4 g=R3(vP*.23),m=R3(vP*1.1);float ton=vE.y;vec3 b=t.rgb/vec3(.27,.202,.13);float gr=dot(b,vec3(.33));
 vec3 pal=mix(vec3(.12,.052,.036),vec3(.25,.105,.058),ton);pal=mix(pal,vec3(.085,.07,.062),smoothstep(.55,.95,vD.w)*.8);farbe=pal*mix(vec3(gr),b,.3)*mix(.6,1.35,g.r);
 mat3 M=tbn(N0,vU);vec3 q=vec3((n.xy*2.-1.)*.9,1.);N=normalize(M*q);rau=mix(.5,.85,n.b);ao=mix(.35,1.,vD.y);farbe*=mix(.4,1.,vD.y);farbe*=1.+vD.x*.25;moosig(t.a,vD.y,.3,g,m,.8);nassen(t.a,vD.y,.45,g,m,.7);
}`,
  erde: `
void stoff(){ vec4 t=texture(tF,vU),n=texture(tN,vU);farbe=t.rgb*(vE.y>.6?vec3(.75,.72,.68):vec3(.55,.5,.45));mat3 M=tbn(N0,vU);vec3 q=vec3(n.xy*2.-1.,.9);N=normalize(M*q);rau=.9;ao=mix(.3,1.,vD.y);farbe*=ao;vec4 g=R3(vP*.11),m=R3(vP*.57);moosig(t.a,.35,N0.y,g,m,1.);nassen(t.a,.8,N0.y,g,m,1.);}`,
  holz: `
void stoff(){ vec4 t=texture(tF,vU),n=texture(tN,vU);vec4 g=R3(vP*.35),m=R3(vP*1.7);vec3 b=t.rgb/vec3(.145,.122,.095);float ton=vE.y;vec3 pal=mix(vec3(.075,.057,.043),vec3(.23,.175,.125),ton);
 float la=step(.27,vE.z)*step(vE.z,.4);pal=mix(pal,vec3(.07,.10,.085),la);farbe=pal*mix(vec3(dot(b,vec3(.33))),b,.6)*mix(.7,1.35,g.r);
 mat3 M=tbn(N0,vU);vec3 q=vec3((n.xy*2.-1.)*1.2,0.);q.z=sqrt(max(.05,1.-dot(q.xy,q.xy)));N=normalize(M*q);rau=mix(.55,.95,n.b);farbe=mix(farbe,farbe*1.5+.006,vD.x*.5*m.g);ao=mix(.5,1.,t.a)*mix(.35,1.,vD.y);if(vE.z>.45&&vE.z<.6)farbe*=1.25;float g2=klemm(vD.z*2.)*smoothstep(.5,.75,g.g);farbe=mix(farbe,vec3(.05,.065,.025),g2*.6);nassen(t.a,1.,N0.y*.7,g,m,.42);}`,
  putz: `
void stoff(){ vec4 g=R3(vP*.17),m=R3(vP*.8);vec2 u=vU,u2=mat2(.8,-.6,.6,.8)*vU*.83+.37;vec4 t=texture(tF,u),n=texture(tN,u),t2=texture(tF,u2),n2=texture(tN,u2);float w=smoothstep(.4,.6,g.g+(t.a-t2.a)*.25);t=mix(t,t2,w);n=mix(n,n2,w);
 float ton=vE.y;vec3 pal=mix(vec3(.42,.355,.265),vec3(.47,.43,.36),smoothstep(.2,.6,ton));pal=mix(pal,vec3(.50,.36,.25),smoothstep(.7,.9,ton));farbe=pal*mix(vec3(1.),t.rgb/vec3(.5,.49,.45),.8)*mix(.75,1.15,g.r);
 float rand=vD.y;farbe*=mix(vec3(.42,.38,.33),vec3(1.),smoothstep(.1,.75,rand+m.r*.4-.2));mat3 M=tbn(N0,vU);vec3 q=vec3((n.xy*2.-1.)*1.1,1.);N=normalize(M*q);rau=.88;ao=mix(.55,1.,rand);vec4 l=R3(vec3(vP.x*1.9,vP.y*.16,vP.z*1.9));farbe*=mix(vec3(1.),vec3(.52,.49,.43),smoothstep(.52,.85,l.r)*.75);farbe*=mix(1.,.8,smoothstep(.45,.8,m.b));rau=mix(rau,.6,smoothstep(.5,.8,l.r)*uNass);}`,
  wiese: `
void stoff(){ vec4 t=texture(tF,vU),n=texture(tN,vU),o=texture(tM,vP.xz*.9);vec4 g=R3(vP*.13),m=R3(vP*.6);float w=smoothstep(.3,.62,g.g*.6+m.r*.5+(o.a-t.a)*.3);farbe=mix(t.rgb*.6,mix(vec3(.10,.10,.035),vec3(.13,.085,.03),g.b)*o.g/.12,w);farbe*=mix(.6,1.2,m.b);mat3 M=tbn(N0,vU);N=normalize(M*vec3((n.xy*2.-1.)*1.2,1.));rau=.95;}`,
  blatt: `
void stoff(){ vec4 t=texture(tF,vU);float lod=length(fwidth(vU)*vec2(textureSize(tF,0)));float al=t.a*(1.+max(0.,log2(lod))*.30);
 if(al<.30+.32*ign(gl_FragCoord.xy+uKorn))discard;
 vec3 c=t.rgb;float ton=vD.w;vec3 fa=mix(vec3(.42,.62,.20),vec3(1.0,1.0,.42),smoothstep(.0,.42,ton));fa=mix(fa,vec3(1.75,1.10,.30),smoothstep(.42,.60,ton));fa=mix(fa,vec3(1.55,.62,.24),smoothstep(.70,.86,ton));float gr=dot(c,vec3(.35,.5,.15));farbe=mix(vec3(gr)*1.25,c,.35)*fa*mix(.50,1.25,vE.y);
 durch=.95*step(.01,vE.w);rau=.55;ao=mix(.45,1.,vE.y);}`,
  gras: `
void stoff(){vec3 a=mix(vec3(.045,.075,.018),vec3(.15,.125,.04),vE.y*.8);farbe=a*mix(.35,1.5,vD.x)*mix(.7,1.3,vD.w);durch=.7;rau=.5;ao=mix(.3,1.,vD.x);}`,
  rinde: `
void stoff(){ vec4 t=texture(tF,vU),n=texture(tN,vU);vec4 g=R3(vP*.23),m=R3(vP*1.1);farbe=t.rgb*mix(vec3(.55,.5,.46),vec3(.85,.8,.72),g.r);mat3 M=tbn(N0,vU);vec3 q=vec3((n.xy*2.-1.)*1.4,.9);N=normalize(M*q);rau=mix(.6,.95,n.b);ao=mix(.35,1.,t.a);moosig(t.a,1.,N0.y+.25+N0.z*.2,g,m,1.);nassen(t.a,1.,.2,g,m,.8);}`,
  tuch: `
void stoff(){ vec2 u=vU*vec2(120.,105.);vec4 g=R3(vP*1.1),m=R3(vP*4.7),k=R3(vP*13.);u+=(m.rg-.5)*2.2;vec2 z=floor(u);vec2 w=sin(u*3.14159);float f=w.x*w.y,fern=klemm(1.6-length(fwidth(u))),fa=R3(vec3(z.x*.137,z.y*.011,.2)).r+R3(vec3(z.x*.013,z.y*.151,.7)).g-1.;
 farbe=mix(vec3(.135,.095,.055),vec3(.235,.175,.105),g.r*.6+m.b*.4)*(1.+fa*.9*max(fern,.25))*(1.+f*.30*fern)*mix(.30,1.1,vD.y);mat3 M=tbn(N0,vU);N0=beule(N0,(m.r-.5)*.030+(k.g-.5)*.006,1.);N=normalize(N0+M*vec3(cos(u.x*3.14159)*w.y*.34*fern,cos(u.y*3.14159)*w.x*.34*fern,0.));rau=.95;ao=mix(.35,1.,vD.y)*mix(.7,1.,.5+.5*f*fern);float na=smoothstep(.62,.30,vD.x+(g.g-.5)*.5)*uNass;farbe*=mix(1.,.50,na);if(vE.z>.5){farbe=vec3(.16,.12,.07)*(.6+.5*w.x);}}`,
  wasser: `
void stoff(){vec2 p=vP.xz;vec3 a=vec3(p*.9,uZeit*.05),b=vec3(p*2.7+.5,uZeit*.11);vec2 k=(R3(a).rg-.5)*.0011+(R3(b).ba-.5)*.00025;N=normalize(vec3(k.x,1.,k.y));farbe=vec3(0.);rau=.03;}`,
  ruestung: `
uniform sampler2D tL;
void stoff(){ vec2 u=vU;vec4 t=texture(tF,u*.55),n=texture(tN,u*.55),n2=texture(tN,u*1.9+.31);float art=vE.z,id=vD.w;mat3 M=tbn(N0,vU);vec3 L0=vec3(u*.55,id*9.);vec4 g=R3(L0*.6),m=R3(L0*2.6);float kr=(n.b-.5)+(n2.b-.5)*.6;vec2 b=(n.xy*2.-1.)*.55+(n2.xy*2.-1.)*.22;metall=1.;
 float tief=1.-vD.y,kante=vD.x,schmutz=smoothstep(.35,.9,tief*1.1+(m.g-.5)*.8+(g.r-.5)*.5);
 if(art>.6&&art<.8){ // Klinge: Schliffspuren quer zur Schneide, Hohlkehle dunkler
  float s1=R3(vec3(vU.x*3.,vU.y*34.,id*7.)).r,s2=R3(vec3(vU.x*1.4+.3,vU.y*88.,id*3.)).g;farbe=mix(vec3(.56,.56,.565),vec3(.74,.735,.72),kante)*mix(.8,1.08,t.g/.32);rau=mix(.25,.15,kante)+(s1-.5)*.10+max(0.,kr)*.10;b=vec2((s2-.5)*.03,(s1-.5)*.035+(s2-.5)*.03)+b*.10;float fl=smoothstep(.56,.76,m.r*.6+g.g*.5)*(1.-kante);farbe=mix(farbe,vec3(.17,.15,.135),fl*.35+schmutz*.4);rau+=fl*.22+schmutz*.25;}
 else if(art>.25&&art<.45){farbe=mix(vec3(.60,.41,.17),vec3(.86,.64,.30),kante)*mix(.75,1.1,t.g/.32);rau=.26+max(0.,kr)*.3;float pa=smoothstep(.3,.8,schmutz+(m.b-.5)*.6);farbe=mix(farbe,vec3(.10,.085,.045),pa*.75);rau+=pa*.3;metall=1.-pa*.4;}
 else if(art>.85){vec2 q=vec2(mix(.355,.478,vU.x),mix(.045,.31,vU.y));q=vec2(mix(.180,.32,vU.x),mix(.70,.965,vU.y));float a=texture(tL,q).a,e=smoothstep(.3,.7,a),r=length(vU-.5);N=beule(N0,-e*.0011,1.);farbe=mix(vec3(.30,.29,.28),vec3(.80,.57,.24),e);rau=mix(.42,.25,e);float ri=smoothstep(.02,.0,abs(r-.46));farbe=mix(farbe,vec3(.05),ri*.8);ao=1.;rau+=.1*m.r;return;}
 else{farbe=mix(vec3(.46,.455,.45),vec3(.72,.71,.69),kante*.8)*mix(.72,1.12,t.g/.32);rau=mix(.37,.22,kante)+kr*.35+(g.b-.5)*.16;float fl=smoothstep(.46,.86,m.r*.55+g.g*.55);farbe=mix(farbe,vec3(.15,.14,.13),fl*.45);rau+=fl*.18;float fk=R3(L0*11.).r,ro=smoothstep(.74,.98,m.b*.45+g.a*.40+tief*.45+(fk-.5)*.75);farbe=mix(farbe,mix(vec3(.060,.030,.017),vec3(.125,.055,.022),fk),ro*.85);metall=1.-ro*.75;rau=mix(rau,.78,ro);}
 farbe=mix(farbe,vec3(.028,.024,.02),schmutz*.8);metall*=1.-schmutz*.6;rau=clamp(mix(rau,.75,schmutz*.8),.09,1.);
 // Tropfen vom Regen
 vec2 dz=vU*vec2(3.4,3.4)*2.2,zi=floor(dz);vec4 zr=R3(vec3(zi*.173+id,.37));vec2 dq=fract(dz)-.5-(zr.rg-.5)*.5;float dr=(.10+.13*zr.b)*step(.52,zr.a),dl=length(dq);
#ifndef KEINTROPFEN
 if(art<.6&&dl<dr){float h=sqrt(max(0.,1.-dl*dl/(dr*dr)));b=mix(b,dq/dr*.75,.9);rau=.05;ao*=.9+.1*h;}
#endif
 N=normalize(M*vec3(b,1.));ao=mix(.35,1.,vD.y);}`,
  haut: `
void stoff(){ vec4 t=texture(tF,vU*.55),n=texture(tN,vU*.55);vec4 m=R3(vec3(vU*.8,vD.w*5.));float tu=step(.4,vE.z);farbe=mix(t.rgb/vec3(.083,.027,.006)*vec3(.050,.030,.019),vec3(.085,.030,.026),tu)*mix(.7,1.3,m.r);farbe*=mix(.25,1.,vD.y);farbe=mix(farbe,farbe*1.9+.01,vD.x*.6);mat3 M=tbn(N0,vU);N=normalize(M*vec3((n.xy*2.-1.)*1.3,1.));rau=mix(.42,.7,n.b)+tu*.25;ao=mix(.25,1.,vD.y);}`,
  metall: `
void stoff(){ vec4 t=texture(tF,vU*1.5),n=texture(tN,vU*1.5);vec4 m=R3(vP*2.1);float rost=smoothstep(.45,.7,m.r+vD.w*.15);farbe=mix(vec3(.11,.108,.105)*t.rgb*2.,vec3(.062,.036,.024),rost);metall=(1.-rost)*.85;rau=mix(.42,.8,rost)+.15*n.b;mat3 M=tbn(N0,vU);N=normalize(M*vec3((n.xy*2.-1.)*.8,1.));farbe*=1.+vD.x*.6;}`,
  glas: `
// Bleiverglasung mit Rauten; dahinter Kerzenlicht, jede Scheibe sitzt etwas anders schief
void stoff(){ vec2 u=vU*vec2(8.5,6.2);vec2 r=vec2(u.x+u.y,u.x-u.y);vec2 z=floor(r),f=fract(r)-.5;float blei=smoothstep(.40,.45,max(abs(f.x),abs(f.y)));vec4 w=R3(vec3(z*.137,vD.w*7.));mat3 M=tbn(N0,vU);vec2 k=(w.rg-.5)*.22+f*.10;N=normalize(M*vec3(k,1.));rau=mix(.06,.5,blei);
 float hell=vE.y;vec4 q=R3(vec3(vU*.5,vD.w*5.));float vor=smoothstep(.25,.6,q.r+.15);farbe=mix(vec3(.012,.014,.016),vec3(.03),blei);vec3 warm=mix(vec3(1.,.36,.075),vec3(1.,.52,.17),w.b);glut=warm*hell*hell*(1.-blei*.96)*mix(.5,1.5,w.a)*mix(.3,1.,vor)*1.5*uLatF[1].y;}`,
  flamme: `
void stoff(){farbe=vec3(.02);rau=.15;if(vE.z>.5){glut=mix(vec3(6.,2.1,.45),vec3(16.,9.,3.2),smoothstep(.0,.6,vD.x))*uLatF[1].y;}
 else{vec4 w=R3(vec3(vU*.9,vD.w*3.));float ru=smoothstep(.30,.0,min(min(vU.x,1.-vU.x)*1.2,min(vU.y,1.-vU.y)));glut=mix(vec3(1.,.27,.035),vec3(1.,.42,.10),exp(-pow(length((vU-vec2(.5,.40))*vec2(1.5,1.3))*2.6,2.)))*(.42+4.6*exp(-pow(length((vU-vec2(.5,.40))*vec2(1.7,1.3))*2.5,2.)))*uLatF[1].y*mix(.65,1.25,w.r)*(1.-ru*.55);farbe=vec3(.02,.016,.012);rau=.22+.3*w.g;}}`,
  zombie: `
uniform sampler2D tL;
// Ein Netz für den ganzen Toten. vE.z sagt, was es ist: 0 Haut, 1 Rock, 2 Hose, 3 Haar, 4 Eisen, 5 Auge, 6 Zahn, 7 Holz, 8 Strick, 9 Fleisch, 10 Feder. vR: Ort in der Ruhehaltung, darauf sitzen alle Muster.
void stoff(){
 int s=int(vE.z*10.+.5);vec4 g=R3(vR*1.9+.13),m=R3(vR*8.3),k=R3(vR*31.),f=R3(vR*97.);float z=g.r*.5+m.g*.35+k.b*.15;if(uWeg>0.){float w=z+(1.-klemm(vR.y/1.7))*.12;if(w<uWeg*1.05-.02)discard;}
 vec2 du=fwidth(vU);vec4 t=texture(tF,vU);float schnitt=0.,sr=0.;for(int i=0;i<5;i++)if(uHieb[i].w>0.){vec3 q=vR-uHieb[i].xyz,a=normalize(vec3(.75,.62,.1));float l=clamp(dot(q,a),-.11,.11);float d=length(q-a*l)+(k.r-.5)*.022;float b=.017*sqrt(max(0.,1.-l*l/.0125));schnitt=max(schnitt,smoothstep(b,b*.55,d));sr=max(sr,smoothstep(b*4.5,b,d));}
 float off=vD.y;ao=mix(.30,1.,off);
 if(s==0){ // Haut: Foto eines alten Mannes, entfärbt, fahl und fleckig
  vec3 b=t.rgb/vec3(.80,.52,.355);float l=dot(b,vec3(.3,.45,.25));vec3 pal=mix(vec3(.205,.205,.150),vec3(.285,.245,.170),smoothstep(.3,.7,g.r));pal=mix(pal,vec3(.130,.095,.105),smoothstep(.50,.72,g.g*.6+m.r*.4)*.75);pal=mix(pal,vec3(.105,.120,.075),smoothstep(.52,.75,g.b*.6+m.b*.4)*.7);
  farbe=pal*mix(vec3(l),b,.42)*mix(.72,1.18,m.g);float ad=abs(R3(vR*vec3(6.3,4.1,6.3)+m.rgb*.16).r-.5);farbe=mix(farbe,farbe*vec3(.50,.60,.66),smoothstep(.028,.004,ad)*.55*smoothstep(.35,.6,g.a));
  float w=max(smoothstep(.12,.70,vD.x+(k.g-.5)*.5),schnitt),kn=smoothstep(.35,.62,vE.y+(m.b-.5)*.35)*(1.-schnitt),dr=klemm(vD.z*1.15+(m.r-.5)*.7);
  farbe*=mix(1.,.42,smoothstep(.0,.5,vD.x)*(1.-w));farbe=mix(farbe,mix(vec3(.018,.016,.013),vec3(.055,.043,.028),k.r),dr*.80*(1.-w*.6));farbe=mix(farbe,mix(vec3(.135,.018,.012),vec3(.030,.007,.006),smoothstep(.35,.7,k.b*.6+f.r*.4)),w);farbe=mix(farbe,mix(vec3(.40,.33,.21),vec3(.16,.10,.055),smoothstep(.4,.75,m.g*.6+k.r*.4)),kn);farbe*=mix(.45,1.12,off)*(1.+vD.w*.35);
  N=beule(N0,l*mix(.0015,.0005,smoothstep(1.62,1.68,vR.y))+f.g*.0007+k.g*.0014+w*k.r*.004,1.);rau=mix(.50,.62,k.b)-.10*smoothstep(.5,.8,m.a);rau=mix(rau,.80,dr*.7);rau=mix(rau,.22+.2*f.r,w);rau=mix(rau,.55,kn);durch=.10*(1.-w);}
 else if(s<=2){ // Rock und Hose: grobes Leinen, verblichen, unten und an den Rissen schmutzig
  vec2 u=vU*vec2(610.,560.)+(m.rg-.5)*3.;vec2 w=sin(u*3.14159);float fern=klemm(1.5-length(fwidth(u))),gw=w.x*w.y,fa=R3(vec3(floor(u.x)*.137,floor(u.y)*.011,.2)).r+R3(vec3(floor(u.x)*.013,floor(u.y)*.151,.7)).g-1.;
  vec4 st=R3(vec3(vR.x*13.,vR.y*2.1,vR.z*13.)+.4);float bl=klemm(g.g*.45+st.r*.45+k.r*.25-.10+smoothstep(1.25,1.5,vR.y)*.25);if(s==1){farbe=mix(vec3(.066,.013,.011),vec3(.108,.041,.031),bl);farbe=mix(farbe,vec3(.125,.088,.060),smoothstep(.60,.80,st.g*.55+k.b*.25+g.r*.25)*.55);
    if(vR.z>.0&&vE.w<.5){vec2 q=vec2(vR.x/.200+.5,(vR.y-1.105)/.225);if(all(greaterThan(q,vec2(.0)))&&all(lessThan(q,vec2(1.)))){float a=smoothstep(.35,.65,texture(tL,vec2(mix(.180,.32,q.x),mix(.70,.965,q.y))).a);a*=smoothstep(.70,.40,k.g*.5+m.g*.5);farbe=mix(farbe,vec3(.36,.245,.085)*mix(.6,1.1,m.r),a*.85);}}}
  else farbe=mix(vec3(.060,.057,.052),vec3(.118,.105,.085),bl);
  farbe*=(1.+fa*.7*max(fern,.25))*(1.+gw*.28*fern);float unten=smoothstep(1.05,.45,vR.y+(m.r-.5)*.4),dr=klemm(vD.z*.45+unten*.70+smoothstep(.49,.62,st.b*.22+m.g*.38+k.g*.28+f.r*.12)*.55-.08);farbe=mix(farbe,vec3(.034,.027,.019)*mix(.6,1.6,k.r),dr*.80);farbe=mix(farbe,farbe*.45,smoothstep(.62,.70,f.g*.35+k.a*.65)*.6);
  float bt=smoothstep(.13,.02,length((vR-vec3(.05,1.27,.11))*vec3(1.,.55,1.))+(m.b-.5)*.10)*float(s==1);bt=max(bt,smoothstep(.05,.0,abs(vR.x+.01+(k.r-.5)*.05))*smoothstep(1.16,1.34,vR.y)*step(.05,vR.z)*.8*float(s==1));farbe=mix(farbe,vec3(.030,.010,.008),max(bt*.85,sr*.8));farbe=mix(farbe,vec3(.035,.006,.005),schnitt);
  farbe*=mix(.28,1.1,off)*(1.+vD.x*.4);if(vE.w>.5)farbe*=.55;N=beule(N0,(k.r-.5)*.0040+(m.r-.5)*.012,1.);mat3 M=tbn(N,vU);N=normalize(N+M*vec3(cos(u.x*3.14159)*w.y*.30*fern,cos(u.y*3.14159)*w.x*.30*fern,0.));rau=mix(.93,.62,max(schnitt,bt*.6));durch=.06;}
 else if(s==3){float l=R3(vec3(vD.w*7.,vU.y*.4,vU.x*.5)).r;farbe=mix(vec3(.020,.016,.013),vec3(.105,.095,.080),smoothstep(.45,.8,vD.w*.7+l*.4))*mix(.55,1.15,vD.z);rau=.42;ao=mix(.45,1.,vD.z);durch=.15;}
 else if(s==4){float r=smoothstep(.30,.62,m.r*.6+k.g*.4);farbe=mix(vec3(.13,.125,.12),mix(vec3(.10,.040,.018),vec3(.045,.022,.014),k.r),r);metall=1.-r;rau=mix(.42,.85,r)+(f.r-.5)*.15;N=beule(N0,k.r*.0022+f.g*.0006,1.);farbe*=1.+vD.x*.6;}
 else if(s==5){float r=length(vU-.5)*2.*3.14159;vec2 e=vU-.5;float w=atan(e.y,e.x),st=R3(vec3(w*1.3,r*.9,.4)).r,ad=smoothstep(.06,.0,abs(R3(vec3(e*9.,.7)).g-.5))*smoothstep(.45,1.1,r);farbe=mix(vec3(.40,.37,.27),vec3(.26,.055,.035),ad*.8+smoothstep(.9,1.5,r)*.5);float ir=smoothstep(.50,.42,r);farbe=mix(farbe,mix(vec3(.30,.36,.37),vec3(.42,.45,.42),st)*smoothstep(.56,.36,r)*1.0+vec3(.03),ir);farbe=mix(farbe,vec3(.12,.135,.135),smoothstep(.20,.12,r));rau=.07;ao=.85;glut=vec3(.040,.055,.050)*ir;}
 else if(s==6){farbe=mix(vec3(.38,.30,.155),vec3(.15,.085,.035),smoothstep(.35,.75,k.r*.6+m.g*.4+vD.w*.25));farbe*=mix(.5,1.1,off);rau=.24;N=beule(N0,k.r*.0004,1.);ao=.75;}
 else if(s==7){farbe=vec3(.105,.075,.045)*mix(.6,1.3,R3(vec3(vR.xy*40.,vR.z*4.)).r);rau=.7;}
 else if(s==8){farbe=mix(vec3(.10,.070,.038),vec3(.235,.175,.100),off)*mix(.6,1.2,m.r);rau=.92;ao=mix(.4,1.,off);N=beule(N0,f.r*.0012,1.);}
 else if(s==9){farbe=mix(vec3(.115,.022,.018),vec3(.045,.012,.012),k.r);rau=.20;N=beule(N0,k.g*.0015,1.);ao=.55;}
 else{farbe=mix(vec3(.21,.195,.165),vec3(.055,.045,.038),smoothstep(.45,.6,R3(vec3(vU.x*3.,vD.w*4.,.3)).r))*(.6+.6*abs(sin(vU.x*140.+vU.y*18.)));rau=.8;durch=.3;}
 if(uWeg>0.)farbe=mix(vec3(.014,.012,.010),farbe,smoothstep(.0,.09,z+(1.-klemm(vR.y/1.7))*.12-uWeg*1.05+.02));
}`,
  fern: `
void stoff(){ vec4 g=R3(vP*.013),m=R3(vP*.06);float art=vE.z;if(art<.25){ // Hauswand: getüncht, gemalte Fenster
  float px=length(fwidth(vU));vec3 pu=mix(vec3(.46,.42,.35),vec3(.52,.36,.20),smoothstep(.35,.7,vE.y));pu=mix(pu,vec3(.42,.27,.21),smoothstep(.78,.9,vE.y));pu=mix(pu,vec3(.55,.53,.49),smoothstep(.28,.1,vE.y));farbe=pu*mix(.8,1.1,m.r)*mix(.75,1.15,g.r);vec2 u=vec2(vU.x/2.6,vU.y/2.9),f=abs(fract(u)-vec2(.5,.52));float fe=smoothstep(.02+px*.2,.0,max(f.x-.19,f.y-.24));fe*=(1.-smoothstep(.5,2.,px))*step(.07,art);if(art<.07)farbe=mix(vec3(.17,.085,.055),vec3(.30,.165,.11),m.r)*mix(.75,1.15,g.r);farbe=mix(farbe,vec3(.045,.05,.055),fe*.85);farbe*=mix(.93,1.,step(.5,fe));}
 else if(art<.45){farbe=mix(vec3(.20,.082,.048),vec3(.34,.150,.082),vE.y)*mix(.65,1.25,m.r)*mix(.8,1.15,g.g);farbe=mix(farbe,vec3(.085,.075,.070),step(.88,vD.w)*.8);}
 else if(art<.6){float w=smoothstep(.35,.62,g.r*.6+m.g*.4);farbe=mix(vec3(.060,.066,.026),vec3(.115,.105,.042),w)*mix(.65,1.3,m.b);farbe=mix(farbe,vec3(.13,.115,.095),smoothstep(-52.,-66.,vP.y)*smoothstep(.35,.6,m.r)*.6);farbe*=mix(.7,1.,smoothstep(-.1,.5,N0.y));}
 else if(art<.65){vec3 fels=mix(vec3(.10,.10,.10),vec3(.27,.255,.235),smoothstep(.3,.7,m.r))*mix(.45,1.4,g.g);float gr=smoothstep(.42,.66,N0.y+(m.g-.5)*.7);farbe=mix(fels,mix(vec3(.075,.085,.035),vec3(.15,.115,.045),g.b),gr);N=beule(N0,m.r+g.r*2.,1.6);}
 else if(art<.85){vec4 k=R3(vP*.31),l=R3(vP*.9);float ft=vD.w;farbe=mix(vec3(.030,.050,.016),vec3(.085,.095,.024),smoothstep(.0,.45,ft));farbe=mix(farbe,vec3(.23,.155,.030),smoothstep(.45,.62,ft));farbe=mix(farbe,vec3(.215,.082,.020),smoothstep(.70,.85,ft));farbe*=mix(.35,1.25,vD.y)*mix(.45,1.6,l.r)*mix(.75,1.25,g.r);N=beule(N0,(k.r-.5)*2.4+(l.g-.5)*.8,1.);}
 else{farbe=vec3(0.);glut=vec3(1.,.5,.18)*2.2;}
 rau=.95;}`,
};

export function stoff(name, tex = {}, o = {}) {
  const def = { [name.toUpperCase()]: 1, ...(o.def || {}) }, eigen = {}; for (const k in tex) eigen[k] = { value: tex[k] };
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG.replace('/* STOFF */', TEIL[o.teil || name]), defines: def.LEICHT ? { ...def, ECKLICHT: 1 } : def, side: o.zwei ? T.DoubleSide : T.FrontSide }); m.uniforms = { ...U, ...eigen }; if (o.zwei) m.defines.ZWEI = 1; m.name = name; Object.assign(m, o.mat || {}); return m;
}
export const TEILE = TEIL;
export const tiefenKnochen = eigen => { const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: 'precision highp float;precision highp sampler3D;in vec3 vR;uniform float uWeg;uniform highp sampler3D tR;void main(){if(uWeg>0.){float z=texture(tR,vR*1.9+.13).r*.5+texture(tR,vR*8.3).g*.35+texture(tR,vR*31.).b*.15+(1.-clamp(vR.y/1.7,0.,1.))*.12;if(z<uWeg*1.05-.02)discard;}}', defines: { KNOCHEN: 1 }, side: T.FrontSide, colorWrite: false }); m.uniforms = { ...U, ...eigen }; return m; };
export const tiefenstoff = (blatt = null, waffe = false, vorn = false) => { const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: `precision highp float; in vec2 vU; ${blatt ? 'uniform sampler2D tF;uniform float uKorn;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}' : ''} void main(){ ${blatt ? 'float lod=length(fwidth(vU)*vec2(textureSize(tF,0)));if(texture(tF,vU).a*(1.+max(0.,log2(lod))*.30)<.30+.32*ign(gl_FragCoord.xy+uKorn))discard;' : ''} }`, defines: { ...(blatt ? { BLATT: 1 } : {}), ...(waffe ? { WAFFE: 1 } : {}) }, side: vorn ? T.FrontSide : T.DoubleSide, colorWrite: false }); m.uniforms = { ...U, ...(blatt ? { tF: { value: blatt } } : {}) }; return m; };
export { VERT, FRAG };
