// Draws the kitchen into the <svg> in SantaKitchen.jsx and animates it.
// Every frame is a pure function of the loop time `t`, in seconds, so timings are easy to change.

export function startSantaKitchen(root) {
  const $ = (i) => root.querySelector("#" + i),
    S = Math.sin,
    C = Math.cos;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    mix = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => cl((t - a) / (b - a)),
    ease = (k) => k * k * (3 - 2 * k),
    out = (k) => 1 - (1 - k) ** 3;
  const bump = (u, c, w) => Math.exp(-(((u - c) / w) ** 2));
  // keyframes: [[time, v1, v2, ...], ...], eased between neighbours
  const keys = (t, f) => {
    let i = 0;
    while (i < f.length - 1 && t >= f[i + 1][0]) i++;
    const a = f[i],
      b = f[i + 1] || a,
      k = a === b ? 0 : ease(seg(t, a[0], b[0]));
    return a.slice(1).map((v, n) => mix(v, b[n + 1], k));
  };
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const LOOP = 20,
    TOSS = [0.7, 1.8, 2.9],
    FLAME = 3.1,
    PLATE = 5.1,
    HERBS = 7.4,
    STAR = 9,
    POUR = 10,
    KISS = 11.9,
    TOAST = 14.2;

  /* ---------- definitions ---------- */
  const bowl = "M-26-106Q-34-48 0-46Q34-48 26-106z";
  $("defs").innerHTML = `
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43142c"/><stop offset="1" stop-color="#6d2342"/></linearGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffdf9e" stop-opacity=".6"/><stop offset="1" stop-color="#ffdf9e" stop-opacity="0"/></radialGradient>
<linearGradient id="copper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0a26b"/><stop offset=".5" stop-color="#d9773f"/><stop offset="1" stop-color="#9c4824"/></linearGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eef2f1"/><stop offset=".55" stop-color="#b9c4c6"/><stop offset="1" stop-color="#7d8c92"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17395c"/><stop offset="1" stop-color="#5f93ab"/></linearGradient>
<linearGradient id="oven" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb14a"/><stop offset="1" stop-color="#b8461f"/></linearGradient>
<linearGradient id="fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a1f"/><stop offset="1" stop-color="#ffc23d"/></linearGradient>
<pattern id="tiles" width="68" height="60" patternUnits="userSpaceOnUse"><path fill="#eab9a2" d="M0 0h68v60H0z"/><path fill="#dfa48c" d="M2 2h64v26H2zM0 32h32v26H0zM36 32h32v26H36z"/><path fill="#e8b39b" d="M2 2h64v5H2zM0 32h32v5H0zM36 32h32v5H36z"/></pattern>
<pattern id="stripe" width="70" height="70" patternUnits="userSpaceOnUse"><path fill="#fff" opacity=".045" d="M0 0h35v70H0z"/></pattern>
<pattern id="floor" width="160" height="90" patternUnits="userSpaceOnUse"><path fill="#f3e3cf" d="M0 0h160v90H0z"/><path fill="#6d2342" d="M80 0L160 45L80 90L0 45z"/></pattern>
<clipPath id="pane"><rect x="742" y="338" width="150" height="172" rx="6"/></clipPath>
<clipPath id="bowlA"><path d="${bowl}"/></clipPath><clipPath id="bowlB"><path d="${bowl}"/></clipPath>
<clipPath id="coat"><path d="M-46-206Q-82-150-78-96Q-40-74 0-74T78-96Q82-150 46-206Q0-222-46-206z"/></clipPath>`;

  /* ---------- back wall ---------- */
  const pan = (x, r, l) =>
    `<g transform="translate(${x} 326)"><path stroke="#5b2a1c" stroke-width="7" stroke-linecap="round" d="M0 2V${l}"/><circle cy="${l + r}" r="${r}" fill="url(#copper)"/><circle cy="${l + r}" r="${r * 0.76}" fill="#b85c30"/><path fill="#ffd0a3" opacity=".55" d="M${-r * 0.6} ${l + r * 0.9}A${r * 0.6} ${r * 0.6} 0 0 1 0 ${l + r * 0.4}Q${-r * 0.35} ${l + r * 0.6} ${-r * 0.6} ${l + r * 0.9}z"/></g>`;
  const bottle = (x, y, c, lb, s = 1) =>
    `<g transform="translate(${x} ${y})scale(${s})"><path fill="${c}" d="M-15 0V-62Q-15-76-6-82V-108H6V-82Q15-76 15-62V0z"/><path fill="#fff" opacity=".2" d="M-11-6V-60Q-10-70-5-76V-6z"/><path fill="${lb}" d="M-15-50H15V-18H-15z"/><path fill="#b98b3c" d="M-7-112H7V-94H-7z"/><path stroke="#7a1f3a" stroke-width="2.500" d="M-8-38H8M-8-30H4"/></g>`;
  let pines = "";
  for (const [x, h] of [
    [748, 46],
    [778, 66],
    [812, 50],
    [846, 74],
    [884, 54],
  ])
    pines += `<path fill="#1c4a55" d="M${x - 20} 492L${x} ${492 - h}L${x + 20} 492z"/><path fill="#e8f2f2" d="M${x - 9} ${492 - h * 0.55}L${x} ${492 - h}L${x + 7} ${492 - h * 0.65}L${x} ${492 - h * 0.58}z"/>`;
  let garland = "",
    lights = "";
  for (let x = -2400; x < 3800; x += 130) {
    garland += `M${x} 292Q${x + 65} 338 ${x + 130} 292`;
    for (let i = 0; i < 3; i++) {
      const k = 0.2 + i * 0.3;
      lights += `<circle class="bulb" cx="${x + 130 * k}" cy="${292 + 92 * k * (1 - k) + 7}" r="6.500" fill="${["#ffd257", "#ff6b5b", "#8fe0b0"][i]}"/>`;
    }
  }
  $("back").innerHTML =
    `<rect x="-2500" y="-2500" width="6400" height="2800" fill="url(#wall)"/><rect x="-2500" y="-2500" width="6400" height="2800" fill="url(#stripe)"/><rect x="-2500" y="300" width="6400" height="400" fill="url(#tiles)"/>
<circle cx="640" cy="330" r="560" fill="url(#lamp)"/>
<path fill="#5b2a1c" d="M-2500 284H3900V304H-2500z"/><path fill="#7d3d28" d="M-2500 284H3900V290H-2500z"/>
<path fill="none" stroke="#1d5a45" stroke-width="17" stroke-linecap="round" d="${garland}"/><path fill="none" stroke="#2f8a63" stroke-width="9" stroke-dasharray="3 7" d="${garland}"/>${lights}
<g><path stroke="#3b1a14" stroke-width="7" stroke-linecap="round" d="M190 330H500"/>${pan(222, 29, 30)}${pan(300, 23, 24)}${pan(376, 33, 30)}${pan(460, 25, 24)}</g>
<rect x="728" y="326" width="178" height="196" rx="8" fill="#fff6e8"/><g clip-path="url(#pane)"><rect x="742" y="338" width="150" height="172" fill="url(#night)"/><circle cx="858" cy="372" r="15" fill="#fff3cf"/>${pines}<path fill="#f4faf9" d="M730 488Q790 474 830 488T900 484V520H730z"/><g id="snow" fill="#fff"></g></g><path stroke="#fff6e8" stroke-width="8" d="M817 338V510M742 424H892"/><path fill="#e8d3bb" d="M716 514H918V528H716z"/><path fill="#fff" d="M746 510q24-14 48-4t44-2t52 6z"/>
<path fill="#5b2a1c" d="M1092 440H1520V454H1092z"/><path fill="#3b1a14" d="M1110 454h12v26zM1400 454h12v26z"/>${bottle(1122, 440, "#234d3d", "#fff1d8")}${bottle(1162, 440, "#4d1230", "#ffe0a8")}${bottle(1202, 440, "#234d3d", "#ffd9cf")}
<g transform="translate(1262 440)"><path fill="#fff" opacity=".45" d="M-22-62H22V0H-22z"/><path fill="#d98a3a" d="M-20-44H20V-2H-20z"/><path fill="#b81d2c" d="M-24-72H24V-60H-24z"/></g><g transform="translate(1322 440)"><path fill="#fff" opacity=".45" d="M-22-52H22V0H-22z"/><path fill="#5d9a55" d="M-20-34H20V-2H-20z"/><path fill="#b81d2c" d="M-24-62H24V-50H-24z"/></g>
<g transform="translate(90 440)"><path fill="#5b2a1c" d="M-300 0H40V14H-300z"/><path fill="#fff1d8" d="M-60-46H-8V0H-60z"/><path fill="#b81d2c" d="M-96-58H-66V0H-96z"/><path fill="#234d3d" d="M-122-52H-100V0H-122z"/><path fill="#ffd257" d="M-92-46H-70V-40H-92zM-118-42H-104V-37H-118z"/></g>`;

  /* ---------- characters ---------- */
  const elf = (
    id,
    hat,
  ) => `<g id="${id}"><path stroke="#d3202f" stroke-width="12" d="M-11-42V-4M11-42V-4"/><path stroke="#fff6e3" stroke-width="12" stroke-dasharray="6 7" d="M-11-42V-4M11-42V-4"/><path fill="#14573a" d="M-4-8V3H-26Q-34-2-31-10Q-24-4-16-8zM4-8V3H26Q34-2 31-10Q24-4 16-8z"/>
<path fill="#1f9a5c" d="M-16-86H16L30-34L19-41L10-32L0-41L-10-32L-19-41L-30-34z"/><path fill="#fffaf0" d="M-11-80H11L17-44Q0-36-17-44z"/><path stroke="#14573a" stroke-width="3.500" d="M-24-60H24"/><g fill="none" stroke="#1f7a4d" stroke-width="13" stroke-linecap="round"><path id="${id}A"/><path id="${id}B"/></g><circle id="${id}HA" r="7.500" fill="#f8c9a4"/><circle id="${id}HB" r="7.500" fill="#f8c9a4"/>
<g id="${id}Head"><path fill="#f0b48c" d="M-22-104L-42-114L-22-93zM22-104L42-114L22-93z"/><circle cy="-104" r="25" fill="#f8c9a4"/><g fill="#ee8f7c" opacity=".6"><circle cx="-15" cy="-97" r="5"/><circle cx="15" cy="-97" r="5"/></g><g id="${id}Eyes" fill="#20262b"><circle cx="-8.500" cy="-105" r="3.300"/><circle cx="8.500" cy="-105" r="3.300"/></g><ellipse id="${id}Mouth" cy="-92" rx="6" ry="3" fill="#7d1020"/>${hat}</g></g>`;
  const toque =
    '<path fill="#e2d9cc" d="M-23-118H23V-138H-23z"/><path fill="#fffaf0" d="M-23-122H15V-138H-23z"/><path fill="#fffaf0" d="M-24-136Q-42-142-34-158Q-26-170-14-164Q-4-180 12-168Q30-174 35-156Q38-140 24-136z"/><path fill="#e2d9cc" d="M12-168Q30-174 35-156Q38-140 24-136H10Q26-148 12-168z"/>';
  const cone = (c, p) =>
    `<path fill="${c}" d="M-27-114Q-14-160 32-154Q14-142 27-114Q0-124-27-114z"/><circle cx="33" cy="-153" r="6.500" fill="${p}"/>`;
  const glass = (id, clip) =>
    `<g id="${id}"><path fill="#fff" opacity=".28" d="${bowl}"/><g clip-path="url(#${clip})"><rect id="${id}Wine" x="-40" y="-90" width="80" height="60" fill="#8e1236"/><ellipse id="${id}Top" cy="-90" rx="30" ry="4.500" fill="#b92a50"/></g><path fill="none" stroke="#fff" stroke-width="2.500" d="${bowl}"/><path stroke="#fff" stroke-width="4" d="M0-46V-3"/><ellipse cy="-1" rx="21" ry="5" fill="#fff" opacity=".85"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8" d="M-20-94Q-23-74-17-62"/></g>`;
  const santa = `<g id="santa"><path fill="#1f4d42" d="M-60-98H60V20H-60z"/><g id="torso"><path fill="#fffaf0" d="M-46-206Q-82-150-78-96Q-40-74 0-74T78-96Q82-150 46-206Q0-222-46-206z"/><g clip-path="url(#coat)"><path fill="#ddd2c6" d="M36-230Q60-150 40-60H100V-230z"/><path stroke="#cbbfb2" stroke-width="2.500" fill="none" d="M20-200V-60"/><path fill="#b81d2c" d="M-90-128Q0-112 90-128V-50H-90z"/><path fill="#8d1524" d="M40-116Q70-120 90-128V-50H36z"/></g><g fill="#d3202f"><circle cx="-16" cy="-138" r="4.500"/><circle cx="8" cy="-138" r="4.500"/></g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path id="armA" stroke="#efe6da" stroke-width="31"/><path id="armB" stroke="#fffaf0" stroke-width="31"/><path id="cufA" stroke="#b81d2c" stroke-width="33" stroke-linecap="butt"/><path id="cufB" stroke="#d3202f" stroke-width="33" stroke-linecap="butt"/></g>
<path fill="#1f9a5c" d="M-34-196Q0-172 34-196L30-178Q0-156-30-178z"/>
<g id="head"><path fill="#f5bf9c" d="M-37-8Q-37-44 0-44T37-8V12H-37z"/><path fill="#fffaf0" d="M-42-14Q-54 24-36 48Q-20 72 2 78Q24 70 38 48Q54 22 42-14Q34 6 0 6T-42-14z"/><path fill="#d8cfc6" d="M42-14Q54 22 38 48Q24 70 2 78Q26 46 30 4Q39-2 42-14z"/><path fill="none" stroke="#d8cfc6" stroke-width="2.500" d="M-40 0Q-46 28-32 46Q-16 66 2 74"/><ellipse id="mouth" cy="25" rx="11" ry="4" fill="#7d1020"/><path fill="#fff" d="M0 8Q-14 0-32 16Q-22 26-8 20T0 14Q2 20 8 20Q22 26 32 16Q14 0 0 8z"/><g fill="#ee8f7c" opacity=".75"><circle cx="-24" cy="1" r="8"/><circle cx="24" cy="1" r="8"/></g><circle cy="3" r="9.500" fill="#e58a70"/><g id="eyes" fill="#20262b"><circle cx="-14" cy="-13" r="4.500"/><circle cx="14" cy="-13" r="4.500"/></g><path id="wink" fill="none" stroke="#20262b" stroke-width="3.500" stroke-linecap="round" d="M-20-11Q-14-18-8-11M8-11Q14-18 20-11"/><path stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" d="M-22-25Q-14-31-7-26M22-25Q14-31 7-26"/>
<g id="hat"><path fill="#e02a38" d="M-38-34Q-34-92 14-98Q50-98 62-58Q40-76 30-66Q40-50 38-34z"/><path fill="#a01526" d="M38-34Q40-50 30-66Q40-76 62-58Q50-98 14-98Q34-84 22-64Q14-50 20-34z"/><circle cx="63" cy="-52" r="14" fill="#fffaf0"/></g><rect x="-45" y="-46" width="90" height="19" rx="9.500" fill="#fffaf0"/></g></g></g>`;
  $("cast").innerHTML =
    elf("elfA", cone("#d3202f", "#ffd257")) +
    santa +
    elf("elfB", toque) +
    `<g id="ladle"><path stroke="#a9744a" stroke-width="7" stroke-linecap="round" d="M0-8V62"/><path fill="#8a5a37" d="M-10 54H10V72Q0 82-10 72z"/></g>`;

  /* ---------- counter, stove and food ---------- */
  const door = (x) =>
    `<path fill="#2a6354" d="M${x} 726h150v226h-150z"/><path fill="none" stroke="#17392f" stroke-width="4" d="M${x + 16} 742h118v194h-118z"/><circle cx="${x + 126}" cy="770" r="7" fill="#e0a94e"/>`;
  let doors = "";
  for (let x = -1390; x < 3000; x += 166)
    if (x < 190 || x > 520) doors += door(x);
  const bits = [
    ["#f58d6a", 1],
    ["#f58d6a", 1],
    ["#e3352f", 0],
    ["#63a84e", 2],
    ["#f3dcb0", 3],
    ["#f58d6a", 1],
    ["#e3352f", 0],
    ["#63a84e", 2],
    ["#f3dcb0", 3],
  ]
    .map(
      ([c, k]) =>
        `<g class="bit">${k == 1 ? `<path fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" d="M-8 5A9 9 0 1 1 8 5"/><path stroke="#ffd0b5" stroke-width="2.500" fill="none" d="M-6-3A7 7 0 0 1 5-5"/>` : k == 2 ? `<path fill="${c}" d="M-11 0Q0-11 11 0Q0 9-11 0z"/>` : k == 3 ? `<path fill="${c}" d="M-11 1A11 10 0 0 1 11 1zM-4 1H4V10H-4z"/>` : `<circle r="8" fill="${c}"/><circle cx="-2.500" cy="-3" r="2" fill="#fff" opacity=".7"/>`}</g>`,
    )
    .join("");
  const spear = (r) =>
    `<g transform="rotate(${r})"><path stroke="#5f9e44" stroke-width="6" stroke-linecap="round" d="M-34 0H26"/><path fill="#3d7a34" d="M20-5Q34-6 40 0Q34 6 20 5z"/></g>`;
  const scallop =
    '<ellipse cy="3" rx="19" ry="10" fill="#e8c48e"/><ellipse cy="-2" rx="19" ry="9" fill="#fbe9c6"/><ellipse cy="-3" rx="14" ry="6" fill="#d68b3d"/><path stroke="#a85c22" stroke-width="2" d="M-8-5L4-1M-3-7L9-3"/>';
  const dish = [
    [
      5.75,
      800,
      652,
      '<path fill="#f0c04f" d="M-54 10Q-56-22 0-24T54 10Q0 24-54 10z"/><path fill="#d99c2f" d="M16-23Q56-18 54 10Q32 18 10 17Q40 0 16-23z"/><path stroke="#fff0b8" stroke-width="3" stroke-linecap="round" d="M-36-4l5 2M-22-12l5-1M-4-8l5 2M-28 6l5 0M4 4l5 1M-12 10l5-1M20-6l5 2"/>',
    ],
    [6.1, 772, 632, scallop],
    [6.35, 828, 632, scallop],
    [6.6, 800, 623, scallop],
    [6.9, 800, 609, spear(-14) + spear(9)],
    [
      STAR,
      800,
      592,
      '<path fill="#ffd257" d="M0-20L6-7L20-6L9 3L13 17L0 9L-13 17L-9 3L-20-6L-6-7z"/><path fill="#e0a02e" d="M0-20L6-7L20-6L9 3L13 17L0 9z"/>',
    ],
  ];
  const flames = (x, n) =>
    Array.from(
      { length: n },
      (_, i) =>
        `<path class="gas" fill="#4aa3e8" d="M${x + (i - (n - 1) / 2) * 15 - 6} 658q6-18 12 0z"/>`,
    ).join("");
  $("front").innerHTML =
    `<path fill="#1f4d42" d="M-2500 690H3900V976H-2500z"/>${doors}<path fill="#12302a" d="M-2500 956H3900V990H-2500z"/><rect x="-2500" y="990" width="6400" height="1700" fill="url(#floor)"/>
<path fill="#2b2f36" d="M196 716H524V956H196z"/><rect x="224" y="786" width="272" height="142" rx="12" fill="#14171b"/><rect x="236" y="798" width="248" height="118" rx="7" fill="url(#oven)"/><path stroke="#7a2f16" stroke-width="4" d="M236 884H484"/><path fill="#8a3f1c" d="M300 882Q304 834 356 834T420 882z"/><path fill="#c96b2c" d="M306 878Q312 840 352 838Q330 850 326 878z"/><path stroke="#cfd6d8" stroke-width="9" stroke-linecap="round" d="M236 768H484"/>${[232, 276, 444, 488].map((x) => `<circle cx="${x}" cy="738" r="12" fill="#cfd6d8"/><path stroke="#2b2f36" stroke-width="3" d="M${x} 738v-9"/>`).join("")}
<path fill="#fff4e4" d="M-2500 640H3900V692H-2500z"/><path stroke="#e3cdb9" stroke-width="4" fill="none" opacity=".8" d="M-300 668q120-22 240 2t260-14M560 684q90-20 160-8M930 686q120-26 210-10t190-22M1500 660q100 20 240 0"/><path fill="#d9c0ab" d="M-2500 690H3900V708H-2500z"/>
<path fill="#22262c" d="M206 645H514L528 686H192z"/><path fill="#3a4048" d="M206 645H514L516 650H204z"/><ellipse cx="288" cy="664" rx="54" ry="10" fill="#0f1114"/><ellipse cx="428" cy="664" rx="50" ry="9" fill="#0f1114"/>${flames(288, 6)}${flames(428, 5)}
<g id="pot"><path fill="none" stroke="#7d8c92" stroke-width="8" d="M226 606h-16v18h16M350 606h16v18h-16"/><path fill="url(#steel)" d="M226 592H350V640Q350 652 338 652H238Q226 652 226 640z"/><path fill="#f6f9f8" d="M220 584H356V595H220z"/></g>
<g id="food">${bits}</g><path id="flameO" fill="url(#fire)"/><path id="flameI" fill="#fff0a8"/>
<g id="pan"><path stroke="#3b1a14" stroke-width="13" stroke-linecap="round" d="M8-2L-26 7"/><path stroke="#8d9aa0" stroke-width="8" d="M-24 6L-36 11"/><path fill="url(#copper)" d="M-132 6H-30L-40 36Q-43 43-52 43H-110Q-119 43-122 36z"/><path fill="#ffc79a" d="M-135 3H-27V10H-135z"/></g>
<g transform="translate(640 668)"><path fill="#a9683c" d="M-66-12H56L68 14H-78z"/><path fill="#7d4826" d="M-78 14H68V21H-78z"/><circle cx="-38" cy="-10" r="15" fill="#e3352f"/><path fill="#3f8a45" d="M-38-25l-9-3l7-2l2-6l3 6l8 1l-8 4z"/><circle cx="-43" cy="-15" r="3.500" fill="#fff" opacity=".7"/><path fill="#fff3e2" d="M-14 2Q-16-10-4-16L-2-23L2-16Q14-10 12 2Q0 8-14 2z"/><path stroke="#d9c5b0" stroke-width="2" fill="none" d="M-2-14Q-6-4-3 4M2-14Q6-4 4 4"/><path fill="#dfe7e8" d="M20 2L58-6V3L24 8z"/><path stroke="#3b1a14" stroke-width="7" stroke-linecap="round" d="M20 5L6 9"/></g>
<ellipse cx="804" cy="676" rx="108" ry="15" fill="#d3b8a4"/><ellipse cx="800" cy="668" rx="106" ry="22" fill="#cfd9da"/><ellipse cx="800" cy="664" rx="106" ry="22" fill="#fff"/><ellipse cx="800" cy="664" rx="78" ry="14" fill="#edf0ee"/><path fill="none" stroke="#d6a93f" stroke-width="2.500" d="M698 664A102 19.500 0 0 0 902 664"/>
<path id="sauce" fill="none" stroke="#8e1236" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="100 200" d="M722 666Q770 684 846 675"/><g id="dots" fill="#8e1236"><circle cx="859" cy="671" r="4"/><circle cx="869" cy="667" r="3"/><circle cx="876" cy="663" r="2.200"/></g>
${dish.map((d, i) => `<g id="dish${i}">${d[3]}</g>`).join("")}<g id="garnish" fill="#3f8a45"></g><g id="herbs" fill="#4c9b4a"></g>
<path id="stream" fill="none" stroke="#8e1236" stroke-width="5" stroke-linecap="round"/><g transform="translate(916 668)"><ellipse cx="4" cy="3" rx="24" ry="5" fill="#d3b8a4"/>${glass("glass", "bowlA")}</g>
<g id="wineBottle"><g transform="translate(0 34)">${bottle(0, 0, "#234d3d", "#fff1d8", 1.05)}</g><circle r="11" cx="4" cy="4" fill="#f8c9a4"/></g>
<g transform="translate(1150 670)"><ellipse cy="8" rx="78" ry="12" fill="#d3b8a4"/><path fill="#f0b53f" d="M-64 4V-30Q-20-56 40-40L-10-16V12Q-44 14-64 4z"/><path fill="#ffd772" d="M-64-30Q-20-56 40-40L-10-16Q-40-16-64-30z"/><g fill="#c98a24"><circle cx="-44" cy="-10" r="5"/><circle cx="-26" cy="-2" r="4"/></g><g fill="#6b2a6e">${[
      [20, 0],
      [36, 2],
      [52, 0],
      [28, -12],
      [44, -12],
      [36, -24],
      [60, -10],
      [14, -11],
    ]
      .map(
        (p) =>
          `<circle cx="${p[0]}" cy="${p[1]}" r="9.500"/><circle cx="${p[0] - 3}" cy="${p[1] - 3}" r="2.200" fill="#d9a5da"/>`,
      )
      .join(
        "",
      )}</g><path stroke="#4a7a3a" stroke-width="4" d="M36-32q2-10 12-12"/></g>
<g id="steam" fill="#fff"></g>`;
  $("top").innerHTML =
    `<g id="rope"><path stroke="#e8c48e" stroke-width="6" d="M27-2400V-60"/><path stroke="#a9744a" stroke-width="6" stroke-dasharray="4 9" d="M27-2400V-60"/>${elf("elfC", cone("#1f7a4d", "#fffaf0"))}<path id="shaker" fill="#cfd6d8" d="M-8-9H8L6 12H-6z"/></g><g id="cheers">${glass("toast", "bowlB")}</g><circle id="hA" r="21" fill="#f0b48f"/><circle id="hB" r="21" fill="#f5bf9c"/><g id="stars" fill="#ffd257"></g><g id="conf"></g>`;

  /* ---------- small particles ---------- */
  const make = (id, html, n) => {
    $(id).innerHTML = Array.from({ length: n }, (_, i) =>
      typeof html == "string" ? html : html(i),
    ).join("");
    return [...$(id).children];
  };
  const cols = ["#d3202f", "#ffd257", "#fff6e3", "#1f9a5c", "#ff8f6b"];
  const conf = Array.from({ length: 80 }, () => ({
    x: rnd() - 0.5,
    v: rnd(),
    r: rnd() * 360,
    w: rnd() * 600 - 300,
    p: rnd() * 6,
  }));
  const confEl = make(
    "conf",
    (i) =>
      `<rect x="-6" y="-4" width="12" height="8" rx="1" fill="${cols[i % 5]}"/>`,
    80,
  );
  const flakes = Array.from({ length: 26 }, () => ({
    x: rnd(),
    y: rnd(),
    r: 1 + rnd() * 2,
  }));
  const flakeEl = make("snow", (i) => `<circle r="${flakes[i].r}"/>`, 26);
  const herb = Array.from({ length: 22 }, () => ({
    x: rnd() - 0.5,
    d: rnd(),
    r: rnd() * 300,
  }));
  const herbEl = make("herbs", '<path d="M-5 0Q0-5 5 0Q0 5-5 0z"/>', 22);
  $("garnish").innerHTML = [
    [766, 622],
    [781, 640],
    [809, 616],
    [836, 624],
    [822, 644],
    [794, 634],
    [752, 648],
    [846, 646],
  ]
    .map(
      ([x, y], i) =>
        `<path transform="translate(${x} ${y})rotate(${i * 50})" d="M-4.500 0Q0-4 4.500 0Q0 4-4.500 0z"/>`,
    )
    .join("");
  const steamEl = make("steam", "<circle/>", 12),
    starEl = make(
      "stars",
      '<path d="M0-14L4-4L14 0L4 4L0 14L-4 4L-14 0L-4-4z"/>',
      9,
    );
  const bitEl = [...root.querySelectorAll(".bit")],
    gasEl = [...root.querySelectorAll(".gas")],
    bulbEl = [...root.querySelectorAll(".bulb")];
  const bitAt = bitEl.map((_, i) => ({
    x: (i - 4) * 9.5,
    h: 105 + rnd() * 70,
    w: 300 + rnd() * 420,
    d: rnd() * 0.06,
  }));

  /* ---------- motion ---------- */
  const tf = (i, v) => $(i).setAttribute("transform", v),
    at = (i, k, v) => $(i).setAttribute(k, String(v)),
    show = (i, v) => {
      $(i).style.display = v ? "" : "none";
    };
  const arm = (id, cuff, sx, sy, h, L, dir) => {
    const dx = h[0] - sx,
      dy = h[1] - sy,
      d = Math.hypot(dx, dy) || 1,
      b = Math.sqrt(Math.max(0, L * L - (d * d) / 4)),
      e = [
        (sx + h[0]) / 2 - (dy / d) * b * dir,
        (sy + h[1]) / 2 + (dx / d) * b * dir,
      ];
    at(id, "d", `M${sx} ${sy}L${e}L${h}`);
    if (cuff)
      at(
        cuff,
        "d",
        `M${mix(e[0], h[0], 0.58)} ${mix(e[1], h[1], 0.58)}L${mix(e[0], h[0], 0.78)} ${mix(e[1], h[1], 0.78)}`,
      );
  };
  const CAM = [
    [0, 480, 495, 560, 470],
    [4.3, 480, 495, 560, 470],
    [5.3, 790, 542, 400, 446],
    [9.5, 800, 542, 400, 446],
    [10.2, 900, 545, 440, 400],
    [11.5, 900, 545, 440, 400],
    [12.1, 645, 425, 700, 660],
    [13.7, 645, 425, 700, 660],
    [14.5, 655, 490, 870, 800],
    [LOOP, 655, 490, 870, 800],
  ];
  const HAND_A = [
    [0, -95, -100],
    [4.3, -95, -100],
    [4.8, -66, -94],
    [11.5, -66, -94],
    [KISS, 2, -203],
    [12.25, 2, -203],
    [12.6, -114, -262],
    [13.9, -114, -262],
    [14.4, -118, -256],
    [LOOP, -118, -256],
  ];
  const HAND_B = [
    [0, 70, -94],
    [4.6, 70, -94],
    [5.1, 106, -142],
    [7, 106, -142],
    [7.3, 66, -94],
    [8.5, 66, -94],
    [8.85, 112, -134],
    [9.1, 112, -126],
    [9.6, 66, -94],
    [13.8, 66, -94],
    [14.4, 114, -254],
    [LOOP, 114, -254],
  ];
  const SX = 640,
    SY = 740,
    SC = 1.4; // Santa's position and size
  const elfArms = (id, a, b) => {
    at(
      id + "A",
      "d",
      `M-14-78Q${mix(-14, a[0], 0.5) - 9} ${mix(-78, a[1], 0.5) + 7} ${a}`,
    );
    at(
      id + "B",
      "d",
      `M14-78Q${mix(14, b[0], 0.5) + 9} ${mix(-78, b[1], 0.5) + 7} ${b}`,
    );
    at(id + "HA", "cx", a[0]);
    at(id + "HA", "cy", a[1]);
    at(id + "HB", "cx", b[0]);
    at(id + "HB", "cy", b[1]);
  };
  const fire = (x, y, w, h, n, now) => {
    let d = `M${x - w} ${y}`;
    for (let i = 0; i < n; i++) {
      const a = x - w + (2 * w * i) / n,
        b = a + (2 * w) / n,
        m = (a + b) / 2,
        p =
          h *
          (1 - (Math.abs(m - x) / w) * 0.55) *
          (0.78 + 0.22 * S(now * 17 + i * 2.3));
      d += `Q${a - 4} ${y - p * 0.5} ${m + 7 * S(now * 11 + i)} ${y - p}Q${b + 2} ${y - p * 0.45} ${b} ${y - (i < n - 1 ? p * 0.22 : 0)}`;
    }
    return d + "z";
  };

  const draw = (t, now) => {
    const W = innerWidth,
      H = innerHeight,
      [cx, cy, nw, nh] = keys(t, CAM),
      s = Math.min(W / nw, H / nh);
    const view = (p) =>
      `translate(${W / 2} ${H / 2})scale(${s})translate(${-mix(650, cx, p)} ${-cy})`;
    tf("back", view(0.94));
    for (const i of ["cast", "front", "top"]) tf(i, view(1));
    const party = t > TOAST + 0.2,
      beat = party ? Math.max(0, S((t - TOAST - 0.2) * 6.2)) : 0,
      kiss = t > KISS - 0.2 && t < 12.35;
    // pan and tossed food
    let py = 0,
      pr = 0;
    for (const T of TOSS) {
      const u = t - T;
      py +=
        11 * bump(u, -0.16, 0.09) -
        27 * bump(u, 0.05, 0.09) +
        8 * bump(u, 0.82, 0.07);
      pr += -5 * bump(u, -0.16, 0.09) + 15 * bump(u, 0.05, 0.09);
    }
    const hx = SX - 95 * SC,
      hy = SY - 100 * SC;
    tf("pan", `translate(${hx} ${hy + py})rotate(${pr})`);
    bitEl.forEach((e, i) => {
      const p = bitAt[i];
      let y = 0,
        r = i * 40;
      TOSS.forEach((T, n) => {
        const k = seg(t, T + 0.05 + p.d, T + 0.8);
        y -= 4 * p.h * (n == 2 ? 1.25 : 1) * k * (1 - k);
        r += p.w * k;
      });
      e.setAttribute(
        "transform",
        `translate(${hx - 81 + p.x} ${hy + 4 + (y < -20 ? 0 : py) + y})rotate(${r})`,
      );
    });
    const fl = ease(seg(t, FLAME, FLAME + 0.25)) * (1 - ease(seg(t, 4, 4.5)));
    show("flameO", fl > 0.01);
    show("flameI", fl > 0.01);
    if (fl > 0.01) {
      at("flameO", "d", fire(hx - 81, hy + 8, 50, 190 * fl, 5, now));
      at("flameI", "d", fire(hx - 81, hy + 8, 30, 105 * fl, 4, now + 1));
    }
    gasEl.forEach((e, i) =>
      e.setAttribute("opacity", String(0.7 + 0.3 * S(now * 14 + i * 1.9))),
    );
    // Santa
    const hA = keys(t, HAND_A),
      hB = keys(t, HAND_B);
    if (t < 4.3) hA[1] += py / SC;
    if (t > 5.1 && t < 7) hB[1] += 9 * S((t - PLATE) * 12.5);
    if (party) {
      const q = S(t * 12.4) * 6;
      hA[1] += q;
      hB[1] -= q * 0.5;
    }
    const look = keys(t, [
        [0, -4, 3],
        [4.4, -4, 3],
        [5, 5, 4],
        [9.4, 5, 4],
        [10, 6, 2],
        [11.4, 6, 2],
        [11.8, 0, 0],
        [LOOP, 0, 0],
      ]),
      lean = keys(t, [
        [0, -3],
        [4.4, -3],
        [5.1, 5],
        [9.3, 5],
        [10, 3],
        [11.8, 0],
        [LOOP, 0],
      ])[0];
    const by = SY - 14 * beat + S(now * 2.4) * 1.2;
    tf("santa", `translate(${SX} ${by})scale(${SC})`);
    const tilt = party ? 3 * S(t * 6.2) : 0;
    tf("torso", `rotate(${tilt} 0 -80)`);
    arm("armA", "cufA", -48, -184, hA, 57, 1);
    arm("armB", "cufB", 48, -184, hB, 57, -1);
    const world = (h) => {
      const a = (tilt * Math.PI) / 180,
        x = h[0],
        y = h[1] + 80;
      return [
        SX + SC * (x * C(a) - y * S(a)),
        by + SC * (x * S(a) + y * C(a) - 80),
      ];
    };
    const wA = world(hA),
      wB = world(hB);
    at("hA", "cx", wA[0]);
    at("hA", "cy", wA[1]);
    at("hB", "cx", wB[0]);
    at("hB", "cy", wB[1]);
    tf(
      "head",
      `translate(${lean * 0.7} -226)rotate(${party ? 6 * S(t * 6.2) : lean + (kiss ? -5 : 0)})`,
    );
    tf("eyes", `translate(${look})`);
    show("eyes", !kiss);
    show("wink", kiss);
    at(
      "mouth",
      "ry",
      party || t > 12.5 ? 11 : kiss ? 5 : fl > 0.2 ? 10 : 5 + S(now * 3),
    );
    at("mouth", "rx", kiss ? 6 : 11);
    tf(
      "hat",
      `rotate(${party ? -9 * S(t * 6.2 - 1) : 3 * S(now * 2.4) - lean + py * 0.2} 0 -36)`,
    );
    show("cheers", t > 13.9);
    tf(
      "cheers",
      `translate(${wB[0]} ${wB[1] + 26})rotate(${party ? 5 * S(t * 6.2) : 0})`,
    );
    // elf at the pot
    const shock = fl,
      stir = S(t * 5.5),
      cheer = party ? beat * 26 : 0,
      cook = !party;
    tf(
      "elfA",
      `translate(${286 - 14 * shock} ${640 - cheer})scale(1.5)rotate(${-9 * shock + (cook ? 1.5 * stir : 0)})`,
    );
    const la = cook ? [8 + 9 * stir - 6 * shock, -62] : [24, -126];
    elfArms(
      "elfA",
      cook ? [-26 - 6 * shock, -56 - 44 * shock] : [-34, -124],
      la,
    );
    const lw = [286 - 14 * shock + la[0] * 1.5, 640 - cheer + la[1] * 1.5];
    tf(
      "ladle",
      `translate(${lw})rotate(${cook ? -9 * stir : 172 + 12 * S(t * 6.2)})`,
    );
    tf("elfAEyes", `translate(${cook ? 2 : 0} ${cook ? 2 - 3 * shock : 0})`);
    at("elfAMouth", "ry", party ? 7 : 3 + 6 * shock);
    tf("elfAHead", `rotate(${party ? 6 * S(t * 6.2) : 3 * stir} 0 -84)`);
    // elf with the wine
    const pour =
        ease(seg(t, POUR - 0.3, POUR + 0.15)) * (1 - ease(seg(t, 11.25, 11.6))),
      ex = 1052 - 12 * pour,
      ey = 656 - (party ? Math.max(0, S((t - TOAST) * 6.2 + 1.4)) * 26 : 0);
    tf("elfB", `translate(${ex} ${ey})scale(1.5)rotate(${-5 * pour})`);
    const bw = party
      ? [ex - 52, ey - 176]
      : [
          mix(1000, 988, pour),
          mix(588, 532, pour) + (t < POUR - 0.3 ? 2 * S(now * 3) : 0),
        ];
    elfArms(
      "elfB",
      [(bw[0] - ex) / 1.5, (bw[1] - ey) / 1.5],
      party ? [36, -124] : [mix(26, 2, pour), mix(-56, -82, pour)],
    );
    const ang = party ? 8 * S(t * 6.2) : -104 * pour;
    tf("wineBottle", `translate(${bw})rotate(${ang})`);
    tf("elfBEyes", `translate(${party ? 0 : -3} ${party ? 0 : 2})`);
    at("elfBMouth", "ry", party ? 7 : 3);
    tf("elfBHead", `rotate(${party ? -6 * S(t * 6.2) : -5} 0 -84)`);
    const fill = ease(seg(t, POUR + 0.25, 11.4)),
      lvl = mix(-44, -80, fill);
    at("glassWine", "y", lvl);
    at("glassTop", "cy", lvl);
    show("glassTop", fill > 0.02);
    at("toastWine", "y", -80);
    at("toastTop", "cy", -80);
    const flow = t > POUR + 0.12 && t < 11.38;
    show("stream", flow);
    if (flow) {
      const a = (ang * Math.PI) / 180,
        tip = [bw[0] + 82 * S(a), bw[1] - 82 * C(a)];
      at(
        "stream",
        "d",
        `M${tip}Q${tip[0] - 7} ${tip[1] + 6} ${tip[0] - 7 + S(now * 20)} ${668 + lvl}`,
      );
    }
    // plating
    const sc = ease(seg(t, PLATE, 5.65));
    at("sauce", "stroke-dashoffset", 100 - 100 * sc);
    show("sauce", sc > 0);
    at("dots", "opacity", seg(t, 5.6, 5.75));
    dish.forEach((d, i) => {
      const u = t - d[0];
      show("dish" + i, u > 0);
      const k = cl(u / 0.24),
        q =
          u > 0.24 ? 0.22 * Math.exp(-(u - 0.24) * 9) * C((u - 0.24) * 24) : 0;
      tf(
        "dish" + i,
        `translate(${d[1]} ${mix(d[2] - 86, d[2], k * k) + q * 8})scale(${1 + q} ${1 - q})`,
      );
    });
    // elf on the rope, sprinkling herbs
    const down = ease(seg(t, 6.9, 7.4)) * (1 - ease(seg(t, 8.5, 9.1))),
      rx = 790 + 3 * S(t * 3),
      ry = mix(150, 512, down),
      shake = t > HERBS && t < 8.4 ? S(t * 34) : 0;
    show("rope", down > 0.001);
    tf(
      "rope",
      `translate(${rx} ${ry})scale(1.15)rotate(${3 * S(t * 3) * down} 27 -400)`,
    );
    const hc = [-30, -66 + 5 * shake];
    elfArms("elfC", hc, [27, -122]);
    tf(
      "shaker",
      `translate(${hc[0]} ${hc[1] + 10})rotate(${180 + 10 * shake})`,
    );
    tf("elfCEyes", "translate(-3 3)");
    at("elfCMouth", "ry", 4);
    tf("elfC", "rotate(0)");
    herbEl.forEach((e, i) => {
      const p = herb[i],
        k = (t - HERBS - 0.1 - p.d * 0.8) / 0.42;
      e.style.display = k > 0 && k < 1 ? "" : "none";
      if (k > 0 && k < 1)
        e.setAttribute(
          "transform",
          `translate(${mix(rx - 34, 800 + p.x * 96, k)} ${mix(460, 628, k * k)})rotate(${p.r * k * 2})`,
        );
    });
    at("garnish", "opacity", seg(t, 7.8, 8.5));
    // steam, stars, confetti, snow, lights
    steamEl.forEach((e, i) => {
      const hot = i > 5,
        k = (now * 0.32 + (i % 6) / 6) % 1;
      e.setAttribute(
        "cx",
        String(
          (hot ? 800 : 288) +
            ((i % 3) - 1) * (hot ? 20 : 26) +
            12 * S(k * 6 + i),
        ),
      );
      e.setAttribute("cy", String((hot ? 596 : 574) - k * 110));
      e.setAttribute("r", String(6 + k * 15));
      e.setAttribute(
        "opacity",
        String(
          (hot ? seg(t, 6.5, 7.2) * 0.75 : 1) *
            0.34 *
            (1 - k) *
            Math.min(1, k * 5),
        ),
      );
    });
    starEl.forEach((e, i) => {
      let x, y, z;
      if (i < 3) {
        const k = seg(t, STAR + 0.2 + i * 0.08, STAR + 0.9 + i * 0.08),
          a = -2.3 + i * 0.75;
        x = 800 + C(a) * 60 * out(k);
        y = 586 + S(a) * 46 * out(k);
        z = 0.8 * S(k * Math.PI);
      } else {
        const k = seg(t, 12.3 + (i - 3) * 0.05, 13.4 + (i - 3) * 0.05),
          a = -3.3 + (i - 3) * 0.42;
        x = 600 + C(a) * (80 + 150 * out(k));
        y = 430 + S(a) * (50 + 110 * out(k));
        z = 1.15 * S(k * Math.PI);
      }
      e.style.display = z > 0.01 ? "" : "none";
      e.setAttribute(
        "transform",
        `translate(${x} ${y})scale(${z})rotate(${t * 70})`,
      );
    });
    conf.forEach((p, i) => {
      const e = confEl[i],
        u = t - TOAST - p.v * 3.6,
        k = u % 3.6,
        y = u < 0 ? 999 : 60 + k * (170 + p.v * 60);
      if (y > 662) {
        e.style.display = "none";
        return;
      }
      e.style.display = "";
      e.setAttribute(
        "transform",
        `translate(${(655 + p.x * 1300 + 22 * S(k * 3 + p.p)).toFixed(1)} ${y.toFixed(1)})rotate(${(p.r + p.w * k).toFixed(0)})scale(1 ${(0.35 + 0.65 * Math.abs(S(k * 6 + p.p))).toFixed(2)})`,
      );
    });
    flakeEl.forEach((e, i) => {
      const p = flakes[i];
      e.setAttribute("cx", String(742 + p.x * 150 + 5 * S(now + i)));
      e.setAttribute(
        "cy",
        String(336 + ((p.y * 176 + now * (11 + p.r * 6)) % 176)),
      );
    });
    bulbEl.forEach((e, i) =>
      e.setAttribute(
        "opacity",
        (0.62 + 0.38 * S(now * 2.6 + i * 2.1)).toFixed(2),
      ),
    );
    // lettering and the cartoon iris between loops
    const k = seg(t, 12.5, 12.95),
      pop = k ? 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 : 0;
    $("shout").style.opacity = String(k * (1 - seg(t, 13.7, 14)));
    $("shout").style.transform = `rotate(-3deg) scale(${pop})`;
    const g = ease(seg(t, 14.2, 14.8));
    $("greet").style.opacity = String(g * (1 - seg(t, 19.2, 19.5)));
    $("greet").style.transform = `translateY(${(1 - g) * -24}px)`;
    const R = Math.hypot(W, H) * 0.75,
      r = R * Math.min(ease(seg(t, 0, 0.7)), ease(1 - seg(t, 19.2, 19.95)));
    at(
      "iris",
      "d",
      r > R * 0.99
        ? ""
        : `M0 0H${W}V${H}H0zM${W / 2 - r} ${H * 0.55}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`,
    );
  };

  let t = 0.55,
    now = 0,
    last = 0,
    frame = 0,
    play = !matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (!play) t = 16.2; // reduced motion opens on a still of the greeting
  const tick = (ms) => {
    const d = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (play) {
      t = (t + d) % LOOP;
      now += d;
      draw(t, now);
    }
    frame = requestAnimationFrame(tick);
  };
  const redraw = () => draw(t, now);
  addEventListener("resize", redraw);
  redraw();
  frame = requestAnimationFrame(tick);
  return {
    isPlaying: () => play,
    setPlaying: (v) => {
      play = v;
    },
    replay: () => {
      t = 0;
      play = true;
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", redraw);
    },
  };
}
