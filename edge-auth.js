const encoder=new TextEncoder();
const hashName="HMAC";
const version="ggsaude/gateway/v1";
const ipScope="ggsaude/ip/v1\n";
const maxClockSkew=60;
const clientHeader="X-GGsaude-Client";
const timeHeader="X-GGsaude-Timestamp";
const proofHeader="X-GGsaude-Signature";
const isHexDigest=value=>typeof value==="string"&&/^[a-f0-9]{64}$/.test(value);
const usableSecret=value=>typeof value==="string"&&value.length>=32;

const hex=bytes=>Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,"0")).join("");
const unhex=value=>Uint8Array.from(value.match(/../g),byte=>Number.parseInt(byte,16));

function keyFor(secret,usage) {
  return crypto.subtle.importKey("raw",encoder.encode(secret),{name:hashName,hash:"SHA-256"},false,usage);
}

function messageFor(request,timestamp,client) {
  const url=new URL(request.url);
  return encoder.encode([version,request.method.toUpperCase(),url.pathname+url.search,timestamp,client].join("\n"));
}

export async function gatewayHeaders(secret,request,clientIp,now=Date.now()) {
  if(!usableSecret(secret))throw new Error("Gateway signing secret is unavailable.");
  if(typeof clientIp!=="string"||!/^[0-9a-f:.]{1,64}$/i.test(clientIp))throw new Error("Gateway client address is unavailable.");
  const key=await keyFor(secret,["sign"]);
  const timestamp=String(Math.floor(now/1000));
  const client=hex(await crypto.subtle.sign(hashName,key,encoder.encode(ipScope+clientIp)));
  const proof=hex(await crypto.subtle.sign(hashName,key,messageFor(request,timestamp,client)));
  return new Headers({[clientHeader]:client,[timeHeader]:timestamp,[proofHeader]:proof});
}

export async function gatewayClient(request,secret,now=Date.now()) {
  if(!usableSecret(secret))return null;
  const timestamp=request.headers.get(timeHeader);
  const client=request.headers.get(clientHeader);
  const proof=request.headers.get(proofHeader);
  if(!isHexDigest(client)||!isHexDigest(proof)||!timestamp||!/^[0-9]{1,12}$/.test(timestamp)){
    return null;
  }
  if(Math.abs(Math.floor(now/1000)-Number(timestamp))>maxClockSkew)return null;
  const key=await keyFor(secret,["verify"]);
  const valid=await crypto.subtle.verify(hashName,key,unhex(proof),messageFor(request,timestamp,client));
  return valid?client:null;
}
