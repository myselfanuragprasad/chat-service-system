import React from 'react'

export default function ChatBubble({ from, text }: { from: 'user'|'bot'; text: string }) {
  return (
    <div className={`chat-bubble ${from === 'user' ? 'user' : 'bot'}`} role="article" aria-label={from === 'user' ? 'User message' : 'Bot message'}>
      <div className='bubble-text'>{text}</div>
    </div>
  )
}
