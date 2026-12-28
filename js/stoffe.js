// Ein großer Shader für alles, was in der Welt steht. Je Stoff ein #define, damit nur bezahlt wird, was gebraucht wird.
import * as T from '../lib/three.module.js';
import { PI, HIMMEL, DUNST, LICHT, LAMPEN } from './glsl.js';

export const U = {}; // gemeinsame Uniforms, von allen Materialien geteilt
export const SONNE_BREITE = 58, SONNE_TIEFE = 260, SONDEN = 30; // nahe Schattenkarte in Metern; Zahl der Spiegelsonden

const BREIT = `#define SONNE_BREITE ${SONNE_BREITE}.
#define SONNE_TIEFE ${SONNE_TIEFE}.
#define SONDEN ${SONDEN}.
#define LAMPEN ${LAMPEN}
#define TAG .85 // so hell sind die Scheiben von innen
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
 {vec3 n=normalize(vN);if(dot(n,cameraPosition-p.xyz)<0.)n=-n;vSs=sonneKurz(p.xyz,uSonne*3.);float lam;vUm=gi(p.xyz,n,lam);vUm+=uWarm*lam*uLatF[0].y;for(int k=0;k<LAMPEN;k++){vec3 l=uLat[k].xyz-p.xyz;float d2=dot(l,l),r=uLat[k].w;if(d2<r*r){float ab=1.-pow(sqrt(d2)/r,4.);vUm+=uWarm*uLatF[k].x*ab*ab/(d2+.75)*(.25+.75*max(dot(n,l)/sqrt(d2),0.))*latS(k,p.xyz,n)*wesenL(k,p.xyz,n);}}}
#endif
}`;

// Moos und Nässe gelten für fast alle Stoffe
const NASS = `
float moosM=0.,deck=1.;
void moosig(float h,float off,float auf,vec4 g,vec4 m,float s){float n=vD.z*.95+auf*.16+(1.-off)*.55+(m.g-.5)*.95+(g.b-.5)*1.1-h*.55-.66;n+=.20;moosM=smoothstep(.0,.40,n)*s;if(moosM<.004)return;vec3 a=abs(N0);vec2 u=a.y>.6?vP.xz:a.x>a.z?vP.zy:vP.xy;vec4 t=texture(tM,u*1.35);
 vec3 c=mix(vec3(.038,.050,.018),vec3(.105,.112,.034),g.r*.6+m.b*.4)*t.g/.13;c=mix(c,vec3(.10,.082,.045)*t.g/.13,smoothstep(.45,.75,m.r)*.6);farbe=mix(farbe,c*mix(.45,1.15,t.a),moosM);rau=mix(rau,.96,moosM);N=normalize(mix(N,beule(N0,(moosM*.6+t.a*.5)*.03,1.),moosM*.85));ao*=mix(1.,mix(.6,1.,t.a),moosM);}
void nassen(float h,float off,float auf,vec4 g,vec4 m,float s){float platz=0.;
 float film=smoothstep(.30,.72,m.r*.55+g.a*.55+auf*.30-h*.32+platz*.5-.12)*s*nassH*mix(1.,.25,moosM);float feucht=klemm(nassH*s*(.45+.4*auf+.35*g.g+platz*.4));
 farbe*=mix(1.,.50,feucht*(1.-moosM*.5));rau=mix(rau,mix(.42,.13,film),film*.95);N=normalize(mix(N,N0,film*.62));
 float pf=smoothstep(.25,.62,vE.x+(m.g-.5)*.35-h*.22)*step(.5,N0.y+vE.x*.3)*nassH;if(pf>.01){farbe*=mix(1.,.55,pf);vec3 w=normalize(vec3((m.rg-.5)*.012,1.).xzy);N=normalize(mix(N,w,pf));rau=mix(rau,.045,pf);ao=mix(ao,1.,pf*.7);}}
`;

