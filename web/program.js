import {equipmentLabels, exerciseCatalog as catalog, groupNames} from "./exercises.js";

export const programOptions = {
  goals: {
    hypertrophy: "Hipertrofia", weightLoss: "Emagrecimento", endurance: "Resistência muscular",
    strength: "Força", conditioning: "Condicionamento",
  },
  levels: { beginner: "Iniciante", intermediate: "Intermediário", advanced: "Avançado" },
  equipment: { gym: "Academia completa", dumbbells: "Halteres", machines: "Máquinas", home: "Em casa, sem pesos" },
  groups: groupNames,
  availableEquipment: equipmentLabels,
  limits: {
    noImpact: "Evitar saltos e impacto", noOverhead: "Evitar braços acima da cabeça",
    noKneeBend: "Evitar flexão acentuada dos joelhos", noHipHinge: "Evitar inclinar o tronco sob esforço",
    noFloor: "Evitar exercícios no chão", noPush: "Evitar empurrar ou estender os braços sob esforço",
    noPull: "Evitar puxar ou flexionar os braços sob esforço",
  },
};

const push = ["chest", "shoulders", "arms"];
const pull = ["back", "arms"];
const lower = ["quads", "posterior", "glutes", "calves", "core"];
const allGroups = Object.keys(programOptions.groups);
const modes = {
  gym: ["gym", "machines", "dumbbells", "home"],
  dumbbells: ["dumbbells", "home"],
  machines: ["machines", "home"],
  home: ["home"],
};

const limits = {
  noImpact: "impact", noOverhead: "overhead", noKneeBend: "knee", noHipHinge: "hinge",
  noFloor: "floor", noPush: "push", noPull: "pull",
};

const aliases = {
  "acima da cabeca": "overhead", ajoelhar: "knee", impacto: "impact", saltos: "impact", pular: "impact",
  corrida: "impact", correr: "impact", burpee: "impact", polichinelo: "impact",
  deitar: "floor", chao: "floor", solo: "floor", empurrar: "push", puxar: "pull",
  "inclinar o tronco": "hinge", "flexao de joelho": "knee",
};
const normalize = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const includesPhrase = (text, part) => (" " + text + " ").includes(" " + part + " ");
const isAdjacent = (a, b) => Math.abs(a - b) === 1 || Math.abs(a - b) === 6;

function textFilters(value = "") {
  if (typeof value !== "string" || value.length > 250) throw new Error("Use até 250 caracteres para os exercícios preferidos e evitados.");
  return value.split(/[,;\n]+|\s+e\s+/i).map(part => normalize(part)
    .replace(/^(?:eu )?(?:prefiro|gosto de|evito|evitar|nao posso fazer|nao gosto de) /, ""))
    .filter(Boolean);
}

const exactNames = new Set(catalog.map(item => normalize(item.name)));
function matches(item, phrase) {
  const name = normalize(item.name);
  if (exactNames.has(phrase)) return name === phrase;
  return includesPhrase(name, phrase) || includesPhrase(phrase, name)
    || item.tags.split(" ").filter(Boolean).some(alias => includesPhrase(phrase, alias))
    || Object.entries(aliases).some(([alias, movement]) => includesPhrase(phrase, alias) && item.movements.includes(movement));
}

function listSelection(value, options, message) {
  if (!Array.isArray(value) || value.some(key => !Object.hasOwn(options, key))) throw new Error(message);
  return [...new Set(value)];
}

function validate(config) {
  if (!config || typeof config !== "object") throw new Error("Preencha as opções para montar o treino.");
  for (const [key, options, message] of [
    ["goal", programOptions.goals, "Escolha um objetivo válido."],
    ["level", programOptions.levels, "Escolha um nível de experiência válido."],
    ["equipment", programOptions.equipment, "Escolha o equipamento disponível."],
  ]) {
    if (!Object.hasOwn(options, config[key])) throw new Error(message);
  }
  const { days, minutes } = config;
  if (!Array.isArray(days) || !days.length || days.length > 7 || days.some(day => !Number.isInteger(day) || day < 1 || day > 7) || new Set(days).size !== days.length) {
    throw new Error("Escolha de um a sete dias diferentes da semana.");
  }
  if (!Number.isInteger(minutes) || minutes < 20 || minutes > 75) throw new Error("Informe de 20 a 75 minutos por dia.");
  return {
    goal: config.goal, level: config.level, equipment: config.equipment,
    days: [...days].sort((a, b) => a - b), minutes,
    availableEquipment: config.availableEquipment == null ? null : listSelection(config.availableEquipment, programOptions.availableEquipment, "Confira os equipamentos disponíveis."),
    groups: listSelection(config.groups ?? [], programOptions.groups, "Confira os grupos musculares prioritários."),
    limits: listSelection(config.limits ?? [], programOptions.limits, "Confira os movimentos a evitar."),
    prefer: textFilters(config.prefer), avoid: textFilters(config.avoid),
  };
}

