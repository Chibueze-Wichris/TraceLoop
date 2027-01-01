/* TraceLoop · the browser for the frontend checks.
   playwright-core is installed as a dev dependency; the binary comes from
   @sparticuz/chromium, which ships one that runs on a bare Linux image. If you have a
   desktop Chrome you would rather use, set CHROME_PATH and this uses that instead. */

import { execFileSync } from "node:child_process";

export async function launchBrowser() {
  let playwright;
  try {
    playwright = await import("playwright-core");
  } catch {
    throw new Error("playwright-core is not installed. Run: npm install");
  }

  let sprite = null;
  try {
    sprite = (await import("@sparticuz/chromium")).default;
  } catch {
    /* optional: a system Chrome plus CHROME_PATH works too */
  }

  const executablePath = process.env.CHROME_PATH || (sprite ? await sprite.executablePath() : undefined);

  const args = [
    ...(sprite ? sprite.args : []),
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--font-render-hinting=none",
  ];

  try {
    return await playwright.chromium.launch({ executablePath, args });
  } catch (err) {
    /* playwright's own message is often just "browser has been closed"; ask the binary what
       it is missing so the error names the library instead */
    let detail = "";
    if (executablePath) {
      try {
        execFileSync(executablePath, ["--version"], { stdio: ["ignore", "pipe", "pipe"] });
      } catch (probe) {
        detail = String((probe.stderr && probe.stderr.toString()) || probe.message || "")
          .split("\n")
          .slice(0, 2)
          .join(" ")
          .trim();
      }
    }
    throw new Error(
      "could not launch a browser.\n" +
        "  set CHROME_PATH to a Chrome or Chromium binary, or\n" +
        "  on a minimal Linux image the bundled one needs system libraries, for example:\n" +
        "    sudo apt-get install -y libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 \\\n" +
        "      libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 \\\n" +
        "      libgbm1 libasound2\n" +
        "  underlying error: " +
        (err && err.message ? err.message.split("\n")[0] : err) +
        (detail ? "\n  the browser binary says: " + detail : "")
    );
  }
}
