/**
 * Fundo em shader para o palco do topo: luz com grão de filme que mora só nas bordas, em lóbulos fluidos,
 * e que estica na direção do ponteiro quando ele chega perto de uma borda. O meio fica preto para o texto.
 * WebGL2 mínimo, sem bibliotecas: três oitavas de ruído, um hash inteiro por pixel, no máximo 30 quadros por segundo,
 * parado quando o palco sai da tela.
 */

export type Cor = [number, number, number];

export interface CoresEdges {
  /** Cor de fora da rampa (a luz rasa fica só nela). */
  anil: Cor;
  /** Cor do meio da rampa. */
  coral: Cor;
  /** Cor mais clara, onde a luz é funda. */
  gelo: Cor;
}

export interface EdgesRunner {
  dispose: () => void;
}

const VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_hover;
uniform vec3 u_anil;
uniform vec3 u_coral;
uniform vec3 u_gelo;
out vec4 o;

const float THICK = 0.15;  // até onde a luz avança no trecho mais forte, em frações do lado menor
const float BAND = 0.4;    // largura da rampa: luz rasa fica na cor de fora, funda chega à mais clara
const float SOFT = 0.5;    // transição entre as cores (0 = degrau, 1 = gradiente)
const float GRAIN = 0.32;  // quanto o grão espalha os pixels entre as faixas

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float noise3(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v / 0.875;
}
float grain(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 4096);
  uint h = (q.x * 1597334677u) ^ (q.y * 3812015801u);
  h = (h ^ (h >> 16u)) * 0x45d9f3bu;
  h ^= h >> 16u;
  return float(h) / 4294967295.0;
}

