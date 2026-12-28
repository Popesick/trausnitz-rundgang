// Bildkette: Tiefenbild -> Umgebungsverdeckung -> Nebel mit Lichtstrahlen -> Welt (HDR) -> zeitliche Glättung -> Bloom -> Ausgabe mit Filmtonwert.
// Die Farben sind bis zur Ausgabe gestaucht (c / (1 + hellster Kanal)). So flimmern Glanzlichter an Kanten nicht.
import * as T from '../lib/three.module.js';
import { bildpass, zeichne } from './licht.js';
import { PI, HIMMEL, INNEN, LAMPEN } from './glsl.js';
import { U } from './stoffe.js';

const TIEFE = `uniform highp sampler2D tT;uniform vec4 uPr;uniform vec2 uB;uniform float uKorn;
float lin(float d){return uPr.z*uPr.w/(uPr.w-d*(uPr.w-uPr.z));} float zAn(ivec2 p){return lin(texelFetch(tT,clamp(p,ivec2(0),textureSize(tT,0)-1),0).r);}
vec3 ort(vec2 u,float z){return vec3((u*2.-1.)*uPr.xy*z,-z);}
`, IGN = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n', AUF = 'vec3 auf(vec3 c,float g){return c/max(1.-max(c.r,max(c.g,c.b)),g);}\n';
const HALTON = [[.5, .333], [.25, .667], [.75, .111], [.125, .444], [.625, .778], [.375, .222], [.875, .556], [.0625, .889]];

