
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {test} from "node:test";
import {applyAction,dayKey,demoPlayer,newPlayer,missionList,levelInfo,shift} from "./web/game.js";
import {characterOf,defaultAppearance,defaultEquipment,nextCosmetic,unlockedCosmetics} from "./web/wardrobe.js";
import {playerApi} from "./worker.js";
import {questList,trainingStatus,trainingCalendar,validateTimeZone} from "./web/progression.js";
import {shopItems} from "./web/forge.js";
import {equipmentLabels} from "./web/exercises.js";

const now=Date.parse("2026-12-09T19:00:00Z");
const food={type:"food",name:"Aveia",meal:"Café da manhã",unit:"g",quantity:40,kcal:150,estimated:true};
const action=(type,fields={})=>({id:crypto.randomUUID(),type,...fields});
const programConfig={goal:"hypertrophy",level:"beginner",equipment:"gym",minutes:45,days:[1,3,5],groups:["chest"],limits:[],prefer:"",avoid:""};

test("bloqueia duplicatas e concede XP por categoria de refeição",()=>{
  const first=action("food",food);
  let player=applyAction(newPlayer(),first,now);
  assert.equal(player.xp,20);
  assert.equal(applyAction(player,first,now),player);
  assert.throws(()=>applyAction(player,action("food",food),now),/já foi registrado/);
  player=applyAction(player,action("food",{...food,name:"Iogurte"}),now);
  assert.equal(player.xp,20);
  player=applyAction(player,action("food",{...food,meal:"Almoço"}),now);
  assert.equal(player.xp,90);
  assert.ok(player.unlocked["first-food"]);
  assert.equal(player.food[0].protein,null);
});

function runWorkout(player,start) {
  player=applyAction(player,action("start"),start);
  player=applyAction(player,action("exercise",{name:"Remada",sets:3,reps:8,load:20}),start+1000);
  player=applyAction(player,action("pause"),start+180000);
  player=applyAction(player,action("resume"),start+240000);
  return applyAction(player,action("finish",{weight:72,intensity:"strength"}),start+360000);
}
test("cronômetro separa atividade e descanso e limita XP",()=>{
  let player=runWorkout(newPlayer(),now);
  assert.equal(player.workouts[0].active,300);
  assert.equal(player.workouts[0].rest,60);
  assert.deepEqual(player.workouts[0].energy,[15,30]);
  assert.equal(player.xp,140);
  player=runWorkout(player,now+600000);
  assert.equal(player.xp,140);
  assert.equal(player.workouts.length,2);
});

test("recuperação exclui XP de treino no mesmo dia",()=>{
  let player=applyAction(newPlayer(),action("rest"),now);
  assert.equal(player.xp,130);
  assert.equal(levelInfo(player.xp).level,1);
  player=runWorkout(player,now);
  const missions=missionList(player,dayKey(now));
  assert.equal(missions[1].value,0);
  assert.equal(missions[2].value,1);
  assert.equal(player.xp,130);
  player=applyAction(player,action("rest"),now+86400000);
  player=applyAction(player,action("food",food),now+86400000);
  player=applyAction(player,action("food",{...food,meal:"Almoço"}),now+86400000);
  assert.equal(levelInfo(player.xp).level,2);
});

