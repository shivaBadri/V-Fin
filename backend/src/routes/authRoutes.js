import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();
const signToken = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role, agentCode: user.agentCode } });
});

router.get('/me', protect, (req, res) => res.json({ user: req.user }));

router.post('/agents', protect, allowRoles('admin'), async (req, res) => {
  const user = await User.create({ ...req.body, role: 'agent' });
  res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, agentCode: user.agentCode } });
});

router.get('/agents', protect, allowRoles('admin'), async (_, res) => {
  const agents = await User.find({ role: 'agent' }).select('-password');
  res.json({ agents });
});

export default router;
