import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  leadId: { type: String, unique: true, index: true },
  customerName: { type: String, required: true },
  mobile: { type: String, required: true },
  email: String,
  city: String,
  loanType: { type: String, required: true },
  requiredAmount: { type: Number, required: true },
  employmentType: String,
  monthlyIncome: Number,
  panNumber: String,
  aadhaarNumber: String,
  documentUrl: String,
  agentCode: String,
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['New', 'Follow-up', 'Approved', 'Rejected', 'Disbursed'], default: 'New' },
  commissionPercent: { type: Number, default: 1 },
  commissionAmount: { type: Number, default: 0 },
  notes: String
}, { timestamps: true });

leadSchema.pre('save', async function(next) {
  if (!this.leadId) this.leadId = `VF${Date.now().toString().slice(-7)}`;
  if (this.status === 'Disbursed') {
    this.commissionAmount = Math.round((this.requiredAmount * this.commissionPercent) / 100);
  }
  next();
});

export default mongoose.model('Lead', leadSchema);
