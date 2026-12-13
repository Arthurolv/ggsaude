import { cosmeticById } from "./wardrobe.js";

const outline = "#171225";
const skinColors = {
  porcelain: ["#91505b", "#d58d82", "#f5bda2", "#ffdbc0"],
  honey: ["#874555", "#b66b5b", "#da956e", "#f5b485"],
  umber: ["#683347", "#965049", "#ba755b", "#e69673"],
  deep: ["#51273e", "#784046", "#a45c50", "#d08061"],
};
const hairColors = {
  ink: ["#1d192e", "#35304b", "#5b5474"],
  brown: ["#362237", "#67423d", "#9c6751"],
  copper: ["#522b3d", "#994839", "#db7950"],
  silver: ["#42405d", "#8a89a8", "#c6c5db"],
};
const plainShirt = { style: "tee", colors: ["#4c3c73", "#8775bd", "#beb1ea"] };
const plainShoes = { style: "sneakers", colors: ["#55516d", "#aaa3bd", "#f0ecf5"] };

function paint(ctx, color, rectangles) {
  ctx.fillStyle = color;
  for (const [x, y, width, height] of rectangles) ctx.fillRect(x, y, width, height);
}

function canvasContext(canvas, width, height) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.imageSmoothingEnabled = false;
  return ctx;
}

function legs(ctx) {
  paint(ctx, outline, [[14, 38, 20, 6], [13, 43, 11, 9], [25, 43, 10, 9]]);
  paint(ctx, "#563d63", [[15, 39, 17, 5], [14, 44, 8, 7], [26, 44, 8, 7]]);
  paint(ctx, "#735a7b", [[15, 40, 5, 7], [15, 47, 3, 2], [27, 44, 4, 5]]);
  paint(ctx, "#9384a4", [[15, 43, 2, 5], [27, 46, 2, 2]]);
  paint(ctx, "#3d2b52", [[20, 46, 2, 4], [31, 48, 3, 3]]);
}

function shoes(ctx, item) {
  const [dark, mid, light] = item.colors;
  const boots = item.style === "boots";
  if (boots) {
    paint(ctx, outline, [[13, 46, 11, 8], [25, 46, 11, 8]]);
    paint(ctx, dark, [[14, 47, 9, 6], [26, 47, 9, 6]]);
    paint(ctx, mid, [[14, 47, 6, 3], [26, 47, 6, 3]]);
    paint(ctx, light, [[15, 48, 4, 1], [27, 48, 4, 1]]);
  }
  paint(ctx, outline, [[12, 50, 11, 4], [10, 52, 14, 4], [26, 50, 9, 4], [25, 52, 13, 4]]);
  paint(ctx, dark, [[11, 53, 12, 2], [26, 53, 11, 2]]);
  paint(ctx, mid, [[13, 51, 9, 3], [28, 51, 6, 3], [34, 52, 2, 2]]);
  paint(ctx, light, [[13, 52, 4, 2], [16, 51, 3, 1], [28, 51, 3, 1], [30, 52, 4, 1]]);
  paint(ctx, "#dcd3ec", [[11, 54, 8, 1], [26, 54, 10, 1]]);
  if (boots) paint(ctx, "#85739a", [[11, 54, 11, 1], [26, 54, 11, 1]]);
}

