import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { users } from './users';

const app = express()
app.use(cors())
app.use(bodyParser.json())
app.use('/api/auth/*', (req, res, next) => {
  if (req.path === '/login' || req.path === '/refresh') {
    return res.json({ access_token: 'fake-jwt-token' });
  }
  next();
});

app.get('/api/users/me', (req, res) => {
  res.json({ id: '1', username: 'testuser', role: 'user', avatar: null });
});

app.post('/refresh', (req, res) => {
  res.json({ access_token: 'fake-jwt-token' });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  const user = users.find(u => u.email === email && u.password === password)
  
  if (user) {
    res.json({ access_token: 'fake-jwt-token' });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
})

app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(409).json({ message: 'User already exists' });
  }

  users.push({ email, password });
  
  res.status(201).json({ 
    message: 'Registration successful',
    email 
  });
});


const PORT = 3000
app.listen(PORT, () => {
  require('fs').writeFileSync('SERVER_RUNNING.txt', `Server started at: ${new Date()}`);
})