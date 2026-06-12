import { useEffect, useState, type FormEvent } from 'react'
import { profile } from './profile'
import './App.css'

type Post = {
  id: number
  author: string
  title: string
  body: string
  created_at: string
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return 'hace instantes'
  const m = Math.floor(s / 60)
  if (m < 60) return `hace ${m} min`
  const h = Math.floor(m / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.floor(h / 24)
  if (d < 7) return `hace ${d} d`
  return new Date(iso).toLocaleDateString()
}

export default function App() {
  const [posts, setPosts] = useState<Post[]>([])
  const [author, setAuthor] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/posts')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setPosts)
      .catch(() => setError('No se pudo conectar con el servidor'))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!title.trim() || !body.trim()) {
      setError('Título y texto son obligatorios')
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, title, body }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Error al publicar')
      }
      const newPost: Post = await res.json()
      setPosts((prev) => [newPost, ...prev])
      setAuthor('')
      setTitle('')
      setBody('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al publicar')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="ig">
      <header className="ig-header">
        <div className="ig-logo">mi.muro</div>
      </header>

      <main className="ig-main">
        <section className="profile">
          <img className="profile-avatar" src={profile.avatar} alt={profile.name} />
          <div className="profile-info">
            <div className="profile-top">
              <h1 className="profile-username">{profile.username}</h1>
              <button className="btn btn-primary" type="button">Seguir</button>
              <button className="btn" type="button">Mensaje</button>
            </div>
            <div className="profile-stats">
              <span><strong>{posts.length}</strong> publicaciones</span>
              <span><strong>{profile.stats.followers}</strong> seguidores</span>
              <span><strong>{profile.stats.following}</strong> seguidos</span>
            </div>
            <div className="profile-bio">
              <div className="profile-name">{profile.name}</div>
              <div className="profile-job">{profile.job} · {profile.location}</div>
              <p>{profile.bio}</p>
              <div className="profile-links">
                {profile.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="composer card">
          <h2>Escribí en mi muro</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Tu nombre (opcional)"
              value={author}
              maxLength={80}
              onChange={(e) => setAuthor(e.target.value)}
            />
            <input
              type="text"
              placeholder="Título"
              value={title}
              maxLength={140}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              placeholder="¿Qué querés contarme?"
              value={body}
              maxLength={5000}
              rows={4}
              onChange={(e) => setBody(e.target.value)}
              required
            />
            {error && <div className="error">{error}</div>}
            <button className="btn btn-primary" type="submit" disabled={sending}>
              {sending ? 'Publicando…' : 'Publicar'}
            </button>
          </form>
        </section>

        <section className="feed">
          <div className="feed-title">Muro</div>
          {loading && <div className="muted">Cargando…</div>}
          {!loading && posts.length === 0 && (
            <div className="muted">Todavía no hay mensajes. Sé el primero 👋</div>
          )}
          {posts.map((p) => (
            <article key={p.id} className="post card">
              <header className="post-header">
                <div className="post-avatar">{p.author.charAt(0).toUpperCase()}</div>
                <div>
                  <div className="post-author">{p.author}</div>
                  <div className="post-time">{timeAgo(p.created_at)}</div>
                </div>
              </header>
              <h3 className="post-title">{p.title}</h3>
              <p className="post-body">{p.body}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}
