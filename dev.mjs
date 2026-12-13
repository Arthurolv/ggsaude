import {createServer} from "node:http";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {readAssets,readMediaAssets,root} from "./build.mjs";
import {handler} from "./worker.js";

const db=new DatabaseSync(process.env.GGSAUDE_DEV_DB||":memory:");
db.exec("PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations (file TEXT PRIMARY KEY)");
const migrations=join(root,"drizzle");
function transaction(operation) {
  db.exec("BEGIN");
  try {
    const result=operation();
    db.exec("COMMIT");
    return result;
  } catch(error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
for(const file of readdirSync(migrations).filter(name=>name.endsWith(".sql")).sort()){
  if(db.prepare("SELECT 1 FROM local_migrations WHERE file = ?").get(file))continue;
  transaction(()=>{
    db.exec(readFileSync(join(migrations,file),"utf8").replaceAll("--> statement-breakpoint",""));
    db.prepare("INSERT INTO local_migrations (file) VALUES (?)").run(file);
  });
}
const binding={
  prepare(query){return {bind(...args){return {
    first:async()=>db.prepare(query).get(...args),
    run:async()=>({meta:db.prepare(query).run(...args)}),
    query,args
  };}};},
  batch:async statements=>transaction(()=>statements.map(({query,args})=>({meta:db.prepare(query).run(...args)})))
};
const port=Number(process.env.GGSAUDE_PORT)||4173;
const origin="http://127.0.0.1:"+port;
const mediaAssets=await readMediaAssets();
const server=createServer(async (incoming,outgoing)=>{
  try{
    if(incoming.headers.host!==new URL(origin).host){outgoing.writeHead(400).end();return;}
    const headers=new Headers(incoming.headers);
    headers.delete("oai-authenticated-user-id");
    const path=incoming.url;
    const request=new Request(origin+path,{method:incoming.method,headers,
      ...(["GET","HEAD"].includes(incoming.method)?{}:{body:incoming,duplex:"half"})});
    const assets=path.startsWith("/media/")?mediaAssets:await readAssets({media:false});
    const response=await handler(assets).fetch(request,{DB:binding});
    outgoing.writeHead(response.status,Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  }catch{outgoing.writeHead(500).end();}
});
server.listen(port,"127.0.0.1",()=>console.log("GGsaude: "+origin));
