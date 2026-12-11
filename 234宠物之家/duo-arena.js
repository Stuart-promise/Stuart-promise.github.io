"use strict";
window.DuoArena = (() => {
  function init(config) {
    const {
      game,
      rules,
      defaultMode = "online",
      onModeChange = () => {},
      onReset = () => {},
      onPeerData = () => {},
      onPaired = () => {},
      onDisconnected = () => {},
    } = config;

    const $ = id => document.getElementById(id);
    const modeBtns = {
      online: $("mode-online"),
      local: $("mode-local"),
      cpu: $("mode-cpu"),
    };
    const roomBox = $("da-online-box");
    const entryBox = $("da-entry");
    const toolsBox = $("da-tools");
    const codeLabel = $("da-code-display");
    const codeInput = $("da-code-input");
    const noteEl = $("da-room-note");
    const restartBtn = $("da-restart");

    const state = {
      mode: defaultMode, // 'online' | 'local' | 'cpu'
      phase: "idle",     // 'idle' | 'connecting' | 'waiting' | 'playing' | 'closed'
      seat: 0,           // 0 = host (P1), 1 = guest (P2)
      code: "",
      peer: null,
      link: null,
      timer: null,
    };

    const setNote = text => { if (noteEl) noteEl.textContent = text; };

    function syncUI() {
      for (const [m, btn] of Object.entries(modeBtns)) {
        if (btn) btn.setAttribute("aria-pressed", String(state.mode === m));
      }
      if (roomBox) roomBox.hidden = state.mode !== "online";
      const busy = state.phase !== "idle";
      if (entryBox) entryBox.hidden = busy;
      if (toolsBox) toolsBox.hidden = !busy;
      if (codeLabel) codeLabel.textContent = state.code ? "房间 " + state.code : "";
      const copyBtn = $("da-copy");
      if (copyBtn) copyBtn.hidden = state.phase !== "waiting";
      const leaveBtn = $("da-leave");
      if (leaveBtn) leaveBtn.textContent = state.phase === "closed" ? "返回大厅" : "退出房间";
      if (friendWidget) friendWidget.refresh();
    }

    function send(payload) {
      if (!state.link?.open) return false;
      try {
        state.link.send(payload);
        return true;
      } catch {
        stopRoom("closed", "连接已断开，请返回大厅重新开房。");
        return false;
      }
    }

    function stopRoom(phase, message) {
      const oldPeer = state.peer;
      const wasPlaying = state.phase === "playing";
      state.phase = phase;
      state.peer = state.link = null;
      clearTimeout(state.timer);
      oldPeer?.destroy();
      if (phase === "idle") state.code = "";
      if (message) setNote(message);
      syncUI();
      if (wasPlaying || phase === "closed") onDisconnected();
    }

    function bindLink(link) {
      state.link = link;
      clearTimeout(state.timer);
      state.timer = setTimeout(() => stopRoom("closed", "连接超时，请检查网络后重试。"), 20000);
      link.on("open", () => {
        if (state.link !== link) return;
        clearTimeout(state.timer);
        state.phase = "playing";
        setNote(state.seat === 0 ? "好友已入座！你是 1P（先手）。" : "已加入房间！你是 2P（后手）。");
        syncUI();
        onPaired(state.seat);
      });
      link.on("data", data => {
        if (state.link === link) onPeerData(data);
      });
      const lost = () => {
        if (state.link === link) stopRoom("closed", "对方已离开或连接断开。");
      };
      link.on("close", lost);
      link.on("error", lost);
    }

    function openRoom(host, rawCode) {
      if (state.mode !== "online") setMode("online");
      if (state.phase !== "idle") stopRoom("idle", "");
      const code = normalizeRoomCode(rawCode || createRoomCode());
      if (!code) { setNote("请输入 6 位数字房间码。"); return; }
      state.seat = host ? 0 : 1;
      state.code = code;
      state.phase = "connecting";
      setNote(host ? "正在创建房间…" : "正在连接房主…");
      syncUI();
      state.timer = setTimeout(() => stopRoom("closed", "连接超时，请检查网络后重试。"), 20000);
      try {
        const peer = createGamePeer(game, rules, code, host);
        state.peer = peer;
        peer.on("open", () => {
          if (state.peer !== peer) return;
          if (host) {
            clearTimeout(state.timer);
            state.phase = "waiting";
            setNote("房间已创建，把房间码或链接发给好友，或直接从下方邀请站内好友。");
            syncUI();
          } else {
            bindLink(peer.connect());
          }
        });
        peer.on("connection", link => {
          if (state.peer !== peer || !host || state.link || state.phase !== "waiting") return;
          bindLink(link);
        });
        peer.on("error", err => {
          if (state.peer !== peer || (state.phase === "playing" && state.link?.open)) return;
          const map = {
            "peer-unavailable": "找不到这个房间，请核对房间码并确认房主在线。",
            "room-full": "这个房间已经坐满。",
            "unavailable-id": "房间码已被占用，请重新创建。",
            "rules-version": "双方版本不一致，请刷新页面后重试。",
            "room-expired": "房间等待超时，请重新创建。",
          };
          stopRoom("closed", map[err?.type] || "无法连接房间服务器，请检查网络后重试。");
        });
      } catch {
        stopRoom("closed", "当前浏览器无法建立联机连接。");
      }
    }

    function setMode(nextMode) {
      if (state.phase !== "idle") {
        if (state.link?.open) send({ type: "leave" });
        stopRoom("idle", "");
      }
      state.mode = nextMode;
      state.seat = 0;
      if (nextMode === "online") setNote("创建房间或输入房间码，也可以直接邀请站内好友。");
      else if (nextMode === "local") setNote("双人同屏模式：两位玩家在同一台设备上对战。");
      else setNote("人机模式：你执先手，随时开局练习。");
      syncUI();
      onModeChange(nextMode);
      onReset();
    }

    for (const [m, btn] of Object.entries(modeBtns)) {
      if (btn) btn.onclick = () => setMode(m);
    }
    if ($("da-create")) $("da-create").onclick = () => openRoom(true, createRoomCode());
    if ($("da-join-form")) {
      $("da-join-form").onsubmit = e => {
        e.preventDefault();
        openRoom(false, codeInput.value);
      };
    }
    if ($("da-copy")) {
      $("da-copy").onclick = async () => {
        const url = new URL(location.pathname, location.href);
        url.searchParams.set("room", state.code);
        try {
          await navigator.clipboard.writeText(url.href);
          setNote("邀请链接已复制，发给好友即可加入。");
        } catch {
          window.prompt("复制以下邀请链接发给好友", url.href);
        }
      };
    }
    if ($("da-leave")) {
      $("da-leave").onclick = () => {
        if (state.link?.open) send({ type: "leave" });
        stopRoom("idle", "已返回大厅，可以重新创建或加入房间。");
      };
    }
    if (restartBtn) {
      restartBtn.onclick = () => {
        if (state.mode === "online") {
          if (state.phase === "playing") {
            send({ type: "restart" });
            onReset();
          }
        } else {
          onReset();
        }
      };
    }

    let friendWidget = null;
    if (window.PetFriendInvite && roomBox) {
      friendWidget = window.PetFriendInvite.mount({
        game,
        container: roomBox,
        basePath: "../",
        getActiveCode: () => (state.phase === "waiting" || state.phase === "connecting") ? state.code : "",
        hostWithCode: code => openRoom(true, code),
        joinWithCode: code => {
          if (codeInput) codeInput.value = code;
          openRoom(false, code);
        },
        isBusy: () => state.phase === "playing",
      });
    }

    const qRoom = normalizeRoomCode(new URLSearchParams(location.search).get("room"));
    queueMicrotask(() => {
      if (qRoom && codeInput) {
        codeInput.value = qRoom;
        setMode("online");
        setNote("收到好友房间邀请 " + qRoom + "，点击「加入房间」即可开局。");
      } else {
        setMode(defaultMode);
      }
    });

    window.addEventListener("pagehide", () => {
      if (state.link?.open) send({ type: "leave" });
    });

    return {
      get mode() { return state.mode; },
      get phase() { return state.phase; },
      get seat() { return state.seat; },
      isOnlinePlaying() { return state.mode === "online" && state.phase === "playing"; },
      send,
      setNote,
    };
  }

  return { init };
})();
