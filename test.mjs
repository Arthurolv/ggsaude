
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {test} from "node:test";
import {applyAction,dayKey,demoPlayer,newPlayer,missionList,levelInfo} from "./web/game.js";
import {characterOf,defaultAppearance,defaultEquipment,nextCosmetic,unlockedCosmetics} from "./web/wardrobe.js";
import {playerApi} from "./worker.js";

const now=Date.parse("2026-12-09T19:00:00Z");
const food={type:"food",name:"Aveia",meal:"Café da manhã",unit:"g",quantity:40,kcal:150,estimated:true};
const action=(type,fields={})=>({id:crypto.randomUUID(),type,...fields});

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
