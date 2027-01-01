/* TraceLoop · start the real dev server for a test run.
   The same script you use by hand: it serves the page and mounts every file in api/.
   The runner passes test values for the secrets so the auth paths can be exercised,
   and a port of our choosing so a run never fights a server you already have open. */

import { spawn } from "node:child_process";
import net from "node:net";

export function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

export async function startServer(env = {}) {
  const port = await freePort();
  const child = spawn(process.execPath, ["scripts/dev.mjs"], {
    cwd: new URL("../..", import.meta.url).pathname,
    env: {
      ...process.env,
      PORT: String(port),
      TRACELOOP_LANE: "uk",
      /* values that exist only inside a test process, and never in a committed file */
      TRACELOOP_ADMIN_TOKEN: "test-admin-token",
      CRON_SECRET: "test-cron-secret",
      WHATSAPP_VERIFY_TOKEN: "test-verify-token",
      WHATSAPP_APP_SECRET: "test-app-secret",
      ...env,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));

  const base = "http://127.0.0.1:" + port;
  const deadline = Date.now() + 15000;
  for (;;) {
    if (child.exitCode !== null) {
      throw new Error("dev server exited early:\n" + log);
    }
    try {
      const res = await fetch(base + "/api/health");
      if (res.ok) break;
    } catch {
      /* not up yet */
    }
    if (Date.now() > deadline) {
      child.kill("SIGKILL");
      throw new Error("dev server did not answer /api/health in 15s:\n" + log);
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  return {
    base,
    port,
    log: () => log,
    stop() {
      if (child.exitCode === null) child.kill("SIGTERM");
    },
  };
}
