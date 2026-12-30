/* TraceLoop · the small amount of HTTP plumbing the handlers share. */

"use strict";

function json(res, status, body, headers) {
  const payload = JSON.stringify(body, null, 2);
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  Object.keys(headers || {}).forEach((k) => res.setHeader(k, headers[k]));
  res.end(payload);
}

function text(res, status, body, headers) {
  res.statusCode = status;
  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  Object.keys(headers || {}).forEach((k) => res.setHeader(k, headers[k]));
  res.end(body);
}

/* The raw bytes matter for webhook signatures, so read them once and keep them.
   Vercel may hand us a pre-parsed body: in that case the exact bytes are gone and
   we say so instead of pretending the signature is verifiable. */
async function readRaw(req) {
  if (Buffer.isBuffer(req.rawBody)) return req.rawBody.toString("utf8");
  if (typeof req.rawBody === "string") return req.rawBody;
  if (req.body !== undefined && req.body !== null) {
    if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
    if (typeof req.body === "string") return req.body;
    return { preParsed: true, value: req.body };
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}

function parseJson(raw) {
  if (raw && typeof raw === "object") return raw.value || raw;
  try {
    return JSON.parse(raw || "{}");
  } catch (err) {
    return null;
  }
}

function method(req) {
  return String(req.method || "GET").toUpperCase();
}

module.exports = { json, text, readRaw, parseJson, method };
