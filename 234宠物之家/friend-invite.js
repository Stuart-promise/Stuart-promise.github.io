"use strict";
window.PetFriendInvite = (() => {
  function genCode() {
    if (typeof window.createRoomCode === "function") return window.createRoomCode();
    const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
    return "R" + String(n).padStart(6, "0");
  }

  function mount(opts) {
    const {
      game,
      container,
      basePath = "./",
      getActiveCode = () => "",
      hostWithCode,
      joinWithCode,
      isBusy = () => false,
    } = opts || {};
    if (!game || !container) return null;

    const A = window.PetAccount;
    const requestedFriend = new URLSearchParams(location.search).get("friend") || "";
    const root = document.createElement("div");
    root.className = "pet-fi";
    root.dataset.friendInvite = game;
    container.append(root);

    let pollTimer = null;
    let polling = false;
    let acting = false;
    let friendsAt = 0;
    let friendsList = [];
    let selectedUid = requestedFriend;
    let outgoing = null;
    let incomingKey = "";
    let destroyed = false;

    const el = (tag, text, cls) => {
      const n = document.createElement(tag);
      if (text !== undefined) n.textContent = text;
      if (cls) n.className = cls;
      return n;
    };

    const head = el("div", undefined, "pet-fi-head");
    head.append(el("strong", "邀请站内好友"));
    const manageLink = el("a", "好友小院");
    manageLink.href = basePath + "friends.html?v=invite1";
    head.append(manageLink);

    const guestBox = el("div", undefined, "pet-fi-row");
    const guestText = el("span", "登录后可直接邀请站内好友或接收好友邀请。");
    const loginLink = el("a", "登录 / 注册", "pet-fi-login");
    loginLink.href = basePath + "account.html?from=" + encodeURIComponent(game);
    guestBox.append(guestText, loginLink);

    const memberBox = document.createElement("div");
    const form = document.createElement("form");
    form.className = "pet-fi-row";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "选择站内好友");
    select.disabled = true;
    select.add(new Option("正在读取好友…", ""));
    const sendBtn = el("game-key", "发送好友邀请", "primary");
    sendBtn.type = "submit";
    sendBtn.disabled = true;
    const cancelBtn = el("game-key", "取消邀请");
    cancelBtn.type = "button";
    cancelBtn.hidden = true;
    form.append(select, sendBtn, cancelBtn);

    const statusLine = el("p", "", "pet-fi-status");
    statusLine.setAttribute("role", "status");
    const inbox = el("div", undefined, "pet-fi-inbox");
    memberBox.append(form, statusLine, inbox);

    root.append(head, guestBox, memberBox);

    function setStatus(text) {
      statusLine.textContent = text;
    }

    function syncControls() {
      const loggedIn = !!A?.session;
      guestBox.hidden = loggedIn;
      memberBox.hidden = !loggedIn;
      if (!loggedIn) return;
      const busy = acting || !!isBusy();
      select.disabled = acting || !friendsList.length;
      sendBtn.disabled = busy || !select.value;
      cancelBtn.hidden = !outgoing;
      cancelBtn.disabled = acting;
      for (const b of inbox.querySelectorAll("game-key")) b.disabled = busy;
    }

    async function loadFriends(force = false) {
      if (!A?.session || (!force && Date.now() - friendsAt < 60000)) return;
      try {
        const res = await A.request("/v1/social", { timeoutMs: 6000 });
        if (destroyed || !A.session) return;
        friendsAt = Date.now();
        friendsList = Array.isArray(res.friends) ? res.friends : [];
        const prev = select.value || selectedUid;
        select.replaceChildren(
          new Option(friendsList.length ? "选择一位站内好友" : "先去好友小院添加好友", "")
        );
        for (const f of friendsList) {
          select.add(new Option((f.remark || f.nickname) + " · " + f.uid, String(f.uid)));
        }
        if (prev && friendsList.some(f => String(f.uid) === String(prev))) {
          select.value = String(prev);
          selectedUid = String(prev);
        }
        syncControls();
      } catch {
        /* retry on next poll */
      }
    }

    function renderInbox(list) {
      const key = JSON.stringify(list);
      if (key === incomingKey) {
        syncControls();
        return;
      }
      incomingKey = key;
      inbox.replaceChildren();
      if (!list.length) return;
      for (const inv of list) {
        const item = el("div", undefined, "pet-fi-item");
        item.append(el("span", inv.from.nickname + " 邀你一起玩（" + inv.code + "）"));
        const actions = el("div", undefined, "pet-fi-item-actions");
        const acc = el("game-key", "接受并加入", "primary");
        acc.type = "button";
        acc.onclick = async () => {
          if (acting) return;
          acting = true;
          syncControls();
          try {
            const res = await A.request("/v1/relay-invites/" + encodeURIComponent(inv.id) + "/action", {
              method: "POST",
              body: JSON.stringify({ type: "accept" }),
              timeoutMs: 6000,
            });
            setStatus("正在加入好友的房间 " + res.code + "…");
            if (typeof joinWithCode === "function") await joinWithCode(res.code);
          } catch (err) {
            setStatus(err.message || "加入邀请失败。");
          } finally {
            acting = false;
            incomingKey = "";
            poll(true);
          }
        };
        const dec = el("game-key", "婉拒");
        dec.type = "button";
        dec.onclick = async () => {
          if (acting) return;
          acting = true;
          syncControls();
          try {
            await A.request("/v1/relay-invites/" + encodeURIComponent(inv.id) + "/action", {
              method: "POST",
              body: JSON.stringify({ type: "decline" }),
              timeoutMs: 6000,
            });
            setStatus("已婉拒好友邀请。");
          } catch (err) {
            setStatus(err.message || "操作失败。");
          } finally {
            acting = false;
            incomingKey = "";
            poll(true);
          }
        };
        actions.append(acc, dec);
        item.append(actions);
        inbox.append(item);
      }
      syncControls();
    }

    async function poll(immediate = false) {
      clearTimeout(pollTimer);
      if (destroyed || !A?.session || document.hidden) return;
      if (polling) {
        if (immediate) pollTimer = setTimeout(() => poll(false), 300);
        return;
      }
      polling = true;
      try {
        await loadFriends(false);
        const data = await A.request("/v1/relay-invites/lobby?game=" + encodeURIComponent(game), {
          timeoutMs: 6000,
        });
        if (destroyed || !A.session) return;
        outgoing = data.outgoing || null;
        if (outgoing && !isBusy()) {
          setStatus("已邀请 " + outgoing.to.nickname + "（房间 " + outgoing.code + "），等待对方接受…");
        }
        renderInbox(Array.isArray(data.invites) ? data.invites : []);
      } catch {
        /* keep quiet on transient network blips */
      } finally {
        polling = false;
        if (!destroyed && A?.session && !document.hidden) {
          pollTimer = setTimeout(() => poll(false), 4500);
        }
      }
    }

    select.onchange = () => {
      selectedUid = select.value;
      syncControls();
    };

    form.onsubmit = async event => {
      event.preventDefault();
      if (acting || !A?.session) return;
      const uid = Number(select.value);
      if (!Number.isSafeInteger(uid) || uid <= 0) return;
      acting = true;
      syncControls();
      try {
        let code = String(getActiveCode() || "").trim();
        if (!/^R?[0-9]{6}$/i.test(code)) {
          code = genCode();
          if (typeof hostWithCode === "function") await hostWithCode(code);
        }
        const res = await A.request("/v1/relay-invites", {
          method: "POST",
          body: JSON.stringify({ game, uid, code }),
          timeoutMs: 6000,
        });
        outgoing = res.invite;
        setStatus("已向 " + outgoing.to.nickname + " 发送邀请（房间 " + outgoing.code + "），等待对方接受…");
      } catch (err) {
        setStatus(err.message || "发送邀请失败。");
      } finally {
        acting = false;
        syncControls();
        poll(false);
      }
    };

    cancelBtn.onclick = async () => {
      if (acting || !outgoing || !A?.session) return;
      acting = true;
      syncControls();
      try {
        await A.request("/v1/relay-invites/" + encodeURIComponent(outgoing.id) + "/action", {
          method: "POST",
          body: JSON.stringify({ type: "cancel" }),
          timeoutMs: 6000,
        });
        outgoing = null;
        setStatus("已取消好友邀请。");
      } catch (err) {
        setStatus(err.message || "取消邀请失败。");
      } finally {
        acting = false;
        syncControls();
      }
    };

    async function refreshSession() {
      if (destroyed) return;
      if (A?.ready) {
        try { await A.ready; } catch {}
      }
      if (destroyed) return;
      friendsAt = 0;
      incomingKey = "";
      outgoing = null;
      syncControls();
      if (A?.session) poll(true);
    }

    const onVisibility = () => {
      if (document.hidden) clearTimeout(pollTimer);
      else if (A?.session) poll(true);
    };
    window.addEventListener("pet-account-session", refreshSession);
    document.addEventListener("visibilitychange", onVisibility);
    refreshSession();

    return {
      refresh: () => syncControls(),
      destroy() {
        destroyed = true;
        clearTimeout(pollTimer);
        window.removeEventListener("pet-account-session", refreshSession);
        document.removeEventListener("visibilitychange", onVisibility);
        root.remove();
      },
    };
  }

  return { mount };
})();
