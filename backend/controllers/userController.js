import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
dotenv.config();

const uri = process.env.MONGODB_URI;
if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set.');
}
const client = new MongoClient(uri);
const JWT_SECRET = process.env.JWT_SECRET || 'rufat_secret';
let db;

async function connectDb() {
  if (!db) {
    await client.connect();
    db = client.db();
  }
}

export async function register(req, res) {
  await connectDb();
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const users = db.collection('users');
  const existing = await users.findOne({ email });
  if (existing) return res.status(409).json({ error: 'Email already registered' });
  const hash = await bcrypt.hash(password, 10);
  const user = { email, password: hash, name };
  await users.insertOne(user);
  res.json({ message: 'Registered successfully' });
}

export async function login(req, res) {
  await connectDb();
  const { email, password } = req.body;
  const users = db.collection('users');
  const user = await users.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { email: user.email, name: user.name } });
}

export function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'No token provided' });
  const token = auth.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}