function torso(ctx, item, skin) {
  const [dark, mid, light] = item.colors;
  const [deepSkin, shadowSkin, baseSkin, lightSkin] = skin;
  const shortSleeves = item.style === "tee";
  paint(ctx, outline, [[15, 25, 18, 3], [11, 27, 26, 10], [9, 31, 6, 13], [34, 31, 6, 12], [13, 35, 22, 8]]);
  paint(ctx, dark, [[15, 26, 17, 3], [12, 28, 23, 8], [14, 36, 20, 6], [10, 32, 3, shortSleeves ? 4 : 8], [35, 32, 4, shortSleeves ? 4 : 7]]);
  paint(ctx, mid, [[15, 27, 14, 13], [13, 28, 3, 7], [29, 29, 4, 10], [12, 31, 2, shortSleeves ? 4 : 9], [34, 31, 3, shortSleeves ? 5 : 8]]);
  paint(ctx, light, [[14, 28, 5, 2], [13, 30, 2, 3], [15, 34, 2, 5], [15, 40, 14, 1]]);
  paint(ctx, deepSkin, [[10, shortSleeves ? 36 : 40, 4, shortSleeves ? 7 : 3], [35, shortSleeves ? 36 : 39, 4, shortSleeves ? 6 : 3]]);
  paint(ctx, shadowSkin, [[10, shortSleeves ? 36 : 40, 3, shortSleeves ? 6 : 2], [35, shortSleeves ? 36 : 39, 3, shortSleeves ? 5 : 2]]);
  paint(ctx, baseSkin, [[10, shortSleeves ? 37 : 40, 2, shortSleeves ? 5 : 2], [35, shortSleeves ? 37 : 39, 2, shortSleeves ? 3 : 2]]);
  paint(ctx, lightSkin, [[10, 40, 1, 1]]);
  if (item.style === "armor") {
    paint(ctx, outline, [[7, 29, 9, 7], [33, 28, 9, 7], [14, 34, 21, 10]]);
    paint(ctx, dark, [[8, 30, 8, 5], [33, 29, 8, 5], [15, 34, 19, 9]]);
    paint(ctx, mid, [[10, 29, 6, 3], [34, 28, 6, 3], [16, 30, 17, 7], [16, 38, 17, 2], [17, 41, 15, 1]]);
    paint(ctx, light, [[11, 29, 4, 1], [35, 28, 4, 1], [17, 30, 5, 1], [16, 33, 1, 3], [30, 32, 2, 1], [18, 38, 13, 1]]);
    paint(ctx, "#e0b775", [[23, 32, 3, 1], [24, 33, 1, 2], [23, 41, 4, 2]]);
  } else if (item.style === "hoodie") {
    paint(ctx, dark, [[17, 27, 4, 2], [27, 27, 5, 2], [19, 29, 10, 2], [19, 36, 10, 4]]);
    paint(ctx, light, [[19, 29, 1, 5], [28, 29, 1, 4], [20, 38, 8, 1]]);
    paint(ctx, mid, [[21, 37, 6, 1]]);
  } else if (item.style === "jacket") {
    paint(ctx, light, [[17, 27, 3, 2], [28, 27, 3, 2], [14, 35, 5, 1], [29, 35, 4, 1], [24, 29, 1, 10]]);
    paint(ctx, dark, [[21, 28, 3, 12], [25, 30, 1, 10], [12, 38, 2, 2], [34, 38, 3, 1]]);
    paint(ctx, "#eeebff", [[24, 32, 1, 2]]);
  } else {
    paint(ctx, dark, [[18, 27, 11, 2], [21, 29, 6, 1]]);
    paint(ctx, light, [[27, 32, 3, 1], [27, 33, 1, 2]]);
  }
}

