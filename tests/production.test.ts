import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import test from "node:test";

function start(env: NodeJS.ProcessEnv) {
  const child = spawn(process.execPath, ["server.ts"], {
    env: {
      ...process.env,
      NODE_ENV: "production", HOST: "127.0.0.1", PORT: "0",
      ENABLE_HOSTED_AI: "false", FIREBASE_AUTH_PROJECT_ID: "",
      FIREBASE_AUTH_EMULATOR_HOST: "", GEMINI_API_KEY: "", GEMINI_MODEL: "",
      ...env,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const ready = new Promise<string>((resolve, reject) => {
    let output = "";
    const timer = setTimeout(() => reject(new Error("Server did not start")), 10_000);
    child.once("error", (error) => { clearTimeout(timer); reject(error); });
    child.once("exit", (code) => { clearTimeout(timer); reject(new Error(`Server exited: ${code}`)); });
    child.stdout.on("data", (chunk) => {
      output += String(chunk);
      const url = /http:\/\/127\.0\.0\.1:\d+/.exec(output)?.[0];
      if (url) { clearTimeout(timer); resolve(url); }
    });
  });
  return { child, ready };
}

test("production entry point reports AI off; does not expose a server bundle", async () => {
  const { child, ready } = start({ GEMINI_API_KEY: "unused-test-value" });
  try {
    const url = await ready;
    const health = await fetch(`${url}/api/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).aiConfigured, false);
    const ai = await fetch(`${url}/api/ai/prompt-studio`, { method: "POST" });
    assert.equal(ai.status, 503);
    assert.match((await ai.json()).error, /disabled/);
    const unknown = await fetch(`${url}/api/no-such-route`);
    assert.equal(unknown.status, 404);
    if (existsSync("dist/index.html")) {
      const app = await fetch(url);
      assert.equal(app.status, 200);
      assert.match(app.headers.get("content-type") ?? "", /text\/html/);
      assert.match(await app.text(), /id="root"/);
      for (const path of ["/server.ts", "/server.cjs", "/server.cjs.map"]) {
        const asset = await fetch(`${url}${path}`);
        if (asset.status === 404) continue;
        assert.match(asset.headers.get("content-type") ?? "", /text\/html/);
        assert.match(await asset.text(), /id="root"/);
      }
    }
  } finally { child.kill(); }
});

test("configured production entry point requires sign-in before processing input", async () => {
  const { child, ready } = start({
    ENABLE_HOSTED_AI: "true", FIREBASE_AUTH_PROJECT_ID: "demo-preview",
    GEMINI_API_KEY: "unused-test-value", GEMINI_MODEL: "unused-test-model",
  });
  try {
    const url = await ready;
    const response = await fetch(`${url}/api/ai/prompt-studio`, { method: "POST" });
    assert.equal(response.status, 401);
    assert.match((await response.json()).error, /Sign in/);
  } finally { child.kill(); }
});
