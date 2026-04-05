import { useState, useEffect, createContext, useContext } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { FaWallet, FaArrowUp, FaArrowDown } from "react-icons/fa";

const AppContext = createContext();

const mockData = [
  { id: 1, date: "2026-04-01", amount: 5000, category: "Salary", type: "Income" },
  { id: 2, date: "2026-04-02", amount: 1200, category: "Food", type: "Expense" },
  { id: 3, date: "2026-04-03", amount: 800, category: "Transport", type: "Expense" },
  { id: 4, date: "2026-04-04", amount: 2000, category: "Freelance", type: "Income" },
];

const AppProvider = ({ children }) => {

  // ✅ FIXED: Safe transactions (line ~14 fix)
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("tx");
      return saved ? JSON.parse(saved) : mockData;
    } catch {
      return mockData;
    }
  });

  const [role, setRole] = useState("Viewer");
  const [search, setSearch] = useState("");

  // ✅ FIXED: Safe dark mode
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("theme") === "dark";
    } catch {
      return false;
    }
  });

  const [filterType, setFilterType] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");

  useEffect(() => {
    localStorage.setItem("tx", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <AppContext.Provider value={{ 
      transactions, setTransactions, 
      role, setRole, 
      search, setSearch,
      filterType, setFilterType,
      filterCategory, setFilterCategory,
      darkMode, setDarkMode 
    }}>
      {children}
    </AppContext.Provider>
  );
};

const useApp = () => useContext(AppContext);

const SummaryCards = () => {
  const { transactions } = useApp();

  const income = transactions.filter(t => t.type === "Income").reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.type === "Expense").reduce((a, b) => a + b.amount, 0);

  return (
  <div className="grid">
    <Card 
  title="Balance" 
  value={income - expense} 
  bg="#dbeafe" 
  icon={<FaWallet />} 
/>

<Card 
  title="Income" 
  value={income} 
  bg="#dcfce7" 
  icon={<FaArrowUp />} 
/>

<Card 
  title="Expenses" 
  value={expense} 
  bg="#f3e8ff" 
  icon={<FaArrowDown />} 
/>
  </div>
);
};

const Card = ({ title, value, bg, style, icon }) => (
  <div className="card" style={{ background: bg, ...style }}>
    
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <span style={{ fontSize: "20px" }}>{icon}</span>
      <h2>{title}</h2>
    </div>

    <p style={{ marginTop: "10px", fontSize: "18px", fontWeight: "bold" }}>
      ₹{value}
    </p>

  </div>
);

