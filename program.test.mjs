import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { generateProgram, programOptions } from "./web/program.js";
import { equipmentLabels, exerciseById, exerciseByName, exerciseCatalog } from "./web/exercises.js";

const base = { goal: "hypertrophy", level: "intermediate", equipment: "gym", days: [1, 3, 5], minutes: 45 };
const exerciseNames = plan => plan.days.flatMap(day => day.exercises
  .flatMap(item => [item.name, ...item.alternatives.map(option => option.name)]));

test("gera resultados determinísticos com variação por meta, nível, equipamento e prioridade", () => {
  const plan = generateProgram(base);
  assert.deepEqual(generateProgram({ ...base, days: [5, 1, 3] }), plan);
  assert.equal(plan.split, "ABC");
  assert.equal(generateProgram({ ...base, days: [1, 2, 3, 4] }).split, "ABCD");
  assert.equal(generateProgram({ ...base, level: "advanced", days: [1, 2, 3, 4, 5] }).split, "ABCDE");
  assert.notDeepEqual(generateProgram({ ...base, goal: "strength" }).days, plan.days);
  assert.notDeepEqual(generateProgram({ ...base, equipment: "home" }).days, plan.days);
  assert.notDeepEqual(generateProgram({ ...base, level: "beginner" }).days, plan.days);

  const priority = generateProgram({ ...base, days: [1], minutes: 35, groups: ["calves"] });
  assert.ok(priority.days.some(day => day.groups.includes(programOptions.groups.calves)));
});

test("respeita o tempo estimado e mantém intervalos utilizáveis para exercício e alternativas", () => {
  const plan = generateProgram({ ...base, goal: "conditioning", minutes: 20, equipment: "home", level: "beginner" });
  assert.equal(plan.split, "Corpo inteiro");
  assert.ok(plan.days.every(day => day.minutes <= 20));
  assert.ok(plan.days.every(day => day.exercises.some(item => /^\d+ min$/.test(item.reps))));
  for (const day of plan.days) {
    const seconds = day.exercises.reduce((total, item) => {
      const match = item.reps.match(/^(\d+)(?:–(\d+))? (min|s|repetições|por lado)$/);
      assert.ok(match, item.reps);
      assert.ok(item.cue.length > 0);
      assert.ok(item.alternatives.length && item.alternatives.every(option => option.name !== item.name && option.cue));
      const upper = Number(match[2] || match[1]);
      const units = { min: 60, s: 1, repetições: 3, "por lado": 6 };
      return total + item.sets * upper * units[match[3]] + (item.sets - 1) * item.restSeconds + (match[3] === "min" ? 0 : 55);
    }, 300);
    assert.ok(seconds <= day.minutes * 60);
  }
});

test("restrições, equipamento e exercícios evitados valem também para alternativas", () => {
  const plan = generateProgram({
    ...base, equipment: "home", level: "beginner", limits: ["noFloor", "noOverhead"],
    prefer: "FLEXÃO", avoid: "Evitar AGACHAMENTO e corrida",
  });
  const names = exerciseNames(plan);
  assert.ok(names.some(name => /flexão/i.test(name)));
  assert.ok(names.every(name => !/chão|deitado|agachamento|sentar e levantar|supino|máquina|halter|polia|desenvolvimento/i.test(name)));
  assert.throws(() => generateProgram({ ...base, groups: ["back"], limits: ["noPull"] }), /Costas/);
  const withoutUnilateralRow = generateProgram({ ...base, equipment: "dumbbells", avoid: "Remada unilateral" });
  const filteredNames = withoutUnilateralRow.days.flatMap(day => day.exercises.flatMap(exercise =>
    [exercise.name, ...exercise.alternatives.map(alternative => alternative.name)]
  ));
  assert.ok(filteredNames.every(name => !/remada unilateral/i.test(name)));
  assert.throws(() => generateProgram({ ...base, avoid: "movimento desconhecido" }), /não foi reconhecido/);
});

