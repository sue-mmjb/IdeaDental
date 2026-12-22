/**
 * The 3D molar of the opening experience, drawn live by the visitor's graphics card.
 *
 * One object and one material do not need a 3D library: this file reads our own model
 * (public/models/molar.bin, made by scripts/tooth-model.py) and lights it the way a product
 * photographer would: a large soft light from the upper left, a slim one from the right, two blue
 * lights behind that outline the edges, all reflected in the enamel, with light glowing through
 * where the enamel is thin. `sweep` moves one more slim light across the tooth.
 */

export type MolarMesh = { count: number; scale: number; centre: number; position: Int16Array; normal: Int16Array; shade: Uint8Array; index: Uint16Array };

export type MolarPose = {
  /** Turns in radians: x tips the chewing surface forward, y spins it, z leans it. */
  x: number;
  y: number;
  z: number;
  /** 0 dark, 1 fully lit. */
  light: number;
  /** Where the passing light is: 0 before the tooth, 1 past it. */
  sweep: number;
  /** The camera, always aimed at the tooth: radians to the right and up, and how far away. */
  yaw: number;
  pitch: number;
  distance: number;
};

/** Unzip the file and undo its packing (see tooth-model.py). */
export async function readMolar(file: ArrayBuffer): Promise<MolarMesh> {
  const raw = await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const head = new DataView(raw);
  const bytes = new Uint8Array(raw);
  const n = head.getUint32(0, true);
  const triangles = head.getUint32(4, true);
  let at = 16;
  /** One run of 16-bit steps, written into every `stride`th place of `out`, times `unit`. */
  const run = (length: number, out: Int16Array, from = 0, stride = 1, unit = 1) => {
    for (let i = 0, v = 0; i < length; i++) {
      v = (v + (bytes[at + i] | (bytes[at + length + i] << 8))) & 0xffff;
      out[from + i * stride] = v * unit;
    }
    at += length * 2;
  };
  const shade = new Uint8Array(n * 4);
  for (const k of [0, 1]) {
    for (let i = 0, v = 0; i < n; i++) shade[i * 4 + k] = v = (v + bytes[at + i]) & 255;
    at += n;
  }
  const position = new Int16Array(n * 4);
  for (const k of [0, 1, 2]) run(n, position, k, 4, 4);
  const normal = new Int16Array(n * 2);
  for (const k of [0, 1]) run(n, normal, k, 2, 8);
  const index = new Int16Array(triangles);
  run(triangles, index);
  return {
    count: triangles,
    scale: head.getFloat32(8, true),
    centre: head.getFloat32(12, true),
    position,
    normal,
    shade,
    index: new Uint16Array(index.buffer),
  };
}

const VERTEX = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec2 packedNormal;
layout(location=2) in vec2 shade;
uniform mat3 turn;
uniform mat4 view;
uniform float size;
out vec3 worldNormal, world, spot;
out vec2 baked;
void main() {
  vec3 n = vec3(packedNormal, 1.0 - abs(packedNormal.x) - abs(packedNormal.y));
  if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0);
  worldNormal = turn * normalize(n);
  world = turn * position;
  spot = position * size;
  baked = shade;
  gl_Position = view * vec4(world, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 worldNormal, world, spot;
in vec2 baked;
uniform mat3 turn;
uniform vec3 eye;
uniform float light, sweep, centre;
out vec4 colour;

/* Whole-number arithmetic: the usual fract() trick rounds badly here and there and leaves dots. */
float hash(vec3 p) {
  uvec3 q = uvec3(ivec3(p)) * uvec3(1597334673u, 3812015801u, 2798796415u);
  return float((q.x ^ q.y ^ q.z) * 1597334673u) / 4294967295.0;
}
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}

/* A studio light: a soft-edged rectangle facing the tooth, as a reflection in direction r sees it. */
float panel(vec3 r, vec3 to, vec2 half_, float blur) {
  float k = dot(r, to);
  if (k <= 0.0) return 0.0;
  vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), to));
  vec2 q = vec2(dot(r, side), dot(r, cross(to, side))) / k;
  vec2 e = 1.0 - smoothstep(half_ - blur, half_ + blur, abs(q));
  return e.x * e.y;
}

const vec3 KEY = normalize(vec3(-0.62, 0.62, 0.72));
const vec3 SLIM = normalize(vec3(0.95, 0.16, 0.42));
const vec3 TOP = normalize(vec3(0.12, 1.0, 0.12));
const vec3 BACK_L = normalize(vec3(-0.92, 0.12, -0.55));
const vec3 BACK_R = normalize(vec3(0.86, 0.28, -0.62));
const vec3 BLUE = vec3(0.03, 0.42, 0.86);

