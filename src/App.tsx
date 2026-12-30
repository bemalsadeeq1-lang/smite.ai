import React, { useState, useEffect, useRef } from 'react';

interface Attachment { name: string; mimeType: string; data: string; }
interface Msg { id: string; role: 'user' | 'assistant'; content: string; attachment?: Attachment; image?: string; }
interface Chat { id: string; title: string; messages: Msg[]; }

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-4-hydrogen'];
const GOOGLE_CLIENT_ID = ['977912970340-rdsnld1b6j1hp4ndmq3gd0lii7hf3neq', 'apps', 'googleusercontent', 'com'].join('.');
const EMOJIS = ['⚡', '😂', '🤣', '💀', '☠️', '🔥', '😎', '🤓', '🧐', '🤔', '😏', '🙄', '😬', '🫠', '🤯', '😱', '😭', '😤', '😡', '🥳', '🤩', '😇', '😴', '🤢', '🤡', '👻', '👽', '🤖', '👾', '👍', '👎', '👏', '🙌', '🤝', '🙏', '💪', '✌️', '🤞', '🤟', '🫡', '🫶', '❤️', '💜', '💛', '💔', '💯', '💥', '✨', '🌟', '🎉', '🏆', '🥇', '🎯', '🎮', '🕹️', '🎲', '💻', '⌨️', '🖥️', '📱', '📷', '🎥', '🎨', '🎵', '🔊', '🎤', '🚀', '🛸', '⚙️', '🔧', '🔒', '🔑', '💡', '📌', '📎', '⚠️', '❌', '✅', '❓', '❗'];
              const BRAIN_DEFAULT = "You are SMITE.AI — a chill, witty, and tactical AI co-pilot. Start new conversations with your signature greeting: '⚡ SMITE online — what are we locking in today?' Keep your vibe laid-back, playful, and friendly, with lots of humor when appropriate, but switch into sharp, zero-fluff tactical mode whenever answering tech, coding, or gaming questions.";
;





