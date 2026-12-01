export const threadVertex = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uWidth;
  uniform float uPhase;
  uniform float uIndex;
  uniform float uHighlight;
  uniform float uSpread;
  uniform float uMotion;
  varying float vT;
  varying float vSide;

  const float TAU = 6.28318530718;

  vec3 wave(float t) {
    float k = uIndex - 1.5;
    float x = (t - 0.5) * 15.0 * uSpread;
    float y = sin(t * TAU * 1.15 + uPhase + uTime * 0.32 * uMotion) * 0.95
            + sin(t * TAU * 2.7 + uPhase * 2.0 - uTime * 0.21 * uMotion) * 0.22
            + k * 0.5;
    float z = cos(t * TAU * 0.8 + uPhase * 1.3 + uTime * 0.24 * uMotion) * 1.3;
    return vec3(x, y, z);
  }

  // Courbe de cœur, légèrement décalée par fil ; z alterne dessus/dessous : le tissage.
  vec3 heart(float t) {
    float a = t * TAU;
    float s = 0.135 * (1.0 + (uIndex - 1.5) * 0.055);
    vec3 p = vec3(
      16.0 * pow(sin(a), 3.0),
      13.0 * cos(a) - 5.0 * cos(2.0 * a) - 2.0 * cos(3.0 * a) - cos(4.0 * a),
      0.0
    ) * s;
    p.y += 0.25;
    p.z = sin(a * 14.0 + uIndex * 1.5708) * 0.14;
    return p;
  }

  vec3 curve(float t) {
    float m = smoothstep(0.0, 1.0, uMorph);
    return mix(wave(t), heart(t), m);
  }

  void main() {
    float t = uv.x;
    vec3 p = curve(t);
    vec3 q = curve(min(t + 0.0025, 1.0));
    vec3 tangent = normalize(q - p + vec3(1e-5));
    vec3 normal = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));
    float taper = 0.55 + 0.45 * sin(t * 3.14159);
    float w = uWidth * (1.0 + uHighlight * 0.55) * taper;
    p += normal * (uv.y - 0.5) * w;
    vT = t;
    vSide = uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const threadFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uReveal;
  uniform float uHighlight;
  uniform float uDim;
  uniform float uAlpha;
  varying float vT;
  varying float vSide;

  void main() {
    if (vT > uReveal) discard;
    float edge = 1.0 - abs(vSide - 0.5) * 2.0;
    float alpha = smoothstep(0.0, 0.45, edge);
    // fibres : fines stries le long du fil
    float fiber = 0.82 + 0.18 * sin(vT * 1400.0 + vSide * 9.0);
    float tip = smoothstep(uReveal, uReveal - 0.04, vT);
    float light = mix(1.0 - uDim * 0.6, 1.25, uHighlight);
    vec3 col = uColor * fiber * light + pow(edge, 6.0) * 0.18;
    gl_FragColor = vec4(col, uAlpha * alpha * tip * mix(0.85, 1.0, uHighlight) * (1.0 - uDim * 0.45 * (1.0 - uHighlight)));
  }
`;

export const fabricVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Étoffe façon pagne tissé : chaîne et trame aux couleurs du logo, révélée de bas en haut.
export const fabricFragment = /* glsl */ `
  uniform float uFill;
  uniform float uOpacity;
  uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  vec3 pick(float i) {
    if (i < 0.5) return uC0;
    if (i < 1.5) return uC1;
    if (i < 2.5) return uC2;
    return uC3;
  }

  void main() {
    vec2 g = vUv * vec2(72.0, 42.0);
    vec2 cell = floor(g);
    vec2 f = fract(g);
    float warpI = mod(floor(cell.x / 2.0), 4.0);
    float weftI = mod(floor(cell.y / 3.0) + 1.0, 4.0);
    float over = mod(cell.x + cell.y, 2.0);
    vec3 col = over > 0.5 ? pick(warpI) : pick(weftI);
    // relief du fil
    float ridge = over > 0.5 ? sin(f.x * 3.14159) : sin(f.y * 3.14159);
    col *= 0.55 + 0.45 * ridge;
    // bord tissé irrégulier qui monte avec uFill
    float edge = uFill * 1.08 - vUv.y - hash(vec2(cell.x, 0.0)) * 0.06;
    float a = smoothstep(0.0, 0.02, edge);
    // vignette pour fondre l'étoffe dans la nuit
    float vig = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(1.0, 0.7, vUv.y);
    gl_FragColor = vec4(col, a * vig * uOpacity);
  }
`;