const Charts = () => {
  const { transactions } = useApp();

  const barData = transactions.map(t => ({
    date: t.date,
    amount: t.amount
  }));

  const categoryData = Object.values(
    transactions.reduce((acc, t) => {
      acc[t.category] = acc[t.category] || { name: t.category, value: 0 };
      acc[t.category].value += t.amount;
      return acc;
    }, {})
  );

  const COLORS = [
    "#3b82f6",
    "#22c55e",
    "#a855f7",
    "#f59e0b",
    "#ef4444",
    "#14b8a6"
  ];

  return (
    <div className="grid">

      {/* 📊 Balance Trend */}
      <div 
        className="card"
        style={{
          background: "#e0f2fe",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px"
        }}
      >
        <h2 style={{ marginBottom: "15px" }}>Balance Trend</h2>

        <ResponsiveContainer width="90%" height={220}>
          <BarChart
            data={barData}
            style={{ background: "#e5e7eb", borderRadius: "10px", padding: "10px" }}
          >
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip contentStyle={{ backgroundColor: "#9ca3af", color: "#000" }} />
            <Bar dataKey="amount" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 🥧 Spending Breakdown */}
      <div 
        className="card"
        style={{
          background: "#fef3c7",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px"
        }}
      >
        <h2 style={{ marginBottom: "15px" }}>Spending Breakdown</h2>

        <ResponsiveContainer width="90%" height={220}>
          <PieChart
            style={{ background: "#e5e7eb", borderRadius: "10px", padding: "10px" }}
          >
            <Pie data={categoryData} dataKey="value" nameKey="name">
              {categoryData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: "#9ca3af", color: "#000" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
};

const Transactions = () => {
  const { transactions, role, search, setTransactions } = useApp();

  const filtered = transactions.filter(t =>
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id) => setTransactions(prev => prev.filter(t => t.id !== id));

  const handleEdit = (id) => {
  const tx = transactions.find(t => t.id === id);

  const amount = prompt("Enter amount:", tx.amount);
  const date = prompt("Enter date (YYYY-MM-DD):", tx.date);
  const category = prompt("Enter category:", tx.category);
  const type = prompt("Enter type (Income/Expense):", tx.type);

  if (!amount || !date || !category || !type) return;

  setTransactions(prev =>
    prev.map(t =>
      t.id === id
        ? {
            ...t,
            amount: Number(amount),
            date,
            category,
            type
          }
        : t
    )
  );
};

  return (
    <div className="card">
      <h2>Transactions</h2>
      {filtered.length === 0 ? (
        <p>No Data</p>
      ) : (
        filtered.map(t => (
          <div key={t.id} className="row">
            <span>{t.date}</span>
            <span>{t.category}</span>
            <span>₹{t.amount}</span>
            <span>{t.type}</span>
            {role === "Admin" && (
              <div>
                <button onClick={() => handleEdit(t.id)}>Edit</button>
                <button onClick={() => handleDelete(t.id)}>Delete</button>
              </div>
            )}
          </div>
        ))
      )}
      {role === "Admin" && <AddTransaction />}
    </div>
  );
};

const AddTransaction = () => {
  const { setTransactions } = useApp();

  const [form, setForm] = useState({
    amount: "",
    date: "",
    category: "",
    type: "Expense"
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = () => {
    if (!form.amount || !form.date || !form.category) {
      alert("Please fill all fields");
      return;
    }

    const newTx = {
      id: Date.now(),
      amount: Number(form.amount),
      date: form.date,
      category: form.category,
      type: form.type
    };

    setTransactions(prev => [...prev, newTx]);

    // reset form
    setForm({ amount: "", date: "", category: "", type: "Expense" });
  };

  return (
    <div style={{ marginTop: "15px", display: "flex", flexDirection: "column", gap: "10px" }}>
      
      <input name="amount" placeholder="Amount" value={form.amount} onChange={handleChange} />
      
      <input type="date" name="date" value={form.date} onChange={handleChange} />
      
      <input name="category" placeholder="Category (e.g. Food)" value={form.category} onChange={handleChange} />
      
      <select name="type" value={form.type} onChange={handleChange}>
        <option>Income</option>
        <option>Expense</option>
      </select>

      <button onClick={handleAdd}>Add Transaction</button>
    </div>
  );
};

const Insights = () => {
  const { transactions } = useApp();

  if (transactions.length === 0) {
    return (
      <div className="card">
        <h2>Insights</h2>
        <p>No data available</p>
      </div>
    );
  }

  const categoryTotals = transactions.filter(t => t.type === "Expense").reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const highestCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  const monthly = transactions.reduce((acc, t) => {
    const month = t.date.slice(0, 7);
    if (!acc[month]) acc[month] = { income: 0, expense: 0 };
    if (t.type === "Income") acc[month].income += t.amount;
    else acc[month].expense += t.amount;
    return acc;
  }, {});

  const latestMonth = Object.keys(monthly).sort().pop();
  const data = monthly[latestMonth];

  return (
    <div className="card">
      <h2>Insights</h2>
      <p>🔥 Highest Spending Category: <b>{highestCategory?.[0]}</b> (₹{highestCategory?.[1]})</p>
      <p>📅 {latestMonth} → Income: ₹{data?.income} | Expense: ₹{data?.expense}</p>
      <p>💡 {data?.expense > data?.income ? "You are spending more than earning!" : "Good job! You are saving money."}</p>
    </div>
  );
};

const Controls = () => {
  const { role, setRole, setSearch, darkMode, setDarkMode } = useApp();

  return (
    <div className="controls">
      <select value={role} onChange={e => setRole(e.target.value)}>
        <option>Viewer</option>
        <option>Admin</option>
      </select>
      <input placeholder="Search" onChange={e => setSearch(e.target.value)} />
      <button onClick={() => setDarkMode(!darkMode)}>{darkMode ? "Light" : "Dark"}</button>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

function MainApp() {
  const { darkMode } = useApp();

  return (
    <div className={darkMode ? "container dark" : "container"}>
      <style>{`
        body { margin: 0; font-family: 'Segoe UI', sans-serif; }
        .container { padding: 20px; background: #ffffff; min-height: 100vh; color: #000000; }
        .container * { color: #000000; }
        .container.dark { background: #000000; color: #ffffff; }
        .container.dark * { color: #ffffff; }
        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
        .card { background: #f9f9f9; padding: 18px; border-radius: 16px; box-shadow: 0 8px 20px rgba(0,0,0,0.08); border: 2px solid #000; margin-bottom: 10px; }
        .dark .card { border: 2px solid #fff; }
        .dark .card { background: #111111; color: #ffffff; }
        .row { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #ddd; padding: 10px 0; flex-wrap: wrap; }
        .dark .row { border-color: #333; }
        .controls { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
        input, select {
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #ccc;
  flex: 1;
  transition: all 0.2s ease;
}

input:focus, select:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 2px rgba(99,102,241,0.2);
}

.dark input, .dark select {
  background: #111;
  color: #fff;
  border-color: #444;
}
        button { padding: 8px 12px; background: #6366f1; color: white; border: none; border-radius: 8px; cursor: pointer; }
        @media (max-width: 768px) {
          .controls { flex-direction: column; }
          .row { flex-direction: column; align-items: flex-start; }
        }
      `}</style>

      <Controls />
      <SummaryCards />
      <Charts />
      <Transactions />
      <Insights />
    </div>
  );
}
