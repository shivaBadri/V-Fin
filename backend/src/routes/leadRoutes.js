import express from 'express';
import Lead from '../models/Lead.js';
import User from '../models/User.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/public', async (req, res) => {
  const agent = req.body.agentCode ? await User.findOne({ agentCode: req.body.agentCode, role: 'agent' }) : null;
  const lead = await Lead.create({ ...req.body, agent: agent?._id, commissionPercent: Number(process.env.COMMISSION_PERCENT || 1) });
  res.status(201).json({ message: 'Lead submitted successfully', lead });
});

router.post('/', protect, async (req, res) => {
  const payload = { ...req.body };
  if (req.user.role === 'agent') {
    payload.agent = req.user._id;
    payload.agentCode = req.user.agentCode;
  }
  const lead = await Lead.create(payload);
  res.status(201).json({ lead });
});

router.get('/', protect, async (req, res) => {
  const { status, loanType, agentCode, search } = req.query;
  const query = {};
  if (req.user.role === 'agent') query.agent = req.user._id;
  if (status) query.status = status;
  if (loanType) query.loanType = loanType;
  if (agentCode && req.user.role === 'admin') query.agentCode = agentCode;
  if (search) query.$or = [
    { customerName: new RegExp(search, 'i') },
    { mobile: new RegExp(search, 'i') },
    { leadId: new RegExp(search, 'i') }
  ];
  const leads = await Lead.find(query).populate('agent', 'name email agentCode').sort({ createdAt: -1 });
  res.json({ leads });
});

router.patch('/:id', protect, allowRoles('admin'), async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Lead not found' });
  Object.assign(lead, req.body);
  if (req.body.agentCode) {
    const agent = await User.findOne({ agentCode: req.body.agentCode });
    lead.agent = agent?._id || undefined;
  }
  await lead.save();
  res.json({ lead });
});

router.delete('/:id', protect, allowRoles('admin'), async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ message: 'Lead deleted' });
});

export default router;
