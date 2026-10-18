const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to database:', err);
  } else {
    console.log('Connected to PostgreSQL');
    release();
  }
});

// Routes

// Get all developers
app.get('/api/developers', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, email, bio, avatar_url FROM users');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single developer profile
app.get('/api/developers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await pool.query('SELECT id, username, email, bio, avatar_url FROM users WHERE id = $1', [id]);
    const projects = await pool.query('SELECT * FROM projects WHERE user_id = $1', [id]);
    
    res.json({
      user: user.rows[0],
      projects: projects.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create user (signup)
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id, username, email',
      [username, email, hashedPassword]
    );
    
    const token = jwt.sign({ id: result.rows[0].id }, process.env.JWT_SECRET);
    
    res.json({
      user: result.rows[0],
      token
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    
    res.json({
      user: { id: user.id, username: user.username, email: user.email },
      token
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create project
app.post('/api/projects', async (req, res) => {
  try {
    const { user_id, title, description, tech_stack, github_url } = req.body;
    
    const result = await pool.query(
      'INSERT INTO projects (user_id, title, description, tech_stack, github_url) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [user_id, title, description, tech_stack, github_url]
    );
    
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get projects by tech stack
app.get('/api/projects/tech/:tech', async (req, res) => {
  try {
    const { tech } = req.params;
    const result = await pool.query(
      "SELECT * FROM projects WHERE tech_stack ILIKE $1",
      [`%${tech}%`]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update project
app.put('/api/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, tech_stack, github_url } = req.body;
    
    const result = await pool.query(
      'UPDATE projects SET title = $1, description = $2, tech_stack = $3, github_url = $4 WHERE id = $5 RETURNING *',
      [title, description, tech_stack, github_url, id]
    );
    
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete project
app.delete('/api/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM projects WHERE id = $1', [id]);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