function face(ctx, skin) {
  const [dark, shadow, base, light] = skin;
  paint(ctx, outline, [[14, 6, 20, 3], [11, 9, 25, 13], [9, 16, 4, 6], [34, 15, 4, 7], [13, 22, 22, 3], [17, 25, 14, 3]]);
  paint(ctx, dark, [[21, 23, 8, 5], [12, 12, 23, 10], [10, 17, 4, 4], [34, 16, 3, 5], [14, 22, 20, 2], [17, 24, 15, 2]]);
  paint(ctx, shadow, [[13, 13, 21, 9], [15, 21, 18, 3], [18, 24, 13, 1], [22, 25, 6, 2], [11, 17, 3, 3], [34, 17, 2, 2]]);
  paint(ctx, base, [[15, 13, 17, 9], [15, 17, 4, 4], [18, 22, 13, 1], [19, 23, 11, 1]]);
  paint(ctx, light, [[15, 13, 10, 2], [15, 15, 5, 2], [21, 15, 3, 1], [24, 19, 2, 2], [16, 19, 3, 1], [28, 20, 3, 1]]);
  paint(ctx, "#673e54", [[18, 16, 3, 1], [27, 16, 3, 1]]);
  paint(ctx, "#2c2138", [[19, 17, 2, 2], [28, 17, 2, 2]]);
  paint(ctx, "#f4e6e3", [[19, 17, 1, 1], [28, 17, 1, 1]]);
  paint(ctx, dark, [[22, 22, 1, 1], [23, 23, 3, 1], [26, 22, 1, 1]]);
}

function coiffure(ctx, style, colors) {
  const [dark, mid, light] = colors;
  if (style === "bun") {
    paint(ctx, outline, [[22, 0, 7, 2], [20, 2, 11, 4], [14, 5, 20, 3], [11, 8, 25, 9], [12, 17, 4, 4], [33, 16, 3, 5]]);
    paint(ctx, dark, [[22, 1, 7, 4], [21, 3, 9, 3], [14, 7, 19, 5], [12, 10, 23, 6], [13, 16, 3, 4], [33, 14, 2, 6]]);
    paint(ctx, mid, [[22, 2, 6, 2], [15, 8, 17, 3], [13, 10, 9, 4], [27, 11, 6, 3], [13, 15, 2, 3]]);
    paint(ctx, light, [[23, 2, 3, 1], [17, 8, 11, 1], [14, 11, 5, 1]]);
  } else if (style === "crop") {
    paint(ctx, outline, [[14, 7, 19, 2], [11, 9, 25, 6], [11, 15, 5, 4], [32, 15, 4, 4]]);
    paint(ctx, dark, [[15, 8, 17, 3], [12, 10, 23, 4], [12, 14, 3, 4], [33, 14, 2, 4]]);
    paint(ctx, mid, [[15, 9, 15, 2], [13, 11, 19, 2], [13, 13, 2, 2], [32, 12, 2, 2]]);
    paint(ctx, light, [[16, 9, 8, 1], [15, 11, 3, 1], [23, 11, 5, 1]]);
  } else {
    paint(ctx, outline, [[15, 4, 13, 2], [13, 6, 19, 2], [11, 8, 23, 3], [10, 11, 26, 4], [11, 15, 6, 4], [29, 14, 7, 5]]);
    paint(ctx, dark, [[16, 5, 11, 2], [14, 7, 17, 2], [12, 9, 21, 3], [11, 12, 24, 3], [12, 15, 4, 3], [30, 14, 5, 4]]);
    paint(ctx, mid, [[16, 6, 9, 2], [14, 8, 17, 2], [13, 10, 19, 2], [12, 12, 14, 2], [14, 14, 4, 2], [29, 12, 5, 3]]);
    paint(ctx, light, [[16, 7, 8, 1], [14, 9, 8, 1], [15, 11, 5, 1], [24, 9, 4, 1], [29, 11, 2, 1]]);
    paint(ctx, dark, [[22, 11, 5, 1], [19, 13, 4, 1], [28, 13, 3, 1]]);
  }
}

