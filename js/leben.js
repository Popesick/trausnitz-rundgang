// Was sich bewegt: Funken beim Treffer und Blätter, die aus der Krone segeln.
import * as T from '../lib/three.module.js';
import { Netz } from './netz.js';
import { blatt } from './blatt.js';
import { wuerfel } from './zufall.js';
import { U } from './stoffe.js';

const N = 70;
export class Funken { // jede Bahn wird im Shader aus Startgeschwindigkeit und Zeit berechnet, der Rechner setzt nur Ort und Zeitpunkt
  constructor(szene, dunkel = false) { // dunkel: zähe Tropfen und Staub statt Glut
    const g = new T.BufferGeometry(), v = new Float32Array(N * 12), s = new Float32Array(N * 16), i = [], R = wuerfel(31); for (let k = 0; k < N; k++) { const w = R() * 6.283, h = R(), a = Math.sqrt(1 - h * h), t = R.zw(.8, 4.6), l = R.zw(.12, .62) * (dunkel ? 1.5 : 1); for (let e = 0; e < 4; e++) { v.set([Math.cos(w) * a * t, Math.sin(w) * a * t, h * t], (k * 4 + e) * 3); s.set([e & 1 ? 1 : -1, e >> 1, l, R()], (k * 4 + e) * 4); } if (dunkel) for (let e = 0; e < 12; e++) v[k * 12 + e] *= .52; i.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4 + 1, k * 4 + 3, k * 4 + 2); }
    g.setAttribute('position', new T.BufferAttribute(v, 3)); g.setAttribute('s', new T.BufferAttribute(s, 4)); g.setIndex(i); this.u = { uO: { value: new T.Vector3() }, uB: { value: new T.Matrix3() }, uT: { value: 9 } };
    const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: `in vec4 s;uniform vec3 uO;uniform mat3 uB;uniform float uT;out float h;out float q;
vec3 bahn(float t){vec3 v=uB*position;float b=(1.-exp(-t*2.2))/2.2;return uO+v*b+vec3(0.,-4.9*t*t,0.);}
void main(){float t=min(uT,s.z),t0=max(0.,t-.022);vec4 a=viewMatrix*vec4(bahn(t0),1.),b=viewMatrix*vec4(bahn(t),1.),p=mix(a,b,s.y);vec2 d=normalize(b.xy-a.xy+1e-6);h=uT<s.z?pow(1.-uT/s.z,1.4)*(.4+s.w):0.;p.xy+=vec2(-d.y,d.x)*s.x*(.0008+.0012*s.w)*(h>0.?1.:0.);q=s.x;gl_Position=projectionMatrix*p;}`, fragmentShader: `precision highp float;in float h;in float q;out vec4 aus;void main(){if(h<=0.)discard;vec3 c=mix(vec3(5.,1.1,.15),vec3(26.,15.,6.),h)*h*(1.-q*q);aus=vec4(c/(1.+max(c.r,max(c.g,c.b))),0.);}`, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor });
    if (dunkel) { m.vertexShader = m.vertexShader.replace('t0=max(0.,t-.022)', 't0=max(0.,t-.012)').replace('s.x*(.0008+.0012*s.w)', 's.x*(.0016+.0050*s.w*s.w)').replace('h=uT<s.z?pow(1.-uT/s.z,1.4)*(.4+s.w):0.', 'h=uT<s.z?1.-uT/s.z:0.').replace('p=mix(a,b,s.y)', 'p=mix(a,b,s.y)+vec4(0.,(s.y-.5)*(.003+.008*s.w*s.w),0.,0.)');
      m.fragmentShader = 'precision highp float;in float h;in float q;out vec4 aus;void main(){if(h<=0.)discard;float a=smoothstep(1.,.5,abs(q))*smoothstep(0.,.25,h)*.92;aus=vec4(vec3(.030,.008,.006)*a,a);}'; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; }
    m.uniforms = this.u; this.netz = new T.Mesh(g, m); this.netz.frustumCulled = false; this.netz.visible = false; this.netz.renderOrder = 20; szene.add(this.netz);
  }
  los(o, nach) { this.u.uO.value.copy(o); const z = nach.clone().normalize(), x = new T.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x); this.u.uB.value.set(x.x, y.x, z.x, x.y, y.y, z.y, x.z, y.z, z.z); this.u.uT.value = 0; }
  schritt(dt) { const t = this.u.uT; if (t.value < 1) t.value += dt; this.netz.visible = t.value < .7; }
}

export function fallendeBlaetter(szene, stoff, orte, anzahl = 420) {
  const B = new Netz(), R = wuerfel(515), m = [], bilder = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [1, 2]].map(([i, j]) => [(i + .06) / 6, 1 - (j + .985) / 3, (i + .94) / 6, 1 - (j + .02) / 3]);
  for (let i = 0; i < anzahl; i++) { const l = R.zw(.12, .18); blatt(B, [0, 0, -l / 2], [0, 0, 1], [1, 0, 0], l, l * .92, R.wahl(bilder), { kn: R.zw(.15, .45), wind: 1, ton: R.zw(.3, .8), id: R() }); const o = R.wahl(orte), q = [o[0] + R.pm(3), o[1] + R.pm(3), R(), 1 / R.zw(9, 16)]; for (let k = 0; k < 6; k++) m.push(...q); }
  const g = new T.BufferGeometry(), a = (n, arr, s, norm) => g.setAttribute(n, new T.BufferAttribute(arr, s, norm)); a('position', B.o.slice(0, B.v * 3), 3); a('normal', B.n.slice(0, B.v * 4), 4, true); a('uv', B.t.slice(0, B.v * 2), 2); a('d', B.d.slice(0, B.v * 4), 4, true); a('e', B.e.slice(0, B.v * 4), 4, true); a('mitte', new Float32Array(m), 4); g.setIndex(new T.BufferAttribute(B.i.slice(0, B.k), 1));
  const n = new T.Mesh(g, stoff); n.frustumCulled = false; n.matrixAutoUpdate = false; szene.add(n); return n;
}
