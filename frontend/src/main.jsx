import React, { createContext, useContext, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Banknote, ShieldCheck, Clock, Percent, Headphones, Users, Briefcase, Home, Car, GraduationCap, BadgeIndianRupee, CreditCard, CheckCircle, Menu, LogOut, Plus, Search, Trash2 } from 'lucide-react';
import './styles.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const AuthContext = createContext(null);
const loanTypes = ['Personal Loan','Business Loan','Home Loan','Mortgage Loan','Vehicle Loan','Education Loan','Gold Loan','Credit Card Support','Insurance / Financial Support'];

function useAuth(){ return useContext(AuthContext); }
async function api(path, options = {}){
  const token = localStorage.getItem('vfin_token');
  const res = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type':'application/json', ...(token ? { Authorization:`Bearer ${token}` } : {}), ...(options.headers || {}) }});
  const data = await res.json().catch(() => ({}));
  if(!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function AuthProvider({children}){
  const [user,setUser] = useState(JSON.parse(localStorage.getItem('vfin_user') || 'null'));
  const login = async(email,password)=>{ const data = await api('/auth/login',{method:'POST', body:JSON.stringify({email,password})}); localStorage.setItem('vfin_token',data.token); localStorage.setItem('vfin_user',JSON.stringify(data.user)); setUser(data.user); };
  const logout = ()=>{ localStorage.removeItem('vfin_token'); localStorage.removeItem('vfin_user'); setUser(null); window.location.hash = ''; };
  return <AuthContext.Provider value={{user,login,logout}}>{children}</AuthContext.Provider>;
}

function Header(){ const {user,logout}=useAuth(); const [open,setOpen]=useState(false); return <header className="header"><a className="brand" href="#"><span>V</span>-Fin</a><button className="hamb" onClick={()=>setOpen(!open)}><Menu size={22}/></button><nav className={open?'show':''}><a href="#loans">Loans</a><a href="#how">How it works</a><a href="#apply">Apply</a><a href="#contact">Contact</a>{user?<><a href="#dashboard">Dashboard</a><button onClick={logout} className="btn ghost">Logout</button></>:<a className="btn ghost" href="#login">Login</a>}<a className="btn primary" href="#apply">Apply Now</a></nav></header> }
function Hero(){ return <section className="hero"><div><p className="pill">⭐ Your financial goals, our priority</p><h1>Get the Right Loan For Your Need</h1><p>V-Fin helps customers apply for loans and lets agents/admins track leads, status, approval and commission from one dashboard.</p><div className="heroBtns"><a href="#apply" className="btn primary big">Apply Now</a><a href="#loans" className="btn ghost big">Explore Loans</a></div><div className="trust"><span><Percent/>Low Interest</span><span><Clock/>Quick Approval</span><span><ShieldCheck/>Secure Process</span></div></div><div className="heroCard"><div className="avatar">₹</div><h3>Loan Eligibility</h3><p>Personal • Home • Business • Vehicle • Education</p><strong>Lead saved directly to dashboard</strong></div></section> }
function Loans(){
  const loanData = [
    { title:'Personal Loan', icon:Users, text:'Quick loan support for medical needs, wedding, travel, education, emergencies, debt consolidation and personal financial requirements.' },
    { title:'Business Loan', icon:Briefcase, text:'Funding support for working capital, business expansion, machinery purchase, stock purchase, MSME needs and cash-flow support.' },
    { title:'Home Loan', icon:Home, text:'Loan assistance for buying a new home, constructing a house, home renovation, balance transfer and top-up loan requirements.' },
    { title:'Mortgage Loan', icon:Home, text:'Loan against residential, commercial or open property for business growth, personal needs or large financial requirements.' },
    { title:'Vehicle Loan', icon:Car, text:'Finance support for new cars, used cars, commercial vehicles and two-wheelers with quick eligibility guidance.' },
    { title:'Education Loan', icon:GraduationCap, text:'Loan guidance for higher studies, professional courses, overseas education, college fees and student financial support.' },
    { title:'Gold Loan', icon:BadgeIndianRupee, text:'Instant financial support against gold with simple documentation, quick processing and flexible repayment options.' },
    { title:'Credit Card Support', icon:CreditCard, text:'Assistance for new credit cards, limit enhancement, balance transfer, card eligibility and financial product guidance.' },
    { title:'Insurance / Financial Support', icon:ShieldCheck, text:'Support for insurance, family protection, future planning, financial advisory and secure money management options.' }
  ];

  return <section id="loans" className="section loansSection">
    <h2>Types of Loans & Financial Support</h2>
    <p className="sectionSub">Select the right loan category and submit your enquiry. V-Fin helps customers connect with suitable finance options and lets agents/admins track every lead from one dashboard.</p>
    <div className="grid loans">
      {loanData.map((loan)=>{ const Icon=loan.icon; return <article className="card loanCard" key={loan.title}>
        <div>
          <div className="loanIcon"><Icon/></div>
          <h3>{loan.title}</h3>
          <p>{loan.text}</p>
        </div>
        <a href="#apply" className="loanLink">Apply Now →</a>
      </article> })}
    </div>
  </section>
}
function How(){ return <section id="how" className="section alt"><h2>How V-Fin Works</h2><div className="steps"><div><b>1</b><h3>Choose Loan & Fill Form</h3><p>Customer submits details and loan requirement.</p></div><div><b>2</b><h3>Upload Documents</h3><p>Document URL or file link can be added securely.</p></div><div><b>3</b><h3>Verification & Review</h3><p>Admin verifies and assigns the lead.</p></div><div><b>4</b><h3>Approval & Disbursal</h3><p>Status and commission update in dashboard.</p></div></div></section> }
function ApplyForm(){ const [form,setForm]=useState({customerName:'',mobile:'',email:'',city:'',loanType:'Personal Loan',requiredAmount:'',employmentType:'Salaried',monthlyIncome:'',panNumber:'',aadhaarNumber:'',documentUrl:'',agentCode:''}); const [msg,setMsg]=useState(''); const submit=async(e)=>{e.preventDefault(); setMsg('Submitting...'); try{ await api('/leads/public',{method:'POST',body:JSON.stringify({...form,requiredAmount:Number(form.requiredAmount),monthlyIncome:Number(form.monthlyIncome||0)})}); setMsg('Lead submitted successfully. Our team will contact you.'); setForm({...form,customerName:'',mobile:'',email:'',requiredAmount:''}); }catch(err){setMsg(err.message)} }; return <section id="apply" className="section"><h2>Apply for Loan</h2><form className="form" onSubmit={submit}>{['customerName','mobile','email','city','requiredAmount','monthlyIncome','panNumber','aadhaarNumber','documentUrl','agentCode'].map(k=><label key={k}>{k.replace(/([A-Z])/g,' $1')}<input required={['customerName','mobile','requiredAmount'].includes(k)} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} placeholder={`Enter ${k.replace(/([A-Z])/g,' $1').toLowerCase()}`}/></label>)}<label>Loan Type<select value={form.loanType} onChange={e=>setForm({...form,loanType:e.target.value})}>{loanTypes.map(l=><option key={l}>{l}</option>)}</select></label><label>Employment Type<select value={form.employmentType} onChange={e=>setForm({...form,employmentType:e.target.value})}><option>Salaried</option><option>Business</option><option>Self-employed</option><option>Student</option></select></label><button className="btn primary" type="submit">Submit Enquiry</button>{msg&&<p className="message">{msg}</p>}</form></section> }
function Landing(){ return <><Header/><main><Hero/><Loans/><How/><ApplyForm/><section id="contact" className="cta"><h2>V-Fin Dashboard Ready</h2><p>Admin and agent can track leads, status, commission and reports.</p><a className="btn primary big" href="#login">Open Dashboard</a></section></main><footer>© 2026 V-Fin. Loans & Financial Support Made Simple.</footer></> }
function Login(){ const {login}=useAuth(); const [email,setEmail]=useState('admin@vfin.in'),[password,setPassword]=useState('Admin@123'),[err,setErr]=useState(''); const submit=async(e)=>{e.preventDefault(); try{await login(email,password); window.location.hash='dashboard'}catch(x){setErr(x.message)}}; return <><Header/><section className="login"><form onSubmit={submit} className="loginBox"><h1>Login to V-Fin</h1><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/><input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password"/><button className="btn primary">Login</button>{err&&<p className="error">{err}</p>}<small>Admin: admin@vfin.in / Admin@123<br/>Agent: agent@vfin.in / Agent@123</small></form></section></> }
function Dashboard(){ const {user,logout}=useAuth(); const [leads,setLeads]=useState([]),[stats,setStats]=useState({}),[search,setSearch]=useState(''),[msg,setMsg]=useState(''); const load=async()=>{ const qs=search?`?search=${encodeURIComponent(search)}`:''; const [l,s]=await Promise.all([api('/leads'+qs),api('/stats/summary')]); setLeads(l.leads); setStats(s);}; useEffect(()=>{ if(!user) window.location.hash='login'; else load().catch(e=>setMsg(e.message));},[user]); const update=async(id,status)=>{ await api(`/leads/${id}`,{method:'PATCH',body:JSON.stringify({status})}); load();}; const del=async(id)=>{ if(confirm('Delete lead?')){ await api(`/leads/${id}`,{method:'DELETE'}); load(); }}; if(!user) return null; return <div className="dash"><aside><h2>V-Fin</h2><a>Dashboard</a><a>Leads</a><a>Commission</a><a>Reports</a><button onClick={logout}><LogOut size={16}/> Logout</button></aside><main><div className="top"><div><h1>{user.role==='admin'?'Admin':'Agent'} Dashboard</h1><p>{user.name} {user.agentCode?`• ${user.agentCode}`:''}</p></div><a className="btn primary" href="#apply"><Plus size={16}/> Add Lead</a></div><div className="statGrid">{[['Total Leads',stats.totalLeads],['New Leads',stats.newLeads],['Approved',stats.approved],['Disbursed',stats.disbursed],['Commission',`₹${(stats.totalCommission||0).toLocaleString('en-IN')}`]].map(([a,b])=><div className="stat" key={a}><span>{a}</span><strong>{b||0}</strong></div>)}</div><div className="tableHead"><h2>Leads Overview</h2><div><Search size={16}/><input placeholder="Search lead/name/mobile" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()}/><button onClick={load}>Filter</button></div></div>{msg&&<p>{msg}</p>}<div className="tableWrap"><table><thead><tr><th>Lead ID</th><th>Customer</th><th>Mobile</th><th>Loan</th><th>Amount</th><th>City</th><th>Agent</th><th>Status</th><th>Commission</th>{user.role==='admin'&&<th>Action</th>}</tr></thead><tbody>{leads.map(l=><tr key={l._id}><td>{l.leadId}</td><td>{l.customerName}</td><td>{l.mobile}</td><td>{l.loanType}</td><td>₹{Number(l.requiredAmount).toLocaleString('en-IN')}</td><td>{l.city}</td><td>{l.agent?.name || l.agentCode || '-'}</td><td>{user.role==='admin'?<select value={l.status} onChange={e=>update(l._id,e.target.value)}>{['New','Follow-up','Approved','Rejected','Disbursed'].map(s=><option key={s}>{s}</option>)}</select>:<span className={`badge ${l.status}`}>{l.status}</span>}</td><td>₹{Number(l.commissionAmount||0).toLocaleString('en-IN')}</td>{user.role==='admin'&&<td><button className="icon" onClick={()=>del(l._id)}><Trash2 size={16}/></button></td>}</tr>)}</tbody></table></div></main></div> }
function App(){ const [route,setRoute]=useState(location.hash.replace('#','')||'home'); useEffect(()=>{const h=()=>setRoute(location.hash.replace('#','')||'home'); addEventListener('hashchange',h); return()=>removeEventListener('hashchange',h)},[]); return <AuthProvider>{route==='login'?<Login/>:route==='dashboard'?<Dashboard/>:<Landing/>}</AuthProvider> }

createRoot(document.getElementById('root')).render(<App />);
