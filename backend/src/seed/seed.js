import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Lead from '../models/Lead.js';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
await User.deleteMany({});
await Lead.deleteMany({});

const admin = await User.create({ name: 'V-Fin Admin', email: 'admin@vfin.in', password: 'Admin@123', role: 'admin' });
const agent = await User.create({ name: 'Agent One', email: 'agent@vfin.in', password: 'Agent@123', role: 'agent', agentCode: 'AGT1234', phone: '9505718731' });

await Lead.create([
  { customerName: 'Rahul Sharma', mobile: '9876543210', email: 'rahul@example.com', city: 'Hyderabad', loanType: 'Personal Loan', requiredAmount: 500000, employmentType: 'Salaried', monthlyIncome: 45000, agentCode: 'AGT1234', agent: agent._id, status: 'New' },
  { customerName: 'Neha Verma', mobile: '9123456780', email: 'neha@example.com', city: 'Mumbai', loanType: 'Home Loan', requiredAmount: 2500000, employmentType: 'Salaried', monthlyIncome: 85000, agentCode: 'AGT1234', agent: agent._id, status: 'Follow-up' },
  { customerName: 'Amit Patel', mobile: '9988776655', email: 'amit@example.com', city: 'Ahmedabad', loanType: 'Business Loan', requiredAmount: 1000000, employmentType: 'Business', monthlyIncome: 120000, status: 'Approved' },
  { customerName: 'Pooja Singh', mobile: '8899776655', email: 'pooja@example.com', city: 'Lucknow', loanType: 'Vehicle Loan', requiredAmount: 750000, employmentType: 'Salaried', monthlyIncome: 60000, status: 'Disbursed', commissionPercent: 1, commissionAmount: 7500 }
]);
console.log('Seed completed', { admin: admin.email, agent: agent.email });
await mongoose.disconnect();