// Session estimates reserve five minutes for warm-up. Rest and every
// transition are included. Guidance: ACSM 2026 (PMID 41843416) and Mayo Clinic.
const warmupSeconds = 5 * 60;

function prescriptions({ goal, level }) {
  if (level === "beginner") {
    if (goal === "strength") return { sets: 2, low: 8, high: 10, rest: 90, hold: 20 };
    if (goal === "endurance") return { sets: 2, low: 10, high: 15, rest: 60, hold: 20 };
    return { sets: 2, low: 8, high: 12, rest: 75, hold: 20 };
  }
  const sets = level === "advanced" ? 4 : 3;
  switch (goal) {
    case "strength": return { sets, low: 5, high: 8, rest: 150, hold: 25 };
    case "hypertrophy": return { sets, low: 8, high: 12, rest: 90, hold: 25 };
    case "endurance": return { sets: 3, low: 12, high: 16, rest: 60, hold: 30 };
    default: return { sets: 3, low: 10, high: 15, rest: 75, hold: 25 };
  }
}

function workBlock(item, profile, sets) {
  const hold = item.format === "hold";
  const sided = item.format === "side";
  const perSet = hold
    ? profile.hold
    : 3 * profile.high * (sided ? 2 : 1);
  return {
    secs: sets * perSet + (sets - 1) * profile.rest + 55,
    reps: hold ? profile.hold + " s" : profile.low + "–" + profile.high + (sided ? " por lado" : " repetições"),
  };
}

function affected(plans) {
  return new Set(plans.flatMap(plan => plan.item.groups));
}

function strengthSession(config, pool, focus, prescription, used, fullBody = false, aerobicReserve = 0) {
  const target = pool.filter(item => focus.includes(item.groups[0]));
  const plans = [];
  let available = config.minutes * 60 - warmupSeconds - aerobicReserve;
  const maxExercises = config.level === "beginner" ? 6 : 8;

  function select(subset, reserve = 0) {
    const seen = affected(plans);
    const unused = subset.filter(item => !plans.some(plan => plan.item.family === item.family));
    const score = item => {
      const preferred = config.prefer.some(phrase => matches(item, phrase)) ? 12 : 0;
      const coverage = item.groups.filter(group => focus.includes(group) && !seen.has(group)).length * 5;
      const substitutable = target.some(other => other !== item && other.family === item.family && other.format === item.format) ? 2 : 0;
      const priorities = item.groups.filter(group => config.groups.includes(group) && !seen.has(group)).length * 4;
      const availability = item.equipment === config.equipment || (config.equipment === "gym" && item.equipment !== "home") ? 3 : 0;
      return preferred + coverage + priorities + availability + substitutable - (used.get(item.name) ?? 0) * 5;
    };
    unused.sort((a, b) => score(b) - score(a));
    for (const item of unused) {
      for (let sets = prescription.sets; sets >= 1; sets--) {
        const block = workBlock(item, prescription, sets);
        if (block.secs > available - reserve) continue;
        plans.push({ item, sets, ...block });
        available -= block.secs;
        return true;
      }
    }
    return false;
  }

  if (fullBody) {
    const zones = [push, pull, lower].map(zone => target.filter(item => zone.includes(item.groups[0]) && item.groups[0] !== "arms")).filter(items => items.length);
    for (let index = 0; index < zones.length; index++) {
      const reserve = zones.slice(index + 1).reduce((sum, zone) => sum + Math.min(...zone.map(item => workBlock(item, prescription, 1).secs)), 0);
      select(zones[index], reserve);
    }
  }

  const muscleBudget = Math.min(maxExercises, Math.max(3, Math.floor(config.minutes / 7)));
  while (plans.length < muscleBudget && select(target)) {}
  if (plans.length < 2) return null;
  return { plans, groups: affected(plans), available: available + aerobicReserve };
}