const FRAG = `precision highp float; precision highp int;
in vec3 vP,vN; in vec2 vU; in vec4 vD,vE; layout(location=0) out vec4 aus;
uniform sampler2D tF,tN,tM; uniform float uNass,uSonde;float nassH,drin; uniform vec2 uBild; uniform sampler2D tAO;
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
 drin=innen(vP+N0*.45);nassH=uNass*(1.-drin);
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
 for(int k=0;k<LAMPEN;k++){vec3 l=uLat[k].xyz-vP;float d2=dot(l,l),r=uLat[k].w;if(d2>r*r)continue;float d=sqrt(d2);l/=d;float gr=.20/(d+.25),n=(dot(N,l)+gr)/(1.+gr),w=durch>0.?.4:0.;if(n<=0.&&w==0.)continue;float ab=klemm(1.-pow(d/r,4.));ab*=ab/(d2+.75);float s=latS(k,vP,N0)*wesenL(k,vP,N0);vec3 S=uWarm*uLatF[k].x*ab*s;n=max(n,0.);
  licht+=S*(n+w*.5);vec3 H=normalize(V+l);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);glanz+=S*n*D_GGX(nh,max(a,.012))*V_S(nv,n,a)*(F0+(1.-F0)*pow(klemm(1.-vh),5.))*PI;}
 float lam;vec3 G=gi(vP,N,lam);ao*=sao;licht+=(G+uWarm*lam*uLatF[0].y)*ao;
 vec3 rf=reflect(-V,N);rf=normalize(mix(rf,N,a*a));float lr=lam,frei=.8;vec3 sp=sonde(vP,rf,rau);if(uGuete>.5){vec3 Gr=gi(vP,rf,lr);frei=klemm(dot(Gr,vec3(.33))/(dot(sonde(vP,rf,1.),vec3(.33))+.02)*.85);}float so=klemm(pow(nv+ao,exp2(-16.*a-1.))-1.+ao);
#if defined(MENSCH)||defined(WAFFE)
 {float l2,w=drin;vec3 s1=sonde(vP,rf,1.),G1=gi(vP,rf,l2);G1+=uWarm*l2*uLatF[0].y;sp*=mix(vec3(1.),min(G1/(s1+.02),vec3(3.)),w);sp=mix(sp,vec3(dot(sp,vec3(.33,.5,.17)))*vec3(1.06,1.,.88),.9*w);} // drinnen spiegelt das Eisen den Kerzenschein, nicht den Nachthimmel
#endif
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
 float b=drin>.5?vP.y-5.3:ueber(vP+vec3(N0.x,0.,N0.z)*1.1),/* der Boden vor der Wand, nicht der unter dem Haus */px=max(length(dFdx(vU)),length(dFdy(vU)));float gelb=smoothstep(.3,.5,vE.y),rahm=step(.9,vE.y);vec3 c=mix(mix(vec3(.55,.535,.49),vec3(.62,.61,.57),g.r),mix(vec3(.56,.395,.165),vec3(.63,.475,.225),g.r),gelb);c=mix(c,vec3(.45,.35,.19),rahm);
 if(vE.z>.5){float nahe=1.-smoothstep(.02,.09,px),H=.46,r=floor(b/H),L=.92,x=vU.x/L+mod(r,2.)*.5;vec2 q=vec2(fract(x)*L,fract(b/H)*H),e=min(q,vec2(L,H)-q);float d=min(e.x,e.y),un=smoothstep(4.65,4.5,b),li=(1.-smoothstep(.012,.020+px,d)),fe=smoothstep(.05,.062+px,d);vec4 z=R3(vec3(floor(x)*.17,r*.13,.3));
  vec3 q1=c*mix(1.12,1.12-.30*fe*mix(.75,1.15,k.g),nahe*.9+.1)*mix(.90,1.08,z.r);q1=mix(q1,c*.62,li*nahe*.8);c=mix(c*1.04,q1,un);float bd=smoothstep(4.42,4.48,b)*smoothstep(4.80,4.74,b);c=mix(c,c*.80,bd*.7);}
 float alt=smoothstep(.50,.78,g.b*.6+m.b*.4);farbe=c*mix(vec3(1.),t.rgb/vec3(.5,.49,.45),mix(.12,.50,alt))*mix(.86,1.08,m.g);float rand=vD.y,fuss=smoothstep(1.1,.0,b+(m.r-.5)*1.1);farbe*=mix(vec3(.5,.46,.40),vec3(1.),smoothstep(.1,.75,rand+m.r*.4-.2));farbe*=mix(vec3(1.),vec3(.60,.57,.50),fuss*.85);farbe*=mix(vec3(1.),vec3(.66,.63,.56),smoothstep(.52,.85,l.r)*mix(.12,.55,nassH));/* Schlieren vom Regen, drinnen kaum */
 mat3 M=tbn(N0,vU);N=normalize(M*vec3((n.xy*2.-1.)*mix(.30,.8,alt),1.));rau=mix(.90,.62,smoothstep(.5,.8,l.r)*nassH*.7);ao=mix(.55,1.,rand);nassen(t.a,1.,N0.y,g,m,.30*fuss+.08);}`,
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
 float rand=vD.y;farbe*=mix(vec3(.42,.38,.33),vec3(1.),smoothstep(.1,.75,rand+m.r*.4-.2));mat3 M=tbn(N0,vU);vec3 q=vec3((n.xy*2.-1.)*1.1,1.);N=normalize(M*q);rau=.88;ao=mix(.55,1.,rand);vec4 l=R3(vec3(vP.x*1.9,vP.y*.16,vP.z*1.9));farbe*=mix(vec3(1.),vec3(.52,.49,.43),smoothstep(.52,.85,l.r)*.75);farbe*=mix(1.,.8,smoothstep(.45,.8,m.b));rau=mix(rau,.6,smoothstep(.5,.8,l.r)*nassH);}`,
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
 farbe=mix(vec3(.135,.095,.055),vec3(.235,.175,.105),g.r*.6+m.b*.4)*(1.+fa*.9*max(fern,.25))*(1.+f*.30*fern)*mix(.30,1.1,vD.y);mat3 M=tbn(N0,vU);N0=beule(N0,(m.r-.5)*.030+(k.g-.5)*.006,1.);N=normalize(N0+M*vec3(cos(u.x*3.14159)*w.y*.34*fern,cos(u.y*3.14159)*w.x*.34*fern,0.));rau=.95;ao=mix(.35,1.,vD.y)*mix(.7,1.,.5+.5*f*fern);float na=smoothstep(.62,.30,vD.x+(g.g-.5)*.5)*nassH;farbe*=mix(1.,.50,na);if(vE.z>.5){farbe=vec3(.16,.12,.07)*(.6+.5*w.x);}}`,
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
 float hell=vE.y;vec4 q=R3(vec3(vU*.5,vD.w*5.));float vor=smoothstep(.25,.6,q.r+.15);farbe=mix(vec3(.012,.014,.016),vec3(.03),blei);vec3 warm=mix(vec3(1.,.36,.075),vec3(1.,.52,.17),w.b);glut=warm*hell*hell*(1.-blei*.96)*mix(.5,1.5,w.a)*mix(.3,1.,vor)*1.5*uLatF[1].y;if(vE.z>.3){vec3 d=-V;glut+=mix(himmelGrund(normalize(vec3(d.x,max(d.y,.04),d.z))),vec3(.62,.64,.68),.45)*vec3(.93,1.,.90)*TAG*(1.-blei)*mix(.72,1.12,w.a)*mix(.42,1.,smoothstep(-.35,.10,d.y));}/* von innen: Tageslicht, unten durchs Tal gedämpft */}`,
  flamme: `
