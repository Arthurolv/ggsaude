import assert from "node:assert/strict";
import test from "node:test";
import { gatewayClient } from "../edge-auth.js";
import { createWorker } from "./worker.mjs";

const publicOrigin = "https://ggsaude.example.workers.dev";
const upstreamOrigin = "https://backend.example";
const secret = "only-an-example-secret-123456789";
const token = "a".repeat(64);
const rotated = "b".repeat(64);
const ip = "192.0.2.42";
const env = {
  GGSAUDE_UPSTREAM: upstreamOrigin,
  GGSAUDE_GATEWAY_SECRET: secret,
  ASSETS: {fetch() { throw new Error("Unexpected asset request"); }}
};

function request(path, {method = "GET", headers = {}, body} = {}) {
  return new Request(publicOrigin + path, {
    method,
    headers: {
      "CF-Connecting-IP": ip,
      ...(method === "POST" ? {Origin: publicOrigin, "Content-Type": "application/json"} : {}),
      ...headers
    },
    ...(body !== undefined ? {body, duplex: "half"} : {})
  });
}

test("login rewrites only the required headers and reissues only the app session cookie", async () => {
  const credentials = '{"email":"example@example.com","password":"fake test password"}';
  const worker = createWorker(async (url, init) => {
    assert.equal(url, upstreamOrigin + "/api/account/login");
    assert.equal(init.method, "POST");
    assert.equal(init.redirect, "manual");
    assert.equal(init.cache, "no-store");
    assert.equal(init.headers.get("Origin"), upstreamOrigin);
    assert.equal(init.headers.get("Cookie"), "__Host-ggsaude=" + token);
    assert.equal(init.headers.get("Content-Type"), "application/json");
    for (const name of ["authorization", "oai-authenticated-user-id", "referer", "cf-connecting-ip", "x-forwarded-for"]) {
      assert.equal(init.headers.has(name), false);
    }
    assert.match(init.headers.get("X-GGsaude-Client"), /^[a-f0-9]{64}$/);
    assert.equal(await gatewayClient(new Request(url, init), secret), init.headers.get("X-GGsaude-Client"));
    assert.equal(new TextDecoder().decode(init.body), credentials);

    const headers = new Headers({
      "Access-Control-Allow-Origin": "*",
      "Location": "https://should-not-appear.example"
    });
    headers.append("Set-Cookie", "unrelated=1; Path=/; Secure");
    headers.append("Set-Cookie", "__Host-ggsaude=" + rotated + "; Path=/; Domain=backend.example; Max-Age=604800");
    return Response.json({ok: true}, {headers});
  });
  const headers = {
    Cookie: "unrelated=1; __Host-ggsaude=" + token + "; other=2",
    Authorization: "Bearer ignored",
    "OAI-Authenticated-User-ID": "ignored",
    Referer: "https://client.example",
    "X-Forwarded-For": "198.51.100.0",
    "X-GGsaude-Client": "caller-controlled",
    "X-GGsaude-Signature": "caller-controlled"
  };
  const response = await worker.fetch(request("/api/account/login", {method: "POST", headers, body: credentials}), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {ok: true});
  assert.deepEqual(response.headers.getSetCookie(), [
    "__Host-ggsaude=" + rotated + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800; Secure"
  ]);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.equal(response.headers.has("Location"), false);
  assert.equal(response.headers.has("Access-Control-Allow-Origin"), false);
});

test("player GET rejects ambiguous cookies and never reissues backend cookies", async () => {
  const worker = createWorker(async (url, init) => {
    assert.equal(url, upstreamOrigin + "/api/player");
    assert.equal(init.method, "GET");
    assert.equal(init.body, undefined);
    assert.equal(init.headers.has("Origin"), false);
    assert.equal(init.headers.has("Cookie"), false);
    return Response.json({auth: false}, {
      headers: {"Set-Cookie": "__Host-ggsaude=" + rotated + "; Max-Age=604800"}
    });
  });
  const response = await worker.fetch(request("/api/player", {
    headers: {Cookie: "__Host-ggsaude=" + token + "; __Host-ggsaude=" + rotated}
  }), env);
  assert.deepEqual(await response.json(), {auth: false});
  assert.equal(response.headers.has("Set-Cookie"), false);
});

test("logout preserves cookie removal at the public origin", async () => {
  const worker = createWorker(async () => Response.json({ok: true}, {
    headers: {"Set-Cookie": "__Host-ggsaude=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure"}
  }));
  const response = await worker.fetch(request("/api/account/logout", {method: "POST", body: "{}"}), env);
  assert.equal(response.headers.get("Set-Cookie"), "__Host-ggsaude=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure");
});

