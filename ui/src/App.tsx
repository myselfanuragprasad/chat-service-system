import React, { useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import ChatBubble from './components/ChatBubble'
import InputBar from './components/InputBar'
import { postChat, getStreamUrl, TENANT_ID } from './api'
import { strings } from './i18n'

type Msg = { from: 'user'|'bot'; text: string }

export default function App() {
  const [lang, setLang] = useState<'en'|'es'>('en')
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const esRef = useRef<EventSource | null>(null)
  const tenant = TENANT_ID

  useEffect(()=> {
    return ()=> { esRef.current?.close() }
  }, [])

  function pushMsg(m: Msg) {
    setMsgs(prev => [...prev, m])
  }

  async function send() {
    const text = input.trim()
    if (!text) return
    setInput('')
    pushMsg({ from: 'user', text })
    // Save user message
    await postChat(text, tenant)
    // Start stream
    const url = getStreamUrl(text, tenant)
    setTyping(true)
    esRef.current?.close()
    const es = new EventSource(url)
    esRef.current = es
    let partial = ''
    es.addEventListener('chunk', (e: any) => {
      const d = JSON.parse(e.data)
      partial = partial ? partial + ' ' + d : d
      setMsgs(prev => {
        const last = prev[prev.length - 1]
        if (last && last.from === 'bot') {
          const copy = prev.slice(0, prev.length - 1)
          copy.push({ from: 'bot', text: partial })
          return copy
        }
        return [...prev, { from: 'bot', text: partial }]
      })
    })
    es.addEventListener('done', () => {
      setTyping(false)
      es.close()
    })
    es.onerror = () => {
      setTyping(false)
      es.close()
    }
  }

  return (
    <div className="app">
      <Header title={strings[lang].title} tenant={tenant} lang={lang} onLang={(l)=>setLang(l as any)} />
      <main className="chat-area">
        <div className="messages" role="log" aria-live="polite">
          {msgs.map((m,i) => <ChatBubble key={i} from={m.from} text={m.text} />)}
        </div>
        <div className="status">{typing ? strings[lang].typing : ''}</div>
        <InputBar value={input} onChange={setInput} onSend={send} />
      </main>
    </div>
  )
}
