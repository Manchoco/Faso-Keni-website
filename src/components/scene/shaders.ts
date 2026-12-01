export const threadVertex = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uWidth;
  uniform float uPhase;
  uniform float uIndex;
  uniform float uHighlight;
  uniform float uSpread;
  uniform float uMotion;
  uniform float uWidthMul;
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
    float w = uWidth * uWidthMul * (1.0 + uHighlight * 0.55) * taper;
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
  uniform float uHalo;
  varying float vT;
  varying float vSide;

  void main() {
    if (vT > uReveal) discard;
    float tip = smoothstep(uReveal, uReveal - 0.04, vT);
    float d = abs(vSide - 0.5) * 2.0;
    float light = mix(1.0 - uDim * 0.6, 1.25, uHighlight);
    float fade = uAlpha * tip * (1.0 - uDim * 0.45 * (1.0 - uHighlight));

    if (uHalo > 0.5) {
      // halo lumineux autour du fil (rendu en mélange additif)
      float g = exp(-d * d * 6.0);
      gl_FragColor = vec4(uColor * light, g * 0.16 * fade * (0.6 + uHighlight * 0.8));
      return;
    }

    // Trois brins torsadés, comme un vrai fil de tissage
    float s = vSide * 3.0 + vT * 220.0;
    float strand = smoothstep(0.5, 0.12, abs(fract(s) - 0.5));
    // fines fibres le long de chaque brin
    float fiber = 0.85 + 0.15 * sin(vT * 2600.0 + vSide * 31.0);
    float edge = smoothstep(1.0, 0.55, d);
    vec3 col = uColor * fiber * light * (0.55 + 0.45 * strand) + pow(1.0 - d, 8.0) * 0.22;
    gl_FragColor = vec4(col, edge * (0.55 + 0.45 * strand) * fade * mix(0.85, 1.0, uHighlight));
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
    // Blocs façon kente : chaque bloc porte un motif (rayures, losange, zigzag)
    vec2 bs = vUv * vec2(14.0, 8.0);
    vec2 b = floor(bs);
    vec2 q = fract(bs);
    float motif = mod(b.x + b.y * 2.0, 3.0);
    vec3 base = pick(mod(b.x, 4.0));
    vec3 accent = pick(mod(b.x + b.y + 2.0, 4.0));
    float m;
    if (motif < 0.5) m = step(0.5, fract(q.y * 6.0));
    else if (motif < 1.5) m = step(abs(q.x - 0.5) + abs(q.y - 0.5), 0.3);
    else m = step(0.5, fract(q.y * 4.0 + abs(fract(q.x * 3.0) - 0.5) * 2.0));
    vec3 col = mix(base * 0.55, accent, m);
    // trame fine : relief des fils croisés
    vec2 g = vUv * vec2(220.0, 128.0);
    vec2 f = fract(g);
    float over = mod(floor(g.x) + floor(g.y), 2.0);
    float ridge = over > 0.5 ? sin(f.x * 3.14159) : sin(f.y * 3.14159);
    col *= 0.7 + 0.3 * ridge;
    // liseré sombre entre les blocs
    float seam = smoothstep(0.0, 0.03, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)));
    col *= 0.45 + 0.55 * seam;
    // bord tissé irrégulier qui monte avec uFill
    float edge = uFill * 1.08 - vUv.y - hash(vec2(b.x, 0.0)) * 0.05;
    float a = smoothstep(0.0, 0.02, edge);
    float vig = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(1.0, 0.7, vUv.y);
    gl_FragColor = vec4(col, a * vig * uOpacity);
  }
`;
