// Schattenkarten (Sonne, Laub, Laternen) und Spiegelsonden. Die Burg steht still, darum wird nur neu gezeichnet, was beim Gehen in Reichweite kommt.
import * as T from '../lib/three.module.js';
import { SONNE, LATERNEN, hoehe, drinnen } from './welt.js'; import { RAUM, NARREN } from './raeume.js'; import { LAMPEN } from './glsl.js';
import { sanft } from './zufall.js';
import { PI, HIMMEL } from './glsl.js';
import { U, SONNE_BREITE, SONNE_TIEFE, SONDEN } from './stoffe.js';

const voll = new T.BufferGeometry(); voll.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const vSzene = new T.Scene(), vNetz = new T.Mesh(voll); vNetz.frustumCulled = false; vSzene.add(vNetz); export const vKam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export const bildpass = (frag, uni = {}, o = {}) => { const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;in vec2 u;layout(location=0) out vec4 aus;\n' + frag, depthTest: false, depthWrite: false, ...o }); m.uniforms = uni; return m; };
export const zeichne = (R, m, ziel, a, b) => { vNetz.material = m; R.setRenderTarget(ziel, a, b); R.render(vSzene, vKam); };

export function himmelBacken(R) { // Himmel mit Wolken einmal in eine Karte
  const rt = new T.WebGLRenderTarget(2048, 1024, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, wrapS: T.RepeatWrapping });
  zeichne(R, bildpass(`${PI}${HIMMEL}
float wo(vec3 p){return texture(tR,p*.050).r*.60+texture(tR,p*.137+.3).g*.26+texture(tR,p*.41+.7).b*.10+texture(tR,p*1.13).r*.05;}
float dichte(vec3 p){float d=wo(p);return smoothstep(.50,.66,d+.07*sin(p.x*.21+1.7)+.035-.035*pow(max(dot(normalize(p),uSonne),0.),14.));}
void main(){float w=(u.x-.5)*2.*PI,h=(u.y-.5)*PI;vec3 d=vec3(cos(h)*sin(w),sin(h),-cos(h)*cos(w));vec3 c=himmelGrund(d);
 if(d.y>.0){float s=max(dot(d,uSonne),0.);vec3 p=d/(d.y+.09)*1.6;float a=dichte(p),li=0.;for(int i=1;i<6;i++)li+=dichte(p+vec3(uSonne.x,0.,uSonne.z)*float(i)*.22+vec3(0.,float(i)*.05,0.))*.8;float T=exp(-li*.75);
  vec3 dun=mix(vec3(.19,.245,.34),vec3(.40,.27,.24),pow(s,5.)),hell=mix(vec3(1.0,.90,.86),vec3(3.7,1.55,.50),pow(s,7.));vec3 W=mix(dun,hell,T*.85)*mix(1.,.72,a)+vec3(1.2,.62,.22)*pow(s,18.)*(1.-a);c=mix(c,W,a*smoothstep(.0,.14,d.y)*.94);
  vec3 q=d/(d.y+.05)*.8;float z=smoothstep(.45,.8,texture(tR,vec3(q.x*.05,.5,q.z*.16)).g*.7+texture(tR,vec3(q.x*.2,.1,q.z*.4)).r*.3);c=mix(c,mix(vec3(.7,.72,.78),vec3(1.9,1.25,.75),pow(s,3.)),z*.3*(1.-a));}
 float ho=exp(-abs(d.y)*13.);c=mix(c,dunstFarbe(d),d.y>0.?ho*.85:1.);aus=vec4(c,1.);}`, { tR: U.tR, uSonne: U.uSonne }), rt); return rt.texture;
}

const S = new T.Vector3(...SONNE), RE = new T.Vector3(0, 1, 0).cross(S).normalize(), HO = S.clone().cross(RE), M01 = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
function sonnenKamera(mitte, breite, tiefe, punkte) { // auf ganze Bildpunkte eingerastet, sonst wandern die Schattenränder beim Nachziehen
  const p = breite / punkte * 4, r = mitte.dot(RE), h = mitte.dot(HO), m = mitte.clone().addScaledVector(RE, Math.round(r / p) * p - r).addScaledVector(HO, Math.round(h / p) * p - h), k = new T.OrthographicCamera(-breite / 2, breite / 2, breite / 2, -breite / 2, 0, tiefe); k.position.copy(m).addScaledVector(S, tiefe / 2); k.up.set(0, 1, 0); k.lookAt(m); k.updateMatrixWorld(); k.updateProjectionMatrix(); return k;
}
const tiefenziel = (b, h, vgl) => { const t = new T.DepthTexture(b, h, vgl ? T.UnsignedIntType : T.FloatType); if (vgl) { t.compareFunction = T.LessEqualCompare; t.magFilter = t.minFilter = T.LinearFilter; } else t.magFilter = t.minFilter = T.NearestFilter; return new T.WebGLRenderTarget(b, h, { depthTexture: t, format: T.RedFormat, type: T.UnsignedByteType }); };

