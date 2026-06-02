import React, { createContext, useContext, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ShieldCheck, Clock, Percent, Users, Briefcase, Home, Car,
  GraduationCap, BadgeIndianRupee, CreditCard, Menu, LogOut,
  Plus, Search, Trash2
} from "lucide-react";
import "./styles.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const AuthContext = createContext(null);

const loanTypes = [
  "Personal Loan", "Business Loan", "Home Loan", "Mortgage Loan",
  "Vehicle Loan", "Education Loan", "Gold Loan",
  "Credit Card Support", "Insurance / Financial Support"
];

function useAuth() {
  return useContext(AuthContext);
}

async function api(path, options = {}) {
  const token = localStorage.getItem("vfin_token");

  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("vfin_user") || "null")
  );

  const login = async (email, password) => {
    const data = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    localStorage.setItem("vfin_token", data.token);
    localStorage.setItem("vfin_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("vfin_token");
    localStorage.removeItem("vfin_user");
    setUser(null);
    window.location.hash = "";
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="header">
      <a className="brand" href="#"><span>V</span>-Fin</a>

      <button className="hamb" onClick={() => setOpen(!open)}>
        <Menu size={22} />
      </button>

      <nav className={open ? "show" : ""}>
        <a href="#loans">Loans</a>
        <a href="#how">How it works</a>
        <a href="#apply">Apply</a>
        <a href="#contact">Contact</a>

        {user ? (
          <>
            <a href="#dashboard">Dashboard</a>
            <button onClick={logout} className="btn ghost">Logout</button>
          </>
        ) : (
          <a className="btn ghost" href="#login">Login</a>
        )}

        <a className="btn primary" href="#apply">Apply Now</a>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div>
        <p className="pill">⭐ Your financial goals, our priority</p>
        <h1>Get the Right Loan For Your Need</h1>
        <p>
          V-Fin helps customers apply for loans and lets agents/admins track
          leads, status, approval and commission from one dashboard.
        </p>

        <div className="heroBtns">
          <a href="#apply" className="btn primary big">Apply Now</a>
          <a href="#loans" className="btn ghost big">Explore Loans</a>
        </div>

        <div className="trust">
          <span><Percent /> Low Interest</span>
          <span><Clock /> Quick Approval</span>
          <span><ShieldCheck /> Secure Process</span>
        </div>
      </div>

      <div className="heroCard">
        <div className="avatar">₹</div>
        <h3>Loan Eligibility</h3>
        <p>Personal • Home • Business • Vehicle • Education</p>
        <strong>Lead saved directly to dashboard</strong>
      </div>
    </section>
  );
}

