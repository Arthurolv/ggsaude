import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {test} from "node:test";
import {accountApi,getAccount} from "./auth.js";
import {gatewayClient,gatewayHeaders} from "./edge-auth.js";
import {handler} from "./worker.js";

const origin="https://ggsaude.test";
const password="Senha específica de teste 123";
const newPassword="Senha diferente de teste 456";

function createDB() {
  const sqlite=new DatabaseSync(":memory:");
  for(const name of ["0000_players.sql","0001_accounts.sql"]) {
    sqlite.exec(readFileSync(new URL("./drizzle/"+name,import.meta.url),"utf8"));
  }
  const db={
    prepare(sql) {
      return {bind(...args) {
        const stmt=sqlite.prepare(sql);
        return {first:async()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})};
      }};
    },
    async batch(statements) {
      sqlite.exec("BEGIN");
      try {
        const result=statements.map(statement=>statement.run());
        sqlite.exec("COMMIT");
        return result;
      }catch(error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    }
  };
  return {db,sqlite};
}

function post(db,action,body={},headers={}) {
  return accountApi(new Request(origin+"/api/account/"+action,{
    method:"POST",headers:{Origin:origin,"Content-Type":"application/json",...headers},body:JSON.stringify(body)
  }),db);
}

const session=response=>response.headers.get("set-cookie")?.split(";")[0];
const readSession=(db,cookie)=>getAccount(new Request(origin+"/api/player",{headers:{cookie}}),db);

test("conta exige senha forte e grava apenas hashes de senha, sessão e recuperação",async()=>{
  const {db,sqlite}=createDB();
  const email="JOGADORA@example.test";
  assert.equal((await post(db,"signup",{email,password:"doze12345678"})).status,400);
  assert.equal((await post(db,"signup",{email,password},{Origin:"https://outro.test"})).status,403);
  const signup=await post(db,"signup",{email,password});
  assert.equal(signup.status,201);
  const {recoveryCode}=await signup.json();
  assert.match(recoveryCode,/^(?:[a-f0-9]{4}-){7}[a-f0-9]{4}$/);
  assert.match(signup.headers.get("set-cookie"),/^__Host-ggsaude=.*HttpOnly.*SameSite=Lax.*Secure/);
  const cookie=session(signup);
  const account=await readSession(db,cookie);
  assert.equal(account.email,"jogadora@example.test");
  assert.equal(account.playerId,account.id);
  const row=sqlite.prepare("SELECT password_salt,password_hash,recovery_hash FROM gg_accounts").get();
  assert.equal(row.password_salt.length,32);
  assert.match(row.password_hash,/^[a-f0-9]{64}$/);
  assert.notEqual(row.recovery_hash,recoveryCode.replace(/-/g,""));
  const storedSession=sqlite.prepare("SELECT token_hash FROM gg_sessions").get().token_hash;
  assert.notEqual(storedSession,cookie.split("=")[1]);
  assert.equal((await post(db,"signup",{email,password})).status,409);
  assert.equal((await post(db,"login",{email,password:"outra senha totalmente errada"})).status,401);
  assert.equal((await post(db,"login",{email,password})).status,200);
  await post(db,"logout",{},{cookie});
  assert.equal(await readSession(db,cookie),null);
});

test("recuperação usa código de uma vez, emite novo código e revoga sessões antigas",async()=>{
  const {db}=createDB();
  const email="recuperacao@example.test";
  const first=await post(db,"signup",{email,password});
  const {recoveryCode}=await first.json();
  assert.equal((await post(db,"recover",{email,password:newPassword,recoveryCode:"código errado"})).status,401);
  const reset=await post(db,"recover",{email,password:newPassword,recoveryCode});
  assert.equal(reset.status,200);
  assert.notEqual((await reset.json()).recoveryCode,recoveryCode);
  assert.equal(await readSession(db,session(first)),null);
  assert.equal((await post(db,"recover",{email,password:newPassword,recoveryCode})).status,401);
  assert.equal((await post(db,"login",{email,password})).status,401);
  assert.equal((await post(db,"login",{email,password:newPassword})).status,200);
});

