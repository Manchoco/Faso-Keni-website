/** État partagé, mutable, entre le DOM (défilement) et la boucle WebGL — sans re-rendu React. */
export type SceneKey =
  | "hero" | "mission" | "fondatrice" | "dignite" | "femmes" | "patrimoine" | "valeurs" | "actualites" | "rejoindre";

export type Preset = {
  morph: number;     // 0 = fils libres, 1 = cœur du logo
  x: number; y: number; // position du groupe de fils
  spread: number;    // amplitude horizontale
  highlight: number; // index du fil mis en avant (-1 = aucun)
  fabric: number;    // remplissage de l'étoffe (0..1)
  camZ: number;
  alpha: number;     // opacité globale des fils (baissée derrière les textes)
  glow: string;      // lueur de fond (CSS)
};

// Ordre des fils = ordre des personnages du logo : bleu, rose, jaune, anthracite
export const THREAD_COLORS = ["#3c8dd6", "#e2378c", "#f2b705", "#8b8a92"] as const;

export const PRESETS: Record<SceneKey, Preset> = {
  hero:       { morph: 0,    x: 0,    y: 0.6,  spread: 1,    highlight: -1, fabric: 0,    camZ: 9,   alpha: 1, glow: "#c2703d" },
  mission:    { morph: 0.08, x: 0,    y: -0.4, spread: 1.1,  highlight: -1, fabric: 0.05, camZ: 9.5, alpha: 0.55, glow: "#b4562b" },
  fondatrice: { morph: 0.18, x: -2.4,  y: 0,    spread: 0.8,  highlight: -1, fabric: 0.1,  camZ: 10,  alpha: 0.3, glow: "#9c3f6b" },
  dignite:    { morph: 0.22, x: -0.6, y: 0.2,  spread: 1,    highlight: 1,  fabric: 0.2,  camZ: 9,   alpha: 0.42, glow: "#e2378c" },
  femmes:     { morph: 0.3,  x: 0.6,  y: -0.2, spread: 1,    highlight: 2,  fabric: 0.32, camZ: 9,   alpha: 0.42, glow: "#d99a0b" },
  patrimoine: { morph: 0.38, x: -0.4, y: 0.1,  spread: 0.95, highlight: 0,  fabric: 0.45, camZ: 9.2, alpha: 0.42, glow: "#3c8dd6" },
  valeurs:    { morph: 0.55, x: 0,    y: 0,    spread: 0.8,  highlight: -1, fabric: 0.62, camZ: 10,  alpha: 0.35, glow: "#6d4c9a" },
  actualites: { morph: 0.72, x: 0,    y: 0,    spread: 0.7,  highlight: -1, fabric: 0.8,  camZ: 10.5,alpha: 0.3, glow: "#4a3a6b" },
  rejoindre:  { morph: 1,    x: 0,    y: -0.9,  spread: 0.6,  highlight: -1, fabric: 1,    camZ: 9,   alpha: 0.9, glow: "#c2703d" },
};

export const sceneState = {
  key: "hero" as SceneKey,
  pointerX: 0,
  pointerY: 0,
  reducedMotion: false,
};
