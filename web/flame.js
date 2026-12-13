const METAL = {
  steel: ["#202433", "#42495f", "#626f8c", "#9eaac2", "#d3dbeb"],
  copper: ["#29202b", "#644252", "#9d625b", "#db907a", "#ffc6a3"],
  violet: ["#252034", "#57446e", "#8567a7", "#b999d7", "#e8cefa"],
  gold: ["#2b2431", "#6a514b", "#a87d5c", "#dcb77b", "#ffe2ac"],
  immortal: ["#1d2534", "#36556d", "#468799", "#84cbd0", "#defff0"]
};

const HEAT = {
  spark: ["#a75849", "#df8b58", "#ffdb9d"],
  warm: ["#ab5142", "#ef8450", "#ffd490"],
  blazing: ["#aa3f4a", "#ef7851", "#ffce8f"],
  legendary: ["#bd7951", "#f4b35b", "#fff0a2"],
  immortal: ["#7955a2", "#cf85de", "#ffcaec"]
};

const SHORT_FLAME = [
  "....a..",
  "...aa..",
  "...aba.",
  "..abba.",
  "a.abbaa",
  "aaabbba",
  "abbcbba",
  "abcbbba",
  ".abbaa.",
  "..aa..."
];

const HIGH_FLAME = [
  ".....a.....",
  ".....aa....",
  "....aba....",
  "....ab.....",
  "...abba....",
  "...abbba...",
  "..abbbbaa..",
  "a.abbbba...",
  "aaabbcba.a.",
  "aabbcbba.aa",
  "aabbcbbaaab",
  ".abbcbbbaaa",
  "..abccbbbaa",
  "..abbcbbaa.",
  "...abbaaa..",
  "...aaaa...."
];

const PLATE = [
  "..ooooo....",
  ".osssmmood.",
  "oslllmmmddo",
  "olmmmmmmddo",
  "olmmmmmmddo",
  "olmmssmmddo",
  "olmmmdmmddo",
  "olmmmdmmddo",
  "olmmmdmmddo",
  "olmmmmmmddo",
  "olmmmmmmddo",
  "olmdddddddo",
  ".oddddddod.",
  "..ooooooo.."
];

function paint(ctx, rows, shades, x, y, mirror = false) {
  rows.forEach((row, current) => {
    [...row].forEach((key, column) => {
      const color = shades[key];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x + (mirror ? row.length - 1 - column : column), y + current, 1, 1);
    });
  });
}

function embers(ctx, color, pixels) {
  ctx.fillStyle = color;
  for (const [x, y, size = 1] of pixels) ctx.fillRect(x, y, size, size);
}

function star(ctx, color, x, y) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 1, y, 3, 1);
  ctx.fillRect(x, y - 2, 1, 5);
}

function drawHeat(ctx, stage) {
  const [outer, inner, core] = HEAT[stage] ?? HEAT.spark;
  const shades = {a: outer, b: inner, c: core};

  if (stage === "spark") {
    embers(ctx, outer, [[12, 24], [30, 26], [39, 22]]);
    star(ctx, core, 18, 22);
    return;
  }

  if (stage === "warm") {
    paint(ctx, SHORT_FLAME, shades, 8, 20);
    paint(ctx, SHORT_FLAME, shades, 31, 19, true);
    embers(ctx, core, [[16, 21], [32, 16], [40, 19]]);
    return;
  }

  if (stage === "legendary" || stage === "immortal") {
    const aura = stage === "immortal" ? "#86b9d7" : "#bc9864";
    embers(ctx, aura, [[5, 22], [8, 18], [11, 15], [15, 12], [19, 11], [26, 11], [32, 12], [36, 15], [40, 18], [43, 22], [44, 33], [42, 38], [39, 41], [35, 43], [30, 44], [17, 44], [12, 43], [8, 41], [5, 38], [3, 33]]);
    star(ctx, core, 9, 10);
    star(ctx, core, 40, 12);
  }

  paint(ctx, HIGH_FLAME, shades, 7, 16);
  paint(ctx, HIGH_FLAME, shades, 18, stage === "blazing" ? 13 : 9, true);
  paint(ctx, HIGH_FLAME, shades, 30, 14);
  embers(ctx, inner, [[8, 16], [13, 10], [16, 16], [24, 7], [30, 10], [39, 17], [41, 23]]);
  embers(ctx, core, [[15, 17], [21, 14], [33, 13], [38, 16]]);
  if (stage === "immortal") {
    star(ctx, "#d0f6f8", 24, 5);
    embers(ctx, "#86b9d7", [[12, 7], [4, 25], [43, 24], [25, 43, 2], [37, 8]]);
  }
}

export function drawFlame(canvas, {stage = "spark", style = "steel"} = {}) {
  if (canvas.width !== 48) canvas.width = 48;
  if (canvas.height !== 48) canvas.height = 48;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 48, 48);
  ctx.imageSmoothingEnabled = false;
  drawHeat(ctx, Object.hasOwn(HEAT, stage) ? stage : "spark");

  const [outline, dark, mid, light, shine] = METAL[Object.hasOwn(METAL, style) ? style : "steel"];
  ctx.fillStyle = outline;
  ctx.fillRect(11, 29, 26, 9);
  ctx.fillStyle = dark;
  ctx.fillRect(12, 30, 24, 7);
  ctx.fillStyle = mid;
  ctx.fillRect(13, 30, 22, 3);
  ctx.fillStyle = light;
  ctx.fillRect(17, 30, 14, 1);
  embers(ctx, outline, [[20, 33], [23, 33], [26, 33], [29, 33]]);
  const plates = {o: outline, d: dark, m: mid, l: light, s: shine};
  paint(ctx, PLATE, plates, 5, 25);
  paint(ctx, PLATE, plates, 32, 25, true);
}