test("a API isola jogadores e resolve atualizações concorrentes",async()=>{
  const sql=new DatabaseSync(":memory:");
  for(const migration of ["0000_players.sql","0001_accounts.sql"]) {
    sql.exec(readFileSync(new URL("./drizzle/"+migration,import.meta.url),"utf8"));
  }
  for(const id of ["a","b"]) {
    sql.prepare("INSERT INTO gg_accounts (id,email,password_salt,password_hash,recovery_hash,created_at) VALUES (?,?,?,?,?,?)")
      .run(id,id+"@example.test","salt","placeholder","placeholder-"+id,now);
  }
  const db={prepare(query){return {bind(...args){return {
    first:async()=>sql.prepare(query).get(...args),
    run:async()=>({meta:sql.prepare(query).run(...args)})
  };}};}};
  function call(id,body,origin="https://site.test") {
    const headers={"Content-Type":"application/json",Origin:origin};
    return playerApi(
      new Request("https://site.test/api/player",{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined}),
      db,
      id?{id,playerId:id,email:id+"@example.test"}:null
    );
  }
  assert.equal((await call(null,action("enroll"))).status,401);
  assert.equal((await call("a",action("enroll"),"https://other.test")).status,403);
  const enrolled=await call("a",action("enroll",{name:"A"}));
  assert.deepEqual((await enrolled.json()).player.profile.character,{appearance:defaultAppearance,equipment:defaultEquipment});
  assert.equal((await call("b",action("enroll",{name:"B",appearance:{skin:"invalid",hair:"waves",hairColor:"ink"}}))).status,422);
  const appearance={skin:"deep",hair:"bun",hairColor:"silver"};
  assert.equal((await call("b",action("enroll",{name:"B",appearance}))).status,200);
  const locked=await call("a",action("equip",{slot:"head",item:"headphones-01",level:999}));
  assert.equal(locked.status,422);
  const event=action("food",food);
  const responses=await Promise.all([call("a",event),call("a",event),call("a",action("food",{...food,meal:"Almoço"}))]);
  assert.ok(responses.every(r=>r.status===200));
  const {player:a}=await (await call("a")).json();
  const {player:b}=await (await call("b")).json();
  assert.equal(a.food.length,2);
  assert.equal(a.xp,90);
  assert.equal(b.food.length,0);
  assert.deepEqual(b.profile.character.appearance,appearance);
  const exercises=Array.from({length:12},()=>({name:"練".repeat(75),sets:100,reps:1000}));
  assert.equal((await call("b",action("routine-save",{day:7,title:"練".repeat(60),exercises}))).status,200);
  const {player:updatedB}=await (await call("b")).json();
  assert.equal(updatedB.routines[7].exercises.length,12);
  assert.equal(updatedB.xp,0);
  assert.deepEqual((await (await call("a")).json()).player.routines,{});
  const generated=await call("b",action("program-save",{config:programConfig,syncSchedule:true,startDay:1}));
  assert.equal(generated.status,200);
  const {player:savedB}=await (await call("b")).json();
  assert.deepEqual(savedB.trainingPreferences,programConfig);
  assert.ok(savedB.routines[1].groups.includes("Peito"));
  assert.equal(savedB.routines[7].exercises.length,12);
  assert.equal(savedB.xp,0);
  assert.deepEqual(savedB.session.exercises,[]);
  assert.ok(savedB.session.routine.exercises[0].id);
  assert.equal((await call("b",action("log-set",{planIndex:0,reps:9,load:10.5}))).status,200);
  const {player:resumed}=await (await call("b")).json();
  assert.equal(resumed.session.exercises[0].series[0].load,10.5);
  assert.equal(resumed.session.exercises[0].id,savedB.session.routine.exercises[0].id);
  assert.equal(resumed.xp,0);
  assert.equal((await (await call("a")).json()).player.session,null);
});

test("XP desbloqueia cosméticos e permite equipar ou restaurar a peça inicial",()=>{
  let player=newPlayer();
  const equip=(slot,item)=>action("equip",{slot,item});
  assert.equal(nextCosmetic(1).id,"headphones-01");
  assert.equal(unlockedCosmetics(1).some(item=>item.id==="headphones-01"),false);
  assert.throws(()=>applyAction(player,equip("head","headphones-01"),now),/bloqueado até o nível 2/);
  assert.throws(()=>applyAction(player,equip("feet","headphones-01"),now),/desta categoria/);

  player=applyAction(player,action("rest"),now);
  player=applyAction(player,action("rest"),now+86400000);
  player=applyAction(player,action("food",food),now+86400000);
  player=applyAction(player,action("food",{...food,meal:"Almoço"}),now+86400000);
  assert.equal(levelInfo(player.xp).level,2);
  assert.equal(unlockedCosmetics(2).some(item=>item.id==="headphones-01"),true);
  assert.throws(()=>applyAction(player,equip("top","hoodie-01"),now+86400000),/bloqueado até o nível 3/);
  const xp=player.xp;
  player=applyAction(player,equip("head","headphones-01"),now+86400000);
  assert.equal(player.profile.character.equipment.head,"headphones-01");
  player=applyAction(player,equip("head",""),now+86400000);
  assert.deepEqual(player.profile.character.equipment,defaultEquipment);
  assert.equal(player.xp,xp);
});

