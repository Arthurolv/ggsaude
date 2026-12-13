import {characterOf,cosmeticById,defaultAppearance,defaultEquipment,slots,validateAppearance} from "./wardrobe.js";

export const meals = ["Café da manhã", "Almoço", "Lanche", "Jantar", "Ceia"];
export const avatars = ["retrato", "⚡", "🌿", "🏹", "🐉"];
export const titles = ["Recruta", "Rotina em Dia", "Guardião do Equilíbrio", "Mestre da Consistência"];
export const goalByLevel = level => 250 + (level - 1) * 50;
export function levelInfo(xp) {
  let level = 1;
  while (xp >= goalByLevel(level)) xp -= goalByLevel(level++);
  return { level, xp, goal: goalByLevel(level), rank: level >= 15 ? "Titã" : level >= 8 ? "Guerreiro" : level >= 3 ? "Explorador" : "Recruta" };
}
export const dayKey = now => new Intl.DateTimeFormat("en-CA", {timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
export function shift(key, amount) {
  const date = new Date(key + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0,10);
}
export function startWeek(day) {
  const weekday = new Date(day + "T12:00:00Z").getUTCDay();
  return shift(day, -(weekday + 6) % 7);
}
export const uniqueDays = records => new Set(records.map(record => record.day));
export function streak(state, day) {
  const days = uniqueDays([...state.food, ...state.workouts, ...state.rest]);
  let count = 0;
  if (!days.has(day)) day = shift(day,-1);
  while (days.has(day)) { count++; day = shift(day,-1); }
  return count;
}
export function missionList(state, today, week = false) {
  const start = week ? startWeek(today) : today;
  const within = entry => entry.day >= start && entry.day <= today;
  const food = state.food.filter(within);
  const recoveryDays = uniqueDays(state.rest);
  const workouts = state.workouts.filter(entry => within(entry) && entry.active >= 300 && !recoveryDays.has(entry.day));
  const rest = state.rest.filter(within);
  const options = week ? [
    ["food-week","Rotina à mesa","Registre alimentação em 3 dias",uniqueDays(food).size,3,100,"apple","purple",titles[1]],
    ["train-week","Força da semana","Complete treinos válidos em 2 dias",uniqueDays(workouts).size,2,120,"dumbbell","blue"],
    ["rest-week","Equilíbrio em ação","Registre 1 dia de recuperação",uniqueDays(rest).size,1,80,"moon","green",titles[2]],
  ] : [
    ["food-day","Combustível do herói","Registre 2 refeições diferentes",new Set(food.map(entry=>entry.meal)).size,2,50,"apple","purple"],
    ["train-day","Hora do treino","Complete 1 sessão com 5 min ativos",uniqueDays(workouts).size,1,80,"dumbbell","blue"],
    ["rest-day","Dia de recuperação","Registre 1 dia de recuperação",uniqueDays(rest).size,1,50,"moon","green"],
  ];
  return options.map(([id,name,description,value,total,xp,icon,tone,title])=>({key:id+"@"+start,name,description,value:Math.min(value,total),total,xp,icon,tone,title}));
}
export const badges = [
  {id:"first-food",name:"Primeiro Passo",condition:"Registre o primeiro alimento.",rarity:"Comum",icon:"foot",tone:"green",test:s=>s.food.length>0},
  {id:"first-workout",name:"Primeiro Treino",condition:"Conclua a primeira sessão com 5 min ativos.",rarity:"Comum",icon:"dumbbell",tone:"blue",test:s=>s.workouts.some(x=>x.active>=300)},
  {id:"iron-week",name:"Semana de Ferro",condition:"Registre refeições, treinos ou descanso por 7 dias seguidos.",rarity:"Rara",icon:"shield",tone:"blue",test:(s,t)=>streak(s,t)>=7,avatar:"🏹"},
  {id:"consistency",name:"Mestre da Consistência",condition:"Mantenha 30 dias ativos no seu diário, incluindo recuperação.",rarity:"Épica",icon:"gem",tone:"purple",test:s=>uniqueDays([...s.food,...s.rest,...s.workouts]).size>=30,title:titles[3]},
  {id:"centenary",name:"Centenário de Treinos",condition:"Complete 100 dias com sessões de pelo menos 5 min ativos.",rarity:"Lendária",icon:"trophy",tone:"orange",test:s=>uniqueDays(s.workouts.filter(x=>x.active>=300)).size>=100,avatar:"🐉"},
];
export function newPlayer(name = "Jogador", appearance = defaultAppearance) {
  const character={appearance:validateAppearance(appearance),equipment:{...defaultEquipment}};
  return {profile:{name,avatar:"retrato",title:titles[0],target:null,frame:"Padrão",character},food:[],workouts:[],routines:{},rest:[],history:[],unlocked:{},titles:[titles[0]],avatars:avatars.slice(0,3),session:null,requests:[],xp:0};
}
export function duration(session, now) {
  const delta = Math.max(0,Math.floor((now-session.changed)/1000));
  return {active:session.active+(session.running?delta:0),rest:session.rest+(session.running?0:delta)};
}
const fail = message => {throw new Error(message);};
const clean = (value, max) => typeof value === "string" ? value.trim().replace(/\s+/g," ").slice(0,max) : "";
function number(value,min,max,optional = false) {
  if (value === null || value === undefined || value === "") return optional ? null : fail("Preencha os campos numéricos obrigatórios.");
  if (!["number","string"].includes(typeof value) || !Number.isFinite(Number(value)) || Number(value)<min || Number(value)>max) fail("Confira os valores informados.");
  return Number(value);
}
function routineDay(value) {
  if(!Number.isInteger(value) || value<1 || value>7) fail("Escolha um dia da semana válido.");
  return value;
}
function routinePlan(action) {
  const title=clean(action.title,61);
  if(!title || title.length>60) fail("Informe um título de até 60 caracteres.");
  if(!Array.isArray(action.exercises) || action.exercises.length<1 || action.exercises.length>12) {
    fail("Inclua de 1 a 12 exercícios na rotina.");
  }
  const exercises=Array.from(action.exercises,entry=>{
    const name=clean(entry?.name,76);
    if(!name || name.length>75) fail("Informe o nome de cada exercício em até 75 caracteres.");
    const sets=number(entry.sets,1,100,true), reps=number(entry.reps,1,1000,true);
    if((sets===null)!==(reps===null) || (sets!==null && (!Number.isInteger(sets)||!Number.isInteger(reps)))) {
      fail("Informe séries e repetições inteiras juntas ou deixe ambas vazias.");
    }
    return {name,sets,reps};
  });
  return {title,exercises};
}
function award(state,key,xp,label,now) {
  if (state.history.some(item=>item.key===key)) return false;
  state.xp+=xp;
  state.history.unshift({key,xp,label,at:now});
  return true;
}
function addItem(list, item) { if (item && !list.includes(item)) list.push(item); }
export function applyAction(previous, action, now = Date.now()) {
  if (!action || typeof action.id !== "string" || !/^[\w-]{16,70}$/.test(action.id)) fail("Registro inválido.");
  if (previous.requests.includes(action.id)) return previous;
  const state = structuredClone(previous);
  const day = dayKey(now);
  switch(action.type) {
    case "food": {
      const name = clean(action.name,90);
      const meal = action.meal;
      const unit = action.unit;
      if (!name || !meals.includes(meal) || !["g","mL","porção"].includes(unit)) fail("Informe alimento, unidade e refeição.");
      const item = {day,at:now,name,meal,unit,quantity:number(action.quantity,0.1,9999),kcal:number(action.kcal,0,5000),protein:number(action.protein,0,600,true),carbs:number(action.carbs,0,1250,true),fat:number(action.fat,0,550,true),estimated:action.estimated===true};
      const fingerprint = [item.name.toLowerCase(),meal,unit,item.quantity,item.kcal].join("|");
      if (state.food.some(entry=>entry.fingerprint===fingerprint && now-entry.at<120000)) fail("Esse alimento já foi registrado há instantes.");
      state.food.unshift({...item,fingerprint});
      award(state,"food@"+day+":"+meal,20,"Refeição registrada · "+meal,now);
      break;
    }
    case "rest":
      if(state.rest.some(entry=>entry.day===day)) fail("A recuperação de hoje já foi registrada.");
      if(state.workouts.some(entry=>entry.day===day) || state.session) fail("Registre a recuperação em um dia sem treino.");
      state.rest.unshift({day,at:now});
      break;
    case "routine-save": {
      const weekday=routineDay(action.day);
      const plan=routinePlan(action);
      state.routines??={};
      state.routines[weekday]=plan;
      state.requests.push(action.id);
      return state;
    }
    case "routine-delete": {
      const weekday=routineDay(action.day);
      if(state.routines) delete state.routines[weekday];
      state.requests.push(action.id);
      return state;
    }
    case "start":
      if (state.session) fail("Já existe uma sessão em andamento.");
      state.session={active:0,rest:0,changed:now,running:true,exercises:[]};
      if(action.day!==undefined) {
        const weekday=routineDay(action.day);
        const plan=state.routines?.[weekday];
        if(!plan) fail("Nenhuma rotina salva para esse dia.");
        state.session.routine={day:weekday,...structuredClone(plan)};
      }
      break;
    case "pause":
    case "resume": {
      if (!state.session || state.session.running !== (action.type==="pause")) fail("O cronômetro já mudou de estado.");
      Object.assign(state.session,duration(state.session,now),{changed:now,running:action.type==="resume"});
      break;
    }
    case "exercise": {
      if(!state.session || state.session.exercises.length>=60) fail("Inicie uma sessão com espaço para novos exercícios.");
      const {planIndex}=action;
      let planned;
      if(planIndex!==undefined) {
        const exercises=state.session.routine?.exercises;
        if(!Number.isInteger(planIndex) || planIndex<0 || !exercises?.[planIndex]) fail("Escolha um exercício da rotina em andamento.");
        if(state.session.exercises.some(exercise=>exercise.planIndex===planIndex)) fail("Este exercício da rotina já foi registrado.");
        planned=exercises[planIndex];
      }
      const name=planned?.name??clean(action.name,75);
      if(!name) fail("Informe o exercício.");
      const sets=number(action.sets,1,100,true), reps=number(action.reps,1,1000,true);
      const seconds=number(action.seconds,1,21600,true), load=number(action.load,0,2000,true);
      if ((sets===null)!==(reps===null) || (sets===null && seconds===null) || (sets!==null && (!Number.isInteger(sets)||!Number.isInteger(reps)))) fail("Informe séries e repetições inteiras ou a duração do exercício.");
      state.session.exercises.push({name,sets,reps,seconds,load,...(planned?{planIndex}:{})});
      break;
    }
    case "discard":
      if(!state.session) fail("Nenhuma sessão em andamento.");
      state.session=null;
      break;
    case "finish": {
      if(!state.session?.exercises.length) fail("Adicione pelo menos um exercício antes de finalizar.");
      const time=duration(state.session,now);
      if (time.active+time.rest>86400) fail("Sessão expirada. Descarte-a para começar outra.");
      const weight=number(action.weight,30,400,true);
      const met=({strength:[3.5,6],circuit:[3.5,6]})[action.intensity];
      const factor=weight===null?null:weight*time.active/3600;
      const energy=Array.isArray(met)&&factor&&time.active>=60?met.map(value=>Math.round((value-1)*factor)):null;
      const {routine,exercises}=state.session;
      state.workouts.unshift({day,at:now,...time,exercises,energy,...(routine?{routineTitle:routine.title}:{})});
      state.session=null;
      if(time.active>=300 && !state.rest.some(entry=>entry.day===day)) award(state,"train@"+day,60,"Sessão concluída",now);
      break;
    }
    case "profile": {
      const name=clean(action.name,40);
      if(!name || !state.avatars.includes(action.avatar) || !state.titles.includes(action.title)) fail("Confira as opções do perfil.");
      const frame=action.frame??"Padrão";
      if (frame!=="Padrão" && !(frame==="Aura de ferro" && state.unlocked["iron-week"])) fail("Moldura indisponível.");
      state.profile={...state.profile,name,avatar:action.avatar,title:action.title,target:number(action.target,1,9999,true),frame};
      break;
    }
    case "appearance":
      state.profile.character={...characterOf(state.profile),appearance:validateAppearance(action.appearance)};
      state.requests.push(action.id);
      return state;
    case "equip": {
      const {slot,item:id}=action;
      if(typeof slot!=="string" || !Object.hasOwn(slots,slot))fail("Escolha uma categoria de equipamento válida.");
      const item=cosmeticById(id);
      if(id!=="" && item?.slot!==slot)fail("Escolha um item desta categoria.");
      if(item && levelInfo(state.xp).level<item.level)fail("Item bloqueado até o nível "+item.level+".");
      const character=characterOf(state.profile);
      character.equipment[slot]=item?.id??defaultEquipment[slot];
      state.profile.character=character;
      state.requests.push(action.id);
      return state;
    }
    default: fail("Ação desconhecida.");
  }
  for (const mission of [...missionList(state,day),...missionList(state,day,true)]) {
    if (mission.value>=mission.total && award(state,mission.key,mission.xp,"Missão · "+mission.name,now)) addItem(state.titles,mission.title);
  }
  for (const badge of badges) {
    if (!state.unlocked[badge.id] && badge.test(state,day)) {
      state.unlocked[badge.id]=now;
      addItem(state.titles,badge.title);
      addItem(state.avatars,badge.avatar);
    }
  }
  state.requests.push(action.id);
  return state;
}
export function demoPlayer(now) {
  const s=newPlayer("Rafa");
  s.profile.target=2200;
  s.profile.title=titles[1];
  s.titles.push(titles[1]); s.avatars.push("🏹");
  const day=dayKey(now);
  const food=[1842,2180,1900,2390,1860,2030,1540,2090];
  const minutes=[42,0,35,50,0,31,28];
  for(let i=0;i<food.length;i++) {
    const d=shift(day,-i), at=now-i*86400000;
    s.food.push({day:d,at,name:"Aveia, iogurte e banana",meal:meals[0],quantity:310,unit:"g",kcal:Math.round(food[i]*.28),protein:21,carbs:51,fat:13,estimated:true});
    s.food.push({day:d,at,name:"Refeição registrada",meal:meals[1],quantity:1,unit:"porção",kcal:food[i]-Math.round(food[i]*.28),protein:62,carbs:146,fat:35,estimated:true});
    if(minutes[i]) s.workouts.push({day:d,at,active:minutes[i]*60,rest:520,demo:true,exercises:[{name:"Agachamento",sets:3,reps:10,load:40,seconds:null}]});
  }
  s.unlocked={"first-food":now-7*86400000,"first-workout":now-6*86400000,"iron-week":now};
  s.xp=7130;
  s.profile.frame="Aura de ferro";
  Object.assign(s.profile.character.equipment,{head:"headphones-01",top:"hoodie-01"});
  s.history=[...missionList(s,day),...missionList(s,day,true)]
    .filter(mission=>mission.value>=mission.total)
    .map(({key,xp,name})=>({key,xp,label:"Missão · "+name,at:now}));
  return s;
}