const splits = {
  3: [
    ["Empurrar", push, "pull"], ["Pernas e abdômen", lower], ["Puxar", pull, "push"],
  ],
  4: [
    ["Empurrar", push, "pull"], ["Quadríceps e panturrilhas", ["quads", "calves", "core"]],
    ["Puxar", pull, "push"], ["Posterior e glúteos", ["posterior", "glutes"]],
  ],
  5: [
    ["Peito e tríceps", ["chest", "arms"], "pull"], ["Quadríceps e panturrilhas", ["quads", "calves"]],
    ["Costas e bíceps", ["back", "arms"], "push"], ["Posterior e glúteos", ["posterior", "glutes"]],
    ["Ombros e abdômen", ["shoulders", "core"]],
  ],
};

function placeSessions(days, sessions) {
  const placed = new Map();
  function place(index) {
    if (index === sessions.length) return true;
    const session = sessions[index];
    for (const day of days) {
      if (placed.has(day) || [...placed].some(([other, plan]) => isAdjacent(day, other) && [...session.groups].some(group => plan.groups.has(group)))) continue;
      placed.set(day, session);
      if (place(index + 1)) return true;
      placed.delete(day);
    }
    return false;
  }
  return place(0) ? placed : null;
}

function nextStrengthDays(days, maxSessions) {
  for (let count = Math.min(maxSessions, days.length); count > 0; count--) {
    function pick(index, chosen) {
      if (chosen.length === count) return chosen;
      for (let i = index; i < days.length; i++) {
        if (chosen.some(day => isAdjacent(day, days[i]))) continue;
        const result = pick(i + 1, [...chosen, days[i]]);
        if (result) return result;
      }
      return null;
    }
    const result = pick(0, []);
    if (result) return result;
  }
  return [];
}

function prioritiesFit(sessions, groups) {
  return groups.every(group => sessions.some(session => session.groups.has(group)));
}

function workoutSchedule(config, pool, prescription, aerobicReserve) {
  const used = new Map();
  if (config.level !== "beginner") {
    const maxSplit = config.level === "advanced" ? 5 : 4;
    for (let size = Math.min(maxSplit, config.days.length); size >= 3; size--) {
      const candidates = splits[size].map(([focus, groups, against]) => {
        const matching = against ? pool.filter(item => !item.movements.includes(against)) : pool;
        const session = strengthSession(config, matching, groups, prescription, used, false, aerobicReserve);
        return session ? { ...session, focus } : null;
      });
      if (candidates.some(candidate => !candidate) || !prioritiesFit(candidates, config.groups)) continue;
      const placed = placeSessions(config.days, candidates);
      if (placed) return { split: "ABCDE".slice(0, size), placed };
    }
  }

  const placed = new Map();
  const days = nextStrengthDays(config.days, 3);
  for (const day of days) {
    const session = strengthSession(config, pool, allGroups, prescription, used, true, aerobicReserve);
    if (!session) break;
    placed.set(day, { ...session, focus: "" });
    for (const { item } of session.plans) used.set(item.name, (used.get(item.name) ?? 0) + 1);
  }
  if (!placed.size || !prioritiesFit([...placed.values()], config.groups)) {
    throw new Error("As opções atuais não cobrem os grupos escolhidos com segurança. Revise as prioridades, o tempo e o equipamento.");
  }
  return { split: "Corpo inteiro", placed };
}

const goalText = {
  hypertrophy: "Estimular os grupos planejados com séries controladas.",
  weightLoss: "Trabalhar força e incluir atividade aeróbica quando houver tempo.",
  endurance: "Sustentar repetições com boa técnica e um ritmo constante.",
  strength: "Praticar força com controle e descanso entre as séries.",
  conditioning: "Trabalhar força e reservar tempo para movimento aeróbico.",
};

function alternatives(item, available) {
  return available.filter(option => option !== item && option.family === item.family && option.format === item.format)
    .slice(0, 2).map(({ id, name, cue }) => ({ id, name, cue }));
}

function aerobicPool(available, config) {
  return available.filter(item => item.format === "cardio").sort((a, b) => {
    const preferred = item => config.prefer.some(phrase => matches(item, phrase));
    return Number(preferred(b)) - Number(preferred(a));
  });
}

function aerobicBlock(item, pool, minutes, recovery) {
  return {
    id: item.id,
    name: item.name,
    sets: 1,
    reps: minutes + " min",
    restSeconds: 0,
    cue: recovery ? item.cue + " Hoje o esforço deve ficar leve." : item.cue,
    alternatives: alternatives(item, pool),
  };
}