test("perfis anteriores têm aparência inicial e edições preservam o personagem",()=>{
  const legacy=newPlayer();
  delete legacy.profile.character;
  assert.deepEqual(characterOf(legacy.profile),{appearance:defaultAppearance,equipment:defaultEquipment});
  assert.throws(()=>applyAction(legacy,action("appearance",{appearance:null}),now),/Escolha um tom de pele/);
  const appearance={skin:"umber",hair:"crop",hairColor:"copper"};
  let player=applyAction(legacy,action("appearance",{appearance}),now);
  assert.deepEqual(player.profile.character.appearance,appearance);
  player=applyAction(player,action("profile",{name:"Nina",avatar:"retrato",title:"Recruta",target:2200}),now);
  assert.deepEqual(player.profile.character,{appearance,equipment:defaultEquipment});
  assert.equal(player.xp,0);
  assert.equal(legacy.profile.character,undefined);
});

test("demonstração fica a uma refeição do próximo item",()=>{
  const demo=demoPlayer(now);
  assert.equal(levelInfo(demo.xp).level,13);
  assert.equal(nextCosmetic(13).id,"visor-01");
  const player=applyAction(demo,action("food",{...food,meal:"Lanche"}),now);
  assert.equal(player.xp-demo.xp,20);
  assert.equal(levelInfo(player.xp).level,14);
  assert.equal(unlockedCosmetics(14).some(item=>item.id==="visor-01"),true);
});

const mondayPlan={day:1,title:"Treino de força",exercises:[
  {name:"Remada",sets:3,reps:10},
  {name:"Prancha",sets:null,reps:null}
]};

test("cria, edita e remove rotinas semanais em perfis antigos sem conceder XP",()=>{
  const legacy=newPlayer();
  delete legacy.routines;
  legacy.food=demoPlayer(now).food;
  let player=applyAction(legacy,action("routine-save",mondayPlan),now);
  assert.deepEqual(player.routines[1],{title:mondayPlan.title,exercises:mondayPlan.exercises});
  player=applyAction(player,action("routine-save",{...mondayPlan,day:7,title:"  Outra   rotina  "}),now);
  player=applyAction(player,action("routine-save",{...mondayPlan,title:"Força A"}),now);
  assert.equal(player.routines[1].title,"Força A");
  const removal=action("routine-delete",{day:1});
  player=applyAction(player,removal,now);
  assert.equal(applyAction(player,removal,now),player);
  player=applyAction(player,action("routine-delete",{day:1}),now);
  assert.equal(player.routines[1],undefined);
  assert.equal(player.routines[7].title,"Outra rotina");
  assert.equal(legacy.routines,undefined);
  assert.equal(player.xp,0);
  assert.deepEqual(player.history,[]);
});

test("valida o dia e os limites de texto e exercícios da rotina",()=>{
  const player=newPlayer();
  const save=fields=>applyAction(player,action("routine-save",{...mondayPlan,...fields}),now);
  assert.throws(()=>save({day:0}),/dia da semana/);
  assert.throws(()=>save({day:"2"}),/dia da semana/);
  assert.throws(()=>save({title:" "}),/título/);
  assert.throws(()=>save({title:"a".repeat(61)}),/título/);
  assert.throws(()=>save({exercises:[]}),/1 a 12/);
  assert.throws(()=>save({exercises:Array(13).fill(mondayPlan.exercises[0])}),/1 a 12/);
  assert.throws(()=>save({exercises:[{name:"a".repeat(76)}]}),/nome/);
  assert.throws(()=>save({exercises:[{name:"Remada",sets:3}]}),/inteiras juntas/);
  assert.throws(()=>save({exercises:[{name:"Remada",sets:2.5,reps:10}]}),/inteiras juntas/);
  assert.throws(()=>applyAction(player,action("start",{day:1}),now),/Nenhuma rotina salva/);
});

