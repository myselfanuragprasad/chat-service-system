import React from 'react'

export default function InputBar({ value, onChange, onSend }: { value: string; onChange: (v: string)=>void; onSend: ()=>void }) {
  return (
    <div className="input-bar">
      <input aria-label="Message input" placeholder="Type a message" value={value} onChange={(e)=>onChange(e.target.value)} onKeyDown={(e)=>{ if (e.key === 'Enter') onSend(); }} />
      <button onClick={onSend} aria-label="Send message">Send</button>
    </div>
  )
}
