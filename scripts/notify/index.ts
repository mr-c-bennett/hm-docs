// @ts-nocheck  (Uint8Array vs BufferSource typing differs between TypeScript versions; the code itself is tested)
// HM Roster · Edge Function "notify"
// Sends push notifications to the HM Roster app and the HM Admin panel. Step 1 (Cole, 2026-11-03): partners get
// new-sale, instalment and cancellation alerts. Plan: claude/hm-notifications.md.
//
// Called two ways:
//  1. By the database, in the background (a secret only the database knows proves it):
//     - "event": the Shopify order receiver saved a new registration or a cancellation/refund (hm-notifications.sql).
//     - "event" with kind "interest": a family sent the MOMENTUM interest form (hm-momentum-interest.sql, 2026-12-17).
//     - "flush": once a minute, staff added to or taken off programs get one ping each (hm-notifications-2.sql, 2026-11-04).
//     - "error": a new kind of problem showed up in one of the apps (hm-error-log.sql, 2026-11-04).
//     The once-a-minute "flush" also sends tags and follow-ups on kids' profiles (hm-tags.sql, 2026-11-04).
//  2. By the apps, signed in: "key" (the public key a device needs to allow notifications) and "test".
//
// Setup: Supabase → Edge Functions → Deploy a new function → name it exactly  notify  → paste this file → Deploy.
// Turn "Verify JWT" OFF for this one: the database's background ping has no login, so this code checks either the
// database's secret or the person's login itself. Nothing to paste: the signing keys are made on first use and kept
// in the database where only the server can read them.
//
// 2026-11-08: sale alerts show where the sale came from on a last line ("via Meta ad"), hidden when unknown, and read the
// amount from the registration (amount_paid, saved by the order receiver). Old registrations without it fall back to the
// logged Shopify order. Needs hm-sale-source.sql first.
// 2026-11-10: ONE alert per order. An order with two kids, or one kid in two programs, used to send one alert per line
// (Cole: "dual notifications"). The database still pings once per line; each ping waits a few seconds, then only the
// order's first line sends, covering every line of that order saved in the same few minutes ("2 players · $198").
// The same for cancellations and refunds of a whole order.
// 2026-12-17: MOMENTUM interest alerts (off by default): "MOMENTUM interest · Born 2015 · AA/AAA · Girls' team" (no names),
// one per form (siblings: "+1 sibling"), to partners and head coaches with MOMENTUM interest access. Forms sent between
// 9 pm and 7 am wait for the once-a-minute flush after 7 am (alerted_at marks what went out).
// Nothing else in this file changed. Needs hm-momentum-interest.sql first.
// 2026-12-27: "follow-up done" alerts: when someone ticks a follow-up you gave them, you get "Cole finished your follow-up ·
// Sam R. · Seguin" (alert type follow_done, on/off in Me › Notifications). Sent by the once-a-minute flush, quiet 9 pm to 7 am.
// Nothing else in this file changed. Needs follow-up-done part 1 and part 2 SQL.
//
// Web Push is done here with the browser-standard crypto (RFC 8291 encryption, RFC 8292 VAPID), no extra library.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const MAX_PER_MINUTE = 60;                          // runaway guard for the whole organization
const ORDER_WAIT_MS = Number(globalThis.Deno?.env?.get?.("HM_ORDER_WAIT_MS")) || 8000;   // an order's lines arrive one by one
const SUBJECT = "mailto:info@hockeymoves.ca";
const APP_URL: Record<string, string> = { roster: "https://coach.hockeymoves.ca/", admin: "https://admin.hockeymoves.ca/" };