function headgear(ctx, item) {
  const [dark, mid, light] = item.colors;
  if (item.style === "helm") {
    paint(ctx, outline, [[16, 4, 15, 3], [12, 6, 22, 5], [9, 10, 29, 10], [12, 20, 23, 5], [19, 25, 11, 2]]);
    paint(ctx, dark, [[16, 5, 14, 4], [12, 8, 22, 4], [10, 11, 27, 8], [13, 19, 21, 5], [19, 24, 11, 2]]);
    paint(ctx, mid, [[14, 8, 17, 5], [12, 11, 22, 4], [14, 19, 19, 3], [20, 23, 9, 2]]);
    paint(ctx, light, [[17, 6, 9, 2], [14, 9, 8, 1], [12, 12, 20, 1], [14, 19, 5, 1], [16, 21, 8, 1], [23, 12, 2, 9]]);
    paint(ctx, outline, [[15, 15, 7, 3], [26, 15, 7, 3], [19, 21, 1, 2], [23, 22, 1, 2], [27, 21, 1, 2]]);
  } else if (item.style === "headphones") {
    paint(ctx, outline, [[15, 3, 17, 2], [12, 5, 4, 3], [31, 5, 4, 3], [9, 8, 5, 11], [33, 8, 5, 11], [7, 15, 8, 8], [32, 15, 8, 8]]);
    paint(ctx, dark, [[15, 4, 17, 2], [12, 6, 4, 2], [31, 6, 3, 2], [10, 8, 3, 11], [34, 8, 3, 11], [8, 15, 6, 7], [33, 15, 6, 7]]);
    paint(ctx, mid, [[15, 4, 16, 1], [12, 6, 3, 1], [10, 8, 2, 8], [35, 9, 2, 8], [8, 16, 4, 5], [35, 16, 4, 5]]);
    paint(ctx, light, [[15, 4, 8, 1], [10, 9, 1, 6], [9, 17, 2, 3], [36, 17, 2, 3]]);
  } else if (item.style === "cap") {
    paint(ctx, outline, [[16, 3, 14, 2], [12, 5, 21, 4], [10, 9, 26, 5], [26, 12, 14, 3]]);
    paint(ctx, dark, [[16, 4, 13, 2], [13, 6, 19, 4], [11, 10, 24, 3], [27, 13, 12, 1]]);
    paint(ctx, mid, [[16, 5, 12, 2], [13, 7, 18, 3], [12, 10, 20, 2], [28, 12, 9, 1]]);
    paint(ctx, light, [[17, 6, 9, 1], [16, 8, 3, 2], [20, 8, 2, 1], [27, 12, 6, 1]]);
  } else {
    paint(ctx, outline, [[12, 15, 24, 2], [13, 17, 10, 5], [25, 17, 10, 5], [21, 16, 6, 4]]);
    paint(ctx, dark, [[12, 16, 24, 1], [14, 17, 8, 4], [26, 17, 8, 4], [22, 17, 4, 2]]);
    paint(ctx, mid, [[15, 17, 6, 3], [27, 17, 6, 3], [22, 17, 4, 1]]);
    paint(ctx, light, [[15, 17, 3, 1], [16, 18, 3, 1], [27, 17, 3, 1], [28, 18, 3, 1]]);
  }
}

function shield(ctx, colors, x, y) {
  const [dark, mid, light] = colors;
  const layers = [
    [outline, [[3, 0, 15, 2], [1, 2, 19, 9], [2, 11, 17, 5], [4, 16, 13, 3], [7, 19, 7, 2], [10, 21, 1, 1]]],
    [dark, [[3, 1, 15, 2], [2, 3, 17, 8], [3, 11, 15, 5], [5, 16, 11, 3], [8, 19, 5, 1]]],
    [mid, [[4, 3, 13, 8], [5, 11, 11, 4], [7, 15, 8, 3], [9, 18, 3, 1]]],
    [light, [[3, 2, 14, 1], [3, 4, 1, 7], [4, 11, 1, 4], [6, 15, 1, 2], [8, 17, 4, 1]]],
    ["#d8af72", [[9, 6, 3, 7], [7, 8, 7, 2], [10, 12, 1, 2]]]
  ];
  for (const [color, rectangles] of layers) {
    paint(ctx, color, rectangles.map(([left, top, width, height]) => [left + x, top + y, width, height]));
  }
}