/* Sonne: eine scharfe Karte um den Spieler, die mitwandert, und eine grobe über die ganze Burg */
let nah = null; const ort = new T.Vector3(1e9, 0, 0);
export function sonneWeit(R, zeichneTiefe, groesse) { const k = sonnenKamera(new T.Vector3(33, 6, 38), 330, 520, groesse), z = tiefenziel(groesse, groesse); U.mSonneW.value.copy(M01).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse); zeichneTiefe(k, z, 'weit'); U.tSonneW.value = z.depthTexture; R.setRenderTarget(null); }
export function sonneNah(R, p, zeichneTiefe, groesse, sofort) { if (!sofort && nah?.groesse === groesse && Math.hypot(p.x - ort.x, p.z - ort.z) < 6 && Math.abs(p.y - ort.y) < 4) return false; ort.copy(p);
  if (nah?.groesse !== groesse) { nah?.a.dispose(); nah?.b.dispose(); nah?.a.depthTexture.dispose(); nah?.b.depthTexture.dispose(); nah = { a: tiefenziel(groesse, groesse), b: tiefenziel(groesse / 2, groesse / 2), groesse }; U.tSonne.value = nah.a.depthTexture; U.tLaubT.value = nah.b.depthTexture; }
  const k = sonnenKamera(ort, SONNE_BREITE, SONNE_TIEFE, groesse / 2); U.mSonne.value.copy(M01).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse); zeichneTiefe(k, nah.a, 'fest'); zeichneTiefe(k, nah.b, 'laub'); R.setRenderTarget(null); return true; }

