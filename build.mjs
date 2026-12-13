import {build} from "esbuild";
import {readFile,readdir,mkdir,cp} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

export const root=fileURLToPath(new URL(".",import.meta.url));
const assetFiles=[
  ["/","index.html","text/html; charset=utf-8"],
  ["/style.css","style.css","text/css; charset=utf-8"],
  ["/app.js","app.js","text/javascript; charset=utf-8"],
  ["/game.js","game.js","text/javascript; charset=utf-8"],
  ["/wardrobe.js","wardrobe.js","text/javascript; charset=utf-8"],
  ["/sprite.js","sprite.js","text/javascript; charset=utf-8"],
  ["/program.js","program.js","text/javascript; charset=utf-8"],
  ["/progression.js","progression.js","text/javascript; charset=utf-8"],
  ["/flame.js","flame.js","text/javascript; charset=utf-8"],
  ["/exercises.js","exercises.js","text/javascript; charset=utf-8"],
  ["/forge.js","forge.js","text/javascript; charset=utf-8"]
];
const mediaTypes={webp:"image/webp",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",gif:"image/gif",mp4:"video/mp4"};
export async function readMediaAssets() {
  const folder=join(root,"web/media");
  let names;
  try { names=await readdir(folder,{withFileTypes:true}); }
  catch(error) { if(error.code==="ENOENT")return {}; throw error; }
  const files=names.filter(entry=>entry.isFile()&&/^[a-z0-9][a-z0-9-]*\.(webp|jpg|jpeg|png|gif|mp4)$/.test(entry.name));
  const loaded=await Promise.all(files.map(async ({name})=>[
    "/media/"+name,[mediaTypes[name.split(".").at(-1)],await readFile(join(folder,name),"base64"),true]
  ]));
  return Object.fromEntries(loaded);
}
export async function readAssets({media=true}={}){
  const entries=await Promise.all(assetFiles.map(async ([path,file,type])=>[
    path,[type,await readFile(join(root,"web",file),"utf8")]
  ]));
  return {...Object.fromEntries(entries),...(media?await readMediaAssets():{})};
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]){
  for (const path of ["dist/server","dist/.openai","dist/drizzle"]) await mkdir(join(root,path),{recursive:true});
  await cp(join(root,".openai/hosting.json"),join(root,"dist/.openai/hosting.json"));
  await cp(join(root,"drizzle"),join(root,"dist/drizzle"),{recursive:true});
  const assets=JSON.stringify(await readAssets());
  await build({
    stdin:{
      contents:'import {handler} from "./worker.js"; export default handler('+assets+');',
      resolveDir:root
    },
    outfile:join(root,"dist/server/index.js"),
    bundle:true,
    format:"esm",
    platform:"browser",
    target:"es2022",
    legalComments:"inline"
  });
}
