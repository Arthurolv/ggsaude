import {characterOf,cosmeticById,defaultAppearance,defaultEquipment,slots,validateAppearance} from "./wardrobe.js";
import {generateProgram} from "./program.js";
import {equipmentLabels,exerciseById,exerciseByName,groupNames} from "./exercises.js";
import {shopItems} from "./forge.js";
import {challengeLengths,dayKey,flameStyles,modalities,questList,shift,startWeek,trainingStatus,validateTimeZone} from "./progression.js";

export {dayKey,shift,startWeek};

export const meals = ["Café da manhã", "Almoço", "Lanche", "Jantar", "Ceia"];
export const avatars = ["retrato", "⚡", "🌿", "🏹", "🐉"];
export const titles = ["Recruta", "Rotina em Dia", "Guardião do Equilíbrio", "Mestre da Consistência"];
export const goalByLevel = level => 250 + (level - 1) * 50;
export function levelInfo(xp) {
  let level = 1;
  while (xp >= goalByLevel(level)) xp -= goalByLevel(level++);
  return { level, xp, goal: goalByLevel(level), rank: level >= 15 ? "Titã" : level >= 8 ? "Guerreiro" : level >= 3 ? "Explorador" : "Recruta" };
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
const streakMilestones=[
  {id:"streak-warm",threshold:3,name:"Primeiras Chamas",condition:"Conclua 3 dias previstos em sequência.",rarity:"Comum",icon:"flame",tone:"orange",xp:45},
  {id:"streak-blazing",threshold:7,name:"Sete Treinos na Sequência",condition:"Conclua 7 dias previstos em sequência.",rarity:"Rara",icon:"flame",tone:"orange",xp:100,title:"Guardião da Forja"},
  {id:"streak-legendary",threshold:15,name:"Força Lendária",condition:"Conclua 15 dias previstos em sequência.",rarity:"Épica",icon:"flame",tone:"purple",xp:200,title:"Força Lendária"},
  {id:"streak-immortal",threshold:30,name:"Chama Imortal",condition:"Conclua 30 dias previstos em sequência.",rarity:"Lendária",icon:"flame",tone:"orange",xp:400,title:"Chama Imortal"}
];
const activityActions=new Set(["food","rest","finish","hydrate"]);
const questsEarned=state=>state.history.filter(event=>event.key.startsWith("quest/")).length;

export const badges = [
  {id:"first-food",name:"Primeiro Passo",condition:"Registre o primeiro alimento.",rarity:"Comum",icon:"foot",tone:"green",test:s=>s.food.length>0},
  {id:"first-workout",name:"Primeiro Treino",condition:"Conclua a primeira sessão com 5 min ativos.",rarity:"Comum",icon:"dumbbell",tone:"blue",test:s=>s.workouts.some(x=>x.active>=300)},
  {id:"iron-week",name:"Semana de Ferro",condition:"Registre refeições, treinos ou descanso por 7 dias seguidos.",rarity:"Rara",icon:"shield",tone:"blue",test:(s,t)=>streak(s,t)>=7,avatar:"🏹"},
  {id:"consistency",name:"Mestre da Consistência",condition:"Mantenha 30 dias ativos no seu diário, incluindo recuperação.",rarity:"Épica",icon:"gem",tone:"purple",test:s=>uniqueDays([...s.food,...s.rest,...s.workouts]).size>=30,title:titles[3]},
  {id:"centenary",name:"Centenário de Treinos",condition:"Complete 100 dias com sessões de pelo menos 5 min ativos.",rarity:"Lendária",icon:"trophy",tone:"orange",test:s=>uniqueDays(s.workouts.filter(x=>x.active>=300)).size>=100,avatar:"🐉"},
  ...streakMilestones.map(milestone=>({...milestone,test:(state,day,training=trainingStatus(state,day))=>training.best>=milestone.threshold})),
  {id:"quests-5",name:"Diário de Aventuras",condition:"Conclua 5 missões novas.",rarity:"Rara",icon:"target",tone:"blue",test:s=>questsEarned(s)>=5},
  {id:"quests-20",name:"Mestre das Missões",condition:"Conclua 20 missões novas.",rarity:"Épica",icon:"target",tone:"purple",test:s=>questsEarned(s)>=20,title:"Mestre das Missões"},
  {id:"personal-record",name:"Primeiro Recorde Pessoal",condition:"Supere um recorde em uma missão de evolução.",rarity:"Rara",icon:"chart",tone:"blue",test:s=>s.history.some(event=>event.key.startsWith("quest/personal-record@"))},
  {id:"first-week",name:"Primeira Semana",condition:"Vença o Guardião da Semana concluindo os dias previstos na agenda.",rarity:"Rara",icon:"shield",tone:"orange",test:s=>s.history.some(event=>event.key.startsWith("quest/training-week@"))},
  {id:"thirty-training-days",name:"Trinta Treinos Registrados",condition:"Conclua um treino em 30 dias diferentes.",rarity:"Épica",icon:"dumbbell",tone:"purple",test:s=>uniqueDays(s.workouts.filter(workout=>workout.exercises?.length)).size>=30},
  {id:"epic-mission",name:"Missão Épica Concluída",condition:"Complete sua primeira missão de dificuldade Épico.",rarity:"Épica",icon:"trophy",tone:"orange",test:s=>s.history.some(event=>event.difficulty==="Épico"||event.key.startsWith("quest/balance-30@"))},
];
export function newPlayer(name = "Jogador", appearance = defaultAppearance, timeZone) {
  const character={appearance:validateAppearance(appearance),equipment:{...defaultEquipment}};
  const localTime=timeZone===undefined?{}:{timeZone:validateTimeZone(timeZone)};
  return {profile:{name,avatar:"retrato",title:titles[0],target:null,frame:"Padrão",character},food:[],workouts:[],routines:{},rest:[],history:[],unlocked:{},titles:[titles[0]],avatars:avatars.slice(0,3),session:null,requests:[],xp:0,...localTime};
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
    const exercise=exerciseByName(name);
    return {name,sets,reps,...(exercise?{id:exercise.id}:{})};
  });
  return {title,exercises};
}
function scheduleDays(days) {
  if(!Array.isArray(days)||days.length<1||days.length>7||new Set(days).size!==days.length) {
    fail("Escolha pelo menos um dia válido, sem repetir datas.");
  }
  return days.map(routineDay).sort((a,b)=>a-b);
}
function saveSchedule(state,dates,today,now) {
  const days=scheduleDays(dates);
  const versions=state.schedule??=[];
  if(!versions.length)state.scheduleStartedAt=now;
  const effective=versions.length?shift(today,1):today;
  const pending=versions.at(-1)?.from>today;
  const current=versions.at(pending?-2:-1)?.days;
  if(pending)versions.pop();
  if(String(current)!==String(days))versions.push({from:effective,days});
}
function programPreferences(config) {
  if(!config||typeof config!=="object"||Array.isArray(config))fail("Preencha as informações para gerar a ficha.");
  const {goal,level,equipment,minutes,days,groups=[],limits=[],prefer="",avoid="",availableEquipment}=config;
  const validateOptions=(options,max=20)=>Array.isArray(options)&&options.length<=max&&options.every(entry=>typeof entry==="string"&&entry.length<=40);
  if(!validateOptions(groups)||!validateOptions(limits)||(availableEquipment!==undefined&&!validateOptions(availableEquipment,Object.keys(equipmentLabels).length))||typeof prefer!=="string"||typeof avoid!=="string"||prefer.length>160||avoid.length>160){
    fail("Confira as preferências e os movimentos a excluir.");
  }
  const specificEquipment=availableEquipment===undefined?{}:{availableEquipment:[...new Set(availableEquipment)]};
  return {goal,level,equipment,minutes,days:scheduleDays(days),groups:[...new Set(groups)],limits:[...new Set(limits)],prefer:prefer.trim(),avoid:avoid.trim(),...specificEquipment};
}
function plannedExercise(exercise) {
  const repLabel=String(exercise.reps);
  const count=Number(repLabel.match(/\d+/)?.[0]);
  const minutes=/\bmin(?:uto)?s?\b/i.test(repLabel);
  const timed=minutes||/\b(?:s|seg(?:undo)?s?)\b/i.test(repLabel);
  return {...exercise,repLabel,reps:timed?null:count,...(timed?{seconds:count*exercise.sets*(minutes?60:1)}:{})};
}
function sameMovement(first,second) {
  return first.id&&second.id?first.id===second.id:first.name===second.name;
}
function updateRoutine(previous,plan) {
  if(!previous)return plan;
  const remaining=[...previous.exercises];
  const unchanged=remaining.length===plan.exercises.length&&remaining.every((entry,index)=>sameMovement(entry,plan.exercises[index]));
  const exercises=plan.exercises.map(entry=>{
    const index=remaining.findIndex(before=>sameMovement(before,entry));
    if(index<0)return entry;
    const [before]=remaining.splice(index,1);
    const sameVolume=entry.sets===before.sets&&entry.reps===before.reps;
    const sameTimed=before.seconds&&entry.sets===null&&entry.reps===null;
    const {repLabel,seconds,...metadata}=before;
    return sameVolume||sameTimed?{...entry,...before}:{...metadata,...entry};
  });
  return unchanged?{...previous,...plan,exercises}:{...plan,exercises};
}
function startSession(state,day,now) {
  if(state.session)fail("Já existe uma sessão em andamento.");
  const session={active:0,rest:0,changed:now,running:true,exercises:[]};
  if(day!==undefined){
    const weekday=routineDay(day);
    const plan=state.routines?.[weekday];
    if(!plan)fail("Nenhuma rotina salva para esse dia.");
    if(!plan.exercises.length)fail("Esse dia foi reservado para descanso.");
    session.routine={day:weekday,...structuredClone(plan)};
  }
  state.session=session;
}
function refreshRoutineGroups(routine) {
  if(!Array.isArray(routine.groups))return;
  const exercises=routine.exercises.map(item=>exerciseById(item.id)??exerciseByName(item.name));
  if(exercises.every(Boolean)){
    const groups=new Set(exercises.flatMap(exercise=>exercise.groups));
    routine.groups=[...groups].map(group=>groupNames[group]);
  }
}
function replaceExercise(routine,index,action) {
  const exercise=routine?.exercises[index];
  const catalogId=item=>item.id??exerciseByName(item.name)?.id;
  const replacement=exercise?.alternatives?.find(item=>action.exerciseId!==undefined?catalogId(item)===action.exerciseId:item.name===action.name);
  if(!replacement)fail("Escolha uma alternativa disponível para esse exercício.");
  const original={name:exercise.name,cue:exercise.cue};
  const originalId=catalogId(exercise);
  if(originalId)original.id=originalId;
  const id=catalogId(replacement);
  if(id)exercise.id=id;
  else delete exercise.id;
  exercise.name=replacement.name;
  exercise.cue=replacement.cue;
  exercise.alternatives=exercise.alternatives.map(item=>item===replacement?original:item);
  refreshRoutineGroups(routine);
}
function findPlanned(session,index) {
  const exercise=Number.isInteger(index)&&index>=0?session?.routine?.exercises[index]:undefined;
  if(!exercise)fail("Escolha um exercício da rotina em andamento.");
  return exercise;
}
function updateSeries(aggregate) {
  let reps=null,load=null,seconds=null;
  for(const set of aggregate.series){
    if(set.reps!==null)reps=Math.max(reps??0,set.reps);
    if(set.load!==null)load=Math.max(load??0,set.load);
    if(set.seconds!==null)seconds=(seconds??0)+set.seconds;
  }
  Object.assign(aggregate,{sets:aggregate.series.length,reps,load,seconds});
}
function writeCoins(state,key,amount,label,at) {
  state.coins+=amount;
  (state.coinHistory??=[]).unshift({key,amount,label,at});
}
function openWallet(state,now) {
  if(state.coins!==undefined)return;
  state.coins=0;
  const initial=Math.floor(state.xp/10);
  if(initial>0)writeCoins(state,"balance/initial",initial,"Progresso anterior",now);
}
function award(state,key,xp,label,now,metadata) {
  if (state.history.some(item=>item.key===key)) return false;
  openWallet(state,now);
  state.xp+=xp;
  state.history.unshift({key,xp,label,at:now,...metadata});
  const coins=Math.floor(xp/10);
  if(coins>0)writeCoins(state,"xp/"+key,coins,label,now);
  return true;
}
function addItem(list, item) { if (item && !list.includes(item)) list.push(item); }
export function applyAction(previous, action, now = Date.now()) {
  if (!action || typeof action.id !== "string" || !/^[\w-]{16,70}$/.test(action.id)) fail("Registro inválido.");
  if (previous.requests.includes(action.id)) return previous;
  const state = structuredClone(previous);
  const day = dayKey(now,state.timeZone);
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
    case "measure": {
      const weight=number(action.weight,20,500,true),waist=number(action.waist,20,400,true);
      if(weight===null&&waist===null)fail("Informe o peso ou a medida da cintura.");
      const measurements=state.measurements??=[];
      const index=measurements.findIndex(entry=>entry.day===day);
      if(index<0)measurements.unshift({day,weight,waist});
      else {
        const current=measurements[index];
        measurements[index]={day,weight:weight??current.weight,waist:waist??current.waist};
      }
      state.requests.push(action.id);
      return state;
    }
    case "hydrate":
      if(state.hydration?.includes(day))return previous;
      (state.hydration??=[]).push(day);
      break;
    case "schedule":
      saveSchedule(state,action.days,day,now);
      state.requests.push(action.id);
      return state;
    case "flame-style": {
      const style=flameStyles.find(item=>item.id===action.style);
      if(!style || trainingStatus(state,day).best<style.threshold)fail("Esse visual da espada ainda está bloqueado.");
      state.flameStyle=style.id;
      state.requests.push(action.id);
      return state;
    }
    case "forge-buy": {
      const item=shopItems.find(entry=>entry.id===action.item);
      if(!item)fail("Escolha um item da forja.");
      const owned=state.forgeOwned??=[];
      if(owned.includes(item.id))fail("Este item já está no seu inventário.");
      openWallet(state,now);
      if(state.coins<item.cost)fail("Moedas insuficientes para este item.");
      writeCoins(state,"buy/"+item.id,-item.cost,"Forja · "+item.name,now);
      owned.push(item.id);
      state.requests.push(action.id);
      return state;
    }
    case "forge-equip": {
      const item=shopItems.find(entry=>entry.id===action.item);
      const slot=item?.slot??action.slot;
      if(!shopItems.some(entry=>entry.slot===slot)||(action.item!==""&&(!item||!state.forgeOwned?.includes(item.id)))) {
        fail("Escolha uma peça do seu inventário.");
      }
      const equipped=state.forgeEquipped??={};
      if(item)equipped[slot]=item.id;
      else delete equipped[slot];
      state.requests.push(action.id);
      return state;
    }
    case "challenge-enroll": {
      const {duration}=action;
      if(!challengeLengths.includes(duration))fail("Escolha um desafio de 7, 14 ou 30 dias.");
      const challenges=state.challenges??=[];
      const last=challenges.at(-1);
      if(last && day<=shift(last.from,last.duration-1))fail("Já existe um desafio em andamento.");
      challenges.push({from:day,duration,startedAt:now,hydratedAtStart:Boolean(state.hydration?.includes(day))});
      state.requests.push(action.id);
      return state;
    }
    case "program-save": {
      const preferences=programPreferences(action.config);
      const generated=generateProgram(preferences);
      const startDay=action.startDay===undefined?undefined:routineDay(action.startDay);
      if(startDay!==undefined&&!generated.days.some(day=>day.day===startDay&&day.exercises.length))fail("Escolha um treino gerado para iniciar.");
      state.routines??={};
      if(action.replace!==true&&generated.days.some(({day})=>state.routines[day])) {
        fail("Já existe uma ficha nesses dias. Confirme a substituição.");
      }
      for(const {day,title,goal,groups,minutes,exercises} of generated.days){
        state.routines[day]={title,goal,groups,minutes,split:generated.split,exercises:exercises.map(plannedExercise)};
      }
      state.trainingPreferences=preferences;
      if(action.syncSchedule===true) {
        const trainingDays=generated.days.filter(session=>session.groups.length>0).map(session=>session.day);
        if(trainingDays.length)saveSchedule(state,trainingDays,day,now);
      }
      if(startDay!==undefined)startSession(state,startDay,now);
      state.requests.push(action.id);
      return state;
    }
    case "program-alternative": {
      const weekday=routineDay(action.day);
      if(!Number.isInteger(action.index)||action.index<0)fail("Escolha o exercício da ficha.");
      replaceExercise(state.routines?.[weekday],action.index,action);
      state.requests.push(action.id);
      return state;
    }
    case "routine-save": {
      const weekday=routineDay(action.day);
      const plan=routinePlan(action);
      state.routines??={};
      state.routines[weekday]=updateRoutine(state.routines[weekday],plan);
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
      startSession(state,action.day,now);
      break;
    case "pause":
    case "resume": {
      if (!state.session || state.session.running !== (action.type==="pause")) fail("O cronômetro já mudou de estado.");
      Object.assign(state.session,duration(state.session,now),{changed:now,running:action.type==="resume"});
      delete state.session.restUntil;
      break;
    }
    case "session-alternative": {
      const {session}=state;
      findPlanned(session,action.index);
      if(session.exercises.some(entry=>entry.planIndex===action.index))fail("Conclua este exercício com a alternativa já registrada.");
      replaceExercise(session.routine,action.index,action);
      state.requests.push(action.id);
      return state;
    }
    case "log-set": {
      const {session}=state;
      const {planIndex}=action;
      const planned=findPlanned(session,planIndex);
      const reps=number(action.reps,1,1000,true),load=number(action.load,0,2000,true),seconds=number(action.seconds,1,21600,true);
      if((reps===null&&seconds===null)||(reps!==null&&!Number.isInteger(reps))||(seconds!==null&&!Number.isInteger(seconds))) {
        fail("Informe repetições inteiras ou a duração em segundos para esta série.");
      }
      let aggregate=session.exercises.find(entry=>entry.planIndex===planIndex);
      if(aggregate&&!aggregate.series)fail("Este exercício já foi registrado como um bloco.");
      if(!aggregate){
        if(session.exercises.length>=60)fail("A sessão já tem 60 exercícios registrados.");
        const id=planned.id??exerciseByName(planned.name)?.id;
        aggregate={name:planned.name,planIndex,series:[],...(id?{id}:{})};
        session.exercises.push(aggregate);
      }
      if(aggregate.series.length>=100)fail("Este exercício já tem 100 séries registradas.");
      aggregate.series.push({id:action.id,reps,load,seconds});
      updateSeries(aggregate);
      if(action.startRest===true&&Number.isFinite(planned.restSeconds)&&planned.restSeconds>0){
        Object.assign(session,duration(session,now),{changed:now,running:false,restUntil:now+planned.restSeconds*1000});
      }
      state.requests.push(action.id);
      return state;
    }
    case "remove-set": {
      const {session}=state;
      const {planIndex}=action;
      findPlanned(session,planIndex);
      const exercise=session.exercises.find(entry=>entry.planIndex===planIndex);
      const index=exercise?.series?.findIndex(set=>set.id===action.setId)??-1;
      if(index<0)fail("A série informada não está nesta sessão.");
      exercise.series.splice(index,1);
      if(exercise.series.length)updateSeries(exercise);
      else session.exercises.splice(session.exercises.indexOf(exercise),1);
      state.requests.push(action.id);
      return state;
    }
    case "exercise": {
      if(!state.session || state.session.exercises.length>=60) fail("Inicie uma sessão com espaço para novos exercícios.");
      const {planIndex}=action;
      let planned;
      if(planIndex!==undefined) {
        planned=findPlanned(state.session,planIndex);
        if(state.session.exercises.some(exercise=>exercise.planIndex===planIndex)) fail("Este exercício da rotina já foi registrado.");
      }
      const name=planned?.name??clean(action.name,75);
      if(!name) fail("Informe o exercício.");
      const sets=number(action.sets,1,100,true), reps=number(action.reps,1,1000,true);
      const seconds=number(action.seconds,1,21600,true), load=number(action.load,0,2000,true);
      if ((sets===null)!==(reps===null) || (sets===null && seconds===null) || (sets!==null && (!Number.isInteger(sets)||!Number.isInteger(reps)))) fail("Informe séries e repetições inteiras ou a duração do exercício.");
      const id=planned?.id??exerciseByName(name)?.id;
      state.session.exercises.push({name,sets,reps,seconds,load,...(planned?{planIndex}:{}),...(id?{id}:{})});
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
      const modality=action.modality||null;
      if(modality&&!modalities.some(item=>item.id===modality))fail("Escolha uma modalidade válida.");
      const {routine,exercises}=state.session;
      const rpgValid=time.active>=300&&!state.rest.some(entry=>entry.day===day);
      const workout={day,at:now,...time,exercises,energy,rpgValid};
      if(modality)workout.modality=modality;
      if(routine){
        const recorded=new Map(exercises.map(exercise=>[exercise.planIndex,exercise]));
        workout.routineTitle=routine.title;
        workout.routineGroups=routine.groups??[];
        workout.routineComplete=routine.exercises.every((planned,index)=>{
          const exercise=recorded.get(index);
          return exercise&&(exercise.series?exercise.series.length>=(planned.sets??1):exercise.sets===null||exercise.sets>=(planned.sets??1));
        });
      }
      state.workouts.unshift(workout);
      state.session=null;
      if(rpgValid)award(state,"train@"+day,60,"Sessão concluída",now);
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
  const training=trainingStatus(state,day);
  if(activityActions.has(action.type)){
    state.progressionStartedAt??=now;
    for(const quest of questList(state,day)){
      if(quest.status!=="expired"&&quest.value>=quest.total&&award(state,quest.key,quest.xp,"Missão · "+quest.name,now,{difficulty:quest.difficulty,category:quest.category,endDay:quest.endDay}))addItem(state.titles,quest.title);
    }
    for(const milestone of streakMilestones){
      if(training.best>=milestone.threshold)award(state,"streak/"+milestone.id,milestone.xp,"Espada · "+milestone.name,now);
    }
  }
  for (const badge of badges) {
    if (!state.unlocked[badge.id] && badge.test(state,day,training)) {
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
