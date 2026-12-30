/* TraceLoop · get a Google refresh token once, on your own machine.
   Creates the OAuth client in a browser, catches the code on localhost, prints
   the refresh token to paste into .env.local.

   node scripts/google-auth.mjs
   Requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in the environment, and
   http://localhost:4587/callback added to the client's authorised redirect URIs.
*/

import http from "node:http";
import { createInterface } from "node:readline/promises";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const port = 4587;
const redirect = "http://localhost:" + port + "/callback";

if (!clientId || !clientSecret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET first, then run this again.");
  process.exit(1);
}

const scopes = [
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/spreadsheets",
];

const url = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({
  client_id: clientId,
  redirect_uri: redirect,
  response_type: "code",
  scope: scopes.join(" "),
  access_type: "offline",
  prompt: "consent",
}).toString();

console.log("\nOpen this URL, approve with the Google account that owns the sheet:\n\n" + url + "\n");

const code = await new Promise((resolve, reject) => {
  const server = http.createServer((req, res) => {
    const q = new URL(req.url, "http://localhost").searchParams;
    if (q.get("error")) {
      res.end("Denied. Close this tab.");
      server.close();
      reject(new Error(q.get("error")));
      return;
    }
    if (q.get("code")) {
      res.end("Done. You can close this tab.");
      server.close();
      resolve(q.get("code"));
    }
  });
  server.listen(port, "127.0.0.1");
  setTimeout(() => { server.close(); reject(new Error("timed out")); }, 5 * 60 * 1000);
});

const res = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirect,
    grant_type: "authorization_code",
  }).toString(),
});

const data = await res.json();
if (!res.ok) {
  console.error("Exchange failed:", data);
  process.exit(1);
}

console.log("\nGOOGLE_REFRESH_TOKEN=" + data.refresh_token + "\n");
console.log("Paste that into .env.local or the Vercel dashboard. It does not expire unless it is revoked.");