test("sessão usa a versão da rotina capturada ao iniciar e salva só exercícios realizados",()=>{
  let player=applyAction(newPlayer(),action("routine-save",mondayPlan),now);
  player=applyAction(player,action("start",{day:1}),now);
  const original=structuredClone(player.session.routine);
  assert.deepEqual(original,mondayPlan);
  assert.deepEqual(player.session.exercises,[]);
  assert.throws(()=>applyAction(player,action("finish"),now+300000),/pelo menos um exercício/);
  player=applyAction(player,action("routine-save",{...mondayPlan,title:"Força B",exercises:[{name:"Leg press"}]}),now);
  assert.deepEqual(player.session.routine,original);
  player=applyAction(player,action("routine-delete",{day:1}),now);
  assert.deepEqual(player.session.routine,original);
  assert.throws(()=>applyAction(player,action("exercise",{planIndex:2,sets:3,reps:12}),now),/rotina em andamento/);

  const first=action("exercise",{planIndex:0,sets:2,reps:8,load:24});
  player=applyAction(player,first,now+1000);
  assert.equal(applyAction(player,first,now+1000),player);
  assert.throws(()=>applyAction(player,action("exercise",{planIndex:0,sets:3,reps:10}),now+2000),/já foi registrado/);
  player=applyAction(player,action("exercise",{name:"Corrida",seconds:60}),now+2000);
  assert.equal(player.xp,0);
  player=applyAction(player,action("finish"),now+300000);
  assert.equal(player.workouts[0].routineTitle,"Treino de força");
  assert.deepEqual(player.workouts[0].exercises,[
    {name:"Remada",sets:2,reps:8,load:24,seconds:null,planIndex:0},
    {name:"Corrida",sets:null,reps:null,load:null,seconds:60}
  ]);
  assert.equal(player.xp,140);
  assert.equal(player.session,null);
});

const monday=Date.parse("2026-12-14T18:00:00Z");
const later=(day,parents=monday)=>parents+day*86400000;
function finishRecordedWorkout(player,start,exercise={name:"Remada",sets:3,reps:8,load:20},modality,seconds=300) {
  player=applyAction(player,action("start"),start);
  player=applyAction(player,action("exercise",exercise),start+1000);
  return applyAction(player,action("finish",{modality}),start+seconds*1000);
}

test("sequência usa dias previstos únicos, preserva a marca e zera só após o dia perdido",()=>{
  let player=applyAction(newPlayer(),action("schedule",{days:[5,3,1]}),monday);
  const summary=(date)=>trainingStatus(player,dayKey(date));
  player=finishRecordedWorkout(player,monday+120000);
  player=finishRecordedWorkout(player,monday+480000);
  assert.equal(summary(monday).current,1);
  player=finishRecordedWorkout(player,later(1));
  assert.equal(summary(later(1)).current,1);
  assert.equal(summary(later(2)).current,1);
  player=finishRecordedWorkout(player,later(2));
  player=finishRecordedWorkout(player,later(4));
  assert.equal(summary(later(4)).stage.id,"warm");
  assert.equal(summary(later(7)).current,3);
  const xp=player.xp;
  assert.equal(summary(later(8)).current,0);
  assert.equal(summary(later(8)).best,3);
  assert.equal(summary(later(8)).reset,dayKey(later(7)));
  assert.deepEqual(summary(later(8)).runs,[{start:dayKey(monday),end:dayKey(later(4)),count:3}]);
  const boss=questList(player,dayKey(later(4))).find(quest=>quest.category==="boss");
  assert.equal(boss.status,"done");
  assert.equal(boss.total,3);
  assert.equal(boss.endDay,dayKey(later(6)));
  assert.equal(player.history.filter(event=>event.key===boss.key).length,1);
  assert.ok(player.unlocked["first-week"]);
  assert.equal(player.history.filter(event=>event.key==="streak/streak-warm").length,1);
  assert.ok(player.unlocked["streak-warm"]);
  assert.throws(()=>applyAction(player,action("flame-style",{style:"gold"}),later(8)),/bloqueado/);
  player=applyAction(player,action("flame-style",{style:"copper"}),later(8));
  assert.equal(player.flameStyle,"copper");
  assert.equal(player.xp,xp);
});

