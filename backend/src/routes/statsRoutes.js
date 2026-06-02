import express from 'express';
import Lead from '../models/Lead.js';
import { protect } from '../middleware/auth.js';
const router = express.Router();

router.get('/summary', protect, async (req, res) => {
  const base = req.user.role === 'agent' ? { agent: req.user._id } : {};
  const leads = await Lead.find(base);
  const byStatus = leads.reduce((acc, lead) => ({ ...acc, [lead.status]: (acc[lead.status] || 0) + 1 }), {});
  const totalCommission = leads.reduce((sum, lead) => sum + (lead.commissionAmount || 0), 0);
  res.json({
    totalLeads: leads.length,
    newLeads: byStatus.New || 0,
    followUp: byStatus['Follow-up'] || 0,
    approved: byStatus.Approved || 0,
    disbursed: byStatus.Disbursed || 0,
    rejected: byStatus.Rejected || 0,
    totalCommission
  });
});

export default router;
