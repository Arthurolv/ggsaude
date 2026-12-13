import {argon2id} from "@noble/hashes/argon2.js";
import {gatewayClient} from "./edge-auth.js";

const encoder=new TextEncoder();
const hashParameters={m:19*1024,t:2,p:1,dkLen:32};
const sessionSeconds=7*24*60*60;
const limitWindow=15*60*1000;
const limits={signup:[12,6],login:[60,12],recover:[30,8]};
const loopback=new Set(["127.0.0.1","localhost","[::1]"]);
const unrecognized="E-mail ou senha incorretos.";
const invalidRecovery="E-mail ou código de recuperação inválidos.";
const dummySalt="85903358374f563538836bf37fc11d2d";
const dummyHash="a5195f3e222e064b060ecf73790023f31244596916062e8a17dfab218d3ba3f9";
const sql=(db,query,...params)=>db.prepare(query).bind(...params);

function reply(data,status=200,cookie) {
  const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
  if(cookie)headers["Set-Cookie"]=cookie;
  return Response.json(data,{status,headers});
}

function error(message,status=400) {
  return reply({error:message},status);
}

const hex=bytes=>Array.from(bytes,byte=>byte.toString(16).padStart(2,"0")).join("");
const unhex=value=>Uint8Array.from(value.match(/../g),byte=>Number.parseInt(byte,16));
const randomHex=length=>hex(crypto.getRandomValues(new Uint8Array(length)));
const digest=async value=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(value))));
const hashPassword=(password,salt)=>hex(argon2id(encoder.encode(password),unhex(salt),hashParameters));
function equalHash(a,b) {
  let difference=a.length^b.length;
  for(let i=0;i<64;i++)difference|=a.charCodeAt(i)^b.charCodeAt(i);
  return difference===0;
}

function cookieName(request) {
  return new URL(request.url).protocol==="https:"?"__Host-ggsaude":"ggsaude-local";
}

function cookieToken(request) {
  const prefix=cookieName(request)+"=";
  const value=request.headers.get("cookie")?.split(";").map(entry=>entry.trim()).find(entry=>entry.startsWith(prefix))?.slice(prefix.length);
  return /^[a-f0-9]{64}$/.test(value??"")?value:null;
}

function sessionCookie(request,token) {
  const name=cookieName(request);
  const secure=name==="__Host-ggsaude"?"; Secure":"";
  return name+"="+(token??"")+"; Path=/; HttpOnly; SameSite=Lax; Max-Age="+(token?sessionSeconds:0)+secure;
}

export async function getAccount(request,db) {
  const token=cookieToken(request);
  if(!token)return null;
  const account=await sql(db,`SELECT a.id,a.email,a.legacy_player_id
    FROM gg_sessions AS s JOIN gg_accounts AS a ON a.id=s.account_id
    WHERE s.token_hash=? AND s.expires_at>? AND s.auth_version=a.auth_version`,
    await digest(token),Date.now()).first();
  return account?{id:account.id,email:account.email,playerId:account.legacy_player_id??account.id,legacyId:account.legacy_player_id}:null;
}

function validEmail(input) {
  const email=typeof input==="string"?input.trim().toLowerCase():"";
  return email.length<=254&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)?email:null;
}

function validPassword(value,existing=false) {
  return typeof value==="string"&&encoder.encode(value).length<=512&&(existing?value.length>0:Array.from(value).length>=15);
}

async function readCredentials(request) {
  if(!/^application\/json(?:;|$)/i.test(request.headers.get("content-type")??""))throw new Error();
  const reader=request.body?.getReader();
  if(!reader)throw new Error();
  const decoder=new TextDecoder("utf-8",{fatal:true});
  let size=0,body="";
  while(true) {
    const {done,value}=await reader.read();
    if(done)break;
    size+=value.length;
    if(size>4096) {
      await reader.cancel();
      throw new Error();
    }
    body+=decoder.decode(value,{stream:true});
  }
  const data=JSON.parse(body+decoder.decode());
  if(!data||typeof data!=="object"||Array.isArray(data))throw new Error();
  return data;
}

async function rateBucket(db,key,windowStart,limit) {
  const attempt=await sql(db,`INSERT INTO gg_auth_limits (bucket,window_started,attempts) VALUES (?,?,1)
    ON CONFLICT (bucket,window_started) DO UPDATE SET attempts=attempts+1
    WHERE attempts<? RETURNING attempts`,key,windowStart,limit).first();
  return Boolean(attempt);
}

async function allowAttempt(request,db,type,email,gatewaySecret) {
  const now=Date.now(),windowStart=Math.floor(now/limitWindow)*limitWindow;
  const proxiedClient=await gatewayClient(request,gatewaySecret,now);
  const directAddress=request.headers.get("cf-connecting-ip")||"shared";
  const identity=proxiedClient?"gateway:"+proxiedClient:directAddress;
  const [ipLimit,emailLimit]=limits[type];
  const ipKey=type+":ip:"+await digest(identity);
  if(!await rateBucket(db,ipKey,windowStart,ipLimit))return false;
  const emailKey=type+":email:"+await digest(email);
  const allowed=await rateBucket(db,emailKey,windowStart,emailLimit);
  await sql(db,`DELETE FROM gg_auth_limits WHERE rowid IN (
    SELECT rowid FROM gg_auth_limits WHERE window_started<? ORDER BY window_started LIMIT 40
  )`,windowStart-limitWindow).run();
  return allowed;
}