test("mudanças na agenda valem no dia seguinte e treinos anteriores não entram retroativamente",()=>{
  let player=finishRecordedWorkout(newPlayer(),monday-360000);
  player=applyAction(player,action("schedule",{days:[1,3]}),monday);
  assert.equal(trainingStatus(player,dayKey(monday)).current,0);
  player=finishRecordedWorkout(player,monday+120000);
  player=applyAction(player,action("schedule",{days:[2,4]}),monday+240000);
  const current=trainingStatus(player,dayKey(monday));
  assert.deepEqual(current.days,[1,3]);
  assert.deepEqual(current.pendingDays,[2,4]);
  assert.equal(current.pendingFrom,dayKey(later(1)));
  assert.equal(current.best,1);
  const tomorrow=trainingStatus(player,dayKey(later(1)));
  assert.deepEqual(tomorrow.days,[2,4]);
  assert.equal(tomorrow.current,1);
  assert.equal(tomorrow.plannedToday,true);
  assert.deepEqual(tomorrow.recent.at(-1),{day:dayKey(later(1)),planned:true,status:"planned"});
  assert.equal(trainingStatus(player,dayKey(later(2))).current,0);
});

test("desafio de sete dias considera check-ins posteriores à adesão e paga uma vez",()=>{
  let player=applyAction(newPlayer(),action("hydrate"),monday-1000);
  player=applyAction(player,action("challenge-enroll",{duration:7}),monday);
  const day=dayKey(monday);
  const key="quest/balance-7@"+day;
  const challenge=(date)=>questList(player,dayKey(date)).find(quest=>quest.key===key);
  assert.equal(challenge(monday).value,0);
  assert.throws(()=>applyAction(player,action("challenge-enroll",{duration:14}),monday),/andamento/);
  player=applyAction(player,action("hydrate"),later(1));
  player=applyAction(player,action("food",food),later(2));
  player=applyAction(player,action("rest"),later(3));
  assert.equal(challenge(later(3)).status,"progress");
  const last=action("hydrate");
  player=applyAction(player,last,later(4));
  assert.equal(challenge(later(4)).status,"done");
  assert.equal(challenge(later(4)).value,4);
  assert.ok(player.titles.includes("Estratégia Faísca"));
  assert.equal(applyAction(player,last,later(4)),player);
  player=applyAction(player,action("hydrate"),later(5));
  assert.equal(player.history.filter(entry=>entry.key===key).length,1);
  assert.equal(challenge(later(7)).status,"done");
  player=applyAction(player,action("challenge-enroll",{duration:14}),later(7));
  assert.equal(player.challenges.length,2);
});

