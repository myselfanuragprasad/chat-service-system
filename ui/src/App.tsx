import React, { useEffect, useRef, useState } from 'react'
import { postChat, getStreamUrl, historyUrl, TENANT_ID } from './api'
import { strings } from './i18n'
type Msg = { id?: string; from: 'user'|'assistant'; text: string; metadata?: any };
export default function App() {
  const [lang, setLang] = useState<'en'|'es'>('en');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [provider, setProvider] = useState<'echo'|'rule'>('echo');
  const esRef = useRef<EventSource|null>(null);
  const tenant = TENANT_ID;
  useEffect(()=> { loadHistory(); return ()=>{ esRef.current?.close(); } }, []);
  async function loadHistory() {
    try { const res = await fetch(historyUrl(tenant)); const h = await res.json(); setMsgs(h.map((m:any)=>({ from: m.from, text: m.text, id: m.id, metadata: m.metadata }))); } catch (e) { console.error('history load', e) }
  }
  function pushMsg(m: Msg) { setMsgs(prev=>[...prev, m]); }
  async function send() {
    const text = input.trim(); if(!text) return; setInput(''); pushMsg({ from: 'user', text }); await postChat(text, tenant, { clientTs: Date.now() }); const url = getStreamUrl(text, tenant, provider); setTyping(true); esRef.current?.close(); const es = new EventSource(url); esRef.current = es; let partial = ''; es.addEventListener('chunk', (e:any)=>{ const d = JSON.parse(e.data); partial = partial ? partial + ' ' + d : d; setMsgs(prev=>{ const last = prev[prev.length-1]; if (last && last.from === 'assistant') { const copy = prev.slice(0,prev.length-1); copy.push({ from: 'assistant', text: partial }); return copy; } return [...prev, { from: 'assistant', text: partial }]; }); }); es.addEventListener('done', ()=>{ setTyping(false); es.close(); loadHistory(); }); es.onerror = ()=>{ setTyping(false); es.close(); } }
  return (
    <div className="app">
      <header className="ui-header">
        <div className="brand"><div className="logo">🧸</div><div><h1>{strings[lang].title}</h1><div className="subtitle">Streaming chat demo</div></div></div>
        <div className="controls">
          <label className="lang">Lang: <select value={lang} onChange={e=>setLang(e.target.value as any)}><option value="en">EN</option><option value="es">ES</option></select></label>
          <label className="provider">Provider: <select value={provider} onChange={e=>setProvider(e.target.value as any)}><option value="echo">Echo</option><option value="rule">Rule</option></select></label>
          <div className="tenant">Workspace: <strong>{tenant}</strong></div>
        </div>
      </header>

      <main className="chat-area">
        <div className="messages" role="log" aria-live="polite">
          {msgs.map((m,i)=>(<div key={i} className={`chat-bubble ${m.from==='user'?'user':'bot'}`}><div className="bubble-text">{m.text}</div>{m.metadata? <div className="meta">meta: {JSON.stringify(m.metadata)}</div>:null}</div>))}
        </div>
        <div className="status">{typing?strings[lang].typing:''}</div>
        <div className="input-bar"><input aria-label="Message input" placeholder={strings[lang].placeholder} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter') send(); }} /><button onClick={send} aria-label="Send">{strings[lang].send}</button></div>
      </main>
    </div>
  )
}