function Loans() {
  const icons = [
    Users, Briefcase, Home, Home, Car, GraduationCap,
    BadgeIndianRupee, CreditCard, ShieldCheck
  ];

  return (
    <section id="loans" className="section">
      <h2>Types of Loans & Financial Support</h2>

      <div className="grid loans">
        {loanTypes.map((loan, index) => {
          const Icon = icons[index];

          return (
            <article className="card" key={loan}>
              <Icon />
              <h3>{loan}</h3>
              <p>
                {loan.includes("Business")
                  ? "Grow your business with easy finance."
                  : loan.includes("Home")
                  ? "Buy your dream home with flexible repayment."
                  : loan.includes("Vehicle")
                  ? "Finance your new or used car quickly."
                  : loan.includes("Education")
                  ? "Secure education funding support."
                  : "Fast financial support with simple process."}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function How() {
  return (
    <section id="how" className="section alt">
      <h2>How V-Fin Works</h2>

      <div className="steps">
        <div>
          <b>1</b>
          <h3>Choose Loan & Fill Form</h3>
          <p>Customer submits details and loan requirement.</p>
        </div>

        <div>
          <b>2</b>
          <h3>Upload Documents</h3>
          <p>Document URL or file link can be added securely.</p>
        </div>

        <div>
          <b>3</b>
          <h3>Verification & Review</h3>
          <p>Admin verifies and assigns the lead.</p>
        </div>

        <div>
          <b>4</b>
          <h3>Approval & Disbursal</h3>
          <p>Status and commission update in admin dashboard.</p>
        </div>
      </div>
    </section>
  );
}

function ApplyForm() {
  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    email: "",
    city: "",
    loanType: "Personal Loan",
    requiredAmount: "",
    employmentType: "Salaried",
    monthlyIncome: "",
    panNumber: "",
    aadhaarNumber: "",
    documentUrl: "",
    agentCode: ""
  });

  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMsg("Submitting...");

    try {
      await api("/leads/public", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          requiredAmount: Number(form.requiredAmount),
          monthlyIncome: Number(form.monthlyIncome || 0)
        })
      });

      setMsg("Lead submitted successfully. Our team will contact you.");

      setForm({
        ...form,
        customerName: "",
        mobile: "",
        email: "",
        requiredAmount: "",
        monthlyIncome: ""
      });
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <section id="apply" className="section">
      <h2>Apply for Loan</h2>

      <form className="form" onSubmit={submit}>
        {[
          "customerName", "mobile", "email", "city", "requiredAmount",
          "monthlyIncome", "panNumber", "aadhaarNumber",
          "documentUrl", "agentCode"
        ].map((key) => (
          <label key={key}>
            {key.replace(/([A-Z])/g, " $1")}
            <input
              required={["customerName", "mobile", "requiredAmount"].includes(key)}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              placeholder={`Enter ${key.replace(/([A-Z])/g, " $1").toLowerCase()}`}
            />
          </label>
        ))}

        <label>
          Loan Type
          <select
            value={form.loanType}
            onChange={(e) => setForm({ ...form, loanType: e.target.value })}
          >
            {loanTypes.map((loan) => (
              <option key={loan}>{loan}</option>
            ))}
          </select>
        </label>

        <label>
          Employment Type
          <select
            value={form.employmentType}
            onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
          >
            <option>Salaried</option>
            <option>Business</option>
            <option>Self-employed</option>
            <option>Student</option>
          </select>
        </label>

        <button className="btn primary" type="submit">
          Submit Enquiry
        </button>

        {msg && <p className="message">{msg}</p>}
      </form>
    </section>
  );
}

function Landing() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Loans />
        <How />
        <ApplyForm />

        <section id="contact" className="cta">
          <h2>V-Fin Dashboard Ready</h2>
          <p>Admin and agent can track leads, status, commission and reports.</p>
          <a className="btn primary big" href="#login">Open Dashboard</a>
        </section>
      </main>

      <footer>© 2026 V-Fin. Loans & Financial Support Made Simple.</footer>
    </>
  );
}