test("reserva recuperação quando existem dias adjacentes, inclusive domingo e segunda-feira", () => {
  const days = [1, 2, 3, 4, 5, 6, 7];
  const beginner = generateProgram({ ...base, level: "beginner", days });
  const recovery = beginner.days.filter(day => day.title === "Recuperação ativa");
  assert.equal(recovery.length, 4);
  assert.ok(recovery.every(day => day.groups.length === 0 && day.exercises.every(item => /^\d+ min$/.test(item.reps))));

  const advanced = generateProgram({ ...base, level: "advanced", days });
  for (const plan of [beginner, advanced]) {
    for (let i = 0; i < plan.days.length; i++) {
      const today = plan.days[i];
      const tomorrow = plan.days[(i + 1) % plan.days.length];
      assert.ok(today.groups.every(group => !tomorrow.groups.includes(group)));
    }
  }

  const weekend = generateProgram({ ...base, level: "beginner", days: [7, 1] });
  assert.equal(weekend.days.filter(day => day.groups.length).length, 1);
});

test("rejeita dias duplicados, tempo fora do intervalo e seleções inválidas", () => {
  assert.throws(() => generateProgram({ ...base, days: [1, 1] }), /dias diferentes/);
  assert.throws(() => generateProgram({ ...base, minutes: 90 }), /20 a 75/);
  assert.throws(() => generateProgram({ ...base, equipment: "inexistente" }), /equipamento/);
  assert.throws(() => generateProgram({ ...base, limits: ["inexistente"] }), /movimentos/);
  assert.throws(() => generateProgram({ ...base, equipment: "home", limits: Object.keys(programOptions.limits) }), /poucos movimentos compatíveis/);
});

test("referencia somente exercícios e alternativas disponíveis no inventário informado", () => {
  const availableEquipment = ["wall", "chair"];
  const plan = generateProgram({ ...base, equipment: "gym", level: "beginner", availableEquipment });
  for (const day of plan.days) for (const item of day.exercises) {
    const exercise = exerciseById(item.id);
    assert.equal(exercise.name, item.name);
    assert.ok(exercise.equipmentIds.every(id => availableEquipment.includes(id)));
    for (const option of item.alternatives) {
      const replacement = exerciseById(option.id);
      assert.equal(replacement.family, exercise.family);
      assert.equal(replacement.format, exercise.format);
      assert.ok(replacement.equipmentIds.every(id => availableEquipment.includes(id)));
    }
  }
});

test("mantém referências estáveis, mídia licenciada e ausência de mídia nos demais exercícios", () => {
  assert.equal(new Set(exerciseCatalog.map(entry => entry.id)).size, exerciseCatalog.length);
  assert.equal(exerciseByName("REMADA BAIXA NO CABO").id, "remada-baixa-no-cabo");
  assert.deepEqual(exerciseById("rosca-com-autorresistencia").media.images, []);
  assert.match(exerciseById("flexao-na-parede").media.images[0].source, /Wallpushup-CDC/);
  assert.match(exerciseById("leg-press").media.video.source, /exercise\/371\/view-base/);
  const files = new Set();
  for (const entry of exerciseCatalog) {
    assert.ok(entry.steps.length >= 3 && entry.mistakes.length >= 2 && entry.safety);
    assert.ok(entry.equipmentIds.every(id => Object.hasOwn(equipmentLabels, id)));
    const media = [...entry.media.images, ...(entry.media.video ? [entry.media.video] : [])];
    for (const asset of media) {
      assert.ok(asset.path.startsWith("/media/" + entry.id));
      assert.ok(!files.has(asset.path));
      files.add(asset.path);
      assert.ok(asset.author && asset.license && asset.changes && asset.alt);
      assert.match(asset.source, /^https:\/\//);
      assert.match(asset.licenseUrl, /^https:\/\//);
      assert.ok(asset.width > 0 && asset.height > 0);
      const image = asset.path.endsWith(".webp");
      const bytes = readFileSync(new URL("./web" + asset.path, import.meta.url));
      assert.equal(bytes.subarray(image ? 8 : 4, image ? 12 : 8).toString(), image ? "WEBP" : "ftyp");
    }
  }
  assert.ok(files.size >= 30);
});
