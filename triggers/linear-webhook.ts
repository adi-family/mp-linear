import { agents, events, secrets, trigger } from "@adi/sdk";

if (!trigger.hasPayload()) {
  console.log("[linear-webhook] empty payload (manual test fire) — nothing to process");
  process.exit(0);
}

const rawBytes = await trigger.rawPayload();
const headers = await trigger.headers();

const secretVar = trigger.extra("webhook_secret_env", "LINEAR_WEBHOOK_SECRET")!;
const webhookSecret = await secrets.get(secretVar);
const signature = headers["linear-signature"];

if (webhookSecret) {
  if (!signature?.trim()) {
    console.error("[linear-webhook] missing Linear-Signature header");
    process.exit(1);
  }
  if (!trigger.verifyHmac({ secret: webhookSecret, signature, payload: rawBytes })) {
    console.error("[linear-webhook] invalid Linear-Signature");
    process.exit(1);
  }
} else {
  console.warn(
    `[linear-webhook] ${secretVar} is not set — skipping Linear-Signature verification`,
  );
}

let payload: Record<string, any>;
try {
  payload = JSON.parse(new TextDecoder().decode(rawBytes));
} catch (err) {
  console.error(`[linear-webhook] payload is not valid JSON: ${err}`);
  process.exit(1);
}

const rawType = String(payload.type ?? headers["linear-event"] ?? "webhook").toLowerCase();
const entityType = rawType.replace(/[^a-z0-9_-]+/g, "_") || "webhook";
const rawAction = typeof payload.action === "string" ? payload.action.toLowerCase() : "event";
const action = rawAction.replace(/[^a-z0-9_-]+/g, "_") || "event";
const eventKey = `${entityType}.${action}`;

const data = payload.data ?? {};
const identifier: string = data.identifier ?? data.issue?.identifier ?? "";
const title: string =
  data.title ??
  data.issue?.title ??
  (typeof data.body === "string" ? data.body.slice(0, 120) : "") ??
  "(untitled)";
const url: string = payload.url ?? data.url ?? "";
const state: string = data.state?.name ?? "";
const priority: string = data.priorityLabel ?? "";
const team: string = data.team?.key ?? data.team?.name ?? "";
const actor: string = payload.actor?.name ?? "";

console.log(
  `[linear-webhook] ${eventKey}${identifier ? ` ${identifier}` : ""}: ${title}${url ? ` (${url})` : ""}`,
);

const summary = {
  type: entityType,
  action,
  ...(identifier ? { identifier } : {}),
  ...(data.id ? { id: String(data.id) } : {}),
  title,
  ...(team ? { team } : {}),
  ...(state ? { state } : {}),
  ...(priority ? { priority } : {}),
  ...(actor ? { actor } : {}),
  ...(url ? { url } : {}),
  ...(headers["linear-delivery"] ? { delivery_id: headers["linear-delivery"] } : {}),
};

if (trigger.extraBool("emit_events", true)) {
  const eventName = `linear.${eventKey}`;
  try {
    await events.emit(eventName, summary);
  } catch (err) {
    console.error(`[linear-webhook] failed to emit ${eventName}: ${err}`);
  }
}

const agent = trigger.extra("agent");
const eventsRaw = trigger.extra("events", "issue.create,comment.create")!;
const allowedEvents =
  eventsRaw === "*"
    ? null
    : new Set(
        eventsRaw
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
      );

if (agent && (!allowedEvents || allowedEvents.has(eventKey) || allowedEvents.has(entityType))) {
  const lines = [
    `Linear ${eventKey}${identifier ? ` (${identifier})` : ""}: ${title}`,
    team ? `Team: ${team}` : "",
    state ? `State: ${state}` : "",
    priority ? `Priority: ${priority}` : "",
    actor ? `Actor: ${actor}` : "",
    url ? `URL: ${url}` : "",
    "",
    "Use the linear MCP server to inspect the full issue details, comments, and related cycle/project context, then summarize next steps or triage recommendations.",
  ].filter((line, idx, arr) => line !== "" || (idx > 0 && idx < arr.length - 1));

  try {
    await agents.run(agent, { message: lines.join("\n") });
  } catch (err) {
    console.error(`[linear-webhook] failed to launch agent ${agent}: ${err}`);
    process.exit(1);
  }
}