test("only the scoped same-origin API requests reach the backend", async () => {
  let forwarded = 0;
  const worker = createWorker(async () => { forwarded++; return Response.json({ok: true}); });
  const cases = [
    [new Request("http://ggsaude.example.workers.dev/"), 403],
    [request("/api/account/signup", {method: "POST", headers: {Origin: "https://other.example"}, body: "{}"}), 403],
    [request("/api/player", {method: "POST", headers: {Origin: "null"}, body: "{}"}), 403],
    [request("/api/account/login"), 405],
    [request("/api/player", {method: "OPTIONS"}), 405],
    [request("/api/account/link", {method: "POST", body: "{}"}), 404],
    [request("/api/player?unexpected=1"), 400],
    [request("/signin-with-chatgpt"), 404],
    [request("/api/account/recover", {method: "POST", headers: {"Content-Type": "text/plain"}, body: "{}"}), 415],
    [request("/api/account/login", {method: "POST", headers: {"Content-Length": "4097"}, body: "{}"}), 413]
  ];
  for (const [req, expected] of cases) {
    const response = await worker.fetch(req, env);
    assert.equal(response.status, expected, req.url);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
  }
  const oversizedStream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(2048));
      controller.enqueue(new Uint8Array(2049));
      controller.close();
    }
  });
  assert.equal((await worker.fetch(request("/api/player", {method: "POST", body: oversizedStream}), env)).status, 413);
  assert.equal(forwarded, 0);
});

test("origin redirect, HTML login page and misconfiguration remain local errors", async () => {
  for (const upstream of [
    Response.redirect("https://sites.example/signin"),
    new Response("<html>Login</html>", {headers: {"Content-Type": "text/html"}})
  ]) {
    const worker = createWorker(async () => upstream);
    const response = await worker.fetch(request("/api/player"), env);
    assert.equal(response.status, 502);
    assert.equal(response.headers.has("Location"), false);
    assert.deepEqual(await response.json(), {error: "Resposta indisponível."});
  }
  let called = false;
  const worker = createWorker(async () => { called = true; });
  const response = await worker.fetch(request("/api/player"), {...env, GGSAUDE_UPSTREAM: publicOrigin});
  assert.equal(response.status, 503);
  assert.equal(called, false);
});

test("static files use the local binding without session, grants or redirects", async () => {
  const worker = createWorker(async () => { throw new Error("Unexpected network"); });
  const assetEnv = {
    ...env,
    ASSETS: {
      fetch(assetRequest) {
        assert.equal(new URL(assetRequest.url).pathname, "/index.html");
        assert.equal(new URL(assetRequest.url).search, "");
        assert.equal(assetRequest.headers.has("Cookie"), false);
        assert.equal(assetRequest.headers.has("Authorization"), false);
        assert.equal(assetRequest.headers.get("If-None-Match"), '"asset"');
        return new Response("<h1>GGsaude</h1>", {
          headers: {
            "Content-Type": "text/html",
            "Set-Cookie": "unrelated=1",
            "Access-Control-Allow-Origin": "*",
            "Location": "https://backend.example",
            ETag: '"asset"'
          }
        });
      }
    }
  };
  const response = await worker.fetch(request("/?section=demo", {headers: {
    Cookie: "__Host-ggsaude=" + token,
    Authorization: "Bearer ignored",
    "If-None-Match": '"asset"'
  }}), assetEnv);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "<h1>GGsaude</h1>");
  assert.equal(response.headers.get("ETag"), '"asset"');
  assert.match(response.headers.get("Content-Security-Policy"), /frame-ancestors 'none'/);
  for (const name of ["set-cookie", "access-control-allow-origin", "location"]) {
    assert.equal(response.headers.has(name), false);
  }
});

test("video supports seeking when the asset binding returns a full file", async () => {
  const worker = createWorker(async () => { throw new Error("Unexpected network"); });
  const assetEnv = {...env, ASSETS: {fetch: () => new Response(new Uint8Array([1, 2, 3, 4]), {
    headers: {"Content-Type": "video/mp4", ETag: '"video"'}
  })}};
  const fetchRange = (Range, ifRange) => worker.fetch(request("/media/sample.mp4", {
    headers: {Range, ...(ifRange ? {"If-Range": ifRange} : {})}
  }), assetEnv);
  const response = await fetchRange("bytes=1-2", '"video"');
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("Content-Range"), "bytes 1-2/4");
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [2, 3]);
  assert.equal((await fetchRange("bytes=4-")).status, 416);
  assert.equal((await fetchRange("bytes=1-2", '"old"')).status, 200);
});
