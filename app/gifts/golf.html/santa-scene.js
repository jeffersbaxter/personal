// Draws the scene into the <svg> in SantaGolf.jsx and animates it.
// Every frame is a pure function of the loop time `t`, in seconds, so timings are easy to change.

export function startSantaGolf(root) {
  const $ = (i) => root.querySelector("#" + i);
  const S = Math.sin,
    C = Math.cos,
    rad = Math.PI / 180;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    mix = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => cl((t - a) / (b - a)),
    ease = (k) => k * k * (3 - 2 * k),
    out = (k) => 1 - (1 - k) ** 3;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const LOOP = 19,
    HIT = 2.75,
    LAND = 5.3,
    DROP = 8.4,
    BX = 468,
    BY = 649,
    HX = 1960,
    HY = 655;

  /* ---------- scenery ---------- */
  const flat = (x, c, w) => ease(1 - seg(Math.abs(x - c), w, w + 220));
  const ground = (x) => {
    const f = Math.max(flat(x, 380, 260), flat(x, 1920, 310));
    return mix(
      640 + 26 * S(x / 150) + 95 * Math.exp(-(((x - 1130) / 190) ** 2)),
      640,
      f,
    );
  };
  const pine = (x, y, s, c, d) => {
    let p = "";
    for (let i = 0; i < 4; i++) {
      const w = 62 - i * 13,
        b = -22 - i * 36,
        h = 62;
      p += `<path fill="${c}" d="M${-w} ${b}Q${-w * 0.3} ${b - h * 0.45} 0 ${b - h}Q${w * 0.3} ${b - h * 0.45} ${w} ${b}Q${w * 0.5} ${b + 11} 0 ${b + 7}T${-w} ${b}z"/><path fill="${d}" d="M${w} ${b}Q${w * 0.3} ${b - h * 0.45} 0 ${b - h}Q${w * 0.12} ${b - h * 0.3} ${w * 0.2} ${b + 8}Q${w * 0.7} ${b + 8} ${w} ${b}z"/><path fill="#fbfdfa" d="M${-w} ${b}Q${-w * 0.3} ${b - h * 0.45} 0 ${b - h}Q${-w * 0.1} ${b - h * 0.4} ${-w * 0.32} ${b - 12}Q${-w * 0.6} ${b - 9} ${-w} ${b}z"/>`;
    }
    return `<g transform="translate(${x} ${y})scale(${s})"><path fill="#5b3a2c" d="M-8-26H8V4H-8z"/>${p}</g>`;
  };
  const ridge = (y, a, f, c) => {
    let d = `M-1500 2600`;
    for (let x = -1500; x <= 4200; x += 30)
      d += `L${x} ${y - a * Math.abs(S(x / f)) - a * 0.35 * S((x / f) * 2.7 + 1)}`;
    return `<path fill="${c}" d="${d}L4200 2600z"/>`;
  };
  const peaks = (n, c, l) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = -1200 + i * 330 + rnd() * 90,
        h = 190 + rnd() * 170,
        w = h * 1.25;
      s += `<path fill="${c}" d="M${x - w} 620L${x} ${620 - h}L${x + w} 620z"/><path fill="${l}" d="M${x} ${620 - h}L${x - w * 0.36} ${620 - h * 0.64}l${w * 0.13}-${h * 0.05}l${w * 0.1} ${h * 0.1}l${w * 0.13}-${h * 0.09}z"/>`;
    }
    return s;
  };
  $("L0").innerHTML =
    `<circle cx="1000" cy="470" r="420" fill="url(#sun)"/><circle cx="1000" cy="470" r="52" fill="#fff8e2"/>` +
    peaks(16, "#7fb0b8", "#f4f3e6") +
    ridge(610, 26, 190, "#a9cdd0");
  let far = "";
  for (let x = -900; x < 3400; x += 58 + rnd() * 60)
    far += pine(x, 618 + rnd() * 18, 0.55 + rnd() * 0.35, "#4c8d92", "#3f7c84");
  const cabin = `<g transform="translate(760 600)"><path fill="#8a4a35" d="M-95-70H95V20H-95z"/><path fill="#6d3728" d="M20-70H95V20H20z"/><path fill="#fbfdfa" d="M-122-62L-60-142H62L122-62Q90-48 60-62T0-62T-60-60T-122-62z"/><path fill="#8a4a35" d="M44-168H70V-120H44z"/><path fill="#fbfdfa" d="M39-176H75V-164H39z"/><path fill="#ffd257" d="M-72-46h34v32h-34zM46-46h30v32H46z"/><path stroke="#5b3a2c" stroke-width="3" d="M-55-46v32M-72-30h34M61-46v32M46-30h30"/><path fill="#b81d2c" d="M-14 20V-28A17 17 0 0 1 20-28V20z"/><circle cx="3" cy="-24" r="9" fill="none" stroke="#1f7a4d" stroke-width="5"/><g id="smoke" fill="#fff6e3"></g></g>`;
  $("L1").innerHTML = far + ridge(632, 14, 240, "#d9eaea") + cabin;
  let g = "M-1500 2600";
  for (let x = -1500; x <= 4200; x += 20) g += `L${x} ${ground(x).toFixed(1)}`;
  let mid = "";
  for (const [x, s] of [
    [-420, 1.5],
    [-250, 1.1],
    [-60, 1.45],
    [60, 0.95],
    [690, 1.05],
    [800, 1.5],
    [930, 0.9],
    [1390, 1.05],
    [1500, 1.6],
    [1610, 1.05],
    [2230, 1.3],
    [2370, 1.7],
    [2540, 1.2],
    [2720, 1.6],
  ])
    mid += pine(x, ground(x) + 6, s, "#1d6660", "#124b4b");

  /* ---------- characters ---------- */
  const leg = (x) =>
    `<path stroke="#6e4026" stroke-width="13" stroke-linecap="round" d="M${x}-70V-8"/><path fill="#2b1a14" d="M${x - 8}-9H${x + 9}V2H${x - 8}z"/>`;
  const deer = `<g transform="translate(170 644)"><ellipse cx="0" cy="3" rx="92" ry="9" fill="#14573a" opacity=".45"/>${leg(-44)}${leg(34)}
<path fill="#8f5733" d="M-72-108Q-70-140-30-140H26Q46-150 58-196L92-186Q86-130 66-96Q52-64 0-66T-72-108z"/><path fill="#fff6e3" d="M-78-122q-18-8-14-20q18 0 24 10z"/><path fill="#d8a878" d="M-46-72Q0-52 48-78Q20-62-46-72z"/>${leg(-58)}${leg(48)}
<path stroke="#b81d2c" stroke-width="7" fill="none" d="M-22-140Q30-128 58-92"/>
<g transform="translate(-14-104)rotate(-16)"><path stroke="#c9d3d6" stroke-width="4" d="M-12-40V-98M0-40V-108M12-40V-92"/><path fill="#17303c" d="M-20-104h14v13h-14zM-2-116h16v13H-2zM10-98h13v12H10z"/><path fill="#b81d2c" d="M-22-46H22L18 52H-18z"/><path fill="#7d1020" d="M6-46H22L18 52H4z"/><path fill="#fff6e3" d="M-24-52H24V-38H-24zM-19 42H19V54H-19z"/><path fill="#ffd257" d="M-13-22H9V16H-13z"/></g>
<g id="deerHead"><g fill="none" stroke="#e3c08d" stroke-width="7" stroke-linecap="round"><path d="M72-226Q58-256 66-290M63-258L42-272M64-274L82-290"/><path d="M90-226Q102-250 98-284M100-252L122-268"/></g><path fill="#8f5733" d="M54-214Q56-236 86-234Q106-230 136-206Q144-190 126-184Q88-178 66-186Q52-196 54-214z"/><path fill="#8f5733" d="M60-222Q34-238 32-222Q40-208 60-208z"/><path fill="#d8a878" d="M112-208Q144-204 134-188Q118-180 98-184z"/><circle cx="92" cy="-214" r="5" fill="#2b1a14"/><circle cx="93.500" cy="-216" r="1.700" fill="#fff"/><circle cx="138" cy="-203" r="34" fill="url(#glow)"/><circle cx="138" cy="-203" r="11" fill="#e3262f"/><circle cx="134.500" cy="-207" r="3.200" fill="#ffb3a8"/></g></g>`;
  const club = (id) =>
    `<g id="${id}"><path stroke="#dfe7e8" stroke-width="5" d="M0 0V112"/><path stroke="#17303c" stroke-width="8" stroke-linecap="round" d="M0-10V26"/><path fill="#17303c" d="M-7 108Q0 102 9 106Q27 112 25 121Q22 127-6 125z"/><path fill="#ffd257" d="M-6 121H24V125H-6z"/></g>`;
  const santa = `<ellipse id="sShadow" cx="420" cy="645" rx="98" ry="11" fill="#14573a" opacity=".45"/><g id="santa"><g id="legs"><path fill="url(#plaid)" d="M-62-98H62L56-24H9L1-42L-7-24H-56z"/><path fill="#0b3524" opacity=".28" d="M20-98H62L56-24H34z"/><path fill="#fff6e3" d="M-60-32H-8V-19H-60zM10-32H60V-19H10z"/><path fill="#20262b" d="M-56-20H-12V4H-74Q-76-10-56-12zM14-20H56V-12Q76-10 74 4H14z"/></g>
<g id="torso">${club("clubB")}<path fill="#d3202f" d="M-46-206Q-82-150-78-96Q-40-74 0-74T78-96Q82-150 46-206Q0-222-46-206z"/><g clip-path="url(#belly)"><path fill="#9c1624" opacity=".6" d="M30-230Q56-150 34-60H100V-230z"/><path fill="#fff6e3" d="M-9-210H9V-60H-9z"/><path fill="#fffaf0" d="M-90-100Q0-70 90-100V-50H-90z"/><path fill="#20262b" d="M-90-130Q0-102 90-130V-108Q0-80-90-108z"/></g><path fill="none" stroke="#ffd257" stroke-width="6" d="M-15-120H15V-96H-15z"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path id="armA" stroke="#b81d2c" stroke-width="32"/><path id="armB" stroke="#d3202f" stroke-width="32"/><path id="cufA" stroke="#fffaf0" stroke-width="35" stroke-linecap="butt"/><path id="cufB" stroke="#fffaf0" stroke-width="35" stroke-linecap="butt"/></g>
${club("clubF")}<circle id="hA" r="16" fill="#14573a"/><circle id="hB" r="16" fill="#1f7a4d"/>
<g id="head"><path fill="#f5bf9c" d="M-37-8Q-37-44 0-44T37-8V12H-37z"/><path fill="#fffaf0" d="M-42-14Q-54 24-36 48Q-20 72 2 78Q24 70 38 48Q54 22 42-14Q34 6 0 6T-42-14z"/><path fill="#d5e4e2" d="M42-14Q54 22 38 48Q24 70 2 78Q26 46 30 4Q39-2 42-14z"/><ellipse id="mouth" cx="0" cy="25" rx="11" ry="4" fill="#7d1020"/><path fill="#fff" d="M0 8Q-14 0-32 16Q-22 26-8 20T0 14Q2 20 8 20Q22 26 32 16Q14 0 0 8z"/><g fill="#ee8f7c" opacity=".75"><circle cx="-24" cy="1" r="8"/><circle cx="24" cy="1" r="8"/></g><circle cy="3" r="9.500" fill="#e58a70"/><g id="eyes" fill="#20262b"><circle cx="-14" cy="-13" r="4.500"/><circle cx="14" cy="-13" r="4.500"/></g><path stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" d="M-22-25Q-14-31-7-26M22-25Q14-31 7-26"/>
<g id="hat"><path fill="#d3202f" d="M-38-34Q-34-92 14-98Q50-98 62-58Q40-76 30-66Q40-50 38-34z"/><path fill="#9c1624" opacity=".6" d="M38-34Q40-50 30-66Q40-76 62-58Q50-98 14-98Q34-84 22-64Q14-50 20-34z"/><circle cx="63" cy="-52" r="14" fill="#fffaf0"/></g><rect x="-45" y="-46" width="90" height="19" rx="9.500" fill="#fffaf0"/></g></g></g>`;
  const elf = `<g id="elf"><path stroke="#d3202f" stroke-width="12" d="M-11-42V-4M11-42V-4"/><path stroke="#fff6e3" stroke-width="12" stroke-dasharray="6 7" d="M-11-42V-4M11-42V-4"/><path fill="#14573a" d="M-4-8V3H-26Q-34-2-31-10Q-24-4-16-8zM4-8V3H26Q34-2 31-10Q24-4 16-8z"/><g fill="none" stroke="#1f7a4d" stroke-width="13" stroke-linecap="round"><path id="eA"/><path id="eB"/></g><path fill="#1f9a5c" d="M-16-86H16L30-34L19-41L10-32L0-41L-10-32L-19-41L-30-34z"/><path fill="#20262b" d="M-22-62H22V-54H-22z"/><g id="elfHead"><path fill="#f0b48c" d="M-24-104L-42-114L-24-94zM24-104L42-114L24-94z"/><circle cy="-104" r="25" fill="#f8c9a4"/><circle cx="-9" cy="-104" r="3.300" fill="#20262b"/><circle cx="7" cy="-104" r="3.300" fill="#20262b"/><ellipse id="elfMouth" cx="-1" cy="-92" rx="6" ry="2.500" fill="#7d1020"/><path fill="#d3202f" d="M-27-114Q-14-160 32-154Q14-142 27-114Q0-124-27-114z"/><circle cx="33" cy="-153" r="6.500" fill="#ffd257"/></g></g>`;
  $("L2").innerHTML =
    mid +
    `<path fill="url(#snow)" d="${g}L4200 2600z"/>
<path fill="url(#ice)" d="M960 706Q1130 690 1300 706Q1320 742 1130 748T960 706z"/><path stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8" d="M1040 716h70M1130 730h96M1070 734h22"/>
<ellipse cx="385" cy="662" rx="330" ry="35" fill="#c3dcdf"/><ellipse cx="385" cy="656" rx="318" ry="32" fill="#2f9159"/><ellipse cx="385" cy="651" rx="290" ry="23" fill="#48ad68"/>
<ellipse cx="1900" cy="668" rx="345" ry="46" fill="#c3dcdf"/><ellipse cx="1900" cy="661" rx="332" ry="42" fill="#2f9159"/><ellipse cx="1900" cy="656" rx="304" ry="32" fill="#54bb72"/><path fill="#7fd08e" opacity=".55" d="M1640 645Q1900 612 2150 643Q1900 634 1640 645z"/>
<ellipse cx="${HX}" cy="${HY}" rx="17" ry="5.500" fill="#12382a"/>
<path fill="url(#candy)" d="M1956 455h8V656h-8z"/><circle cx="1960" cy="452" r="7" fill="#ffd257"/><path id="flag" fill="#d3202f"/>` +
    deer +
    santa +
    `<g transform="translate(${BX} 658)"><path fill="url(#candy)" d="M-5 0H5L2 12H-2z"/></g>
<ellipse id="bShadow" rx="10" ry="3" fill="#0b3524" opacity=".4"/><path id="trail" fill="none" stroke="#fff6e3" stroke-linecap="round" stroke-width="7" opacity=".7"/><path id="swish" fill="#fff" opacity="0"/>
<g clip-path="url(#cup)"><g id="ball"><circle r="9" fill="#fff"/><path fill="#b9cdd2" d="M9 0A9 9 0 0 1-6 6.700Q5 6 9 0z"/><path stroke="#b81d2c" stroke-width="2.200" d="M-4-3H4"/></g></g>` +
    elf +
    `<g id="conf"></g>`;
  $("L3").innerHTML =
    pine(-330, 900, 2.6, "#0f4a4d", "#0b393f") +
    pine(1240, 960, 2.7, "#0f4a4d", "#0b393f") +
    pine(2760, 930, 2.8, "#0f4a4d", "#0b393f");

  /* ---------- motion ---------- */
  // arm angle a and club angle c, in degrees from straight down; negative is the backswing side
  const ADDR = [4, 8],
    TOP = [-128, -222],
    END = [138, 232];
  const swing = (t) => {
    const w = 3 * S(t * 7) * ease(seg(t, 0.3, 0.6)) * (1 - seg(t, 1, 1.3));
    if (t < 1.3) return [ADDR[0] + w * 0.4, ADDR[1] + w * 2];
    if (t < 2.5) {
      const k = ease(seg(t, 1.3, 2.35));
      return [mix(ADDR[0], TOP[0], k), mix(ADDR[1], TOP[1], k)];
    }
    if (t < HIT) {
      const k = seg(t, 2.5, HIT);
      return [mix(TOP[0], ADDR[0], k ** 1.6), mix(TOP[1], ADDR[1], k ** 2.3)];
    }
    const k = out(seg(t, HIT, 3.3));
    return [mix(ADDR[0], END[0], k), mix(ADDR[1], END[1], k)];
  };
  const handAt = (a) => [88 * S(a * rad), -185 + 88 * C(a * rad)];
  const elbow = (x1, y1, x2, y2, L, dir) => {
    const dx = x2 - x1,
      dy = y2 - y1,
      d = Math.hypot(dx, dy) || 1,
      h = Math.sqrt(Math.max(0, L * L - (d * d) / 4));
    return [
      (x1 + x2) / 2 - (dy / d) * h * dir,
      (y1 + y2) / 2 + (dx / d) * h * dir,
    ];
  };
  const arm = (p, c, sx, sy, h, L, dir) => {
    const e = elbow(sx, sy, h[0], h[1], L, dir);
    $(p).setAttribute("d", `M${sx} ${sy}L${e}L${h}`);
    const k = 0.62;
    $(c).setAttribute(
      "d",
      `M${mix(e[0], h[0], k)} ${mix(e[1], h[1], k)}L${mix(e[0], h[0], k + 0.2)} ${mix(e[1], h[1], k + 0.2)}`,
    );
  };
  const tf = (i, v) => $(i).setAttribute("transform", v),
    at = (i, k, v) => $(i).setAttribute(k, String(v));
  const ballAt = (t) => {
    if (t < HIT) return [BX, BY];
    if (t < LAND) {
      const k = seg(t, HIT, LAND);
      return [mix(BX, 1700, k), mix(BY, 646, k) - 1720 * k * (1 - k)];
    }
    if (t < 5.85) {
      const k = seg(t, LAND, 5.85);
      return [mix(1700, 1782, k), 646 - 4 * 74 * k * (1 - k)];
    }
    if (t < 6.15) {
      const k = seg(t, 5.85, 6.15);
      return [mix(1782, 1816, k), 646 - 4 * 18 * k * (1 - k)];
    }
    if (t < 7.7) {
      const k = 1 - (1 - seg(t, 6.15, 7.7)) ** 2.1;
      return [mix(1816, 1943, k), 646];
    }
    if (t < DROP) return [1943 + 1.6 * S((t - 7.7) * 13), 646];
    const k = seg(t, DROP, DROP + 0.3);
    return [mix(1943, 1957, Math.min(1, k * 1.6)), 646 + 34 * k * k];
  };
  const shots = {
    tee: [430, 500, 600, 500],
    hole: [1965, 570, 430, 330],
    win: [375, 440, 640, 740],
    greet: [375, 395, 640, 870],
  };
  const cam = (t) => {
    const b = ballAt(t),
      fly = [b[0] + 40, Math.min(500, b[1] + 120), 760, 640];
    const m = (p, q, k) => p.map((v, i) => mix(v, q[i], k));
    let c = m(shots.tee, fly, ease(seg(t, HIT, 3.6)));
    c = m(c, shots.hole, ease(seg(t, 5, 6.9)));
    c = m(c, shots.win, ease(seg(t, 9.7, 10.6)));
    return m(c, shots.greet, ease(seg(t, 12.3, 13.1)));
  };
  const cols = ["#d3202f", "#ffd257", "#fff6e3", "#1f9a5c", "#ff8f6b"];
  const conf = Array.from({ length: 110 }, (_, i) => ({
    s: i < 50 ? 0 : 1,
    x: rnd() - 0.5,
    v: rnd(),
    r: rnd() * 360,
    w: rnd() * 600 - 300,
    p: rnd() * 6,
    c: cols[i % 5],
  }));
  $("conf").innerHTML = conf
    .map(
      (p) =>
        `<rect x="-5" y="-3" width="${p.s ? 11 : 8}" height="${p.s ? 7 : 5}" rx="1" fill="${p.c}"/>`,
    )
    .join("");
  const confEl = [...$("conf").children];
  const fl = Array.from({ length: 70 }, () => ({
    x: rnd(),
    y: rnd(),
    r: 1.2 + rnd() * 2.8,
    p: rnd() * 6,
  }));
  $("flakes").innerHTML = fl
    .map((f) => `<circle r="${f.r}" opacity="${0.45 + f.r / 8}"/>`)
    .join("");
  const flEl = [...$("flakes").children];
  $("smoke").innerHTML = "<circle/>".repeat(5);
  const smEl = [...$("smoke").children];

  const draw = (t, now) => {
    const W = innerWidth,
      H = innerHeight,
      [cx, cy, nw, nh] = cam(t),
      s = Math.min(W / nw, H / nh);
    const kick =
      8 * Math.exp(-Math.max(0, t - HIT) * 9) * (t > HIT ? 1 : 0) * S(t * 90);
    [0.25, 0.5, 1, 1.25].forEach((p, i) => {
      const z =
        i == 0
          ? mix(1.3, s, 0.35)
          : i == 1
            ? mix(1.3, s, 0.65)
            : s * (i == 3 ? 1.05 : 1);
      const wx =
          i < 2
            ? 1000 + (cx - 1000) * p
            : i == 3
              ? 1000 + (cx - 1000) * 1.15
              : cx,
        wy = i == 0 ? mix(480, cy, 0.35) : i == 1 ? mix(500, cy, 0.65) : cy;
      tf(
        "L" + i,
        `translate(${W / 2} ${H / 2 + kick})scale(${z})translate(${-wx} ${-wy})`,
      );
    });
    // Santa
    const win = t > 9.2,
      j = win ? Math.max(0, S((t - 9.2) * 6.2)) : 0,
      hop = win ? -52 * j : 0,
      [a, c] = swing(t),
      prep = ease(seg(t, 1.3, 2.35)) - ease(seg(t, 2.5, HIT)),
      fin = ease(seg(t, HIT, 3.3));
    let hA, hB, cang;
    if (win) {
      const q = S(t * 12.4) * 7;
      hA = [-98 - q * 0.6, -268 + q];
      hB = [98 + q * 0.6, -272 - q];
      cang = 168 + q * 2;
    } else {
      const h = handAt(a);
      hA = [h[0] + (a > 90 ? 3 : -3), h[1] + 9];
      hB = h;
      cang = c;
    }
    tf("santa", `translate(420 ${640 + hop})`);
    at("sShadow", "rx", 98 - 28 * j);
    const breathe = S(now * 2.4);
    tf("legs", `translate(${win ? 0 : -4 * prep + 4 * fin} 0)`);
    tf(
      "torso",
      `translate(${win ? 0 : -7 * prep + 9 * fin} ${breathe})rotate(${win ? 4 * S(t * 6.2) : -4 * prep + 5 * fin} 0 -90)`,
    );
    const sh = win ? 0 : -14 * prep + 14 * fin;
    arm(
      "armA",
      "cufA",
      -48 + sh,
      -184,
      hA,
      win ? 52 : 60,
      win ? 1 : a < -60 ? -1 : 1,
    );
    arm(
      "armB",
      "cufB",
      48 + sh,
      -184,
      hB,
      win ? 52 : 60,
      win ? -1 : a > 60 ? 1 : -1,
    );
    at("hA", "cx", hA[0]);
    at("hA", "cy", hA[1]);
    at("hB", "cx", hB[0]);
    at("hB", "cy", hB[1]);
    const back = !win && Math.abs(a) > 75;
    for (const [i, v] of [
      ["clubB", back],
      ["clubF", !back],
    ]) {
      $(i).style.display = v ? "" : "none";
      tf(i, `translate(${hB})rotate(${-cang})`);
    }
    tf(
      "head",
      `translate(${win ? 0 : 2 + 4 * fin} ${-226})rotate(${win ? 7 * S(t * 6.2) : 7 * (1 - fin) - 3 * prep})`,
    );
    tf("eyes", `translate(${win ? 0 : 3 + 3 * fin} ${win ? 0 : 3 - 5 * fin})`);
    at("mouth", "ry", win ? 12 : mix(4, 8, fin));
    tf(
      "hat",
      `rotate(${win ? -10 * S(t * 6.2 - 1) : 3 * breathe - 14 * prep + 16 * fin * Math.exp(-Math.max(0, t - 3))} 0 -36)`,
    );
    // club-head swish
    if (t > 2.5 && t < 3.05) {
      const o = [],
        n = [];
      for (let i = 0; i <= 14; i++) {
        const u = swing(t - i * 0.0085),
          h = handAt(u[0]);
        const q = (r) => [
          420 + h[0] + r * S(u[1] * rad),
          640 + h[1] + r * C(u[1] * rad),
        ];
        o.push(q(120));
        n.unshift(q(120 - 46 * (1 - i / 14)));
      }
      at(
        "swish",
        "d",
        "M" +
          o
            .concat(n)
            .map((p) => p.map((v) => v.toFixed(1)))
            .join("L") +
          "z",
      );
      at("swish", "opacity", 0.6 * (1 - seg(t, 2.85, 3.05)));
    } else at("swish", "opacity", 0);
    tf(
      "deerHead",
      `rotate(${win ? 9 * S(t * 12.4) : 2 * S(now * 1.6) - 9 * fin} 66 -190)`,
    );
    // ball
    const b = ballAt(t),
      gone = t > DROP + 0.3;
    $("ball").style.display = gone ? "none" : "";
    tf(
      "ball",
      `translate(${b})rotate(${t < HIT ? 0 : t < 6.15 ? t * 900 : (b[0] - 1816) * 6.4})`,
    );
    const gy = b[0] > 1580 || b[0] < 700 ? 655 : ground(b[0]) + 8;
    at("bShadow", "cx", b[0]);
    at("bShadow", "cy", t < HIT ? 670 : gy);
    at(
      "bShadow",
      "opacity",
      t > DROP - 0.02 ? 0 : 0.4 * (1 - cl((gy - b[1]) / 420)),
    );
    if (t > HIT && t < 5.6) {
      let d = "";
      for (let i = 0; i < 12; i++) {
        const p = ballAt(Math.max(HIT, t - i * 0.022));
        d += (i ? "L" : "M") + p.map((v) => v.toFixed(1));
      }
      at("trail", "d", d);
      at("trail", "opacity", 0.65 * (1 - seg(t, 5.3, 5.6)));
    } else at("trail", "opacity", 0);
    // flag, elf
    const f = (q) => 7 * S(now * 5 - q * 2.2) * q;
    at(
      "flag",
      "d",
      `M1964 462Q2000 ${462 + f(0.6)} 2050 ${488 + f(1)}Q2000 ${508 + f(0.6)} 1964 520z`,
    );
    const cheer = t > DROP + 0.15,
      ej = cheer ? Math.max(0, S((t - DROP) * 9)) * 40 : 0,
      lean = ease(seg(t, 6.2, 7.6)) * (cheer ? 0 : 1);
    tf("elf", `translate(2100 ${646 - ej})scale(1.05)rotate(${-13 * lean})`);
    tf("elfHead", `rotate(${-6 * lean} 0 -84)`);
    at("elfMouth", "ry", cheer ? 8 : 2.5 + 3 * lean);
    const eh = cheer
      ? [
          [-40, -128],
          [40, -128],
        ]
      : [
          [-mix(26, 12, lean), -mix(48, 74, lean)],
          [mix(26, 12, lean), -mix(48, 74, lean)],
        ];
    at("eA", "d", `M-14-78L${cheer ? -36 : -32} ${cheer ? -92 : -62}L${eh[0]}`);
    at("eB", "d", `M14-78L${cheer ? 36 : 32} ${cheer ? -92 : -62}L${eh[1]}`);
    // confetti: burst from the cup, then a shower over Santa
    conf.forEach((p, i) => {
      const e = confEl[i],
        k = p.s
          ? t - 9.9 - p.v * 3.4 < 0
            ? -1
            : (t - 9.9 - p.v * 3.4) % 3.4
          : t - DROP - 0.25;
      if (k < 0 || t < DROP) {
        e.style.display = "none";
        return;
      }
      e.style.display = "";
      const x = p.s
          ? 400 + p.x * 900 + 22 * S(k * 3 + p.p)
          : HX + p.x * 330 * out(cl(k / 1.4)),
        y = p.s
          ? -60 + k * (190 + p.v * 90)
          : HY - (260 + p.v * 260) * k + 330 * k * k;
      if ((!p.s && y > HY + 4) || (p.s && y > 668)) {
        e.style.display = "none";
        return;
      }
      e.setAttribute(
        "transform",
        `translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${(p.r + p.w * k).toFixed(0)})scale(1 ${(0.35 + 0.65 * Math.abs(S(k * 6 + p.p))).toFixed(2)})`,
      );
    });
    smEl.forEach((e, i) => {
      const k = (now * 0.16 + i / 5) % 1;
      e.setAttribute("cx", String(57 + k * 46 + 6 * S(k * 7)));
      e.setAttribute("cy", String(-180 - k * 130));
      e.setAttribute("r", String(7 + k * 20));
      e.setAttribute("opacity", String(0.6 * (1 - k)));
    });
    flEl.forEach((e, i) => {
      const p = fl[i];
      e.setAttribute(
        "cx",
        (
          (((p.x * W + 14 * S(now + p.p) - cx * s * 0.12 * p.r) % W) + W) %
          W
        ).toFixed(1),
      );
      e.setAttribute(
        "cy",
        (((p.y * H + now * (18 + p.r * 16)) % (H + 10)) - 5).toFixed(1),
      );
    });
    // lettering and the cartoon iris between loops
    const k = seg(t, 10.2, 10.65),
      pop = k ? 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 : 0;
    $("shout").style.opacity = String(k * (1 - seg(t, 12.3, 12.6)));
    $("shout").style.transform = `rotate(-3deg) scale(${pop})`;
    const gk = ease(seg(t, 12.8, 13.4));
    $("greet").style.opacity = String(gk * (1 - seg(t, 18.2, 18.5)));
    $("greet").style.transform = `translateY(${(1 - gk) * -24}px)`;
    const R = Math.hypot(W, H) * 0.75,
      r = R * Math.min(ease(seg(t, 0, 0.7)), ease(1 - seg(t, 18.2, 18.95)));
    at(
      "iris",
      "d",
      r > R * 0.99
        ? ""
        : `M0 0H${W}V${H}H0zM${W / 2 - r} ${H * 0.6}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`,
    );
  };
  let t = 0.55,
    now = 0,
    last = 0,
    frame = 0,
    play = !matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (!play) t = 14.6; // reduced motion opens on a still of the greeting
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