export function drawAvatar(canvas, { appearance, equipment }) {
  const ctx = canvasContext(canvas, 48, 58);
  if (!ctx) return;
  const skin = skinColors[appearance.skin] ?? skinColors.honey;
  const hair = hairColors[appearance.hairColor] ?? hairColors.ink;
  const top = cosmeticById(equipment.top) ?? plainShirt;
  const feet = cosmeticById(equipment.feet) ?? plainShoes;
  const head = equipment.head ? cosmeticById(equipment.head) : null;
  paint(ctx, "#18132599", [[10, 54, 29, 3], [7, 55, 34, 1], [13, 57, 23, 1]]);
  legs(ctx);
  shoes(ctx, feet);
  torso(ctx, top, skin);
  face(ctx, skin);
  coiffure(ctx, appearance.hair, hair);
  if (head?.style === "shield") shield(ctx, head.colors, 1, 29);
  else if (head) headgear(ctx, head);
}

function headIcon(ctx, style, colors) {
  const [dark, mid, light] = colors;
  if (style === "helm") {
    paint(ctx, outline, [[7, 3, 10, 3], [4, 5, 16, 4], [2, 8, 20, 9], [4, 17, 16, 3], [8, 20, 9, 2]]);
    paint(ctx, dark, [[7, 4, 10, 3], [5, 6, 14, 5], [3, 9, 18, 7], [5, 16, 14, 3], [8, 19, 9, 2]]);
    paint(ctx, mid, [[6, 7, 12, 4], [5, 10, 14, 4], [6, 16, 13, 2], [9, 18, 7, 2]]);
    paint(ctx, light, [[8, 5, 7, 1], [6, 8, 6, 1], [5, 10, 12, 1], [11, 10, 2, 8], [6, 16, 4, 1]]);
    paint(ctx, outline, [[6, 12, 4, 2], [14, 12, 4, 2], [9, 17, 1, 2], [14, 17, 1, 2]]);
  } else if (style === "headphones") {
    paint(ctx, outline, [[7, 3, 10, 2], [4, 5, 4, 4], [16, 5, 4, 4], [3, 8, 3, 9], [18, 8, 3, 9], [2, 13, 7, 8], [15, 13, 7, 8]]);
    paint(ctx, dark, [[7, 4, 10, 2], [5, 6, 3, 3], [16, 6, 3, 3], [4, 8, 2, 8], [18, 8, 2, 8], [3, 14, 5, 6], [16, 14, 5, 6]]);
    paint(ctx, mid, [[7, 4, 10, 1], [5, 6, 2, 1], [4, 9, 1, 5], [3, 14, 3, 5], [18, 14, 3, 5]]);
    paint(ctx, light, [[8, 4, 5, 1], [4, 15, 2, 3], [19, 15, 1, 3]]);
  } else if (style === "cap") {
    paint(ctx, outline, [[7, 5, 9, 2], [5, 7, 13, 2], [3, 9, 17, 7], [10, 14, 13, 4]]);
    paint(ctx, dark, [[7, 6, 9, 2], [6, 8, 11, 2], [4, 10, 15, 5], [10, 15, 12, 2]]);
    paint(ctx, mid, [[7, 7, 8, 2], [6, 9, 11, 4], [5, 12, 13, 2], [12, 15, 9, 1]]);
    paint(ctx, light, [[7, 9, 3, 1], [8, 10, 2, 2], [13, 14, 4, 1]]);
  } else {
    paint(ctx, outline, [[2, 8, 20, 3], [3, 11, 8, 7], [13, 11, 8, 7], [10, 10, 4, 4]]);
    paint(ctx, dark, [[3, 9, 18, 2], [4, 11, 6, 6], [14, 11, 6, 6], [10, 11, 4, 2]]);
    paint(ctx, mid, [[5, 11, 5, 5], [14, 11, 5, 5]]);
    paint(ctx, light, [[5, 11, 3, 1], [6, 12, 3, 1], [14, 11, 3, 1], [15, 12, 3, 1]]);
  }
}

