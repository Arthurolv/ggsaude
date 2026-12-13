const METAL = {
  steel: ["#242027", "#514a50", "#837d83", "#b7b1ab", "#e5ded0"],
  copper: ["#2b2124", "#64414a", "#a06857", "#db9270", "#ffd3a1"],
  violet: ["#281f34", "#594775", "#8b73ac", "#c1a2e0", "#f0d8ff"],
  gold: ["#312526", "#765846", "#af8656", "#e0bd81", "#fff0ba"],
  immortal: ["#222834", "#36546b", "#54899d", "#93c9d0", "#e6ffe9"],
  moonsteel: ["#222b35", "#465b76", "#788ca8", "#b3d1df", "#ecfffd"],
  obsidian: ["#211a24", "#3f3547", "#635571", "#ad7f99", "#f2bbcc"]
};

const gildedIron = ["#302523", "#756050", "#9d8b71", "#ddc6a6", "#fff1cb"];

const TEMPER = {
  spark: ["#514039", "#785f43", "#b99a6d"],
  warm: ["#673b33", "#b56843", "#ffc188"],
  blazing: ["#8c3840", "#ed7544", "#ffd18a"],
  legendary: ["#825039", "#c89253", "#ffe6a1"],
  immortal: ["#543c79", "#a581cb", "#eecef8"]
};

const FLAME = [
  "....a....",
  "....aa...",
  "...aba...",
  "...ab....",
  "..abb....",
  "..abbaa..",
  ".abbcba..",
  "aabbcba.a",
  "aabccbaba",
  "abccbbbaa",
  ".abcbbaa.",
  "..abbaaa.",
  "...aaaa.."
];

const RUNE = [
  "..a..",
  ".aba.",
  "abcba",
  ".aba.",
  "..a.."
];

function sprite(ctx, rows, colors, x, y, mirror = false) {
  rows.forEach((row, current) => {
    [...row].forEach((symbol, column) => {
      if (!colors[symbol]) return;
      ctx.fillStyle = colors[symbol];
      ctx.fillRect(x + (mirror ? row.length - 1 - column : column), y + current, 1, 1);
    });
  });
}

function pixels(ctx, color, points) {
  ctx.fillStyle = color;
  for (const [x, y, size = 1] of points) ctx.fillRect(x, y, size, size);
}

function drawAura(ctx, stage, [shade, ember, light]) {
  if (stage === "spark") return;

  if (stage === "warm") {
    pixels(ctx, ember, [[26, 15], [31, 25], [39, 16], [41, 6]]);
    pixels(ctx, light, [[29, 12], [37, 20]]);
    return;
  }

  if (stage === "legendary" || stage === "immortal") {
    const orbit = stage === "legendary" ? "#b08a57" : "#6a8db4";
    pixels(ctx, orbit, [[6, 31], [7, 26], [9, 22], [12, 19], [16, 16], [20, 13], [26, 10], [32, 8], [38, 7], [44, 9], [45, 17], [43, 22], [39, 27], [36, 31], [31, 35], [26, 39], [21, 41], [16, 42], [11, 42], [7, 39]]);
    const rune = {a: orbit, b: ember, c: light};
    sprite(ctx, RUNE, rune, 9, 13);
    sprite(ctx, RUNE, rune, 34, 31);
    if (stage === "immortal") {
      sprite(ctx, RUNE, {a:"#4e85a1", b:"#9fd6e7", c:"#efffff"}, 42, 2);
      pixels(ctx, "#b0e1dd", [[4, 20], [25, 7], [29, 4], [43, 28], [3, 36]]);
    }
  }

  const flame = {a: shade, b: ember, c: light};
  sprite(ctx, FLAME, flame, 12, 19);
  sprite(ctx, FLAME, flame, 19, 13, true);
  sprite(ctx, FLAME, flame, 24, 9);
  sprite(ctx, FLAME, flame, 33, 4, true);
  pixels(ctx, ember, [[13, 20], [17, 13], [24, 7], [31, 10], [41, 17]]);
  pixels(ctx, light, [[14, 17], [20, 15], [34, 7]]);
}

function drawBlade(ctx, [edge, shadow, middle, bevel, shine]) {
  const tipWidth = [0, 1, 1, 2];
  for (let step = 0; step <= 23; step++) {
    const x = 42 - step;
    const y = 5 + step;
    const width = tipWidth[step] ?? 3;
    ctx.fillStyle = edge;
    ctx.fillRect(x - width, y, 2 * width + 1, 1);

    if (width >= 2) {
      ctx.fillStyle = bevel;
      ctx.fillRect(x - width + 1, y, width, 1);
      ctx.fillStyle = middle;
      ctx.fillRect(x + 1, y, width - 1, 1);
      ctx.fillStyle = shadow;
      ctx.fillRect(x, y, 1, 1);
      if (step % 6 < 4) {
        ctx.fillStyle = shine;
        ctx.fillRect(x - width + 1, y, 1, 1);
      }
    }
  }
  pixels(ctx, bevel, [[42, 5], [40, 7], [39, 8]]);
}

function drawHilt(ctx, [edge], [shade, gold, bright]) {
  for (let step = 0; step <= 10; step++) {
    const x = 18 - step;
    const y = 29 + step;
    ctx.fillStyle = edge;
    ctx.fillRect(x - 2, y, 5, 1);
    ctx.fillStyle = step % 3 === 0 ? gold : shade;
    ctx.fillRect(x - 1, y, 3, 1);
  }

  for (let step = 0; step <= 11; step++) {
    const x = 13 + step;
    const y = 24 + step;
    ctx.fillStyle = edge;
    ctx.fillRect(x - 2, y, 5, 1);
    ctx.fillStyle = gold;
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillStyle = bright;
    ctx.fillRect(x - 1, y, 1, 1);
  }

  const facets = {a: edge, b: gold, c: bright};
  sprite(ctx, RUNE, facets, 6, 37);
  sprite(ctx, RUNE, facets, 15, 27);
  pixels(ctx, bright, [[12, 22], [25, 35]]);
}

export function drawFlame(canvas, {stage = "spark", style = "steel"} = {}) {
  if (canvas.width !== 48) canvas.width = 48;
  if (canvas.height !== 48) canvas.height = 48;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  stage = Object.hasOwn(TEMPER, stage) ? stage : "spark";
  const metal = METAL[Object.hasOwn(METAL, style) ? style : "steel"];
  const blade = style === "steel" && stage === "legendary" ? gildedIron : metal;

  ctx.clearRect(0, 0, 48, 48);
  ctx.imageSmoothingEnabled = false;
  drawAura(ctx, stage, TEMPER[stage]);
  drawBlade(ctx, blade);
  drawHilt(ctx, blade, TEMPER[stage]);
}