async function recoveryCredential() {
  const code=randomHex(16);
  return {code:code.match(/.{4}/g).join("-"),hash:await digest(code)};
}

async function createSession(db,request,account,creation) {
  const token=randomHex(32);
  const now=Date.now();
  const insert=sql(db,`INSERT INTO gg_sessions (token_hash,account_id,auth_version,expires_at)
    SELECT ?,id,auth_version,? FROM gg_accounts WHERE id=? AND auth_version=?`,
    await digest(token),now+sessionSeconds*1000,account.id,account.auth_version);
  // If another request creates this email first, it has a different account ID
  // and the second statement inserts no session for this request.
  await sql(db,`DELETE FROM gg_sessions WHERE token_hash IN (
    SELECT token_hash FROM gg_sessions WHERE expires_at<=? ORDER BY expires_at LIMIT 40
  )`,now).run();
  const result=creation?(await db.batch([creation,insert]))[1]:await insert.run();
  return result.meta.changes===1?sessionCookie(request,token):null;
}

async function linkDiary(request,db) {
  const account=await getAccount(request,db);
  if(!account)return error("Entre na GGsaude para vincular o diário anterior.",401);
  const previous=request.headers.get("oai-authenticated-user-id");
  if(!previous||previous.startsWith("gg:"))return error("Confirme sua conta anterior para vincular o diário.",404);
  if(account.legacyId===previous)return reply({ok:true});
  const existing=await sql(db,"SELECT 1 AS found FROM players WHERE id=?",previous).first();
  if(!existing)return error("O diário anterior não foi encontrado.",404);
  const result=await sql(db,`UPDATE gg_accounts SET legacy_player_id=?
    WHERE id=? AND legacy_player_id IS NULL
      AND NOT EXISTS (SELECT 1 FROM players WHERE id=?)
      AND NOT EXISTS (SELECT 1 FROM gg_accounts WHERE legacy_player_id=?)`,
    previous,account.id,account.id,previous).run();
  if(result.meta.changes!==1)return error("Este diário já está vinculado ou a conta atual já tem um personagem.",409);
  return reply({ok:true});
}

export async function accountApi(request,db,{gatewaySecret}={}) {
  const url=new URL(request.url);
  const type=url.pathname.split("/").at(-1);
  if(!Object.hasOwn(limits,type)&&type!=="logout"&&type!=="link")return error("Ação indisponível.",404);
  if(request.method!=="POST")return error("Método indisponível.",405);
  if((url.protocol!=="https:"&&!loopback.has(url.hostname))||request.headers.get("origin")!==url.origin) {
    return error("Origem da solicitação inválida.",403);
  }
  if(type==="logout") {
    const token=cookieToken(request);
    if(token)await sql(db,"DELETE FROM gg_sessions WHERE token_hash=?",await digest(token)).run();
    return reply({ok:true},200,sessionCookie(request,null));
  }
  if(type==="link")return linkDiary(request,db);

  let data;
  try {data=await readCredentials(request);}
  catch {return error("Formato de solicitação inválido.");}
  const email=validEmail(data.email);
  if(!email||!validPassword(data.password,type==="login")) {
    const message=type==="login"?unrecognized:"Informe um e-mail válido e uma senha com pelo menos 15 caracteres.";
    return error(message,type==="login"?401:400);
  }
  if(!await allowAttempt(request,db,type,email,gatewaySecret))return error("Muitas tentativas. Tente novamente em alguns minutos.",429);

  if(type==="signup") {
    const id="gg:"+crypto.randomUUID();
    const salt=randomHex(16),recovery=await recoveryCredential();
    const creation=sql(db,`INSERT INTO gg_accounts (id,email,password_salt,password_hash,recovery_hash,created_at)
      VALUES (?,?,?,?,?,?) ON CONFLICT (email) DO NOTHING`,
      id,email,salt,hashPassword(data.password,salt),recovery.hash,Date.now());
    const cookie=await createSession(db,request,{id,auth_version:0},creation);
    return cookie?reply({ok:true,email,recoveryCode:recovery.code},201,cookie):error(
      "Já existe uma conta com esse e-mail. Entre ou use o código de recuperação.",409);
  }

  const account=await sql(db,`SELECT id,password_salt,password_hash,recovery_hash,auth_version
    FROM gg_accounts WHERE email=?`,email).first();
  if(type==="login") {
    const valid=equalHash(hashPassword(data.password,account?.password_salt??dummySalt),account?.password_hash??dummyHash);
    if(!account||!valid)return error(unrecognized,401);
    const cookie=await createSession(db,request,account);
    return cookie?reply({ok:true,email},200,cookie):error(unrecognized,401);
  }

  const code=typeof data.recoveryCode==="string"?data.recoveryCode.replace(/[\s-]/g,"").toLowerCase():"";
  const valid=/^[a-f0-9]{32}$/.test(code)&&equalHash(await digest(code),account?.recovery_hash??dummyHash);
  if(!account||!valid)return error(invalidRecovery,401);
  const salt=randomHex(16),recovery=await recoveryCredential();
  const result=await sql(db,`UPDATE gg_accounts SET password_salt=?,password_hash=?,recovery_hash=?,auth_version=auth_version+1
    WHERE id=? AND recovery_hash=?`,
    salt,hashPassword(data.password,salt),recovery.hash,account.id,account.recovery_hash).run();
  if(result.meta.changes!==1)return error(invalidRecovery,401);
  return reply({ok:true,recoveryCode:recovery.code},200,sessionCookie(request,null));
}
