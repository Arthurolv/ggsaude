import {build} from "esbuild";
import {readFile,mkdir,cp} from "node:fs/promises";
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
  ["/flame.js","flame.js","text/javascript; charset=utf-8"]
];
export async function readAssets(){
  const entries=await Promise.all(assetFiles.map(async ([path,file,type])=>[
    path,[type,await readFile(join(root,"web",file),"utf8")]
  ]));
  return Object.fromEntries(entries);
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