vec3 passing() { return normalize(vec3(mix(-1.6, 1.6, sweep), 0.25, 0.9)); }

vec3 studio(vec3 r, float blur) {
  vec3 c = vec3(0.012, 0.035, 0.055) * (1.2 + r.y);
  c += vec3(1.0, 0.985, 0.96) * 15.0 * panel(r, KEY, vec2(0.42, 0.6), 0.07 + blur);
  c += vec3(0.86, 0.94, 1.0) * 11.0 * panel(r, SLIM, vec2(0.075, 0.95), 0.05 + blur * 0.6);
  c += vec3(0.95, 0.98, 1.0) * 3.4 * panel(r, TOP, vec2(0.7, 0.32), 0.12 + blur);
  c += BLUE * 8.0 * panel(r, BACK_L, vec2(0.22, 1.2), 0.42 + blur);
  c += mix(BLUE, vec3(0.6, 0.85, 1.0), 0.35) * 8.0 * panel(r, BACK_R, vec2(0.2, 1.2), 0.4 + blur);
  c += vec3(1.0) * 16.0 * panel(r, passing(), vec2(0.05, 1.6), 0.05 + blur * 0.5) * smoothstep(0.0, 0.15, sweep) * smoothstep(1.0, 0.85, sweep);
  return c;
}

float wrap(vec3 n, vec3 to, float w) { return max((dot(n, to) + w) / (1.0 + w), 0.0); }

vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  float y = spot.y + centre;
  vec3 v = normalize(eye - world);
  vec3 smoothN = normalize(worldNormal);

  /* Enamel starts at the neck in a slightly wavy line; below it the root is warmer and duller. */
  float neck = y + 0.35 * sin(atan(spot.z, spot.x) * 2.0) + 0.3 * (noise(spot * 1.3) - 0.5);
  float enamel = smoothstep(-0.75, 0.25, neck);

  /* Real enamel is never perfectly even: broad dents, and faint growth lines round the crown. */
  float e = 0.05;
  vec3 q = spot * 0.85;
  float n0 = noise(q);
  vec3 bump = vec3(noise(q + vec3(e,0,0)) - n0, noise(q + vec3(0,e,0)) - n0, noise(q + vec3(0,0,e)) - n0) / e;
  vec3 fine = spot * mix(vec3(6.0, 3.0, 6.0), vec3(2.0, 7.0, 2.0), enamel);
  float f0 = noise(fine);
  vec3 grain = vec3(noise(fine + vec3(e,0,0)) - f0, noise(fine + vec3(0,e,0)) - f0, noise(fine + vec3(0,0,e)) - f0) / e;
  vec3 n = normalize(smoothN - turn * (bump * 0.03 + grain * mix(0.016, 0.007, enamel)));

  float sky = baked.x, thick = baked.y;
  float open_ = mix(0.25, 1.0, sky);
  float nv = clamp(dot(n, v), 0.0, 1.0);

  /* Colour: cool where the enamel is thin (cusps, edges), a touch warmer where dentine shows through. */
  vec3 body = mix(vec3(0.83, 0.885, 0.93), vec3(0.955, 0.925, 0.875), smoothstep(0.35, 0.95, thick));
  body = mix(body, vec3(0.95, 0.91, 0.845), (1.0 - smoothstep(0.0, 3.2, y)) * 0.5);
  body = mix(vec3(0.945, 0.895, 0.815) * (0.97 + 0.06 * noise(spot * vec3(2.2, 0.6, 2.2))), body, enamel);

  /* Light that falls on it, softened because it also travels a little way inside. */
  float w = mix(0.16, 0.24, enamel);
  vec3 fall = vec3(1.0, 0.985, 0.955) * 0.80 * wrap(n, KEY, w);
  fall += vec3(0.80, 0.91, 1.0) * 0.17 * wrap(n, SLIM, w);
  fall += vec3(0.95, 0.98, 1.0) * 0.20 * wrap(n, TOP, w);
  fall += BLUE * 0.42 * wrap(n, BACK_L, 0.12);
  fall += mix(BLUE, vec3(0.6, 0.85, 1.0), 0.35) * 0.62 * wrap(n, BACK_R, 0.16);
  fall += vec3(1.0) * 0.55 * pow(wrap(n, passing(), 0.1), 3.0) * smoothstep(0.0, 0.15, sweep) * smoothstep(1.0, 0.85, sweep);
  fall += vec3(0.045, 0.085, 0.125) * (1.0 + 0.5 * n.y);
  /* Creases go warm and dark, not grey: light bounces about inside them. */
  vec3 shaded = body * fall * pow(vec3(open_), vec3(0.95, 1.0, 1.06));

  /* The back lights glow through thin enamel. */
  float through = pow(clamp(dot(-v, normalize(BACK_R + n * 0.35)), 0.0, 1.0), 2.0) + pow(clamp(dot(-v, normalize(BACK_L + n * 0.35)), 0.0, 1.0), 2.0);
  shaded += vec3(0.22, 0.52, 0.78) * through * (1.0 - thick) * 0.55 * enamel;

  /* Reflections: a crisp wet layer over a softer one. The root has only a dull sheen. */
  vec3 r = reflect(-v, n);
  float edge = pow(1.0 - nv, 5.0);
  float shine = mix(0.012, 0.055, enamel) + mix(0.12, 0.62, enamel) * edge;
  float hide = smoothstep(0.05, 0.55, sky);
  vec3 gloss = studio(r, mix(0.55, 0.015, enamel)) * shine;
  gloss += studio(normalize(mix(r, n, 0.2)), 0.42) * mix(0.012, 0.022, enamel);
  vec3 c = shaded + gloss * hide;

  c *= light;
  c = pow(film(c * 1.1), vec3(1.0 / 2.2));
  colour = vec4(c, 1.0);
}`;

/** Start drawing on this canvas, or nothing if the browser cannot (the site then simply opens). */
export function startMolar(canvas: HTMLCanvasElement, mesh: MolarMesh) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Opening: the 3D tooth cannot be drawn here.", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  const fill = (target: number, data: ArrayBufferView<ArrayBuffer>) => {
    gl.bindBuffer(target, gl.createBuffer());
    gl.bufferData(target, data, gl.STATIC_DRAW);
  };
  const feed = (slot: number, size: number, type: number, stride: number) => {
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, size, type, true, stride, 0);
  };
  fill(gl.ARRAY_BUFFER, mesh.position as Int16Array<ArrayBuffer>);
  feed(0, 3, gl.SHORT, 8);
  fill(gl.ARRAY_BUFFER, mesh.normal as Int16Array<ArrayBuffer>);
  feed(1, 2, gl.SHORT, 4);
  fill(gl.ARRAY_BUFFER, mesh.shade as Uint8Array<ArrayBuffer>);
  feed(2, 2, gl.UNSIGNED_BYTE, 4);
  fill(gl.ELEMENT_ARRAY_BUFFER, mesh.index as Uint16Array<ArrayBuffer>);

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const slots = { turn: at("turn"), light: at("light"), sweep: at("sweep"), eye: at("eye"), view: at("view") };

  // A long lens, as for a product photo: little distortion, the whole tooth in frame with some air.
  const zoom = 1 / Math.tan((22 * Math.PI) / 360);
  gl.uniform1f(at("size"), mesh.scale);
  gl.uniform1f(at("centre"), mesh.centre);

  return {
    draw({ x, y, z, light, sweep, yaw, pitch, distance }: MolarPose) {
      const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // Spin on its own axis first, then lean, then tip towards the viewer. Columns, as WebGL wants.
      // prettier-ignore
      gl.uniformMatrix3fv(slots.turn, false, [
        cz * cy, cx * sz * cy + sx * sy, sx * sz * cy - cx * sy,
        -sz, cx * cz, sx * cz,
        cz * sy, cx * sz * sy - sx * cy, sx * sz * sy + cx * cy,
      ]);
      // The lights stay where they are when the camera moves, so the reflections slide over the enamel.
      const [sa, ca, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
      const [near, back] = [distance - 1.6, distance + 1.6];
      const deep = (near + back) / (near - back);
      gl.uniform3f(slots.eye, distance * sa * cp, distance * sp, distance * ca * cp);
      // prettier-ignore
      gl.uniformMatrix4fv(slots.view, false, [
        zoom * ca, zoom * -sp * sa, deep * sa * cp, -sa * cp,
        0, zoom * cp, deep * sp, -sp,
        zoom * -sa, zoom * -sp * ca, deep * ca * cp, -ca * cp,
        0, 0, (2 * near * back) / (near - back) - distance * deep, distance,
      ]);
      gl.uniform1f(slots.light, light);
      gl.uniform1f(slots.sweep, sweep);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    },
    stop() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
