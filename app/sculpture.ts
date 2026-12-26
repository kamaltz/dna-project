import * as T from "three";

// A closed sweep keeps the silhouette continuous at every viewing angle.
class Loop extends T.Curve<T.Vector3> {
  constructor(private index: number) {
    super();
  }
  getPoint(t: number, target = new T.Vector3()) {
    const a = t * Math.PI * 2;
    if (this.index === 1) {
      const r = 2.25 + 0.55 * Math.sin(3 * a);
      return target.set(
        r * Math.cos(a),
        r * Math.sin(a),
        1.45 * Math.cos(3 * a),
      );
    }
    if (this.index === 2)
      return target.set(
        2.86 * Math.sin(a),
        1.62 * Math.sin(2 * a),
        1.05 * Math.cos(a),
      );
    return target.set(
      Math.sin(a) + 2 * Math.sin(2 * a),
      2 * Math.cos(2 * a) - Math.cos(a),
      -1.14 * Math.sin(3 * a),
    );
  }
}

const rings = 168,
  sides = 32;
function geometry(index: number) {
  const path = new Loop(index);
  const tube = new T.TubeGeometry(
    path,
    rings,
    index === 0 ? 0.78 : 0.84,
    sides,
    true,
  );
  tube.computeBoundingBox();
  const center = tube.boundingBox!.getCenter(new T.Vector3());
  // Bake contact shading from the surrounding tube into the vertices once.
  const samples = path.getSpacedPoints(64).slice(0, -1);
  const { position, normal } = tube.attributes;
  const shade = new Float32Array(position.count);
  const p = new T.Vector3(),
    n = new T.Vector3(),
    v = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    n.fromBufferAttribute(normal, i);
    let occlusion = 0;
    for (const sample of samples) {
      v.subVectors(sample, p);
      const distance = v.lengthSq();
      occlusion += Math.max(0, n.dot(v)) / (distance * distance);
    }
    shade[i] = 1 / (1 + 0.48 * occlusion);
  }
  tube.setAttribute("shade", new T.BufferAttribute(shade, 1));
  tube.translate(-center.x, -center.y, -center.z);
  return tube;
}

// Match corresponding rings before interpolating. The phase offsets minimise
// opposing tangents so each section can be rotated without turning inside out.
export function shapes() {
  const loop = new Loop(2);
  return [0, 1, 2].map((index) => {
    const tube = geometry(index);
    const phase = [11, 28, 0][index];
    const count = tube.attributes.position.count;
    const starts = new Float32Array(count * 3);
    const ends = new Float32Array(count * 3);
    const centers = new Float32Array(count * 3);
    for (let i = 0; i <= rings; i++) {
      const u = ((i + phase) % rings) / rings;
      const to = loop.getTangentAt(u);
      const center = loop.getPointAt(u);
      for (let j = 0; j <= sides; j++) {
        const off = (i * (sides + 1) + j) * 3;
        tube.tangents[i].toArray(starts, off);
        to.toArray(ends, off);
        center.toArray(centers, off);
      }
    }
    tube.setAttribute("startTangent", new T.BufferAttribute(starts, 3));
    tube.setAttribute("endTangent", new T.BufferAttribute(ends, 3));
    tube.setAttribute("endCenter", new T.BufferAttribute(centers, 3));
    return tube;
  });
}

// Analytic studio reflections avoid environment downloads and postprocessing passes.
export function enamel() {
  return new T.ShaderMaterial({
    uniforms: { morph: { value: 0 }, radius: { value: 0.78 } },
    vertexShader: `
      attribute float shade;
      attribute vec3 startTangent, endTangent, endCenter;
      uniform float morph,radius;
      varying vec3 N, V;
      varying float ao;
      void main(){
        vec3 tangentNow = normalize(mix(startTangent,endTangent,morph));
        vec3 axis = cross(startTangent,tangentNow);
        vec3 turn = cross(axis,normal);
        vec3 n = normal + turn + cross(axis,turn)/(1. + dot(startTangent,tangentNow));
        vec3 path=mix(position-normal*radius,endCenter,morph);
        float tubeWidth = mix(radius,.84,morph) - .32*sin(3.141593*morph);
        vec4 p = modelViewMatrix * vec4(path+n*tubeWidth,1.);
        V = -p.xyz;
        N = normalMatrix * n;
        ao = mix(shade,1.,morph*.7);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform float morph;
      varying vec3 N, V;
      varying float ao;
      float band(float x, float w) { return exp(-x*x*w); }
      void main(){
        vec3 n = normalize(N), v = normalize(V), r = reflect(-v, n);
        float edge = 1. - max(0., dot(n,v));
        float light = dot(n,normalize(vec3(-.52,.87,.44)));
        float strip = r.y + .33*r.x - .24*r.z;
        vec3 color = mix(vec3(.014,.032,.33), vec3(.055,.235,1.), smoothstep(-.7,.42,light));
        color += vec3(.04,.25,.38) * smoothstep(.36,.99,light);
        color += vec3(.08,.18,.57) * band(strip+.78,24.);
        color += vec3(.42,.55,.78) * band(strip-.64,17.);
        color += vec3(.78,.86,1.) * band(strip-.78,230.) * smoothstep(-.74,.38,-r.x);
        color += vec3(.54,.69,1.) * band(strip+.77,480.) * smoothstep(-.6,.5,r.x);
        float side = dot(r, normalize(vec3(.85,.24,-.38)));
        color += vec3(.7,.8,1.) * pow(max(0.,side),22.);
        color += vec3(.36,.62,1.) * band(r.x+.89,380.) * smoothstep(-.28,.62,r.z);
        color = mix(color, vec3(.84,.94,1.), .97*pow(edge,3.));
        color += morph * (vec3(.26,.02,.38)*smoothstep(-.6,.55,n.x)
          + vec3(.02,.52,.25)*smoothstep(.02,.9,r.y) + vec3(.04,.07,.18));
        color *= .28 + .72 * pow(ao,1.7);
        gl_FragColor = vec4(color,1.);
      }`,
  });
}
