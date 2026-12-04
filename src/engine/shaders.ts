export const FULLSCREEN_VERTEX_SHADER = `#version 300 es
precision highp float;

void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export const SHOWCASE_FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 u_resolution;
uniform float u_f;
uniform float u_time;
uniform float u_speed; // absolute zoom speed in pictures/sec
uniform float u_reducedMotion;
uniform vec2 u_pointer; // subtle normalized mouse parallax (-1..1)

uniform sampler2D u_texA;
uniform sampler2D u_texB;
uniform vec2 u_sizeA;
uniform vec2 u_sizeB;
uniform vec4 u_panA; // (startX, startY, endX, endY)
uniform vec4 u_panB;

uniform vec4 u_hearthA;
uniform float u_hearthIntensityA;
uniform vec4 u_hearthB;
uniform float u_hearthIntensityB;
uniform vec2 u_snow;

out vec4 outColor;

vec2 computeCoverUv(
  vec2 screenUv,
  vec2 viewRes,
  vec2 imgSize,
  vec2 focal,
  float zoom,
  vec2 parallax
) {
  float viewAspect = viewRes.x / max(viewRes.y, 1.0);
  float imgAspect = imgSize.x / max(imgSize.y, 1.0);

  vec2 span;
  if (viewAspect > imgAspect) {
    span = vec2(1.0, imgAspect / viewAspect);
  } else {
    span = vec2(viewAspect / imgAspect, 1.0);
  }

  vec2 zoomedSpan = span / max(zoom, 0.5);
  vec2 halfSpan = min(zoomedSpan * 0.5, vec2(0.5));
  vec2 targetCenter = focal + parallax * vec2(0.011, 0.007);
  vec2 safeCenter = clamp(targetCenter, halfSpan, 1.0 - halfSpan);

  vec2 uv = safeCenter + (screenUv - 0.5) * zoomedSpan;
  return clamp(uv, vec2(0.0005), vec2(0.9995));
}

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float snowLayer(vec2 uv, float scale, float speed, float time, float seed) {
  vec2 st = uv * scale;
  st.y -= time * speed;
  st.x += sin(time * 0.35 + st.y * 0.45 + seed) * 0.35;

  vec2 id = floor(st);
  vec2 f = fract(st) - 0.5;

  float n = hash21(id + seed);
  if (n < 0.83) return 0.0;

  vec2 offset = vec2(
    hash21(id + seed + 17.3) - 0.5,
    hash21(id + seed + 41.7) - 0.5
  ) * 0.65;
  float d = length(f - offset);
  float radius = mix(0.05, 0.14, fract(n * 19.7));
  return smoothstep(radius, radius * 0.2, d) * smoothstep(0.83, 0.98, n);
}

vec3 sampleCrisp(sampler2D tex, vec2 texSize, vec2 uv, float scale) {
  float viewAspect = u_resolution.x / max(u_resolution.y, 1.0);
  float imgAspect = texSize.x / max(texSize.y, 1.0);
  float screenHeightOfFullImg = (viewAspect > imgAspect)
    ? (u_resolution.x * scale / imgAspect)
    : (u_resolution.y * scale);

  float texelsPerPx = texSize.y / max(screenHeightOfFullImg, 1.0);
  float lod = max(0.0, log2(texelsPerPx) - 0.5);
  vec3 c = textureLod(tex, uv, lod).rgb;

  float pxPerTexel = 1.0 / max(texelsPerPx, 0.0001);
  if (pxPerTexel > 0.72) {
    float strength = clamp((pxPerTexel - 0.72) / 1.35, 0.0, 1.0) * 1.05;
    vec2 stepUv = 1.0 / texSize;
    vec3 n = textureLod(tex, uv + vec2(0.0, -stepUv.y), lod).rgb;
    vec3 s = textureLod(tex, uv + vec2(0.0,  stepUv.y), lod).rgb;
    vec3 e = textureLod(tex, uv + vec2( stepUv.x, 0.0), lod).rgb;
    vec3 w = textureLod(tex, uv + vec2(-stepUv.x, 0.0), lod).rgb;
    vec3 avg = 0.25 * (n + s + e + w);
    vec3 pushed = c + (c - avg) * strength;
    vec3 lo = min(c, min(min(n, s), min(e, w)));
    vec3 hi = max(c, max(max(n, s), max(e, w)));
    c = clamp(pushed, lo, hi);
  }
  return c;
}

// Radial optical zoom blur radiating from screen center (only active during speed rush / portal pass)
vec3 sampleWithOpticalZoom(
  sampler2D tex,
  vec2 texSize,
  vec2 screenUv,
  vec2 focal,
  float zoom,
  vec2 parallax,
  float blurAmount,
  float chromaAmount
) {
  vec2 fromCenter = screenUv - 0.5;
  float r = length(fromCenter);

  if (blurAmount < 0.0008 && chromaAmount < 0.0004) {
    vec2 uv = computeCoverUv(screenUv, u_resolution, texSize, focal, zoom, parallax);
    return sampleCrisp(tex, texSize, uv, zoom);
  }

  // Subtle barrel perspective pull toward edges during rush
  vec2 warpedUv = 0.5 + fromCenter * (1.0 - blurAmount * 0.42 * r * r);

  // 6-tap directional radial blur outward along camera vector
  vec3 accum = vec3(0.0);
  float totalW = 0.0;
  float stepScale = blurAmount * (0.28 + 0.95 * r);

  for (int i = 0; i < 6; i++) {
    float fi = float(i) / 5.0; // 0..1
    float w = 1.0 - 0.55 * fi;
    vec2 tapScreen = 0.5 + (warpedUv - 0.5) * (1.0 - fi * stepScale);
    vec2 tapUv = computeCoverUv(tapScreen, u_resolution, texSize, focal, zoom, parallax);
    accum += textureLod(tex, tapUv, 0.35 * fi).rgb * w;
    totalW += w;
  }
  vec3 col = accum / totalW;

  // Whisper-subtle optical edge dispersion during fast zoom
  if (chromaAmount > 0.0004) {
    float disp = chromaAmount * r * r;
    vec2 uvR = computeCoverUv(0.5 + (warpedUv - 0.5) * (1.0 + disp), u_resolution, texSize, focal, zoom, parallax);
    vec2 uvB = computeCoverUv(0.5 + (warpedUv - 0.5) * (1.0 - disp), u_resolution, texSize, focal, zoom, parallax);
    col.r = mix(col.r, textureLod(tex, uvR, 0.25).r, 0.55);
    col.b = mix(col.b, textureLod(tex, uvB, 0.25).b, 0.55);
  }

  return col;
}

vec3 applyAtmosphere(
  vec3 color,
  vec2 imgUv,
  vec2 screenUv,
  vec4 hearth,
  float hearthIntensity,
  float snowAmt
) {
  if (u_reducedMotion > 0.5) {
    return color;
  }

  if (hearthIntensity > 0.001) {
    vec2 d = (imgUv - hearth.xy) / max(hearth.zw, vec2(0.001));
    float falloff = exp(-dot(d, d) * 1.45);
    float flicker =
      0.55
      + 0.25 * sin(u_time * 4.3 + imgUv.x * 9.0)
      + 0.20 * sin(u_time * 7.1 - imgUv.y * 11.0);
    float warmth = max(0.0, color.r - color.b * 0.65);
    color += vec3(1.0, 0.58, 0.22) * falloff * flicker * hearthIntensity * smoothstep(0.05, 0.45, warmth);
  }

  if (snowAmt > 0.01) {
    float coldMask = smoothstep(-0.04, 0.12, color.b - color.r * 0.78) * smoothstep(0.28, 0.72, color.b);
    if (coldMask > 0.01) {
      float aspect = u_resolution.x / max(u_resolution.y, 1.0);
      vec2 snowUv = vec2(screenUv.x * aspect, screenUv.y);
      float s1 = snowLayer(snowUv, 14.0, 0.38, u_time, 1.7);
      float s2 = snowLayer(snowUv, 24.0, 0.24, u_time, 9.3) * 0.65;
      color += vec3(0.92, 0.96, 1.0) * (s1 + s2) * snowAmt * coldMask * 0.20;
    }
  }

  return color;
}

void main() {
  vec2 screenUv = vec2(
    gl_FragCoord.x / max(u_resolution.x, 1.0),
    1.0 - gl_FragCoord.y / max(u_resolution.y, 1.0)
  );

  vec2 parallax = (u_reducedMotion > 0.5) ? vec2(0.0) : u_pointer;

  // Portal transition progress p in [0, 1] across f in [0.34, 1.0]
  // Gives clean unobstructed architectural viewing on [0, 0.34], then a lush optical tunnel dive into the next space
  float p = smoothstep(0.34, 1.0, u_f);
  float rushBell = sin(p * 3.14159265); // peaks smoothly mid-portal, exactly 0 at f=0 and f=1

  // Continuous exponential forward camera zoom on photo A: 1.00 -> 2.15
  float zoomA = exp2(0.45 * u_f + 0.65 * p * p);
  vec2 focalA = mix(u_panA.xy, u_panA.zw, smoothstep(0.0, 1.0, u_f));

  // Speed-reactive + transition-reactive radial optical zoom blur (strictly 0 when reduced motion)
  float speedFactor = clamp((u_speed - 0.18) / 2.2, 0.0, 1.0);
  float motionAllowed = 1.0 - u_reducedMotion;
  float blurA = (0.048 * rushBell + 0.055 * speedFactor) * motionAllowed;
  float chromaA = (0.010 * rushBell + 0.012 * speedFactor) * motionAllowed;

  vec3 colA = sampleWithOpticalZoom(
    u_texA,
    u_sizeA,
    screenUv,
    focalA,
    zoomA,
    parallax,
    blurA,
    chromaA
  );
  vec2 uvA = computeCoverUv(screenUv, u_resolution, u_sizeA, focalA, zoomA, parallax);
  colA = applyAtmosphere(colA, uvA, screenUv, u_hearthA, u_hearthIntensityA, u_snow.x);

  vec3 color = colA;

  if (p > 0.0005) {
    // Incoming photo B emerges from deeper Z-space exponentially up to exact zoom = 1.00 at p = 1.0
    float zoomB = exp2(mix(-0.18, 0.0, pow(p, 0.75)));
    vec2 focalB = u_panB.xy;

    // Gentle incoming motion blur that settles to crystal sharpness (0.0) by p = 1.0
    float blurB = (0.032 * rushBell * (1.0 - p) + 0.038 * speedFactor * (1.0 - p)) * motionAllowed;
    float chromaB = (0.006 * rushBell * (1.0 - p)) * motionAllowed;

    vec3 colB = sampleWithOpticalZoom(
      u_texB,
      u_sizeB,
      screenUv,
      focalB,
      zoomB,
      parallax,
      blurB,
      chromaB
    );
    vec2 uvB = computeCoverUv(screenUv, u_resolution, u_sizeB, focalB, zoomB, parallax);
    colB = applyAtmosphere(colB, uvB, screenUv, u_hearthB, u_hearthIntensityB, u_snow.y);

    // Expanding elliptical optical portal from the vanishing center
    // Softly blends outward with zero hard rectangular corners, closing to 100% coverage at p = 1.0
    vec2 centered = screenUv - 0.5;
    // Slight wide-cinema ellipse matching viewport proportions
    float dist = length(centered * vec2(0.92, 1.06));
    float maxRadius = 0.84;
    float radius = mix(-0.18, maxRadius, pow(p, 1.25));
    float feather = mix(0.24, 0.34, rushBell) * (1.0 - smoothstep(0.84, 1.0, p));

    float portalMask = (feather <= 1e-4)
      ? step(dist, radius)
      : (1.0 - smoothstep(radius - feather, radius + feather, dist));

    // Combine soft radial portal with a gentle global depth crossfade so the transition feels weightless
    float globalFade = p * p * (3.0 - 2.0 * p);
    float mask = mix(portalMask, globalFade, 0.28);
    // Guarantee exact 0.0 at p=0 and exact 1.0 at p=1 for pixel-identical handover
    mask = mix(mask, 1.0, smoothstep(0.88, 1.0, p));
    mask *= smoothstep(0.0, 0.08, p);

    color = mix(colA, colB, clamp(mask, 0.0, 1.0));

    // Subtle atmospheric light bloom along the expanding threshold rim
    if (u_reducedMotion < 0.5) {
      float rim = 4.0 * mask * (1.0 - mask) * rushBell;
      color += vec3(0.95, 0.88, 0.78) * rim * 0.045;
    }
  }

  outColor = vec4(color, 1.0);
}
`;

export function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('Failed to create WebGL shader');
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(`Shader compilation failed: ${info}`);
  }
  return shader;
}

export function createProgram(
  gl: WebGL2RenderingContext,
  vsSource: string,
  fsSource: string
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error('Failed to create WebGL program');
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || 'Unknown link error';
    gl.deleteProgram(program);
    throw new Error(`Program link failed: ${info}`);
  }
  return program;
}
