import { useEffect, useRef } from 'react';
import { WeatherShaderPreset } from '../../services/weather/getWeatherShaderPreset';

interface WeatherShaderCanvasProps {
  preset: WeatherShaderPreset;
}

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

// Shader fluide inspiré de ShaderGradient.co :
// vagues organiques par domain-warping, relief lumineux simulé (normale par différences finies)
// et grain photographique subtil, calibré pour refléter la météo extérieure.
const FRAGMENT_SHADER = `
precision mediump float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform float uScale;
uniform float uSpecular;
uniform float uSun;
uniform float uRain;
uniform float uSnow;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amp * valueNoise(p);
    p = rot * p * 2.02;
    amp *= 0.5;
  }
  return value;
}

float silkHeight(vec2 uv, float t) {
  vec2 p = uv * uScale;
  float driftX = t * 0.35;
  float driftY = t * (0.22 + uRain * 0.25);

  vec2 warp1 = vec2(
    fbm(p + vec2(driftX, -driftY * 0.6)),
    fbm(p + vec2(-driftX * 0.7 + 4.2, driftY + 1.7))
  );

  vec2 warp2 = vec2(
    fbm(p * 1.15 + warp1 * 1.45 + vec2(0.0, t * 0.18)),
    fbm(p * 1.15 + warp1 * 1.45 + vec2(2.8, -t * 0.14))
  );

  float wave = sin((p.x + warp2.x * 2.1) * 2.2 + t * 0.5) * 0.35;
  float ridges = fbm(p + warp2 * 1.85);
  return ridges * 0.72 + wave * 0.28;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 uv = (vUv - 0.5) * aspect + 0.5;

  float h = silkHeight(uv, uTime);
  float eps = 0.015;
  float hx = silkHeight(uv + vec2(eps, 0.0), uTime);
  float hy = silkHeight(uv + vec2(0.0, eps), uTime);

  vec3 normal = normalize(vec3((h - hx) * 6.5, (h - hy) * 6.5, 1.0));
  vec3 lightDir = normalize(vec3(0.45, 0.6, 0.85));
  float diff = clamp(dot(normal, lightDir), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-lightDir, normal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 10.0);

  // Mélange fluide à 3 teintes (signature ShaderGradient)
  float band1 = smoothstep(0.18, 0.72, h + vUv.y * 0.25);
  float band2 = smoothstep(0.42, 0.92, h * 0.8 + (1.0 - vUv.x) * 0.35);
  vec3 col = mix(uColor1, uColor2, band1);
  col = mix(col, uColor3, band2 * 0.78);

  // Relief doux façon soie éclairée
  col += (diff - 0.62) * 0.09;
  col += spec * uSpecular * 0.16;

  // Finesses météo : lumière zénithale ivoire/champagne douce par temps ensoleillé (zéro orange)
  if (uSun > 0.02) {
    float sunGlow = smoothstep(1.15, 0.05, length((vUv - vec2(0.84, 0.96)) * vec2(1.1, 1.35)));
    float sunRay = 0.5 + 0.5 * sin((vUv.x * 3.8 - vUv.y * 2.2) + uTime * 0.55);
    col += vec3(0.085, 0.078, 0.058) * sunGlow * (0.72 + 0.28 * sunRay) * uSun;
  }

  // Finesses météo : légers filets diagonaux par temps de pluie
  if (uRain > 0.02) {
    vec2 rainUv = vec2(uv.x * 16.0 + uv.y * 3.5, uv.y * 2.8 - uTime * 2.6);
    float streak = smoothstep(0.74, 0.98, valueNoise(rainUv));
    col += vec3(0.032, 0.04, 0.048) * streak * uRain;
  }

  // Finesses météo : léger scintillement givré par temps de neige
  if (uSnow > 0.02) {
    vec2 snowUv = uv * 18.0 + vec2(sin(uTime * 0.4) * 0.6, -uTime * 0.45);
    float flake = smoothstep(0.84, 0.99, valueNoise(snowUv));
    col += flake * 0.045 * uSnow;
  }

  // Grain argentique très léger (anti-banding + texture papier)
  float grain = (hash21(gl_FragCoord.xy + fract(uTime * 0.1)) - 0.5) * 0.022;
  col = clamp(col + grain, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * factor;
}

export function WeatherShaderCanvas({ preset }: WeatherShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetRef = useRef<WeatherShaderPreset>(preset);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(
    function () {
      targetRef.current = preset;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        redrawRef.current?.();
      }
    },
    [preset]
  );

  useEffect(function () {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const locResolution = gl.getUniformLocation(program, 'uResolution');
    const locTime = gl.getUniformLocation(program, 'uTime');
    const locColor1 = gl.getUniformLocation(program, 'uColor1');
    const locColor2 = gl.getUniformLocation(program, 'uColor2');
    const locColor3 = gl.getUniformLocation(program, 'uColor3');
    const locScale = gl.getUniformLocation(program, 'uScale');
    const locSpecular = gl.getUniformLocation(program, 'uSpecular');
    const locSun = gl.getUniformLocation(program, 'uSun');
    const locRain = gl.getUniformLocation(program, 'uRain');
    const locSnow = gl.getUniformLocation(program, 'uSnow');

    // État courant interpolé pour des transitions fluides entre villes & mode Jour/Nuit
    const initial = targetRef.current;
    const current = {
      c1: [...initial.color1] as [number, number, number],
      c2: [...initial.color2] as [number, number, number],
      c3: [...initial.color3] as [number, number, number],
      speed: initial.speed,
      scale: initial.scale,
      specular: initial.specular,
      sun: initial.sunAmount,
      rain: initial.rainAmount,
      snow: initial.snowAmount
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let shaderTime = 0;
    let lastTimestamp = performance.now();

    function resizeCanvas() {
      if (!canvas || !gl) return;
      // Résolution réduite (0.55x) lissée par le GPU : rendu soyeux et empreinte CPU/GPU minime
      const scaleFactor = 0.55;
      const width = Math.max(320, Math.round(window.innerWidth * scaleFactor));
      const height = Math.max(240, Math.round(window.innerHeight * scaleFactor));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    }

    function drawFrame(now: number) {
      if (!gl || !canvas) return;
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      const target = targetRef.current;
      const mixFactor = reducedMotion ? 1 : Math.min(1, dt * 2.8);

      for (let i = 0; i < 3; i++) {
        current.c1[i] = lerp(current.c1[i], target.color1[i], mixFactor);
        current.c2[i] = lerp(current.c2[i], target.color2[i], mixFactor);
        current.c3[i] = lerp(current.c3[i], target.color3[i], mixFactor);
      }
      current.speed = lerp(current.speed, target.speed, mixFactor);
      current.scale = lerp(current.scale, target.scale, mixFactor);
      current.specular = lerp(current.specular, target.specular, mixFactor);
      current.sun = lerp(current.sun, target.sunAmount, mixFactor);
      current.rain = lerp(current.rain, target.rainAmount, mixFactor);
      current.snow = lerp(current.snow, target.snowAmount, mixFactor);

      if (!reducedMotion) {
        shaderTime = shaderTime + dt * current.speed;
      }

      gl.uniform2f(locResolution, canvas.width, canvas.height);
      gl.uniform1f(locTime, shaderTime);
      gl.uniform3f(locColor1, current.c1[0], current.c1[1], current.c1[2]);
      gl.uniform3f(locColor2, current.c2[0], current.c2[1], current.c2[2]);
      gl.uniform3f(locColor3, current.c3[0], current.c3[1], current.c3[2]);
      gl.uniform1f(locScale, current.scale);
      gl.uniform1f(locSpecular, current.specular);
      gl.uniform1f(locSun, current.sun);
      gl.uniform1f(locRain, current.rain);
      gl.uniform1f(locSnow, current.snow);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reducedMotion && document.visibilityState === 'visible') {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    function handleVisibilityChange() {
      if (reducedMotion) return;
      if (document.visibilityState === 'visible') {
        lastTimestamp = performance.now();
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        window.cancelAnimationFrame(rafId);
      }
    }

    redrawRef.current = function () {
      drawFrame(performance.now());
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    drawFrame(performance.now());

    return function () {
      redrawRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return <canvas ref={canvasRef} className="weather-shader-canvas" />;
}