export class Bild {
  constructor(R, st, kam) {
    this.R = R; this.st = st; this.kam = kam; this.nr = 0; const pr = { value: new T.Vector4() }, uB = { value: new T.Vector2() }, tT = { value: null }, uKorn = U.uKorn; this.pr = pr.value; this.uB = uB.value; this.tT = tT; const g = st.guete;
    this.ao = bildpass(`${TIEFE}${IGN}
void main(){ivec2 P=ivec2(gl_FragCoord.xy)*2;float z=zAn(P);if(z>90.){aus=vec4(1.,z,0.,1.);return;}vec2 px=1./uB;vec2 w=(vec2(P)+.5)*px;vec3 p=ort(w,z);
 vec3 r=ort(w+vec2(px.x,0.),zAn(P+ivec2(1,0)))-p,l=p-ort(w-vec2(px.x,0.),zAn(P-ivec2(1,0))),o=ort(w+vec2(0.,px.y),zAn(P+ivec2(0,1)))-p,t=p-ort(w-vec2(0.,px.y),zAn(P-ivec2(0,1)));
 vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(o.z)<abs(t.z)?o:t)),V=normalize(-p);p+=N*z*.0015;const int SL=${g > 1 ? 2 : 1},ST=${g > 1 ? 5 : 4};float rad=.95,pr=min(rad/(z*uPr.y*2.)*uB.y,uB.y*.22),n0=ign(gl_FragCoord.xy+uKorn),n1=fract(n0*7.13+.37),v=0.;
 for(int s=0;s<SL;s++){float f=(float(s)+n0)*3.14159/float(SL);vec2 om=vec2(cos(f),sin(f));vec3 D=vec3(om,0.),oD=D-dot(D,V)*V,ax=normalize(cross(oD,V)),pn=N-ax*dot(N,ax);float L=length(pn)+1e-5,cn=clamp(dot(pn,V)/L,-1.,1.),n=sign(dot(oD,pn))*acos(cn);float h[2];
  for(int q=0;q<2;q++){float si=q==0?1.:-1.,lo=cos(n+si*1.5708),c=lo;for(int i=0;i<ST;i++){float e=(float(i)+n1)/float(ST);e=e*e*pr+1.5;ivec2 S=P+ivec2(om*si*e);vec2 su=(vec2(S)+.5)*px;if(su.x<0.||su.y<0.||su.x>1.||su.y>1.)break;vec3 d=ort(su,zAn(S))-p;float m=length(d);c=max(c,mix(lo,dot(d/m,V),clamp(1.25-m*m/(rad*rad)*1.25,0.,1.)));}h[q]=acos(c)*si;}
  float a=n+min(h[0]-n,1.5708),b=n+max(h[1]-n,-1.5708);v+=L*.25*((cn+2.*a*sin(n)-cos(2.*a-n))+(cn+2.*b*sin(n)-cos(2.*b-n)));}
 aus=vec4(clamp(v/float(SL),0.,1.),z,0.,1.);}`, { tT, uPr: pr, uB, uKorn });
    this.weich = bildpass(`uniform sampler2D tA;uniform ivec2 uR;void main(){ivec2 P=ivec2(gl_FragCoord.xy),M=textureSize(tA,0)-1;vec2 c=texelFetch(tA,P,0).rg;float s=c.r,g=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 t=texelFetch(tA,clamp(P+uR*i,ivec2(0),M),0).rg;float w=exp(-float(i*i)*.09)*max(0.,1.-abs(t.g-c.g)/(c.g*.02+.01));s+=t.r*w;g+=w;}aus=vec4(s/g,c.g,0.,1.);}`, { tA: { value: null }, uR: { value: [1, 0] } });

    /* Nebel: in halber Auflösung durch die Luft gehen und fragen, wo die Sonne hinkommt. Bodennebel zieht an der Treppe entlang, Laternen haben einen Hof. */
    this.neb = bildpass(`${TIEFE}${PI}${HIMMEL}uniform sampler2D tA,tBoden;uniform vec3 uBoden;uniform highp sampler2D tSonne,tLaubT,tSonneW;uniform mat4 mSonne,mSonneW,uKM;uniform vec4 uLat[${LAMPEN}],uLatF[${LAMPEN}];uniform vec3 uSonnenlicht,uWarm;uniform float uZeit;
${INNEN}
float dichte(vec3 p){if(innen(p)>.5)return .0075;vec2 bu=(p.xz-uBoden.xy)*uBoden.z;float h=all(greaterThan(bu,vec2(0.)))&&all(lessThan(bu,vec2(1.)))?p.y-textureLod(tBoden,bu,0.).r:9.;vec3 w=vec3(uZeit*.10,0.,uZeit*.035);float a=texture(tR,(p+w)*vec3(.055,.13,.055)).r,b=texture(tR,(p+w*1.8)*vec3(.17,.30,.17)).g;float z=smoothstep(.34,.78,a*.72+b*.36);return .0032+(.0015+.034*z*z)*exp(-max(h,0.)*1.15)+.0055*z*exp(-max(h-1.,0.)*.35);}
void main(){float z=texelFetch(tA,ivec2(gl_FragCoord.xy),0).g;vec3 r=mat3(uKM)*ort((gl_FragCoord.xy*2.-.5)/uB,1.),o=uKM[3].xyz;float l=length(r);vec3 D=r/l;float tm=min(z*l,64.);
 const int N=${[5, 8, 11, 18][g]};float j=ign(gl_FragCoord.xy+uKorn),mu=dot(D,uSonne),g=.64,hg=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.5+.14;vec3 sum=vec3(0.),So=uSonnenlicht*hg*.185,Um=mix(vec3(.25,.36,.54),vec3(.40,.40,.42),pow(max(mu,0.),4.))*.62;float T=1.,t0=0.;
 for(int i=0;i<N;i++){float t1=tm*pow(float(i+1)/float(N),1.5),t=mix(t0,t1,j),dt=t1-t0;t0=t1;vec3 p=o+D*t;float d=dichte(p),hi=innen(p)>.5?.10:1.;vec3 q=(mSonne*vec4(p,1.)).xyz;float s=1.;if(all(greaterThan(q.xy,vec2(.001)))&&all(lessThan(q.xy,vec2(.999)))){s=step(q.z,textureLod(tSonne,q.xy,0.).r);if(s>0.)s=.12+.88*step(q.z,textureLod(tLaubT,q.xy,0.).r);}else{q=(mSonneW*vec4(p,1.)).xyz;if(all(greaterThan(q.xy,vec2(.001)))&&all(lessThan(q.xy,vec2(.999))))s=step(q.z,textureLod(tSonneW,q.xy,0.).r);}
  float e=exp(-d*dt);sum+=T*(1.-e)*(So*s+Um*hi);T*=e;}
 for(int k=0;k<${LAMPEN};k++){vec3 q=o-uLat[k].xyz;float b=-dot(q,D),h=sqrt(max(dot(q,q)-b*b,0.)+.012);float I=(atan((tm-b)/h)+atan(b/h))/h;sum+=uWarm*uLatF[k].x*I*.0011*exp(-h*.55);}
 aus=vec4(sum,T);}`, { tT, uPr: pr, uB, uKorn, tA: { value: null }, uKM: { value: kam.matrixWorld }, tSonne: U.tSonne, tLaubT: U.tLaubT, mSonne: U.mSonne, tSonneW: U.tSonneW, mSonneW: U.mSonneW, tBoden: U.tBoden, uBoden: U.uBoden, uLat: U.uLat, uLatF: U.uLatF, uSonnenlicht: U.uSonnenlicht, uWarm: U.uWarm, uZeit: U.uZeit, tR: U.tR, uSonne: U.uSonne });
    this.nebW = bildpass(`uniform sampler2D tA,tN;uniform ivec2 uR;void main(){ivec2 P=ivec2(gl_FragCoord.xy),M=textureSize(tA,0)-1;float z=texelFetch(tA,P,0).g,g=0.;vec4 s=vec4(0.);for(int i=-2;i<=2;i++){ivec2 q=clamp(P+uR*i,ivec2(0),M);float w=(3.-abs(float(i)))*(max(0.,1.-abs(texelFetch(tA,q,0).g-z)/(z*.08+.05))+.0005);s+=texelFetch(tN,q,0)*w;g+=w;}aus=s/g;}`, { tA: { value: null }, tN: { value: null }, uR: { value: [1, 0] } });

    /* Zeitliche Glättung: jedes Bild ist um einen Bruchteil eines Pixels versetzt, das alte Bild wird an die neue Stelle geholt und nur behalten, soweit es zur Umgebung passt. */
    this.zeitl = bildpass(`${TIEFE}uniform sampler2D tB,tAlt;uniform mat4 uKM,uPVa,uWW,uWL;uniform float uZwei;uniform float uNeu;
vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),c.r*.5-c.b*.5,-c.r*.25+c.g*.5-c.b*.25);} vec3 rg(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
void main(){ivec2 P=ivec2(gl_FragCoord.xy),M=textureSize(tB,0)-1;vec3 c=yc(texelFetch(tB,P,0).rgb);if(!(c.x<2.))c=vec3(.3,0.,0.);vec3 m=c,q=c*c;float d=texelFetch(tT,P,0).r;ivec2 best=P;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(x==0&&y==0)continue;ivec2 s=clamp(P+ivec2(x,y),ivec2(0),M);vec3 n=yc(texelFetch(tB,s,0).rgb);if(!(n.x<2.))n=c;m+=n;q+=n*n;if((x+y&1)==0){float e=texelFetch(tT,s,0).r;if(e<d){d=e;best=s;}}}
 m/=9.;q=sqrt(max(q/9.-m*m,0.));vec2 v=(vec2(best)+.5)/uB;bool wa=d<.07;float z=lin(wa?d/.06:d);vec4 p=uKM*vec4(ort(v,z),1.);if(wa)p=(v.x<uZwei?uWL:uWW)*p;vec4 a=uPVa*p;vec2 w=u+(a.xy/a.w*.5+.5-v);float be=texelFetch(tB,best,0).a;bool we=be>1.5;if(we){be-=2.;vec2 k=vec2(mod(be,32.),floor(be/32.))-16.;w=u-sign(k)*k*k/225.*24./uB;}
 if(uNeu>.5||w.x<0.||w.y<0.||w.x>1.||w.y>1.){aus=vec4(rg(c),wa?0.:we?.5:1.);return;}
 // altes Bild scharf abtasten (Catmull-Rom mit fünf Zugriffen)
 vec2 k=w*uB,t1=floor(k-.5)+.5,f=k-t1,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(t1-1.)/uB,t3=(t1+2.)/uB,t12=(t1+w2/w12)/uB;
 vec4 h=vec4(texture(tAlt,vec2(t12.x,t0.y)).rgb,1.)*w12.x*w0.y+vec4(texture(tAlt,vec2(t0.x,t12.y)).rgb,1.)*w0.x*w12.y+vec4(texture(tAlt,t12).rgb,1.)*w12.x*w12.y+vec4(texture(tAlt,vec2(t3.x,t12.y)).rgb,1.)*w3.x*w12.y+vec4(texture(tAlt,vec2(t12.x,t3.y)).rgb,1.)*w12.x*w3.y;
 vec3 al=yc(max(h.rgb/h.a,0.)),e=q*1.35+.0015,r=(al-m)/e;float o=max(abs(r.x),max(abs(r.y),abs(r.z)));if(o>1.)al=m+(al-m)/o;
 float weg=length((w-u)*uB),neu=mix(.085,.16,clamp(weg*.05,0.,1.));if(we)neu=max(neu,.16);float va=texture(tAlt,w).a;if(!wa&&(we?va<.25:va<.98))neu=.65; // hier war eben noch die Waffe oder der Tote
 aus=vec4(clamp(rg(mix(al,c,neu)),0.,.9999),wa?0.:we?.5:1.);}`, { tT, uPr: pr, uB, uKorn, tB: { value: null }, tAlt: { value: null }, uKM: { value: kam.matrixWorld }, uPVa: { value: new T.Matrix4() }, uWW: { value: new T.Matrix4() }, uWL: { value: new T.Matrix4() }, uZwei: { value: 0 }, uNeu: { value: 1 } });

    this.kopie = bildpass(`${AUF}uniform sampler2D tB;void main(){aus=vec4(min(auf(texture(tB,u).rgb,.04),vec3(24.)),1.);}`, { tB: { value: null } });
    this.blume = bildpass(`uniform sampler2D tV;void main(){vec3 s=vec3(0.);vec2 g=1./vec2(textureSize(tV,0));for(int l=1;l<7;l++){vec2 d=g*exp2(float(l));vec3 q=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)q+=textureLod(tV,u+vec2(x,y)*d,float(l)).rgb*float((2-abs(x))*(2-abs(y)));s+=q/16.*(l<4?.22:.115);}aus=vec4(s,1.);}`, { tV: { value: null } });
    this.aus = bildpass(`${AUF}${IGN}uniform sampler2D tB,tBl;uniform vec2 uB;uniform float uZeit;
vec3 film(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*(c*1.5);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(B*c,0.,1.);}
void main(){vec2 g=1./uB;vec3 c=texture(tB,u).rgb,a=texture(tB,u+vec2(g.x,0.)).rgb,b=texture(tB,u-vec2(g.x,0.)).rgb,d=texture(tB,u+vec2(0.,g.y)).rgb,e=texture(tB,u-vec2(0.,g.y)).rgb;vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));
 c=clamp(c+(c*4.-a-b-d-e)*.16,lo,hi);c=auf(c,.015);c=mix(c,texture(tBl,u).rgb,.085); // nachschärfen, dezentes Bloom
 vec2 q=u-.5;c*=1.-dot(q,q)*.55;c=film(c);float y=dot(c,vec3(.33));c=mix(c,c*vec3(.93,.985,1.075),(1.-smoothstep(0.,.35,y))*.8);c=pow(c,vec3(1./2.3));
 float n=ign(gl_FragCoord.xy+fract(uZeit*7.31)*61.)+ign(gl_FragCoord.yx*1.37+fract(uZeit*5.17)*83.)-1.;c+=n*(.012*(1.-y)+.004);aus=vec4(c,1.);}`, { tB: { value: null }, tBl: { value: null }, uB, uZeit: U.uZeit });
    this.vorPV = new T.Matrix4(); this.glatt = new T.Matrix4(); this.waffeVor = [new T.Matrix4(), new T.Matrix4()]; this.erst = true;
  }
  groesse(b, h) {
    for (const k of ['hdr', 'tief', 'a1', 'a2', 'n1', 'n2', 'z1', 'z2', 'vorher', 'bl']) this[k]?.dispose(); const hb = Math.ceil(b / 2), hh = Math.ceil(h / 2), H = T.HalfFloatType, o = { depthBuffer: false, type: H, minFilter: T.NearestFilter, magFilter: T.NearestFilter }, li = { depthBuffer: false, type: H, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, Z = (b, h, o) => new T.WebGLRenderTarget(b, h, o);
    this.hdr = Z(b, h, { ...o, depthBuffer: true }); const t = new T.DepthTexture(b, h, T.UnsignedIntType); t.minFilter = t.magFilter = T.NearestFilter; this.tief = Z(b, h, { depthTexture: t, format: T.RedFormat });
    this.a1 = Z(hb, hh, o); this.a2 = Z(hb, hh, o); this.n1 = Z(hb, hh, o); this.n2 = Z(hb, hh, o); this.z1 = Z(b, h, li); this.z2 = Z(b, h, li); this.vorher = Z(hb, hh, { type: H, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.bl = Z(Math.ceil(b / 4), Math.ceil(h / 4), li);
    for (const k of ['hdr', 'tief']) this.R.initRenderTarget(this[k]); this.b = b; this.h = h; U.uBild.value.set(b, h); this.uB.set(b, h); this.tT.value = t; U.tTiefe.value = t; this.erst = true;
  }
  weg() { for (const k of ['hdr', 'tief', 'a1', 'a2', 'n1', 'n2', 'z1', 'z2', 'vorher', 'bl']) this[k]?.dispose(); for (const k of ['ao', 'weich', 'neb', 'nebW', 'zeitl', 'kopie', 'blume', 'aus']) this[k].dispose(); }
  tiefeUebernehmen() { const R = this.R, g = R.getContext(), f = t => R.properties.get(t).__webglFramebuffer; R.setRenderTarget(this.hdr); R.clear(true, true, false); R.state.bindFramebuffer(g.READ_FRAMEBUFFER, f(this.tief)); R.state.bindFramebuffer(g.DRAW_FRAMEBUFFER, f(this.hdr)); g.blitFramebuffer(0, 0, this.b, this.h, 0, 0, this.b, this.h, g.DEPTH_BUFFER_BIT, g.NEAREST); R.state.bindFramebuffer(g.READ_FRAMEBUFFER, null); }
  zeichne(welt, tiefe, waffe, links) { // links: Lage der linken Hand
    const R = this.R, k = this.kam, y = Math.tan(k.fov * Math.PI / 360), P = k.projectionMatrix.elements, [jx, jy] = HALTON[this.nr % 8]; this.nr++; U.uKorn.value = (this.nr % 32) * 5.588238; this.pr.set(y * k.aspect, y, k.near, k.far); U.uPr.value.copy(this.pr);
    this.glatt.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); const p8 = P[8], p9 = P[9]; P[8] += (jx - .5) * 2 / this.b; P[9] += (jy - .5) * 2 / this.h; U.uPW.value.copy(k.projectionMatrix); U.uPV.value.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse);
    U.uPVvor.value.copy(this.erst ? this.glatt : this.vorPV); U.tVor.value = this.erst ? null : this.vorher.texture; const M = this.marke || (() => {}); M('start'); tiefe(this.tief); M('Tiefe');
    zeichne(R, this.ao, this.a1); const w = this.weich.uniforms; w.tA.value = this.a1.texture; w.uR.value = [1, 0]; zeichne(R, this.weich, this.a2); w.tA.value = this.a2.texture; w.uR.value = [0, 1]; zeichne(R, this.weich, this.a1); U.tAO.value = this.a1.texture; M('Verdeckung');
    this.neb.uniforms.tA.value = this.a1.texture; zeichne(R, this.neb, this.n1); const n = this.nebW.uniforms; n.tA.value = this.a1.texture; n.tN.value = this.n1.texture; n.uR.value = [1, 0]; zeichne(R, this.nebW, this.n2); n.tN.value = this.n2.texture; n.uR.value = [0, 1]; zeichne(R, this.nebW, this.n1); U.tNebel.value = this.n1.texture; M('Nebel');
    this.tiefeUebernehmen(); R.autoClear = false; welt(this.hdr); R.autoClear = true; M('Welt');
    const z = this.zeitl.uniforms; z.tB.value = this.hdr.texture; z.tAlt.value = this.z1.texture; z.uPVa.value.copy(this.vorPV); z.uWW.value.copy(waffe).invert().premultiply(this.waffeVor[0]); z.uZwei.value = links ? .5 : 0; if (links) z.uWL.value.copy(links).invert().premultiply(this.waffeVor[1]); z.uNeu.value = this.erst ? 1 : 0; zeichne(R, this.zeitl, this.z2); [this.z1, this.z2] = [this.z2, this.z1]; M('Glättung');
    this.kopie.uniforms.tB.value = this.z1.texture; zeichne(R, this.kopie, this.vorher); this.blume.uniforms.tV.value = this.vorher.texture; zeichne(R, this.blume, this.bl); const a = this.aus.uniforms; a.tB.value = this.z1.texture; a.tBl.value = this.bl.texture; zeichne(R, this.aus, null); M('Ausgabe');
    P[8] = p8; P[9] = p9; this.vorPV.copy(this.glatt); this.waffeVor[0].copy(waffe); if (links) this.waffeVor[1].copy(links); this.erst = false;
  }
}
