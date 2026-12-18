"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://rurcepldesqhaeobktmj.supabase.co",
  "sb_publishable_IdQXJgBEGbWJNiLwhC2LkQ_1mV2hzXk"
);

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggedUser, setLoggedUser] = useState("");
  const [loggedRole, setLoggedRole] = useState("");
  const [appUsers, setAppUsers] = useState<any[]>([]);
  const [newUserName, setNewUserName] = useState("");
  const [newUserUser, setNewUserUser] = useState("");
  const [newUserPass, setNewUserPass] = useState("");
  const [editUserId, setEditUserId] = useState<any>(null);
  const [editUserPass, setEditUserPass] = useState("");
  const [tab, setTab] = useState("Dashboard");
  const [clients, setClients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [gstSearch, setGstSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newGst, setNewGst] = useState("");
  const [editingId, setEditingId] = useState<any>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editGst, setEditGst] = useState("");
  const [editStatus, setEditStatus] = useState("Active");
  const [billPreview, setBillPreview] = useState("");
  const [billFile, setBillFile] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const [aiRawText, setAiRawText] = useState("");
  const [aiVendor, setAiVendor] = useState("");
  const [aiGst, setAiGst] = useState("");
  const [aiAmount, setAiAmount] = useState("");
  const [aiDate, setAiDate] = useState("");
  const [aiCgst, setAiCgst] = useState("");
  const [aiSgst, setAiSgst] = useState("");
  const [aiIgst, setAiIgst] = useState("");
  const [aiTaxable, setAiTaxable] = useState("");
  const [aiCgstRate, setAiCgstRate] = useState("");
  const [aiSgstRate, setAiSgstRate] = useState("");
  const [aiIgstRate, setAiIgstRate] = useState("");
  const [aiWarning, setAiWarning] = useState("");

  useEffect(() => { supabase.from("clients").select("*").then(({ data }) => { if (data) setClients(data); }); }, []);

  const handleLogin = async () => {
    const u = loginUser.toLowerCase().trim();
    const p = loginPass.trim();
    if (u === "suriya" && p === "suriya123") {
      setIsLoggedIn(true); setLoggedUser("Suriya - Boss"); setLoggedRole("boss"); setLoginError("");
      const { data: users } = await supabase.from("app_users").select("*").order("id");
      if (users) setAppUsers(users);
      return;
    }
    if (!u || !p) { setLoginError("Enter Username + Password"); return; }
    const { data, error } = await supabase.from("app_users").select("*").eq("username", u).eq("password", p).single();
    if (error || !data) { setLoginError("Wrong Username / Password"); return; }
    setIsLoggedIn(true); setLoggedUser(data.name || data.username); setLoggedRole(data.role || "staff"); setLoginError("");
    if (data.role === "boss") { const { data: users } = await supabase.from("app_users").select("*").order("id"); if (users) setAppUsers(users); }
  };

  const handleAddUser = async () => {
    if (!newUserUser || !newUserPass) { alert("Enter Username + Password"); return; }
    const { data, error } = await supabase.from("app_users").insert([{ username: newUserUser.toLowerCase().trim(), password: newUserPass, name: newUserName || newUserUser, role: "staff" }]).select();
    if (error) { alert("Error: " + error.message); return; }
    if (data) setAppUsers([...appUsers, ...data]);
    setNewUserName(""); setNewUserUser(""); setNewUserPass(""); alert("Staff Added!");
  };
  const handleDeleteUser = async (id: any, name: string) => {
    if (!confirm(name + " will be deleted. They cannot login anymore. Continue?")) return;
    await supabase.from("app_users").delete().eq("id", id);
    setAppUsers(appUsers.filter((u) => u.id !== id)); alert("Deleted!");
  };
  const handleUpdateUserPassword = async (id: any) => {
    if (!editUserPass) { alert("Enter New Password"); return; }
    const { error } = await supabase.from("app_users").update({ password: editUserPass }).eq("id", id);
    if (error) { alert("Error: " + error.message); return; }
    setAppUsers(appUsers.map((u) => (u.id === id ? { ...u, password: editUserPass } : u)));
    setEditUserId(null); setEditUserPass(""); alert("Password Changed! Staff can login with new password now!");
  };

  const totalClients = clients.length;
  const activeClients = clients.filter((c) => (c.status || "Active") === "Active").length;
  const pendingClients = clients.filter((c) => (c.status || "") === "Pending").length;
  const getFilingStatus = (cl: any) => { if ((cl.status || "Active") === "Active") return "Filed"; if ((cl.status || "") === "Pending") return "Pending"; return "Not Filed"; };
  const filedCount = clients.filter((c) => getFilingStatus(c) === "Filed").length;
  const gstPendingCount = clients.filter((c) => getFilingStatus(c) === "Pending").length;
  const notFiledCount = clients.filter((c) => getFilingStatus(c) === "Not Filed").length;
  const filteredClients = clients.filter((cl) => { const s = search.toLowerCase(); return (cl.name || "").toLowerCase().includes(s) || (cl.phone || "").toLowerCase().includes(s) || (cl.email || "").toLowerCase().includes(s) || (cl.gst || "").toLowerCase().includes(s); });
  const filteredGstClients = clients.filter((cl) => { const s = gstSearch.toLowerCase(); return (cl.name || "").toLowerCase().includes(s) || (cl.gst || "").toLowerCase().includes(s); });

  const handleAddClient = async () => {
    if (!newName) { alert("Enter Name"); return; }
    const { data, error } = await supabase.from("clients").insert([{ name: newName, phone: newPhone, email: newEmail, gst: newGst, status: "Active" }]).select();
    if (error) { alert("Error: " + error.message); return; }
    if (data) { setClients([...clients, ...data]); setNewName(""); setNewPhone(""); setNewEmail(""); setNewGst(""); setShowAddForm(false); alert("Client Added!"); }
  };
  const handleDelete = async (id: any, name: string) => { if (!confirm("Delete " + name + "?")) return; const { error } = await supabase.from("clients").delete().eq("id", id); if (error) { alert("Delete Error: " + error.message); return; } setClients(clients.filter((c) => c.id !== id)); alert("Deleted!"); };
  const startEdit = (cl: any) => { setEditingId(cl.id); setEditName(cl.name || ""); setEditPhone(cl.phone || ""); setEditEmail(cl.email || ""); setEditGst(cl.gst || ""); setEditStatus(cl.status || "Active"); };
  const handleUpdate = async (id: any) => { if (!editName) { alert("Enter Name"); return; } const { data, error } = await supabase.from("clients").update({ name: editName, phone: editPhone, email: editEmail, gst: editGst, status: editStatus }).eq("id", id).select(); if (error) { alert("Update Error: " + error.message); return; } if (data) { setClients(clients.map((c) => (c.id === id ? data[0] : c))); setEditingId(null); alert("Updated!"); } };
  const handleBillUpload = (e: any) => { const file = e.target.files[0]; if (!file) return; setBillFile(file); setBillPreview(URL.createObjectURL(file)); setAiRawText(""); setAiVendor(""); setAiGst(""); setAiAmount(""); setAiDate(""); setAiCgst(""); setAiSgst(""); setAiIgst(""); setAiTaxable(""); setAiCgstRate(""); setAiSgstRate(""); setAiIgstRate(""); setAiWarning(""); };

  const parseNum = (s: string) => { if (!s) return 0; return parseFloat(s.replace(/,/g, "").replace(/[^0-9.]/g, "")) || 0; };
  const getNumbersFromLine = (line: string) => { return [...line.matchAll(/([0-9,]+\.[0-9]{2}|[0-9,]+)/g)].map(m => m[1].replace(/,/g, "")); };
  const findAmountByKeywords = (lines: string[], keywords: string[], excludeWords: string[] = []) => { for (const kw of keywords) { for (let i = 0; i < lines.length; i++) { const line = lines[i]; const low = line.toLowerCase(); if (!low.includes(kw)) continue; if (excludeWords.some(w => low.includes(w))) continue; let nums = getNumbersFromLine(line); if (nums.length) return nums[nums.length - 1]; for (let j = 1; j <= 2; j++) { if (lines[i + j]) { let nextNums = getNumbersFromLine(lines[i + j]); if (nextNums.length) return nextNums[nextNums.length - 1]; } } } } return ""; };
  const extractTaxUniversal = (lines: string[], keyword: string) => { for (let i = 0; i < lines.length; i++) { const line = lines[i]; if (!line.toUpperCase().includes(keyword)) continue; if (line.toUpperCase().includes("GSTIN")) continue; let rate = ""; const pct = line.match(/(\d{1,2})\s*%/); if (pct) rate = pct[1]; let nums = getNumbersFromLine(line); if (nums.length >= 2) return { rate, amount: nums[nums.length - 1] }; if (nums.length === 1) { let v = parseFloat(nums[0]); if (v > 50) return { rate, amount: nums[0] }; if (!rate) rate = nums[0]; for (let j = 1; j <= 2; j++) { if (lines[i + j]) { let n2 = getNumbersFromLine(lines[i + j]); if (n2.length) return { rate, amount: n2[n2.length - 1] }; } } return { rate, amount: "" }; } for (let j = 1; j <= 2; j++) { if (lines[i + j]) { let n2 = getNumbersFromLine(lines[i + j]); if (n2.length) return { rate, amount: n2[n2.length - 1] }; } } } return { rate: "", amount: "" }; };
  const findTaxableFromTable = (lines: string[]) => { for (const line of lines) { const low = line.toLowerCase(); if (low.includes("hsn") || low.includes("sac") || low.includes("qty")) { let nums = getNumbersFromLine(line); if (nums.length >= 3) return nums[nums.length - 2] || nums[nums.length - 1]; } } return ""; };

  const handleAiRead = async () => {
    if (!billFile) { alert("Upload Bill photo first"); return; }
    setAiLoading(true); setAiProgress(10); setAiWarning("");
    try {
      const formData = new FormData(); formData.append("file", billFile); formData.append("language", "eng"); formData.append("isOverlayRequired", "false"); formData.append("scale", "true"); formData.append("OCREngine", "2");
      const res = await fetch("https://api.ocr.space/parse/image", { method: "POST", headers: { apikey: "helloworld" }, body: formData });
      const json = await res.json(); setAiProgress(80);
      const text = json?.ParsedResults?.[0]?.ParsedText || ""; setAiRawText(text); const allLines = text.split("\n");
      let cleanText = text.toUpperCase().replace(/[^A-Z0-9\s]/g, " ");
      let gstMatch = cleanText.match(/[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}/);
      if (!gstMatch) { const gstNear = text.match(/GSTIN[^A-Z0-9]{0,5}([A-Z0-9\s]{10,20})/i); if (gstNear) { const maybe = gstNear[1].replace(/\s/g, "").toUpperCase().replace(/O/g, "0"); if (maybe.length >= 15) setAiGst(maybe.slice(0, 15)); } } else setAiGst(gstMatch[0]);
      let totalVal = findAmountByKeywords(allLines, ["grand total", "total amount after tax", "total amount", "invoice total", "net payable", "amount payable", "total payable", "total"], ["taxable", "sub total", "before tax", "item total", "total qty", "total quantity"]); setAiAmount(totalVal);
      const dateMatch = text.match(/(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})/); if (dateMatch) { const parts = dateMatch[1].split(/[\/\-\.]/); if (parts[2].length === 2) parts[2] = "20" + parts[2]; setAiDate(parts[2] + "-" + parts[1].padStart(2, "0") + "-" + parts[0].padStart(2, "0")); }
      const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 3); const forLine = lines.find((l) => l.toLowerCase().includes("for ")); if (forLine) setAiVendor(forLine.replace(/for /i, "").trim().slice(0, 50)); else if (lines[0]) setAiVendor(lines[0].slice(0, 50));
      const cg = extractTaxUniversal(allLines, "CGST"); const sg = extractTaxUniversal(allLines, "SGST"); const ig = extractTaxUniversal(allLines, "IGST"); setAiCgst(cg.amount); setAiCgstRate(cg.rate); setAiSgst(sg.amount); setAiSgstRate(sg.rate); setAiIgst(ig.amount); setAiIgstRate(ig.rate);
      let taxableVal = findAmountByKeywords(allLines, ["taxable value", "taxable amount", "sub total", "subtotal", "amount before tax", "total before tax", "net amount", "taxable"], ["total amount", "grand total", "after tax", "total qty"]); if (!taxableVal) taxableVal = findTaxableFromTable(allLines);
      const totTaxTemp = parseNum(cg.amount) + parseNum(sg.amount) + parseNum(ig.amount); if (!taxableVal && totalVal && totTaxTemp > 0) { taxableVal = (parseNum(totalVal) - totTaxTemp).toFixed(2); }
      if (taxableVal && totalVal) { const calc = parseNum(taxableVal) + totTaxTemp; if (Math.abs(calc - parseNum(totalVal)) > 1) { setAiWarning("Mismatch! Taxable: Rs." + taxableVal + " + Tax: Rs." + totTaxTemp + " = Rs." + calc.toFixed(2) + " But Bill Total: Rs." + totalVal + " - Please check"); } }
      setAiTaxable(taxableVal); setAiProgress(100); setAiLoading(false); alert("OCR Done!");
    } catch (err: any) { setAiLoading(false); alert("OCR Error: " + err.message); }
  };

  const handleSaveFromAI = async () => { if (!aiVendor) { alert("Enter Vendor Name"); return; } const { data, error } = await supabase.from("clients").insert([{ name: aiVendor, gst: aiGst, status: "Pending" }]).select(); if (error) { alert("Error: " + error.message); return; } if (data) { setClients([...clients, ...data]); alert("Saved! Taxable:" + aiTaxable + " CGST:" + aiCgst + " SGST:" + aiSgst + " IGST:" + aiIgst + " Total:" + aiAmount); setBillPreview(""); setBillFile(null); setAiVendor(""); setAiGst(""); setAiAmount(""); setAiDate(""); setAiCgst(""); setAiSgst(""); setAiIgst(""); setAiTaxable(""); setAiRawText(""); } };

  const totalTax = (parseFloat(aiCgst || "0") + parseFloat(aiSgst || "0") + parseFloat(aiIgst || "0")).toFixed(2);
  const calcTotal = aiTaxable ? (parseFloat(aiTaxable || "0") + parseFloat(totalTax)).toFixed(2) : "0.00";
  const hasIgst = aiIgst !== "" && parseFloat(aiIgst) > 0;
  const hasCgst = aiCgst !== "" && parseFloat(aiCgst) > 0;
  const hasSgst = aiSgst !== "" && parseFloat(aiSgst) > 0;

  if (!isLoggedIn) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f172a", fontFamily: "sans-serif", padding: 16 }}>
        <div style={{ background: "white", padding: 30, borderRadius: 16, width: 340, textAlign: "center" }}>
          <h2 style={{ margin: 0 }}>📊 CA Smart Pro</h2><p style={{ color: "#64748b", fontSize: 13 }}>Suriya CA Office - Private</p><p style={{ fontSize: 30, margin: "10px 0" }}>🔐</p>
          <input type="text" placeholder="Username - Ex: suriya" value={loginUser} onChange={(e) => setLoginUser(e.target.value)} style={{ display: "block", width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", boxSizing: "border-box", marginBottom: 10 }} />
          <input type="password" placeholder="Password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }} style={{ display: "block", width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", boxSizing: "border-box" }} />
          {loginError && <p style={{ color: "red", fontSize: 13 }}>{loginError}</p>}
          <button onClick={handleLogin} style={{ width: "100%", marginTop: 14, background: "#2563eb", color: "white", border: "none", padding: "12px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "15px" }}>Login →</button>
          <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 12 }}>Ask Boss for Username + Password</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif", background: "#f6f7fb" }}>
      <div style={{ width: 240, background: "#0f172a", color: "white", padding: 20 }}>
        <h2 style={{ margin: 0 }}>📊 CA Smart Pro</h2><p style={{ color: "#94a3b8", fontSize: 13 }}>Suriya CA Office</p><p style={{ color: "#4ade80", fontSize: 12 }}>👤 {loggedUser} {loggedRole === "boss" ? "👑" : ""}</p>
        <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 10 }}>
          {["Dashboard", "Clients", "AI Reader", "GST Filing", ...(loggedRole === "boss" ? ["Users"] : [])].map((m) => (<button key={m} onClick={() => setTab(m)} style={{ textAlign: "left", padding: "12px 14px", borderRadius: 10, border: "none", cursor: "pointer", background: tab === m ? "#2563eb" : "transparent", color: "white", fontWeight: tab === m ? 700 : 400 }}>{m === "Dashboard" ? "🏠 " : m === "Clients" ? "👥 " : m === "AI Reader" ? "🤖 " : m === "GST Filing" ? "🧾 " : "👥 "}{m}</button>))}
        </div>
        <button onClick={() => { setIsLoggedIn(false); setLoginUser(""); setLoginPass(""); setLoggedUser(""); setLoggedRole(""); }} style={{ marginTop: 20, width: "100%", padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", background: "#ef4444", color: "white", fontWeight: "bold" }}>🚪 Logout</button>
      </div>
      <div style={{ flex: 1, padding: 28 }}>
        <h1 style={{ margin: 0 }}>{tab}</h1><p style={{ color: "#64748b" }}>Welcome back, {loggedUser}! Today {pendingClients} filings pending.</p>
        {tab === "Dashboard" && (<div><div style={{ display: "flex", gap: 16, marginTop: 20 }}>{[{ t: "Total Clients", v: String(totalClients) }, { t: "Active Clients", v: String(activeClients) }, { t: "Pending Clients", v: String(pendingClients) }, { t: "AI Read Docs", v: String(340 + totalClients) }].map((c) => (<div key={c.t} style={{ flex: 1, background: "white", padding: 20, borderRadius: 16 }}><div style={{ color: "#64748b", fontSize: 13 }}>{c.t}</div><div style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>{c.v}</div></div>))}</div><div style={{ background: "white", borderRadius: 16, padding: 20, marginTop: 20 }}><h3 style={{ marginTop: 0 }}>Recent Clients</h3>{clients.length === 0 ? <p style={{ color: "#64748b" }}>Loading...</p> : clients.slice(-3).reverse().map((cl) => (<div key={cl.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #eee" }}><b>{cl.name}</b><span style={{ background: "#dcfce7", padding: "4px 10px", borderRadius: 20, fontSize: 12 }}>{cl.status || "Active"}</span></div>))}<button onClick={() => setTab("Clients")} style={{ marginTop: "12px", background: "#2563eb", color: "white", border: "none", padding: "10px 18px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>View All Clients →</button></div></div>)}
        {tab === "Clients" && (<div style={{ background: "white", borderRadius: 16, padding: 20, marginTop: 20 }}><h3 style={{ marginTop: 0 }}>Active Clients ({filteredClients.length} / {clients.length})</h3><input placeholder="🔍 Search..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ display: "block", width: "100%", padding: "12px 14px", marginBottom: "15px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "15px" }} /><button onClick={() => setShowAddForm(!showAddForm)} style={{ background: "#16a34a", color: "white", padding: "14px 22px", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", marginBottom: "15px", fontSize: "16px" }}>+ Add Client</button>{showAddForm && (<div style={{ background: "#f1f5f9", padding: "15px", borderRadius: "10px", marginBottom: "20px" }}><input placeholder="Client Name *" value={newName} onChange={(e) => setNewName(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /><input placeholder="Phone" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /><input placeholder="Email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /><input placeholder="GST Number" value={newGst} onChange={(e) => setNewGst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /><button onClick={handleAddClient} style={{ background: "#2563eb", color: "white", padding: "10px 18px", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}>Save Client</button></div>)}{filteredClients.map((cl, i) => (<div key={cl.id || i} style={{ padding: "14px 0", borderBottom: "1px solid #eee" }}>{editingId === cl.id ? (<div style={{ background: "#fffbeb", padding: "15px", borderRadius: "10px" }}><b>✏️ Edit - {cl.name}</b><input placeholder="Name" value={editName} onChange={(e) => setEditName(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginTop: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} /><input placeholder="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} /><input placeholder="Email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} /><input placeholder="GST Number" value={editGst} onChange={(e) => setEditGst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} /><select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }}><option value="Active">Active</option><option value="Pending">Pending</option><option value="Inactive">Inactive</option></select><button onClick={() => handleUpdate(cl.id)} style={{ background: "#16a34a", color: "white", border: "none", padding: "10px 18px", borderRadius: "6px", cursor: "pointer", marginRight: "8px", fontWeight: "bold" }}>Save Changes</button><button onClick={() => setEditingId(null)} style={{ background: "#64748b", color: "white", border: "none", padding: "10px 18px", borderRadius: "6px", cursor: "pointer" }}>Cancel</button></div>) : (<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div><b>{cl.name}</b><div style={{ fontSize: 12, color: "#64748b" }}>GST: {cl.gst || "No GST"} | 📞 {cl.phone || "No Phone"}</div></div><div style={{ display: "flex", gap: "8px" }}><button onClick={() => startEdit(cl)} style={{ background: "#f59e0b", color: "white", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>Edit</button><button onClick={() => handleDelete(cl.id, cl.name)} style={{ background: "#ef4444", color: "white", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>Delete</button></div></div>)}</div>))}</div>)}
        {tab === "AI Reader" && (<div style={{ background: "white", borderRadius: 16, padding: 24, marginTop: 20 }}><h3>🤖 AI Document Reader - Tax Breakup</h3><p style={{ color: "#64748b" }}>Upload bill photo, it will extract Taxable + CGST/SGST/IGST + Total.</p><div style={{ border: "2px dashed #cbd5e1", borderRadius: 12, padding: 20, textAlign: "center", marginTop: 16 }}><input type="file" accept="image/*" onChange={handleBillUpload} style={{ marginBottom: "12px" }} /><br />{billPreview ? <img src={billPreview} alt="Bill" style={{ maxWidth: "100%", maxHeight: "300px", borderRadius: "10px", marginTop: "10px" }} /> : <p>📄 Upload Bill Photo Here</p>}<br /><button onClick={handleAiRead} disabled={aiLoading} style={{ marginTop: 12, background: aiLoading ? "#94a3b8" : "#7c3aed", color: "white", border: "none", padding: "12px 22px", borderRadius: "10px", fontWeight: "bold", cursor: "pointer" }}>{aiLoading ? "AI Reading... " + aiProgress + "% ⏳" : "🤖 AI Read Bill"}</button></div>{aiRawText && (<div style={{ background: "#f8fafc", padding: "16px", borderRadius: "12px", marginTop: "16px" }}><b>📄 Text Read From Bill:</b><pre style={{ whiteSpace: "pre-wrap", fontSize: "13px", color: "#334155", background: "white", padding: "12px", borderRadius: "8px", marginTop: "8px", maxHeight: "200px", overflow: "auto" }}>{aiRawText}</pre></div>)}{(aiVendor || aiGst || aiAmount) && (<div style={{ background: "#f0fdf4", padding: "16px", borderRadius: "12px", marginTop: "16px" }}><b>✅ AI Result - You Can Edit</b>{aiWarning && <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", padding: "10px", borderRadius: "8px", marginTop: "10px", fontSize: "13px", color: "#92400e" }}>⚠️ {aiWarning}</div>}<label style={{ fontSize: 12, color: "#64748b", display: "block", marginTop: "12px" }}>Vendor / Client Name</label><input value={aiVendor} onChange={(e) => setAiVendor(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} /><label style={{ fontSize: 12, color: "#64748b" }}>GST Number</label><input value={aiGst} onChange={(e) => setAiGst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} /><div style={{ background: "#fff", padding: "14px", borderRadius: "10px", marginTop: "8px", border: "1px solid #bbf7d0" }}><b>🧾 Tax Breakup</b><label style={{ fontSize: 12, color: "#64748b", display: "block", marginTop: "10px" }}>Taxable Value Rs.</label><input value={aiTaxable} onChange={(e) => setAiTaxable(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", fontWeight: "bold" }} />{(hasCgst || !hasIgst) && (<div style={{ display: "flex", gap: "10px" }}><div style={{ flex: 1 }}><label style={{ fontSize: 12, color: "#64748b" }}>CGST Rs. {aiCgstRate ? "(" + aiCgstRate + "%)" : ""}</label><input value={aiCgst} onChange={(e) => setAiCgst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", background: "#fefce8" }} /></div><div style={{ flex: 1 }}><label style={{ fontSize: 12, color: "#64748b" }}>SGST Rs. {aiSgstRate ? "(" + aiSgstRate + "%)" : ""}</label><input value={aiSgst} onChange={(e) => setAiSgst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", background: "#fefce8" }} /></div></div>)}{(hasIgst || (!hasCgst && !hasSgst)) && (<div><label style={{ fontSize: 12, color: "#64748b" }}>IGST Rs. {aiIgstRate ? "(" + aiIgstRate + "%)" : ""}</label><input value={aiIgst} onChange={(e) => setAiIgst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", background: "#e0e7ff" }} /></div>)}<div style={{ background: "#f0fdf4", padding: "10px 12px", borderRadius: "8px", marginBottom: "10px", display: "flex", justifyContent: "space-between" }}><span>Total Tax: <b>Rs. {totalTax}</b></span><span style={{ fontSize: 12, color: "#64748b" }}>{hasIgst ? "IGST Only" : "CGST + SGST"}</span></div><div style={{ background: "#dcfce7", padding: "12px", borderRadius: "8px", display: "flex", justifyContent: "space-between", fontWeight: "bold" }}><span>Calculated Total: Rs. {calcTotal}</span><span style={{ fontSize: 12, fontWeight: 400 }}>Taxable + Total Tax</span></div></div><label style={{ fontSize: 12, color: "#64748b", display: "block", marginTop: "10px" }}>Total Amount Rs.</label><input value={aiAmount} onChange={(e) => setAiAmount(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", fontWeight: "bold", background: "#fef3c7" }} /><label style={{ fontSize: 12, color: "#64748b" }}>Bill Date</label><input type="date" value={aiDate} onChange={(e) => setAiDate(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /><button onClick={handleSaveFromAI} style={{ background: "#16a34a", color: "white", border: "none", padding: "12px 20px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}>Save as Client ✅</button></div>)}</div>)}
        {tab === "GST Filing" && (<div style={{ background: "white", borderRadius: 16, padding: 24, marginTop: 20 }}><h3 style={{ marginTop: 0 }}>🧾 GST Filing Status - Live</h3><div style={{ display: "flex", gap: 12, marginBottom: 16 }}><div style={{ flex: 1, background: "#dcfce7", padding: "14px", borderRadius: "12px", textAlign: "center" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{filedCount}</div><div style={{ fontSize: 12 }}>✅ Filed</div></div><div style={{ flex: 1, background: "#fef9c3", padding: "14px", borderRadius: "12px", textAlign: "center" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{gstPendingCount}</div><div style={{ fontSize: 12 }}>⏳ Pending</div></div><div style={{ flex: 1, background: "#fee2e2", padding: "14px", borderRadius: "12px", textAlign: "center" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{notFiledCount}</div><div style={{ fontSize: 12 }}>❌ Not Filed</div></div></div><input placeholder="🔍 Search GST..." value={gstSearch} onChange={(e) => setGstSearch(e.target.value)} style={{ display: "block", width: "100%", padding: "12px 14px", marginBottom: "15px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "15px" }} />{filteredGstClients.map((cl) => { const filing = getFilingStatus(cl); return (<div key={cl.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #eee" }}><div><b>{cl.name}</b><div style={{ fontSize: 12, color: "#64748b" }}>GST: {cl.gst || "No GST"}</div></div><span style={{ background: filing === "Filed" ? "#dcfce7" : filing === "Pending" ? "#fef9c3" : "#fee2e2", padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: "bold" }}>{filing}</span></div>); })}</div>)}
        {tab === "Users" && loggedRole === "boss" && (
          <div style={{ background: "white", borderRadius: 16, padding: 24, marginTop: 20 }}>
            <h3 style={{ marginTop: 0 }}>👥 Staff Users - Boss Only</h3>
            <p style={{ color: "#64748b" }}>Add new staff when they join. Edit password if they forget. Delete staff when they leave.</p>
            <div style={{ background: "#f1f5f9", padding: 15, borderRadius: 10, marginTop: 16 }}>
              <input placeholder="Staff Name - Ex: Priya" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} style={{ display: "block", width: "100%", padding: 10, marginBottom: 8, borderRadius: 6, border: "1px solid #ccc" }} />
              <input placeholder="Username - Ex: priya" value={newUserUser} onChange={(e) => setNewUserUser(e.target.value)} style={{ display: "block", width: "100%", padding: 10, marginBottom: 8, borderRadius: 6, border: "1px solid #ccc" }} />
              <input placeholder="Password - Ex: priya123" value={newUserPass} onChange={(e) => setNewUserPass(e.target.value)} style={{ display: "block", width: "100%", padding: 10, marginBottom: 10, borderRadius: 6, border: "1px solid #ccc" }} />
              <button onClick={handleAddUser} style={{ background: "#16a34a", color: "white", padding: "10px 18px", border: "none", borderRadius: 8, fontWeight: "bold", cursor: "pointer" }}>+ Add Staff</button>
            </div>
            {appUsers.map((u) => (
              <div key={u.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #eee" }}>
                <div><b>{u.name}</b><div style={{ fontSize: 12, color: "#64748b" }}>Username: {u.username} | Role: {u.role}</div></div>
                {u.role !== "boss" && (
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {editUserId === u.id ? (
                      <>
                        <input type="text" placeholder="New Password" value={editUserPass} onChange={(e) => setEditUserPass(e.target.value)} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #ccc", width: 140 }} />
                        <button onClick={() => handleUpdateUserPassword(u.id)} style={{ background: "#16a34a", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer", fontWeight: "bold" }}>Save</button>
                        <button onClick={() => { setEditUserId(null); setEditUserPass(""); }} style={{ background: "#64748b", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => { setEditUserId(u.id); setEditUserPass(""); }} style={{ background: "#f59e0b", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer", fontWeight: "bold" }}>Edit Password</button>
                        <button onClick={() => handleDeleteUser(u.id, u.name)} style={{ background: "#ef4444", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer", fontWeight: "bold" }}>Delete</button>
                      </>
                    )}
                  </div>
                )}
                {u.role === "boss" && <span style={{ fontSize: 12, background: "#fef3c7", padding: "6px 10px", borderRadius: 20 }}>👑 Boss</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}