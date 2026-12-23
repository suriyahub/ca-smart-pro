"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://rurcepldesqhaeobktmj.supabase.co",
  "sb_publishable_IdQXJgBEGbWJNiLwhC2LkQ_1mV2hzXk"
);

const modules = [
  { name: "Dashboard", icon: "🏠", desc: "Overview & reports", color: "#2563eb" },
  { name: "Clients", icon: "👥", desc: "Manage all clients", color: "#7c3aed" },
  { name: "GST", icon: "🧾", desc: "GSTR-1, 3B & reconciliation", color: "#059669" },
  { name: "Income Tax", icon: "💰", desc: "ITR, computation & advance tax", color: "#d97706" },
  { name: "TDS / TCS", icon: "📋", desc: "Deduction & return filing", color: "#dc2626" },
  { name: "Bookkeeping", icon: "📚", desc: "Ledger & bank reconciliation", color: "#0891b2" },
  { name: "Invoicing", icon: "🧾", desc: "GST invoice & billing", color: "#db2777" },
  { name: "Payroll", icon: "👨‍💼", desc: "Salary, PF & ESI", color: "#65a30d" },
  { name: "Articles Monitoring", icon: "🎓", desc: "CA & CMA students, stipend, leave", color: "#9333ea" },
  { name: "CA Certificate", icon: "🏅", desc: "Issue & download certificates", color: "#ea580c" },
  { name: "DSC Handling", icon: "🔐", desc: "Manage, renew & track DSCs", color: "#0f766e" },
  { name: "Audit & ROC", icon: "🔍", desc: "MCA compliance checklist", color: "#4f46e5" },
  { name: "Loan & EMI", icon: "🏦", desc: "EMI calculator & tracking", color: "#b45309" },
  { name: "AI Reader", icon: "🤖", desc: "Bill upload, auto read", color: "#0284c7" },
  { name: "Settings", icon: "⚙️", desc: "Office & user settings", color: "#475569" },
];
const returnTypes = ["GSTR-1","GSTR-3B","GSTR-4","GSTR-5","GSTR-6","GSTR-7","GSTR-8","GSTR-9","GSTR-9C","CMP-08","ITC-04","GSTR-2B"];
const years = ["2022-2023","2023-2024","2024-2025","2025-2026","2026-2027","2027-2028","2028-2029"];
const months = ["April","May","June","July","August","September","October","November","December","January","February","March","Annual"];

