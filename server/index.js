import 'dotenv/config'
import express from 'express'
import mysql from 'mysql2/promise'

const app = express()
app.use(express.json({ limit: '64kb' }))

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'blog_personal',
  waitForConnections: true,
  connectionLimit: 10,
})

app.get('/api/posts', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, author, title, body, created_at FROM posts ORDER BY created_at DESC LIMIT 200'
    )
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'No se pudieron obtener los posts' })
  }
})

app.post('/api/posts', async (req, res) => {
  const { author, title, body } = req.body ?? {}

  const cleanTitle = typeof title === 'string' ? title.trim() : ''
  const cleanBody = typeof body === 'string' ? body.trim() : ''
  const cleanAuthor =
    typeof author === 'string' && author.trim() ? author.trim().slice(0, 80) : 'Anónimo'

  if (!cleanTitle || !cleanBody) {
    return res.status(400).json({ error: 'Título y texto son obligatorios' })
  }
  if (cleanTitle.length > 140) {
    return res.status(400).json({ error: 'Título demasiado largo (máx 140)' })
  }
  if (cleanBody.length > 5000) {
    return res.status(400).json({ error: 'Texto demasiado largo (máx 5000)' })
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO posts (author, title, body) VALUES (?, ?, ?)',
      [cleanAuthor, cleanTitle, cleanBody]
    )
    const [rows] = await pool.query(
      'SELECT id, author, title, body, created_at FROM posts WHERE id = ?',
      [result.insertId]
    )
    res.status(201).json(rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'No se pudo guardar el post' })
  }
})

const port = Number(process.env.PORT) || 3001
app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`)
})
