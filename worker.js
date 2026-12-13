import {applyAction,newPlayer} from "./web/game.js";
import {accountApi,getAccount} from "./auth.js";

const security = {
  "Cache-Control":"no-store",
  "X-Content-Type-Options":"nosniff",
  "Referrer-Policy":"same-origin",
  "Content-Security-Policy":"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com; base-uri 'none'; form-action 'self'; object-src 'none'"
};

function json(data, status=200) {
  return Response.json(data,{status,headers:security});
}

function mediaResponse(request,type,encoded) {
  const bytes=Uint8Array.from(atob(encoded),character=>character.charCodeAt(0));
  const headers={
    ...security,"Content-Type":type,"Cache-Control":"public, max-age=86400",
    "Content-Length":String(bytes.length),"Accept-Ranges":"bytes"
  };
  if(request.method==="HEAD") return new Response(null,{headers});
  const range=request.headers.get("Range")?.match(/^bytes=(\d*)-(\d*)$/);
  if(!range||(!range[1]&&!range[2])) return new Response(bytes,{headers});
  const start=range[1]?Number(range[1]):Math.max(0,bytes.length-Number(range[2]));
  const end=Math.min(bytes.length-1,range[1]&&range[2]?Number(range[2]):bytes.length-1);
  if(start>end) return new Response(null,{status:416,headers:{...headers,"Content-Length":"0","Content-Range":"bytes */"+bytes.length}});
  headers["Content-Range"]=`bytes ${start}-${end}/${bytes.length}`;
  headers["Content-Length"]=String(end-start+1);
  return new Response(bytes.subarray(start,end+1),{status:206,headers});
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

export async function playerApi(request,db,account) {
  const id=account?.playerId;
  if(!["GET","POST"].includes(request.method))return json({error:"Método indisponível."},405);
  if(!id)return request.method==="GET"?json({auth:false,player:null}):json({error:"Entre na sua conta para continuar."},401);
  const load=()=>db.prepare("SELECT state, revision FROM players WHERE id = ?").bind(id).first();
  if(request.method==="GET"){
    const row=await load();
    return json({
      auth:true,
      email:account.email,
      legacyReady:!row && Boolean(request.headers.get("oai-authenticated-user-id")),
      player:row?JSON.parse(row.state):null
    });
  }
  if(request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Origem da solicitação inválida."},403);
  let action;
  try {action=await readAction(request);}
  catch {return json({error:"Formato do registro inválido."},400);}
  if(!action||typeof action.id!=="string"||!/^[\w-]{16,70}$/.test(action.id)) return json({error:"Registro inválido."},400);

  if(action.type==="enroll"){
    const name=typeof action.name==="string"?action.name.trim().slice(0,40):"";
    if(!name) return json({error:"Informe o nome do personagem."},422);
    let player;
    try {player=newPlayer(name,action.appearance,action.timeZone);}
    catch(error){return json({error:error.message},422);}
    await db.prepare(
      "INSERT INTO players (id, state) SELECT ?, ? FROM gg_accounts WHERE id = ? AND COALESCE(legacy_player_id, id) = ? ON CONFLICT (id) DO NOTHING"
    ).bind(id,JSON.stringify(player),account.id,id).run();
    const row=await load();
    if(!row)return json({error:"Sua conta foi atualizada. Recarregue a página para continuar."},409);
    return json({player:JSON.parse(row.state)});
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
      if(path==="/api/player" || path.startsWith("/api/account/")){
        try {
          if(path==="/api/player")return await playerApi(request,env.DB,await getAccount(request,env.DB));
          return await accountApi(request,env.DB,{gatewaySecret:env.GGSAUDE_GATEWAY_SECRET});
        } catch(error) {
          console.error("GGsaude request failed",path,typeof error?.name==="string"?error.name:"Error");
          return json({error:"O serviço está temporariamente indisponível. Tente novamente em instantes."},503);
        }
      }
      if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405});
      const asset=Object.hasOwn(assets,path)?assets[path]:null;
      if(!asset)return new Response("Página indisponível",{status:404,headers:security});
      const [type,content,binary]=asset;
      if(binary)return mediaResponse(request,type,content);
      const body=request.method==="HEAD"?null:content;
      return new Response(body,{
        headers:{...security,"Content-Type":type}
      });
    }
  };
}
