"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Lenis from "lenis";
import { PRESETS, sceneState, type SceneKey } from "./store";

// Three.js n'est chargé qu'après le premier rendu : le texte s'affiche tout de suite.
const WeaveScene = dynamic(() => import("./WeaveScene"), { ssr: false });

type Mode = "pending" | "full" | "lite" | "static";

function detectMode(): Mode {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return "static";
  } catch {
    return "static";
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "static";
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  if (cores <= 2 || mem <= 2) return "static";
  const small = window.matchMedia("(max-width: 820px)").matches;
  return small || cores <= 4 ? "lite" : "full";
}

/** Repli sans WebGL : les quatre fils dessinés en SVG. */
function StaticThreads() {
  const paths = [
    { c: "#3c8dd6", d: "M-50 520 C 250 380, 450 700, 760 520 S 1250 360, 1500 520" },
    { c: "#e2378c", d: "M-50 580 C 300 760, 520 420, 820 600 S 1260 760, 1500 560" },
    { c: "#f2b705", d: "M-50 640 C 260 520, 560 780, 860 640 S 1240 500, 1500 660" },
    { c: "#8b8a92", d: "M-50 700 C 320 820, 600 600, 900 720 S 1300 820, 1500 700" },
  ];
  return (
    <svg className="stage-fallback" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {paths.map((p) => (
        <path key={p.c} d={p.d} fill="none" stroke={p.c} strokeWidth="6" strokeLinecap="round" opacity="0.75" />
      ))}
    </svg>
  );
}

export default function Stage() {
  const [mode, setMode] = useState<Mode>("pending");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    sceneState.reducedMotion = reduce.matches;
    setMode(detectMode());

    // Défilement doux uniquement sur ordinateur à souris, et jamais en mouvement réduit.
    let lenis: Lenis | null = null;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine && !reduce.matches) {
      lenis = new Lenis({ lerp: 0.1, autoRaf: true, anchors: true });
    }

    // Le chapitre « actif » est celui qui traverse le milieu de l'écran.
    const glowEl = document.getElementById("stage-glow");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const key = (e.target as HTMLElement).dataset.scene as SceneKey;
          if (key && key in PRESETS) {
            sceneState.key = key;
            glowEl?.style.setProperty("--glow", PRESETS[key].glow);
          }
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => io.observe(el));

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    if (!reduce.matches) window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      lenis?.destroy();
    };
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      <div className="stage-glow" id="stage-glow" />
      {mode === "static" && <StaticThreads />}
      {(mode === "full" || mode === "lite") && <WeaveScene lite={mode === "lite"} />}
    </div>
  );
}
