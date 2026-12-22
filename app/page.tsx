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
  { name: "Articles Monitoring", icon: "🎓", desc: "CA & CMA students, attendance, stipend", color: "#9333ea" },
  { name: "CA Certificate", icon: "🏅", desc: "Issue & download certificates", color: "#ea580c" },
  { name: "DSC Handling", icon: "🔐", desc: "Manage, renew & track DSCs", color: "#0f766e" },
  { name: "Audit & ROC", icon: "🔍", desc: "MCA compliance checklist", color: "#4f46e5" },
  { name: "Loan & EMI", icon: "🏦", desc: "EMI calculator & tracking", color: "#b45309" },
  { name: "AI Reader", icon: "🤖", desc: "Bill upload, auto read", color: "#0284c7" },
  { name: "Settings", icon: "⚙️", desc: "User & access management (CA only)", color: "#475569" },
];

const returnTypes = ["GSTR-1","GSTR-3B","GSTR-4","GSTR-5","GSTR-6","GSTR-7","GSTR-8","GSTR-9","GSTR-9C","CMP-08","ITC-04","GSTR-2B"];
const roles = ["CA", "Employee", "CA Article", "CMA Article"];
const roleDefaults: any = {
  "CA": "ALL",
  "Employee": "Dashboard,Clients,GST,Income Tax,TDS / TCS",
  "CA Article": "Dashboard,Articles Monitoring",
  "CMA Article": "Dashboard,Articles Monitoring",
};

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loginId, setLoginId] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [uName, setUName] = useState("");
  const [uUsername, setUUsername] = useState("");
  const [uPassword, setUPassword] = useState("");
  const [uRole, setURole] = useState("Employee");
  const [uPerms, setUPerms] = useState<string[]>(roleDefaults["Employee"].split(","));
  const [newPass, setNewPass] = useState("");

  const [tab, setTab] = useState("Dashboard");
  const [clients, setClients] = useState<any[]>([]);
  const [filings, setFilings] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [pan, setPan] = useState("");
  const [gst, setGst] = useState("");
  const [cin, setCin] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [gClient, setGClient] = useState("");
  const [gType, setGType] = useState("GSTR-3B");
  const [gYear, setGYear] = useState("2025-2026");
  const [gMonth, setGMonth] = useState("February");
  const [gDue, setGDue] = useState("");
  const [gTaxable, setGTaxable] = useState("");
  const [gIgst, setGIgst] = useState("");
  const [gCgst, setGCgst] = useState("");
  const [gSgst, setGSgst] = useState("");
  const [gArn, setGArn] = useState("");
  const [gFiledDate, setGFiledDate] = useState("");
  const [gItcBooks, setGItcBooks] = useState("");
  const [gItc2b, setGItc2b] = useState("");
  const [gSearch, setGSearch] = useState("");
  const [dClient, setDClient] = useState("");
  const [dYear, setDYear] = useState("");
  const [aType, setAType] = useState("CA");
  const [aFilter, setAFilter] = useState("All");
  const [aName, setAName] = useState("");
  const [aReg, setAReg] = useState("");
  const [aPrincipal, setAPrincipal] = useState("");
  const [aLevel, setALevel] = useState("Inter");
  const [aStart, setAStart] = useState("");
  const [aEnd, setAEnd] = useState("");
  const [aStipend, setAStipend] = useState("");
  const [aLeaveTaken, setALeaveTaken] = useState("");
  const [aLeaveAllowed, setALeaveAllowed] = useState("");
  const [aPhone, setAPhone] = useState("");
  const [aEmail, setAEmail] = useState("");
  const [aSearch, setASearch] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("smartca_user");
    if (saved) setUser(JSON.parse(saved));
    supabase.from("clients").select("*").then(({ data }) => data && setClients(data));
    supabase.from("gst_filings").select("*").order("created_at", { ascending: false })
      .then(({ data }) => data && setFilings(data));
    supabase.from("articles").select("*").order("created_at", { ascending: false })
      .then(({ data }) => data && setArticles(data));
    supabase.from("attendance").select("*").then(({ data }) => data && setAttendance(data));
    supabase.from("stipend_payments").select("*").then(({ data }) => data && setPayments(data));
    supabase.from("app_users").select("*").order("created_at", { ascending: true })
      .then(({ data }) => data && setUsers(data));
  }, []);

  const isCA = user?.role === "CA";
  const canAccess = (moduleName: string) => {
    if (!user) return false;
    if (moduleName === "Settings") return isCA;
    if (isCA || user.permissions === "ALL") return true;
    return (user.permissions || "").split(",").includes(moduleName);
  };
  const visibleModules = modules.filter(m => canAccess(m.name));

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const thisMonth = today.slice(0, 7);
  const monthLabel = now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const totalTaxInput = Number(gIgst || 0) + Number(gCgst || 0) + Number(gSgst || 0);
  const gstPending = filings.filter(f => f.status === "Pending").length;
  const gstFiled = filings.filter(f => f.status === "Filed").length;
  const activeArticles = articles.filter(a => a.status === "Active");
  const caStudents = articles.filter(a => (a.student_type || "CA") === "CA");
  const cmaStudents = articles.filter(a => a.student_type === "CMA");
  const todayAtt = attendance.filter(x => x.att_date === today);
  const presentToday = todayAtt.filter(x => x.status === "Present").length;
  const absentToday = todayAtt.filter(x => x.status === "Absent").length;
  const leaveToday = todayAtt.filter(x => x.status === "Leave").length;
  const stipendPaidIds = payments.filter(p => p.month === thisMonth).map(p => p.student_id);
  const stipendPending = activeArticles.filter(a => !stipendPaidIds.includes(a.id));

  const s = search.toLowerCase();
  const filtered = clients.filter(c =>
    (c.name || "").toLowerCase().includes(s) || (c.pan || "").toLowerCase().includes(s) ||
    (c.gst || "").toLowerCase().includes(s) || (c.cin || "").toLowerCase().includes(s) ||
    (c.phone || "").includes(s)
  );
  const filteredFilings = filings.filter(f =>
    (f.client_name || "").toLowerCase().includes(gSearch.toLowerCase()) ||
    (f.return_type || "").toLowerCase().includes(gSearch.toLowerCase()) ||
    (f.period || "").toLowerCase().includes(gSearch.toLowerCase()) ||
    (f.arn || "").toLowerCase().includes(gSearch.toLowerCase()) ||
    (f.status || "").toLowerCase().includes(gSearch.toLowerCase())
  );
  const filteredArticles = articles.filter(a =>
    (aFilter === "All" || (a.student_type || "CA") === aFilter) &&
    ((a.name || "").toLowerCase().includes(aSearch.toLowerCase()) ||
    (a.reg_no || "").toLowerCase().includes(aSearch.toLowerCase()) ||
    (a.principal || "").toLowerCase().includes(aSearch.toLowerCase()) ||
    (a.level || "").toLowerCase().includes(aSearch.toLowerCase()) ||
    (a.status || "").toLowerCase().includes(aSearch.toLowerCase()))
  );
  const downloadRows = filings.filter(f =>
    (!dClient || f.client_name === dClient) &&
    (!dYear || (f.period || "").includes(dYear))
  );

  const taxOf = (f: any) => f ? Number(f.igst || 0) + Number(f.cgst || 0) + Number(f.sgst || 0) || Number(f.tax_amount || 0) : 0;

  const reconKeys = Array.from(new Set(filings.map(f => `${f.client_name}|${f.period}`)));
  const recon = reconKeys.map(key => {
    const [client, period] = key.split("|");
    const g1 = filings.find(f => f.client_name === client && f.period === period && f.return_type === "GSTR-1");
    const g3 = filings.find(f => f.client_name === client && f.period === period && f.return_type === "GSTR-3B");
    const d = (k: string) => Number(g1?.[k] || 0) - Number(g3?.[k] || 0);
    const diffs = { taxable: d("taxable_value"), igst: d("igst"), cgst: d("cgst"), sgst: d("sgst") };
    const matched = !!g1 && !!g3 && Object.values(diffs).every(v => v === 0);
    return { client, period, g1, g3, diffs, matched };
  });

  const itcRows = filings.filter(f => Number(f.itc_books || 0) > 0 || Number(f.itc_2b || 0) > 0);
  const current = modules.find(m => m.name === tab);
  const input = { display: "block", width: "100%", padding: 11, marginBottom: 10, borderRadius: 8, border: "1px solid #cbd5e1" } as const;
  const btn = (bg: string) => ({ background: bg, color: "white", border: "none", padding: "10px 16px", borderRadius: 8, fontWeight: 700, cursor: "pointer" } as const);
  const money = (v: any) => "₹" + Math.round(Number(v || 0)).toLocaleString("en-IN");
  const esc = (v: any) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");

  async function login() {
    const { data, error } = await supabase.from("app_users").select("*")
      .eq("username", loginId.trim()).eq("password", loginPass).single();
    if (error || !data) return alert("Username illa Password wrong bro! ❌");
    if (data.status !== "Active") return alert("Indha login CA block pannirukaru bro! 🚫");
    setUser(data);
    localStorage.setItem("smartca_user", JSON.stringify(data));
    setTab("Dashboard");
    alert(`Welcome ${data.full_name || data.username} bro! 🔥`);
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("smartca_user");
    setLoginPass("");
  }

  async function createUser() {
    if (!isCA) return alert("CA mattum dhan user create panna mudiyum bro!");
    if (!uUsername || !uPassword) return alert("Username + Password podu bro!");
    const permissions = uRole === "CA" ? "ALL" : uPerms.join(",");
    const { data, error } = await supabase.from("app_users").insert([{
      username: uUsername.trim(), password: uPassword, full_name: uName,
      role: uRole, permissions, status: "Active"
    }]).select();
    if (error) return alert(error.message);
    if (data) {
      setUsers([...users, ...data]);
      setUName(""); setUUsername(""); setUPassword("");
      alert(`${uRole} login create aayiduchu bro! 🔥`);
    }
  }

  async function togglePermission(u: any, moduleName: string) {
    if (!isCA) return alert("CA mattum dhan access change panna mudiyum bro!");
    if (u.role === "CA") return alert("CA ku ella access um irukum bro!");
    const perms = (u.permissions || "").split(",").filter(Boolean);
    const next = perms.includes(moduleName)
      ? perms.filter((p: string) => p !== moduleName)
      : [...perms, moduleName];
    const permissions = next.join(",");
    const { error } = await supabase.from("app_users").update({ permissions }).eq("id", u.id);
    if (error) return alert(error.message);
    setUsers(users.map(x => x.id === u.id ? { ...x, permissions } : x));
  }

  async function toggleUserStatus(u: any) {
    if (!isCA) return;
    const status = u.status === "Active" ? "Blocked" : "Active";
    const { error } = await supabase.from("app_users").update({ status }).eq("id", u.id);
    if (error) return alert(error.message);
    setUsers(users.map(x => x.id === u.id ? { ...x, status } : x));
  }

  async function changeMyPassword() {
    if (!newPass) return alert("Pudhu password podu bro!");
    const { error } = await supabase.from("app_users").update({ password: newPass }).eq("id", user.id);
    if (error) return alert(error.message);
    setNewPass("");
    alert("Password change aayiduchu bro! 🔐");
  }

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
    const end = f.filed_date ? new Date(f.filed_date) : new Date();
    const days = Math.floor((end.getTime() - new Date(f.due_date).getTime()) / 86400000);
    if (days <= 0) return { days: 0, fee: 0, interest: 0, total: 0 };
    const tax = taxOf(f);
    const fee = days * (tax > 0 ? 50 : 20);
    const interest = tax * 0.18 * days / 365;
    return { days, fee, interest, total: fee + interest };
  }

  function articleProgress(a: any) {
    if (!a.start_date || !a.end_date) return { pct: 0, doneDays: 0, balanceDays: 0, totalDays: 0 };
    const start = new Date(a.start_date).getTime();
    const end = new Date(a.end_date).getTime();
    const totalDays = Math.max(1, Math.round((end - start) / 86400000));
    const doneDays = Math.min(totalDays, Math.max(0, Math.round((Date.now() - start) / 86400000)));
    return { pct: Math.round(doneDays / totalDays * 100), doneDays, balanceDays: Math.max(0, totalDays - doneDays), totalDays };
  }

  function attendanceOf(a: any) {
    const mine = attendance.filter(x => x.student_id === a.id);
    const present = mine.filter(x => x.status === "Present").length;
    const pct = mine.length ? Math.round(present / mine.length * 100) : 0;
    const todayStatus = mine.find(x => x.att_date === today)?.status || "";
    return { total: mine.length, present, pct, todayStatus };
  }

  function saveCSV(filename: string, head: string[], rows: any[][]) {
    const lines = [head, ...rows].map(r =>
      r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
    const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function printHTML(title: string, body: string, landscape = true) {
    const w = window.open("", "_blank");
    if (!w) return alert("Popup block aayiduchu bro! Browser la popup allow pannunga");
    w.document.write(`<!DOCTYPE html><html><head><title>${esc(title)}</title>
      <style>
        @page { size: A4 ${landscape ? "landscape" : "portrait"}; margin: 12mm; }
        body { font-family: Arial, sans-serif; color: #0f172a; }
        h1 { font-size: 20px; margin: 0; }
        p.sub { color: #64748b; font-size: 12px; margin: 4px 0 14px; }
        table { width: 100%; border-collapse: collapse; font-size: 10px; }
        th { background: #0f172a; color: white; padding: 7px 6px; text-align: left; }
        td { padding: 6px; border-bottom: 1px solid #e2e8f0; }
        tr.total td { font-weight: bold; background: #f1f5f9; border-top: 2px solid #0f172a; }
        .foot { margin-top: 14px; font-size: 10px; color: #94a3b8; }
      </style></head><body>${body}
      <script>window.onload = function(){ window.print(); }<\/script>
      </body></html>`);
    w.document.close();
  }

  function downloadPDF(title: string, subtitle: string, head: string[], rows: any[][]) {
    printHTML(title, `
      <h1>${esc(title)}</h1><p class="sub">${esc(subtitle)}</p>
      <table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r =>
        `<tr class="${r[0] === "TOTAL" ? "total" : ""}">${r.map(v => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}
      </tbody></table>
      <div class="foot">Smart CA Pro | Generated on ${new Date().toLocaleDateString("en-IN")}</div>`);
  }

  function idCardPDF(a: any) {
    const type = a.student_type || "CA";
    const color = type === "CA" ? "#9333ea" : "#db2777";
    printHTML(`${a.name} ID Card`, `
      <div style="width:340px;margin:30px auto;border:3px solid ${color};border-radius:20px;overflow:hidden;text-align:center">
        <div style="background:${color};color:white;padding:18px">
          <div style="font-size:22px;font-weight:bold">Smart CA Pro</div>
          <div style="font-size:12px">Auditor Office</div>
        </div>
        <div style="padding:22px">
          <div style="width:90px;height:90px;margin:0 auto;border-radius:50%;background:#f1f5f9;display:flex;align-items:center;justify-content:center;font-size:42px">🎓</div>
          <h2 style="margin:14px 0 4px">${esc(a.name)}</h2>
          <div style="display:inline-block;background:${color};color:white;padding:4px 16px;border-radius:20px;font-weight:bold;font-size:13px">${type} Student - ${esc(a.level || "")}</div>
          <table style="margin-top:18px;font-size:13px;text-align:left">
            <tr><td style="color:#64748b">Registration No</td><td><b>${esc(a.reg_no || "-")}</b></td></tr>
            <tr><td style="color:#64748b">Principal ${type}</td><td><b>${esc(a.principal || "-")}</b></td></tr>
            <tr><td style="color:#64748b">Training Period</td><td><b>${esc(a.start_date || "-")} to ${esc(a.end_date || "-")}</b></td></tr>
            <tr><td style="color:#64748b">Phone</td><td><b>${esc(a.phone || "-")}</b></td></tr>
            <tr><td style="color:#64748b">Email</td><td><b>${esc(a.email || "-")}</b></td></tr>
          </table>
        </div>
        <div style="background:#f8fafc;padding:12px;font-size:11px;color:#64748b">Valid till ${esc(a.end_date || "-")}</div>
      </div>`, false);
  }

  function certificatePDF(a: any) {
    const type = a.student_type || "CA";
    const color = type === "CA" ? "#9333ea" : "#db2777";
    printHTML(`${a.name} Certificate`, `
      <div style="border:6px double ${color};border-radius:16px;padding:50px 60px;text-align:center;margin-top:20px">
        <div style="font-size:44px">🏅</div>
        <h1 style="font-size:32px;margin:10px 0">Certificate of Training</h1>
        <p class="sub" style="font-size:14px">Smart CA Pro - Auditor Office</p>
        <p style="font-size:16px;line-height:1.9;margin-top:26px">
          This is to certify that <b style="font-size:20px;color:${color}">${esc(a.name)}</b><br/>
          Registration No: <b>${esc(a.reg_no || "-")}</b> has undergone
          ${type === "CA" ? "Articleship" : "Practical Training"} as a <b>${type} ${esc(a.level || "")}</b> student<br/>
          under <b>${esc(a.principal || "-")}</b> from <b>${esc(a.start_date || "-")}</b> to <b>${esc(a.end_date || "-")}</b>.
        </p>
        <div style="display:flex;justify-content:space-between;margin-top:60px;font-size:13px">
          <div>Date: ${new Date().toLocaleDateString("en-IN")}</div>
          <div>___________________<br/><b>${esc(a.principal || "Principal")}</b><br/>Principal ${type}</div>
        </div>
      </div>`);
  }

  function gstData() {
    const head = ["Client Name","GSTIN","Return","Period","Taxable Value","IGST","CGST","SGST","Total Tax","ITC Books","ITC 2B","ITC Diff","Due Date","Filed Date","ARN","Status"];
    const rows: any[][] = downloadRows.map(f => [
      f.client_name, f.gstin || "", f.return_type, f.period || "",
      f.taxable_value || 0, f.igst || 0, f.cgst || 0, f.sgst || 0, taxOf(f),
      f.itc_books || 0, f.itc_2b || 0, Number(f.itc_books || 0) - Number(f.itc_2b || 0),
      f.due_date || "", f.filed_date || "", f.arn || "", f.status || ""
    ]);
    const total = (k: string) => downloadRows.reduce((a, f) => a + Number(f[k] || 0), 0);
    rows.push(["TOTAL","","","", total("taxable_value"), total("igst"), total("cgst"), total("sgst"),
      downloadRows.reduce((a, f) => a + taxOf(f), 0), total("itc_books"), total("itc_2b"),
      total("itc_books") - total("itc_2b"), "","","",""]);
    return { head, rows };
  }

  function downloadGSTExcel() {
    if (downloadRows.length === 0) return alert("Download panna data illa bro!");
    const { head, rows } = gstData();
    saveCSV(`${(dClient || "All-Clients").replace(/\s+/g, "-")}-GST-${dYear || "All-Years"}.csv`, head, rows);
    alert("Excel Download Aayiduchu bro! 📥");
  }

  function downloadGSTPDF() {
    if (downloadRows.length === 0) return alert("Download panna data illa bro!");
    const { head, rows } = gstData();
    const client = clients.find(c => c.name === dClient);
    downloadPDF(
      `${dClient || "All Clients"} - GST Report`,
      `${client?.gst ? "GSTIN: " + client.gst + " | " : ""}Financial Year: ${dYear || "All Years"} | Total Returns: ${downloadRows.length}`,
      head, rows
    );
  }

  function articlesData() {
    const head = ["Type","Name","Reg No","Principal","Level","Start","End","Days Done","Days Balance","Progress %","Attendance %","Stipend","Stipend This Month","Leave Allowed","Leave Taken","Leave Balance","Phone","Email","Status"];
    const rows: any[][] = filteredArticles.map(a => {
      const p = articleProgress(a);
      const att = attendanceOf(a);
      return [a.student_type || "CA", a.name, a.reg_no || "", a.principal || "", a.level || "",
        a.start_date || "", a.end_date || "", p.doneDays, p.balanceDays, p.pct, att.pct, a.stipend || 0,
        stipendPaidIds.includes(a.id) ? "Paid" : "Pending",
        a.leave_allowed || 0, a.leave_taken || 0,
        Number(a.leave_allowed || 0) - Number(a.leave_taken || 0), a.phone || "", a.email || "", a.status || ""];
    });
    return { head, rows };
  }

  function downloadArticlesExcel() {
    if (filteredArticles.length === 0) return alert("Download panna data illa bro!");
    const { head, rows } = articlesData();
    saveCSV(`${aFilter === "All" ? "CA-CMA" : aFilter}-Students.csv`, head, rows);
    alert("Excel Download Aayiduchu bro! 📥");
  }

  function downloadArticlesPDF() {
    if (filteredArticles.length === 0) return alert("Download panna data illa bro!");
    const { head, rows } = articlesData();
    downloadPDF(
      `${aFilter === "All" ? "CA & CMA" : aFilter} Students Report`,
      `Total Students: ${filteredArticles.length} | CA: ${caStudents.length} | CMA: ${cmaStudents.length}`,
      head, rows
    );
  }

  async function markAttendance(a: any, status: string) {
    const existing = attendance.find(x => x.student_id === a.id && x.att_date === today);
    if (existing) {
      const { error } = await supabase.from("attendance").update({ status }).eq("id", existing.id);
      if (error) return alert(error.message);
      setAttendance(attendance.map(x => x.id === existing.id ? { ...x, status } : x));
    } else {
      const { data, error } = await supabase.from("attendance").insert([{
        student_id: a.id, student_name: a.name, att_date: today, status
      }]).select();
      if (error) return alert(error.message);
      if (data) setAttendance([...attendance, ...data]);
    }
  }

  async function toggleStipend(a: any) {
    const existing = payments.find(p => p.student_id === a.id && p.month === thisMonth);
    if (existing) {
      await supabase.from("stipend_payments").delete().eq("id", existing.id);
      setPayments(payments.filter(p => p.id !== existing.id));
    } else {
      const { data, error } = await supabase.from("stipend_payments").insert([{
        student_id: a.id, student_name: a.name, month: thisMonth,
        amount: Number(a.stipend || 0), paid_date: today
      }]).select();
      if (error) return alert(error.message);
      if (data) { setPayments([...payments, ...data]); alert(`${a.name} stipend Paid nu mark aayiduchu bro! 💰`); }
    }
  }

  async function addClient() {
    if (!name) return alert("Name podu bro!");
    const { data, error } = await supabase.from("clients").insert([{
      name, pan: pan.toUpperCase(), gst: gst.toUpperCase(), cin: cin.toUpperCase(),
      address, phone, email, status: "Active"
    }]).select();
    if (error) return alert(error.message);
    if (data) {
      setClients([...clients, ...data]);
      setName(""); setPan(""); setGst(""); setCin(""); setAddress(""); setPhone(""); setEmail("");
      setShowForm(false); alert("Client Add Aayiduchu bro! 🔥");
    }
  }

  async function addFiling() {
    if (!gClient) return alert("Client select pannu bro!");
    const client = clients.find(c => c.name === gClient);
    const { data, error } = await supabase.from("gst_filings").insert([{
      client_name: gClient, gstin: client?.gst || "", return_type: gType,
      period: `${gMonth} ${gYear}`, due_date: gDue || null,
      status: gArn || gFiledDate ? "Filed" : "Pending",
      taxable_value: Number(gTaxable || 0),
      igst: Number(gIgst || 0), cgst: Number(gCgst || 0), sgst: Number(gSgst || 0),
      tax_amount: totalTaxInput,
      arn: gArn.toUpperCase(), filed_date: gFiledDate || null,
      itc_books: Number(gItcBooks || 0), itc_2b: Number(gItc2b || 0)
    }]).select();
    if (error) return alert(error.message);
    if (data) {
      setFilings([...data, ...filings]);
      setGDue(""); setGTaxable(""); setGIgst(""); setGCgst(""); setGSgst("");
      setGArn(""); setGFiledDate(""); setGItcBooks(""); setGItc2b("");
      alert("GST Filing Add Aayiduchu bro! 🔥");
    }
  }

  async function addArticle() {
    if (!aName) return alert("Student name podu bro!");
    const { data, error } = await supabase.from("articles").insert([{
      student_type: aType,
      name: aName, reg_no: aReg.toUpperCase(), principal: aPrincipal, level: aLevel,
      start_date: aStart || null, end_date: aEnd || null,
      stipend: Number(aStipend || 0),
      leave_taken: Number(aLeaveTaken || 0), leave_allowed: Number(aLeaveAllowed || 0),
      phone: aPhone, email: aEmail, status: "Active"
    }]).select();
    if (error) return alert(error.message);
    if (data) {
      setArticles([...data, ...articles]);
      setAName(""); setAReg(""); setAPrincipal(""); setAStart(""); setAEnd("");
      setAStipend(""); setALeaveTaken(""); setALeaveAllowed(""); setAPhone(""); setAEmail("");
      alert(`${aType} Student Add Aayiduchu bro! 🎓`);
    }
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
    const filed_date = status === "Filed" ? today : null;
    const { error } = await supabase.from("gst_filings").update({ status, filed_date }).eq("id", f.id);
    if (error) return alert(error.message);
    setFilings(filings.map(x => x.id === f.id ? { ...x, status, filed_date } : x));
  }

  async function deleteRow(table: string, id: any) {
    if (!confirm("Delete pannava bro?")) return;
    await supabase.from(table).delete().eq("id", id);
    if (table === "clients") setClients(clients.filter(c => c.id !== id));
    else if (table === "articles") setArticles(articles.filter(a => a.id !== id));
    else if (table === "app_users") setUsers(users.filter(u => u.id !== id));
    else setFilings(filings.filter(f => f.id !== id));
  }

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f172a", fontFamily: "sans-serif", padding: 20 }}>
        <div style={{ background: "white", borderRadius: 20, padding: 36, width: "100%", maxWidth: 400, textAlign: "center" }}>
          <div style={{ fontSize: 52 }}>📊</div>
          <h1 style={{ margin: "6px 0 2px" }}>Smart CA Pro</h1>
          <p style={{ color: "#64748b", marginTop: 0 }}>CA Office Management</p>
          <div style={{ textAlign: "left", marginTop: 24 }}>
            <label style={{ fontSize: 13, color: "#64748b" }}>Username</label>
            <input placeholder="Username podunga" value={loginId} onChange={e => setLoginId(e.target.value)} style={input} />
            <label style={{ fontSize: 13, color: "#64748b" }}>Password</label>
            <input type="password" placeholder="Password podunga" value={loginPass}
              onChange={e => setLoginPass(e.target.value)}
              onKeyDown={e => e.key === "Enter" && login()} style={input} />
          </div>
          <button onClick={login} style={{ ...btn("#2563eb"), width: "100%", padding: 14, fontSize: 16, marginTop: 8 }}>
            🔐 Login
          </button>
          <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 16 }}>
            👑 CA &nbsp;|&nbsp; 👨‍💼 Employee &nbsp;|&nbsp; 🎓 CA Article &nbsp;|&nbsp; 🎓 CMA Article
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif", background: "#f1f5f9" }}>
      <div style={{ width: 250, background: "#0f172a", color: "white", padding: 18, position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        <h2 style={{ margin: 0 }}>📊 Smart CA Pro</h2>
        <p style={{ color: "#94a3b8", fontSize: 13 }}>CA Office Management</p>
        <div style={{ background: "#1e293b", borderRadius: 12, padding: 12, marginTop: 16 }}>
          <b>{user.full_name || user.username}</b>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            {user.role === "CA" ? "👑" : user.role === "Employee" ? "👨‍💼" : "🎓"} {user.role}
          </div>
          <button onClick={logout} style={{ ...btn("#dc2626"), width: "100%", marginTop: 10, padding: 8 }}>
            🚪 Logout
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 18 }}>
          {visibleModules.map(m => (
            <button key={m.name} onClick={() => setTab(m.name)}
              style={{ textAlign: "left", padding: "11px 13px", borderRadius: 10, border: "none", cursor: "pointer", color: "white", background: tab === m.name ? "#2563eb" : "transparent", fontWeight: tab === m.name ? 700 : 400 }}>
              {m.icon} {m.name}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, padding: 28 }}>
        <h1 style={{ margin: 0 }}>{current?.icon} {tab}</h1>
        <p style={{ color: "#64748b" }}>{current?.desc}</p>

        {!canAccess(tab) && (
          <div style={{ background: "white", borderRadius: 16, padding: 30, marginTop: 20, textAlign: "center" }}>
            <div style={{ fontSize: 55 }}>🚫</div>
            <h2>Access Illa Bro</h2>
            <p style={{ color: "#64748b" }}>Indha module ku CA access kudukala. CA kitta kelunga bro.</p>
          </div>
        )}

        {canAccess(tab) && tab === "Dashboard" && (
          <div>
            <div style={{ display: "flex", gap: 16, marginTop: 20, flexWrap: "wrap" }}>
              {[
                { t: "Total Clients", v: clients.length, c: "#2563eb" },
                { t: "GST Pending", v: gstPending, c: "#d97706" },
                { t: "GST Filed", v: gstFiled, c: "#059669" },
                { t: "🔴 GST Overdue", v: filings.filter(f => dueAlert(f).text.includes("Overdue")).length, c: "#dc2626" },
                { t: "🎓 CA Students", v: caStudents.filter(a => a.status === "Active").length, c: "#9333ea" },
                { t: "🎓 CMA Students", v: cmaStudents.filter(a => a.status === "Active").length, c: "#db2777" },
                { t: "📅 Present Today", v: `${presentToday}/${activeArticles.length}`, c: "#16a34a" },
                { t: "💰 Stipend Pending", v: stipendPending.length, c: "#ea580c" },
              ].map(c => (
                <div key={c.t} style={{ flex: 1, minWidth: 140, background: "white", padding: 20, borderRadius: 16, borderTop: `5px solid ${c.c}` }}>
                  <div style={{ color: "#64748b", fontSize: 13 }}>{c.t}</div>
                  <div style={{ fontSize: 28, fontWeight: 800 }}>{c.v}</div>
                </div>
              ))}
            </div>
            <h3 style={{ marginTop: 30 }}>Ungaluku Access Iruka Modules</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 16 }}>
              {visibleModules.filter(m => m.name !== "Dashboard").map(m => (
                <div key={m.name} onClick={() => setTab(m.name)} style={{ background: "white", padding: 20, borderRadius: 16, cursor: "pointer" }}>
                  <div style={{ fontSize: 32 }}>{m.icon}</div><b>{m.name}</b>
                  <p style={{ color: "#64748b", fontSize: 13 }}>{m.desc}</p>
                  <span style={{ color: m.color, fontWeight: 700, fontSize: 13 }}>Open →</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {canAccess(tab) && tab === "Settings" && isCA && (
          <div style={{ marginTop: 20 }}>
            <div style={{ background: "white", borderRadius: 16, padding: 22 }}>
              <h3 style={{ marginTop: 0 }}>👑 Pudhu Login Create Pannunga</h3>
              <label style={{ fontSize: 13, color: "#64748b" }}>Full Name</label>
              <input placeholder="Example: Priya Sharma" value={uName} onChange={e => setUName(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Username (Login ID)</label>
              <input placeholder="Example: priya01" value={uUsername} onChange={e => setUUsername(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Password</label>
              <input placeholder="Password set pannunga" value={uPassword} onChange={e => setUPassword(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Role</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                {roles.map(r => (
                  <button key={r} onClick={() => { setURole(r); setUPerms(roleDefaults[r] === "ALL" ? [] : roleDefaults[r].split(",")); }}
                    style={{ ...btn(uRole === r ? "#2563eb" : "#e2e8f0"), color: uRole === r ? "white" : "#334155" }}>
                    {r === "CA" ? "👑" : r === "Employee" ? "👨‍💼" : "🎓"} {r}
                  </button>
                ))}
              </div>
              {uRole !== "CA" && (
                <div style={{ background: "#f8fafc", borderRadius: 12, padding: 16, marginBottom: 14 }}>
                  <b style={{ fontSize: 14 }}>🔑 Endha Module Access Kudukalam?</b>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 12 }}>
                    {modules.filter(m => m.name !== "Settings").map(m => (
                      <label key={m.name} style={{ fontSize: 14, cursor: "pointer" }}>
                        <input type="checkbox" checked={uPerms.includes(m.name)}
                          onChange={() => setUPerms(uPerms.includes(m.name)
                            ? uPerms.filter(p => p !== m.name)
                            : [...uPerms, m.name])} /> {m.icon} {m.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              {uRole === "CA" && <p style={{ color: "#9333ea", fontWeight: 700 }}>👑 CA ku ella module um access varum bro</p>}
              <button onClick={createUser} style={btn("#16a34a")}>+ Create Login</button>
            </div>

            <div style={{ background: "white", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>👥 Ella Login Users ({users.length})</h3>
              {users.map(u => (
                <div key={u.id} style={{ border: "1px solid #e2e8f0", borderRadius: 14, padding: 16, marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <b style={{ fontSize: 16 }}>{u.full_name || u.username}</b>{" "}
                      <span style={{ background: u.role === "CA" ? "#9333ea" : u.role === "Employee" ? "#2563eb" : u.role === "CA Article" ? "#db2777" : "#ea580c", color: "white", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                        {u.role}
                      </span>{" "}
                      <span style={{ background: u.status === "Active" ? "#dcfce7" : "#fee2e2", color: u.status === "Active" ? "#16a34a" : "#dc2626", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                        {u.status}
                      </span>
                      <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                        Username: <b>{u.username}</b> | Password: <b>{u.password}</b>
                      </div>
                    </div>
                    {u.id !== user.id && (
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => toggleUserStatus(u)} style={btn(u.status === "Active" ? "#d97706" : "#16a34a")}>
                          {u.status === "Active" ? "🚫 Block" : "✅ Unblock"}
                        </button>
                        <button onClick={() => deleteRow("app_users", u.id)} style={btn("#ef4444")}>Delete</button>
                      </div>
                    )}
                  </div>
                  {u.role === "CA"
                    ? <p style={{ color: "#9333ea", fontWeight: 700, fontSize: 13, marginBottom: 0 }}>👑 Ella module um access iruku</p>
                    : (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 12 }}>
                        {modules.filter(m => m.name !== "Settings").map(m => (
                          <label key={m.name} style={{ fontSize: 13, cursor: "pointer" }}>
                            <input type="checkbox"
                              checked={(u.permissions || "").split(",").includes(m.name)}
                              onChange={() => togglePermission(u, m.name)} /> {m.icon} {m.name}
                          </label>
                        ))}
                      </div>
                    )}
                </div>
              ))}
            </div>

            <div style={{ background: "white", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>🔐 En Password Change</h3>
              <input placeholder="Pudhu password podunga" value={newPass} onChange={e => setNewPass(e.target.value)} style={input} />
              <button onClick={changeMyPassword} style={btn("#2563eb")}>Change Password</button>
            </div>
          </div>
        )}

        {canAccess(tab) && tab === "Clients" && (
          <div style={{ background: "white", borderRadius: 16, padding: 22, marginTop: 20 }}>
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
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "16px 0", borderBottom: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: 14, lineHeight: 1.7 }}>
                  <b style={{ fontSize: 17 }}>{c.name}</b>
                  <div>PAN: <b>{c.pan || "-"}</b> &nbsp;|&nbsp; GSTIN: <b>{c.gst || "-"}</b> &nbsp;|&nbsp; CIN: <b>{c.cin || "-"}</b></div>
                  <div style={{ color: "#475569" }}>🏠 {c.address || "-"}</div>
                  <div style={{ color: "#475569" }}>📞 {c.phone || "-"} &nbsp;|&nbsp; ✉️ {c.email || "-"}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {canAccess("GST") && <button onClick={() => { setDClient(c.name); setTab("GST"); }} style={btn("#2563eb")}>📥 GST Data</button>}
                  <button onClick={() => deleteRow("clients", c.id)} style={btn("#ef4444")}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {canAccess(tab) && tab === "GST" && (
          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              {[
                { t: "Total Filings", v: filings.length },
                { t: "⏳ Pending", v: gstPending },
                { t: "✅ Filed", v: gstFiled },
                { t: "🔴 Overdue", v: filings.filter(f => dueAlert(f).text.includes("Overdue")).length },
              ].map(c => (
                <div key={c.t} style={{ flex: 1, minWidth: 150, background: "white", padding: 18, borderRadius: 16 }}>
                  <div style={{ color: "#64748b", fontSize: 13 }}>{c.t}</div>
                  <div style={{ fontSize: 28, fontWeight: 800 }}>{c.v}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "#eff6ff", border: "2px solid #bfdbfe", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>📥 Company GST Data Download</h3>
              <label style={{ fontSize: 13, color: "#64748b" }}>Company / Client</label>
              <select value={dClient} onChange={e => setDClient(e.target.value)} style={input}>
                <option value="">Ella Client um</option>
                {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <label style={{ fontSize: 13, color: "#64748b" }}>Financial Year</label>
              <select value={dYear} onChange={e => setDYear(e.target.value)} style={input}>
                <option value="">Ella Year um</option>
                <option>2022-2023</option><option>2023-2024</option><option>2024-2025</option>
                <option>2025-2026</option><option>2026-2027</option><option>2027-2028</option><option>2028-2029</option>
              </select>
              <p style={{ color: "#475569", fontSize: 14 }}>
                Download la <b>{downloadRows.length} return</b> varum bro
                {dClient && <> — <b>{dClient}</b></>}{dYear && <> — <b>{dYear}</b></>}
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button onClick={downloadGSTExcel} style={btn("#16a34a")}>📥 Download Excel</button>
                <button onClick={downloadGSTPDF} style={btn("#dc2626")}>📄 Download PDF</button>
              </div>
            </div>

            <div style={{ background: "white", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>+ Add GST Filing</h3>
              <label style={{ fontSize: 13, color: "#64748b" }}>Client</label>
              <select value={gClient} onChange={e => setGClient(e.target.value)} style={input}>
                <option value="">Client Select Pannunga</option>
                {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <label style={{ fontSize: 13, color: "#64748b" }}>Return Type</label>
              <select value={gType} onChange={e => setGType(e.target.value)} style={input}>
                {returnTypes.map(r => <option key={r}>{r}</option>)}
              </select>
              <label style={{ fontSize: 13, color: "#64748b" }}>Financial Year</label>
              <select value={gYear} onChange={e => setGYear(e.target.value)} style={input}>
                <option>2022-2023</option><option>2023-2024</option><option>2024-2025</option>
                <option>2025-2026</option><option>2026-2027</option><option>2027-2028</option><option>2028-2029</option>
              </select>
              <label style={{ fontSize: 13, color: "#64748b" }}>Period (Month)</label>
              <select value={gMonth} onChange={e => setGMonth(e.target.value)} style={input}>
                {["April","May","June","July","August","September","October","November","December","January","February","March","Annual"].map(m => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: 16, marginBottom: 14 }}>
                <b>🧾 Output Tax Breakup</b>
                <div style={{ height: 10 }} />
                <label style={{ fontSize: 13, color: "#64748b" }}>Taxable Value (₹)</label>
                <input type="number" placeholder="Example: 100000" value={gTaxable} onChange={e => setGTaxable(e.target.value)} style={input} />
                <label style={{ fontSize: 13, color: "#64748b" }}>IGST (₹)</label>
                <input type="number" placeholder="Example: 0" value={gIgst} onChange={e => setGIgst(e.target.value)} style={input} />
                <label style={{ fontSize: 13, color: "#64748b" }}>CGST (₹)</label>
                <input type="number" placeholder="Example: 9000" value={gCgst} onChange={e => setGCgst(e.target.value)} style={input} />
                <label style={{ fontSize: 13, color: "#64748b" }}>SGST (₹)</label>
                <input type="number" placeholder="Example: 9000" value={gSgst} onChange={e => setGSgst(e.target.value)} style={input} />
                <div style={{ fontWeight: 800, fontSize: 17 }}>Total Tax: {money(totalTaxInput)}</div>
              </div>
              <label style={{ fontSize: 13, color: "#64748b" }}>ITC - Books / Purchase Register (₹)</label>
              <input type="number" placeholder="Example: 12000" value={gItcBooks} onChange={e => setGItcBooks(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>ITC - GSTR-2B (₹)</label>
              <input type="number" placeholder="Example: 11500" value={gItc2b} onChange={e => setGItc2b(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Due Date</label>
              <input type="date" value={gDue} onChange={e => setGDue(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>ARN Number (Filed na mattum)</label>
              <input placeholder="Example: AA3302261234567" value={gArn} onChange={e => setGArn(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Filed Date (Filed na mattum)</label>
              <input type="date" value={gFiledDate} onChange={e => setGFiledDate(e.target.value)} style={input} />
              <button onClick={addFiling} style={btn("#059669")}>Save Filing</button>
            </div>

            <div style={{ background: "white", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>🔄 Reconciliation: GSTR-1 vs GSTR-3B</h3>
              {recon.length === 0 && <p style={{ color: "#64748b" }}>Filing add panna inga compare aagum bro</p>}
              {recon.map((r, i) => (
                <div key={i} style={{ border: `2px solid ${r.matched ? "#bbf7d0" : "#fecaca"}`, background: r.matched ? "#f0fdf4" : "#fef2f2", borderRadius: 14, padding: 16, marginBottom: 12, overflowX: "auto" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <b>{r.client} <span style={{ color: "#64748b", fontWeight: 400 }}>({r.period})</span></b>
                    <b style={{ color: r.matched ? "#16a34a" : "#dc2626" }}>
                      {!r.g1 ? "⚠️ GSTR-1 Illa" : !r.g3 ? "⚠️ GSTR-3B Illa" : r.matched ? "✅ Matched" : "⚠️ Difference Iruku"}
                    </b>
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 14, minWidth: 520 }}>
                    <thead>
                      <tr style={{ textAlign: "left", color: "#64748b" }}>
                        <th style={{ padding: 8 }}>Particulars</th><th style={{ padding: 8 }}>GSTR-1</th>
                        <th style={{ padding: 8 }}>GSTR-3B</th><th style={{ padding: 8 }}>Difference</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ["Taxable Value", r.g1?.taxable_value, r.g3?.taxable_value, r.diffs.taxable],
                        ["IGST", r.g1?.igst, r.g3?.igst, r.diffs.igst],
                        ["CGST", r.g1?.cgst, r.g3?.cgst, r.diffs.cgst],
                        ["SGST", r.g1?.sgst, r.g3?.sgst, r.diffs.sgst],
                        ["Total Tax", taxOf(r.g1), taxOf(r.g3), taxOf(r.g1) - taxOf(r.g3)],
                      ].map((row: any) => (
                        <tr key={row[0]} style={{ borderTop: "1px solid #e2e8f0", fontWeight: row[0] === "Total Tax" ? 800 : 400 }}>
                          <td style={{ padding: 8 }}>{row[0]}</td>
                          <td style={{ padding: 8 }}>{r.g1 ? money(row[1]) : "-"}</td>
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
                const diff = Number(f.itc_books || 0) - Number(f.itc_2b || 0);
                const ok = diff === 0;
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

            <div style={{ background: "white", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <input placeholder="🔍 Search client / GSTR / ARN / Pending" value={gSearch} onChange={e => setGSearch(e.target.value)} style={input} />
              {filteredFilings.length === 0 && <p style={{ color: "#64748b" }}>Innum filing add pannala bro</p>}
              {filteredFilings.map(f => {
                const alert = dueAlert(f);
                const lf = lateFee(f);
                return (
                  <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 0", borderBottom: "1px solid #e2e8f0", flexWrap: "wrap", gap: 10 }}>
                    <div>
                      <b>{f.client_name}</b>{" "}
                      <span style={{ background: "#dbeafe", padding: "3px 9px", borderRadius: 20, fontSize: 12 }}>{f.return_type}</span>{" "}
                      <span style={{ background: alert.bg, color: alert.color, padding: "3px 9px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{alert.text}</span>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 6, lineHeight: 1.7 }}>
                        Period: {f.period || "-"} | Due: {f.due_date || "-"} | GSTIN: {f.gstin || "-"}<br />
                        Taxable: <b>{money(f.taxable_value)}</b> | IGST: <b>{money(f.igst)}</b> | CGST: <b>{money(f.cgst)}</b> | SGST: <b>{money(f.sgst)}</b> | Total Tax: <b>{money(taxOf(f))}</b>
                        {f.arn && <> | ARN: <b style={{ color: "#2563eb" }}>{f.arn}</b></>}
                        {f.filed_date && <> | Filed: <b>{f.filed_date}</b></>}
                        {lf && lf.days > 0 && (
                          <><br /><span style={{ color: "#dc2626", fontWeight: 700 }}>
                            💸 Late {lf.days} naal: Fee {money(lf.fee)} + Interest {money(lf.interest)} = {money(lf.total)}
                          </span></>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => toggleStatus(f)} style={btn(f.status === "Filed" ? "#16a34a" : "#d97706")}>
                        {f.status === "Filed" ? "✅ Filed" : "⏳ Pending"}
                      </button>
                      <button onClick={() => deleteRow("gst_filings", f.id)} style={btn("#ef4444")}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {canAccess(tab) && tab === "Articles Monitoring" && (
          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              {[
                { t: "🎓 CA Students", v: caStudents.length },
                { t: "🎓 CMA Students", v: cmaStudents.length },
                { t: "✅ Present Today", v: presentToday },
                { t: "❌ Absent Today", v: absentToday },
                { t: "🏖️ Leave Today", v: leaveToday },
                { t: "💰 Stipend Pending", v: stipendPending.length },
              ].map(c => (
                <div key={c.t} style={{ flex: 1, minWidth: 130, background: "white", padding: 18, borderRadius: 16 }}>
                  <div style={{ color: "#64748b", fontSize: 13 }}>{c.t}</div>
                  <div style={{ fontSize: 26, fontWeight: 800 }}>{c.v}</div>
                </div>
              ))}
            </div>

            {stipendPending.length > 0 && (
              <div style={{ background: "#fff7ed", border: "2px solid #fed7aa", borderRadius: 16, padding: 18, marginTop: 18 }}>
                <b>💰 {monthLabel} Stipend Innum Kudukala:</b>{" "}
                {stipendPending.map(a => `${a.name} (${money(a.stipend)})`).join(", ")}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              {[
                { k: "All", label: `Ellaam (${articles.length})` },
                { k: "CA", label: `🎓 CA Students (${caStudents.length})` },
                { k: "CMA", label: `🎓 CMA Students (${cmaStudents.length})` },
              ].map(f => (
                <button key={f.k} onClick={() => setAFilter(f.k)}
                  style={btn(aFilter === f.k ? (f.k === "CMA" ? "#db2777" : "#9333ea") : "#94a3b8")}>
                  {f.label}
                </button>
              ))}
            </div>

            <div style={{ background: "white", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>+ Add Student</h3>
              <label style={{ fontSize: 13, color: "#64748b" }}>Student Type</label>
              <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                <button onClick={() => setAType("CA")} style={{ ...btn(aType === "CA" ? "#9333ea" : "#e2e8f0"), color: aType === "CA" ? "white" : "#334155", flex: 1, padding: 14 }}>
                  🎓 CA Student
                </button>
                <button onClick={() => setAType("CMA")} style={{ ...btn(aType === "CMA" ? "#db2777" : "#e2e8f0"), color: aType === "CMA" ? "white" : "#334155", flex: 1, padding: 14 }}>
                  🎓 CMA Student
                </button>
              </div>
              <label style={{ fontSize: 13, color: "#64748b" }}>{aType} Student Name *</label>
              <input placeholder="Example: Priya Sharma" value={aName} onChange={e => setAName(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Registration No {aType === "CA" ? "(SRO / CRO)" : "(ICMAI Reg No)"}</label>
              <input placeholder={aType === "CA" ? "Example: SRO0123456" : "Example: 0123456789"} value={aReg} onChange={e => setAReg(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Principal {aType} Name</label>
              <input placeholder={`Example: ${aType} Ramesh Kumar`} value={aPrincipal} onChange={e => setAPrincipal(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Level</label>
              <select value={aLevel} onChange={e => setALevel(e.target.value)} style={input}>
                <option>Foundation</option><option>Inter</option><option>Final</option>
              </select>
              <label style={{ fontSize: 13, color: "#64748b" }}>{aType === "CA" ? "Articleship" : "Practical Training"} Start Date</label>
              <input type="date" value={aStart} onChange={e => setAStart(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>{aType === "CA" ? "Articleship" : "Practical Training"} End Date</label>
              <input type="date" value={aEnd} onChange={e => setAEnd(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Monthly Stipend (₹)</label>
              <input type="number" placeholder="Example: 8000" value={aStipend} onChange={e => setAStipend(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Leave Allowed (Days)</label>
              <input type="number" placeholder="Example: 156" value={aLeaveAllowed} onChange={e => setALeaveAllowed(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Leave Taken (Days)</label>
              <input type="number" placeholder="Example: 20" value={aLeaveTaken} onChange={e => setALeaveTaken(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Phone</label>
              <input placeholder="Phone Number" value={aPhone} onChange={e => setAPhone(e.target.value)} style={input} />
              <label style={{ fontSize: 13, color: "#64748b" }}>Mail ID</label>
              <input placeholder="Mail ID" value={aEmail} onChange={e => setAEmail(e.target.value)} style={input} />
              <button onClick={addArticle} style={btn(aType === "CA" ? "#9333ea" : "#db2777")}>
                Save {aType} Student
              </button>
            </div>

            <div style={{ background: "white", borderRadius: 16, padding: 22, marginTop: 18 }}>
              <input placeholder="🔍 Search name / reg no / principal / level" value={aSearch} onChange={e => setASearch(e.target.value)} style={input} />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
                <button onClick={downloadArticlesExcel} style={btn("#16a34a")}>📥 Download Excel</button>
                <button onClick={downloadArticlesPDF} style={btn("#dc2626")}>📄 Download PDF</button>
              </div>
              {filteredArticles.length === 0 && <p style={{ color: "#64748b" }}>Indha list la student illa bro</p>}
              {filteredArticles.map(a => {
                const p = articleProgress(a);
                const att = attendanceOf(a);
                const leaveBalance = Number(a.leave_allowed || 0) - Number(a.leave_taken || 0);
                const type = a.student_type || "CA";
                const typeColor = type === "CA" ? "#9333ea" : "#db2777";
                const stipendPaid = stipendPaidIds.includes(a.id);
                return (
                  <div key={a.id} style={{ border: `2px solid ${type === "CA" ? "#e9d5ff" : "#fbcfe8"}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                      <div>
                        <b style={{ fontSize: 17 }}>{a.name}</b>{" "}
                        <span style={{ background: typeColor, color: "white", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 800 }}>{type}</span>{" "}
                        <span style={{ background: stipendPaid ? "#dcfce7" : "#ffedd5", color: stipendPaid ? "#16a34a" : "#ea580c", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                          💰 {monthLabel} Stipend: {stipendPaid ? "Paid ✅" : "Pending ⏳"}
                        </span>
                      </div>
                      <span style={{ background: a.status === "Active" ? "#f3e8ff" : a.status === "Completed" ? "#dcfce7" : "#fee2e2", color: a.status === "Active" ? "#9333ea" : a.status === "Completed" ? "#16a34a" : "#dc2626", padding: "4px 11px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                        {a.status}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.8, marginTop: 6 }}>
                      Reg No: <b>{a.reg_no || "-"}</b> | Level: <b>{a.level || "-"}</b> | Principal {type}: <b>{a.principal || "-"}</b><br />
                      📅 {type === "CA" ? "Articleship" : "Practical Training"}: {a.start_date || "-"} to {a.end_date || "-"} | 💰 Stipend: <b>{money(a.stipend)}/month</b><br />
                      📞 {a.phone || "-"} | ✉️ {a.email || "-"}<br />
                      🏖️ Leave: Taken <b>{a.leave_taken || 0}</b> / Allowed <b>{a.leave_allowed || 0}</b> |
                      Balance: <b style={{ color: leaveBalance < 0 ? "#dc2626" : "#16a34a" }}>{leaveBalance} days</b>
                      {leaveBalance < 0 && <b style={{ color: "#dc2626" }}> ⚠️ Excess Leave!</b>}<br />
                      📅 Attendance: <b style={{ color: att.pct >= 75 ? "#16a34a" : "#dc2626" }}>{att.pct}%</b> ({att.present}/{att.total} days present)
                    </div>

                    <div style={{ background: "#f8fafc", borderRadius: 12, padding: 12, marginTop: 12 }}>
                      <b style={{ fontSize: 13 }}>📅 Innaiku Attendance ({today})</b>
                      <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                        {[
                          { k: "Present", label: "✅ Present", c: "#16a34a" },
                          { k: "Absent", label: "❌ Absent", c: "#dc2626" },
                          { k: "Leave", label: "🏖️ Leave", c: "#d97706" },
                        ].map(x => (
                          <button key={x.k} onClick={() => markAttendance(a, x.k)}
                            style={{ ...btn(att.todayStatus === x.k ? x.c : "#e2e8f0"), color: att.todayStatus === x.k ? "white" : "#334155" }}>
                            {x.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginTop: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748b" }}>
                        <span>{type === "CA" ? "Articleship" : "Training"} Progress: <b>{p.pct}%</b></span>
                        <span>{p.doneDays} days mudinjiduchu | <b>{p.balanceDays} days balance</b></span>
                      </div>
                      <div style={{ background: "#e2e8f0", borderRadius: 20, height: 12, marginTop: 6, overflow: "hidden" }}>
                        <div style={{ width: `${p.pct}%`, background: typeColor, height: "100%", borderRadius: 20 }} />
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                      <button onClick={() => toggleStipend(a)} style={btn(stipendPaid ? "#94a3b8" : "#16a34a")}>
                        {stipendPaid ? "↩️ Stipend Pending Aaku" : "💰 Stipend Paid"}
                      </button>
                      <button onClick={() => idCardPDF(a)} style={btn("#2563eb")}>🪪 ID Card PDF</button>
                      <button onClick={() => certificatePDF(a)} style={btn("#ea580c")}>🏅 Certificate PDF</button>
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

        {canAccess(tab) && tab !== "Dashboard" && tab !== "Clients" && tab !== "GST" && tab !== "Articles Monitoring" && tab !== "Settings" && (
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