import * as T from "three";
import { gsap } from "gsap";
export function start() {
  const canvas = document.querySelector("canvas")!,
    hero = document.getElementById("hero")!,
    mark = document.getElementById("mark")!,
    text = document.getElementById("headline")!;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(41, 1, 0.05, 30);
  const curve = new T.CatmullRomCurve3(
    [
      [-1, -1.05],
      [-1, 0],
      [-1, 1.05],
      [-0.78, 1.29],
      [0.22, 1.25],
      [1, 0.82],
      [1.27, 0],
      [1, -0.82],
      [0.22, -1.25],
      [-0.78, -1.29],
    ].map(([x, y], i) => new T.Vector3(x, y, 0.18 * Math.sin(i * 1.4))),
    true,
  );
  const geom = new T.TubeGeometry(curve, 180, 0.255, 48, true);
  const mat = new T.ShaderMaterial({
    vertexShader: `varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 n,v;void main(){
 vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
 float f=1.-abs(dot(N,V));
 float a=R.y+.45*R.x+.28*sin(4.*R.z);
 vec3 c=mix(vec3(.54,.67,.88),vec3(.98,1.,1.),smoothstep(-.78,.63,a));
 c=mix(c,vec3(.04,.2,.92),exp(-55.*pow(abs(a+.68),2.))*.88);
 c=mix(c,vec3(.15,.21,.34),exp(-190.*pow(abs(a-.52),2.))*.65);
 c+=vec3(.36)*exp(-120.*pow(abs(a-.36),2.));
 c=mix(c,vec3(.09,.29,1.),smoothstep(.45,.92,f));
 c+=.3*pow(f,12.);gl_FragColor=vec4(c,1.);}`,
  });
  const mesh = new T.Mesh(geom, mat);
  scene.add(mesh);
  const tilt = { x: 0, y: 0 };
  function draw() {
    const top = hero.parentElement!.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, -top / hero.clientHeight));
    if (top > innerHeight || top < -2 * hero.clientHeight) return;
    cam.position.z = (6.4 / Math.min(cam.aspect, 1)) * (1 - p) + 0.3;
    mesh.rotation.set(
      tilt.y + 0.2 * (1 - p),
      tilt.x - 0.26 * (1 - p),
      -0.18 + 0.39 * p,
    );
    canvas.style.opacity = String(Math.min(1, (1 - p) * 5));
    text.style.opacity = String(Math.max(0, 1 - 3 * p));
    text.style.transform = "translateY(" + -100 * p + "px)";
    renderer.render(scene, cam);
  }
  function resize() {
    cam.aspect = hero.clientWidth / hero.clientHeight;
    cam.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4));
    renderer.setSize(hero.clientWidth, hero.clientHeight, false);
    draw();
  }
  function move(e: PointerEvent) {
    if (e.pointerType === "mouse")
      gsap.to(tilt, {
        x: (e.clientX / innerWidth - 0.5) * 0.42,
        y: (e.clientY / innerHeight - 0.5) * 0.32,
        duration: 0.6,
        overwrite: true,
        onUpdate: draw,
      });
  }
  mark.hidden = true;
  hero.parentElement!.classList.add("active");
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", draw);
  hero.addEventListener("pointermove", move);
  return () => {
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", draw);
    hero.removeEventListener("pointermove", move);
    gsap.killTweensOf(tilt);
    geom.dispose();
    mat.dispose();
    renderer.clear();
    renderer.dispose();
    mark.hidden = false;
    hero.parentElement?.classList.remove("active");
    text.removeAttribute("style");
  };
}
