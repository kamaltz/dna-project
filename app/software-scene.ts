import { MathUtils, Quaternion, Vector3 } from "three";
import type {
  Mesh,
  PerspectiveCamera,
  ShaderMaterial,
  TubeGeometry,
} from "three";

// For browsers without WebGL2. Use the same tube, camera and playhead as
// scene.ts. Reuse the depth and colour buffers until the canvas size changes.
export function softwareScene(
  context: CanvasRenderingContext2D,
  mesh: Mesh<TubeGeometry, ShaderMaterial>,
  camera: PerspectiveCamera,
) {
  const vertices = Array.from(
    { length: mesh.geometry.attributes.position.count },
    () => ({ x: 0, y: 0, z: 0, red: 0, green: 0, blue: 0 }),
  );
  const point = new Vector3(),
    normal = new Vector3(),
    end = new Vector3();
  const axis = new Vector3(),
    tangent = new Vector3(),
    turn = new Quaternion();
  const reflection = new Vector3();
  let pixels: ImageData, depth: Float32Array;
  let size = 0;

  function project() {
    const {
      position,
      normal: normals,
      shade,
      startTangent,
      endTangent,
      endCenter,
    } = mesh.geometry.attributes;
    const { radius, morph } = mesh.material.uniforms;
    const t = morph.value;
    const width =
      MathUtils.lerp(radius.value, 0.84, t) - 0.32 * Math.sin(Math.PI * t);
    const stride = mesh.geometry.parameters.radialSegments + 1;
    const focal = (size * camera.projectionMatrix.elements[5]) / 2;
    mesh.updateMatrix();
    for (let i = 0; i < vertices.length; i++) {
      // Each ring shares a centre and a tangent. Rotate the whole ring
      // into the interpolated path, matching the vertex shader.
      if (i % stride === 0) {
        axis.fromBufferAttribute(startTangent, i).normalize();
        tangent
          .fromBufferAttribute(endTangent, i)
          .lerp(axis, 1 - t)
          .normalize();
        turn.setFromUnitVectors(axis, tangent);
        end.fromBufferAttribute(endCenter, i);
        point
          .fromBufferAttribute(position, i)
          .addScaledVector(
            normal.fromBufferAttribute(normals, i),
            -radius.value,
          )
          .lerp(end, t);
      }
      normal.fromBufferAttribute(normals, i).applyQuaternion(turn);
      const world = reflection
        .copy(point)
        .addScaledVector(normal, width)
        .applyMatrix4(mesh.matrix);
      const v = vertices[i];
      v.z = 1 / (camera.position.z - world.z);
      v.x = size / 2 + world.x * focal * v.z;
      v.y = size / 2 - world.y * focal * v.z;

      // Approximate the blue enamel and studio strips per vertex.
      normal.applyQuaternion(mesh.quaternion);
      reflection.sub(camera.position).normalize().reflect(normal);
      const light = -0.47 * normal.x + 0.79 * normal.y + 0.4 * normal.z;
      const base = MathUtils.smoothstep(light, -0.7, 0.42);
      const strip = reflection.y + 0.33 * reflection.x - 0.24 * reflection.z;
      const highlight =
        Math.exp(-24 * (strip - 0.69) ** 2) +
        0.58 * Math.exp(-72 * (strip + 0.75) ** 2);
      const rim = 0.78 * (1 - Math.max(0, normal.z)) ** 3;
      const ao = MathUtils.lerp(shade.getX(i), 1, t * 0.7);
      v.red =
        ao *
        (5 +
          13 * base +
          166 * highlight +
          210 * rim +
          t * 68 * (normal.x + 0.6));
      v.green =
        ao *
        (9 +
          51 * base +
          193 * highlight +
          210 * rim +
          71 * Math.max(0, light) +
          t * 127 * Math.max(0, reflection.y));
      v.blue = ao * (85 + 174 * base + 200 * highlight + 233 * rim + 96 * t);
    }
  }

  // Rasterize front-facing triangles using barycentric weights. A depth
  // test keeps the over/under crossings intact as the knot turns.
  type Vertex = (typeof vertices)[number];
  function triangle(a: Vertex, b: Vertex, c: Vertex) {
    const bx = b.x - a.x,
      by = b.y - a.y,
      cx = c.x - a.x,
      cy = c.y - a.y;
    const area = bx * cy - cx * by;
    if (area >= 0) return;
    const x0 = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x)));
    const y0 = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y)));
    const x1 = Math.min(size - 1, Math.max(a.x, b.x, c.x));
    const y1 = Math.min(size - 1, Math.max(a.y, b.y, c.y));
    const data = pixels.data;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = ((x - a.x) * cy - (y - a.y) * cx) / area;
        const v = ((y - a.y) * bx - (x - a.x) * by) / area;
        const w = 1 - u - v;
        if (u < 0 || v < 0 || w < 0) continue;
        const index = y * size + x;
        const z = w * a.z + u * b.z + v * c.z;
        if (z <= depth[index]) continue;
        depth[index] = z;
        const offset = 4 * index;
        data[offset] = w * a.red + u * b.red + v * c.red;
        data[offset + 1] = w * a.green + u * b.green + v * c.green;
        data[offset + 2] = w * a.blue + u * b.blue + v * c.blue;
        data[offset + 3] = 255;
      }
    }
  }

  return {
    resize(side: number) {
      size = side;
      context.canvas.width = context.canvas.height = size;
      pixels = context.createImageData(size, size);
      depth = new Float32Array(size * size);
    },
    draw() {
      if (!size) return;
      project();
      pixels.data.fill(0);
      depth.fill(0);
      const indices = mesh.geometry.index!.array;
      for (let i = 0; i < indices.length; i += 3) {
        triangle(
          vertices[indices[i]],
          vertices[indices[i + 1]],
          vertices[indices[i + 2]],
        );
      }
      context.putImageData(pixels, 0, 0);
    },
  };
}