export function generateProgram(input) {
  const config = validate(input);
  const avoidKnown = phrase => catalog.some(item => matches(item, phrase))
    || Object.keys(aliases).some(alias => includesPhrase(phrase, alias));
  const unknown=config.avoid.find(phrase=>!avoidKnown(phrase));
  if (unknown) {
    throw new Error("O exercício “"+unknown+"” não foi reconhecido. Use o nome do exercício ou marque o movimento correspondente nos filtros.");
  }

  const excluded = config.limits.map(limit => limits[limit]);
  const available = catalog.filter(item => modes[config.equipment].includes(item.equipment)
    && (config.availableEquipment === null || item.equipmentIds.every(id => config.availableEquipment.includes(id)))
    && !item.movements.some(movement => excluded.includes(movement))
    && !config.avoid.some(phrase => matches(item, phrase)));
  const lifts = available.filter(item => item.format !== "cardio");
  const mainGroups = ["chest", "back", "quads", "posterior", "glutes"];
  if (!lifts.some(item => item.groups.some(group => mainGroups.includes(group)))) {
    throw new Error("As restrições e o equipamento deixaram poucos movimentos compatíveis para montar uma sessão. Revise as opções sem retirar restrições necessárias.");
  }
  const missing = config.groups.filter(group => !lifts.some(item => item.groups.includes(group)));
  if (missing.length) {
    throw new Error("Não há exercícios compatíveis para " + missing.map(group => programOptions.groups[group]).join(", ") + ". Reveja o equipamento ou deixe esses grupos sem prioridade.");
  }
  const cardio = aerobicPool(available, config);
  const wantsCardio = config.goal === "weightLoss" || config.goal === "conditioning";
  const aerobicReserve = cardio.length && wantsCardio ? Math.min(10, Math.floor(config.minutes / 4)) * 60 : 0;
  const prescription = prescriptions(config);
  const { split, placed } = workoutSchedule(config, lifts, prescription, aerobicReserve);
  let count = 0;
  const days = config.days.map(day => {
    const session = placed.get(day);
    if (!session) {
      const recovery = cardio[0];
      const minutes = recovery ? Math.min(20, config.minutes) : 0;
      return {
        day, title: recovery ? "Recuperação ativa" : "Descanso",
        goal: recovery ? "Mover-se em intensidade leve e dar tempo de recuperação à musculatura." : "Reservar tempo para recuperar entre os treinos.",
        groups: [], minutes,
        exercises: recovery ? [aerobicBlock(recovery, cardio, minutes, true)] : [],
      };
    }

    const exercises = session.plans.map(({ item, sets, reps }) => ({
      id: item.id, name: item.name, sets, reps, restSeconds: sets > 1 ? prescription.rest : 0,
      cue: item.cue, alternatives: alternatives(item, lifts),
    }));
    const cardioMinutes = Math.floor(session.available / 60);
    const extra = cardio.length && wantsCardio && cardioMinutes >= 5 ? Math.min(cardioMinutes, 15) : 0;
    if (extra) exercises.push(aerobicBlock(cardio[0], cardio, extra, false));
    const title = split === "Corpo inteiro" ? "Treino de corpo inteiro" : "Treino " + "ABCDE"[count++] + " · " + session.focus;
    return {
      day, title, goal: goalText[config.goal], groups: [...session.groups].map(group => programOptions.groups[group]),
      minutes: Math.ceil((config.minutes * 60 - session.available) / 60) + extra,
      exercises,
    };
  });

  const notes = [
    "Reserve os primeiros 5 minutos do treino de força para aquecer com movimentos leves compatíveis com suas restrições. O tempo estimado já inclui aquecimento, descanso e troca de exercício.",
    "Use uma carga que permita terminar com controle e sem prender a respiração. Progrida aos poucos conforme se sentir confortável, sem forçar até a falha.",
    "Se um movimento causar dor, interrompa. Para adaptar o treino a uma lesão ou condição de saúde, procure orientação profissional.",
  ];
  if (placed.size < config.days.length) notes.push("Os outros dias ficam para recuperar entre sessões que trabalham os mesmos grupos.");
  if (mainGroups.some(group => !lifts.some(item => item.groups.includes(group)))) {
    notes.push("A sugestão cobre os grupos para os quais há movimentos compatíveis com suas escolhas.");
  }
  if (config.prefer.some(phrase => !days.some(day => day.exercises.some(plan => catalog.some(item => item.name === plan.name && matches(item, phrase)))))) {
    notes.push("Algumas preferências ficaram de fora por causa da seleção de exercícios, do equipamento, das restrições ou do tempo.");
  }
  if (days.some(day => day.exercises.some(item => !item.alternatives.length))) {
    notes.push("Alguns exercícios ficaram sem alternativa equivalente nas opções atuais.");
  }
  return { split, days, notes };
}
