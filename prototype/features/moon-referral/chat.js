// The wallet owns referral attribution and the messages displayed in Locals.
(() => {
  if (new URLSearchParams(location.search).get('version') !== '3.4.0') return;
  const campaign = () => wallet2Frame()?.__moonReferral;
  const id = 'c-moonexe';
  const inChat = () => S.screen === 'chat' && S.conv === id;
  const time = at => new Date(at).toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'});

  function sync() {
    const data = campaign()?.conversation();
    const list = C6().convs;
    const old = list.findIndex(c => c.id === id);
    if (old !== -1 && list[old].key !== data?.key) list.splice(old, 1);
    if (!data) return;
    let chat = list.find(c => c.id === id);
    if (!chat) {
      IMG.moonMerchant = campaign().avatar;
      chat = {id, key:data.key, name:'MoonExe', av:'moonMerchant', unread:1, msgs:[], at:'Now'};
      list.unshift(chat);
    }
    for (let i = chat.synced || 0; i < data.list.length; i++) {
      const row = data.list[i];
      chat.msgs.push({...row, id:nid(), at:row.at ? time(row.at) : 'Now'});
    }
    chat.synced = data.list.length;
    return chat;
  }
  window.__syncMoonChat = sync;
  const inbox = V.chats;
  V.chats = () => { sync(); return inbox(); };
  const packetContext = window.__moonPacketContext;
  window.__moonPacketContext = () => inChat() || packetContext();
  appEntryRoutes.moonChat = (open, context) => {
    if (!sync()) return open('chats', context);
    S.conv = id;
    S.ctext = '';
    S.creply = S.cs = S.rec = null;
    open('chat', context);
    requestAnimationFrame(scrollChat);
  };

  const message = msgHTML;
  msgHTML = (m, c, index) => {
    const html = message(m, c, index);
    if (c.id !== id || !m.title || m.del) return html;
    return html.replace(esc(m.text), () =>
      `<strong style="display:block;margin-bottom:4px;line-height:1.35">${esc(m.title)}</strong><div style="line-height:1.45">${esc(m.detail)}</div>`);
  };
  const send = A.cSend;
  A.cSend = async el => {
    if (!inChat()) return send(el);
    const text = (S.ctext || '').trim();
    if (!text) return;
    if (chatConnectionState() !== 'online') {
      toast('Reconnect to send your message.', 'err');
      return;
    }
    if (!await campaign()?.reply(text)) return;
    if (inChat() && (S.ctext || '').trim() === text) {
      S.ctext = '';
      S.creply = null;
    }
    sync();
    if (inChat()) { render(); scrollChat(); }
  };
  document.addEventListener('keydown', event => {
    if (inChat() && event.target.id === 'chatIn' && event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      A.cSend();
    }
  });
})();
