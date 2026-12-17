"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://rurcepldesqhaeobktmj.supabase.co",
  "sb_publishable_IdQXJgBEGbWJNiLwhC2LkQ_1mV2hzXk"
);

export default function Home() {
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

  useEffect(() => { supabase.from("clients").select("*").then(({ data }) => { if (data) setClients(data); }); }, []);

  const totalClients = clients.length;
  const activeClients = clients.filter((c) => (c.status || "Active") === "Active").length;
  const pendingClients = clients.filter((c) => (c.status || "") === "Pending").length;
  const getFilingStatus = (cl: any) => {
    if ((cl.status || "Active") === "Active") return "Filed";
    if ((cl.status || "") === "Pending") return "Pending";
    return "Not Filed";
  };
  const filedCount = clients.filter((c) => getFilingStatus(c) === "Filed").length;
  const gstPendingCount = clients.filter((c) => getFilingStatus(c) === "Pending").length;
  const notFiledCount = clients.filter((c) => getFilingStatus(c) === "Not Filed").length;
  const filteredClients = clients.filter((cl) => {
    const s = search.toLowerCase();
    return (cl.name || "").toLowerCase().includes(s) || (cl.phone || "").toLowerCase().includes(s) || (cl.email || "").toLowerCase().includes(s) || (cl.gst || "").toLowerCase().includes(s);
  });
  const filteredGstClients = clients.filter((cl) => {
    const s = gstSearch.toLowerCase();
    return (cl.name || "").toLowerCase().includes(s) || (cl.gst || "").toLowerCase().includes(s);
  });

  const handleAddClient = async () => {
    if (!newName) { alert("Name podu bro!"); return; }
    const { data, error } = await supabase.from("clients").insert([{ name: newName, phone: newPhone, email: newEmail, gst: newGst, status: "Active" }]).select();
    if (error) { alert("Error bro: " + error.message); return; }
    if (data) { setClients([...clients, ...data]); setNewName(""); setNewPhone(""); setNewEmail(""); setNewGst(""); setShowAddForm(false); alert("Client Add Aayiduchu bro! 🔥"); }
  };
  const handleDelete = async (id: any, name: string) => {
    if (!confirm(name + " ah delete panna va bro?")) return;
    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) { alert("Delete Error: " + error.message); return; }
    setClients(clients.filter((c) => c.id !== id)); alert("Delete Aayiduchu bro! ✅");
  };
  const startEdit = (cl: any) => { setEditingId(cl.id); setEditName(cl.name || ""); setEditPhone(cl.phone || ""); setEditEmail(cl.email || ""); setEditGst(cl.gst || ""); setEditStatus(cl.status || "Active"); };
  const handleUpdate = async (id: any) => {
    if (!editName) { alert("Name podu bro!"); return; }
    const { data, error } = await supabase.from("clients").update({ name: editName, phone: editPhone, email: editEmail, gst: editGst, status: editStatus }).eq("id", id).select();
    if (error) { alert("Update Error: " + error.message); return; }
    if (data) { setClients(clients.map((c) => (c.id === id ? data[0] : c))); setEditingId(null); alert("Update Aayiduchu bro! 🔥"); }
  };
  const handleBillUpload = (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    setBillFile(file); setBillPreview(URL.createObjectURL(file));
    setAiRawText(""); setAiVendor(""); setAiGst(""); setAiAmount(""); setAiDate(""); setAiCgst(""); setAiSgst(""); setAiIgst(""); setAiTaxable(""); setAiCgstRate(""); setAiSgstRate(""); setAiIgstRate("");
  };

  const extractTaxLine = (text: string, keyword: string) => {
    const lines = text.split("\n");
    for (const line of lines) {
      if (line.toUpperCase().includes(keyword)) {
        const nums = [...line.matchAll(/([0-9,]+\.[0-9]{2}|[0-9,]+)/g)].map(m => m[1].replace(/,/g, ""));
        if (nums.length === 0) continue;
        let rate = "";
        let amount = "";
        const pct = line.match(/(\d{1,2})\s*%/);
        if (pct) rate = pct[1];
        if (nums.length >= 2) amount = nums[nums.length - 1];
        else {
          const v = parseFloat(nums[0]);
          if (v > 50) amount = nums[0];
          else rate = nums[0];
        }
        if (amount && parseFloat(amount) > 0) return { rate, amount };
        if (!amount && rate) return { rate, amount: "" };
      }
    }
    return { rate: "", amount: "" };
  };

  const handleAiRead = async () => {
    if (!billFile) { alert("Munnadi Bill photo upload pannu bro!"); return; }
    setAiLoading(true); setAiProgress(10);
    try {
      const formData = new FormData();
      formData.append("file", billFile);
      formData.append("language", "eng");
      formData.append("isOverlayRequired", "false");
      formData.append("scale", "true");
      formData.append("OCREngine", "2");
      const res = await fetch("https://api.ocr.space/parse/image", { method: "POST", headers: { apikey: "helloworld" }, body: formData });
      const json = await res.json();
      setAiProgress(80);
      const text = json?.ParsedResults?.[0]?.ParsedText || "";
      setAiRawText(text);

      let cleanText = text.toUpperCase().replace(/[^A-Z0-9\s]/g, " ");
      let gstMatch = cleanText.match(/[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}/);
      if (!gstMatch) {
        const gstNear = text.match(/GSTIN[^A-Z0-9]{0,5}([A-Z0-9\s]{10,20})/i);
        if (gstNear) { const maybe = gstNear[1].replace(/\s/g, "").toUpperCase().replace(/O/g, "0"); if (maybe.length >= 15) setAiGst(maybe.slice(0, 15)); }
      } else setAiGst(gstMatch[0]);

      // FIX 1 BRO: TOTAL - "Total Amount After Tax" nu exact ah iruka line mattum edukkurom bro!
      // "Total" nu mattum thedina Item Total ah eduthidum bro - athu thaan thappu bro!
      let totalVal = "";
      const allLines = text.split("\n");
      const afterTaxLine = allLines.find(l => l.toLowerCase().includes("after tax") || l.toLowerCase().includes("grand total"));
      if (afterTaxLine) {
        const nums = [...afterTaxLine.matchAll(/([0-9,]+\.[0-9]{2}|[0-9,]+)/g)].map(m => m[1].replace(/,/g, ""));
        if (nums.length) totalVal = nums[nums.length - 1];
      }
      // After Tax line kedaikala na, Total Amount nu iruka line ah edukkurom - Aana Item Total ah illa bro!
      if (!totalVal) {
        const totalLine = allLines.find(l => l.toLowerCase().includes("total amount"));
        if (totalLine && !totalLine.toLowerCase().includes("taxable")) {
          const nums = [...totalLine.matchAll(/([0-9,]+\.[0-9]{2}|[0-9,]+)/g)].map(m => m[1].replace(/,/g, ""));
          if (nums.length) totalVal = nums[nums.length - 1];
        }
      }
      setAiAmount(totalVal);

      const dateMatch = text.match(/(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})/);
      if (dateMatch) {
        const parts = dateMatch[1].split(/[\/\-\.]/);
        if (parts[2].length === 2) parts[2] = "20" + parts[2];
        setAiDate(parts[2] + "-" + parts[1].padStart(2, "0") + "-" + parts[0].padStart(2, "0"));
      }
      const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 3);
      const forLine = lines.find((l) => l.toLowerCase().includes("for "));
      if (forLine) setAiVendor(forLine.replace(/for /i, "").trim().slice(0, 50));
      else if (lines[0]) setAiVendor(lines[0].slice(0, 50));

      const cg = extractTaxLine(text, "CGST");
      const sg = extractTaxLine(text, "SGST");
      const ig = extractTaxLine(text, "IGST");
      setAiCgst(cg.amount); setAiCgstRate(cg.rate);
      setAiSgst(sg.amount); setAiSgstRate(sg.rate);
      setAiIgst(ig.amount); setAiIgstRate(ig.rate);

      // FIX 2 BRO: TAXABLE - "Taxable Value" nu iruka line mattum edukkurom bro!
      // Kedaikala na KALIYAH vittuduvom bro - Total ah Taxable ah poda maatom bro!
      let taxableVal = "";
      const taxableLine = allLines.find(l => l.toLowerCase().includes("taxable"));
      if (taxableLine) {
        const nums = [...taxableLine.matchAll(/([0-9,]+\.[0-9]{2}|[0-9,]+)/g)].map(m => m[1].replace(/,/g, ""));
        if (nums.length) taxableVal = nums[nums.length - 1];
      }
      // FIX 3 BRO: Taxable kedaikala, Tax kedaichiruntha mattum Total - Tax nu calculate pannurom bro!
      // Tax um kedaikala na Taxable ah kali ah vittuduvom - User type pannikalam bro!
      const totTaxTemp = (parseFloat(cg.amount || "0") + parseFloat(sg.amount || "0") + parseFloat(ig.amount || "0"));
      if (!taxableVal && totalVal && totTaxTemp > 0) {
        taxableVal = (parseFloat(totalVal) - totTaxTemp).toFixed(2);
      }
      // Taxable um Tax um kedaikala na - Total ah Taxable ah poda koodathu bro! Kali ah irukattum bro!
      setAiTaxable(taxableVal);

      setAiProgress(100); setAiLoading(false);
      alert("OCR Mudichiduchu bro! Ippo Taxable vera, Total vera bro! 🤖");
    } catch (err: any) { setAiLoading(false); alert("OCR Error bro: " + err.message); }
  };

  const handleSaveFromAI = async () => {
    if (!aiVendor) { alert("Vendor Name podu bro!"); return; }
    const { data, error } = await supabase.from("clients").insert([{ name: aiVendor, gst: aiGst, status: "Pending" }]).select();
    if (error) { alert("Error: " + error.message); return; }
    if (data) {
      setClients([...clients, ...data]);
      alert("Save Aayiduchu bro! Taxable:" + aiTaxable + " CGST:" + aiCgst + " SGST:" + aiSgst + " IGST:" + aiIgst + " Total:" + aiAmount);
      setBillPreview(""); setBillFile(null); setAiVendor(""); setAiGst(""); setAiAmount(""); setAiDate(""); setAiCgst(""); setAiSgst(""); setAiIgst(""); setAiTaxable(""); setAiRawText("");
    }
  };

  const totalTax = (parseFloat(aiCgst || "0") + parseFloat(aiSgst || "0") + parseFloat(aiIgst || "0")).toFixed(2);
  const calcTotal = aiTaxable ? (parseFloat(aiTaxable || "0") + parseFloat(totalTax)).toFixed(2) : "0.00";
  const hasIgst = aiIgst !== "" && parseFloat(aiIgst) > 0;
  const hasCgst = aiCgst !== "" && parseFloat(aiCgst) > 0;
  const hasSgst = aiSgst !== "" && parseFloat(aiSgst) > 0;

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif", background: "#f6f7fb" }}>
      <div style={{ width: 240, background: "#0f172a", color: "white", padding: 20 }}>
        <h2 style={{ margin: 0 }}>📊 CA Smart Pro</h2>
        <p style={{ color: "#94a3b8", fontSize: 13 }}>Suriya CA Office</p>
        <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 10 }}>
          {["Dashboard", "Clients", "AI Reader", "GST Filing"].map((m) => (
            <button key={m} onClick={() => setTab(m)} style={{ textAlign: "left", padding: "12px 14px", borderRadius: 10, border: "none", cursor: "pointer", background: tab === m ? "#2563eb" : "transparent", color: "white", fontWeight: tab === m ? 700 : 400 }}>
              {m === "Dashboard" ? "🏠 " : m === "Clients" ? "👥 " : m === "AI Reader" ? "🤖 " : "🧾 "}{m}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, padding: 28 }}>
        <h1 style={{ margin: 0 }}>{tab}</h1>
        <p style={{ color: "#64748b" }}>Welcome back, Suriya! Today {pendingClients} filings pending.</p>
        {tab === "Dashboard" && (
          <div>
            <div style={{ display: "flex", gap: 16, marginTop: 20 }}>
              {[{ t: "Total Clients", v: String(totalClients) }, { t: "Active Clients", v: String(activeClients) }, { t: "Pending Clients", v: String(pendingClients) }, { t: "AI Read Docs", v: String(340 + totalClients) }].map((c) => (
                <div key={c.t} style={{ flex: 1, background: "white", padding: 20, borderRadius: 16 }}><div style={{ color: "#64748b", fontSize: 13 }}>{c.t}</div><div style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>{c.v}</div></div>
              ))}
            </div>
            <div style={{ background: "white", borderRadius: 16, padding: 20, marginTop: 20 }}>
              <h3 style={{ marginTop: 0 }}>Recent Clients</h3>
              {clients.length === 0 ? <p style={{ color: "#64748b" }}>Loading...</p> : clients.slice(-3).reverse().map((cl) => (
                <div key={cl.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #eee" }}><b>{cl.name}</b><span style={{ background: "#dcfce7", padding: "4px 10px", borderRadius: 20, fontSize: 12 }}>{cl.status || "Active"}</span></div>
              ))}
              <button onClick={() => setTab("Clients")} style={{ marginTop: "12px", background: "#2563eb", color: "white", border: "none", padding: "10px 18px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>View All Clients →</button>
            </div>
          </div>
        )}
        {tab === "Clients" && (
          <div style={{ background: "white", borderRadius: 16, padding: 20, marginTop: 20 }}>
            <h3 style={{ marginTop: 0 }}>Active Clients ({filteredClients.length} / {clients.length})</h3>
            <input placeholder="🔍 Search..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ display: "block", width: "100%", padding: "12px 14px", marginBottom: "15px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "15px" }} />
            <button onClick={() => setShowAddForm(!showAddForm)} style={{ background: "#16a34a", color: "white", padding: "14px 22px", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", marginBottom: "15px", fontSize: "16px" }}>+ Add Client</button>
            {showAddForm && (
              <div style={{ background: "#f1f5f9", padding: "15px", borderRadius: "10px", marginBottom: "20px" }}>
                <input placeholder="Client Name *" value={newName} onChange={(e) => setNewName(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
                <input placeholder="Phone" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
                <input placeholder="Email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
                <input placeholder="GST Number" value={newGst} onChange={(e) => setNewGst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
                <button onClick={handleAddClient} style={{ background: "#2563eb", color: "white", padding: "10px 18px", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}>Save Client</button>
              </div>
            )}
            {filteredClients.map((cl, i) => (
              <div key={cl.id || i} style={{ padding: "14px 0", borderBottom: "1px solid #eee" }}>
                {editingId === cl.id ? (
                  <div style={{ background: "#fffbeb", padding: "15px", borderRadius: "10px" }}>
                    <b>✏️ Edit - {cl.name}</b>
                    <input placeholder="Name" value={editName} onChange={(e) => setEditName(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginTop: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} />
                    <input placeholder="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} />
                    <input placeholder="Email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} />
                    <input placeholder="GST Number" value={editGst} onChange={(e) => setEditGst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} />
                    <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }}><option value="Active">Active</option><option value="Pending">Pending</option><option value="Inactive">Inactive</option></select>
                    <button onClick={() => handleUpdate(cl.id)} style={{ background: "#16a34a", color: "white", border: "none", padding: "10px 18px", borderRadius: "6px", cursor: "pointer", marginRight: "8px", fontWeight: "bold" }}>Save Changes</button>
                    <button onClick={() => setEditingId(null)} style={{ background: "#64748b", color: "white", border: "none", padding: "10px 18px", borderRadius: "6px", cursor: "pointer" }}>Cancel</button>
                  </div>
                ) : (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div><b>{cl.name}</b><div style={{ fontSize: 12, color: "#64748b" }}>GST: {cl.gst || "No GST"} | 📞 {cl.phone || "No Phone"}</div></div>
                    <div style={{ display: "flex", gap: "8px" }}><button onClick={() => startEdit(cl)} style={{ background: "#f59e0b", color: "white", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>Edit</button><button onClick={() => handleDelete(cl.id, cl.name)} style={{ background: "#ef4444", color: "white", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>Delete</button></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {tab === "AI Reader" && (
          <div style={{ background: "white", borderRadius: 16, padding: 24, marginTop: 20 }}>
            <h3>🤖 AI Document Reader - Tax Breakup</h3>
            <p style={{ color: "#64748b" }}>Bill photo upload panna, Taxable + CGST/SGST/IGST + Total ah eduthidum!</p>
            <div style={{ border: "2px dashed #cbd5e1", borderRadius: 12, padding: 20, textAlign: "center", marginTop: 16 }}>
              <input type="file" accept="image/*" onChange={handleBillUpload} style={{ marginBottom: "12px" }} />
              <br />
              {billPreview ? <img src={billPreview} alt="Bill" style={{ maxWidth: "100%", maxHeight: "300px", borderRadius: "10px", marginTop: "10px" }} /> : <p>📄 Bill Photo Inga Upload Pannu Bro!</p>}
              <br />
              <button onClick={handleAiRead} disabled={aiLoading} style={{ marginTop: 12, background: aiLoading ? "#94a3b8" : "#7c3aed", color: "white", border: "none", padding: "12px 22px", borderRadius: "10px", fontWeight: "bold", cursor: "pointer" }}>{aiLoading ? "AI Reading... " + aiProgress + "% ⏳" : "🤖 AI Read Bill"}</button>
            </div>
            {aiRawText && (
              <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "12px", marginTop: "16px" }}>
                <b>📄 Bill la irunthu Padicha Text:</b>
                <pre style={{ whiteSpace: "pre-wrap", fontSize: "13px", color: "#334155", background: "white", padding: "12px", borderRadius: "8px", marginTop: "8px", maxHeight: "200px", overflow: "auto" }}>{aiRawText}</pre>
              </div>
            )}
            {(aiVendor || aiGst || aiAmount) && (
              <div style={{ background: "#f0fdf4", padding: "16px", borderRadius: "12px", marginTop: "16px" }}>
                <b>✅ AI Result - Check Panni Maathikalam Bro!</b>
                <label style={{ fontSize: 12, color: "#64748b", display: "block", marginTop: "12px" }}>Vendor / Client Name</label>
                <input value={aiVendor} onChange={(e) => setAiVendor(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} />
                <label style={{ fontSize: 12, color: "#64748b" }}>GST Number</label>
                <input value={aiGst} onChange={(e) => setAiGst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc" }} />

                <div style={{ background: "#fff", padding: "14px", borderRadius: "10px", marginTop: "8px", border: "1px solid #bbf7d0" }}>
                  <b>🧾 Tax Breakup - Bill maathiri bro!</b>
                  <label style={{ fontSize: 12, color: "#64748b", display: "block", marginTop: "10px" }}>Taxable Value ₹ (Tax poda munnadi amount)</label>
                  <input placeholder="Taxable Value ₹ - Bill la Taxable nu iruka amount" value={aiTaxable} onChange={(e) => setAiTaxable(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", fontWeight: "bold" }} />

                  {(hasCgst || !hasIgst) && (
                    <div style={{ display: "flex", gap: "10px" }}>
                      <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: "#64748b" }}>CGST Amount ₹ {aiCgstRate ? "(" + aiCgstRate + "%)" : ""}</label><input placeholder="CGST Amount ₹" value={aiCgst} onChange={(e) => setAiCgst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", background: "#fefce8" }} /></div>
                      <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: "#64748b" }}>SGST Amount ₹ {aiSgstRate ? "(" + aiSgstRate + "%)" : ""}</label><input placeholder="SGST Amount ₹" value={aiSgst} onChange={(e) => setAiSgst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", background: "#fefce8" }} /></div>
                    </div>
                  )}
                  {(hasIgst || (!hasCgst && !hasSgst)) && (
                    <div><label style={{ fontSize: 12, color: "#64748b" }}>IGST Amount ₹ {aiIgstRate ? "(" + aiIgstRate + "%)" : ""}</label><input placeholder="IGST Amount ₹" value={aiIgst} onChange={(e) => setAiIgst(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", background: "#e0e7ff" }} /></div>
                  )}

                  <div style={{ background: "#f0fdf4", padding: "10px 12px", borderRadius: "8px", marginBottom: "10px", display: "flex", justifyContent: "space-between" }}>
                    <span>Total Tax: <b>₹ {totalTax}</b></span>
                    <span style={{ fontSize: 12, color: "#64748b" }}>{hasIgst ? "IGST mattum" : "CGST + SGST"}</span>
                  </div>
                  <div style={{ background: "#dcfce7", padding: "12px", borderRadius: "8px", display: "flex", justifyContent: "space-between", fontWeight: "bold" }}>
                    <span>Last Total Value: ₹ {calcTotal}</span>
                    <span style={{ fontSize: 12, fontWeight: 400 }}>Taxable + Total Tax</span>
                  </div>
                  {!aiTaxable && <p style={{ fontSize: 12, color: "#dc2626", marginTop: "8px" }}>⚠️ Taxable Value Bill la kedaikala bro - Nee kaiyala type pannu bro - Total ah Taxable ah poda koodathu bro!</p>}
                </div>

                <label style={{ fontSize: 12, color: "#64748b", display: "block", marginTop: "10px" }}>Total Amount ₹ (Bill la "Total Amount After Tax" nu iruka amount)</label>
                <input placeholder="Total Amount ₹ - After Tax amount" value={aiAmount} onChange={(e) => setAiAmount(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "6px", border: "1px solid #ccc", fontWeight: "bold", background: "#fef3c7" }} />
                <label style={{ fontSize: 12, color: "#64748b" }}>Bill Date</label>
                <input type="date" value={aiDate} onChange={(e) => setAiDate(e.target.value)} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ccc" }} />
                <button onClick={handleSaveFromAI} style={{ background: "#16a34a", color: "white", border: "none", padding: "12px 20px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}>Save as Client ✅</button>
              </div>
            )}
          </div>
        )}
        {tab === "GST Filing" && (
          <div style={{ background: "white", borderRadius: 16, padding: 24, marginTop: 20 }}>
            <h3 style={{ marginTop: 0 }}>🧾 GST Filing Status - Live</h3>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1, background: "#dcfce7", padding: "14px", borderRadius: "12px", textAlign: "center" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{filedCount}</div><div style={{ fontSize: 12 }}>✅ Filed</div></div>
              <div style={{ flex: 1, background: "#fef9c3", padding: "14px", borderRadius: "12px", textAlign: "center" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{gstPendingCount}</div><div style={{ fontSize: 12 }}>⏳ Pending</div></div>
              <div style={{ flex: 1, background: "#fee2e2", padding: "14px", borderRadius: "12px", textAlign: "center" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{notFiledCount}</div><div style={{ fontSize: 12 }}>❌ Not Filed</div></div>
            </div>
            <input placeholder="🔍 Search GST..." value={gstSearch} onChange={(e) => setGstSearch(e.target.value)} style={{ display: "block", width: "100%", padding: "12px 14px", marginBottom: "15px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "15px" }} />
            {filteredGstClients.map((cl) => {
              const filing = getFilingStatus(cl);
              return (
                <div key={cl.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #eee" }}>
                  <div><b>{cl.name}</b><div style={{ fontSize: 12, color: "#64748b" }}>GST: {cl.gst || "No GST"}</div></div>
                  <span style={{ background: filing === "Filed" ? "#dcfce7" : filing === "Pending" ? "#fef9c3" : "#fee2e2", padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: "bold" }}>{filing}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}