test("programa preserva dias avulsos, alternativas reversíveis e mede grupos concluídos",()=>{
  let player=applyAction(newPlayer(),action("routine-save",{...mondayPlan,day:7}),monday);
  player=applyAction(player,action("program-save",{config:programConfig,syncSchedule:true}),monday);
  assert.equal(player.routines[7].title,mondayPlan.title);
  assert.equal(player.xp,0);
  assert.throws(()=>applyAction(player,action("program-save",{config:programConfig}),monday),/substituição/);
  const source=structuredClone(player.routines[1]);
  const index=source.exercises.findIndex(exercise=>exercise.alternatives.length>0);
  const original=source.exercises[index];
  const alternative=original.alternatives[0];
  player=applyAction(player,action("program-alternative",{day:1,index,name:alternative.name}),monday);
  assert.equal(player.routines[1].exercises[index].name,alternative.name);
  player=applyAction(player,action("program-alternative",{day:1,index,name:original.name}),monday);
  assert.deepEqual(player.routines[1],source);
  const rename={day:1,title:"Personalizada",exercises:source.exercises.map(({name,sets,reps})=>({name,sets:reps===null?null:sets,reps}))};
  player=applyAction(player,action("routine-save",rename),monday);
  assert.deepEqual(player.routines[1],{...source,title:rename.title});

  player=applyAction(player,action("start",{day:1}),monday+1000);
  const {exercises}=player.session.routine;
  const record=(index)=>action("exercise",{planIndex:index,seconds:60});
  player=applyAction(player,record(0),monday+2000);
  player=applyAction(player,action("finish"),monday+301000);
  assert.equal(player.workouts[0].routineComplete,false);
  assert.equal(player.workouts[0].rpgValid,true);
  const groupQuest=()=>questList(player,dayKey(monday)).find(quest=>quest.key.startsWith("quest/group-coverage@"));
  assert.equal(groupQuest().value,0);

  player=applyAction(player,action("start",{day:1}),monday+361000);
  for(let i=0;i<exercises.length;i++)player=applyAction(player,record(i),monday+362000+i);
  player=applyAction(player,action("finish"),monday+661000);
  assert.equal(player.workouts[0].routineComplete,true);
  assert.deepEqual(player.workouts[0].routineGroups,source.groups);
  assert.equal(groupQuest().value,source.groups.length);

  const boosted={...programConfig,days:[1,2,3,4,5,6,7]};
  const scheduled=applyAction(newPlayer(),action("program-save",{config:boosted,syncSchedule:true}),monday);
  const activeDays=trainingStatus(scheduled,dayKey(monday)).days;
  assert.equal(Object.keys(scheduled.routines).length,7);
  assert.ok(activeDays.length>0&&activeDays.length<7);
  assert.ok(activeDays.every(day=>scheduled.routines[day].groups.length>0));
});

test("recordes e modalidade nova avançam a missão uma vez por período",()=>{
  let player=finishRecordedWorkout(newPlayer(),monday,{name:"Remada",sets:3,reps:8,load:20},"strength");
  let quests=questList(player,dayKey(monday));
  assert.equal(quests.find(item=>item.key.startsWith("quest/personal-record@")).value,0);
  player=finishRecordedWorkout(player,later(1),{name:"Remada",sets:3,reps:9,load:20},"strength");
  player=finishRecordedWorkout(player,later(2),{name:"Corrida",seconds:60},"cardio");
  quests=questList(player,dayKey(later(2)));
  for(const id of ["personal-record","novel-exercise","novel-modality"]) {
    assert.equal(quests.find(item=>item.key.startsWith("quest/"+id+"@")).status,"done");
    assert.equal(player.history.filter(entry=>entry.key.startsWith("quest/"+id+"@")).length,1);
  }
  assert.ok(player.unlocked["personal-record"]);
});