function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@vfin.in");
  const [password, setPassword] = useState("Admin@123");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    try {
      await login(email, password);
      window.location.hash = "dashboard";
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <>
      <Header />

      <section className="login">
        <form onSubmit={submit} className="loginBox">
          <h1>Login to V-Fin</h1>

          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
          />

          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            type="password"
          />

          <button className="btn primary">Login</button>

          {err && <p className="error">{err}</p>}

          <small>
            Admin: admin@vfin.in / Admin@123
            <br />
            Agent: agent@vfin.in / Agent@123
          </small>
        </form>
      </section>
    </>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : "";

    const [leadData, statData] = await Promise.all([
      api("/leads" + qs),
      api("/stats/summary")
    ]);

    setLeads(leadData.leads || []);
    setStats(statData || {});
  };

  useEffect(() => {
    if (!user) {
      window.location.hash = "login";
    } else {
      load().catch((e) => setMsg(e.message));
    }
  }, [user]);

  const update = async (id, status) => {
    await api(`/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });

    load();
  };

  const del = async (id) => {
    if (confirm("Delete lead?")) {
      await api(`/leads/${id}`, { method: "DELETE" });
      load();
    }
  };

  if (!user) return null;

  const isAdmin = user.role === "admin";

  const filteredStats = [
    ["Total Leads", stats.totalLeads],
    ["New Leads", stats.newLeads],
    ["Approved", stats.approved],
    ["Disbursed", stats.disbursed]
  ];

  if (isAdmin) {
    filteredStats.push([
      "Commission",
      `₹${Number(stats.totalCommission || 0).toLocaleString("en-IN")}`
    ]);
  }

  const LeadsTable = () => (
    <>
      <div className="tableHead">
        <h2>{activeTab === "leads" ? "All Leads" : "Leads Overview"}</h2>

        <div>
          <Search size={16} />
          <input
            placeholder="Search lead/name/mobile"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
          <button onClick={load}>Filter</button>
        </div>
      </div>

      {msg && <p>{msg}</p>}

      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Lead ID</th>
              <th>Customer</th>
              <th>Mobile</th>
              <th>Loan</th>
              <th>Amount</th>
              <th>City</th>
              <th>Agent</th>
              <th>Status</th>
              {isAdmin && <th>Commission</th>}
              {isAdmin && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {leads.map((lead) => (
              <tr key={lead._id}>
                <td>{lead.leadId}</td>
                <td>{lead.customerName}</td>
                <td>{lead.mobile}</td>
                <td>{lead.loanType}</td>
                <td>₹{Number(lead.requiredAmount).toLocaleString("en-IN")}</td>
                <td>{lead.city}</td>
                <td>{lead.agent?.name || lead.agentCode || "-"}</td>

                <td>
                  {isAdmin ? (
                    <select
                      value={lead.status}
                      onChange={(e) => update(lead._id, e.target.value)}
                    >
                      {["New", "Follow-up", "Approved", "Rejected", "Disbursed"].map(
                        (status) => (
                          <option key={status}>{status}</option>
                        )
                      )}
                    </select>
                  ) : (
                    <span className={`badge ${lead.status}`}>{lead.status}</span>
                  )}
                </td>

                {isAdmin && (
                  <td>
                    ₹{Number(lead.commissionAmount || 0).toLocaleString("en-IN")}
                  </td>
                )}

                {isAdmin && (
                  <td>
                    <button className="icon" onClick={() => del(lead._id)}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  return (
    <div className="dash">
      <aside>
        <h2>V-Fin</h2>

        <button
          className={activeTab === "dashboard" ? "active" : ""}
          onClick={() => setActiveTab("dashboard")}
        >
          Dashboard
        </button>

        <button
          className={activeTab === "leads" ? "active" : ""}
          onClick={() => setActiveTab("leads")}
        >
          Leads
        </button>

        {isAdmin && (
          <button
            className={activeTab === "commission" ? "active" : ""}
            onClick={() => setActiveTab("commission")}
          >
            Commission
          </button>
        )}

        <button
          className={activeTab === "reports" ? "active" : ""}
          onClick={() => setActiveTab("reports")}
        >
          Reports
        </button>

        <button onClick={logout}>
          <LogOut size={16} /> Logout
        </button>
      </aside>

      <main>
        <div className="top">
          <div>
            <h1>{isAdmin ? "Admin" : "Agent"} Dashboard</h1>
            <p>
              {user.name} {user.agentCode ? `• ${user.agentCode}` : ""}
            </p>
          </div>

          <a className="btn primary" href="#apply">
            <Plus size={16} /> Add Lead
          </a>
        </div>

        {activeTab === "dashboard" && (
          <>
            <div className="statGrid">
              {filteredStats.map(([title, value]) => (
                <div className="stat" key={title}>
                  <span>{title}</span>
                  <strong>{value || 0}</strong>
                </div>
              ))}
            </div>

            <LeadsTable />
          </>
        )}

        {activeTab === "leads" && <LeadsTable />}

        {activeTab === "commission" && isAdmin && (
          <div className="tableWrap">
            <h2>Commission Management</h2>
            <p>Only admin can view commission details.</p>

            <table>
              <thead>
                <tr>
                  <th>Lead ID</th>
                  <th>Customer</th>
                  <th>Loan Amount</th>
                  <th>Status</th>
                  <th>Commission %</th>
                  <th>Commission Amount</th>
                </tr>
              </thead>

              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td>{lead.leadId}</td>
                    <td>{lead.customerName}</td>
                    <td>₹{Number(lead.requiredAmount).toLocaleString("en-IN")}</td>
                    <td>{lead.status}</td>
                    <td>{lead.commissionPercent || 0}%</td>
                    <td>
                      ₹{Number(lead.commissionAmount || 0).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "reports" && (
          <div className="tableWrap">
            <h2>Reports</h2>
            <p>Total Leads: {stats.totalLeads || 0}</p>
            <p>New Leads: {stats.newLeads || 0}</p>
            <p>Approved Leads: {stats.approved || 0}</p>
            <p>Disbursed Leads: {stats.disbursed || 0}</p>

            {isAdmin && (
              <p>
                Total Commission: ₹
                {Number(stats.totalCommission || 0).toLocaleString("en-IN")}
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  const [route, setRoute] = useState(
    location.hash.replace("#", "") || "home"
  );

  useEffect(() => {
    const handleRoute = () =>
      setRoute(location.hash.replace("#", "") || "home");

    addEventListener("hashchange", handleRoute);

    return () => removeEventListener("hashchange", handleRoute);
  }, []);

  return (
    <AuthProvider>
      {route === "login" ? (
        <Login />
      ) : route === "dashboard" ? (
        <Dashboard />
      ) : (
        <Landing />
      )}
    </AuthProvider>
  );
}

createRoot(document.getElementById("root")).render(<App />);