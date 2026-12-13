export const programOptions = {
  goals: {
    hypertrophy: "Hipertrofia", weightLoss: "Emagrecimento", endurance: "Resistência muscular",
    strength: "Força", conditioning: "Condicionamento",
  },
  levels: { beginner: "Iniciante", intermediate: "Intermediário", advanced: "Avançado" },
  equipment: { gym: "Academia completa", dumbbells: "Halteres", machines: "Máquinas", home: "Em casa, sem pesos" },
  groups: {
    chest: "Peito", back: "Costas", shoulders: "Ombros", arms: "Braços", quads: "Quadríceps",
    posterior: "Posterior de coxa", glutes: "Glúteos", calves: "Panturrilhas", core: "Abdômen",
  },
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

function exercise(name, family, equipment, groups, movements, cue, format = "reps", tags = "") {
  return { name, family, equipment, groups: groups.split(" ").filter(Boolean), movements: movements.split(" "), cue, format, tags };
}

const catalog = [
  exercise("Supino na máquina", "press", "machines", "chest shoulders arms", "push", "Ajuste o assento para as alças ficarem na altura do peito."),
  exercise("Supino inclinado na máquina", "press", "machines", "chest shoulders arms", "push", "Apoie as costas e controle a volta das alças."),
  exercise("Supino com halteres no chão", "press", "dumbbells", "chest shoulders arms", "push floor", "Toque os braços de leve no chão e empurre sem bater os halteres."),
  exercise("Supino neutro com halteres no chão", "press", "dumbbells", "chest shoulders arms", "push floor", "Mantenha as palmas voltadas uma para a outra e os punhos alinhados."),
  exercise("Flexão na parede", "press", "home", "chest shoulders arms", "push", "Mantenha o corpo alinhado e leve o peito em direção à parede.", "reps", "flexao flexoes"),
  exercise("Flexão na parede com pés mais afastados", "press", "home", "chest shoulders arms", "push", "Afaste os pés um pouco mais da parede, sem perder equilíbrio ou alinhamento.", "reps", "flexao flexoes"),
  exercise("Remada na máquina com apoio de peito", "row", "machines", "back arms", "pull", "Apoie o peito e conduza os cotovelos para trás sem encolher os ombros."),
  exercise("Remada baixa no cabo", "row", "machines", "back arms", "pull", "Puxe as alças sem embalar o tronco e volte devagar."),
  exercise("Remada curvada com halteres", "row", "dumbbells", "back arms", "pull hinge", "Incline o tronco mantendo a coluna neutra e puxe os cotovelos para trás."),
  exercise("Remada neutra com halteres", "row", "dumbbells", "back arms", "pull hinge", "Com as palmas voltadas para dentro, conduza os halteres em direção aos quadris."),
  exercise("Remada unilateral com halter", "row", "dumbbells", "back arms", "pull hinge", "Apoie a mão livre em uma superfície firme e puxe o cotovelo sem girar o tronco.", "side", "serrote"),
  exercise("Remada unilateral com halter em base dividida", "row", "dumbbells", "back arms", "pull hinge", "Adote uma base estável e guie o cotovelo em direção ao quadril, mantendo o tronco firme.", "side"),
  exercise("Remada no chão sem carga", "proneRow", "home", "back shoulders", "pull floor", "De bruços, mantenha a testa próxima ao chão e aproxime os cotovelos das costelas."),
  exercise("Elevação em W deitado", "proneRow", "home", "back shoulders", "pull floor", "De bruços, forme um W com os braços e eleve as mãos pouco acima do chão."),
  exercise("Remada isométrica na parede", "wallRow", "home", "back shoulders", "pull", "Com as costas na parede, pressione os cotovelos para trás e mantenha os ombros relaxados.", "hold"),
  exercise("Remada isométrica com autorresistência", "wallRow", "home", "back shoulders", "pull", "Entrelace as mãos à frente do peito e tente afastá-las com tensão leve.", "hold"),
  exercise("Puxada frontal na polia", "pulldown", "machines", "back arms", "pull overhead", "Leve a barra em direção à parte superior do peito sem inclinar muito o tronco."),
  exercise("Puxada neutra na polia", "pulldown", "machines", "back arms", "pull overhead", "Puxe os cotovelos ao lado do tronco e devolva a alça devagar."),
  exercise("Leg press", "squat", "machines", "quads glutes", "knee", "Apoie a lombar e flexione os joelhos apenas até onde o quadril fique firme.", "reps", "agachamento"),
  exercise("Agachamento no hack", "squat", "machines", "quads glutes", "knee", "Apoie as costas e mantenha os joelhos alinhados com os pés."),
  exercise("Agachamento goblet com halter", "squat", "dumbbells", "quads glutes", "knee", "Segure o halter junto ao peito com os pés firmes no chão."),
  exercise("Agachamento com halteres ao lado do corpo", "squat", "dumbbells", "quads glutes", "knee", "Desça com os pés firmes e os pesos ao lado do corpo."),
  exercise("Sentar e levantar da cadeira", "squat", "home", "quads glutes", "knee", "Use uma cadeira firme, sem rodinhas, e levante apoiando bem os pés.", "reps", "agachamento"),
  exercise("Agachamento com toque na cadeira", "squat", "home", "quads glutes", "knee", "Toque de leve uma cadeira estável antes de voltar a ficar em pé."),
  exercise("Agachamento livre sem carga", "squat", "home", "quads glutes", "knee", "Desça até uma amplitude que consiga controlar com os calcanhares apoiados."),
  exercise("Cadeira extensora", "kneeExtension", "machines", "quads", "knee", "Alinhe o eixo da máquina aos joelhos e suba sem dar impulso."),
  exercise("Extensão de joelhos sentado sem peso", "kneeExtension", "home", "quads", "knee", "Sente-se de forma estável e estenda os joelhos devagar antes de baixar."),
  exercise("Mesa flexora", "hamstringCurl", "machines", "posterior", "knee", "Apoie o quadril, flexione os joelhos e controle a volta."),
  exercise("Cadeira flexora", "hamstringCurl", "machines", "posterior", "knee", "Ajuste os apoios e mantenha a coxa apoiada ao flexionar os joelhos."),
  exercise("Levantamento romeno com halteres", "hinge", "dumbbells", "posterior glutes", "hinge", "Leve o quadril para trás sem arredondar a coluna, com os pesos perto das pernas.", "reps", "stiff terra levantamento"),
  exercise("Dobradiça de quadril com halteres", "hinge", "dumbbells", "posterior glutes", "hinge", "Flexione levemente os joelhos e volte a subir pelo movimento do quadril.", "reps", "stiff terra levantamento"),
  exercise("Dobradiça de quadril sem carga", "hinge", "home", "posterior glutes", "hinge", "Incline o tronco a partir do quadril, com o joelho solto e a coluna neutra.", "reps", "stiff terra levantamento"),
  exercise("Dobradiça de quadril com toque na parede", "hinge", "home", "posterior glutes", "hinge", "De costas para a parede, leve o quadril para trás até tocá-la de leve.", "reps", "stiff terra levantamento"),
  exercise("Ponte de glúteos", "hipExtension", "home", "glutes posterior", "floor knee", "Com os pés no chão, eleve o quadril sem arquear a região lombar."),
  exercise("Ponte de glúteos com pausa", "hipExtension", "home", "glutes posterior", "floor knee", "Eleve o quadril, faça uma pausa breve e volte devagar."),
  exercise("Elevação de quadril na máquina", "hipExtension", "machines", "glutes posterior", "knee", "Empurre com os pés e termine o movimento sem arquear a lombar."),
  exercise("Elevação de quadril no banco sem peso", "hipExtension", "gym", "glutes posterior", "knee", "Use um banco fixo e mantenha o queixo levemente recolhido."),
  exercise("Panturrilha em pé na máquina", "calfRaise", "machines", "calves", "", "Suba na ponta dos pés e desça com controle, sem quicar."),
  exercise("Panturrilha sentada na máquina", "calfRaise", "machines", "calves", "", "Mantenha a parte dianteira dos pés apoiada e movimente só os tornozelos."),
  exercise("Elevação de calcanhares com halteres", "calfRaise", "dumbbells", "calves", "", "Segure os halteres junto ao corpo sem perder o equilíbrio."),
  exercise("Elevação de calcanhares com apoio na parede", "calfRaise", "home", "calves", "", "Use a parede para equilíbrio, suba com os dois pés e desça devagar.", "reps", "panturrilha"),
  exercise("Elevação de calcanhares sentado", "calfRaise", "home", "calves", "", "Sente-se com os pés apoiados e eleve os calcanhares sem pressa.", "reps", "panturrilha"),
  exercise("Desenvolvimento de ombros na máquina", "overheadPress", "machines", "shoulders arms", "push overhead", "Apoie as costas e pare antes de estender completamente os cotovelos."),
  exercise("Desenvolvimento com halteres em pé", "overheadPress", "dumbbells", "shoulders arms", "push overhead", "Empurre os halteres com as costelas baixas e os joelhos soltos."),
  exercise("Desenvolvimento neutro com halteres", "overheadPress", "dumbbells", "shoulders arms", "push overhead", "Com as palmas para dentro, suba sem inclinar o tronco para trás."),
  exercise("Elevação lateral com halteres", "lateral", "dumbbells", "shoulders", "", "Eleve os braços até a altura dos ombros sem embalar o tronco."),
  exercise("Elevação lateral na máquina", "lateral", "machines", "shoulders", "", "Ajuste o apoio e mantenha os ombros longe das orelhas."),
  exercise("Elevação lateral no plano da escápula", "lateral", "home", "shoulders", "", "Com os braços levemente à frente do corpo, suba até a altura dos ombros."),
  exercise("Elevação lateral sem peso com pausa", "lateral", "home", "shoulders", "", "Faça uma pausa breve na altura dos ombros antes de baixar."),
  exercise("Rosca direta com halteres", "curl", "dumbbells", "arms", "pull", "Mantenha os cotovelos junto ao tronco e evite balançar o corpo.", "reps", "biceps"),
  exercise("Rosca martelo com halteres", "curl", "dumbbells", "arms", "pull", "Mantenha as palmas voltadas para dentro e baixe os pesos devagar.", "reps", "biceps"),
  exercise("Rosca de bíceps na máquina", "curl", "machines", "arms", "pull", "Apoie os braços e mantenha os punhos alinhados com os antebraços.", "reps", "biceps"),
  exercise("Rosca de bíceps no cabo", "curl", "machines", "arms", "pull", "Evite mover os ombros e controle toda a volta.", "reps", "biceps"),
  exercise("Rosca com autorresistência", "selfCurl", "home", "arms", "pull", "Use a outra mão para oferecer resistência leve à subida.", "side", "biceps"),
  exercise("Rosca martelo com autorresistência", "selfCurl", "home", "arms", "pull", "Mantenha o polegar voltado para cima e o cotovelo ao lado do corpo.", "side", "biceps"),
  exercise("Tríceps na polia com corda", "elbowExtension", "machines", "arms", "push", "Estenda os cotovelos com os braços junto ao corpo."),
  exercise("Tríceps na polia com barra", "elbowExtension", "machines", "arms", "push", "Mantenha os cotovelos apontados para baixo e controle a subida da barra."),
  exercise("Prancha no chão", "brace", "home", "core", "floor push", "Apoie os antebraços e mantenha quadril e ombros alinhados.", "hold", "abdominal"),
  exercise("Prancha com joelhos apoiados", "brace", "home", "core", "floor knee push", "Apoie os antebraços e joelhos, com o tronco alinhado.", "hold", "abdominal"),
  exercise("Prancha na parede", "brace", "home", "core", "push", "Apoie as mãos na parede, afaste os pés um pouco e mantenha o corpo alinhado.", "hold", "abdominal"),
  exercise("Prancha de antebraços na parede", "brace", "home", "core", "push", "Apoie os antebraços e mantenha as costelas alinhadas sobre o quadril.", "hold", "abdominal"),
  exercise("Abdominal alternado deitado", "coreCoordination", "home", "core", "floor", "Mova um lado de cada vez sem tirar a lombar do apoio.", "side"),
  exercise("Extensão alternada de perna deitado", "coreCoordination", "home", "core", "floor", "Deslize um calcanhar por vez mantendo o tronco estável.", "side", "abdominal"),
  exercise("Caminhada confortável", "aerobic", "home", "", "", "Mantenha um ritmo em que consiga conversar com frases completas.", "cardio"),
  exercise("Caminhada em percurso plano", "aerobic", "home", "", "", "Escolha um percurso plano e mantenha passos confortáveis.", "cardio"),
  exercise("Marcha leve no lugar", "aerobic", "home", "", "knee", "Mantenha os pés próximos do chão e alterne os passos sem saltar.", "cardio"),
  exercise("Caminhada na esteira", "aerobic", "machines", "", "", "Comece devagar e use inclinação baixa ou nula.", "cardio"),
  exercise("Bicicleta ergométrica", "aerobic", "machines", "", "knee", "Pedale com resistência leve a moderada e sem forçar o ritmo.", "cardio", "bike pedal"),
  exercise("Elíptico", "aerobic", "machines", "", "knee", "Use uma resistência confortável e mantenha o tronco ereto.", "cardio"),
];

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
    .slice(0, 2).map(({ name, cue }) => ({ name, cue }));
}

function aerobicPool(available, config) {
  return available.filter(item => item.format === "cardio").sort((a, b) => {
    const preferred = item => config.prefer.some(phrase => matches(item, phrase));
    return Number(preferred(b)) - Number(preferred(a));
  });
}

function aerobicBlock(item, pool, minutes, recovery) {
  return {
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
      name: item.name, sets, reps, restSeconds: sets > 1 ? prescription.rest : 0,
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
