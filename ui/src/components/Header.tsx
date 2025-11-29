import React from 'react'

export default function Header({ title, tenant, lang, onLang }: { title: string; tenant: string; lang: string; onLang: (l: string) => void }) {
  return (
    <header className="ui-header">
      <div className="brand">
        <div className="logo">🧸</div>
        <div>
          <h1>{title}</h1>
          <div className="subtitle">Small streaming chat demo</div>
        </div>
      </div>

      <div className="controls">
        <label className="lang">
          <span className="visually-hidden">Language</span>
          <select value={lang} onChange={(e) => onLang(e.target.value)}>
            <option value="en">EN</option>
            <option value="es">ES</option>
          </select>
        </label>
        <div className="tenant">Tenant: <strong>{tenant}</strong></div>
      </div>
    </header>
  )
}
