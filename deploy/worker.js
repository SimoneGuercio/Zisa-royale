const JOIN_TIMEOUT = 15 * 60_000;
const ACTIVE_TIMEOUT = 30_000;
const codePattern = /^[A-F0-9]{6}$/;
const reply = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

function token(length = 24) {
  return Array.from(crypto.getRandomValues(new Uint8Array(length)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
function validState(s) {
  return (
    Array.isArray(s?.units) &&
    Array.isArray(s?.towers) &&
    s.towers.length === 6 &&
    Array.isArray(s?.hand) &&
    Array.isArray(s?.queue) &&
    Number.isFinite(s.remaining) &&
    Number.isFinite(s.enemyEnergy)
  );
}
function validCommand(c) {
  return (
    Number.isInteger(c?.card) &&
    c.card >= 0 &&
    c.card < 8 &&
    Number.isFinite(c.x) &&
    c.x >= 0 &&
    c.x <= 600 &&
    Number.isFinite(c.y) &&
    c.y > 48 &&
    c.y < 448
  );
}
async function match(request, action, db) {
  if (request.method !== "POST")
    return reply({ error: "Metodo non disponibile" }, 405);
  const body = await request.text();
  if (body.length > 200_000)
    return reply({ error: "Messaggio troppo grande" }, 413);
  let input;
  try {
    input = JSON.parse(body);
  } catch {
    return reply({ error: "Messaggio non valido" }, 400);
  }
  const now = Date.now(),
    { token: player, snapshot, command, touch } = input ?? {};
  const code =
    typeof input?.code === "string" ? input.code.trim().toUpperCase() : "";
  if (action === "create") {
    await db
      .prepare(
        "DELETE FROM rooms WHERE host_seen < ? OR (guest IS NOT NULL AND guest_seen < ?)",
      )
      .bind(now - JOIN_TIMEOUT, now - ACTIVE_TIMEOUT)
      .run();
    const identity = token();
    for (let i = 0; i < 5; i++) {
      const invite = token(3).toUpperCase();
      const result = await db
        .prepare(
          "INSERT OR IGNORE INTO rooms (code, host, host_seen) VALUES (?,?,?)",
        )
        .bind(invite, identity, now)
        .run();
      if (result.meta.changes) return reply({ code: invite, token: identity });
    }
    return reply({ error: "Non è stato possibile creare una stanza" }, 503);
  }
  if (!codePattern.test(code))
    return reply({ error: "Codice stanza non valido" }, 400);
  if (action === "join") {
    const identity = token();
    const result = await db
      .prepare(
        "UPDATE rooms SET guest=?, guest_seen=? WHERE code=? AND guest IS NULL AND host_seen>?",
      )
      .bind(identity, now, code, now - JOIN_TIMEOUT)
      .run();
    return result.meta.changes
      ? reply({ code, token: identity })
      : reply({ error: "Stanza non disponibile" }, 404);
  }
  if (typeof player !== "string" || !/^[a-f0-9]{48}$/.test(player))
    return reply({ error: "Stanza non disponibile" }, 404);
  if (action === "leave") {
    await db
      .prepare("DELETE FROM rooms WHERE code=? AND (host=? OR guest=?)")
      .bind(code, player, player)
      .run();
    return reply({});
  }
  if (action === "deploy") {
    if (!validCommand(command))
      return reply({ error: "Mossa non valida" }, 400);
    await db
      .prepare(
        "UPDATE rooms SET command=?, guest_seen=? WHERE code=? AND guest=? AND host_seen>? AND command IS NULL",
      )
      .bind(JSON.stringify(command), now, code, player, now - ACTIVE_TIMEOUT)
      .run();
    return reply({});
  }
  if (action !== "sync") return reply({ error: "Azione non disponibile" }, 404);
  const room = await db
    .prepare(
      "SELECT host, guest, host_seen, guest_seen, state, command FROM rooms WHERE code=?",
    )
    .bind(code)
    .first();
  if (!room || (player !== room.host && player !== room.guest))
    return reply({ closed: true });
  if (
    room.guest &&
    (room.host_seen < now - ACTIVE_TIMEOUT ||
      room.guest_seen < now - ACTIVE_TIMEOUT)
  )
    return reply({ closed: true });
  if (player === room.host) {
    if (snapshot && validState(snapshot)) {
      if (room.command) {
        await db
          .prepare(
            "UPDATE rooms SET state=?, host_seen=?, command=NULL WHERE code=? AND host=?",
          )
          .bind(JSON.stringify(snapshot), now, code, player)
          .run();
      } else {
        await db
          .prepare(
            "UPDATE rooms SET state=?, host_seen=? WHERE code=? AND host=?",
          )
          .bind(JSON.stringify(snapshot), now, code, player)
          .run();
      }
    } else if (room.command || now - room.host_seen > 5000) {
      await db
        .prepare(
          "UPDATE rooms SET host_seen=?, command=NULL WHERE code=? AND host=?",
        )
        .bind(now, code, player)
        .run();
    }
    return reply({
      started: Boolean(room.guest),
      command: room.command ? JSON.parse(room.command) : null,
    });
  }
  if (touch)
    await db
      .prepare("UPDATE rooms SET guest_seen=? WHERE code=? AND guest=?")
      .bind(now, code, player)
      .run();
  return reply({
    started: true,
    state: room.state ? JSON.parse(room.state) : null,
  });
}
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/match/")) {
      if (!env.DB)
        return reply(
          { error: "Il servizio delle stanze è temporaneamente indisponibile" },
          503,
        );
      try {
        return await match(request, pathname.slice(7), env.DB);
      } catch (error) {
        console.error(error.message);
        return reply({ error: "Servizio delle stanze indisponibile" }, 503);
      }
    }
    const asset = Object.hasOwn(embeddedAssets, pathname)
      ? embeddedAssets[pathname]
      : null;
    if (!asset) return new Response("Pagina non trovata", { status: 404 });
    return new Response(asset.content, {
      headers: {
        "Content-Type": asset.type,
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
};
