import {cp,readFile,writeFile} from "node:fs/promises";

const source=new URL("../web/",import.meta.url);
const target=new URL("../dist/cloudflare/",import.meta.url);
await cp(source,target,{recursive:true});
const entry=new URL("index.html",target);
const html=await readFile(entry,"utf8");
await writeFile(entry,html.replace('<html lang="pt-BR">','<html lang="pt-BR" data-standalone>'));
