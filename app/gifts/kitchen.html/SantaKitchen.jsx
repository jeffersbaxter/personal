"use client";

import { useEffect, useRef, useState } from "react";
import localFont from "next/font/local";
import { startSantaKitchen } from "./santa-scene";
import styles from "./kitchen.module.css";

const shrikhand = localFont({
  src: "./shrikhand.woff2",
  variable: "--font-shrikhand",
  display: "swap",
});

export default function SantaKitchen() {
  const stage = useRef(null);
  const controls = useRef(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!stage.current) return;
    const kitchen = startSantaKitchen(stage.current);
    controls.current = kitchen;
    setPlaying(kitchen.isPlaying()); // false when the visitor prefers reduced motion
    return () => {
      kitchen.destroy();
      controls.current = null;
    };
  }, []);

  const toggle = () => {
    controls.current?.setPlaying(!playing);
    setPlaying(!playing);
  };
  const replay = () => {
    controls.current?.replay();
    setPlaying(true);
  };

  return (
    <div ref={stage} className={`${styles.stage} ${shrikhand.variable}`}>
      <svg
        id="scene"
        className={styles.scene}
        role="img"
        aria-label="Santa and three elves cook a fancy dish in a festive kitchen and pour a glass of red wine"
      >
        {/* santa-scene.js draws into these groups */}
        <defs id="defs" />
        <g id="back" />
        <g id="cast" />
        <g id="front" />
        <g id="top" />
        <path id="iris" fill="#2a0c1b" fillRule="evenodd" />
      </svg>
      <h1 id="shout" className={styles.shout}>
        Bon appétit!
      </h1>
      <p id="greet" className={styles.greet}>
        <span>Let&apos;s go on another wine or food adventure!</span>
        <span>Merry Christmas, Mom!</span>
      </p>
      <div className={styles.controls}>
        <button type="button" onClick={toggle}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" onClick={replay}>
          Replay
        </button>
      </div>
    </div>
  );
}
