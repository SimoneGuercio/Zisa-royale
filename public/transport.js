(function () {
  // Node serves Socket.IO. The packaged Site uses the same room events over HTTPS.
  if (!document.documentElement.hasAttribute("data-hosted")) {
    if (window.io) window.connectZisa = () => window.io();
    return;
  }
  window.connectZisa = () => {
    const listeners = new Map();
    const dispatch = (event, payload) => listeners.get(event)?.(payload);
    let room,
      host,
      started,
      timer,
      pending,
      failures,
      guestTouch,
      generation = 0;
    async function request(event, args) {
      const response = await fetch("/match/" + event, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
        signal: AbortSignal.timeout(7000),
        cache: "no-store",
      });
      const reply = await response.json();
      if (!response.ok) throw Error(reply.error || "Stanza non disponibile");
      return reply;
    }
    function clear() {
      generation++;
      clearTimeout(timer);
      room = null;
      pending = null;
      failures = 0;
    }
    async function sync() {
      const current = generation;
      if (!room) return;
      const snapshot = pending;
      pending = null;
      try {
        const touch = !host && Date.now() >= guestTouch;
        const reply = await request("sync", { ...room, snapshot, touch });
        if (generation !== current) return;
        failures = 0;
        if (touch) guestTouch = Date.now() + 5000;
        if (reply.closed) {
          clear();
          dispatch("peer-left");
          return;
        }
        if (reply.started && !started) {
          started = true;
          dispatch("start", { code: room.code, host });
        }
        if (reply.state) dispatch("state", reply.state);
        if (reply.command) dispatch("deploy", reply.command);
      } catch {
        if (generation !== current) return;
        if (++failures >= 3) {
          clear();
          dispatch("disconnect");
          dispatch("notice", "Connessione alla stanza interrotta");
          return;
        }
      }
      if (generation === current) timer = setTimeout(sync, started ? 180 : 850);
    }
    return {
      on(event, handler) {
        listeners.set(event, handler);
      },
      async emit(event, payload) {
        if (event === "state") {
          pending = payload.ended && pending?.ended ? pending : payload;
          return;
        }
        if (event === "deploy" && room) {
          try {
            await request("deploy", { ...room, command: payload });
          } catch (error) {
            dispatch("notice", error.message);
          }
          return;
        }
        if (event === "leave") {
          const previous = room;
          clear();
          if (previous) await request("leave", previous).catch(() => {});
          return;
        }
        if (event !== "create" && event !== "join") return;
        const previous = room;
        clear();
        const current = generation;
        try {
          if (previous) await request("leave", previous);
          const created = await request(event, { code: payload });
          if (generation !== current) {
            void request("leave", created).catch(() => {});
            return;
          }
          room = created;
          host = event === "create";
          started = false;
          guestTouch = 0;
          if (host) dispatch("room", room.code);
          void sync();
        } catch (error) {
          if (generation === current) dispatch("notice", error.message);
        }
      },
    };
  };
})();
