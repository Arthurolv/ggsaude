import {applyAction,newPlayer} from "./web/game.js";

const security = {
  "Cache-Control":"no-store",
  "X-Content-Type-Options":"nosniff",
  "Referrer-Policy":"same-origin",
  "Content-Security-Policy":"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com; base-uri 'none'; form-action 'self'; object-src 'none'"
};

function json(data, status=200) {
  return Response.json(data,{status,headers:security});
}

function fallbackName(request) {
  let name=request.headers.get("oai-authenticated-user-full-name")??"";
  if (request.headers.get("oai-authenticated-user-full-name-encoding")==="percent-encoded-utf-8") {
    try {name=decodeURIComponent(name);} catch {name="";}
  }
  return name.trim().slice(0,40)||"Jogador";
}

async function readAction(request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new Error();
  const reader=request.body?.getReader();
  if(!reader) throw new Error();
  let length=0, jsonText="";
  const decoder=new TextDecoder();
  while(true){
    const {value,done}=await reader.read();
    if(done) break;
    length+=value.length;
    if(length>4096) {await reader.cancel(); throw new Error();}
    jsonText+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(jsonText+decoder.decode());
}

export async function playerApi(request,db) {
  const id=request.headers.get("oai-authenticated-user-id");
  if(!["GET","POST"].includes(request.method))return json({error:"Método indisponível."},405);
  if(!id)return request.method==="GET"?json({auth:false,player:null}):json({error:"Entre na sua conta para continuar."},401);
  const load=()=>db.prepare("SELECT state, revision FROM players WHERE id = ?").bind(id).first();
  if(request.method==="GET"){
    const row=await load();
    return json({auth:true,player:row?JSON.parse(row.state):null});
  }
  if(request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Origem da solicitação inválida."},403);
  let action;
  try {action=await readAction(request);}
  catch {return json({error:"Formato do registro inválido."},400);}
  if(!action||typeof action.id!=="string"||!/^[\w-]{16,70}$/.test(action.id)) return json({error:"Registro inválido."},400);

  if(action.type==="enroll"){
    const name=typeof action.name==="string"?action.name.trim().slice(0,40):"";
    const fresh=newPlayer(name||fallbackName(request));
    await db.prepare("INSERT INTO players (id, state) VALUES (?, ?) ON CONFLICT (id) DO NOTHING").bind(id,JSON.stringify(fresh)).run();
    return json({player:JSON.parse((await load()).state)});
  }

  for(let attempt=0;attempt<4;attempt++){
    const row=await load();
    if(!row)return json({error:"Crie seu personagem para salvar registros."},409);
    const previous=JSON.parse(row.state);
    let player;
    try {player=applyAction(previous,action);}
    catch(error){return json({error:error.message},422);}
    if(player===previous)return json({player});
    const update=await db.prepare("UPDATE players SET state = ?, revision = revision + 1 WHERE id = ? AND revision = ?")
      .bind(JSON.stringify(player),id,row.revision).run();
    if(update.meta.changes===1)return json({player});
  }
  return json({error:"Houve outra atualização simultânea. Tente novamente."},409);
}

export function handler(assets) {
  return {
    async fetch(request, env) {
      const path=new URL(request.url).pathname;
      if(path==="/api/player"){
        try {return await playerApi(request,env.DB);}
        catch(error) {
          console.error("Player storage request failed",error.name);
          return json({error:"O diário está temporariamente indisponível."},503);
        }
      }
      if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405});
      const asset=Object.hasOwn(assets,path)?assets[path]:null;
      if(!asset)return new Response("Página indisponível",{status:404,headers:security});
      const [type,content,encoded]=asset;
      return new Response(request.method==="HEAD"?null:encoded?Uint8Array.from(atob(content),char=>char.charCodeAt(0)):content,{
        headers:{...security,"Content-Type":type}
      });
    }
  };
}

