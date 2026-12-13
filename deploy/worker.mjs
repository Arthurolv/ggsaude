import { gatewayHeaders } from "../edge-auth.js";

const sessionName = "__Host-ggsaude";
const sessionPattern = /^[a-f0-9]{64}$/;
const maxSessionAge = 7 * 24 * 60 * 60;
const maxRequestBytes = 4096;
const accountRoutes = new Set([
  "/api/account/login",
  "/api/account/signup",
  "/api/account/recover",
  "/api/account/logout"
]);
const legacyEndpoints = ["/signin-with-chatgpt", "/signout-with-chatgpt", "/callback"];

const security = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

function error(message, status, headers = {}) {
  return Response.json({error: message}, {
    status,
    headers: {...security, "Cache-Control": "no-store", ...headers}
  });
}

function isJson(contentType) {
  return /^application\/json(?:\s*;|$)/i.test(contentType ?? "");
}

function copyHeaders(source, names) {
  const headers = new Headers();
  for (const name of names) {
    const value = source.get(name);
    if (value !== null) headers.set(name, value);
  }
  return headers;
}

function incomingSession(cookie) {
  const prefix = sessionName + "=";
  const tokens = cookie?.split(";").map(part => part.trim())
    .filter(part => part.startsWith(prefix)) ?? [];
  if (tokens.length !== 1) return null;
  return sessionPattern.test(tokens[0].slice(prefix.length)) ? tokens[0] : null;
}

function outgoingSession(headers) {
  const cookies = typeof headers.getSetCookie === "function"
    ? headers.getSetCookie()
    : typeof headers.getAll === "function" ? headers.getAll("Set-Cookie") : [];
  const prefix = sessionName + "=";
  for (const cookie of cookies) {
    const [entry, ...attributes] = cookie.split(";").map(part => part.trim());
    if (!entry.startsWith(prefix)) continue;

    const value = entry.slice(prefix.length);
    const maxAge = attributes.map(part => /^max-age=(\d+)$/i.exec(part)).find(Boolean);
    if (!maxAge) continue;
    const age = Number(maxAge[1]);
    if (!Number.isSafeInteger(age) || age > maxSessionAge) continue;
    if (age === 0 ? value !== "" : !sessionPattern.test(value)) continue;
    return entry + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + age + "; Secure";
  }
  return null;
}

function validUpstream(value, publicOrigin) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.origin === publicOrigin || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