void stoff(){farbe=vec3(.02);rau=.15;if(vE.z>.5&&vE.z<.8){vec4 g=R3(vP*3.1+vec3(0.,uZeit*.03,0.)),k=R3(vP*11.);float h=smoothstep(.36,.70,g.r*.55+k.g*.45)*(.75+.25*sin(uZeit*2.3+g.b*20.));glut=mix(vec3(.10,.008,.001),vec3(6.5,1.35,.14),h*h)*uLatF[1].y;farbe=vec3(.035,.03,.028)*k.r;rau=.95;}
 else if(vE.z>.5){glut=mix(vec3(6.,2.1,.45),vec3(16.,9.,3.2),smoothstep(.0,.6,vD.x))*uLatF[1].y;}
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
  fresko: `
// Wandmalerei der Narrentreppe und der Kabinette. vU: Meter neben der Mitte des Feldes und über dem Boden (bei Läufen über der Schräge); vD.x: so viel höher steht die Figur, vD.z: halbe Breite, vD.w: Zufall; vE.x: Figur (ab 10 keine), vE.z: Art, vE.w: gespiegelt
const vec4 PLATZ[10]=vec4[10](vec4(0.,0.,1.,1.),vec4(1.,0.,1.,1.),vec4(2.,0.,1.,1.),vec4(3.,0.,1.,1.),vec4(0.,1.,1.,1.),vec4(1.,1.,1.,1.),vec4(2.,1.,1.,1.),vec4(3.,1.,1.,1.),vec4(0.,2.,2.,.92),vec4(2.,2.,2.,.90));
vec2 px2,py2;float px;
vec4 figur(vec2 p,int i,float weich){vec4 q=PLATZ[i];vec2 m=vec2(q.w/.95,q.w/1.90),v=vec2(p.x*m.x/q.z+.5,(p.y+.04)*m.y);if(any(lessThan(v,vec2(.004)))||any(greaterThan(v,vec2(.996))))return vec4(0.);vec2 u=vec2((q.x+v.x*q.z)*.25,1.-(q.y+1.-v.y)/3.),s=vec2(m.x*.25,m.y/3.)*weich;return textureGrad(tF,u,px2*s,py2*s);}
float strich(float d,float b){return 1.-smoothstep(b,b+px*1.2,abs(d));}
// Eine eingerollte Ranke um d mit Blättern und einer Blüte in der Mitte
void ranke(inout vec3 c,vec2 d,float R,float h,vec3 f){float r=length(d)+1e-4;if(r>R*1.25)return;float a=atan(d.y,d.x*h),l=log2(r/R),t=fract(l*.62-a/6.28319),e=abs(t-.5)*r*1.1,b=.0022+.0075*pow(r/R,1.5),w=smoothstep(R*1.05,R*.92,r);float m=(1.-smoothstep(b,b+px*1.2,e))*w,z=a*7.+l*9.,bl=1.-smoothstep(.9,1.,length(vec2((fract(z/6.28319)-.5)*2.1,(t-.5-sign(t-.5)*.13)*r*(12.+.35/R))));bl*=step(R*.32,r)*smoothstep(R*1.25,R*1.1,r);c=mix(c,f*1.15,bl*.85);c=mix(c,f*.8,m*.9);float bt=R*(.17+.05*cos(a*5.));c=mix(c,vec3(.38,.085,.05),(1.-smoothstep(bt,bt+px,r))*.95);c=mix(c,vec3(.60,.42,.14),1.-smoothstep(R*.06,R*.06+px,r));}
// Grotesken: Stängel in der Mitte, Ranken spiegelgleich zu beiden Seiten
vec3 groteske(vec2 p,vec3 c,float g){vec2 q=vec2(abs(p.x),mod(p.y,.48)-.24);vec3 gr=vec3(.14,.17,.075),ro=vec3(.34,.095,.055),oc=vec3(.44,.25,.075);ranke(c,q-vec2(.115,-.095)*g,.105*g,1.,gr);ranke(c,q-vec2(.125,.115)*g,.090*g,-1.,oc);float s=strich(q.x,.004);c=mix(c,gr,s*.8);float k=length(vec2(q.x,mod(q.y+.08,.16)-.08)*vec2(1.,.75));c=mix(c,ro,(1.-smoothstep(.013,.013+px,k))*.9);return c;}
void stoff(){ vec4 g=R3(vP*.085),m=R3(vP*.6),k=R3(vP*3.1);px2=dFdx(vU);py2=dFdy(vU);px=max(length(px2),length(py2));vec2 p=vU;int art=int(vE.z*10.+.5),fi=int(vE.x*16.+.5);float B=vD.z,id=vD.w,um=vE.w>.5?-1.:1.;
 vec3 grund=mix(vec3(.47,.40,.27),vec3(.57,.50,.36),g.r),rot=vec3(.27,.075,.045),ock=vec3(.50,.31,.11),umbra=vec3(.070,.042,.026),weiss=vec3(.66,.61,.48),c=grund;float fig=0.;
 if(art==0||art==4){float h=p.y,x=p.x;
  if(art==0&&fi<8){ // Nische mit Bogen, das Licht kommt von links
   float a=.455,s=1.44,d=h<s?a-abs(x):a-length(vec2(x,h-s));float an=mix(x/a,x/max(a*sqrt(max(0.,1.-pow(klemm((h-s)/a),2.))),.05),step(s,h));vec3 in_=mix(vec3(.105,.075,.046),vec3(.36,.285,.175),smoothstep(-1.,.85,an+(m.r-.5)*.25));in_*=mix(1.,.62,smoothstep(s-.05,s+a,h));
   float ri=klemm(-d/.075),li=.62+.5*smoothstep(-.4,.4,(h<s?-x:-(x-(h-s)*.8))/a);vec3 ra=weiss*li*mix(1.05,.80,ri);ra=mix(ra,umbra,strich(d+.022,.0025)*.55);c=mix(c,ra,step(-.075,d)*step(d,0.));c=mix(c,in_,smoothstep(-px,px,d));c=mix(c,umbra,strich(d,.004)*.8);c=mix(c,umbra,strich(d+.075,.003)*.6);
   if(d<-.09&&h>1.45){vec2 z=vec2(abs(x)-.56,h-1.80);ranke(c,z,.055,1.,vec3(.34,.095,.055));}
  }else if(fi<10){ // Landschaft hinter den großen Bildern
   float w=vP.x+vP.z,hu=.62+.10*sin(w*2.3)+.05*sin(w*6.1+1.),hf=h-(vD.x-.5);vec3 hi=mix(vec3(.56,.52,.40),vec3(.30,.36,.36),smoothstep(.7,1.9,hf));hi=mix(hi,vec3(.62,.58,.48),smoothstep(.52,.72,R3(vec3(vP.x*.6,vP.y*1.6,vP.z*.6)).r)*.5);c=hi;c=mix(c,mix(vec3(.17,.20,.13),vec3(.27,.27,.16),m.g),smoothstep(px,-px,hf-hu));float hu2=.42+.06*sin(w*3.7+2.);c=mix(c,mix(vec3(.20,.16,.075),vec3(.30,.22,.10),k.g),smoothstep(px,-px,hf-hu2));
  }else{ // Feld mit Grotesken
   float o=art==4?1.50:1.60,e=min(B-abs(x)-.075,min(h-.27,o-h));c=mix(ock*mix(.72,1.05,m.r),weiss*.96,smoothstep(-px,px,e));if(e>.02)c=groteske(vec2(x,h-.31),c,min(1.,(B-.11)/.23));c=mix(c,rot,strich(e-.018,.006));c=mix(c,umbra,strich(e,.003)*.7);c=mix(c,umbra,strich(e+.035,.002)*.5);
  }
  float so=.135;vec3 sc=rot*mix(.65,1.05,m.g);sc=mix(sc,rot*.45,strich(mod(x+.21,.42)-.21,.004)*.6);c=mix(c,sc,smoothstep(so+px,so-px,h));c=mix(c,weiss,strich(h-so-.008,.008)*.9);c=mix(c,umbra,strich(h-so-.022,.003)*.6);
  if(fi<10){vec2 f=vec2(um*x,h-(vD.x-.5)-.045)/.90;float sch=figur(f+vec2(-.055*um,.025),fi,9.).a;c*=1.-.52*sch;vec4 q=figur(f,fi,1.);c=mix(c,q.rgb*1.04,q.a);fig=max(sch,q.a);}
 }else if(art==1){float ax=max(abs(p.x),abs(p.y)),mi=min(abs(p.x),abs(p.y)),r=length(p),dg=(ax-mi)*.7071;vec2 q=abs(p.x)>abs(p.y)?vec2(p.y,abs(p.x)):vec2(p.x,abs(p.y));c=weiss*.97;if(dg>.04&&r>.2){c=groteske(vec2(q.x,q.y-.20),c,klemm(ax*1.15));}
  c=mix(c,ock*mix(.85,1.1,m.r),smoothstep(.036+px,.036-px,dg));c=mix(c,umbra,strich(dg-.036,.003)*.7);c=mix(c,rot,smoothstep(.560-px,.560+px,ax));c=mix(c,umbra,strich(ax-.560,.003)*.6);
  vec2 z=mat2(.7071,.7071,-.7071,.7071)*p*vec2(1.25,.8)*11.;float ra=mod(floor(z.x)+floor(z.y),2.);vec3 wa=mix(weiss,vec3(.075,.135,.24),ra);c=mix(c,wa,smoothstep(.150+px,.150-px,r));c=mix(c,ock*1.1,smoothstep(.185+px,.185-px,r)*smoothstep(.150-px,.150+px,r));c=mix(c,umbra,max(strich(r-.150,.003),strich(r-.185,.003))*.7);
 }else if(art==5){float e=.625-abs(p.y);c=weiss*.97;c=groteske(vec2(p.y,p.x+.24),c,1.35);c=mix(c,rot,smoothstep(.066+px,.066-px,e));c=mix(c,umbra,strich(e-.066,.003)*.6);c=mix(c,ock,strich(e-.092,.008)*.9);
 }else if(art==2){float h=p.y,x=mod(p.x+.085,.17)-.085;
  if(h>.10&&h<.755){float t=(h-.10)/.655,w=.019+.036*pow(abs(sin(t*6.28319)),1.5)*(t<.5?1.:.85);w=max(w,step(abs(t-.5),.030)*.040);w=max(w,step(min(t,1.-t),.045)*.052);c=mix(umbra*.9,vec3(.17,.115,.065),smoothstep(0.,1.,t)*.5);c=mix(c,umbra*.4,smoothstep(w+.03,w-.01,abs(x-.016))*.7);float li=mix(1.08,.38,smoothstep(-.9,1.,x/w));c=mix(c,weiss*li,smoothstep(w+px*.6,w-px*.6,abs(x)));}
  else if(h>=.755)c=weiss*mix(.95,.70,smoothstep(.755,.80,h));else if(h>0.)c=ock*mix(1.05,.75,h/.10);
  else{float hh=h+.29;c=mix(rot,ock,smoothstep(.195-px,.195+px,abs(hh)));float y=mod(p.x+.11,.22)-.11,r=length(vec2(y,hh));c=mix(c,ock*1.15,strich(r-.095,.010)*step(h,-.05));c=mix(c,ock*1.15,strich(length(vec2(abs(y)-.11,hh))-.095,.006)*step(h,-.05)*.8);c=mix(c,weiss,(1.-smoothstep(.022,.022+px,r))*step(h,-.05));c=mix(c,umbra,strich(abs(hh)-.195,.003)*.7);}
  c=mix(c,umbra,(strich(h-.755,.0035)+strich(h-.10,.0035)+strich(h,.0035))*.6);
 }else{vec2 q=mod(p+.23,.46)-.23,z=floor((p+.23)/.46);float e=.23-max(abs(q.x),abs(q.y)),r=length(q),a=atan(q.y,q.x),sw=mod(z.x+z.y,2.);vec2 aq=abs(q);float sei=aq.x>aq.y?(q.x>0.?1.18:.55):(q.y>0.?.95:.70);vec3 fe=mix(vec3(.055,.085,.135),vec3(.24,.060,.040),sw)*mix(.75,1.15,m.r);c=mix(fe,ock*sei,smoothstep(.078+px,.078-px,e));c=mix(c,weiss*mix(.85,1.02,m.g),smoothstep(.038+px,.038-px,e));c=mix(c,umbra,max(strich(e-.038,.003),strich(e-.078,.003))*.75);
  float bl=.070+.022*cos(a*8.);c=mix(c,umbra*.6,smoothstep(bl+.022,bl-.01,length(q-vec2(.010,-.010)))*.7);c=mix(c,vec3(.66,.44,.14)*mix(1.15,.62,smoothstep(-.07,.07,q.x-q.y))*(.85+.15*cos(a*8.)),smoothstep(bl+px,bl-px,r));c=mix(c,rot*1.3,smoothstep(.022+px,.022-px,r));}
 // Alter: ausgebleicht, fleckig, hier und da ist der Putz abgefallen
 float al=smoothstep(.45,.80,g.b*.6+m.b*.4);c=mix(c,grund*mix(.9,1.1,m.g),.07+al*.26);c*=mix(.80,1.10,m.r)*mix(.90,1.07,k.b);float lo=m.g*.50+k.r*.22+g.a*.28-(art==2?.11:.035)-fig*.07,ab=smoothstep(.655,.668,lo);c=mix(c,c*.62,smoothstep(.640,.655,lo)*(1.-ab)*.6);c=mix(c,vec3(.50,.46,.38)*mix(.75,1.1,k.g),ab);c*=mix(1.,.90,smoothstep(.55,.8,R3(vec3(vP.x*1.7,vP.y*.13,vP.z*1.7)).r));
 farbe=c;vec4 n=texture(tN,vU*.5);N=normalize(tbn(N0,vU)*vec3((n.xy*2.-1.)*mix(.22,.55,max(al*.5,ab)),1.));if(dot(N,N0)<0.)N=N0;rau=.84;}`,
  raum: `
// Alles im Inneren der Burg, was nicht Putz, Stein oder Balken ist. vE.z wählt: 0 Platten, .1 Sechseckfliesen, .2 Ziegelplatten, .3 Dielen, .4 Leinen, .45 Schrift, .5 schwarzes Tuch, .6 Samt mit Goldmuster, .635 Wandteppich, .7 Zinn, .75 Altartafel, .8 Gold, .85 Bildnis, .9 Brot, .92 Braten, .95 Wachs, 1 Glasur. vE.y tönt. Muster in Metern
float kreisR(vec2 p,float r,float b){return smoothstep(b+.012,b,abs(length(p)-r));}
float figur(vec2 p,out float kopf){kopf=smoothstep(.062,.055,length((p-vec2(0.,.78))*vec2(1.12,.88)));float br=mix(.20,.105,smoothstep(.05,.68,p.y))+.02*sin(p.y*23.);return smoothstep(br+.012,br,abs(p.x))*step(p.y,.69)*step(.0,p.y);}
void stoff(){float a=vE.z,t=vE.y;vec4 g=R3(vP*.13),m=R3(vP*.71),k=R3(vP*3.3),f=R3(vP*11.3);float px=max(length(dFdx(vU)),length(dFdy(vU))),nahe=1.-smoothstep(.012,.06,px);ao=mix(.6,1.,vD.y);
 if(a<.35){vec2 u=vU,id,e;float d;vec3 c,fu=vec3(.105,.092,.074);
  if(a<.05){float R=.64,r=floor(u.x/R),L=.56+.52*fract(r*.618+.13),y=u.y/L+fract(r*.37)*3.;id=vec2(r,floor(y));vec2 q=vec2(fract(u.x/R)*R,fract(y)*L);e=min(q,vec2(R,L)-q);d=min(e.x,e.y);vec4 w=R3(vec3(id*vec2(.173,.119),.2));c=mix(vec3(.215,.190,.150),vec3(.335,.300,.240),w.r);c=mix(c,vec3(.245,.165,.115),smoothstep(.66,.82,w.g)*.6);rau=mix(.42,.72,w.b);}
  else if(a<.15){vec2 p=u/.215,r=vec2(1.,1.7320508),h=r*.5,A=mod(p,r)-h,B=mod(p-h,r)-h,z=dot(A,A)<dot(B,B)?A:B;id=floor((p-z)*2.+.5);d=(.5-max(dot(abs(z),vec2(.5,.8660254)),abs(z.x)))*.215;vec4 w=R3(vec3(id*vec2(.131,.077),.6));c=mix(vec3(.255,.125,.078),vec3(.375,.205,.130),w.r);c=mix(c,vec3(.18,.115,.09),smoothstep(.62,.80,w.b)*.7);rau=mix(.45,.75,w.g);}
  else if(a<.25){float R=.235;vec2 q=mat2(.7071,-.7071,.7071,.7071)*u/R;id=floor(q);vec2 z=fract(q)*R;e=min(z,R-z);d=min(e.x,e.y);vec4 w=R3(vec3(id*vec2(.141,.093),.4));c=mix(vec3(.205,.112,.078),vec3(.310,.188,.130),w.r);c=mix(c,vec3(.12,.075,.06),smoothstep(.6,.8,w.g)*.8);rau=mix(.55,.8,w.b);}
  else{float R=.27,r=floor(u.y/R),L=3.6+1.2*fract(r*.618),x=u.x/L+fract(r*.43)*5.;id=vec2(r,floor(x));vec2 q=vec2(fract(x)*L,fract(u.y/R)*R);e=min(q,vec2(L,R)-q);d=min(e.x,e.y);vec4 w=R3(vec3(id*vec2(.171,.37),.8));vec2 v=vec2(u.x*.62+w.r*3.,u.y*.62+w.g*3.);vec4 h=texture(tF,v.yx),n=texture(tN,v.yx);c=mix(vec3(.150,.098,.058),vec3(.250,.172,.105),w.r)*mix(vec3(1.),h.rgb/vec3(.145,.122,.095),.8);rau=mix(.42,.66,n.b);fu=vec3(.020,.014,.010);vec2 z=abs(q-vec2(.05,R*.25));z.x=min(z.x,abs(q.x-L+.05));z.y=min(z.y,abs(q.y-R*.75));c=mix(c,vec3(.03),smoothstep(.007,.004,length(z))*nahe);}
  float ri=smoothstep(.003,.0065+px,d+(f.r-.5)*.004);ri=mix(.86,ri,nahe);farbe=mix(fu,c,ri)*mix(.72,1.18,m.r)*mix(.8,1.12,k.g)*mix(.80,1.1,g.g);farbe*=mix(1.,.62,smoothstep(.55,.8,g.b*.6+m.b*.4));rau=mix(.95,rau+.12*(k.r-.5),ri);ao*=mix(.7,1.,ri);N=beule(N0,(ri*.0035+(k.g-.5)*.004+(f.g-.5)*.0012*nahe),1.);return;}
 if(a<.43){vec2 w=vU*vec2(420.,380.);float we=.5+.25*sin(w.x)*sin(w.y);we=mix(.5,we,smoothstep(.0016,.0004,px));if(t<.2){farbe=mix(vec3(.20,.150,.092),vec3(.29,.225,.145),m.r)*mix(.6,1.15,k.g);rau=.95;}
  else if(t>.9){farbe=mix(vec3(.66,.63,.56),vec3(.74,.72,.66),k.r);float s=smoothstep(.075,.06,vD.x)*step(.001,vD.x);vec2 q=vec2(vU.x*9.,vD.x*40.);farbe=mix(farbe,vec3(.55,.36,.12),s*smoothstep(.25,.55,abs(sin(q.x*3.14159)*sin(q.y))));rau=.42;}
  else{farbe=mix(vec3(.50,.47,.40),vec3(.66,.63,.56),k.r)*mix(.80,1.08,m.g);float wein=smoothstep(.735,.775,R3(vP*3.1+.4).r*.86+f.g*.14)*step(.5,m.b);farbe=mix(farbe,vec3(.20,.055,.05),wein*.7*step(t,.6));rau=.92;}farbe*=mix(.85,1.15,we);N=beule(N0,(k.r-.5)*.010+(m.r-.5)*.02,1.);return;}
 if(a<.48){vec2 u=vU;farbe=mix(vec3(.56,.48,.33),vec3(.68,.61,.46),k.r)*mix(.8,1.1,m.g);float z=fract(u.y*13.),r=floor(u.y*13.),sp=step(.08,u.x)*step(u.x,.92)*step(.06,u.y)*step(u.y,.90),mi=smoothstep(.02,.05,abs(u.x-.5)),w=step(.30,R3(vec3(floor(u.x*9.+r*.7)*.21,r*.31,.2)).r),st=smoothstep(.38,.30,abs(z-.45))*step(.42,fract(sin(floor(u.x*95.)*12.9+r*78.2)*437.5)+.25*sin(u.x*300.));farbe=mix(farbe,vec3(.055,.035,.022),st*sp*mi*w*.85);farbe=mix(farbe,vec3(.42,.05,.03),step(r,11.)*step(11.,r)*step(u.x,.14)*sp*st);rau=.8;return;}
 if(a<.55){farbe=vec3(.0125,.0120,.0140)*mix(.7,1.5,k.r);rau=.93;N=beule(N0,(k.r-.5)*.010,1.);return;}
 if(a>.62&&a<.65){ // Wandteppich, vU in Metern: Blumenwiese auf dunklem Grund, darin das Wappen der Brautleute
  vec2 u=vU,r=vec2(.90-abs(u.x),min(u.y,2.4-u.y));float e=min(r.x,r.y);vec3 gold=vec3(.50,.33,.11),c=mix(vec3(.016,.040,.036),vec3(.030,.062,.046),m.r);
  for(int i=0;i<2;i++){vec2 q=u/(i==0?.082:.125)+float(i)*.41,id=floor(q);vec2 z=fract(sin(vec2(dot(id,vec2(12.98,78.23)),dot(id,vec2(39.34,11.13))))*vec2(4375.5,2571.3));vec2 p=fract(q)-.5-(z-.5)*.42;float w=atan(p.y,p.x)+z.x*6.;if(i==0){c=mix(c,vec3(.075,.125,.050),smoothstep(.06,.0,length(p*vec2(1.,.55))-.17-.05*cos(w*3.)));continue;}
   float d=length(p);vec3 b=z.y<.32?vec3(.42,.075,.05):z.y<.58?vec3(.50,.44,.32):z.y<.80?vec3(.12,.16,.33):gold;c=mix(c,b,smoothstep(.05,.0,d-.20-.075*cos(w*5.)));c=mix(c,z.y<.8?gold:vec3(.35,.09,.05),smoothstep(.09,.06,d));}
  vec2 s=u-vec2(0.,1.28);float hb=s.y>-.08?.37:.37*sqrt(max(0.,1.-pow((-.08-s.y)/.44,2.))),d=min(min(hb-abs(s.x),.42-s.y),s.y+.52);
  if(d>-.03){vec3 w;if(t<.5){vec2 k=vec2(s.x/.125+s.y/.21,s.x/.125-s.y/.21);float wx=mod(floor(k.x)+floor(k.y),2.);w=mix(vec3(.50,.49,.43),vec3(.035,.105,.30),wx);}
   else{w=vec3(.34,.026,.028);s.x=-s.x;float x=abs(s.x),K=length((s-vec2(0.,.0))*vec2(14.,5.2))-1.;K=min(K,(length(s-vec2(0.,.235))-.052)*14.);K=min(K,max(s.x-.115,max(abs(s.y-.235+(s.x-.05)*.35)-.020+(s.x-.05)*.2,.03-s.x))*20.);
    float ob=.105+.62*x+.02*sin(x*20.),un=.07-1.02*x-.028*abs(sin(x*52.));K=min(K,max(max(s.y-ob,un-s.y),max(x-.275,.045-x))*20.);K=min(K,max(max(s.y+.15,-.335-s.y-.02*abs(sin(x*60.))),x-.03-(-.15-s.y)*.52)*20.);w=mix(w,vec3(.56,.53,.46),smoothstep(.12,-.05,K));w=mix(w,gold*1.15,step(.285,s.y)*step(s.y,.315+.03*abs(sin(s.x*70.)))*step(x,.05));}
   c=mix(c,gold*1.1,smoothstep(-.03,-.02,d));c=mix(c,w,smoothstep(.0,.008,d));}
  if(e<.15){float l=r.x<r.y?u.y:u.x,ra=abs(e-.075-.030*sin(l*26.));vec3 b=mix(vec3(.20,.028,.030),vec3(.13,.020,.026),m.g);b=mix(b,gold,smoothstep(.011,.005,ra));vec2 q=vec2(fract(l*26./6.2832)-.25,e-.057);b=mix(b,vec3(.50,.44,.32),smoothstep(.02,.012,length(vec2(q.x*.2417,q.y))));q=vec2(fract(l*26./6.2832)-.75,e-.093);b=mix(b,vec3(.10,.16,.10),smoothstep(.02,.012,length(vec2(q.x*.2417,q.y))));c=mix(c,b,step(e,.142));c=mix(c,gold,smoothstep(.010,.006,abs(e-.142))+smoothstep(.010,.006,abs(e-.010)));}
  float ri=sin(u.y*900.)*(1.-smoothstep(.0004,.0014,px));farbe=c*mix(.55,1.05,g.g*.4+m.b*.6)*mix(.82,1.12,k.r)*(1.+.14*ri);farbe=mix(farbe,vec3(dot(farbe,vec3(.33)))*vec3(1.1,1.,.8),.18);rau=.95;N=beule(N0,(k.g-.5)*.006+ri*.0002,1.);return;}
 if(a<.65){vec3 c=t<.3?vec3(.215,.022,.026):t<.5?vec3(.040,.085,.045):t<.78?vec3(.035,.055,.150):vec3(.150,.055,.095);vec2 q=vU/vec2(.24,.34);float r=floor(q.y);vec2 p=vec2(fract(q.x+mod(r,2.)*.5)-.5,fract(q.y)-.5);float o=abs(abs(p.x)-(.30+.16*cos(p.y*6.2832))),bl=length(p*vec2(1.,.8)),w=atan(p.y,p.x),mu=smoothstep(.035,.015,o)+smoothstep(.02,.0,abs(bl-.16-.045*cos(w*6.)))+smoothstep(.07,.05,bl);mu=clamp(mu,0.,1.)*mix(.55,1.,f.r)*(1.-smoothstep(.02,.07,px));float sch=pow(1.-max(dot(N0,V),0.),3.);farbe=c*mix(.6,1.25,k.r)*mix(.8,1.1,m.r)*(1.+1.8*sch);farbe=mix(farbe,vec3(.52,.33,.10),mu*.85);metall=mu*.55;rau=mix(.85,.42,mu);N=beule(N0,mu*.0012+(k.r-.5)*.008,1.);return;}
 if(a<.73){farbe=vec3(.44,.425,.39)*mix(.70,1.05,m.r);farbe=mix(farbe,vec3(.14,.13,.115),smoothstep(.55,.85,k.g)*.6);metall=.62;rau=mix(.24,.55,k.r);N=beule(N0,(m.g-.5)*.006,1.);return;}
 if(a<.78){vec2 u=vU;bool mitte=t>.35&&t<.65;float n=mitte?3.:1.,B=mitte?1.38:.62;vec2 p=vec2(u.x,u.y/1.83);float i=floor(clamp(p.x/B,0.,.999)*n);p.x=(fract(clamp(p.x/B,0.,.999)*n)-.5)*B/n*1.05;p.y=(p.y-.06)*1.02;if(mitte&&i==1.)p.y=(p.y-.02)*.93;float ko,fi=figur(p,ko);vec2 h=p-vec2(0.,.80);float ne=smoothstep(.115,.110,length(h*vec2(1.,.92)));vec3 gold=mix(vec3(.62,.40,.12),vec3(.80,.55,.20),k.r);float pu=smoothstep(.35,.5,abs(sin(u.x*42.)*sin(u.y*42.)));vec3 ge=t<.3?vec3(.25,.03,.03):t>.7?vec3(.04,.09,.22):i==0.?vec3(.05,.13,.08):i==1.?vec3(.05,.07,.24):vec3(.28,.04,.035);float fa=.65+.35*sin(p.x*62.+sin(p.y*9.)*2.);farbe=gold*mix(.85,1.,pu);metall=.85;rau=mix(.30,.45,pu);
  farbe=mix(farbe,gold*1.15,ne);float ri=kreisR(h*vec2(1.,.92),.108,.003);farbe=mix(farbe,vec3(.20,.10,.03),ri);if(fi>.5){farbe=ge*fa;metall=0.;rau=.5;float sa=smoothstep(.012,.0,abs(p.x-.03*sin(p.y*7.)));farbe=mix(farbe,gold,sa*.9);float ha=smoothstep(.032,.026,length((p-vec2(.0,.50))*vec2(.8,1.2)));farbe=mix(farbe,vec3(.45,.29,.20),ha);}if(ko>.5){farbe=mix(vec3(.46,.30,.21),vec3(.30,.18,.12),smoothstep(-.03,.05,p.x));metall=0.;rau=.5;float au=smoothstep(.010,.006,abs(p.y-.79))*smoothstep(.012,.008,abs(abs(p.x)-.022));farbe=mix(farbe,vec3(.05,.03,.02),au);farbe=mix(farbe,vec3(.13,.075,.04),smoothstep(.812,.822,p.y+abs(p.x)*.35));}
  farbe*=mix(.55,1.05,m.g*.6+k.b*.4);return;}
 if(a<.83){farbe=mix(vec3(.80,.50,.155),vec3(.92,.66,.27),k.r)*mix(.6,1.,m.r);metall=1.;rau=mix(.20,.42,k.g);N=beule(N0,(m.g-.5)*.005,1.);return;}
 if(a<.88){vec2 p=vec2(vU.x-.5,vU.y);bool frau=t>.5;vec3 c=mix(vec3(.020,.026,.018),vec3(.050,.056,.036),smoothstep(.9,.2,length(p-vec2(-.1,.8))));
  float sch=smoothstep(.42,.40,length((p-vec2(0.,.06))*vec2(1.,.82)));vec3 rob=frau?vec3(.030,.040,.115):vec3(.155,.022,.018);float fal=.6+.4*sin(p.x*34.+p.y*8.);c=mix(c,rob*fal,sch);float pelz=smoothstep(.055,.04,abs(length((p-vec2(0.,.62))*vec2(1.,1.15))-.27))*step(p.y,.60);c=mix(c,(frau?vec3(.55,.38,.13):vec3(.17,.11,.065))*mix(.6,1.2,f.r),pelz*sch);
  float hals=smoothstep(.075,.065,abs(p.x))*step(.42,p.y)*step(p.y,.72);vec2 q=(p-vec2(.0,.80))*vec2(1.22,.92);float ge=smoothstep(.150,.143,length(q)+.10*max(0.,-q.y-.05));float haar=smoothstep(.215,.205,length((p-vec2(0.,.79))*vec2(1.,.80)))*step(.52,p.y);vec3 hc=frau?vec3(.62,.60,.53):vec3(.105,.058,.028);c=mix(c,hc*(.7+.3*sin(p.x*90.)*step(t,.5)),haar);vec3 ha=mix(vec3(.50,.335,.235),vec3(.20,.115,.075),smoothstep(-.06,.13,p.x+.02));c=mix(c,ha*.8,hals);c=mix(c,ha,ge);
  float br=smoothstep(.0055,.003,abs(p.y-.853-.012*cos(p.x*26.)))*smoothstep(.055,.045,abs(abs(p.x)-.058)+.0),au=smoothstep(.0085,.006,length((vec2(abs(p.x)-.056,p.y-.828))*vec2(.62,1.)));c=mix(c,vec3(.07,.035,.02),br*.8*ge);c=mix(c,vec3(.035,.022,.015),au);float na=smoothstep(.006,.002,abs(p.x-.012-.010*(p.y-.80)*6.))*step(.765,p.y)*step(p.y,.83)+smoothstep(.007,.003,abs(p.y-.762))*smoothstep(.022,.015,abs(p.x-.008));c=mix(c,ha*.55,na*.7*ge);float mu=smoothstep(.007,.003,abs(p.y-.722+.25*p.x*p.x*6.))*smoothstep(.042,.034,abs(p.x));c=mix(c,vec3(.30,.09,.07),mu*ge);
  if(frau){float kr=smoothstep(.045,.04,abs(p.y-.99))*step(abs(p.x),.15)*step(p.y,.98+.035*abs(sin(p.x*36.)));c=mix(c,vec3(.62,.42,.14),kr);}else{float hu=step(.905,p.y)*smoothstep(.20,.19,length((p-vec2(.02,.93))*vec2(.92,1.7)));c=mix(c,vec3(.022,.018,.020),hu);c=mix(c,vec3(.7,.48,.16),smoothstep(.020,.016,length(p-vec2(-.10,.945))));}
  float ri=smoothstep(.40,.44,k.b)*.12+smoothstep(.03,.0,abs(f.g-.5))*.35;farbe=c*mix(1.,.62,ri)*mix(.55,1.05,m.g);rau=mix(.24,.45,k.r);N=beule(N0,k.r*.002,1.);return;}
 if(a<.91){farbe=t>.9?mix(vec3(.62,.43,.13),vec3(.72,.54,.20),k.r):mix(vec3(.27,.125,.045),vec3(.46,.27,.115),smoothstep(.3,.7,k.r)*.7+t*.3);if(t<.9)farbe=mix(farbe,vec3(.62,.54,.42),smoothstep(.58,.75,f.g)*max(N0.y,0.)*.45);rau=.75;N=beule(N0,(k.r-.5)*.012,1.);return;}
 if(a<.935){farbe=mix(vec3(.235,.075,.025),vec3(.40,.165,.055),k.r)*mix(.6,1.15,m.g);farbe=mix(farbe,vec3(.06,.022,.012),smoothstep(.6,.8,f.r)*.6);rau=mix(.22,.42,k.g);N=beule(N0,(f.r-.5)*.004+(k.r-.5)*.010,1.);return;}
 if(a<.98){farbe=mix(vec3(.60,.49,.31),vec3(.70,.60,.42),k.r);rau=.42;durch=.3;glut=vec3(1.,.40,.11)*pow(vD.x,2.)*step(.5,t)*1.1*uLatF[1].y;return;}
 vec3 c=t<.26?vec3(.035,.105,.045):t<.5?vec3(.155,.085,.038):t<.77?vec3(.225,.215,.195):t<.9?vec3(.13,.16,.035):vec3(.27,.035,.022);farbe=c*mix(.6,1.25,m.r)*mix(.75,1.15,k.g);rau=mix(.12,.30,k.r);N=beule(N0,(m.g-.5)*.010+(k.g-.5)*.003,1.);}`,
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
