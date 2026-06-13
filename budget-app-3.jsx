import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

const CATEGORIES = [
  { id: "housing",       label: "سكن",        emoji: "🏠", color: "#6366f1" },
  { id: "food",          label: "طعام",        emoji: "🍽️", color: "#f59e0b" },
  { id: "transport",     label: "مواصلات",     emoji: "🚗", color: "#3b82f6" },
  { id: "health",        label: "صحة",         emoji: "💊", color: "#ec4899" },
  { id: "bills",         label: "فواتير",      emoji: "⚡", color: "#f97316" },
  { id: "education",     label: "تعليم",       emoji: "📚", color: "#8b5cf6" },
  { id: "entertainment", label: "ترفيه",       emoji: "🎮", color: "#14b8a6" },
  { id: "clothing",      label: "ملابس",       emoji: "👗", color: "#a855f7" },
  { id: "savings",       label: "ادخار",       emoji: "💰", color: "#22c55e" },
  { id: "other",         label: "أخرى",        emoji: "📋", color: "#64748b" },
];

const fmt = (n) => Number(n).toLocaleString("ar-SA");

export default function BudgetApp() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [transactions, setTransactions] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("home"); // home | add | list
  const [tab, setTab] = useState("all");
  const [form, setForm] = useState({ type: "expense", desc: "", amount: "", category: "food" });
  const [deleteId, setDeleteId] = useState(null);

  const key = `budget_v1_${year}_${month}`;

  useEffect(() => {
    setLoaded(false);
    (async () => {
      try {
        const r = await window.storage.get(key);
        setTransactions(r ? JSON.parse(r.value) : []);
      } catch { setTransactions([]); }
      setLoaded(true);
    })();
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    window.storage.set(key, JSON.stringify(transactions)).catch(() => {});
  }, [transactions, loaded, key]);

  const income  = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const pct = income > 0 ? Math.min((expense / income) * 100, 100) : 0;
  const R = 58, C = 2 * Math.PI * R;
  const arc = C - (C * pct) / 100;

  const chartData = CATEGORIES
    .map(c => ({ ...c, value: transactions.filter(t => t.type === "expense" && t.category === c.id).reduce((s, t) => s + t.amount, 0) }))
    .filter(d => d.value > 0);

  const filtered = transactions.filter(t => tab === "all" || t.type === tab);

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y-1); } else setMonth(m => m-1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y+1); } else setMonth(m => m+1); };

  const addTx = () => {
    if (!form.desc.trim() || !form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) return;
    const tx = {
      id: Date.now(),
      type: form.type,
      desc: form.desc.trim(),
      amount: parseFloat(form.amount),
      category: form.type === "expense" ? form.category : null,
      date: new Date().toLocaleDateString("ar-SA"),
    };
    setTransactions(p => [tx, ...p]);
    setForm({ type: "expense", desc: "", amount: "", category: "food" });
    setView("home");
  };

  const deleteTx = (id) => {
    setTransactions(p => p.filter(t => t.id !== id));
    setDeleteId(null);
  };

  const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES[9];

  const inputStyle = {
    width: "100%", background: "#0a0f1a", border: "1px solid #1e293b",
    borderRadius: 14, padding: "14px 16px", color: "#e2e8f0",
    fontSize: 15, outline: "none", direction: "rtl",
    fontFamily: "'Cairo', sans-serif", marginBottom: 12,
  };

  return (
    <div style={{ fontFamily: "'Cairo', sans-serif", direction: "rtl", background: "#060a12", minHeight: "100vh", color: "#e2e8f0", maxWidth: 480, margin: "0 auto", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        button { cursor: pointer; font-family: 'Cairo', sans-serif; }
        input, select { font-family: 'Cairo', sans-serif; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 4px; }
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
      `}</style>

      {/* ── HOME ── */}
      {view === "home" && (
        <div style={{ paddingBottom: 90 }}>
          {/* Header */}
          <div style={{ background: "linear-gradient(180deg,#0c1424 0%,#060a12 100%)", padding: "24px 20px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h1 style={{ fontSize: 22, fontWeight: 900, color: "#f1f5f9", letterSpacing: -0.5 }}>ميزانيتي 💼</h1>
              <button onClick={() => { setTab("all"); setView("list"); }} style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, padding: "7px 14px", fontSize: 12, color: "#94a3b8" }}>
                كل العمليات
              </button>
            </div>

            {/* Month nav */}
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 20, marginBottom: 28 }}>
              <button onClick={nextMonth} style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 8, width: 32, height: 32, color: "#64748b", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#cbd5e1", minWidth: 130, textAlign: "center" }}>{MONTHS[month]} {year}</span>
              <button onClick={prevMonth} style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 8, width: 32, height: 32, color: "#64748b", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
            </div>

            {/* Ring gauge */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28 }}>
              <div style={{ position: "relative", width: 150, height: 150 }}>
                <svg width="150" height="150" viewBox="0 0 150 150" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="75" cy="75" r={R} fill="none" stroke="#1e293b" strokeWidth="10"/>
                  <circle cx="75" cy="75" r={R} fill="none"
                    stroke={pct < 70 ? "#22c55e" : pct < 90 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="10"
                    strokeDasharray={C}
                    strokeDashoffset={arc}
                    strokeLinecap="round"
                    style={{ transition: "all 0.7s cubic-bezier(.4,0,.2,1)" }}
                  />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 10, color: "#475569", fontWeight: 600 }}>الرصيد</span>
                  <span style={{ fontSize: balance < 0 ? 18 : 22, fontWeight: 900, color: balance >= 0 ? "#22c55e" : "#ef4444", lineHeight: 1.1, marginTop: 2 }}>
                    {fmt(Math.abs(balance))}
                  </span>
                  <span style={{ fontSize: 11, color: "#334155" }}>ر.س</span>
                  {income > 0 && <span style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{Math.round(pct)}% مُنفق</span>}
                </div>
              </div>
            </div>
          </div>

          <div style={{ padding: "0 16px" }}>
            {/* Summary cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
              <div style={{ background: "#071410", border: "1px solid #14532d44", borderRadius: 16, padding: "16px 14px" }}>
                <div style={{ fontSize: 11, color: "#4ade80", fontWeight: 700, marginBottom: 6 }}>↓ إجمالي الدخل</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#22c55e" }}>{fmt(income)}</div>
                <div style={{ fontSize: 11, color: "#166534", marginTop: 2 }}>ريال سعودي</div>
              </div>
              <div style={{ background: "#150709", border: "1px solid #7f1d1d44", borderRadius: 16, padding: "16px 14px" }}>
                <div style={{ fontSize: 11, color: "#f87171", fontWeight: 700, marginBottom: 6 }}>↑ إجمالي المصاريف</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#ef4444" }}>{fmt(expense)}</div>
                <div style={{ fontSize: 11, color: "#7f1d1d", marginTop: 2 }}>ريال سعودي</div>
              </div>
            </div>

            {/* Chart */}
            {chartData.length > 0 && (
              <div style={{ background: "#0a0f1a", border: "1px solid #1e293b", borderRadius: 18, padding: "18px 16px", marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#64748b", marginBottom: 14 }}>توزيع المصاريف</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 110, height: 110, flexShrink: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={chartData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value" paddingAngle={3}>
                          {chartData.map((e, i) => <Cell key={i} fill={e.color}/>)}
                        </Pie>
                        <Tooltip formatter={(v) => `${fmt(v)} ر.س`} contentStyle={{ background: "#0d1525", border: "1px solid #1e293b", borderRadius: 8, fontFamily: "Cairo", fontSize: 12, direction: "rtl" }}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
                    {chartData.slice(0, 5).map((d, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, display: "inline-block", flexShrink: 0 }}/>
                          <span style={{ fontSize: 12, color: "#94a3b8" }}>{d.emoji} {d.label}</span>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0" }}>{fmt(d.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Recent transactions */}
            {transactions.length > 0 && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>آخر العمليات</span>
                  <button onClick={() => setView("list")} style={{ background: "none", border: "none", fontSize: 12, color: "#6366f1" }}>عرض الكل</button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {transactions.slice(0, 5).map(t => {
                    const cat = t.category ? getCat(t.category) : null;
                    return (
                      <div key={t.id} style={{ background: "#0a0f1a", border: "1px solid #1e293b", borderRadius: 14, padding: "13px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                          <div style={{ width: 40, height: 40, borderRadius: 12, background: t.type === "income" ? "#071410" : "#150709", border: `1px solid ${t.type === "income" ? "#14532d44" : "#7f1d1d44"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                            {t.type === "income" ? "💵" : cat?.emoji}
                          </div>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{t.desc}</div>
                            <div style={{ fontSize: 11, color: "#334155", marginTop: 2 }}>{t.type === "income" ? "دخل" : cat?.label} · {t.date}</div>
                          </div>
                        </div>
                        <span style={{ fontSize: 15, fontWeight: 800, color: t.type === "income" ? "#22c55e" : "#ef4444" }}>
                          {t.type === "income" ? "+" : "-"}{fmt(t.amount)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {transactions.length === 0 && (
              <div style={{ textAlign: "center", padding: "50px 0", color: "#1e293b" }}>
                <div style={{ fontSize: 52, marginBottom: 12 }}>📊</div>
                <div style={{ fontSize: 15, color: "#334155" }}>لا توجد عمليات هذا الشهر</div>
                <div style={{ fontSize: 13, color: "#1e293b", marginTop: 6 }}>اضغط + لإضافة دخل أو مصروف</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── LIST ── */}
      {view === "list" && (
        <div style={{ padding: "24px 16px 100px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={() => setView("home")} style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, padding: "8px 14px", color: "#94a3b8", fontSize: 13 }}>← رجوع</button>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#f1f5f9" }}>كل العمليات</h2>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 6, marginBottom: 16, background: "#0a0f1a", borderRadius: 13, padding: 4 }}>
            {[["all","الكل"],["income","الدخل"],["expense","المصاريف"]].map(([v,l]) => (
              <button key={v} onClick={() => setTab(v)} style={{
                flex: 1, padding: "9px 0", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700,
                background: tab === v ? (v === "income" ? "#071410" : v === "expense" ? "#150709" : "#111827") : "none",
                color: tab === v ? (v === "income" ? "#4ade80" : v === "expense" ? "#f87171" : "#f1f5f9") : "#475569",
                transition: "all 0.2s",
              }}>{l}</button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "50px 0", color: "#334155" }}>
              <div style={{ fontSize: 40 }}>📂</div>
              <div style={{ marginTop: 10, fontSize: 14 }}>لا توجد عمليات</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filtered.map(t => {
                const cat = t.category ? getCat(t.category) : null;
                return (
                  <div key={t.id} style={{ background: "#0a0f1a", border: "1px solid #1e293b", borderRadius: 14, padding: "13px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                      <div style={{ width: 42, height: 42, borderRadius: 12, background: t.type === "income" ? "#071410" : "#150709", border: `1px solid ${t.type === "income" ? "#14532d44" : "#7f1d1d44"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19 }}>
                        {t.type === "income" ? "💵" : cat?.emoji}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{t.desc}</div>
                        <div style={{ fontSize: 11, color: "#334155", marginTop: 2 }}>{t.type === "income" ? "دخل" : cat?.label} · {t.date}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 800, color: t.type === "income" ? "#22c55e" : "#ef4444" }}>
                        {t.type === "income" ? "+" : "-"}{fmt(t.amount)}
                      </span>
                      <button onClick={() => setDeleteId(t.id)} style={{ background: "#150709", border: "1px solid #7f1d1d33", borderRadius: 8, width: 30, height: 30, color: "#7f1d1d", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── ADD FORM ── */}
      {view === "add" && (
        <div style={{ padding: "24px 16px 100px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <button onClick={() => setView("home")} style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, padding: "8px 14px", color: "#94a3b8", fontSize: 13 }}>← رجوع</button>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#f1f5f9" }}>إضافة عملية</h2>
          </div>

          {/* Type toggle */}
          <div style={{ display: "flex", gap: 6, marginBottom: 20, background: "#0a0f1a", borderRadius: 13, padding: 4 }}>
            <button onClick={() => setForm(f => ({...f, type: "expense"}))} style={{
              flex: 1, padding: "12px 0", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700,
              background: form.type === "expense" ? "#150709" : "none",
              color: form.type === "expense" ? "#f87171" : "#475569", transition: "all 0.2s",
            }}>↑ مصروف</button>
            <button onClick={() => setForm(f => ({...f, type: "income"}))} style={{
              flex: 1, padding: "12px 0", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700,
              background: form.type === "income" ? "#071410" : "none",
              color: form.type === "income" ? "#4ade80" : "#475569", transition: "all 0.2s",
            }}>↓ دخل</button>
          </div>

          {/* Description */}
          <div style={{ fontSize: 12, color: "#475569", fontWeight: 600, marginBottom: 6, paddingRight: 4 }}>الوصف</div>
          <input
            placeholder={form.type === "income" ? "مثال: راتب، عمولة، إيجار..." : "مثال: فاتورة كهرباء، بنزين..."}
            value={form.desc}
            onChange={e => setForm(f => ({...f, desc: e.target.value}))}
            style={inputStyle}
          />

          {/* Amount */}
          <div style={{ fontSize: 12, color: "#475569", fontWeight: 600, marginBottom: 6, paddingRight: 4 }}>المبلغ (ر.س)</div>
          <input
            type="number"
            placeholder="0"
            value={form.amount}
            onChange={e => setForm(f => ({...f, amount: e.target.value}))}
            style={inputStyle}
          />

          {/* Category (expense only) */}
          {form.type === "expense" && (
            <>
              <div style={{ fontSize: 12, color: "#475569", fontWeight: 600, marginBottom: 10, paddingRight: 4 }}>التصنيف</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8, marginBottom: 24 }}>
                {CATEGORIES.map(cat => (
                  <button key={cat.id} onClick={() => setForm(f => ({...f, category: cat.id}))} style={{
                    background: form.category === cat.id ? cat.color + "22" : "#0a0f1a",
                    border: `2px solid ${form.category === cat.id ? cat.color : "#1e293b"}`,
                    borderRadius: 12, padding: "10px 4px", display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                    transition: "all 0.15s",
                  }}>
                    <span style={{ fontSize: 20 }}>{cat.emoji}</span>
                    <span style={{ fontSize: 9, color: form.category === cat.id ? cat.color : "#475569", fontFamily: "'Cairo',sans-serif", fontWeight: 600 }}>{cat.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          <button onClick={addTx} style={{
            width: "100%", padding: "16px 0", border: "none", borderRadius: 14, fontSize: 16, fontWeight: 800,
            background: form.type === "income"
              ? "linear-gradient(135deg,#16a34a,#22c55e)"
              : "linear-gradient(135deg,#dc2626,#ef4444)",
            color: "white",
            boxShadow: form.type === "income" ? "0 4px 20px #22c55e33" : "0 4px 20px #ef444433",
            opacity: (!form.desc.trim() || !form.amount || Number(form.amount) <= 0) ? 0.4 : 1,
            transition: "all 0.2s",
          }}>
            حفظ العملية ✓
          </button>
        </div>
      )}

      {/* FAB */}
      {view !== "add" && (
        <button onClick={() => setView("add")} style={{
          position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
          background: "linear-gradient(135deg,#4f46e5,#6366f1)",
          color: "white", border: "none", borderRadius: 50,
          width: 58, height: 58, fontSize: 30,
          boxShadow: "0 6px 28px #6366f155",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "transform 0.15s", zIndex: 50,
        }}>+</button>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "0 24px" }}>
          <div style={{ background: "#0d1525", border: "1px solid #1e293b", borderRadius: 20, padding: "28px 24px", width: "100%", maxWidth: 320, textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>حذف العملية؟</div>
            <div style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>لا يمكن التراجع عن هذا الإجراء</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setDeleteId(null)} style={{ flex: 1, padding: "12px 0", background: "#111827", border: "1px solid #1e293b", borderRadius: 12, color: "#94a3b8", fontSize: 14, fontWeight: 600 }}>إلغاء</button>
              <button onClick={() => deleteTx(deleteId)} style={{ flex: 1, padding: "12px 0", background: "#dc2626", border: "none", borderRadius: 12, color: "white", fontSize: 14, fontWeight: 700 }}>حذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