test("registra, corrige e agrega séries reais, com descanso e instantâneo da alternativa",()=>{
  const player=newPlayer();
  player.routines[1]={title:"Remadas",groups:["Costas"],exercises:[{
    id:"remada",name:"Remada",sets:2,reps:10,restSeconds:60,cue:"Mantenha o controle.",
    alternatives:[{id:"remada-sentada",name:"Remada sentada",cue:"Controle o retorno."}]
  }]};
  let active=applyAction(player,action("start",{day:1}),monday);
  active=applyAction(active,action("session-alternative",{index:0,exerciseId:"remada-sentada"}),monday+1000);
  assert.equal(active.session.routine.exercises[0].id,"remada-sentada");
  assert.equal(active.session.routine.exercises[0].alternatives[0].id,"remada");
  assert.equal(active.routines[1].exercises[0].id,"remada");
  assert.throws(()=>applyAction(active,action("log-set",{planIndex:0}),monday),/Informe repetições/);
  const first=action("log-set",{planIndex:0,reps:7,load:12,seconds:30,startRest:true});
  active=applyAction(active,first,monday+30000);
  assert.equal(active.xp,0);
  assert.equal(active.session.restUntil,monday+90000);
  assert.equal(active.session.running,false);
  assert.equal(active.session.active,30);
  assert.equal(applyAction(active,first,monday+31000),active);
  assert.throws(()=>applyAction(active,action("session-alternative",{index:0,name:"Remada"}),monday+34000),/registrada/);
  active=applyAction(active,action("resume"),monday+90000);
  assert.equal(active.session.restUntil,undefined);
  assert.equal(active.session.rest,60);
  assert.equal(applyAction(active,action("finish"),monday+360000).workouts[0].routineComplete,false);
  const second=action("log-set",{planIndex:0,reps:9,load:14.5,seconds:40});
  active=applyAction(active,second,monday+100000);
  active=applyAction(active,action("remove-set",{planIndex:0,setId:first.id}),monday+101000);
  assert.equal(active.session.exercises[0].sets,1);
  assert.equal(active.session.exercises[0].seconds,40);
  active=applyAction(active,action("log-set",{planIndex:0,reps:8,load:13,seconds:28}),monday+105000);
  const logged=active.session.exercises[0];
  assert.deepEqual({sets:logged.sets,reps:logged.reps,load:logged.load,seconds:logged.seconds,id:logged.id},
    {sets:2,reps:9,load:14.5,seconds:68,id:"remada-sentada"});
  const finished=applyAction(active,action("finish"),monday+375000);
  assert.deepEqual(finished.workouts[0].exercises[0],logged);
  assert.equal(finished.workouts[0].routineComplete,true);
  assert.equal(finished.session,null);
  const seriesQuest=questList(finished,dayKey(monday)).find(quest=>quest.key.startsWith("quest/series-log@"));
  assert.equal(seriesQuest.status,"done");
});

test("desafio expirado mantém o prazo e não paga depois do último dia",()=>{
  let player=applyAction(newPlayer(),action("challenge-enroll",{duration:7}),monday);
  for(let i=1;i<=3;i++)player=applyAction(player,action("hydrate"),later(i));
  player.hydration.push(dayKey(later(6))); // check-in anterior existente, sem objetivo premiado
  player=applyAction(player,action("hydrate"),later(7));
  const expired=questList(player,dayKey(later(7))).find(quest=>quest.category==="special");
  assert.equal(expired.status,"expired");
  assert.equal(expired.endDay,dayKey(later(6)));
  assert.equal(expired.value,expired.total);
  assert.equal(player.history.some(event=>event.key===expired.key),false);
});

test("calendário distingue descanso, pendência, falta e múltiplos registros sem mudar a sequência",()=>{
  let player=applyAction(newPlayer(),action("schedule",{days:[1,3,5]}),monday);
  player=finishRecordedWorkout(player,monday+120000);
  player=finishRecordedWorkout(player,monday+480000);
  player=finishRecordedWorkout(player,later(1));
  const marked=trainingCalendar(player,dayKey(monday),"week",dayKey(later(2))).days;
  assert.deepEqual(marked.map(entry=>entry.status),["done","done","pending","rest","planned","rest","rest"]);
  assert.equal(marked[0].workouts,2);
  assert.equal(marked[1].planned,false);
  const closed=trainingCalendar(player,dayKey(monday),"week",dayKey(later(3))).days;
  assert.equal(closed[2].status,"missed");
  assert.equal(trainingStatus(player,dayKey(later(3))).best,1);
  assert.equal(trainingCalendar(player,"2028-02-10","month").days.length,29);
});

test("novas contas registram datas no fuso escolhido e preservam o padrão anterior",()=>{
  const time=Date.parse("2026-12-14T23:30:00Z");
  const tokyo=newPlayer("A",undefined,"Asia/Tokyo");
  assert.equal(validateTimeZone("Asia/Tokyo"),tokyo.timeZone);
  assert.throws(()=>newPlayer("A",undefined,"+08:00"),/fuso horário/);
  assert.equal(applyAction(tokyo,action("food",food),time).food[0].day,"2026-12-15");
  assert.equal(applyAction(newPlayer(),action("food",food),time).food[0].day,"2026-12-14");
});

