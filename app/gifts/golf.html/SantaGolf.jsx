"use client";

import { useEffect, useRef, useState } from "react";
import localFont from "next/font/local";
import { startSantaGolf } from "./santa-scene";
import styles from "./golf.module.css";

const shrikhand = localFont({
  src: "./shrikhand.woff2",
  variable: "--font-shrikhand",
  display: "swap",
});

export default function SantaGolf() {
  const stage = useRef(null);
  const controls = useRef(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!stage.current) return;
    const golf = startSantaGolf(stage.current);
    controls.current = golf;
    setPlaying(golf.isPlaying()); // false when the visitor prefers reduced motion
    return () => {
      golf.destroy();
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
        aria-label="Santa tees off on a snowy golf course, and the ball rolls into the cup for a hole in one"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#17506b" />
            <stop offset=".42" stopColor="#5da3ab" />
            <stop offset=".68" stopColor="#ffc894" />
            <stop offset="1" stopColor="#ffe2b4" />
          </linearGradient>
          <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbfdfa" />
            <stop offset=".35" stopColor="#d3e7ea" />
            <stop offset="1" stopColor="#a5cad3" />
          </linearGradient>
          <linearGradient id="ice" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8fcbd8" />
            <stop offset="1" stopColor="#d8f1f2" />
          </linearGradient>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#ff4a3d" stopOpacity=".7" />
            <stop offset="1" stopColor="#ff4a3d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sun">
            <stop offset="0" stopColor="#fff5d6" />
            <stop offset=".25" stopColor="#ffe9b8" stopOpacity=".8" />
            <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
          </radialGradient>
          <pattern
            id="plaid"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <path fill="#1f7a4d" d="M0 0h18v18H0z" />
            <path fill="#14573a" d="M0 0h7v18H0zM0 0h18v7H0z" opacity=".65" />
            <path stroke="#ffd257" strokeWidth="1.4" d="M12.5 0v18M0 12.5h18" />
          </pattern>
          <pattern
            id="candy"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-35)"
          >
            <path fill="#fff" d="M0 0h14v14H0z" />
            <path fill="#d3202f" d="M0 0h14v7H0z" />
          </pattern>
          <clipPath id="cup">
            <path d="M-9000-9000H9000V655H1977A17 5.5 0 0 1 1943 655H-9000z" />
          </clipPath>
          <clipPath id="belly">
            <path d="M-46-206Q-82-150-78-96Q-40-74 0-74T78-96Q82-150 46-206Q0-222-46-206z" />
          </clipPath>
        </defs>
        <rect width="100%" height="100%" fill="url(#sky)" />
        {/* santa-scene.js draws into these groups */}
        <g id="L0" />
        <g id="L1" />
        <g id="L2" />
        <g id="L3" />
        <g id="flakes" fill="#fff" />
        <path id="iris" fill="#0f3d52" fillRule="evenodd" />
      </svg>
      <h1 id="shout" className={styles.shout}>
        Hole in one!
      </h1>
      <p id="greet" className={styles.greet}>
        <span>Let&apos;s play a round of golf!</span>
        <span>Merry Christmas, Dad!</span>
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