test("link exige as duas identidades e associa um único titular",async()=>{
  const {db,sqlite}=createDB();
  const previous="authenticated-sites-player";
  sqlite.prepare("INSERT INTO players (id,state) VALUES (?,?)").run(previous,"{}");
  const first=await post(db,"signup",{email:"primeiro@example.test",password});
  const second=await post(db,"signup",{email:"segundo@example.test",password});
  const gameSession=session(first);
  assert.equal((await post(db,"link",{},{"oai-authenticated-user-id":previous})).status,401);
  assert.equal((await post(db,"link",{},{cookie:gameSession})).status,404);
  assert.equal((await post(db,"link",{},{cookie:gameSession,"oai-authenticated-user-id":previous})).status,200);
  assert.equal((await readSession(db,gameSession)).playerId,previous);
  assert.equal((await post(db,"link",{},{cookie:session(second),"oai-authenticated-user-id":previous})).status,409);
});

test("limita tentativas de login e rejeita uma sessão expirada",async()=>{
  const {db,sqlite}=createDB();
  const email="expiracao@example.test";
  const signup=await post(db,"signup",{email,password});
  sqlite.prepare("UPDATE gg_sessions SET expires_at=0").run();
  assert.equal(await readSession(db,session(signup)),null);
  for(let i=0;i<12;i++) {
    assert.equal((await post(db,"login",{email,password:"incorreta"})).status,401);
  }
  assert.equal((await post(db,"login",{email,password})).status,429);
});

const gatewaySecret="verificador-de-teste-local-com-mais-de-32-caracteres";
const gatewayRoute=origin+"/api/account/signup?source=publicacao";

test("a identidade do gateway exige assinatura, prazo, método e caminho válidos",async()=>{
  const now=Date.parse("2026-12-13T17:00:00Z");
  const request=new Request(gatewayRoute,{method:"POST"});
  const address="2001:db8::45";
  const headers=await gatewayHeaders(gatewaySecret,request,address,now);
  const signed=new Request(request,{headers});
  const client=headers.get("X-GGsaude-Client");
  assert.match(client,/^[a-f0-9]{64}$/);
  assert.equal([...headers.values()].some(value=>value.includes(address)),false);
  assert.equal(await gatewayClient(signed,gatewaySecret,now+60000),client);
  assert.equal(await gatewayClient(signed,gatewaySecret,now+61000),null);
  assert.equal(await gatewayClient(signed,gatewaySecret,now-61000),null);
  assert.equal(await gatewayClient(signed,"outra-chave-local-com-mais-de-32-caracteres",now),null);
  assert.equal(await gatewayClient(new Request(gatewayRoute,{headers}),gatewaySecret,now),null);
  const differentRoute=new Request(origin+"/api/account/login?source=publicacao",{method:"POST",headers});
  assert.equal(await gatewayClient(differentRoute,gatewaySecret,now),null);
  const differentQuery=new Request(origin+"/api/account/signup?source=outra",{method:"POST",headers});
  assert.equal(await gatewayClient(differentQuery,gatewaySecret,now),null);
  const altered=new Headers(headers);
  altered.set("X-GGsaude-Client","f".repeat(64));
  assert.equal(await gatewayClient(new Request(request,{headers:altered}),gatewaySecret,now),null);
});

test("a API separa os limites de clientes do gateway e mantém a origem validada",async()=>{
  const {db,sqlite}=createDB();
  const upstream=handler({});
  const url=origin+"/api/account/signup";
  const envelope=new Request(url,{method:"POST"});
  const clientA=await gatewayHeaders(gatewaySecret,envelope,"192.0.2.1");
  const clientB=await gatewayHeaders(gatewaySecret,envelope,"192.0.2.2");

  async function signup(email,proof,requestOrigin=origin) {
    const headers=new Headers(proof);
    headers.set("Origin",requestOrigin);
    headers.set("Content-Type","application/json");
    headers.set("CF-Connecting-IP","2a06:98c0:3600::103");
    const request=new Request(url,{method:"POST",headers,body:JSON.stringify({email,password})});
    return upstream.fetch(request,{DB:db,GGSAUDE_GATEWAY_SECRET:gatewaySecret});
  }

  assert.equal((await signup("origem-errada@example.test",clientA,"https://exterior.test")).status,403);
  assert.equal((await signup("cliente-a@example.test",clientA)).status,201);
  assert.equal((await signup("cliente-b@example.test",clientB)).status,201);

  const forged=new Headers(clientA);
  forged.set("X-GGsaude-Client",clientB.get("X-GGsaude-Client"));
  assert.equal((await signup("direto@example.test",forged)).status,201);
  assert.equal((await signup("direto-2@example.test",new Headers())).status,201);
  const attempts=sqlite.prepare("SELECT attempts FROM gg_auth_limits WHERE bucket LIKE 'signup:ip:%' ORDER BY attempts").all();
  assert.deepEqual(attempts.map(row=>row.attempts),[1,1,2]);
});