test("compra e equipa itens mantendo histórico de moedas, propriedade e XP",()=>{
  const legacy=newPlayer();
  const item=shopItems[0];
  legacy.xp=1000;
  assert.throws(()=>applyAction(legacy,action("forge-equip",{item:item.id}),now),/inventário/);
  const purchase=action("forge-buy",{item:item.id});
  let player=applyAction(legacy,purchase,now);
  assert.equal(player.coins,100-item.cost);
  assert.deepEqual(player.coinHistory.map(entry=>entry.amount),[-item.cost,100]);
  assert.equal(applyAction(player,purchase,now),player);
  assert.throws(()=>applyAction(player,action("forge-buy",{item:item.id}),now),/já está/);
  player=applyAction(player,action("forge-equip",{item:item.id}),now);
  assert.equal(player.forgeEquipped[item.slot],item.id);
  player=applyAction(player,action("forge-equip",{item:"",slot:item.slot}),now);
  assert.equal(player.forgeEquipped[item.slot],undefined);
  assert.deepEqual(player.forgeOwned,[item.id]);
  assert.equal(player.xp,legacy.xp);
  player=applyAction(player,action("food",food),now);
  assert.equal(player.coins,102-item.cost);
  assert.equal(player.coinHistory.filter(entry=>entry.key==="balance/initial").length,1);
});

test("medidas voluntárias são separadas do XP e preservam o outro campo do dia",()=>{
  let player=applyAction(newPlayer(),action("measure",{weight:72.4}),now);
  player=applyAction(player,action("measure",{waist:85}),now);
  assert.deepEqual(player.measurements,[{day:dayKey(now),weight:72.4,waist:85}]);
  assert.equal(player.xp,0);
  assert.deepEqual(player.history,[]);
  assert.throws(()=>applyAction(player,action("measure",{weight:0}),now),/valores/);
});

test("salva e inicia ficha gerada atomicamente no dia selecionado",()=>{
  const player=newPlayer();
  assert.throws(()=>applyAction(player,action("program-save",{config:programConfig,startDay:2}),monday),/treino gerado/);
  assert.deepEqual(player.routines,{});
  const config={...programConfig,availableEquipment:Object.keys(equipmentLabels)};
  const updated=applyAction(player,action("program-save",{config,startDay:1}),monday);
  assert.deepEqual(updated.trainingPreferences.availableEquipment,config.availableEquipment);
  assert.equal(updated.session.routine.title,updated.routines[1].title);
  assert.equal(updated.session.routine.day,1);
  assert.deepEqual(updated.session.exercises,[]);
  assert.throws(()=>applyAction(updated,action("program-save",{config:programConfig,startDay:3,replace:true}),monday),/andamento/);
  assert.equal(updated.session.routine.day,1);
});

test("sessão curta aparece no calendário sem avançar a espada ou o chefe; registros antigos continuam válidos",()=>{
  let player=applyAction(newPlayer(),action("schedule",{days:[1]}),monday);
  player=finishRecordedWorkout(player,monday+3000,undefined,undefined,5);
  const today=dayKey(monday);
  assert.equal(player.workouts[0].rpgValid,false);
  assert.equal(trainingCalendar(player,today).days[0].status,"done");
  assert.equal(trainingStatus(player,today).current,0);
  assert.equal(questList(player,today).find(quest=>quest.category==="boss").value,0);
  assert.equal(player.xp,0);
  const legacy=structuredClone(player);
  delete legacy.workouts[0].rpgValid;
  assert.equal(trainingStatus(legacy,today).current,1);
  player=finishRecordedWorkout(player,monday+120000);
  assert.equal(player.workouts[0].rpgValid,true);
  assert.equal(trainingStatus(player,today).current,1);
  assert.equal(questList(player,today).find(quest=>quest.category==="boss").status,"done");
});