function topIcon(ctx, style, colors) {
  const [dark, mid, light] = colors;
  const sleeves = style === "tee" ? 7 : 13;
  paint(ctx, outline, [[7, 4, 10, 2], [4, 6, 16, 2], [2, 8, 6, sleeves], [16, 8, 6, sleeves], [6, 8, 12, 14]]);
  paint(ctx, dark, [[7, 5, 10, 3], [5, 7, 14, 2], [3, 9, 4, sleeves - 2], [17, 9, 4, sleeves - 2], [7, 8, 10, 13]]);
  paint(ctx, mid, [[7, 6, 9, 3], [4, 9, 2, sleeves - 2], [18, 9, 2, sleeves - 3], [8, 8, 8, 11]]);
  paint(ctx, light, [[6, 8, 3, 2], [8, 11, 2, 5], [8, 20, 8, 1]]);
  paint(ctx, dark, [[10, 5, 5, 2]]);
  if (style === "armor") {
    paint(ctx, outline, [[2, 7, 6, 5], [16, 7, 6, 5], [6, 15, 12, 7]]);
    paint(ctx, dark, [[3, 8, 5, 3], [16, 8, 5, 3], [7, 15, 10, 6]]);
    paint(ctx, mid, [[4, 7, 4, 2], [16, 7, 4, 2], [7, 9, 10, 6], [7, 16, 10, 2], [8, 19, 8, 1]]);
    paint(ctx, light, [[5, 7, 2, 1], [17, 7, 2, 1], [8, 10, 4, 1], [8, 12, 1, 3], [8, 16, 7, 1]]);
    paint(ctx, "#e0b775", [[11, 11, 3, 1], [12, 12, 1, 2], [11, 19, 3, 2]]);
  } else if (style === "hoodie") {
    paint(ctx, dark, [[8, 5, 3, 3], [13, 5, 3, 3], [9, 8, 6, 2], [9, 16, 7, 3]]);
    paint(ctx, light, [[9, 9, 1, 5], [14, 9, 1, 4], [10, 17, 5, 1]]);
  } else if (style === "jacket") {
    paint(ctx, dark, [[9, 6, 3, 14]]);
    paint(ctx, light, [[12, 8, 1, 12], [14, 11, 3, 1]]);
  } else {
    paint(ctx, light, [[13, 10, 2, 2]]);
  }
}

function feetIcon(ctx, style, colors) {
  const [dark, mid, light] = colors;
  const leftTop = style === "boots" ? 7 : 11;
  const rightTop = style === "boots" ? 4 : 8;
  paint(ctx, outline, [[14, rightTop, 6, 17 - rightTop], [10, 15, 12, 4], [6, leftTop, 6, 19 - leftTop], [3, 17, 10, 4]]);
  paint(ctx, dark, [[15, rightTop + 1, 4, 16 - rightTop], [11, 16, 10, 2], [7, leftTop + 1, 4, 18 - leftTop], [4, 18, 8, 2]]);
  paint(ctx, mid, [[15, rightTop + 1, 3, 15 - rightTop], [12, 16, 7, 1], [7, leftTop + 1, 3, 17 - leftTop], [5, 18, 5, 1]]);
  paint(ctx, light, [[15, rightTop + 2, 2, 1], [14, 14, 4, 1], [7, leftTop + 2, 2, 1], [6, 16, 3, 1], [11, 17, 9, 1], [4, 19, 7, 1]]);
}

export function drawItem(canvas, item) {
  const ctx = canvasContext(canvas, 24, 24);
  if (!ctx || !item) return;
  if (item.style === "shield") {
    shield(ctx, item.colors, 2, 1);
    return;
  }
  switch (item.slot) {
    case "head": headIcon(ctx, item.style, item.colors); break;
    case "top": topIcon(ctx, item.style, item.colors); break;
    case "feet": feetIcon(ctx, item.style, item.colors); break;
  }
}
