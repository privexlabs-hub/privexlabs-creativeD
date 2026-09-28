/**
 * A minimal headless-Chrome driver over the DevTools protocol.
 *
 * Node's built-in WebSocket means the verification suite needs no driver
 * dependency at all — the same approach as ../okwe-knows.
 */
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = process.env.CHROME_PATH
  ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/**
 * A free localhost port.
 *
 * The debug port used to be hardcoded, so two suites could not run at once —
 * the second silently attached to the first browser and its results were a
 * mixture of both.
 */
async function freePort() {
  const net = await import("node:net");
  return new Promise((res, rej) => {
    const srv = net.createServer();
    srv.on("error", rej);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => res(port));
    });
  });
}

export async function launch({ port, width = 1440, height = 900 } = {}) {
  port ??= await freePort();
  const profile = await mkdtemp(path.join(tmpdir(), "pxos-verify-"));
  const chrome = spawn(CHROME, [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    `--window-size=${width},${height}`, "--hide-scrollbars",
    "--disable-gpu", "--disable-dev-shm-usage",
    // Marks the browser as automated (navigator.webdriver): the /render/ harness runs jobs on
    // load only for a driven browser, and waits for a click when a person opens it.
    "--enable-automation",
    // No browser-level traffic of its own: component updates and model downloads would both
    // leave the machine and land in the capture directory (a .crx named downloads.html).
    "--disable-component-update", "--disable-background-networking", "--disable-sync",
    "--disable-features=OptimizationGuideModelDownloading,OptimizationHintsFetching,OptimizationTargetPrediction,OptimizationHints,MediaRouter",
  ], { stdio: "ignore" });

  const wsUrl = await waitForWs(port);
  return {
    wsUrl,
    async close() {
      chrome.kill();
      // Chrome flushes its profile asynchronously after SIGTERM; removing the
      // directory immediately races that and throws ENOTEMPTY.
      await new Promise((r) => setTimeout(r, 300));
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
    },
  };
}

async function waitForWs(port, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      const j = await r.json();
      if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Chrome did not expose a DevTools endpoint. Set CHROME_PATH if Chrome is elsewhere.");
}

/** One page, with console and network capture. */
export async function openPage(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  const sessions = new Map();

  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id !== undefined) {
      const p = pending.get(msg.id);
      if (p) { pending.delete(msg.id); msg.error ? p.rej(new Error(JSON.stringify(msg.error))) : p.res(msg.result); }
      return;
    }
    for (const fn of listeners.get(msg.method) ?? []) fn(msg.params, msg.sessionId);
  };

  const send = (method, params = {}, sessionId) =>
    new Promise((res, rej) => {
      const mid = ++id;
      pending.set(mid, { res, rej });
      ws.send(JSON.stringify({ id: mid, method, params, ...(sessionId ? { sessionId } : {}) }));
    });

  const on = (method, fn) => {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  };

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  sessions.set(targetId, sessionId);

  const s = (method, params) => send(method, params, sessionId);
  await s("Page.enable");
  await s("Runtime.enable");
  await s("Network.enable");
  await s("Log.enable");

  // A page with unsaved edits registers a beforeunload guard, and Chrome then
  // opens a modal on navigation that blocks it until something answers. Nothing
  // was answering, so any test that edited a document and then navigated hung
  // for as long as it was given. Dialogs are accepted automatically.
  on("Page.javascriptDialogOpening", (params, sid) => {
    if (sid !== sessionId) return;
    s("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
  });

  const console_ = [];
  const requests = [];
  on("Runtime.consoleAPICalled", (p, sid) => {
    if (sid !== sessionId) return;
    if (p.type === "error" || p.type === "warning") {
      console_.push({ type: p.type, text: p.args.map((a) => a.value ?? a.description ?? "").join(" ") });
    }
  });
  on("Runtime.exceptionThrown", (p, sid) => {
    if (sid !== sessionId) return;
    console_.push({ type: "exception", text: p.exceptionDetails?.exception?.description ?? p.exceptionDetails?.text ?? "unknown" });
  });
  on("Network.requestWillBeSent", (p, sid) => { if (sid === sessionId) requests.push(p.request.url); });

  return {
    console: console_,
    requests,
    /** Raw CDP access, for the few commands the helpers do not wrap. */
    send: (method, params) => s(method, params),
    async goto(url, { waitMs = 700, timeoutMs = 30000 } = {}) {
      console_.length = 0;
      if (process.env.VERIFY_TRACE) console.error(`  → ${url}`);
      // A page whose main thread never yields would hold Page.navigate forever; fail instead.
      await Promise.race([
        s("Page.navigate", { url }),
        new Promise((_, rej) => setTimeout(() => rej(new Error(`navigation to ${url} did not start within ${timeoutMs}ms (page busy?)`)), timeoutMs)),
      ]);
      await new Promise((r) => setTimeout(r, waitMs));
    },
    async eval(expression, { timeoutMs = 30000 } = {}) {
      const r = await Promise.race([
        s("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }),
        new Promise((_, rej) => setTimeout(
          () => rej(new Error(`eval timed out after ${timeoutMs}ms: ${expression.slice(0, 80)}`)), timeoutMs)),
      ]);
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    /**
     * Wait for a condition in the page instead of guessing at a delay.
     *
     * Fixed sleeps are why a document that renders perfectly well reported zero
     * fields: the page simply had not finished, and the number that came back
     * was the truth about the wait, not about the document.
     */
    async waitFor(expression, { timeoutMs = 15000, every = 100 } = {}) {
      const deadline = Date.now() + timeoutMs;
      for (;;) {
        try {
          if (await this.eval(expression, { timeoutMs: 5000 })) return true;
        } catch { /* page mid-navigation */ }
        if (Date.now() > deadline) return false;
        await new Promise((r) => setTimeout(r, every));
      }
    },

    async setViewport(width, height) {
      await s("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
    },
    async screenshot() {
      const { data } = await s("Page.captureScreenshot", { format: "png" });
      return Buffer.from(data, "base64");
    },
    close: () => ws.close(),
  };
}

/* --------------------------------------------------------------- reporting */

export function reporter(name) {
  let pass = 0;
  const failures = [];
  return {
    ok(cond, label, detail = "") {
      if (cond) { pass++; return true; }
      failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
      return false;
    },
    finish() {
      console.log(`\n${name}: ${pass} passed, ${failures.length} failed`);
      for (const f of failures) console.error("  FAIL " + f);
      if (failures.length) process.exitCode = 1;
      return failures.length === 0;
    },
  };
}