async function boundedBody(request) {
  if (Number(request.headers.get("Content-Length")) > maxRequestBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const bytes = new Uint8Array(maxRequestBytes);
  let offset = 0;
  try {
    while (true) {
      const {value, done} = await reader.read();
      if (done) return bytes.subarray(0, offset);
      if (offset + value.byteLength > maxRequestBytes) {
        await reader.cancel();
        return null;
      }
      bytes.set(value, offset);
      offset += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
}

async function proxyApi(request, url, env, fetchUpstream) {
  const player = url.pathname === "/api/player";
  const account = accountRoutes.has(url.pathname);
  if (!player && !account) return error("Ação indisponível.", 404);
  if (request.method !== "POST" && !(player && request.method === "GET")) {
    return error("Método indisponível.", 405, {Allow: player ? "GET, POST" : "POST"});
  }
  if (request.method === "POST" && request.headers.get("Origin") !== url.origin) {
    return error("Origem da solicitação inválida.", 403);
  }
  if (url.search) return error("Solicitação inválida.", 400);
  const origin = validUpstream(env.GGSAUDE_UPSTREAM, url.origin);
  if (!origin || !env.GGSAUDE_GATEWAY_SECRET) return error("Serviço indisponível.", 503);

  let body;
  if (request.method === "POST") {
    if (!isJson(request.headers.get("Content-Type"))) return error("Formato de solicitação inválido.", 415);
    body = await boundedBody(request);
    if (body === null) return error("Solicitação muito grande.", 413);
  }

  const headers = await gatewayHeaders(
    env.GGSAUDE_GATEWAY_SECRET, request, request.headers.get("CF-Connecting-IP")
  );
  headers.set("Accept", "application/json");
  headers.set("Cache-Control", "no-store");
  const session = incomingSession(request.headers.get("Cookie"));
  if (session) headers.set("Cookie", session);
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    headers.set("Origin", origin);
  }

  const response = await fetchUpstream(origin + url.pathname, {
    method: request.method,
    headers,
    body,
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(12_000)
  });
  if (response.status < 200 || (response.status >= 300 && response.status < 400) ||
      !isJson(response.headers.get("Content-Type"))) {
    await response.body?.cancel();
    return error("Resposta indisponível.", 502);
  }

  const resultHeaders = new Headers({
    ...security,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  if (account && response.ok) {
    const cookie = outgoingSession(response.headers);
    if (cookie) resultHeaders.set("Set-Cookie", cookie);
  }
  return new Response(response.body, {status: response.status, headers: resultHeaders});
}

async function staticResponse(request, url, assets) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return error("Método indisponível.", 405, {Allow: "GET, HEAD"});
  }
  const headers = copyHeaders(request.headers, ["Accept", "If-None-Match", "If-Modified-Since", "Range", "If-Range"]);
  url.search = "";
  if (url.pathname === "/") url.pathname = "/index.html";
  const response = await assets.fetch(new Request(url, {method: request.method, headers, redirect: "manual"}));
  if (response.status >= 300 && response.status < 400 && response.status !== 304) {
    await response.body?.cancel();
    return error("Página indisponível.", 502);
  }
  const resultHeaders = copyHeaders(response.headers, [
    "Content-Type", "Cache-Control", "ETag", "Last-Modified", "Content-Range", "Accept-Ranges"
  ]);
  for (const [name, value] of Object.entries(security)) resultHeaders.set(name, value);
  if (resultHeaders.get("Content-Type") === "video/mp4" && response.status === 200) {
    resultHeaders.set("Accept-Ranges", "bytes");
    const range = request.headers.get("Range")?.match(/^bytes=(\d*)-(\d*)$/);
    const validator = request.headers.get("If-Range");
    if (request.method === "GET" && range && (range[1] || range[2]) &&
        (!validator || [resultHeaders.get("ETag"), resultHeaders.get("Last-Modified")].includes(validator))) {
      const bytes = new Uint8Array(await response.arrayBuffer());
      const start = range[1] ? Number(range[1]) : Math.max(0, bytes.length - Number(range[2]));
      const end = Math.min(bytes.length - 1, range[1] && range[2] ? Number(range[2]) : bytes.length - 1);
      if (start > end) {
        resultHeaders.set("Content-Range", "bytes */" + bytes.length);
        return new Response(null, {status: 416, headers: resultHeaders});
      }
      resultHeaders.set("Content-Range", `bytes ${start}-${end}/${bytes.length}`);
      resultHeaders.set("Content-Length", String(end - start + 1));
      return new Response(bytes.subarray(start, end + 1), {status: 206, headers: resultHeaders});
    }
  }
  const body = request.method === "HEAD" || response.status === 304 ? null : response.body;
  return new Response(body, {status: response.status, headers: resultHeaders});
}

export function createWorker(fetchUpstream = globalThis.fetch) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      try {
        if (url.protocol !== "https:") return error("Use uma conexão HTTPS.", 403);
        if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
          return await proxyApi(request, url, env, fetchUpstream);
        }
        if (legacyEndpoints.some(path => url.pathname === path || url.pathname.startsWith(path + "/"))) {
          return error("Ação indisponível.", 404);
        }
        return await staticResponse(request, url, env.ASSETS);
      } catch {
        return error("Serviço temporariamente indisponível.", 502);
      }
    }
  };
}
export default createWorker();