/* Laternen: Nur die nächsten zehn leuchten wirklich, jede mit eigenem Schattenwürfel. Die letzte ist auf null geblendet, wenn die nächste sie ablöst. */
export const PLATZ = Array.from({ length: LAMPEN }, () => ({ l: null, an: 0 })); let wuerfelziel = null; const letzt = new T.Vector3(1e9, 0, 0);
/* Etwas hat sich bewegt: Die Schattenwürfel in der Nähe gelten nicht mehr */
export function laternenNeu(x, z, r) { for (const s of PLATZ) if (s.l && Math.hypot(s.l.p[0] - x, s.l.p[2] - z) < r) s.l = null; letzt.set(1e9, 0, 0); }
export function laternen(R, p, zeichneTiefe) {
  if (letzt.distanceToSquared(p) < .04) return; letzt.copy(p); const g = 384, drin = drinnen(p.x, p.z, p.y), l = LATERNEN.map(q => [Math.hypot(q.p[0] - p.x, q.p[1] - p.y, q.p[2] - p.z) + (!!q.innen !== drin ? 9 : 0) + (drin && Math.abs(q.p[1] - p.y - .3) > 3.4 ? 5 : 0), q]) /* hinter Mauern und Decken zählt ein Licht weniger */.sort((a, b) => a[0] - b[0]), nahe = l.slice(0, LAMPEN), rand = l[LAMPEN][0];
  if (!wuerfelziel) { wuerfelziel = tiefenziel(g * 6, g * LAMPEN, true); R.setRenderTarget(wuerfelziel); R.clear(); wuerfelziel.scissorTest = true; U.tLat.value = wuerfelziel.depthTexture; }
  const neu = nahe.filter(([, q]) => !PLATZ.some(s => s.l === q)); for (const [, q] of neu) { const i = PLATZ.findIndex(s => !nahe.some(([, e]) => e === s.l)); PLATZ[i].l = q; U.uLat.value[i].set(...q.p, q.r); const P = new T.Vector3(...q.p), pk = new T.PerspectiveCamera(2 * Math.atan(1.03) * 180 / Math.PI, 1, .12, 12);
    [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((f, j) => { pk.position.copy(P); pk.up.set(...(j === 2 || j === 3 ? [0, 0, 1] : [0, 1, 0])); pk.lookAt(P.x + f[0], P.y + f[1], P.z + f[2]); pk.updateMatrixWorld(); wuerfelziel.viewport.set(j * g, i * g, g, g); wuerfelziel.scissor.copy(wuerfelziel.viewport); zeichneTiefe(pk, wuerfelziel, 'laterne'); }); }
  for (const [d, q] of nahe) PLATZ.find(s => s.l === q).an = 1 - sanft(rand * .72, rand * .99, d); if (neu.length) R.setRenderTarget(null);
}

/* Rundumblicke für Spiegelungen, je nach Rauheit vorgeweicht, in einem Atlas. Zwischen den beiden nächsten wird in etwa einer Sekunde übergeblendet. */
const ORTE = [[131, 109], [114.5, 112.5], [97, 121.5], [76, 131], [54, 141], [34, 146], [30, 131], [50, 104], [64.5, 78], [55, 45], [39.4, 28.4], [28.5, 21.2], [12, 17], [-9, 33],
  ...[['flur', 10, -2.5], ['duernitz', 20.4, -12.2], ['kapelle', .6, -10.3], ['kueche', 6.9, -6.8], ['treppe', -8.2, -3.2], ['rittersaal', 1.5, -8], ['weisser', 19.5, -7.6], ['soeller', -3, -10.8], ['hofstube', -16.4, -4.2], ['kanzlei', -16.4, -4.2], ['zimmer', -16.4, -4.2], ['gewoelbe', -24.6, -6.4], ['schreibkabinett', -24.6, -6.4], ['kabinett', -24.6, -6.4],
    ['gang', 1.5, -3.95], ['tanzsaal', 20, -9.4], ['silber', 39.8, -12.2], ['frauenzimmer', 6.4, -9.4], ['turnier', -12, 7.4], ['gesinde', -10.2, 17.5], ['trinkstube', -13.6, 7.4], ['gaestesaal', -10.2, 16.2], ['audienz', -11.6, 7], ['kemenate', -10.2, 16.4],
    ...[3, 11].map(j => ['narren', ...NARREN.ecken[j % 4], NARREN.y(j)])].map(([n, s, q, y]) => { const r = RAUM[n], p = r.l.p(s, q); return [p[0], -p[1], y ?? r.y]; })];
export function sonden(R, zeichneWelt) {
  const g = 128, cu = new T.WebGLCubeRenderTarget(g, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), K = new T.CubeCamera(.1, 2500, cu), at = new T.WebGLRenderTarget(g * SONDEN, g * 5, { type: T.HalfFloatType, depthBuffer: false }); at.scissorTest = true;
  const uni = { tW: { value: cu.texture }, uR: { value: 0 } }, m = bildpass(`${PI}uniform samplerCube tW;uniform float uR;
void main(){vec3 n=oktV(u);if(uR<.01){aus=vec4(min(textureLod(tW,n,0.).rgb,vec3(30.)),1.);return;}vec3 o=abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0),x=normalize(cross(o,n)),y=cross(n,x);float a=uR*uR,g=0.;vec3 s=vec3(0.);
 for(int i=0;i<48;i++){float e=(float(i)+.5)/48.,f=fract(float(i)*.618034)*6.2832,ct=sqrt((1.-e)/(1.+(a*a-1.)*e)),st=sqrt(1.-ct*ct);vec3 h=x*cos(f)*st+y*sin(f)*st+n*ct,l=reflect(-n,h);float nl=dot(n,l);if(nl>0.){float d=ct*ct*(a*a-1.)+1.;d=a*a/(PI*d*d);float lod=.5*log2(6.*${g * g}./(48.*d*.25*4.+1e-3)/12.57)+1.;s+=min(textureLod(tW,l,clamp(lod,0.,6.)).rgb,vec3(20.))*nl;g+=nl;}}aus=vec4(s/max(g,.001),1.);}`, uni);
  U.uSonde.value = 1; ORTE.forEach(([x, z, y], i) => { K.position.set(x, y === undefined ? hoehe(x, z) + 1.7 : y + 1.6, z); K.updateMatrixWorld(); zeichneWelt(K, K.position); for (let r = 0; r < 5; r++) { uni.uR.value = r / 4; at.viewport.set(i * g, r * g, g, g); at.scissor.copy(at.viewport); zeichne(R, m, at); } }); U.uSonde.value = 0; U.tSonden.value = at.texture; cu.dispose(); R.setRenderTarget(null);
}
const blende = { a: -1, b: -1, f: 0 };
export function sondeWaehlen(p, dt) { let n = 0, d = 1e9; const drin = drinnen(p.x, p.z, p.y); ORTE.forEach(([x, z, y], i) => { if ((y !== undefined) !== drin) return; const q = Math.hypot(x - p.x, z - p.z, y === undefined ? 0 : (y + 1.6 - p.y) * 2.5) - (i === blende.a ? 1.5 : 0); if (q < d) { d = q; n = i; } }); const B = blende; if (B.a < 0 || !dt) Object.assign(B, { a: n, b: n, f: 0 }); else if (n === B.a) B.f = Math.max(0, B.f - dt); else if (n === B.b && B.b !== B.a) { B.f += dt; if (B.f >= 1) { B.a = B.b; B.f = 0; } } else if (B.f <= .02) { B.b = n; B.f = .021; } else B.f = Math.max(0, B.f - dt * 2); U.uSondK.value.set(B.a, B.b, B.f); }
