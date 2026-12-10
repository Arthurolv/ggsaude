import {createServer} from "node:http";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {readAssets,root} from "./build.mjs";
import {handler} from "./worker.js";

const db=new DatabaseSync(process.env.GGSAUDE_DEV_DB||":memory:");
db.exec(readFileSync(join(root,"drizzle/0000_players.sql"),"utf8"));
const binding={prepare(sql){return {bind(...args){return {
  first:async()=>db.prepare(sql).get(...args),
  run:async()=>({meta:db.prepare(sql).run(...args)})
};}};}};
const port=Number(process.env.GGSAUDE_PORT)||4173;
const origin="http://127.0.0.1:"+port;
const server=createServer(async (incoming,outgoing)=>{
  try{
    if(incoming.headers.host!==new URL(origin).host){outgoing.writeHead(400).end();return;}
    const headers=new Headers(incoming.headers);
    headers.set("oai-authenticated-user-id","local-demo");
    const path=incoming.url;
    if(path.startsWith("/signout-with-chatgpt")){
      outgoing.writeHead(302,{Location:"/"}).end();return;
    }
    const request=new Request(origin+path,{method:incoming.method,headers,
      ...(["GET","HEAD"].includes(incoming.method)?{}:{body:incoming,duplex:"half"})});
    const response=await handler(await readAssets()).fetch(request,{DB:binding});
    outgoing.writeHead(response.status,Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  }catch{outgoing.writeHead(500).end();}
});
server.listen(port,"127.0.0.1",()=>console.log("GGsaude: "+origin));