// ---------- base64url ----------
const enc = new TextEncoder();
export function b64u(buf: ArrayBuffer | Uint8Array): string {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unb64u(s: string): Uint8Array {
  const t = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(t), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
const concat = (...parts: Uint8Array[]) => { const n = parts.reduce((a, p) => a + p.length, 0), o = new Uint8Array(n); let i = 0; for (const p of parts) { o.set(p, i); i += p.length; } return o; };

// ---------- keys ----------
export async function makeKeys() {
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
  const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  return { public_key: b64u(pub), private_jwk: jwk };
}

// ---------- VAPID (RFC 8292) ----------
export async function vapidHeader(endpoint: string, keys: { public_key: string; private_jwk: JsonWebKey }) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = await crypto.subtle.importKey("jwk", keys.private_jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${keys.public_key}`;
}

// ---------- message encryption (RFC 8291, aes128gcm) ----------
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, bytes: number) {
  const B = (u: Uint8Array) => u as unknown as BufferSource;
  const k = await crypto.subtle.importKey("raw", B(ikm), "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: B(salt), info: B(info) }, k, bytes * 8));
}
export async function encryptPayload(plain: Uint8Array, p256dh: string, authSecret: string) {
  const uaPub = unb64u(p256dh), auth = unb64u(authSecret);
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, concat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, concat(plain, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);   // record size 4096
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

async function sendPush(sub: { endpoint: string; p256dh: string; auth: string }, msg: unknown, keys: { public_key: string; private_jwk: JsonWebKey }) {
  const body = await encryptPayload(enc.encode(JSON.stringify(msg)), sub.p256dh, sub.auth);
  const res = await fetch(sub.endpoint, {
    method: "POST",
    headers: { Authorization: await vapidHeader(sub.endpoint, keys), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "normal" },
    body,
  });
  return { ok: res.ok, status: res.status, text: res.ok ? "" : (await res.text().catch(() => "")).slice(0, 200) };
}

// ---------- wording ----------
const short = (name: string) => { const p = String(name || "").trim().split(/\s+/).filter(Boolean); return p.length ? p[0] + (p.length > 1 ? " " + p[p.length - 1][0] + "." : "") : "A family"; };
const progName = (t: string) => String(t || "A program").split("|").map((s) => s.trim()).filter(Boolean).slice(0, 2).join(" · ").slice(0, 70);
const fmtDay = (d: string) => { try { return new Date(d + "T12:00:00Z").toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }); } catch (_) { return d; } };
// Toronto's local hour and date (quiet hours 9 pm to 7 am)
export function torontoNow(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: parts.year + "-" + parts.month + "-" + parts.day, hour: Number(parts.hour) };
}
// Staffing changes → one message per person. rows: waiting changes; progs: id → {title, start, end, leader}; names: user id → full name.
// Returns { send: [{user_id, org_id, msg, ids}], hold: [ids kept for 7 am], drop: [ids for programs gone or over] }.
export function staffingPlan(rows: any[], progs: Record<string, any>, names: Record<string, string>, now = torontoNow()) {
  const quiet = now.hour >= 21 || now.hour < 7;
  const byUser: Record<string, any[]> = {}, out = { send: [] as any[], hold: [] as string[], drop: [] as string[] };
  for (const r of rows) {
    const p = progs[r.program_id];
    if (!p || (p.end || p.start || "9999") < now.date) { out.drop.push(r.id); continue; }   // program deleted or already over
    (byUser[r.user_id] = byUser[r.user_id] || []).push({ ...r, p });
  }
  for (const uid of Object.keys(byUser)) {
    const list = byUser[uid];
    if (quiet && !list.some((x) => x.p.start === now.date || (x.p.start <= now.date && x.p.end >= now.date))) { out.hold.push(...list.map((x) => x.id)); continue; }
    const added = list.filter((x) => x.change === "added"), removed = list.filter((x) => x.change === "removed");
    const actors = [...new Set(list.map((x) => (names[x.actor] || "").split(/\s+/)[0]).filter(Boolean))];
    const by = actors.length === 1 ? actors[0] : "";
    const line = (x: any) => progName(x.p.title) + (x.p.start ? " · " + fmtDay(x.p.start) : "");
    let title: string, body: string, path = "#/";
    if (list.length === 1 && added.length) { title = "You're on a program"; body = line(added[0]) + (by ? " · added by " + by : ""); path = "#/p/" + added[0].p.leader; }
    else if (list.length === 1) { title = "Taken off a program"; body = line(removed[0]) + (by ? " · by " + by : ""); }
    else {
      title = "Your programs changed";
      const part = (xs: any[], word: string) => xs.length ? word + " " + xs.length + ": " + xs.slice(0, 3).map((x) => progName(x.p.title)).join(", ") + (xs.length > 3 ? " and " + (xs.length - 3) + " more" : "") : "";
      body = [part(added, "Added to"), part(removed, "Taken off")].filter(Boolean).join(". ") + (by ? " (by " + by + ")" : "");
    }
    out.send.push({ user_id: uid, org_id: list[0].org_id, ids: list.map((x) => x.id), msg: { title, body: body.slice(0, 220), path, tag: "staffing-" + uid } });
  }
  return out;
}
const money = (n: number | null) => n == null ? "" : "$" + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(Math.round(n)));

// ---------- MOMENTUM interest wording (2026-12-17) ----------
export const MI_LEVEL: Record<string, string> = { aa_aaa: "AA/AAA", a: "A", house: "House league", learning: "Learning" };
export const MI_TEAM: Record<string, string> = { boys: "Boys' team", girls: "Girls' team", coed: "Co-ed", either: "Either" };
export function interestMessage(rows: { birth_year: number; level: string; team_wanted: string }[]) {
  // no names on the lock screen (review, 2026-12-17): birth year, level and team only
  const r = rows[0];
  const more = rows.length > 1 ? " · +" + (rows.length - 1) + (rows.length === 2 ? " sibling" : " siblings") : "";
  return { title: "MOMENTUM interest", body: ["Born " + r.birth_year, MI_LEVEL[r.level] || "", MI_TEAM[r.team_wanted] || ""].filter(Boolean).join(" · ") + more };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { ok: false, error: "POST only" });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));

    const getKeys = async () => {
      const { data } = await db.from("push_keys").select("public_key, private_jwk").eq("id", 1).maybeSingle();
      if (data) return data as { public_key: string; private_jwk: JsonWebKey };
      const k = await makeKeys();
      const { error } = await db.from("push_keys").insert({ id: 1, ...k });
      if (error) { const again = await db.from("push_keys").select("public_key, private_jwk").eq("id", 1).single(); return again.data as { public_key: string; private_jwk: JsonWebKey }; }
      return k;
    };
    // deliver one message to a list of people, honouring their settings, and log every attempt
    const deliver = async (org: string, typeKey: string, people: { user_id: string; rule: string }[], msg: { title: string; body: string; path: string; tag?: string }) => {
      if (!people.length) return { sent: 0 };
      const since = new Date(Date.now() - 60000).toISOString();
      const { count } = await db.from("notification_log").select("id", { count: "exact", head: true }).eq("org_id", org).gte("created_at", since);
      if ((count || 0) >= MAX_PER_MINUTE) return { sent: 0, skipped: "rate limit" };
      const ids = people.map((p) => p.user_id);
      const { data: type } = await db.from("notification_types").select("default_on, active").eq("key", typeKey).maybeSingle();
      if (type && type.active === false) return { sent: 0 };
      const { data: prefs } = await db.from("notification_prefs").select("user_id, enabled").eq("type_key", typeKey).in("user_id", ids);
      const on = (uid: string) => { const p = (prefs || []).find((x: any) => x.user_id === uid); return p ? p.enabled : type ? type.default_on : true; };
      const want = people.filter((p) => on(p.user_id));
      if (!want.length) return { sent: 0 };
      const { data: subs } = await db.from("push_subscriptions").select("id, user_id, app, endpoint, p256dh, auth").in("user_id", want.map((p) => p.user_id));
      const keys = await getKeys();
      let sent = 0;
      for (const s of subs || []) {
        const url = (APP_URL[s.app] || APP_URL.roster) + (s.app === "admin" ? "#/programs" : msg.path);
        let ok = false, error: string | null = null;
        try {
          const r = await sendPush(s, { title: msg.title, body: msg.body, url, tag: msg.tag || typeKey }, keys);
          ok = r.ok; if (!ok) error = r.status + " " + r.text;
          if (r.status === 404 || r.status === 410) await db.from("push_subscriptions").delete().eq("id", s.id);   // that device turned notifications off or was reset
          else await db.from("push_subscriptions").update(ok ? { last_ok_at: new Date().toISOString(), fail_count: 0 } : { fail_count: 1 }).eq("id", s.id);
        } catch (e) { error = String((e as Error)?.message || e).slice(0, 200); }
        if (ok) sent++;
        await db.from("notification_log").insert({ org_id: org, type_key: typeKey, user_id: s.user_id, app: s.app, title: msg.title, body: msg.body, url, rule: (want.find((p) => p.user_id === s.user_id) || {}).rule, ok, error });
      }
      return { sent };
    };

    // tags and follow-ups on kids' profiles (hm-tags.sql, 2026-11-04): one ping each, never for your own,
    // quiet 9 pm to 7 am, at most 3 a day per person (the rest still sit in their For you list)
    const flushItems = async () => {
      const out = { sent: 0, held: 0, capped: 0, quiet: false };
      const { data: its, error } = await db.from("staff_items").select("id, org_id, kind, player_id, registration_id, user_id, created_by, created_by_name, created_at")
        .is("pinged_at", null).lt("created_at", new Date(Date.now() - 20000).toISOString()).order("created_at").limit(200);
      if (error || !its || !its.length) return out;
      const now = torontoNow();
      out.quiet = now.hour >= 21 || now.hour < 7;
      const done: string[] = [], sentTo: string[] = [];
      for (const it of its) {
        if (it.user_id === it.created_by) { done.push(it.id); continue; }
        if (out.quiet) { out.held++; continue; }
        const typeKey = it.kind === "follow" ? "follow_up" : "tagged";
        // pings this person already got for tags/follow-ups in the last 24 hours (one per item, however many devices)
        const { count } = await db.from("staff_items").select("id", { count: "exact", head: true }).eq("user_id", it.user_id)
          .neq("created_by", it.user_id).gte("pinged_at", new Date(Date.now() - 24 * 3600000).toISOString());
        if ((count || 0) + sentTo.filter((u) => u === it.user_id).length >= 3) { out.capped++; done.push(it.id); continue; }
        sentTo.push(it.user_id);
        const [{ data: kid }, { data: reg }] = await Promise.all([
          db.from("players").select("first_name, last_name").eq("id", it.player_id).maybeSingle(),
          it.registration_id ? db.from("registrations").select("program_id").eq("id", it.registration_id).maybeSingle() : Promise.resolve({ data: null }),
        ]);
        let progTitle = "";
        const pid = reg?.program_id || (await db.from("registrations").select("program_id, created_at").eq("player_id", it.player_id).order("created_at", { ascending: false }).limit(1)).data?.[0]?.program_id;
        if (pid) { const { data: pr } = await db.from("programs").select("title").eq("id", pid).maybeSingle(); progTitle = progName(pr?.title || ""); }
        const who = String(it.created_by_name || "Someone").split(/\s+/)[0];
        const kidName = short([kid?.first_name, kid?.last_name].filter(Boolean).join(" "));
        const msg = { title: it.kind === "follow" ? "Follow-up from " + who : who + " tagged you",
          body: [kidName === "A family" ? "" : kidName, progTitle].filter(Boolean).join(" · ") || "A player's comments",
          path: "#/k/" + it.player_id, tag: "item-" + it.id };
        out.sent += (await deliver(it.org_id, typeKey, [{ user_id: it.user_id, rule: (it.kind === "follow" ? "follow-up from " : "tagged by ") + who }], msg)).sent || 0;
        done.push(it.id);
      }
      if (done.length) await db.from("staff_items").update({ pinged_at: new Date().toISOString() }).in("id", done);
      return out;
    };

    // follow-ups ticked done by someone else: one ping to the person who gave it (2026-12-27).
    // staff_items.done_pinged_at null = still owed (set by hm_item_done). Quiet 9 pm to 7 am (held, sent after 7 am).
    // Rows are claimed before sending (never sent twice); one ping per giver per run ("Cole finished 3 of your follow-ups").
    const flushDone = async () => {
      const out = { sent: 0, held: 0 };
      const { data: its, error } = await db.from("staff_items").select("id")
        .eq("kind", "follow").not("done_at", "is", null).is("done_pinged_at", null).lt("done_at", new Date(Date.now() - 20000).toISOString()).limit(100);
      if (error || !its || !its.length) return out;   // error: the part 1 SQL hasn't been run
      const now = torontoNow();
      if (now.hour >= 21 || now.hour < 7) { out.held = its.length; return out; }
      const { data: claimed } = await db.from("staff_items").update({ done_pinged_at: new Date().toISOString() })
        .in("id", its.map((x: any) => x.id)).is("done_pinged_at", null).not("done_at", "is", null)
        .select("id, org_id, player_id, registration_id, created_by, done_by, done_by_name, done_at");
      const old = Date.now() - 36 * 3600000;   // a tick replayed from a phone that was offline for days: no ping
      const byGiver: Record<string, any[]> = {};
      for (const it of claimed || []) {
        if (!it.created_by || it.created_by === it.done_by || new Date(it.done_at).getTime() < old) continue;
        (byGiver[it.created_by] = byGiver[it.created_by] || []).push(it);
      }
      for (const giver of Object.keys(byGiver)) {
        const list = byGiver[giver], it = list[0];
        const { data: st2 } = await db.from("staff").select("active").eq("user_id", giver).eq("org_id", it.org_id).maybeSingle();
        if (!st2 || !st2.active) continue;
        const names = [...new Set(list.map((x: any) => String(x.done_by_name || "Someone").split(/\s+/)[0]))];
        const who = names.length === 1 ? names[0] : "Your team";
        let msg: { title: string; body: string; path: string; tag: string };
        if (list.length === 1) {
          const [{ data: kid }, { data: reg }] = await Promise.all([
            db.from("players").select("first_name, last_name").eq("id", it.player_id).maybeSingle(),
            it.registration_id ? db.from("registrations").select("program_id").eq("id", it.registration_id).maybeSingle() : Promise.resolve({ data: null }),
          ]);
          let progTitle = "";
          const pid = reg?.program_id || (await db.from("registrations").select("program_id, created_at").eq("player_id", it.player_id).order("created_at", { ascending: false }).limit(1)).data?.[0]?.program_id;
          if (pid) { const { data: pr } = await db.from("programs").select("title").eq("id", pid).maybeSingle(); progTitle = progName(pr?.title || ""); }
          const kidName = short([kid?.first_name, kid?.last_name].filter(Boolean).join(" "));
          msg = { title: who + " finished your follow-up",
            body: [kidName === "A family" ? "" : kidName, progTitle].filter(Boolean).join(" · ") || "A player's comments",
            path: "#/k/" + it.player_id, tag: "done-" + it.id };
        } else {
          msg = { title: who + " finished " + list.length + " of your follow-ups", body: "See them on each player's comments", path: "#/", tag: "done-" + giver };
        }
        out.sent += (await deliver(it.org_id, "follow_done", [{ user_id: giver, rule: "follow-up done by " + who }], msg)).sent || 0;
      }
      return out;
    };

    // ---------- sale alerts: one per order ----------
    const RCOLS = "id, org_id, program_id, family_id, player_id, status, shopify_order_id, shopify_line_item_id, created_at, updated_at, amount_paid, sale_source";
    // what a line cost: saved by the order receiver, else from the order Shopify sent (price × quantity − discounts)
    const linePrice = async (r: any): Promise<number | null> => {
      if (r.amount_paid != null) return Number(r.amount_paid);
      try {
        const lid = Number(r.shopify_line_item_id);
        if (!lid) return null;
        const { data: ev } = await db.from("webhook_events").select("payload").contains("payload", { line_items: [{ id: lid }] }).order("received_at", { ascending: false }).limit(1);
        const li = ((ev && ev[0] && ev[0].payload && ev[0].payload.line_items) || []).find((x: any) => Number(x.id) === lid);
        return li ? Math.max(0, Number(li.price || 0) * Number(li.quantity || 1) - Number(li.total_discount || 0)) : null;
      } catch (_) { return null; }
    };
    const saleAlert = async (rid: string, cancel: boolean) => {
      await new Promise((res) => setTimeout(res, ORDER_WAIT_MS));   // the receiver saves an order's lines one after another
      const { data: r } = await db.from("registrations").select(RCOLS).eq("id", rid).maybeSingle();
      if (!r) return { skipped: "no registration" };
      const when = (x: any) => new Date(cancel ? (x.updated_at || x.created_at) : x.created_at).getTime();
      let lines: any[] = [r];
      if (r.shopify_order_id) {
        const { data: sib } = await db.from("registrations").select(RCOLS).eq("org_id", r.org_id).eq("shopify_order_id", r.shopify_order_id);
        lines = (sib || []).filter((x: any) => (cancel ? x.status !== "active" : x.status === "active") && Math.abs(when(x) - when(r)) <= 10 * 60000);
        if (!lines.some((x: any) => x.id === r.id)) lines.push(r);
        lines.sort((a: any, b: any) => String(a.created_at).localeCompare(String(b.created_at)) || String(a.id).localeCompare(String(b.id)));
        if (lines[0].id !== r.id) return { skipped: "same order as " + lines[0].id };   // the order's first line sends for all
      }
      const pids = [...new Set(lines.map((x: any) => x.program_id).filter(Boolean))];
      const [{ data: ps }, { data: f }] = await Promise.all([
        pids.length ? db.from("programs").select("id, title, session_id").in("id", pids) : Promise.resolve({ data: [] }),
        db.from("families").select("parent_name").eq("id", r.family_id).maybeSingle(),
      ]);
      const progs = pids.map((id) => (ps || []).find((p: any) => p.id === id)).filter(Boolean);
      let total = 0, priced = false;
      for (const x of lines) { const pr = await linePrice(x); if (pr != null) { total += pr; priced = true; } }
      let typeKey = "sale_new", title = "New registration";
      if (cancel) { typeKey = "sale_cancel"; title = lines.some((x: any) => x.status === "refunded") ? "Refunded" : "Cancelled"; }
      else {
        // a payment plan: the same kid already registered for this program earlier = an instalment (only when every line is one)
        let inst = 0;
        for (const x of lines) {
          if (!x.player_id) continue;
          const { count } = await db.from("registrations").select("id", { count: "exact", head: true })
            .eq("program_id", x.program_id).eq("player_id", x.player_id).eq("status", "active").neq("id", x.id).lt("created_at", x.created_at);
          if ((count || 0) > 0) inst++;
        }
        if (inst && inst === lines.length) { typeKey = "sale_payment"; title = "Payment received"; }
      }
      const progPart = progs.length <= 1 ? progName(progs[0]?.title || "") : progs.map((p: any) => progName(p.title)).join(" + ").slice(0, 120);
      const many = lines.length > 1 ? lines.length + (progs.length <= 1 ? " players" : " sign-ups") : "";
      // where the sale came from, on its own last line; no line when unknown, and never on a cancellation
      const srcs = [...new Set(lines.map((x: any) => x.sale_source).filter(Boolean))];
      const via = !cancel && srcs.length ? "\nvia " + srcs.join(", ").slice(0, 40) : "";
      const lead = progs[0] ? (progs[0].session_id || progs[0].id) : "";
      const msg = { title, body: [progPart, short(f?.parent_name || ""), many, priced ? money(total) : ""].filter(Boolean).join(" · ") + via,
        path: "#/p/" + lead, tag: typeKey + "-" + (r.shopify_order_id ? "order-" + r.shopify_order_id : r.id) };
      const { data: partners } = await db.from("staff").select("user_id").eq("org_id", r.org_id).eq("active", true).eq("role", "admin");
      return await deliver(r.org_id, typeKey, (partners || []).map((x: any) => ({ user_id: x.user_id, rule: "partner" })), msg);
    };

    // ---------- MOMENTUM interest: one alert per form (2026-12-17) ----------
    const sendInterest = async (org: string, submission: string) => {
      const { data: rows } = await db.from("momentum_interest").select("id, birth_year, level, team_wanted, alerted_at")
        .eq("submission_id", submission).order("created_at").order("id");
      if (!rows || !rows.length || rows.some((x: any) => x.alerted_at)) return { sent: 0, skipped: "already sent" };
      await db.from("momentum_interest").update({ alerted_at: new Date().toISOString() }).eq("submission_id", submission);
      const { data: people } = await db.from("staff").select("user_id, role, momentum_interest, approved").eq("org_id", org).eq("active", true);
      const to = (people || []).filter((x: any) => x.role === "admin" || (x.momentum_interest && x.approved))
        .map((x: any) => ({ user_id: x.user_id, rule: x.role === "admin" ? "partner" : "MOMENTUM interest access" }));
      return await deliver(org, "momentum_interest", to, { ...interestMessage(rows), path: "#/momentum/interested", tag: "interest-" + submission });
    };
    const interestAlert = async (iid: string) => {
      await new Promise((res) => setTimeout(res, 4000));   // siblings are saved together; let them all land
      const { data: r } = await db.from("momentum_interest").select("id, org_id, submission_id").eq("id", iid).maybeSingle();
      if (!r) return { skipped: "no row" };
      const { data: first } = await db.from("momentum_interest").select("id").eq("submission_id", r.submission_id).order("created_at").order("id").limit(1);
      if (!first || !first.length || first[0].id !== r.id) return { skipped: "same form" };   // the form's first row sends
      const now = torontoNow();
      if (now.hour >= 21 || now.hour < 7) return { held: "quiet hours" };   // the flush sends it after 7 am
      return await sendInterest(r.org_id, r.submission_id);
    };
    // overnight forms (and any ping that never arrived): sent by the once-a-minute flush, within 36 hours
    const flushInterest = async () => {
      const now = torontoNow();
      if (now.hour >= 21 || now.hour < 7) return { sent: 0 };
      const { data: wait, error } = await db.from("momentum_interest").select("org_id, submission_id").is("alerted_at", null)
        .lt("created_at", new Date(Date.now() - 60000).toISOString()).gt("created_at", new Date(Date.now() - 36 * 3600000).toISOString()).limit(50);
      if (error || !wait || !wait.length) return { sent: 0 };
      let sent = 0; const seen: Record<string, boolean> = {};
      for (const w of wait) { if (seen[w.submission_id]) continue; seen[w.submission_id] = true; sent += (await sendInterest(w.org_id, w.submission_id)).sent || 0; }
      return { sent };
    };

    // ---------- 1. from the database: a registration was saved or cancelled ----------
    const secretHeader = req.headers.get("x-hm-notify");
    if (secretHeader) {
      const { data: sec } = await db.from("app_secrets").select("value").eq("key", "notify_secret").maybeSingle();
      if (!sec || sec.value !== secretHeader) return reply(401, { ok: false, error: "bad secret" });
      if (body.action === "error") {
        // a new kind of problem in one of the apps (hm-error-log.sql): partners who switched "App problems" on
        const { data: e } = await db.from("app_errors").select("id, org_id, app, version, message, place, roles").eq("id", body.error_id).maybeSingle();
        if (!e) return reply(200, { ok: true, skipped: "no error" });
        let org = e.org_id;
        if (!org) { const { data: o } = await db.from("organizations").select("id").limit(1).maybeSingle(); org = o?.id; }
        const { data: partners } = await db.from("staff").select("user_id").eq("org_id", org).eq("active", true).eq("role", "admin");
        const msg = { title: "App problem · " + (e.app === "admin" ? "admin panel" : "coaches app"),
          body: [String(e.message || "").slice(0, 120), e.place || "", e.version ? "v " + e.version : "", (e.roles || []).join("/")].filter(Boolean).join(" · "),
          path: "#/", tag: "app-error-" + e.id };
        const out = await deliver(org, "app_error", (partners || []).map((x: any) => ({ user_id: x.user_id, rule: "partner" })), msg);
        return reply(200, { ok: true, ...out });
      }
      if (body.action === "flush") {
        const cutoff = new Date(Date.now() - 50000).toISOString();
        const { data: rows0 } = await db.from("staffing_changes").select("id, org_id, user_id, program_id, change, actor, created_at").lt("created_at", cutoff).order("created_at").limit(500);
        const items = await flushItems();
        const interest = await flushInterest().catch(() => ({ sent: 0 }));
        items.sent += interest.sent || 0;
        const doneAlerts = await flushDone().catch(() => ({ sent: 0 }));
        items.sent += doneAlerts.sent || 0;
        const rows = rows0 || [];
        if (!rows.length) return reply(200, { ok: true, sent: items.sent, items });
        const pids = [...new Set(rows.map((r: any) => r.program_id))];
        const { data: ps } = await db.from("programs").select("id, title, session_id, start_date, end_date").in("id", pids);
        const { data: linkedPs } = await db.from("programs").select("id, session_id, start_date, end_date").in("session_id", pids);
        const progs: Record<string, any> = {};
        for (const p of ps || []) {
          const days = [p, ...(linkedPs || []).filter((x: any) => x.session_id === p.id)];
          const starts = days.map((x: any) => x.start_date).filter(Boolean).sort(), ends = days.map((x: any) => x.end_date || x.start_date).filter(Boolean).sort();
          progs[p.id] = { title: p.title, start: starts[0] || null, end: ends[ends.length - 1] || null, leader: p.session_id || p.id };
        }
        const actorIds = [...new Set(rows.map((r: any) => r.actor).filter(Boolean))];
        const { data: who } = actorIds.length ? await db.from("staff").select("user_id, full_name").in("user_id", actorIds) : { data: [] };
        const names = Object.fromEntries((who || []).map((x: any) => [x.user_id, x.full_name || ""]));
        const plan = staffingPlan(rows, progs, names);
        let sent = 0;
        for (const s of plan.send) {
          // still on staff? (a coach removed from the team gets nothing)
          const { data: st2 } = await db.from("staff").select("active").eq("user_id", s.user_id).maybeSingle();
          if (st2 && st2.active) sent += (await deliver(s.org_id, "program_staffing", [{ user_id: s.user_id, rule: "self" }], s.msg)).sent || 0;
        }
        const done = [...plan.send.flatMap((s: any) => s.ids), ...plan.drop];
        if (done.length) await db.from("staffing_changes").delete().in("id", done);
        return reply(200, { ok: true, sent: sent + items.sent, held: plan.hold.length, items });
      }
      if (body.action === "event" && body.kind === "interest" && body.interest_id) {
        const iwork = interestAlert(String(body.interest_id));
        // @ts-ignore EdgeRuntime is provided by Supabase
        if (typeof EdgeRuntime !== "undefined") { EdgeRuntime.waitUntil(iwork.catch(() => null)); return reply(200, { ok: true, queued: true }); }
        return reply(200, { ok: true, ...(await iwork) });
      }
      if (body.action !== "event" || !body.registration_id) return reply(400, { ok: false, error: "bad event" });
      // answer the database right away; the alert is worked out in the background (it waits for the order's other lines)
      const work = saleAlert(String(body.registration_id), body.kind === "cancel");
      // @ts-ignore EdgeRuntime is provided by Supabase
      if (typeof EdgeRuntime !== "undefined") { EdgeRuntime.waitUntil(work.catch(() => null)); return reply(200, { ok: true, queued: true }); }
      return reply(200, { ok: true, ...(await work) });
    }

    // ---------- 2. from the apps (signed in) ----------
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: me } = await db.auth.getUser(jwt);
    if (!me?.user) return reply(401, { ok: false, error: "Please sign in again." });
    const { data: st } = await db.from("staff").select("org_id, role, active").eq("user_id", me.user.id).maybeSingle();
    if (!st || !st.active) return reply(403, { ok: false, error: "Not signed in as staff." });
    if (body.action === "key") return reply(200, { ok: true, public_key: (await getKeys()).public_key });
    if (body.action === "test") {
      const { data: subs } = await db.from("push_subscriptions").select("id, user_id, app, endpoint, p256dh, auth").eq("user_id", me.user.id);
      if (!subs || !subs.length) return reply(200, { ok: false, error: "This device isn't set up for notifications yet." });
      const keys = await getKeys(); let sent = 0, last = "";
      for (const s of subs) {
        try { const r = await sendPush(s, { title: "Hockey Moves", body: "Notifications are on ✓", url: APP_URL[s.app] || APP_URL.roster, tag: "test" }, keys); if (r.ok) sent++; else { last = r.status + " " + r.text; if (r.status === 404 || r.status === 410) await db.from("push_subscriptions").delete().eq("id", s.id); } }
        catch (e) { last = String((e as Error)?.message || e); }
      }
      return reply(200, sent ? { ok: true, sent } : { ok: false, error: "Couldn't reach this device: " + last });
    }
    return reply(400, { ok: false, error: "Unknown action." });
  } catch (e) {
    return reply(500, { ok: false, error: String((e as Error)?.message || e) });
  }
});