export default function Home() {
  const [tab, setTab] = useState("Dashboard");
  const [clients, setClients] = useState<any[]>([]);
  const [filings, setFilings] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [dscs, setDscs] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState(""); const [pan, setPan] = useState("");
  const [gst, setGst] = useState(""); const [cin, setCin] = useState("");
  const [address, setAddress] = useState(""); const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [gClient, setGClient] = useState(""); const [gType, setGType] = useState("GSTR-3B");
  const [gYear, setGYear] = useState("2025-2026"); const [gMonth, setGMonth] = useState("February");
  const [gDue, setGDue] = useState(""); const [gTaxable, setGTaxable] = useState("");
  const [gIgst, setGIgst] = useState(""); const [gCgst, setGCgst] = useState("");
  const [gSgst, setGSgst] = useState(""); const [gArn, setGArn] = useState("");
  const [gFiledDate, setGFiledDate] = useState(""); const [gItcBooks, setGItcBooks] = useState("");
  const [gItc2b, setGItc2b] = useState(""); const [gSearch, setGSearch] = useState("");
  const [dClient, setDClient] = useState(""); const [dYear, setDYear] = useState("");
  const [aType, setAType] = useState("CA"); const [aFilter, setAFilter] = useState("All");
  const [aName, setAName] = useState(""); const [aReg, setAReg] = useState("");
  const [aPrincipal, setAPrincipal] = useState(""); const [aLevel, setALevel] = useState("Inter");
  const [aStart, setAStart] = useState(""); const [aEnd, setAEnd] = useState("");
  const [aStipend, setAStipend] = useState(""); const [aLeaveTaken, setALeaveTaken] = useState("");
  const [aLeaveAllowed, setALeaveAllowed] = useState(""); const [aPhone, setAPhone] = useState("");
  const [aEmail, setAEmail] = useState(""); const [aSearch, setASearch] = useState("");
  const [dsClient, setDsClient] = useState(""); const [dsHolder, setDsHolder] = useState("");
  const [dsType, setDsType] = useState("Individual"); const [dsProvider, setDsProvider] = useState("eMudhra");
  const [dsSerial, setDsSerial] = useState(""); const [dsIssue, setDsIssue] = useState("");
  const [dsExpiry, setDsExpiry] = useState(""); const [dsPhone, setDsPhone] = useState("");
  const [dsEmail, setDsEmail] = useState(""); const [dsSearch, setDsSearch] = useState("");

  useEffect(() => {
    supabase.from("clients").select("*").then(({ data }) => data && setClients(data));
    supabase.from("gst_filings").select("*").order("created_at", { ascending: false }).then(({ data }) => data && setFilings(data));
    supabase.from("articles").select("*").order("created_at", { ascending: false }).then(({ data }) => data && setArticles(data));
    supabase.from("dscs").select("*").order("expiry_date", { ascending: true }).then(({ data }) => data && setDscs(data));
  }, []);

  const totalTaxInput = Number(gIgst || 0) + Number(gCgst || 0) + Number(gSgst || 0);
  const active = clients.filter(c => (c.status || "Active") === "Active").length;
  const gstPending = filings.filter(f => f.status === "Pending").length;
  const gstFiled = filings.filter(f => f.status === "Filed").length;
  const activeArticles = articles.filter(a => a.status === "Active");
  const caStudents = articles.filter(a => (a.student_type || "CA") === "CA");
  const cmaStudents = articles.filter(a => a.student_type === "CMA");
  const monthlyStipend = activeArticles.reduce((s, a) => s + Number(a.stipend || 0), 0);
  const s = search.toLowerCase();
  const filtered = clients.filter(c => (c.name || "").toLowerCase().includes(s) || (c.pan || "").toLowerCase().includes(s) || (c.gst || "").toLowerCase().includes(s) || (c.cin || "").toLowerCase().includes(s) || (c.phone || "").includes(s));
  const filteredFilings = filings.filter(f => (f.client_name || "").toLowerCase().includes(gSearch.toLowerCase()) || (f.return_type || "").toLowerCase().includes(gSearch.toLowerCase()) || (f.period || "").toLowerCase().includes(gSearch.toLowerCase()) || (f.arn || "").toLowerCase().includes(gSearch.toLowerCase()) || (f.status || "").toLowerCase().includes(gSearch.toLowerCase()));
  const filteredArticles = articles.filter(a => (aFilter === "All" || (a.student_type || "CA") === aFilter) && ((a.name || "").toLowerCase().includes(aSearch.toLowerCase()) || (a.reg_no || "").toLowerCase().includes(aSearch.toLowerCase()) || (a.principal || "").toLowerCase().includes(aSearch.toLowerCase()) || (a.level || "").toLowerCase().includes(aSearch.toLowerCase()) || (a.status || "").toLowerCase().includes(aSearch.toLowerCase())));
  const filteredDSCs = dscs.filter(d => (d.holder_name || "").toLowerCase().includes(dsSearch.toLowerCase()) || (d.client_name || "").toLowerCase().includes(dsSearch.toLowerCase()) || (d.serial_no || "").toLowerCase().includes(dsSearch.toLowerCase()) || (d.provider || "").toLowerCase().includes(dsSearch.toLowerCase()));
  const downloadRows = filings.filter(f => (!dClient || f.client_name === dClient) && (!dYear || (f.period || "").includes(dYear)));
  const taxOf = (f: any) => f ? Number(f.igst || 0) + Number(f.cgst || 0) + Number(f.sgst || 0) || Number(f.tax_amount || 0) : 0;
  const recon = Array.from(new Set(filings.map(f => `${f.client_name}|${f.period}`))).map(key => {
    const [client, period] = key.split("|");
    const g1 = filings.find(f => f.client_name === client && f.period === period && f.return_type === "GSTR-1");
    const g3 = filings.find(f => f.client_name === client && f.period === period && f.return_type === "GSTR-3B");
    const d = (k: string) => Number(g1?.[k] || 0) - Number(g3?.[k] || 0);
    const diffs = { taxable: d("taxable_value"), igst: d("igst"), cgst: d("cgst"), sgst: d("sgst") };
    return { client, period, g1, g3, diffs, matched: !!g1 && !!g3 && Object.values(diffs).every(v => v === 0) };
  });
  const itcRows = filings.filter(f => Number(f.itc_books || 0) > 0 || Number(f.itc_2b || 0) > 0);
  const current = modules.find(m => m.name === tab);
  const input = { display: "block", width: "100%", padding: 11, marginBottom: 10, borderRadius: 8, border: "1px solid #cbd5e1", boxSizing: "border-box" } as const;
  const btn = (bg: string) => ({ background: bg, color: "white", border: "none", padding: "10px 16px", borderRadius: 8, fontWeight: 700, cursor: "pointer" } as const);
  const card = { background: "white", borderRadius: 16, padding: 22, marginTop: 18 } as const;
  const label = { fontSize: 13, color: "#64748b" } as const;
  const money = (v: any) => "₹" + Math.round(Number(v || 0)).toLocaleString("en-IN");

  function dueAlert(f: any) {
    if (f.status === "Filed") return { text: "✅ Filed", bg: "#dcfce7", color: "#16a34a" };
    if (!f.due_date) return { text: "📅 Due Date Illa", bg: "#f1f5f9", color: "#64748b" };
    const days = Math.ceil((new Date(f.due_date).getTime() - Date.now()) / 86400000);
    if (days < 0) return { text: `🔴 Overdue ${Math.abs(days)} naal`, bg: "#fee2e2", color: "#dc2626" };
    if (days === 0) return { text: "🟠 Innaiku Due!", bg: "#ffedd5", color: "#ea580c" };
    if (days <= 3) return { text: `🟠 ${days} naal la Due`, bg: "#ffedd5", color: "#ea580c" };
    return { text: `🟢 ${days} naal iruku`, bg: "#dcfce7", color: "#16a34a" };
  }
  function lateFee(f: any) {
    if (!f.due_date) return null;
    const days = Math.floor(((f.filed_date ? new Date(f.filed_date) : new Date()).getTime() - new Date(f.due_date).getTime()) / 86400000);
    if (days <= 0) return { days: 0, fee: 0, interest: 0, total: 0 };
    const fee = days * (taxOf(f) > 0 ? 50 : 20);
    const interest = taxOf(f) * 0.18 * days / 365;
    return { days, fee, interest, total: fee + interest };
  }
  function articleProgress(a: any) {
    if (!a.start_date || !a.end_date) return { pct: 0, doneDays: 0, balanceDays: 0 };
    const total = Math.max(1, Math.round((new Date(a.end_date).getTime() - new Date(a.start_date).getTime()) / 86400000));
    const done = Math.min(total, Math.max(0, Math.round((Date.now() - new Date(a.start_date).getTime()) / 86400000)));
    return { pct: Math.round(done / total * 100), doneDays: done, balanceDays: Math.max(0, total - done) };
  }
  function dscAlert(d: any) {
    const days = Math.ceil((new Date(d.expiry_date).getTime() - Date.now()) / 86400000);
    if (days < 0) return { text: `🔴 Expired ${Math.abs(days)} naal munnadi`, bg: "#fee2e2", color: "#dc2626" };
    if (days <= 30) return { text: `🟠 ${days} naal la Expire!`, bg: "#ffedd5", color: "#ea580c" };
    return { text: `🟢 ${days} naal iruku`, bg: "#dcfce7", color: "#16a34a" };
  }
  function saveCSV(filename: string, head: string[], rows: any[][]) {
    const lines = [head, ...rows].map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
    const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
  }
  function downloadPDF(title: string, subtitle: string, head: string[], rows: any[][]) {
    const esc = (v: any) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const html = `<!DOCTYPE html><html><head><title>${esc(title)}</title><style>@page{size:A4 landscape;margin:12mm}body{font-family:Arial,sans-serif;color:#0f172a}h1{font-size:20px;margin:0}p{color:#64748b;font-size:12px}table{width:100%;border-collapse:collapse;font-size:10px}th{background:#0f172a;color:white;padding:7px 6px;text-align:left}td{padding:6px;border-bottom:1px solid #e2e8f0}tr.total td{font-weight:bold;background:#f1f5f9}</style></head><body><h1>${esc(title)}</h1><p>${esc(subtitle)}</p><table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr class="${r[0] === "TOTAL" ? "total" : ""}">${r.map(v => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table><p>Smart CA Pro | ${new Date().toLocaleDateString("en-IN")}</p><script>window.onload=function(){window.print()}<\/script></body></html>`;
    const w = window.open("", "_blank");
    if (!w) return alert("Popup block aayiduchu bro! Popup allow pannunga");
    w.document.write(html); w.document.close();
  }
  function gstData() {
    const head = ["Client Name","GSTIN","Return","Period","Taxable Value","IGST","CGST","SGST","Total Tax","ITC Books","ITC 2B","ITC Diff","Due Date","Filed Date","ARN","Status"];
    const rows: any[][] = downloadRows.map(f => [f.client_name, f.gstin || "", f.return_type, f.period || "", f.taxable_value || 0, f.igst || 0, f.cgst || 0, f.sgst || 0, taxOf(f), f.itc_books || 0, f.itc_2b || 0, Number(f.itc_books || 0) - Number(f.itc_2b || 0), f.due_date || "", f.filed_date || "", f.arn || "", f.status || ""]);
    const total = (k: string) => downloadRows.reduce((a, f) => a + Number(f[k] || 0), 0);
    rows.push(["TOTAL","","","", total("taxable_value"), total("igst"), total("cgst"), total("sgst"), downloadRows.reduce((a, f) => a + taxOf(f), 0), total("itc_books"), total("itc_2b"), total("itc_books") - total("itc_2b"), "","","",""]);
    return { head, rows };
  }
  function articlesData() {
    const head = ["Type","Name","Reg No","Principal","Level","Start","End","Days Done","Days Balance","Progress %","Stipend","Leave Allowed","Leave Taken","Leave Balance","Phone","Email","Status"];
    const rows = filteredArticles.map(a => { const p = articleProgress(a); return [a.student_type || "CA", a.name, a.reg_no || "", a.principal || "", a.level || "", a.start_date || "", a.end_date || "", p.doneDays, p.balanceDays, p.pct, a.stipend || 0, a.leave_allowed || 0, a.leave_taken || 0, Number(a.leave_allowed || 0) - Number(a.leave_taken || 0), a.phone || "", a.email || "", a.status || ""]; });
    return { head, rows };
  }
  function dscData() {
    return { head: ["Client","Holder","Type","Provider","Serial No","Issue Date","Expiry Date","Phone","Email"],
      rows: filteredDSCs.map(d => [d.client_name || "", d.holder_name, d.dsc_type, d.provider, d.serial_no || "", d.issue_date || "", d.expiry_date, d.phone || "", d.email || ""]) };
  }

  async function addClient() {
    if (!name) return alert("Name podu bro!");
    const { data, error } = await supabase.from("clients").insert([{ name, pan: pan.toUpperCase(), gst: gst.toUpperCase(), cin: cin.toUpperCase(), address, phone, email, status: "Active" }]).select();
    if (error) return alert(error.message);
    if (data) { setClients([...clients, ...data]); setName(""); setPan(""); setGst(""); setCin(""); setAddress(""); setPhone(""); setEmail(""); setShowForm(false); alert("Client Add Aayiduchu bro! 🔥"); }
  }
  async function addFiling() {
    if (!gClient) return alert("Client select pannu bro!");
    const client = clients.find(c => c.name === gClient);
    const { data, error } = await supabase.from("gst_filings").insert([{ client_name: gClient, gstin: client?.gst || "", return_type: gType, period: `${gMonth} ${gYear}`, due_date: gDue || null, status: gArn || gFiledDate ? "Filed" : "Pending", taxable_value: Number(gTaxable || 0), igst: Number(gIgst || 0), cgst: Number(gCgst || 0), sgst: Number(gSgst || 0), tax_amount: totalTaxInput, arn: gArn.toUpperCase(), filed_date: gFiledDate || null, itc_books: Number(gItcBooks || 0), itc_2b: Number(gItc2b || 0) }]).select();
    if (error) return alert(error.message);
    if (data) { setFilings([...data, ...filings]); setGDue(""); setGTaxable(""); setGIgst(""); setGCgst(""); setGSgst(""); setGArn(""); setGFiledDate(""); setGItcBooks(""); setGItc2b(""); alert("GST Filing Add Aayiduchu bro! 🔥"); }
  }
  async function addArticle() {
    if (!aName) return alert("Student name podu bro!");
    const { data, error } = await supabase.from("articles").insert([{ student_type: aType, name: aName, reg_no: aReg.toUpperCase(), principal: aPrincipal, level: aLevel, start_date: aStart || null, end_date: aEnd || null, stipend: Number(aStipend || 0), leave_taken: Number(aLeaveTaken || 0), leave_allowed: Number(aLeaveAllowed || 0), phone: aPhone, email: aEmail, status: "Active" }]).select();
    if (error) return alert(error.message);
    if (data) { setArticles([...data, ...articles]); setAName(""); setAReg(""); setAPrincipal(""); setAStart(""); setAEnd(""); setAStipend(""); setALeaveTaken(""); setALeaveAllowed(""); setAPhone(""); setAEmail(""); alert(`${aType} Student Add Aayiduchu bro! 🎓`); }
  }
  async function addDSC() {
    if (!dsHolder) return alert("Holder name podu bro!");
    if (!dsExpiry) return alert("Expiry date podu bro!");
    const { data, error } = await supabase.from("dscs").insert([{ client_name: dsClient, holder_name: dsHolder, dsc_type: dsType, provider: dsProvider, serial_no: dsSerial.toUpperCase(), issue_date: dsIssue || null, expiry_date: dsExpiry, phone: dsPhone, email: dsEmail, status: "Active" }]).select();
    if (error) return alert(error.message);
    if (data) { setDscs([...dscs, ...data]); setDsHolder(""); setDsSerial(""); setDsIssue(""); setDsExpiry(""); setDsPhone(""); setDsEmail(""); alert("DSC Add Aayiduchu bro! 🔐"); }
  }
  async function setArticleStatus(a: any, status: string) {
    const { error } = await supabase.from("articles").update({ status }).eq("id", a.id);
    if (error) return alert(error.message);
    setArticles(articles.map(x => x.id === a.id ? { ...x, status } : x));
  }
  async function addLeave(a: any) {
    const leave_taken = Number(a.leave_taken || 0) + 1;
    const { error } = await supabase.from("articles").update({ leave_taken }).eq("id", a.id);
    if (error) return alert(error.message);
    setArticles(articles.map(x => x.id === a.id ? { ...x, leave_taken } : x));
  }
  async function toggleStatus(f: any) {
    const status = f.status === "Filed" ? "Pending" : "Filed";
    const filed_date = status === "Filed" ? new Date().toISOString().slice(0, 10) : null;
    const { error } = await supabase.from("gst_filings").update({ status, filed_date }).eq("id", f.id);
    if (error) return alert(error.message);
    setFilings(filings.map(x => x.id === f.id ? { ...x, status, filed_date } : x));
  }
  async function deleteRow(table: string, id: any) {
    if (!confirm("Delete pannava bro?")) return;
    await supabase.from(table).delete().eq("id", id);
    if (table === "clients") setClients(clients.filter(c => c.id !== id));
    else if (table === "articles") setArticles(articles.filter(a => a.id !== id));
    else if (table === "dscs") setDscs(dscs.filter(d => d.id !== id));
    else setFilings(filings.filter(f => f.id !== id));
  }
  const stats = (items: { t: string; v: any }[]) => (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      {items.map(c => (
        <div key={c.t} style={{ flex: 1, minWidth: 140, background: "white", padding: 18, borderRadius: 16 }}>
          <div style={{ color: "#64748b", fontSize: 13 }}>{c.t}</div>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{c.v}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif", background: "#f1f5f9" }}>
      <div style={{ width: 250, background: "#0f172a", color: "white", padding: 18, position: "sticky", top: 0, height: "100vh", overflowY: "auto", boxSizing: "border-box" }}>
        <h2 style={{ margin: 0 }}>📊 Smart CA Pro</h2>
        <p style={{ color: "#94a3b8", fontSize: 13 }}>CA Office Management</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 22 }}>
          {modules.map(m => (
            <button key={m.name} onClick={() => setTab(m.name)} style={{ textAlign: "left", padding: "11px 13px", borderRadius: 10, border: "none", cursor: "pointer", color: "white", background: tab === m.name ? "#2563eb" : "transparent", fontWeight: tab === m.name ? 700 : 400 }}>
              {m.icon} {m.name}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, padding: 28, minWidth: 0 }}>
        <h1 style={{ margin: 0 }}>{current?.icon} {tab}</h1>
        <p style={{ color: "#64748b" }}>{current?.desc}</p>

        {tab === "Dashboard" && (
          <div>
            {stats([
              { t: "Total Clients", v: clients.length }, { t: "Active Clients", v: active },
              { t: "GST Pending", v: gstPending }, { t: "GST Filed", v: gstFiled },
              { t: "🔴 GST Overdue", v: filings.filter(f => dueAlert(f).text.includes("Overdue")).length },
              { t: "🎓 CA Students", v: caStudents.filter(a => a.status === "Active").length },
              { t: "🎓 CMA Students", v: cmaStudents.filter(a => a.status === "Active").length },
              { t: "🔐 DSC Expire Alert", v: dscs.filter(d => !dscAlert(d).text.includes("iruku")).length },
            ])}
            <h3 style={{ marginTop: 30 }}>All Modules</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 16 }}>
              {modules.slice(1).map(m => (
                <div key={m.name} onClick={() => setTab(m.name)} style={{ background: "white", padding: 20, borderRadius: 16, cursor: "pointer" }}>
                  <div style={{ fontSize: 32 }}>{m.icon}</div><b>{m.name}</b>
                  <p style={{ color: "#64748b", fontSize: 13 }}>{m.desc}</p>
                  <span style={{ color: m.color, fontWeight: 700, fontSize: 13 }}>Open →</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "Clients" && (
          <div style={card}>
            <input placeholder="🔍 Search Name / PAN / GSTIN / CIN / Phone" value={search} onChange={e => setSearch(e.target.value)} style={input} />
            <button onClick={() => setShowForm(!showForm)} style={btn("#16a34a")}>+ Add Client</button>
            {showForm && (
              <div style={{ background: "#f1f5f9", padding: 16, borderRadius: 12, marginTop: 16 }}>
                <input placeholder="1. Name *" value={name} onChange={e => setName(e.target.value)} style={input} />
                <input placeholder="2. PAN Number" value={pan} onChange={e => setPan(e.target.value)} style={input} />
                <input placeholder="3. GSTIN" value={gst} onChange={e => setGst(e.target.value)} style={input} />
                <input placeholder="4. CIN Number" value={cin} onChange={e => setCin(e.target.value)} style={input} />
                <textarea placeholder="5. Registered Address" value={address} onChange={e => setAddress(e.target.value)} style={{ ...input, minHeight: 70 }} />
                <input placeholder="6. Phone Number" value={phone} onChange={e => setPhone(e.target.value)} style={input} />
                <input placeholder="7. Mail ID" value={email} onChange={e => setEmail(e.target.value)} style={input} />
                <button onClick={addClient} style={btn("#2563eb")}>Save Client</button>
              </div>
            )}
            {filtered.map(c => (
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "16px 0", borderBottom: "1px solid #e2e8f0", flexWrap: "wrap" }}>
                <div style={{ fontSize: 14, lineHeight: 1.7 }}>
                  <b style={{ fontSize: 17 }}>{c.name}</b>
                  <div>PAN: <b>{c.pan || "-"}</b> | GSTIN: <b>{c.gst || "-"}</b> | CIN: <b>{c.cin || "-"}</b></div>
                  <div style={{ color: "#475569" }}>🏠 {c.address || "-"}</div>
                  <div style={{ color: "#475569" }}>📞 {c.phone || "-"} | ✉️ {c.email || "-"}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button onClick={() => { setDClient(c.name); setTab("GST"); }} style={btn("#2563eb")}>📥 GST Data</button>
                  <button onClick={() => deleteRow("clients", c.id)} style={btn("#ef4444")}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "GST" && (
          <div style={{ marginTop: 20 }}>
            {stats([{ t: "Total Filings", v: filings.length }, { t: "⏳ Pending", v: gstPending }, { t: "✅ Filed", v: gstFiled }, { t: "🔴 Overdue", v: filings.filter(f => dueAlert(f).text.includes("Overdue")).length }])}
            <div style={{ background: "#eff6ff", border: "2px solid #bfdbfe", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>📥 Company GST Data Download</h3>
              <label style={label}>Company / Client</label>
              <select value={dClient} onChange={e => setDClient(e.target.value)} style={input}>
                <option value="">Ella Client um</option>
                {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <label style={label}>Financial Year</label>
              <select value={dYear} onChange={e => setDYear(e.target.value)} style={input}>
                <option value="">Ella Year um</option>
                {years.map(y => <option key={y}>{y}</option>)}
              </select>
              <p style={{ color: "#475569", fontSize: 14 }}>Download la <b>{downloadRows.length} return</b> varum bro{dClient && <> — <b>{dClient}</b></>}{dYear && <> — <b>{dYear}</b></>}</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button onClick={() => { if (!downloadRows.length) return alert("Download panna data illa bro!"); const d = gstData(); saveCSV(`${(dClient || "All-Clients").replace(/\s+/g, "-")}-GST-${dYear || "All-Years"}.csv`, d.head, d.rows); }} style={btn("#16a34a")}>📥 Download Excel</button>
                <button onClick={() => { if (!downloadRows.length) return alert("Download panna data illa bro!"); const d = gstData(); const cl = clients.find(c => c.name === dClient); downloadPDF(`${dClient || "All Clients"} - GST Report`, `${cl?.gst ? "GSTIN: " + cl.gst + " | " : ""}Financial Year: ${dYear || "All Years"} | Total Returns: ${downloadRows.length}`, d.head, d.rows); }} style={btn("#dc2626")}>📄 Download PDF</button>
              </div>
            </div>

            <div style={card}>
              <h3 style={{ marginTop: 0 }}>+ Add GST Filing</h3>
              <label style={label}>Client</label>
              <select value={gClient} onChange={e => setGClient(e.target.value)} style={input}>
                <option value="">Client Select Pannunga</option>
                {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <label style={label}>Return Type</label>
              <select value={gType} onChange={e => setGType(e.target.value)} style={input}>{returnTypes.map(r => <option key={r}>{r}</option>)}</select>
              <label style={label}>Financial Year</label>
              <select value={gYear} onChange={e => setGYear(e.target.value)} style={input}>{years.map(y => <option key={y}>{y}</option>)}</select>
              <label style={label}>Period (Month)</label>
              <select value={gMonth} onChange={e => setGMonth(e.target.value)} style={input}>{months.map(m => <option key={m}>{m}</option>)}</select>
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: 16, marginBottom: 14 }}>
                <b>🧾 Output Tax Breakup</b><div style={{ height: 10 }} />
                <label style={label}>Taxable Value (₹)</label>
                <input type="number" value={gTaxable} onChange={e => setGTaxable(e.target.value)} style={input} />
                <label style={label}>IGST (₹)</label>
                <input type="number" value={gIgst} onChange={e => setGIgst(e.target.value)} style={input} />
                <label style={label}>CGST (₹)</label>
                <input type="number" value={gCgst} onChange={e => setGCgst(e.target.value)} style={input} />
                <label style={label}>SGST (₹)</label>
                <input type="number" value={gSgst} onChange={e => setGSgst(e.target.value)} style={input} />
                <div style={{ fontWeight: 800, fontSize: 17 }}>Total Tax: {money(totalTaxInput)}</div>
              </div>
              <label style={label}>ITC - Books / Purchase Register (₹)</label>
              <input type="number" value={gItcBooks} onChange={e => setGItcBooks(e.target.value)} style={input} />
              <label style={label}>ITC - GSTR-2B (₹)</label>
              <input type="number" value={gItc2b} onChange={e => setGItc2b(e.target.value)} style={input} />
              <label style={label}>Due Date</label>
              <input type="date" value={gDue} onChange={e => setGDue(e.target.value)} style={input} />
              <label style={label}>ARN Number (Filed na mattum)</label>
              <input value={gArn} onChange={e => setGArn(e.target.value)} style={input} />
              <label style={label}>Filed Date (Filed na mattum)</label>
              <input type="date" value={gFiledDate} onChange={e => setGFiledDate(e.target.value)} style={input} />
              <button onClick={addFiling} style={btn("#059669")}>Save Filing</button>
            </div>

            <div style={card}>
              <h3 style={{ marginTop: 0 }}>🔄 Reconciliation: GSTR-1 vs GSTR-3B</h3>
              {recon.length === 0 && <p style={{ color: "#64748b" }}>Filing add panna inga compare aagum bro</p>}
              {recon.map((r, i) => (
                <div key={i} style={{ border: `2px solid ${r.matched ? "#bbf7d0" : "#fecaca"}`, background: r.matched ? "#f0fdf4" : "#fef2f2", borderRadius: 14, padding: 16, marginBottom: 12, overflowX: "auto" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <b>{r.client} <span style={{ color: "#64748b", fontWeight: 400 }}>({r.period})</span></b>
                    <b style={{ color: r.matched ? "#16a34a" : "#dc2626" }}>{!r.g1 ? "⚠️ GSTR-1 Illa" : !r.g3 ? "⚠️ GSTR-3B Illa" : r.matched ? "✅ Matched" : "⚠️ Difference Iruku"}</b>
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 14, minWidth: 520 }}>
                    <thead><tr style={{ textAlign: "left", color: "#64748b" }}><th style={{ padding: 8 }}>Particulars</th><th style={{ padding: 8 }}>GSTR-1</th><th style={{ padding: 8 }}>GSTR-3B</th><th style={{ padding: 8 }}>Difference</th></tr></thead>
                    <tbody>
                      {([["Taxable Value", r.g1?.taxable_value, r.g3?.taxable_value, r.diffs.taxable], ["IGST", r.g1?.igst, r.g3?.igst, r.diffs.igst], ["CGST", r.g1?.cgst, r.g3?.cgst, r.diffs.cgst], ["SGST", r.g1?.sgst, r.g3?.sgst, r.diffs.sgst], ["Total Tax", taxOf(r.g1), taxOf(r.g3), taxOf(r.g1) - taxOf(r.g3)]] as any[]).map(row => (
                        <tr key={row[0]} style={{ borderTop: "1px solid #e2e8f0", fontWeight: row[0] === "Total Tax" ? 800 : 400 }}>
                          <td style={{ padding: 8 }}>{row[0]}</td><td style={{ padding: 8 }}>{r.g1 ? money(row[1]) : "-"}</td>
                          <td style={{ padding: 8 }}>{r.g3 ? money(row[2]) : "-"}</td>
                          <td style={{ padding: 8, color: row[3] === 0 ? "#16a34a" : "#dc2626", fontWeight: 700 }}>{money(row[3])}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
              <h3 style={{ marginTop: 24 }}>🧾 ITC Reconciliation: Books vs GSTR-2B</h3>
              {itcRows.length === 0 && <p style={{ color: "#64748b" }}>ITC amount podra filing inga varum bro</p>}
              {itcRows.map(f => {
                const diff = Number(f.itc_books || 0) - Number(f.itc_2b || 0); const ok = diff === 0;
                return (
                  <div key={f.id} style={{ border: `2px solid ${ok ? "#bbf7d0" : "#fecaca"}`, background: ok ? "#f0fdf4" : "#fef2f2", borderRadius: 14, padding: 16, marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                      <b>{f.client_name} <span style={{ color: "#64748b", fontWeight: 400 }}>({f.period})</span></b>
                      <b style={{ color: ok ? "#16a34a" : "#dc2626" }}>{ok ? "✅ ITC Matched" : diff > 0 ? "⚠️ 2B la ITC Kammi" : "⚠️ Books la ITC Kammi"}</b>
                    </div>
                    <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 12, fontSize: 14 }}>
                      <div>Books ITC<br /><b>{money(f.itc_books)}</b></div>
                      <div>GSTR-2B ITC<br /><b>{money(f.itc_2b)}</b></div>
                      <div>Difference<br /><b style={{ color: ok ? "#16a34a" : "#dc2626" }}>{money(diff)}</b></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={card}>
              <input placeholder="🔍 Search client / GSTR / ARN / Pending" value={gSearch} onChange={e => setGSearch(e.target.value)} style={input} />
              {filteredFilings.length === 0 && <p style={{ color: "#64748b" }}>Innum filing add pannala bro</p>}
              {filteredFilings.map(f => {
                const a = dueAlert(f); const lf = lateFee(f);
                return (
                  <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 0", borderBottom: "1px solid #e2e8f0", flexWrap: "wrap", gap: 10 }}>
                    <div>
                      <b>{f.client_name}</b>{" "}
                      <span style={{ background: "#dbeafe", padding: "3px 9px", borderRadius: 20, fontSize: 12 }}>{f.return_type}</span>{" "}
                      <span style={{ background: a.bg, color: a.color, padding: "3px 9px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{a.text}</span>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 6, lineHeight: 1.7 }}>
                        Period: {f.period || "-"} | Due: {f.due_date || "-"} | GSTIN: {f.gstin || "-"}<br />
                        Taxable: <b>{money(f.taxable_value)}</b> | IGST: <b>{money(f.igst)}</b> | CGST: <b>{money(f.cgst)}</b> | SGST: <b>{money(f.sgst)}</b> | Total Tax: <b>{money(taxOf(f))}</b>
                        {f.arn && <> | ARN: <b style={{ color: "#2563eb" }}>{f.arn}</b></>}
                        {f.filed_date && <> | Filed: <b>{f.filed_date}</b></>}
                        {lf && lf.days > 0 && <><br /><span style={{ color: "#dc2626", fontWeight: 700 }}>💸 Late {lf.days} naal: Fee {money(lf.fee)} + Interest {money(lf.interest)} = {money(lf.total)}</span></>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => toggleStatus(f)} style={btn(f.status === "Filed" ? "#16a34a" : "#d97706")}>{f.status === "Filed" ? "✅ Filed" : "⏳ Pending"}</button>
                      <button onClick={() => deleteRow("gst_filings", f.id)} style={btn("#ef4444")}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "Articles Monitoring" && (
          <div style={{ marginTop: 20 }}>
            {stats([{ t: "Total Students", v: articles.length }, { t: "🎓 CA Students", v: caStudents.length }, { t: "🎓 CMA Students", v: cmaStudents.length }, { t: "✅ Active", v: activeArticles.length }, { t: "💰 Monthly Stipend", v: money(monthlyStipend) }])}
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              {[{ k: "All", label: `Ellaam (${articles.length})` }, { k: "CA", label: `🎓 CA Students (${caStudents.length})` }, { k: "CMA", label: `🎓 CMA Students (${cmaStudents.length})` }].map(f => (
                <button key={f.k} onClick={() => setAFilter(f.k)} style={btn(aFilter === f.k ? (f.k === "CMA" ? "#db2777" : "#9333ea") : "#94a3b8")}>{f.label}</button>
              ))}
            </div>
            <div style={card}>
              <h3 style={{ marginTop: 0 }}>+ Add Student</h3>
              <label style={label}>Student Type</label>
              <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                <button onClick={() => setAType("CA")} style={{ ...btn(aType === "CA" ? "#9333ea" : "#e2e8f0"), color: aType === "CA" ? "white" : "#334155", flex: 1, padding: 14 }}>🎓 CA Student</button>
                <button onClick={() => setAType("CMA")} style={{ ...btn(aType === "CMA" ? "#db2777" : "#e2e8f0"), color: aType === "CMA" ? "white" : "#334155", flex: 1, padding: 14 }}>🎓 CMA Student</button>
              </div>
              <label style={label}>{aType} Student Name *</label>
              <input placeholder="Example: Priya Sharma" value={aName} onChange={e => setAName(e.target.value)} style={input} />
              <label style={label}>Registration No {aType === "CA" ? "(SRO / CRO)" : "(ICMAI Reg No)"}</label>
              <input placeholder={aType === "CA" ? "Example: SRO0123456" : "Example: 0123456789"} value={aReg} onChange={e => setAReg(e.target.value)} style={input} />
              <label style={label}>Principal {aType} Name</label>
              <input placeholder={`Example: ${aType} Ramesh Kumar`} value={aPrincipal} onChange={e => setAPrincipal(e.target.value)} style={input} />
              <label style={label}>Level</label>
              <select value={aLevel} onChange={e => setALevel(e.target.value)} style={input}><option>Foundation</option><option>Inter</option><option>Final</option></select>
              <label style={label}>{aType === "CA" ? "Articleship" : "Practical Training"} Start Date</label>
              <input type="date" value={aStart} onChange={e => setAStart(e.target.value)} style={input} />
              <label style={label}>{aType === "CA" ? "Articleship" : "Practical Training"} End Date</label>
              <input type="date" value={aEnd} onChange={e => setAEnd(e.target.value)} style={input} />
              <label style={label}>Monthly Stipend (₹)</label>
              <input type="number" placeholder="Example: 8000" value={aStipend} onChange={e => setAStipend(e.target.value)} style={input} />
              <label style={label}>Leave Allowed (Days)</label>
              <input type="number" placeholder="Example: 156" value={aLeaveAllowed} onChange={e => setALeaveAllowed(e.target.value)} style={input} />
              <label style={label}>Leave Taken (Days)</label>
              <input type="number" placeholder="Example: 20" value={aLeaveTaken} onChange={e => setALeaveTaken(e.target.value)} style={input} />
              <label style={label}>Phone</label>
              <input value={aPhone} onChange={e => setAPhone(e.target.value)} style={input} />
              <label style={label}>Mail ID</label>
              <input value={aEmail} onChange={e => setAEmail(e.target.value)} style={input} />
              <button onClick={addArticle} style={btn(aType === "CA" ? "#9333ea" : "#db2777")}>Save {aType} Student</button>
            </div>
            <div style={card}>
              <input placeholder="🔍 Search name / reg no / principal / level" value={aSearch} onChange={e => setASearch(e.target.value)} style={input} />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
                <button onClick={() => { if (!filteredArticles.length) return alert("Download panna data illa bro!"); const d = articlesData(); saveCSV(`${aFilter === "All" ? "CA-CMA" : aFilter}-Students.csv`, d.head, d.rows); }} style={btn("#16a34a")}>📥 Download Excel</button>
                <button onClick={() => { if (!filteredArticles.length) return alert("Download panna data illa bro!"); const d = articlesData(); downloadPDF(`${aFilter === "All" ? "CA & CMA" : aFilter} Students Report`, `Total Students: ${filteredArticles.length} | CA: ${caStudents.length} | CMA: ${cmaStudents.length}`, d.head, d.rows); }} style={btn("#dc2626")}>📄 Download PDF</button>
              </div>
              {filteredArticles.length === 0 && <p style={{ color: "#64748b" }}>Indha list la student illa bro</p>}
              {filteredArticles.map(a => {
                const p = articleProgress(a);
                const leaveBalance = Number(a.leave_allowed || 0) - Number(a.leave_taken || 0);
                const type = a.student_type || "CA";
                const typeColor = type === "CA" ? "#9333ea" : "#db2777";
                return (
                  <div key={a.id} style={{ border: `2px solid ${type === "CA" ? "#e9d5ff" : "#fbcfe8"}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                      <div><b style={{ fontSize: 17 }}>{a.name}</b>{" "}<span style={{ background: typeColor, color: "white", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 800 }}>{type}</span></div>
                      <span style={{ background: a.status === "Active" ? "#f3e8ff" : a.status === "Completed" ? "#dcfce7" : "#fee2e2", color: a.status === "Active" ? "#9333ea" : a.status === "Completed" ? "#16a34a" : "#dc2626", padding: "4px 11px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{a.status}</span>
                    </div>
                    <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.8, marginTop: 6 }}>
                      Reg No: <b>{a.reg_no || "-"}</b> | Level: <b>{a.level || "-"}</b> | Principal {type}: <b>{a.principal || "-"}</b><br />
                      📅 {type === "CA" ? "Articleship" : "Practical Training"}: {a.start_date || "-"} to {a.end_date || "-"} | 💰 Stipend: <b>{money(a.stipend)}/month</b><br />
                      📞 {a.phone || "-"} | ✉️ {a.email || "-"}<br />
                      🏖️ Leave: Taken <b>{a.leave_taken || 0}</b> / Allowed <b>{a.leave_allowed || 0}</b> | Balance: <b style={{ color: leaveBalance < 0 ? "#dc2626" : "#16a34a" }}>{leaveBalance} days</b>
                      {leaveBalance < 0 && <b style={{ color: "#dc2626" }}> ⚠️ Excess Leave!</b>}
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748b", flexWrap: "wrap", gap: 6 }}>
                        <span>{type === "CA" ? "Articleship" : "Training"} Progress: <b>{p.pct}%</b></span>
                        <span>{p.doneDays} days mudinjiduchu | <b>{p.balanceDays} days balance</b></span>
                      </div>
                      <div style={{ background: "#e2e8f0", borderRadius: 20, height: 12, marginTop: 6, overflow: "hidden" }}>
                        <div style={{ width: `${p.pct}%`, background: typeColor, height: "100%", borderRadius: 20 }} />
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                      <button onClick={() => addLeave(a)} style={btn("#d97706")}>🏖️ +1 Leave</button>
                      {a.status !== "Completed" && <button onClick={() => setArticleStatus(a, "Completed")} style={btn("#16a34a")}>✅ Completed</button>}
                      {a.status !== "Active" && <button onClick={() => setArticleStatus(a, "Active")} style={btn(typeColor)}>🎓 Active</button>}
                      {a.status !== "Terminated" && <button onClick={() => setArticleStatus(a, "Terminated")} style={btn("#475569")}>Terminated</button>}
                      <button onClick={() => deleteRow("articles", a.id)} style={btn("#ef4444")}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "DSC Handling" && (
          <div style={{ marginTop: 20 }}>
            {stats([
              { t: "Total DSC", v: dscs.length },
              { t: "🔴 Expired", v: dscs.filter(d => dscAlert(d).text.includes("Expired")).length },
              { t: "🟠 30 Days La Expire", v: dscs.filter(d => dscAlert(d).text.includes("Expire!")).length },
              { t: "🟢 Safe", v: dscs.filter(d => dscAlert(d).text.includes("iruku")).length },
            ])}
            <div style={card}>
              <h3 style={{ marginTop: 0 }}>+ Add DSC</h3>
              <label style={label}>Client / Company</label>
              <select value={dsClient} onChange={e => setDsClient(e.target.value)} style={input}>
                <option value="">Client Select Pannunga</option>
                {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <label style={label}>DSC Holder Name *</label>
              <input placeholder="Example: Ramesh Kumar" value={dsHolder} onChange={e => setDsHolder(e.target.value)} style={input} />
              <label style={label}>DSC Type</label>
              <select value={dsType} onChange={e => setDsType(e.target.value)} style={input}><option>Individual</option><option>Organization</option><option>DGFT</option></select>
              <label style={label}>Provider</label>
              <select value={dsProvider} onChange={e => setDsProvider(e.target.value)} style={input}><option>eMudhra</option><option>Capricorn</option><option>Pantasign</option><option>Vsign</option><option>Other</option></select>
              <label style={label}>Serial Number</label>
              <input placeholder="Token la iruka number" value={dsSerial} onChange={e => setDsSerial(e.target.value)} style={input} />
              <label style={label}>Issue Date</label>
              <input type="date" value={dsIssue} onChange={e => setDsIssue(e.target.value)} style={input} />
              <label style={label}>Expiry Date *</label>
              <input type="date" value={dsExpiry} onChange={e => setDsExpiry(e.target.value)} style={input} />
              <label style={label}>Phone</label>
              <input value={dsPhone} onChange={e => setDsPhone(e.target.value)} style={input} />
              <label style={label}>Mail ID</label>
              <input value={dsEmail} onChange={e => setDsEmail(e.target.value)} style={input} />
              <button onClick={addDSC} style={btn("#0f766e")}>Save DSC</button>
            </div>
            <div style={card}>
              <input placeholder="🔍 Search holder / client / serial no" value={dsSearch} onChange={e => setDsSearch(e.target.value)} style={input} />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
                <button onClick={() => { if (!filteredDSCs.length) return alert("Download panna data illa bro!"); const d = dscData(); saveCSV("DSC-List.csv", d.head, d.rows); }} style={btn("#16a34a")}>📥 Download Excel</button>
                <button onClick={() => { if (!filteredDSCs.length) return alert("Download panna data illa bro!"); const d = dscData(); downloadPDF("DSC List Report", `Total DSC: ${filteredDSCs.length}`, d.head, d.rows); }} style={btn("#dc2626")}>📄 Download PDF</button>
              </div>
              {filteredDSCs.length === 0 && <p style={{ color: "#64748b" }}>Innum DSC add pannala bro</p>}
              {filteredDSCs.map(d => {
                const a = dscAlert(d);
                return (
                  <div key={d.id} style={{ display: "flex", justifyContent: "space-between", padding: "15px 0", borderBottom: "1px solid #e2e8f0", flexWrap: "wrap", gap: 10 }}>
                    <div>
                      <b style={{ fontSize: 16 }}>🔐 {d.holder_name}</b>{" "}
                      <span style={{ background: a.bg, color: a.color, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{a.text}</span>
                      <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.8, marginTop: 5 }}>
                        Client: <b>{d.client_name || "-"}</b> | {d.dsc_type} | {d.provider}<br />
                        Serial: <b>{d.serial_no || "-"}</b> | Issue: {d.issue_date || "-"} | <b>Expiry: {d.expiry_date}</b><br />
                        📞 {d.phone || "-"} | ✉️ {d.email || "-"}
                      </div>
                    </div>
                    <button onClick={() => deleteRow("dscs", d.id)} style={btn("#ef4444")}>Delete</button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab !== "Dashboard" && tab !== "Clients" && tab !== "GST" && tab !== "Articles Monitoring" && tab !== "DSC Handling" && (
          <div style={{ background: "white", borderRadius: 16, padding: 30, marginTop: 20, textAlign: "center" }}>
            <div style={{ fontSize: 55 }}>{current?.icon}</div><h2>{tab}</h2>
            <p style={{ color: "#64748b" }}>{current?.desc}</p>
            <p><b>Indha module adutha step la build pannalam bro 🔥</b></p>
          </div>
        )}
      </div>
    </div>
  );
}