void main() {
  float m = min(u_res.x, u_res.y);
  vec2 size = u_res / m;
  vec2 p = gl_FragCoord.xy / m;
  float t = u_time * 0.06;

  // distância até a borda mais próxima, cantos arredondados por um mínimo suave; a luz avança menos
  // nas bordas que encostam no texto: em cima e embaixo no desktop, nas laterais no celular
  float asp = size.x / size.y;
  vec2 d2 = min(p, size - p) * vec2(mix(1.0, 1.7, smoothstep(0.95, 0.6, asp)), mix(1.0, 1.6, smoothstep(1.1, 1.9, asp)));
  float k = 0.08;
  float h = clamp(0.5 + 0.5 * (d2.y - d2.x) / k, 0.0, 1.0);
  float edge = mix(d2.y, d2.x, h) - k * h * (1.0 - h);

  // espessura fluida: trechos da borda apagam de vez, em outros a luz avança
  vec2 q = p * 1.3;
  vec2 w = vec2(noise3(q + vec2(0.0, t)), noise3(q + vec2(5.2, -t * 0.8)));
  float n = noise3(q + 1.8 * w + vec2(t * 0.7, -t * 0.4));
  float thick = THICK * smoothstep(0.3, 0.85, n);

  // ponteiro perto da borda: a luz estica até ele
  vec2 md = p - u_mouse * size;
  thick += 0.14 * u_hover * exp(-dot(md, md) * 6.0);

  float shape0 = clamp((thick - edge) / BAND, 0.0, 1.0);
  float shape = shape0 + GRAIN * (grain(gl_FragCoord.xy) - 0.5);

  // rampa de 4 cores sobre o fundo
  float s = clamp(shape - 0.125, 0.0, 1.0);
  float alpha = smoothstep(0.0, SOFT, clamp(s * 4.0, 0.0, 1.0));
  float x = s * 3.0;
  float lo = 0.5 - 0.5 * SOFT, hi = 0.5 + 0.5 * SOFT;
  vec3 col = u_anil;
  col = mix(col, u_coral, smoothstep(lo, hi, clamp(x, 0.0, 1.0)));
  col = mix(col, u_gelo, smoothstep(lo, hi, clamp(x - 1.0, 0.0, 1.0)));
  col = mix(col, u_anil, smoothstep(lo, hi, clamp(x - 2.0, 0.0, 1.0)));
  // o escuro fica escuro: o grão não leva pontos claros para longe da luz
  col *= alpha * smoothstep(0.0, 0.3, shape0);
  o = vec4(col, 1.0);
}`;

/** "#rrggbb" para três números de 0 a 1. */
export function hexParaCor(hex: string): Cor {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compilar(gl: WebGL2RenderingContext, tipo: number, fonte: string): WebGLShader | null {
  const sh = gl.createShader(tipo);
  if (!sh) return null;
  gl.shaderSource(sh, fonte);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

/** Cria o canvas como primeiro filho do elemento e começa a desenhar. Sem WebGL2 o fundo fica preto (classe no-gl). */
export function iniciarEdges(el: HTMLElement, cores: CoresEdges): EdgesRunner {
  const canvas = document.createElement("canvas");
  canvas.className = "lp-edgesCanvas";
  canvas.setAttribute("aria-hidden", "true");
  el.insertBefore(canvas, el.firstChild);

  const sair = (): EdgesRunner => {
    el.classList.add("no-gl");
    return { dispose: () => canvas.remove() };
  };

  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return sair();
  const vs = compilar(gl, gl.VERTEX_SHADER, VERT);
  const fs = compilar(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return sair();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return sair();
  gl.useProgram(prog);
  gl.bindVertexArray(gl.createVertexArray());

  const u = {
    res: gl.getUniformLocation(prog, "u_res"),
    time: gl.getUniformLocation(prog, "u_time"),
    mouse: gl.getUniformLocation(prog, "u_mouse"),
    hover: gl.getUniformLocation(prog, "u_hover"),
  };
  gl.uniform3fv(gl.getUniformLocation(prog, "u_anil"), cores.anil);
  gl.uniform3fv(gl.getUniformLocation(prog, "u_coral"), cores.coral);
  gl.uniform3fv(gl.getUniformLocation(prog, "u_gelo"), cores.gelo);

  const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alvo = { x: 0.5, y: 0.5, hover: 0 };
  const atual = { x: 0.5, y: 0.5, hover: 0 };
  const inicio = performance.now();
  let raf = 0;
  let ultimo = 0;
  let rodando = false;

  const desenhar = (segundos: number) => {
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.time, segundos);
    gl.uniform2f(u.mouse, atual.x, atual.y);
    gl.uniform1f(u.hover, atual.hover);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const medir = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(el.clientWidth * dpr));
    const h = Math.max(1, Math.round(el.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    if (reduzido) desenhar(18);
  };

  const quadro = (agora: number) => {
    raf = requestAnimationFrame(quadro);
    const dt = agora - ultimo;
    if (dt < 31) return; // teto de 30 quadros por segundo
    ultimo = agora;
    const fps = Math.min(60, 1000 / dt);
    atual.x += (alvo.x - atual.x) * (1 - Math.pow(0.94, 60 / fps));
    atual.y += (alvo.y - atual.y) * (1 - Math.pow(0.94, 60 / fps));
    atual.hover += (alvo.hover - atual.hover) * (1 - Math.pow(0.96, 60 / fps));
    desenhar((agora - inicio) / 1000);
  };

  const comecar = () => {
    if (rodando || reduzido) return;
    rodando = true;
    ultimo = 0;
    raf = requestAnimationFrame(quadro);
  };
  const parar = () => {
    rodando = false;
    cancelAnimationFrame(raf);
  };

  const mover = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    alvo.x = (e.clientX - r.left) / Math.max(1, r.width);
    alvo.y = 1 - (e.clientY - r.top) / Math.max(1, r.height);
    alvo.hover = 1;
    if (reduzido) {
      atual.x = alvo.x;
      atual.y = alvo.y;
      atual.hover = 1;
      desenhar(18);
    }
  };
  const sairDoPonteiro = () => {
    alvo.hover = 0;
    if (reduzido) {
      atual.hover = 0;
      desenhar(18);
    }
  };
  el.addEventListener("pointermove", mover);
  el.addEventListener("pointerleave", sairDoPonteiro);

  const tamanho = new ResizeObserver(medir);
  tamanho.observe(el);
  const visivel = new IntersectionObserver(
    ([e]) => {
      if (e?.isIntersecting) comecar();
      else parar();
    },
    { rootMargin: "100px" },
  );
  visivel.observe(el);
  medir();

  return {
    dispose: () => {
      parar();
      tamanho.disconnect();
      visivel.disconnect();
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", sairDoPonteiro);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}
