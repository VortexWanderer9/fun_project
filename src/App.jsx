import './App.css'
import { useState, useEffect, useRef } from 'react'

function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function send() {
    if (!input) return
    const userMsg = { from: 'user', text: input }
    setMessages(m => [...m, userMsg])
    setInput('')
    setLoading(true)
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: input }) })
      const json = await r.json()
      const reply = json.reply || json?.choices?.[0]?.message?.content || 'No reply'
      setMessages(m => [...m, { from: 'jarves', text: reply }])
    } catch (err) {
      setMessages(m => [...m, { from: 'jarves', text: 'Error contacting server' }])
    } finally { setLoading(false) }
  }

  return (
    <div className="app">
      <header className="nav">
        <div className="brand">Jarves</div>
        <nav className="nav-links">
          <a href="#features">Features</a>
          <a href="#docs">Docs</a>
          <a className="cta" href="#get-started">Get Started</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <h1 className="hero-title">Jarves — Your assistant for automating workflows</h1>
          <p className="hero-sub">Fast, extensible, and privacy-first automation for modern teams.</p>
          <div className="hero-ctas">
            <a className="btn primary" href="#get-started">Get started — it's free</a>
            <a className="btn ghost" href="#docs">Read the docs</a>
          </div>
        </section>

        <section id="features" className="features">
          <h2>What Jarves does</h2>
          <div className="feature-grid">
            <article className="feature">
              <h3>Automate tasks</h3>
              <p>Create repeatable workflows and trigger them on schedules or events.</p>
            </article>
            <article className="feature">
              <h3>Integrations</h3>
              <p>Connect to popular services with simple adapters and webhooks.</p>
            </article>
            <article className="feature">
              <h3>Secure by design</h3>
              <p>Local-first and encrypted where it matters — you control your data.</p>
            </article>
          </div>
        </section>

        <section id="get-started" className="get-started">
          <h2>Ready to try Jarves?</h2>
          <p>Sign up in seconds and start automating.</p>
          <a className="btn primary large" href="#">Create account</a>
        </section>

        <section className="chat-section" style={{padding:'2rem 1rem'}}>
          <h2 style={{textAlign:'center'}}>Chat with Jarves</h2>
          <div className="chat-panel">
            <div className="messages">
              {messages.length === 0 && <div className="muted">Say hi — Jarves will reply.</div>}
              {messages.map((m, idx) => (
                <div key={idx} className={`msg ${m.from}`}>
                  <div className="who">{m.from === 'user' ? 'You' : 'Jarves'}</div>
                  <div className="text">{m.text}</div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
            <div className="chat-input">
              <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask something..." onKeyDown={e => { if (e.key === 'Enter') send() }} />
              <button onClick={send} className="btn primary" disabled={loading}>{loading ? '...' : 'Send'}</button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div>© {new Date().getFullYear()} Jarves • Built with care</div>
        <div className="footer-links">
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
        </div>
      </footer>
    </div>
  )
}

export default App