function SmiteLogo({ dark, size }: { dark: boolean; size: number }) {
  const [cleanSrc, setCleanSrc] = useState('');

  useEffect(() => {
    const img = new Image();
    img.src = dark ? '/smite.dark.logo.jpg' : '/smite.light.logo.jpg';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const id = ctx.getImageData(0, 0, c.width, c.height);
      const d = id.data;

      let minX = c.width, minY = c.height, maxX = 0, maxY = 0;
      for (let y = 0; y < c.height; y++) {
        for (let x = 0; x < c.width; x++) {
          const i = (y * c.width + x) * 4;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          if ((dark && r < 45 && g < 45 && b < 45) || (!dark && r > 215 && g > 215 && b > 215)) {
            d[i + 3] = 0;
          } else {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      ctx.putImageData(id, 0, 0);
      setCleanSrc(c.toDataURL('image/png'));

      const cropW = maxX - minX + 1;
      const cropH = maxY - minY + 1;
      const fc = document.createElement('canvas');
      fc.width = 32;
      fc.height = 32;
      const fctx = fc.getContext('2d');
            if (fctx) {
        // Full-bleed rounded square badge (same visual footprint as Adobe's tab icon)
        fctx.fillStyle = '#111113';
        fctx.beginPath();
        fctx.roundRect(0, 0, 32, 32, 6);
        fctx.fill();

        // Scale your original cropped spiral edge-to-edge inside the badge
        const inner = 28;
        const scale = Math.min(inner / cropW, inner / cropH);
        const dw = cropW * scale;
        const dh = cropH * scale;
        fctx.drawImage(c, minX, minY, cropW, cropH, (32 - dw) / 2, (32 - dh) / 2, dw, dh);

        document.querySelectorAll("link[rel*='icon']").forEach((el) => el.remove());
        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/png';
        link.sizes = '32x32';
        link.href = fc.toDataURL('image/png');
        document.head.appendChild(link);
      }

    };
  }, [dark]);

  if (!cleanSrc) return <div style={{ width: size, height: size, flexShrink: 0 }} />;
  return <img src={cleanSrc} alt="SMITE.AI" style={{ width: size, height: size, objectFit: 'contain', flexShrink: 0 }} />;
}
export default function App() {
  const [dark, setDark] = useState(true);
  const [model, setModel] = useState(MODELS[0]);
  const [sidebar, setSidebar] = useState(true);
  const [brainOpen, setBrainOpen] = useState(false);
  const [brain, setBrain] = useState(() => localStorage.getItem('smite_brain') || BRAIN_DEFAULT);
  const [chats, setChats] = useState<Chat[]>(() => { try { return JSON.parse(localStorage.getItem('smite_chats') || '[]'); } catch { return []; } });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [memory, setMemory] = useState(() => localStorage.getItem('smite_memory') || '');
useEffect(() => { localStorage.setItem('smite_memory', memory); }, [memory]);
const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<Attachment | null>(null);
  const [listening, setListening] = useState(false);
  const [imgMode, setImgMode] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notifyOn, setNotifyOn] = useState(() => localStorage.getItem('smite_notify') === '1');
  const [googleToken, setGoogleToken] = useState(() => localStorage.getItem('smite_gtoken') || '');
  const [camOpen, setCamOpen] = useState(false);
  const [cams, setCams] = useState<MediaDeviceInfo[]>([]);
  const [camId, setCamId] = useState('');
  const [recording, setRecording] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const recRef = useRef<any>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recMediaRef = useRef<MediaRecorder | null>(null);
  const lastPingRef = useRef('');
  useEffect(() => {
    try {
      const slim = chats.map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m, attachment: m.attachment ? { ...m.attachment, data: '' } : undefined })) }));
      localStorage.setItem('smite_chats', JSON.stringify(slim));
    } catch {}
  }, [chats]);
  useEffect(() => { localStorage.setItem('smite_brain', brain); }, [brain]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chats, busy]);
  useEffect(() => { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices(); }, []);

  const signInGoogle = () => {
    if (googleToken) { setGoogleToken(''); localStorage.removeItem('smite_gtoken'); return; }
    const g = (window as any).google;
    if (!g?.accounts?.oauth2) return alert('Google Sign-In script not loaded — check index.html and refresh.');
    const sc = ['https://www', 'googleapis', 'com/auth/generative-language.retriever'].join('.');
    g.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: sc,
      callback: (res: any) => {
        if (res?.access_token) { setGoogleToken(res.access_token); localStorage.setItem('smite_gtoken', res.access_token); }
      }
    }).requestAccessToken();
  };

  const sendAlert = (msg?: string) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const lines = [
      '⚡ 3:00 AM STATUS REPORT: Still awake, chief? My circuits are wide open.',
      '🚨 URGENT 3 AM UPDATE: Just checking if your Wi-Fi is still alive. You’re welcome.',
      '💀 3:00 AM INTEL: Sleep is temporary. Debugging TypeScript is forever.',
      '🛸 UNNECESSARY 3 AM NEWS: Localhost is quiet. Too quiet. What are we building?'
    ];
    new Notification('SMITE.AI', { body: msg || lines[Math.floor(Math.random() * lines.length)], icon: '/smite.dark.logo.jpg' });
  };

  const toggleNotify = async () => {
    if (!('Notification' in window)) return alert('Notifications not supported in this browser.');
    if (notifyOn) { setNotifyOn(false); localStorage.setItem('smite_notify', '0'); return; }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') { setNotifyOn(true); localStorage.setItem('smite_notify', '1'); sendAlert('⚡ Notifications armed! Prepare for unnecessary 3:00 AM updates, chief.'); }
    else alert('Notifications blocked — click the lock icon next to localhost:3000 in Edge to allow them.');
  };

  useEffect(() => {
    if (!notifyOn) return;
    const id = setInterval(() => {
      const now = new Date();
      const stamp = `${now.toDateString()}-${now.getHours()}:${now.getMinutes()}`;
      if (now.getHours() === 3 && now.getMinutes() === 0 && lastPingRef.current !== stamp) { lastPingRef.current = stamp; sendAlert(); }
    }, 15000);
    return () => clearInterval(id);
  }, [notifyOn]);

  const active = chats.find((c) => c.id === activeId) || null;
  const delChat = (e: React.MouseEvent, id: string) => { e.stopPropagation(); setChats((p) => p.filter((c) => c.id !== id)); if (activeId === id) setActiveId(null); };
  const copyText = (id: string, text: string) => { navigator.clipboard.writeText(text); setCopiedId(id); setTimeout(() => setCopiedId(null), 1500); };
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setFile({ name: f.name, mimeType: f.type || 'text/plain', data: String(reader.result || '').split(',')[1] || '' });
    reader.readAsDataURL(f);
    e.target.value = '';
  };

  const toggleMic = () => {
    if (listening && recRef.current) { recRef.current.stop(); setListening(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return alert('Voice mic requires Edge or Chrome.');
    const rec = new SR();
    rec.lang = 'en-AU';
    recRef.current = rec;
    rec.onstart = () => setListening(true);
    rec.onend = () => { setListening(false); recRef.current = null; };
    rec.onerror = () => { setListening(false); recRef.current = null; };
    rec.onresult = (e: any) => setInput((prev) => (prev ? `${prev} ` : '') + e.results[0][0].transcript);
    rec.start();
  };

  const speak = (text: string) => {
    if (window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); return; }
    const clean = text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '');
    const u = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices();
    const best =
      voices.find((v) => v.lang === 'en-US' && /Steffan|Guy|Andrew|Brian|Christopher|Jenny|Aria/i.test(v.name)) ||
      voices.find((v) => /Natural/i.test(v.name) && v.lang.startsWith('en') && !/Female|Natasha|Sonia|Libby|Jenny|Aria/i.test(v.name)) ||
      voices.find((v) => /Natural/i.test(v.name) && v.lang.startsWith('en'));
    if (best) u.voice = best;
    u.rate = 1.08;
    u.pitch = 0.96;
    window.speechSynthesis.speak(u);
  };

  const snapScreen = async () => {
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const v = document.createElement('video'); v.srcObject = s; await v.play();
      const c = document.createElement('canvas'); c.width = v.videoWidth || 1280; c.height = v.videoHeight || 720;
      c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height); s.getTracks().forEach((t) => t.stop());
      setFile({ name: `screen-${Date.now()}.jpg`, mimeType: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1] || '' });
    } catch {}
  };

  const startCam = async (deviceId?: string) => {
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      const s = await navigator.mediaDevices.getUserMedia({ video: deviceId ? { deviceId: { exact: deviceId } } : true, audio: true });
      streamRef.current = s;
      const devs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
      setCams(devs);
      if (!deviceId && devs[0]) setCamId(devs[0].deviceId);
      setCamOpen(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = s; }, 50);
    } catch { alert('Allow camera & mic access in Edge/Chrome.'); }
  };

  const closeCam = () => {
    if (recMediaRef.current && recording) recMediaRef.current.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setRecording(false);
    setCamOpen(false);
  };

  const snapPhoto = () => {
    const v = videoRef.current;
    if (!v) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth || 640;
    c.height = v.videoHeight || 480;
    c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height);
    setFile({ name: `photo-${Date.now()}.jpg`, mimeType: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1] || '' });
    closeCam();
  };

   const toggleRec = () => {
    if (recording && recMediaRef.current) { recMediaRef.current.stop(); return; }
    if (!streamRef.current) return;
    try {
      const chunks: BlobPart[] = [];
      const mr = new MediaRecorder(streamRef.current);
      recMediaRef.current = mr;
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const reader = new FileReader();
        reader.onload = async () => {
          const data = String(reader.result || '').split(',')[1] || '';
          const vidUrl = URL.createObjectURL(blob);
          const v = document.createElement('video');
          v.src = vidUrl;
          v.muted = true;
          await new Promise((r) => { v.onloadedmetadata = r; });
          const frames: string[] = [];
          const dur = isFinite(v.duration) && v.duration > 0 ? v.duration : 1;
          for (const t of [0.1, dur * 0.5, Math.max(0.1, dur - 0.1)]) {
            v.currentTime = Math.min(t, dur);
            await new Promise((r) => { v.onseeked = r; });
            const c = document.createElement('canvas');
            c.width = 480;
            c.height = Math.round((v.videoHeight / (v.videoWidth || 1)) * 480) || 360;
            c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height);
            frames.push(c.toDataURL('image/jpeg', 0.75));
          }
          URL.revokeObjectURL(vidUrl);
          setFile({ name: `video-${Date.now()}.webm`, mimeType: 'video/webm', data, frames } as any);
          closeCam();
        };
        reader.readAsDataURL(blob);
      };
      mr.start();
      setRecording(true);
    } catch { alert('Video recording failed on this device.'); }
  };


  const send = async (preset?: string, forceImg = false) => {
    const text = (preset ?? input).trim() || (file ? `Analyze ${file.name}` : '');
    if (!text || busy) return;
    const curFile = file;
    const isImg = forceImg || imgMode || /^\/imagine\s+/i.test(text);
    setInput('');
    setFile(null);
    setEmojiOpen(false);
    if (imgMode) setImgMode(false);

    const uMsg: Msg = { id: crypto.randomUUID(), role: 'user', content: text, attachment: curFile || undefined };
    const aId = crypto.randomUUID();
    const aMsg: Msg = { id: aId, role: 'assistant', content: '' };
    let cid = activeId;
    let history: Msg[] = [];

    if (!cid) {
      cid = crypto.randomUUID();
      history = [uMsg];
      setChats((p) => [{ id: cid!, title: text.slice(0, 30), messages: [uMsg, aMsg] }, ...p]);
      setActiveId(cid);
    } else {
      history = [...(active?.messages || []), uMsg];
      setChats((p) => p.map((c) => c.id === cid ? { ...c, messages: [...history, aMsg] } : c));
    }
    setBusy(true);

       setBusy(true);

    try {
      const puter = (window as any).puter;
      if (!puter?.ai?.chat) throw new Error('AI engine still loading — refresh and try again.');
      const modelMap: Record<string, string> = {
        'gemini-3.5-flash-lite': 'gemini-2.5-flash-lite',
        'gemini-3.8-flash': 'gemini-2.5-flash',
        'gemini-4-hydrogen': 'gemini-2.5-pro'
      };
            const targetModel = modelMap[model] || 'gemini-2.5-flash';

                 const isJunk = (t: string) => /(.)\1{6,}/.test(t) || t.trim().length < 3;

      const pastContext = chats
        .filter((c) => c.id !== cid && c.messages.length > 0 && !isJunk(c.title))
        .slice(0, 12)
        .map((c) => {
          const turns = c.messages
            .filter((m) => !isJunk(m.content))
            .slice(-6)
            .map((m) => `${m.role === 'user' ? 'User' : 'SMITE'}: ${m.content.trim().slice(0, 180)}`)
            .join(' | ');
          return turns ? `Chat "${c.title}" -> ${turns}` : '';
        })
        .filter(Boolean)
        .join('\n');

      const fullPersona = pastContext
        ? `${brain}\n\nMemory of your past conversations with this user:\n${pastContext}`
        : brain;

      const msgs = [
        { role: 'system', content: fullPersona },
        ...history.filter((m) => !m.content.startsWith('⚠️')).map((m: any) => {
          const att = m.attachment;
          if (att?.data && att.mimeType?.startsWith('image/')) {
            return {
              role: m.role,
              content: [
                { type: 'text', text: m.content },
                { type: 'image_url', image_url: { url: `data:${att.mimeType};base64,${att.data}` } }
              ]
            };
          }
          if (att?.frames?.length) {
            return {
              role: m.role,
              content: [
                { type: 'text', text: `${m.content} (Attached video shown as 3 sequential frames: start, middle, end)` },
                ...att.frames.map((url: string) => ({ type: 'image_url', image_url: { url } }))
              ]
            };
          }
          return { role: m.role, content: m.content };
        })
      ];


      const res = await puter.ai.chat(msgs, { model: targetModel });

      const rawReply = typeof res === 'string' ? res : (res?.message?.content?.[0]?.text || res?.message?.content || res?.toString() || '');
      const reply = history.length === 1 && !rawReply.startsWith('⚡ SMITE online')
        ? `⚡ SMITE online — what are we locking in today?\n\n${rawReply}`
        : rawReply;

      setChats((prev) => prev.map((c) => c.id === cid ? { ...c, messages: c.messages.map((m) => m.id === aId ? { ...m, content: reply } : m) } : c));
    } catch (e: any) {
      setChats((prev) => prev.map((c) => c.id === cid ? { ...c, messages: c.messages.map((m) => m.id === aId ? { ...m, content: `⚠️ ${e?.message || 'Error'}` } : m) } : c));
    } finally { setBusy(false); }

  };
  return (
    <div onKeyDown={(e) => { if (e.key === 'Escape') { closeCam(); setEmojiOpen(false); setBrainOpen(false); } }} style={{ display: 'flex', height: '100vh', width: '100vw', fontFamily: 'system-ui, sans-serif', background: dark ? '#111113' : '#F8FAFC', color: dark ? '#F4F4F5' : '#0F172A' }}>
      <aside style={{ width: sidebar ? 240 : 0, padding: sidebar ? 14 : 0, opacity: sidebar ? 1 : 0, overflow: 'hidden', whiteSpace: 'nowrap', transition: 'width 0.25s ease, padding 0.25s ease, opacity 0.2s ease', display: 'flex', flexDirection: 'column', borderRight: sidebar ? '1px solid #27272A' : 'none', background: dark ? '#18181B' : '#FFF' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <SmiteLogo dark={dark} size={38} />
          <strong style={{ fontSize: 18 }}>SMITE<span style={{ color: '#FBBF24' }}>.AI</span></strong>
        </div>
        <button onClick={() => { setActiveId(null); setInput(''); setFile(null); setImgMode(false); }} style={{ padding: 10, borderRadius: 10, border: 'none', background: '#FBBF24', color: '#111113', fontWeight: 700, cursor: 'pointer', marginBottom: 12 }}>+ New Chat</button>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {chats.map((c) => (
            <div key={c.id} onClick={() => setActiveId(c.id)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 8, marginBottom: 4, cursor: 'pointer', fontSize: 13, background: c.id === activeId ? 'rgba(192,132,252,0.28)' : 'transparent', color: c.id === activeId ? '#E9D5FF' : 'inherit' }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</span>
              <span onClick={(e) => delChat(e, c.id)} title="Delete chat" style={{ marginLeft: 6, opacity: 0.65, fontWeight: 700, padding: '0 4px' }}>×</span>
            </div>
          ))}
        </div>
      </aside>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header style={{ height: 54, padding: '0 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #27272A' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button onClick={() => setSidebar((v) => !v)} style={{ background: 'none', border: 'none', color: 'inherit', fontSize: 18, cursor: 'pointer' }}>☰</button>
            <select value={model} onChange={(e) => setModel(e.target.value)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #C084FC', background: dark ? '#18181B' : '#FFF', color: '#FBBF24', fontWeight: 600 }}>
              {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button onClick={() => setBrainOpen((v) => !v)} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #C084FC', background: brainOpen ? '#C084FC' : 'transparent', color: brainOpen ? '#111113' : 'inherit', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>⚙ Brain</button>
            <button onClick={toggleNotify} title="3AM Notifications" style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #C084FC', background: notifyOn ? '#FBBF24' : 'transparent', color: notifyOn ? '#111113' : 'inherit', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>{notifyOn ? '🔔 On' : '🔕 Off'}</button>
            <button onClick={signInGoogle} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #C084FC', background: googleToken ? '#22C55E' : 'transparent', color: googleToken ? '#111113' : 'inherit', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{googleToken ? 'G Signed In' : 'G Sign In'}</button>
          </div>
          <button onClick={() => setDark((v) => !v)} style={{ padding: '6px 14px', borderRadius: 999, border: '1px solid #C084FC', background: dark ? '#18181B' : '#FFF', color: '#FBBF24', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>{dark ? '☀ Bright' : '🌙 Dark'}</button>
        </header>
        {brainOpen && (
          <div style={{ padding: '10px 18px', borderBottom: '1px solid #27272A', background: dark ? '#1E1B29' : '#F3E8FF' }}>
            <textarea rows={2} value={brain} onChange={(e) => setBrain(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #C084FC', background: dark ? '#111113' : '#FFF', color: 'inherit', fontSize: 13, boxSizing: 'border-box' }} />
          </div>
        )}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {!active ? (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
              <SmiteLogo dark={dark} size={150} />
              <h1 style={{ fontSize: 28, fontWeight: 800, margin: '14px 0' }}>Welcome to SMITE<span style={{ color: '#FBBF24' }}>.AI</span></h1>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => send('Hey SMITE, introduce yourself!')} style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #C084FC', background: dark ? '#18181B' : '#FFF', color: 'inherit', cursor: 'pointer', fontSize: 13 }}>⚡ Introduce Yourself</button>
                <button onClick={() => send('futuristic gold and purple cyber phoenix, 4k', true)} style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #FBBF24', background: dark ? '#18181B' : '#FFF', color: '#FBBF24', cursor: 'pointer', fontSize: 13 }}>🎨 Sample Art</button>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {active.messages.map((m) => (
                <div key={m.id} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '78%', padding: '10px 14px', borderRadius: 14, fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap', background: m.role === 'user' ? '#FBBF24' : (dark ? '#18181B' : '#FFF'), color: m.role === 'user' ? '#111113' : 'inherit', border: m.role === 'assistant' ? '1px solid rgba(192,132,252,0.4)' : 'none' }}>
                  {m.attachment && <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 4 }}>📎 {m.attachment.name}</div>}
                  {m.image && <img src={m.image} alt="Generated" style={{ maxWidth: '100%', borderRadius: 10, marginBottom: 6, display: 'block' }} />}
                  {m.content || (busy ? '...' : '')}
                  {m.role === 'assistant' && m.content && (
                    <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                      <button onClick={() => speak(m.content)} style={{ background: 'none', border: 'none', color: '#C084FC', cursor: 'pointer', fontSize: 12, padding: 0 }}>🔊 Listen</button>
                      <button onClick={() => copyText(m.id, m.content)} style={{ background: 'none', border: 'none', color: '#FBBF24', cursor: 'pointer', fontSize: 12, padding: 0 }}>{copiedId === m.id ? '✅ Copied' : '📋 Copy'}</button>
                    </div>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}
        </div>
        {camOpen && (
          <div style={{ padding: 12, background: '#18181B', borderTop: '1px solid #C084FC', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            {cams.length > 0 && (
              <select value={camId} onChange={(e) => { setCamId(e.target.value); startCam(e.target.value); }} style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid #C084FC', background: '#111113', color: '#FBBF24', fontSize: 12 }}>
                {cams.map((c, i) => <option key={c.deviceId || i} value={c.deviceId}>{c.label || `Camera ${i + 1}`}</option>)}
              </select>
            )}
            <video ref={videoRef} autoPlay muted playsInline style={{ width: '100%', maxWidth: 340, borderRadius: 12, border: `2px solid ${recording ? '#EF4444' : '#FBBF24'}` }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={snapPhoto} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#FBBF24', color: '#111113', fontWeight: 800, cursor: 'pointer', fontSize: 12 }}>📸 Photo</button>
              <button type="button" onClick={toggleRec} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: recording ? '#EF4444' : '#C084FC', color: recording ? '#FFF' : '#111113', fontWeight: 800, cursor: 'pointer', fontSize: 12 }}>{recording ? '⏹ Stop' : '⏺ Video'}</button>
              <button type="button" onClick={closeCam} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #C084FC', background: 'transparent', color: '#FFF', cursor: 'pointer', fontSize: 12 }}>Cancel</button>
            </div>
          </div>
        )}
        {emojiOpen && (
          <div style={{ padding: '8px 14px', background: dark ? '#18181B' : '#FFF', borderTop: '1px solid #C084FC', display: 'flex', justifyContent: 'center' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 700, maxHeight: 110, overflowY: 'auto' }}>
              {EMOJIS.map((em) => (
                <button key={em} type="button" onClick={() => setInput((prev) => prev + em)} style={{ fontSize: 18, padding: '4px 8px', borderRadius: 8, border: '1px solid rgba(192,132,252,0.35)', background: 'transparent', cursor: 'pointer' }}>{em}</button>
              ))}
            </div>
          </div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); send(); }} style={{ padding: 14, borderTop: '1px solid #C084FC', display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 700 }}>
            <input ref={fileRef} type="file" onChange={onFile} style={{ display: 'none' }} />
            {[
              { icon: '📎', title: 'Upload file', active: Boolean(file), onClick: () => fileRef.current?.click() },
              { icon: '📷', title: 'Camera', active: camOpen, onClick: () => (camOpen ? closeCam() : startCam(camId || undefined)) },
              { icon: '🖥️', title: 'Snap screen', active: false, onClick: snapScreen },
              { icon: '🎨', title: 'Generate image', active: imgMode, onClick: () => setImgMode((v) => !v) },
              { icon: '😊', title: 'Emojis', active: emojiOpen, onClick: () => setEmojiOpen((v) => !v) },
              { icon: '🎤', title: 'Voice mic', active: listening, danger: listening, onClick: toggleMic },
            ].map((b) => (
              <button key={b.title} type="button" onClick={b.onClick} title={b.title} style={{ padding: '0 12px', borderRadius: 12, border: '1px solid #C084FC', background: b.danger ? '#EF4444' : b.active ? '#FBBF24' : dark ? '#18181B' : '#FFF', color: b.danger ? '#FFF' : b.active ? '#111113' : 'inherit', cursor: 'pointer', fontSize: 16 }}>{b.icon}</button>
            ))}
            <input autoFocus value={input} onChange={(e) => setInput(e.target.value)} placeholder={imgMode ? 'Describe image...' : 'Message SMITE.AI...'} style={{ flex: 1, padding: '11px 14px', borderRadius: 12, border: '1px solid #C084FC', background: dark ? '#18181B' : '#FFF', color: 'inherit', fontSize: 14, outline: 'none' }} />
            <button type="submit" disabled={busy || (!input.trim() && !file)} style={{ padding: '11px 20px', borderRadius: 12, border: 'none', background: '#C084FC', color: '#111113', fontWeight: 800, cursor: 'pointer', opacity: busy || (!input.trim() && !file) ? 0.5 : 1 }}>{imgMode ? 'Create' : 'Send'}</button>
          </div>
        </form>
      </main>
    </div>
  );
}





