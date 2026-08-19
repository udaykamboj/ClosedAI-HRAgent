import React, { useState, useMemo, useRef } from "react";
import {
  ListChecks, Mail, Table2, CheckCircle2, Circle, ChevronRight,
  Code2, AlertTriangle, Send, Trash2, Check, X, Clock, User,
  Users, BarChart3, LineChart as LineChartIcon, PieChart as PieChartIcon,
  Gauge as GaugeIcon, GitBranch, MessageSquare, Info, Quote as QuoteIcon,
  FileCode2, Tag, LayoutGrid, TrendingUp, TrendingDown, Minus, Plus,
  Briefcase, Calendar, Star, Paperclip, MapPin, Download, Mail as MailIcon,
  Phone, Activity, Sparkles, FileText, Search, HelpCircle, PenTool,
  ToggleLeft, Wallet, Flag, MessageCircle, Layers, ClipboardList,
  ArrowLeftRight, ListTodo, Link2, ChevronDown, Inbox, ListOrdered,
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

/* ---------------------------------------------------------------------- */
/*  PARSER                                                                 */
/* ---------------------------------------------------------------------- */

function parseAgentOutput(markdown) {
  const fenceRe = /```ui-block\n([\s\S]*?)```/g;
  const segments = [];
  let lastIndex = 0;
  let match;
  while ((match = fenceRe.exec(markdown)) !== null) {
    const before = markdown.slice(lastIndex, match.index).trim();
    if (before) segments.push({ kind: "prose", content: before });
    const raw = match[1].trim();
    try {
      const data = JSON.parse(raw);
      if (!data.type || !data.version || !data.props) {
        segments.push({ kind: "block", error: "missing type/version/props", raw });
      } else {
        segments.push({ kind: "block", data });
      }
    } catch (e) {
      segments.push({ kind: "block", error: "invalid JSON in fence", raw });
    }
    lastIndex = fenceRe.lastIndex;
  }
  const rest = markdown.slice(lastIndex).trim();
  if (rest) segments.push({ kind: "prose", content: rest });
  return segments;
}

/* ---------------------------------------------------------------------- */
/*  SHARED PRIMITIVES                                                      */
/* ---------------------------------------------------------------------- */

function BlockShell({ icon: Icon, label, children }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-200 bg-slate-50">
        <Icon className="w-3.5 h-3.5 text-violet-600" />
        <span className="text-[11px] font-mono text-slate-500 tracking-wide">{label}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

const CHART_COLORS = ["#a78bfa", "#2dd4bf", "#fb923c", "#f472b6", "#60a5fa", "#facc15"];
const STATUS_DOT = { active: "bg-emerald-500", away: "bg-amber-500", pto: "bg-slate-400", offline: "bg-slate-300" };
const STATUS_LABEL = { active: "Active now", away: "Away", pto: "On leave", offline: "Offline" };

function initials(name) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function Avatar({ name, size = "w-10 h-10", status, textSize = "text-sm" }) {
  return (
    <div className={`relative ${size} rounded-full bg-violet-500/15 border border-violet-500/25 flex items-center justify-center ${textSize} font-medium text-violet-700 shrink-0`}>
      {initials(name)}
      {status && <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${STATUS_DOT[status]}`} />}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  CATEGORY: PEOPLE — 5 employee card variants + roster + org node        */
/* ---------------------------------------------------------------------- */

function EmployeeCardCompact({ props }) {
  const { name, role, status = "active" } = props;
  return (
    <BlockShell icon={User} label="employee-card-compact · v1">
      <div className="flex items-center gap-3">
        <Avatar name={name} status={status} />
        <div className="min-w-0">
          <div className="text-sm font-medium text-slate-900 truncate">{name}</div>
          <div className="text-xs text-slate-500 truncate">{role}</div>
        </div>
      </div>
    </BlockShell>
  );
}

function EmployeeCardDetailed({ props }) {
  const { name, role, team, status = "active", email, tenure, projects } = props;
  return (
    <BlockShell icon={User} label="employee-card-detailed · v1">
      <div className="flex items-center gap-3 mb-3">
        <Avatar name={name} status={status} />
        <div className="min-w-0">
          <div className="text-sm font-medium text-slate-900 truncate">{name}</div>
          <div className="text-xs text-slate-500 truncate">{role}{team ? ` · ${team}` : ""}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200">
        {tenure && <div><div className="text-[10px] text-slate-500">Tenure</div><div className="text-xs text-slate-600">{tenure}</div></div>}
        {projects != null && <div><div className="text-[10px] text-slate-500">Active projects</div><div className="text-xs text-slate-600">{projects}</div></div>}
        {email && <div className="col-span-2"><div className="text-[10px] text-slate-500">Email</div><div className="text-xs font-mono text-slate-500">{email}</div></div>}
      </div>
    </BlockShell>
  );
}

function EmployeeCardAvailability({ props }) {
  const { name, role, week = [] } = props;
  return (
    <BlockShell icon={Calendar} label="employee-card-availability · v1">
      <div className="flex items-center gap-3 mb-3">
        <Avatar name={name} size="w-9 h-9" textSize="text-xs" />
        <div className="min-w-0">
          <div className="text-sm font-medium text-slate-900 truncate">{name}</div>
          <div className="text-xs text-slate-500 truncate">{role}</div>
        </div>
      </div>
      <div className="flex gap-1.5">
        {week.map((d, i) => (
          <div key={i} className="flex-1 text-center">
            <div className="text-[9px] text-slate-500 mb-1">{d.day}</div>
            <div className={`h-6 rounded ${d.free ? "bg-emerald-500/20 border border-emerald-500/30" : "bg-slate-100 border border-slate-300"}`} />
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function EmployeeCardContact({ props }) {
  const { name, role, email, phone, status = "active" } = props;
  return (
    <BlockShell icon={Phone} label="employee-card-contact · v1">
      <div className="flex items-center gap-3 mb-3">
        <Avatar name={name} status={status} />
        <div className="min-w-0">
          <div className="text-sm font-medium text-slate-900 truncate">{name}</div>
          <div className="text-xs text-slate-500 truncate">{role} · {STATUS_LABEL[status]}</div>
        </div>
      </div>
      <div className="space-y-1.5">
        {email && <div className="flex items-center gap-2 text-xs text-slate-500"><MailIcon className="w-3 h-3 text-slate-500" /><span className="font-mono">{email}</span></div>}
        {phone && <div className="flex items-center gap-2 text-xs text-slate-500"><Phone className="w-3 h-3 text-slate-500" /><span className="font-mono">{phone}</span></div>}
      </div>
    </BlockShell>
  );
}

function EmployeeCardStats({ props }) {
  const { name, role, stats = [] } = props;
  return (
    <BlockShell icon={Briefcase} label="employee-card-stats · v1">
      <div className="flex items-center gap-3 mb-3">
        <Avatar name={name} />
        <div className="min-w-0">
          <div className="text-sm font-medium text-slate-900 truncate">{name}</div>
          <div className="text-xs text-slate-500 truncate">{role}</div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {stats.map((s, i) => (
          <div key={i} className="text-center rounded-md bg-slate-100/60 border border-slate-200 py-2">
            <div className="text-sm font-medium text-slate-900">{s.value}</div>
            <div className="text-[10px] text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function TeamRoster({ props }) {
  const { title, members = [] } = props;
  return (
    <BlockShell icon={Users} label="team-roster · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="space-y-2.5">
        {members.map((m, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <Avatar name={m.name} size="w-7 h-7" textSize="text-[10px]" status={m.status || "active"} />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-slate-800 truncate">{m.name}</div>
              <div className="text-[11px] text-slate-500 truncate">{m.role}</div>
            </div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function OrgNode({ props }) {
  const { manager, reports = [] } = props;
  return (
    <BlockShell icon={GitBranch} label="org-node · v1">
      <div className="flex items-center gap-2.5 mb-3">
        <Avatar name={manager.name} size="w-8 h-8" textSize="text-xs" />
        <div>
          <div className="text-sm font-medium text-slate-900">{manager.name}</div>
          <div className="text-[11px] text-slate-500">{manager.role}</div>
        </div>
      </div>
      <div className="pl-4 border-l border-slate-200 space-y-2">
        {reports.map((r, i) => (
          <div key={i} className="flex items-center gap-2 -ml-[1px] pl-3 border-l-2 border-slate-200">
            <Avatar name={r.name} size="w-6 h-6" textSize="text-[9px]" />
            <div>
              <div className="text-xs text-slate-600">{r.name}</div>
              <div className="text-[10px] text-slate-500">{r.role}</div>
            </div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

/* ---------------------------------------------------------------------- */
/*  CATEGORY: DATA & CHARTS                                                */
/* ---------------------------------------------------------------------- */

function TrendIcon({ trend }) {
  if (trend === "up") return <TrendingUp className="w-3 h-3" />;
  if (trend === "down") return <TrendingDown className="w-3 h-3" />;
  return <Minus className="w-3 h-3" />;
}

function StatGrid({ props }) {
  const { title, stats = [] } = props;
  const trendColor = { up: "text-emerald-400", down: "text-red-400", flat: "text-slate-500" };
  return (
    <BlockShell icon={LayoutGrid} label="stat-grid · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((s, i) => (
          <div key={i} className="rounded-md bg-slate-100/60 border border-slate-200 p-2.5">
            <div className="text-[11px] text-slate-500 mb-1">{s.label}</div>
            <div className="text-lg font-medium text-slate-900">{s.value}</div>
            {s.delta && <div className={`flex items-center gap-1 text-[11px] mt-0.5 ${trendColor[s.trend || "flat"]}`}><TrendIcon trend={s.trend} />{s.delta}</div>}
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function StatHero({ props }) {
  const { label, value, delta, trend = "flat", context } = props;
  const trendColor = { up: "text-emerald-400", down: "text-red-400", flat: "text-slate-500" };
  return (
    <BlockShell icon={Activity} label="stat-hero · v1">
      <div className="text-[11px] text-slate-500 mb-1">{label}</div>
      <div className="flex items-end gap-3">
        <div className="text-3xl font-medium text-slate-900">{value}</div>
        {delta && <div className={`flex items-center gap-1 text-sm mb-1 ${trendColor[trend]}`}><TrendIcon trend={trend} />{delta}</div>}
      </div>
      {context && <div className="text-xs text-slate-500 mt-1">{context}</div>}
    </BlockShell>
  );
}

function SimpleBarChart({ props }) {
  const { title, data = [], unit = "" } = props;
  return (
    <BlockShell icon={BarChart3} label="bar-chart · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div style={{ width: "100%", height: 180 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={{ stroke: "#334155" }} tickLine={false} />
            <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} labelStyle={{ color: "#cbd5e1" }} formatter={(v) => [`${v}${unit}`, ""]} />
            <Bar dataKey="value" fill="#a78bfa" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </BlockShell>
  );
}

function HorizontalBarChart({ props }) {
  const { title, data = [], unit = "" } = props;
  return (
    <BlockShell icon={BarChart3} label="horizontal-bar-chart · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div style={{ width: "100%", height: Math.max(120, data.length * 34) }}>
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
            <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="label" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
            <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} formatter={(v) => [`${v}${unit}`, ""]} />
            <Bar dataKey="value" fill="#2dd4bf" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </BlockShell>
  );
}

function SimpleLineChart({ props }) {
  const { title, data = [], unit = "" } = props;
  return (
    <BlockShell icon={LineChartIcon} label="line-chart · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div style={{ width: "100%", height: 180 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="x" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={{ stroke: "#334155" }} tickLine={false} />
            <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} formatter={(v) => [`${v}${unit}`, ""]} />
            <Line type="monotone" dataKey="value" stroke="#2dd4bf" strokeWidth={2} dot={{ r: 3, fill: "#2dd4bf" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </BlockShell>
  );
}

function SimpleAreaChart({ props }) {
  const { title, data = [], unit = "" } = props;
  return (
    <BlockShell icon={Activity} label="area-chart · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div style={{ width: "100%", height: 180 }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="x" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={{ stroke: "#334155" }} tickLine={false} />
            <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} formatter={(v) => [`${v}${unit}`, ""]} />
            <Area type="monotone" dataKey="value" stroke="#a78bfa" strokeWidth={2} fill="url(#areaFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </BlockShell>
  );
}

function DonutChart({ props }) {
  const { title, data = [] } = props;
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <BlockShell icon={PieChartIcon} label="donut-chart · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="flex items-center gap-4">
        <div style={{ width: 120, height: 120 }} className="shrink-0">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="label" innerRadius={38} outerRadius={56} paddingAngle={2}>
                {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-1.5 min-w-0">
          {data.map((d, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
              <span className="text-slate-500 truncate">{d.label}</span>
              <span className="text-slate-500 ml-auto pl-2">{total ? Math.round((d.value / total) * 100) : 0}%</span>
            </div>
          ))}
        </div>
      </div>
    </BlockShell>
  );
}

function GaugeBlock({ props }) {
  const { label, value, max = 100, unit = "" } = props;
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const circumference = 2 * Math.PI * 42;
  const offset = circumference - (pct / 100) * circumference;
  const color = pct > 80 ? "#f87171" : pct > 50 ? "#facc15" : "#34d399";
  return (
    <BlockShell icon={GaugeIcon} label="gauge · v1">
      <div className="flex items-center gap-4">
        <svg width="100" height="100" viewBox="0 0 100 100" className="shrink-0 -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" stroke="#1e293b" strokeWidth="8" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} style={{ transition: "stroke-dashoffset 0.4s ease" }} />
        </svg>
        <div>
          <div className="text-2xl font-medium text-slate-900">{value}{unit}</div>
          <div className="text-xs text-slate-500">{label}</div>
        </div>
      </div>
    </BlockShell>
  );
}

/* ---------------------------------------------------------------------- */
/*  CATEGORY: WORKFLOW                                                     */
/* ---------------------------------------------------------------------- */

function OnboardingChecklist({ props }) {
  const { title, items = [] } = props;
  const doneCount = items.filter((i) => i.done).length;
  return (
    <BlockShell icon={ListChecks} label="onboarding-checklist · v1">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-slate-900">{title}</h4>
        <span className="text-[11px] font-mono text-slate-500">{doneCount}/{items.length}</span>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2.5">
            {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <Circle className="w-4 h-4 text-slate-500 shrink-0" />}
            <span className={`text-sm ${item.done ? "text-slate-500 line-through" : "text-slate-600"}`}>{item.label}</span>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function Stepper({ props }) {
  const { title, steps = [] } = props;
  return (
    <BlockShell icon={ChevronRight} label="stepper · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="space-y-0">
        {steps.map((s, i) => (
          <div key={i} className="flex items-start gap-2.5">
            <div className="flex flex-col items-center">
              {s.status === "done" && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              {s.status === "active" && <Circle className="w-4 h-4 text-violet-600 fill-violet-400/20" />}
              {s.status === "pending" && <Clock className="w-4 h-4 text-slate-500" />}
              {i < steps.length - 1 && <div className="w-px h-6 bg-slate-100 my-0.5" />}
            </div>
            <span className={`text-sm ${s.status === "pending" ? "text-slate-500" : s.status === "active" ? "text-slate-900 font-medium" : "text-slate-500"}`}>{s.label}</span>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function StepperHorizontal({ props }) {
  const { steps = [] } = props;
  return (
    <BlockShell icon={ChevronRight} label="stepper-horizontal · v1">
      <div className="flex items-center">
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center">
              {s.status === "done" && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              {s.status === "active" && <Circle className="w-4 h-4 text-violet-600 fill-violet-400/20" />}
              {s.status === "pending" && <Clock className="w-4 h-4 text-slate-500" />}
              <span className={`text-[10px] mt-1 text-center max-w-[60px] ${s.status === "pending" ? "text-slate-500" : "text-slate-600"}`}>{s.label}</span>
            </div>
            {i < steps.length - 1 && <div className="h-px flex-1 bg-slate-100 mx-1 mb-4" />}
          </React.Fragment>
        ))}
      </div>
    </BlockShell>
  );
}

function ApprovalCard({ props }) {
  const { title, description, requestor, actions = [] } = props;
  return (
    <BlockShell icon={CheckCircle2} label="approval · v1">
      <h4 className="text-sm font-medium text-slate-900 mb-1">{title}</h4>
      <p className="text-sm text-slate-500 leading-relaxed mb-2">{description}</p>
      {requestor && <div className="text-[11px] text-slate-500 mb-3">Requested by {requestor}</div>}
      <div className="flex gap-2">
        {actions.map((a, i) => (
          <button key={i} onClick={() => window.sendPrompt && window.sendPrompt(`${a.label} the request: ${title}`)} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${a.style === "primary" ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20" : "bg-slate-100/60 text-slate-500 border-slate-300 hover:bg-slate-100"}`}>
            {a.style === "primary" ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}{a.label}
          </button>
        ))}
      </div>
    </BlockShell>
  );
}

function ApprovalCompact({ props }) {
  const { title, requestor } = props;
  return (
    <BlockShell icon={CheckCircle2} label="approval-compact · v1">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm text-slate-800 truncate">{title}</div>
          {requestor && <div className="text-[11px] text-slate-500 truncate">{requestor}</div>}
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button onClick={() => window.sendPrompt && window.sendPrompt(`Approve: ${title}`)} className="w-7 h-7 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-center justify-center hover:bg-emerald-500/20"><Check className="w-3.5 h-3.5" /></button>
          <button onClick={() => window.sendPrompt && window.sendPrompt(`Reject: ${title}`)} className="w-7 h-7 rounded-md bg-slate-100 border border-slate-300 text-slate-500 flex items-center justify-center hover:bg-slate-200"><X className="w-3.5 h-3.5" /></button>
        </div>
      </div>
    </BlockShell>
  );
}

function Timeline({ props }) {
  const { title, events = [] } = props;
  const dot = { done: "bg-emerald-400", active: "bg-violet-500", pending: "bg-slate-200" };
  return (
    <BlockShell icon={GitBranch} label="timeline · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="space-y-3">
        {events.map((e, i) => (
          <div key={i} className="flex gap-3">
            <div className="flex flex-col items-center pt-1">
              <span className={`w-2 h-2 rounded-full ${dot[e.status || "pending"]}`} />
              {i < events.length - 1 && <div className="w-px flex-1 bg-slate-100 mt-1" style={{ minHeight: 20 }} />}
            </div>
            <div className="pb-1">
              <div className="text-sm text-slate-600">{e.label}</div>
              <div className="text-[11px] text-slate-500">{e.date}</div>
            </div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function ProgressBar({ props }) {
  const { label, value, max = 100, unit = "" } = props;
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <BlockShell icon={Activity} label="progress-bar · v1">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-slate-500">{label}</span>
        <span className="text-xs font-mono text-slate-500">{value}{unit} / {max}{unit}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full bg-violet-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
    </BlockShell>
  );
}

/* ---------------------------------------------------------------------- */
/*  CATEGORY: COMMUNICATION & CONTENT                                      */
/* ---------------------------------------------------------------------- */

function EmailPreview({ props }) {
  const { to, subject, body, actions = [] } = props;
  return (
    <BlockShell icon={Mail} label="email · v1">
      <div className="text-xs text-slate-500 mb-1">To: <span className="text-slate-600">{to}</span></div>
      <div className="text-sm font-medium text-slate-900 mb-2">{subject}</div>
      <p className="text-sm text-slate-500 leading-relaxed whitespace-pre-wrap mb-3">{body}</p>
      {actions.length > 0 && (
        <div className="flex gap-2">
          {actions.map((a, i) => (
            <button key={i} onClick={() => window.sendPrompt && window.sendPrompt(`${a} the email to ${to}`)} className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-violet-500/10 text-violet-700 border border-violet-500/20 hover:bg-violet-500/20 transition-colors">
              {a === "send" ? <Send className="w-3 h-3" /> : <Trash2 className="w-3 h-3" />}{a}
            </button>
          ))}
        </div>
      )}
    </BlockShell>
  );
}

function ChatThread({ props }) {
  const { messages = [] } = props;
  return (
    <BlockShell icon={MessageSquare} label="chat-thread · v1">
      <div className="space-y-3">
        {messages.map((m, i) => (
          <div key={i} className="flex gap-2.5">
            <Avatar name={m.sender} size="w-6 h-6" textSize="text-[9px]" />
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-medium text-slate-800">{m.sender}</span>
                {m.time && <span className="text-[10px] text-slate-500">{m.time}</span>}
              </div>
              <p className="text-sm text-slate-500 mt-0.5">{m.message}</p>
            </div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

const ALERT_TONE = {
  info: { icon: Info, cls: "border-blue-200 bg-blue-50 text-blue-700" },
  success: { icon: CheckCircle2, cls: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  warning: { icon: AlertTriangle, cls: "border-amber-200 bg-amber-50 text-amber-700" },
  error: { icon: X, cls: "border-red-200 bg-red-50 text-red-700" },
  neutral: { icon: Info, cls: "border-slate-200 bg-slate-50 text-slate-700" },
};

function AlertBanner({ props }) {
  const { level = "info", title, message } = props;
  const { icon: Icon, cls } = ALERT_TONE[level] || ALERT_TONE.info;
  return (
    <div className={`rounded-lg border p-3 flex gap-2.5 ${cls}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div>{title && <div className="text-sm font-medium">{title}</div>}{message && <div className="text-xs opacity-80 mt-0.5">{message}</div>}</div>
    </div>
  );
}

function DataTable({ props }) {
  const { title, columns = [], rows = [] } = props;
  return (
    <BlockShell icon={Table2} label="table · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="overflow-x-auto -mx-1">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-slate-200">{columns.map((c, i) => <th key={i} className="text-left font-mono text-[11px] text-slate-500 font-normal pb-2 px-1">{c}</th>)}</tr></thead>
          <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-slate-200/60 last:border-0">{row.map((cell, j) => <td key={j} className="py-2 px-1 text-slate-600">{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </BlockShell>
  );
}

function QuoteBlock({ props }) {
  const { text, author, role } = props;
  return (
    <BlockShell icon={QuoteIcon} label="quote · v1">
      <p className="text-sm text-slate-600 leading-relaxed italic">"{text}"</p>
      {author && <div className="text-xs text-slate-500 mt-2">— {author}{role ? `, ${role}` : ""}</div>}
    </BlockShell>
  );
}

function CodeSnippet({ props }) {
  const { language = "", filename, code } = props;
  return (
    <BlockShell icon={FileCode2} label="code-snippet · v1">
      {filename && <div className="text-[11px] font-mono text-slate-500 mb-2">{filename}</div>}
      <pre className="text-xs font-mono text-slate-600 bg-slate-100 rounded-md p-3 overflow-x-auto border border-slate-200"><code>{code}</code></pre>
      {language && <div className="text-[10px] font-mono text-slate-500 mt-1.5">{language}</div>}
    </BlockShell>
  );
}

function BadgeList({ props }) {
  const { title, badges = [] } = props;
  const tone = { neutral: "bg-slate-100 text-slate-600 border-slate-300", violet: "bg-violet-500/10 text-violet-700 border-violet-500/20", success: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20", warning: "bg-amber-500/10 text-amber-300 border-amber-500/20" };
  return (
    <BlockShell icon={Tag} label="badge-list · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-2.5">{title}</h4>}
      <div className="flex flex-wrap gap-1.5">{badges.map((b, i) => <span key={i} className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${tone[b.tone || "neutral"]}`}>{b.label}</span>)}</div>
    </BlockShell>
  );
}

function Rating({ props }) {
  const { label, value, max = 5 } = props;
  return (
    <BlockShell icon={Star} label="rating · v1">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-600">{label}</span>
        <div className="flex gap-0.5">
          {Array.from({ length: max }).map((_, i) => (
            <Star key={i} className={`w-4 h-4 ${i < value ? "fill-amber-400 text-amber-400" : "text-slate-500"}`} />
          ))}
        </div>
      </div>
    </BlockShell>
  );
}

function FileAttachment({ props }) {
  const { filename, size, kind = "" } = props;
  return (
    <BlockShell icon={Paperclip} label="file-attachment · v1">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-300 flex items-center justify-center text-[9px] font-mono text-slate-500 uppercase shrink-0">{kind || "file"}</div>
        <div className="min-w-0 flex-1">
          <div className="text-sm text-slate-800 truncate">{filename}</div>
          <div className="text-[11px] text-slate-500">{size}</div>
        </div>
        <button onClick={() => window.sendPrompt && window.sendPrompt(`Download ${filename}`)} className="w-7 h-7 rounded-md bg-slate-100 border border-slate-300 text-slate-500 flex items-center justify-center hover:bg-slate-200 shrink-0"><Download className="w-3.5 h-3.5" /></button>
      </div>
    </BlockShell>
  );
}

function CalendarEvent({ props }) {
  const { title, time, location, attendees } = props;
  return (
    <BlockShell icon={Calendar} label="calendar-event · v1">
      <h4 className="text-sm font-medium text-slate-900 mb-2">{title}</h4>
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-slate-500"><Clock className="w-3 h-3 text-slate-500" />{time}</div>
        {location && <div className="flex items-center gap-2 text-xs text-slate-500"><MapPin className="w-3 h-3 text-slate-500" />{location}</div>}
        {attendees != null && <div className="flex items-center gap-2 text-xs text-slate-500"><Users className="w-3 h-3 text-slate-500" />{attendees} attending</div>}
      </div>
    </BlockShell>
  );
}

function AvatarGroup({ props }) {
  const { title, names = [], overflow = 0 } = props;
  return (
    <BlockShell icon={Users} label="avatar-group · v1">
      {title && <div className="text-xs text-slate-500 mb-2.5">{title}</div>}
      <div className="flex items-center">
        {names.map((n, i) => (
          <div key={i} className={i > 0 ? "-ml-2.5" : ""} style={{ zIndex: names.length - i }}>
            <div className="w-8 h-8 rounded-full bg-violet-500/20 border-2 border-white flex items-center justify-center text-[10px] font-medium text-violet-700">{initials(n)}</div>
          </div>
        ))}
        {overflow > 0 && <div className="-ml-2.5 w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-medium text-slate-500" style={{ zIndex: 0 }}>+{overflow}</div>}
      </div>
    </BlockShell>
  );
}

/* ---------------------------------------------------------------------- */
/*  CATEGORY: FORMS & INPUT                                                */
/* ---------------------------------------------------------------------- */

function FormFieldGroup({ props }) {
  const { title, fields = [] } = props;
  return (
    <BlockShell icon={FileText} label="form-field-group · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="space-y-2.5">
        {fields.map((f, i) => (
          <div key={i}>
            <div className="text-[11px] text-slate-500 mb-1">{f.label}</div>
            <div className="text-sm text-slate-800 rounded-md border border-slate-200 bg-slate-100/60 px-2.5 py-1.5">{f.value || <span className="text-slate-500">—</span>}</div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function SurveyPoll({ props }) {
  const { question, options = [] } = props;
  const total = options.reduce((s, o) => s + o.votes, 0);
  return (
    <BlockShell icon={HelpCircle} label="survey-poll · v1">
      <h4 className="text-sm font-medium text-slate-900 mb-3">{question}</h4>
      <div className="space-y-2">
        {options.map((o, i) => {
          const pct = total ? Math.round((o.votes / total) * 100) : 0;
          return (
            <div key={i}>
              <div className="flex justify-between text-xs text-slate-500 mb-1"><span>{o.label}</span><span className="font-mono text-slate-500">{pct}%</span></div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-violet-500 rounded-full" style={{ width: `${pct}%` }} /></div>
            </div>
          );
        })}
      </div>
      <div className="text-[11px] text-slate-500 mt-2.5">{total} responses</div>
    </BlockShell>
  );
}

function SignatureBlock({ props }) {
  const { name, role, status = "pending", date } = props;
  const tone = status === "signed" ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "text-slate-500 border-slate-300 bg-slate-100/60";
  return (
    <BlockShell icon={PenTool} label="signature-block · v1">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-800">{name}</div>
          {role && <div className="text-[11px] text-slate-500">{role}</div>}
        </div>
        <div className={`text-[11px] font-medium px-2 py-1 rounded-md border ${tone}`}>{status === "signed" ? `Signed ${date || ""}` : "Awaiting signature"}</div>
      </div>
    </BlockShell>
  );
}

function ToggleSettings({ props }) {
  const { title, settings = [] } = props;
  return (
    <BlockShell icon={ToggleLeft} label="toggle-settings · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="space-y-2.5">
        {settings.map((s, i) => (
          <div key={i} className="flex items-center justify-between">
            <span className="text-sm text-slate-600">{s.label}</span>
            <div className={`w-8 h-4.5 rounded-full flex items-center px-0.5 ${s.on ? "bg-violet-500/60 justify-end" : "bg-slate-200 justify-start"}`} style={{ height: 18 }}>
              <div className="w-3.5 h-3.5 rounded-full bg-white" />
            </div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

/* ---------------------------------------------------------------------- */
/*  CATEGORY: DIRECTORY & DOCUMENTS                                        */
/* ---------------------------------------------------------------------- */

function DocumentPreview({ props }) {
  const { title, pages, status, kind = "doc" } = props;
  return (
    <BlockShell icon={FileText} label="document-preview · v1">
      <div className="flex items-center gap-3">
        <div className="w-9 h-11 rounded-md bg-slate-100 border border-slate-300 flex items-center justify-center text-[9px] font-mono text-slate-500 uppercase shrink-0">{kind}</div>
        <div className="min-w-0 flex-1">
          <div className="text-sm text-slate-800 truncate">{title}</div>
          <div className="text-[11px] text-slate-500">{pages ? `${pages} pages` : ""}{status ? ` · ${status}` : ""}</div>
        </div>
      </div>
    </BlockShell>
  );
}

function DirectorySearchResult({ props }) {
  const { query, results = [] } = props;
  return (
    <BlockShell icon={Search} label="directory-search-result · v1">
      {query && <div className="text-[11px] text-slate-500 mb-2.5">Results for "{query}"</div>}
      <div className="space-y-2">
        {results.map((r, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <Avatar name={r.name} size="w-7 h-7" textSize="text-[10px]" />
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-800 truncate">{r.name}</div>
              <div className="text-[11px] text-slate-500 truncate">{r.role}{r.location ? ` · ${r.location}` : ""}</div>
            </div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function FaqExpandable({ props }) {
  const { items = [] } = props;
  const [open, setOpen] = useState(0);
  return (
    <BlockShell icon={HelpCircle} label="faq-expandable · v1">
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <div key={i} className="rounded-md border border-slate-200 overflow-hidden">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full text-left px-3 py-2 text-sm text-slate-800 flex items-center justify-between bg-slate-100/60 hover:bg-slate-100/60">
              {item.question}
              <ChevronRight className={`w-3.5 h-3.5 text-slate-500 transition-transform ${open === i ? "rotate-90" : ""}`} />
            </button>
            {open === i && <div className="px-3 py-2 text-xs text-slate-500 leading-relaxed border-t border-slate-200">{item.answer}</div>}
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function KeyValueList({ props }) {
  const { title, pairs = [] } = props;
  return (
    <BlockShell icon={ClipboardList} label="key-value-list · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="space-y-1.5">
        {pairs.map((p, i) => (
          <div key={i} className="flex justify-between gap-4 text-sm py-1 border-b border-slate-200/70 last:border-0">
            <span className="text-slate-500">{p.key}</span>
            <span className="text-slate-800 text-right">{p.value}</span>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

/* ---------------------------------------------------------------------- */
/*  CATEGORY: METRICS & COMPARISON (customizable via `tone`)               */
/* ---------------------------------------------------------------------- */

const TONE = {
  violet: { text: "text-violet-700", bar: "bg-violet-500", border: "border-violet-500/25", bg: "bg-violet-50" },
  teal: { text: "text-teal-700", bar: "bg-teal-500", border: "border-teal-500/25", bg: "bg-teal-50" },
  amber: { text: "text-amber-700", bar: "bg-amber-500", border: "border-amber-500/25", bg: "bg-amber-50" },
  emerald: { text: "text-emerald-700", bar: "bg-emerald-500", border: "border-emerald-500/25", bg: "bg-emerald-50" },
  red: { text: "text-red-700", bar: "bg-red-500", border: "border-red-500/25", bg: "bg-red-50" },
  blue: { text: "text-blue-700", bar: "bg-blue-500", border: "border-blue-500/25", bg: "bg-blue-50" },
  pink: { text: "text-pink-700", bar: "bg-pink-500", border: "border-pink-500/25", bg: "bg-pink-50" },
  slate: { text: "text-slate-700", bar: "bg-slate-500", border: "border-slate-300", bg: "bg-slate-50" },
};
const TONE_KEYS = Object.keys(TONE);

/** Accepts either a tone key ("teal") or a raw hex/CSS color ("#0ea5e9") for full customization.
 *  Unrecognized tone keys fall back to violet; hex values get their own inline-styled variant. */
function resolveTone(tone = "violet") {
  if (tone && tone.startsWith("#")) {
    return {
      text: "", bar: "", border: "", bg: "",
      style: { color: tone },
      barStyle: { backgroundColor: tone },
      borderStyle: { borderColor: `${tone}40` },
      bgStyle: { backgroundColor: `${tone}0d` },
      custom: true,
    };
  }
  return { ...(TONE[tone] || TONE.violet), custom: false };
}

const SIZE = {
  compact: { pad: "p-2.5", title: "text-xs", body: "text-xs" },
  comfortable: { pad: "p-4", title: "text-sm", body: "text-sm" },
  spacious: { pad: "p-5", title: "text-base", body: "text-sm" },
};

function BalanceMeter({ props }) {
  const { label, used, total, unit = "", tone = "violet" } = props;
  const t = TONE[tone] || TONE.violet;
  const pct = total ? Math.min(100, (used / total) * 100) : 0;
  return (
    <BlockShell icon={GaugeIcon} label="balance-meter · v1">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm text-slate-600">{label}</span>
        <span className={`text-sm font-medium ${t.text}`}>{used}{unit} <span className="text-slate-500">/ {total}{unit}</span></span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className={`h-full rounded-full ${t.bar}`} style={{ width: `${pct}%` }} /></div>
    </BlockShell>
  );
}

function AmountBreakdown({ props }) {
  const { title, total, currency = "$", items = [] } = props;
  return (
    <BlockShell icon={Wallet} label="amount-breakdown · v1">
      <div className="flex items-baseline justify-between mb-3">
        <h4 className="text-sm font-medium text-slate-900">{title}</h4>
        <span className="text-lg font-medium text-slate-900">{currency}{total}</span>
      </div>
      <div className="space-y-1.5">
        {items.map((it, i) => (
          <div key={i} className="flex justify-between text-xs"><span className="text-slate-500">{it.label}</span><span className="text-slate-600">{currency}{it.amount}</span></div>
        ))}
      </div>
    </BlockShell>
  );
}

function ComparisonTwoColumn({ props }) {
  const { left, right } = props;
  const Col = ({ col }) => (
    <div className="flex-1 min-w-0">
      <div className="text-xs font-medium text-slate-600 mb-2">{col.title}</div>
      <div className="space-y-1.5">
        {col.rows.map((r, i) => <div key={i} className="text-xs text-slate-500 py-1 border-b border-slate-200/70 last:border-0">{r}</div>)}
      </div>
    </div>
  );
  return (
    <BlockShell icon={ArrowLeftRight} label="comparison-two-column · v1">
      <div className="flex gap-4">
        <Col col={left} />
        <div className="w-px bg-slate-100" />
        <Col col={right} />
      </div>
    </BlockShell>
  );
}

function MilestoneTracker({ props }) {
  const { title, milestones = [] } = props;
  const doneCount = milestones.filter((m) => m.done).length;
  const pct = milestones.length ? (doneCount / milestones.length) * 100 : 0;
  return (
    <BlockShell icon={Flag} label="milestone-tracker · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-2">{title}</h4>}
      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-3"><div className="h-full bg-violet-500 rounded-full" style={{ width: `${pct}%` }} /></div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {milestones.map((m, i) => (
          <div key={i} className="flex items-center gap-1.5">
            {m.done ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Circle className="w-3.5 h-3.5 text-slate-500" />}
            <span className={`text-xs ${m.done ? "text-slate-500" : "text-slate-500"}`}>{m.label}</span>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function MetricComparison({ props }) {
  const { metrics = [] } = props;
  return (
    <BlockShell icon={ArrowLeftRight} label="metric-comparison · v1">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${metrics.length}, 1fr)` }}>
        {metrics.map((m, i) => (
          <div key={i} className="text-center">
            <div className="text-[11px] text-slate-500 mb-1">{m.label}</div>
            <div className="text-lg font-medium text-slate-900">{m.value}</div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

/* ---------------------------------------------------------------------- */
/*  CATEGORY: GENERAL PURPOSE (highly customizable)                        */
/* ---------------------------------------------------------------------- */

function SummaryCard({ props }) {
  const { title, body, tone = "violet", footer, size = "comfortable", icon, align = "left" } = props;
  const t = resolveTone(tone);
  const s = SIZE[size] || SIZE.comfortable;
  const Icon = icon ? ICON_MAP[icon] : null;
  return (
    <div
      className={`rounded-lg border ${t.border} ${t.bg} ${s.pad} ${align === "center" ? "text-center" : ""}`}
      style={t.custom ? { borderColor: t.borderStyle.borderColor, backgroundColor: t.bgStyle.backgroundColor } : undefined}
    >
      <div className={`flex items-center gap-2 mb-1.5 ${align === "center" ? "justify-center" : ""}`}>
        {Icon && <Icon className={`w-3.5 h-3.5 ${t.text}`} style={t.custom ? t.style : undefined} />}
        <h4 className={`${s.title} font-medium ${t.text}`} style={t.custom ? t.style : undefined}>{title}</h4>
      </div>
      <p className={`${s.body} text-slate-500 leading-relaxed`}>{body}</p>
      {footer && <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/70">{footer}</div>}
    </div>
  );
}

function TaskCard({ props }) {
  const { title, tag, assignee, due, tone = "violet", priority, size = "comfortable" } = props;
  const t = resolveTone(tone);
  const s = SIZE[size] || SIZE.comfortable;
  return (
    <BlockShell icon={ListTodo} label="task-card · v1">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className={`${s.title} text-slate-800`}>{title}</h4>
        <div className="flex items-center gap-1.5 shrink-0">
          {priority && <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border ${priority === "high" ? "border-red-200 bg-red-50 text-red-700" : priority === "low" ? "border-slate-200 bg-slate-50 text-slate-500" : "border-amber-200 bg-amber-50 text-amber-700"}`}>{priority}</span>}
          {tag && <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border ${t.border} ${t.bg} ${t.text}`} style={t.custom ? { borderColor: t.borderStyle.borderColor, backgroundColor: t.bgStyle.backgroundColor, color: t.style.color } : undefined}>{tag}</span>}
        </div>
      </div>
      <div className="flex items-center justify-between">
        {assignee && <div className="flex items-center gap-1.5"><Avatar name={assignee} size="w-5 h-5" textSize="text-[8px]" /><span className="text-[11px] text-slate-500">{assignee}</span></div>}
        {due && <span className="text-[11px] text-slate-500">{due}</span>}
      </div>
    </BlockShell>
  );
}

function CommentThread({ props }) {
  const { comments = [] } = props;
  return (
    <BlockShell icon={MessageCircle} label="comment-thread · v1">
      <div className="space-y-3">
        {comments.map((c, i) => (
          <div key={i} style={{ marginLeft: (c.depth || 0) * 20 }} className="flex gap-2.5">
            <Avatar name={c.author} size="w-6 h-6" textSize="text-[9px]" />
            <div>
              <div className="flex items-baseline gap-2"><span className="text-xs font-medium text-slate-800">{c.author}</span>{c.time && <span className="text-[10px] text-slate-500">{c.time}</span>}</div>
              <p className="text-sm text-slate-500 mt-0.5">{c.text}</p>
            </div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function FreeformCard({ props }) {
  const { icon = "sparkles", title, subtitle, body, tone = "violet", footer, actions = [], size = "comfortable", align = "left" } = props;
  const t = resolveTone(tone);
  const s = SIZE[size] || SIZE.comfortable;
  const Icon = ICON_MAP[icon] || Sparkles;
  return (
    <div
      className={`rounded-lg border ${t.border} ${t.bg} ${s.pad} ${align === "center" ? "text-center" : ""}`}
      style={t.custom ? { borderColor: t.borderStyle.borderColor, backgroundColor: t.bgStyle.backgroundColor } : undefined}
    >
      <div className={`flex items-start gap-3 mb-2 ${align === "center" ? "flex-col items-center" : ""}`}>
        <div className={`w-8 h-8 rounded-md ${t.bg} border ${t.border} flex items-center justify-center shrink-0`} style={t.custom ? { backgroundColor: t.bgStyle.backgroundColor, borderColor: t.borderStyle.borderColor } : undefined}>
          <Icon className={`w-4 h-4 ${t.text}`} style={t.custom ? t.style : undefined} />
        </div>
        <div className="min-w-0">
          <h4 className={`${s.title} font-medium ${t.text}`} style={t.custom ? t.style : undefined}>{title}</h4>
          {subtitle && <div className="text-[11px] text-slate-500 mt-0.5">{subtitle}</div>}
        </div>
      </div>
      {body && <p className={`${s.body} text-slate-500 leading-relaxed`}>{body}</p>}
      {actions.length > 0 && (
        <div className={`flex gap-2 mt-3 ${align === "center" ? "justify-center" : ""}`}>
          {actions.map((a, i) => (
            <button key={i} className={`text-xs font-medium px-2.5 py-1 rounded-md border ${i === 0 ? `${t.border} ${t.bg} ${t.text}` : "border-slate-300 text-slate-500"}`} style={i === 0 && t.custom ? { borderColor: t.borderStyle.borderColor, backgroundColor: t.bgStyle.backgroundColor, color: t.style.color } : undefined}>{a.label || a}</button>
          ))}
        </div>
      )}
      {footer && <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/70">{footer}</div>}
    </div>
  );
}

function StatStrip({ props }) {
  const { title, stats = [], tone = "violet", size = "comfortable" } = props;
  const t = resolveTone(tone);
  const s = SIZE[size] || SIZE.comfortable;
  return (
    <BlockShell icon={Activity} label="stat-strip · v1">
      {title && <h4 className={`${s.title} font-medium text-slate-900 mb-3`}>{title}</h4>}
      <div className="flex flex-wrap gap-2">
        {stats.map((s2, i) => {
          const rowTone = s2.tone ? resolveTone(s2.tone) : t;
          return (
            <div key={i} className={`flex items-baseline gap-1.5 rounded-md border ${rowTone.border} ${rowTone.bg} px-2.5 py-1.5`} style={rowTone.custom ? { borderColor: rowTone.borderStyle.borderColor, backgroundColor: rowTone.bgStyle.backgroundColor } : undefined}>
              <span className={`text-sm font-medium ${rowTone.text}`} style={rowTone.custom ? rowTone.style : undefined}>{s2.value}</span>
              <span className="text-[11px] text-slate-500">{s2.label}</span>
            </div>
          );
        })}
      </div>
    </BlockShell>
  );
}

const ICON_MAP = { user: User, mail: Mail, calendar: Calendar, star: Star, flag: Flag, briefcase: Briefcase, sparkles: Sparkles, info: Info, activity: Activity, tag: Tag, check: CheckCircle2, clock: Clock, alert: AlertTriangle };

function IconList({ props }) {
  const { title, items = [], tone = "violet" } = props;
  const defaultTone = resolveTone(tone);
  return (
    <BlockShell icon={ListChecks} label="icon-list · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-3">{title}</h4>}
      <div className="space-y-2.5">
        {items.map((it, i) => {
          const Icon = ICON_MAP[it.icon] || Circle;
          const itemTone = it.tone ? resolveTone(it.tone) : defaultTone;
          return (
            <div key={i} className="flex items-start gap-2.5">
              <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${itemTone.text}`} style={itemTone.custom ? itemTone.style : undefined} />
              <div className="min-w-0">
                <div className="text-sm text-slate-800">{it.label}</div>
                {it.description && <div className="text-xs text-slate-500 mt-0.5">{it.description}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </BlockShell>
  );
}

function LinkPreview({ props }) {
  const { title, domain, description, url, tone = "slate" } = props;
  const t = resolveTone(tone);
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 flex items-start gap-3 hover:border-slate-300 transition-colors">
      <div className={`w-8 h-8 rounded-md ${t.bg} border ${t.border} flex items-center justify-center shrink-0`} style={t.custom ? { backgroundColor: t.bgStyle.backgroundColor, borderColor: t.borderStyle.borderColor } : undefined}>
        <Link2 className={`w-3.5 h-3.5 ${t.text || "text-slate-500"}`} style={t.custom ? t.style : undefined} />
      </div>
      <div className="min-w-0">
        <div className="text-sm text-slate-800 truncate">{title}</div>
        {description && <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{description}</div>}
        <div className="text-[11px] font-mono text-slate-400 mt-1 truncate">{domain || url}</div>
      </div>
    </div>
  );
}

function Accordion({ props }) {
  const { title, items = [], defaultOpen = 0 } = props;
  const [open, setOpen] = useState(defaultOpen);
  return (
    <BlockShell icon={ChevronDown} label="accordion · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-2">{title}</h4>}
      <div className="divide-y divide-slate-200">
        {items.map((it, i) => (
          <div key={i} className="py-2 first:pt-0 last:pb-0">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between text-left">
              <span className="text-sm text-slate-800">{it.title}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
            </button>
            {open === i && <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{it.body}</p>}
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

function TagCloud({ props }) {
  const { title, tags = [], size = "comfortable" } = props;
  const s = SIZE[size] || SIZE.comfortable;
  return (
    <BlockShell icon={Tag} label="tag-cloud · v1">
      {title && <h4 className={`${s.title} font-medium text-slate-900 mb-3`}>{title}</h4>}
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tg, i) => {
          const t = resolveTone(tg.tone);
          return (
            <span key={i} className={`text-xs px-2 py-1 rounded-full border ${t.border} ${t.bg} ${t.text}`} style={t.custom ? { borderColor: t.borderStyle.borderColor, backgroundColor: t.bgStyle.backgroundColor, color: t.style.color } : undefined}>
              {tg.label}
            </span>
          );
        })}
      </div>
    </BlockShell>
  );
}

function EmptyState({ props }) {
  const { icon = "sparkles", title, message, cta, tone = "slate" } = props;
  const Icon = ICON_MAP[icon] || Inbox;
  const t = resolveTone(tone);
  return (
    <div className="rounded-lg border border-dashed border-slate-200 p-6 flex flex-col items-center text-center">
      <div className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-3"><Icon className="w-4 h-4 text-slate-400" /></div>
      <div className="text-sm font-medium text-slate-800">{title}</div>
      {message && <div className="text-xs text-slate-500 mt-1 max-w-[220px]">{message}</div>}
      {cta && <button className={`text-xs font-medium ${t.text} border ${t.border} ${t.bg} rounded-md px-2.5 py-1 mt-3`} style={t.custom ? { color: t.style.color, borderColor: t.borderStyle.borderColor, backgroundColor: t.bgStyle.backgroundColor } : undefined}>{cta}</button>}
    </div>
  );
}

function DividerLabel({ props }) {
  const { label } = props;
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-slate-200" />
      {label && <span className="text-[11px] font-mono text-slate-400 tracking-wide shrink-0">{label}</span>}
      <div className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

function CustomList({ props }) {
  const { title, ordered = false, items = [], tone = "violet" } = props;
  const defaultTone = resolveTone(tone);
  return (
    <BlockShell icon={ListOrdered} label="custom-list · v1">
      {title && <h4 className="text-sm font-medium text-slate-900 mb-2">{title}</h4>}
      <div className="space-y-1.5">
        {items.map((it, i) => {
          const t = it.tone ? resolveTone(it.tone) : defaultTone;
          return (
            <div key={i} className="flex items-center gap-2.5">
              {ordered
                ? <span className="text-[11px] font-mono text-slate-400 w-4 shrink-0">{i + 1}.</span>
                : <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${t.bar}`} style={t.custom ? t.barStyle : undefined} />}
              <span className="text-sm text-slate-600 flex-1">{it.label}</span>
              {it.meta && <span className="text-[11px] text-slate-400 shrink-0">{it.meta}</span>}
            </div>
          );
        })}
      </div>
    </BlockShell>
  );
}

function UnknownBlock({ error, raw }) {
  return (
    <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-amber-500/20"><AlertTriangle className="w-3.5 h-3.5 text-amber-400" /><span className="text-[11px] font-mono text-amber-400/80 tracking-wide">unrecognized block · {error}</span></div>
      <pre className="p-3 text-[11px] font-mono text-slate-500 overflow-x-auto whitespace-pre-wrap">{raw}</pre>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  REGISTRY + PALETTE                                                     */
/* ---------------------------------------------------------------------- */

const PACK = {
  people: {
    label: "People",
    blocks: {
      "employee-card-compact": { icon: User, component: EmployeeCardCompact, sample: { name: "Priya Nair", role: "Staff Engineer", status: "active" } },
      "employee-card-detailed": { icon: User, component: EmployeeCardDetailed, sample: { name: "Priya Nair", role: "Staff Engineer", team: "Platform", status: "active", email: "priya@company.com", tenure: "3.5 yrs", projects: 4 } },
      "employee-card-availability": { icon: Calendar, component: EmployeeCardAvailability, sample: { name: "Marcus Webb", role: "SDET", week: [{ day: "Mon", free: true }, { day: "Tue", free: false }, { day: "Wed", free: true }, { day: "Thu", free: true }, { day: "Fri", free: false }] } },
      "employee-card-contact": { icon: Phone, component: EmployeeCardContact, sample: { name: "Ana Torres", role: "Product Manager", email: "ana@company.com", phone: "+1 (206) 555-0192", status: "away" } },
      "employee-card-stats": { icon: Briefcase, component: EmployeeCardStats, sample: { name: "Priya Nair", role: "Staff Engineer", stats: [{ label: "PRs", value: 214 }, { label: "Reviews", value: 88 }, { label: "Reports", value: 3 }] } },
      "team-roster": { icon: Users, component: TeamRoster, sample: { title: "Test Intelligence squad", members: [{ name: "Priya Nair", role: "Staff Engineer", status: "active" }, { name: "Marcus Webb", role: "SDET", status: "away" }, { name: "Ana Torres", role: "PM", status: "pto" }] } },
      "org-node": { icon: GitBranch, component: OrgNode, sample: { manager: { name: "Priya Nair", role: "Staff Engineer" }, reports: [{ name: "Jae Kim", role: "SDE II" }, { name: "Lucia Ferrer", role: "SDE II" }] } },
    },
  },
  data: {
    label: "Data & charts",
    blocks: {
      "stat-grid": { icon: LayoutGrid, component: StatGrid, sample: { title: "This week", stats: [{ label: "Tests run", value: "4,812", delta: "+6%", trend: "up" }, { label: "Flaky rate", value: "1.2%", delta: "-0.3%", trend: "down" }, { label: "Avg duration", value: "8m 40s", delta: "+40s", trend: "up" }, { label: "Coverage", value: "78%", delta: "flat", trend: "flat" }] } },
      "stat-hero": { icon: Activity, component: StatHero, sample: { label: "Tests run this week", value: "4,812", delta: "+6% vs last week", trend: "up", context: "Across 6 shards" } },
      "bar-chart": { icon: BarChart3, component: SimpleBarChart, sample: { title: "Failures by shard", unit: "", data: [{ label: "Shard 1", value: 2 }, { label: "Shard 2", value: 0 }, { label: "Shard 3", value: 5 }, { label: "Shard 4", value: 1 }] } },
      "horizontal-bar-chart": { icon: BarChart3, component: HorizontalBarChart, sample: { title: "Top flaky tests", unit: "x", data: [{ label: "checkout.spec", value: 9 }, { label: "login.spec", value: 5 }, { label: "search.spec", value: 3 }] } },
      "line-chart": { icon: LineChartIcon, component: SimpleLineChart, sample: { title: "Flaky test rate", unit: "%", data: [{ x: "Mon", value: 2.1 }, { x: "Tue", value: 1.8 }, { x: "Wed", value: 2.4 }, { x: "Thu", value: 1.2 }, { x: "Fri", value: 0.9 }] } },
      "area-chart": { icon: Activity, component: SimpleAreaChart, sample: { title: "Test suite growth", unit: "", data: [{ x: "Jan", value: 1200 }, { x: "Feb", value: 1450 }, { x: "Mar", value: 1600 }, { x: "Apr", value: 2100 }] } },
      "donut-chart": { icon: PieChartIcon, component: DonutChart, sample: { title: "Failure categories", data: [{ label: "Timing", value: 42 }, { label: "Assertion", value: 28 }, { label: "Environment", value: 18 }, { label: "Unknown", value: 12 }] } },
      "gauge": { icon: GaugeIcon, component: GaugeBlock, sample: { label: "CPU utilization", value: 72, max: 100, unit: "%" } },
    },
  },
  workflow: {
    label: "Workflow",
    blocks: {
      "onboarding-checklist": { icon: ListChecks, component: OnboardingChecklist, sample: { title: "Get your workspace ready", items: [{ label: "Connect your calendar", done: true }, { label: "Invite a teammate", done: false }] } },
      "stepper": { icon: ChevronRight, component: Stepper, sample: { title: "Deploy pipeline", steps: [{ label: "Build", status: "done" }, { label: "Test", status: "active" }, { label: "Deploy", status: "pending" }] } },
      "stepper-horizontal": { icon: ChevronRight, component: StepperHorizontal, sample: { steps: [{ label: "Draft", status: "done" }, { label: "Review", status: "active" }, { label: "Publish", status: "pending" }] } },
      "approval": { icon: CheckCircle2, component: ApprovalCard, sample: { title: "Merge auto-fix", description: "Agent proposed a fix with 94% confidence.", requestor: "AI Test Intelligence pipeline", actions: [{ label: "Approve", style: "primary" }, { label: "Reject", style: "secondary" }] } },
      "approval-compact": { icon: CheckCircle2, component: ApprovalCompact, sample: { title: "Merge accessibility fix #221", requestor: "Accessibility Plugin" } },
      "timeline": { icon: GitBranch, component: Timeline, sample: { title: "Incident timeline", events: [{ label: "Alert fired", date: "09:14", status: "done" }, { label: "RCA generated", date: "09:16", status: "done" }, { label: "Fix under review", date: "09:22", status: "active" }, { label: "Deploy", date: "pending", status: "pending" }] } },
      "progress-bar": { icon: Activity, component: ProgressBar, sample: { label: "Chapter revisions", value: 9, max: 14, unit: " ch" } },
    },
  },
  content: {
    label: "Communication & content",
    blocks: {
      "email": { icon: Mail, component: EmailPreview, sample: { to: "alvin@publisher.com", subject: "Re: Chapter 9 revisions", body: "Incorporated the agentic workflow feedback, kept edits minimal.", actions: ["send", "discard"] } },
      "chat-thread": { icon: MessageSquare, component: ChatThread, sample: { messages: [{ sender: "Marcus Webb", message: "Shard 3 flake looks like a real race condition.", time: "10:42" }, { sender: "Priya Nair", message: "Agreed — pulling in the RCA output now.", time: "10:44" }] } },
      "alert-banner": { icon: Info, component: AlertBanner, sample: { level: "warning", title: "Coverage dropped below threshold", message: "Dataverse CRM module fell to 71%, below the 75% gate." } },
      "table": { icon: Table2, component: DataTable, sample: { title: "Shard results", columns: ["Shard", "Tests", "Status"], rows: [["1", "142", "passed"], ["2", "138", "passed"], ["3", "140", "1 flaky"]] } },
      "quote": { icon: QuoteIcon, component: QuoteBlock, sample: { text: "Production-honest framing beats a vendor pitch every time.", author: "Deepak", role: "Engineering Systems" } },
      "code-snippet": { icon: FileCode2, component: CodeSnippet, sample: { language: "typescript", filename: "navigateToUrl.ts", code: "await page.goto(url, { waitUntil: 'domcontentloaded' });" } },
      "badge-list": { icon: Tag, component: BadgeList, sample: { title: "Tags", badges: [{ label: "flaky", tone: "warning" }, { label: "p1", tone: "violet" }, { label: "triaged", tone: "success" }] } },
      "rating": { icon: Star, component: Rating, sample: { label: "Reviewer confidence", value: 4, max: 5 } },
      "file-attachment": { icon: Paperclip, component: FileAttachment, sample: { filename: "chapter-9-revised.docx", size: "412 KB", kind: "docx" } },
      "calendar-event": { icon: Calendar, component: CalendarEvent, sample: { title: "Sprint planning", time: "Tue 10:00 – 10:45 AM", location: "Teams", attendees: 6 } },
      "avatar-group": { icon: Users, component: AvatarGroup, sample: { title: "Reviewers", names: ["Priya Nair", "Marcus Webb", "Ana Torres"], overflow: 2 } },
    },
  },
  forms: {
    label: "Forms & input",
    blocks: {
      "form-field-group": { icon: FileText, component: FormFieldGroup, sample: { title: "Submitted details", fields: [{ label: "Preferred start date", value: "Sept 2" }, { label: "Manager", value: "Priya Nair" }, { label: "Notes", value: "" }] } },
      "survey-poll": { icon: HelpCircle, component: SurveyPoll, sample: { question: "Preferred meeting format?", options: [{ label: "In person", votes: 12 }, { label: "Video call", votes: 28 }, { label: "Async doc", votes: 7 }] } },
      "signature-block": { icon: PenTool, component: SignatureBlock, sample: { name: "Deepak", role: "Requestor", status: "signed", date: "Aug 12" } },
      "toggle-settings": { icon: ToggleLeft, component: ToggleSettings, sample: { title: "Notification preferences", settings: [{ label: "Email digest", on: true }, { label: "Slack DMs", on: false }, { label: "Weekly summary", on: true }] } },
    },
  },
  directory: {
    label: "Directory & documents",
    blocks: {
      "document-preview": { icon: FileText, component: DocumentPreview, sample: { title: "Production-Grade AI Engineering — outline", pages: 14, status: "draft", kind: "docx" } },
      "directory-search-result": { icon: Search, component: DirectorySearchResult, sample: { query: "platform engineering", results: [{ name: "Priya Nair", role: "Staff Engineer", location: "Redmond" }, { name: "Jae Kim", role: "SDE II", location: "Remote" }] } },
      "faq-expandable": { icon: HelpCircle, component: FaqExpandable, sample: { items: [{ question: "How is the shard count chosen?", answer: "Based on historical duration data, rebalanced weekly." }, { question: "What counts as flaky?", answer: "Any test failing on retry with no code change." }] } },
      "key-value-list": { icon: ClipboardList, component: KeyValueList, sample: { title: "Build details", pairs: [{ key: "Branch", value: "main" }, { key: "Commit", value: "a3f9c12" }, { key: "Duration", value: "8m 40s" }] } },
    },
  },
  metrics: {
    label: "Metrics & comparison",
    blocks: {
      "balance-meter": { icon: GaugeIcon, component: BalanceMeter, sample: { label: "Storage used", used: 42, total: 100, unit: " GB", tone: "teal" } },
      "amount-breakdown": { icon: Wallet, component: AmountBreakdown, sample: { title: "Monthly cloud spend", total: "4,210", currency: "$", items: [{ label: "Compute", amount: "2,800" }, { label: "Storage", amount: "740" }, { label: "Networking", amount: "670" }] } },
      "comparison-two-column": { icon: ArrowLeftRight, component: ComparisonTwoColumn, sample: { left: { title: "Before", rows: ["Manual triage", "4hr avg RCA", "No auto-PR"] }, right: { title: "After", rows: ["Auto-classified", "12min avg RCA", "PR drafted"] } } },
      "milestone-tracker": { icon: Flag, component: MilestoneTracker, sample: { title: "Book manuscript", milestones: [{ label: "Outline", done: true }, { label: "Draft", done: true }, { label: "Review", done: false }, { label: "Final", done: false }] } },
      "metric-comparison": { icon: ArrowLeftRight, component: MetricComparison, sample: { metrics: [{ label: "This week", value: "4,812" }, { label: "Last week", value: "4,530" }, { label: "4wk avg", value: "4,690" }] } },
    },
  },
  general: {
    label: "General purpose",
    blocks: {
      "summary-card": { icon: Layers, component: SummaryCard, sample: { title: "Ready for review", body: "The accessibility plugin's before/after metrics are compiled and ready for the exec summary.", tone: "teal", footer: "Updated 2 min ago" } },
      "task-card": { icon: ListTodo, component: TaskCard, sample: { title: "Write chapter 12 instrumentation section", tag: "book", assignee: "Deepak", due: "Fri", tone: "violet" } },
      "comment-thread": { icon: MessageCircle, component: CommentThread, sample: { comments: [{ author: "Stephanie", text: "Can we tighten the intro to chapter 9?", time: "Mon" }, { author: "Deepak", text: "Agreed, trimming now.", time: "Mon", depth: 1 }] } },
      "freeform-card": { icon: Sparkles, component: FreeformCard, sample: { icon: "sparkles", title: "Ready to publish", subtitle: "Chapter 12 · Instrumentation", body: "All revisions incorporated and the accessibility pass is clean.", tone: "#0ea5e9", size: "comfortable", align: "left", footer: "Updated 2 min ago", actions: [{ label: "Publish" }, { label: "Hold" }] } },
      "stat-strip": { icon: Activity, component: StatStrip, sample: { title: "Sprint snapshot", stats: [{ label: "open", value: 12, tone: "amber" }, { label: "in review", value: 4, tone: "blue" }, { label: "blocked", value: 1, tone: "red" }] } },
      "icon-list": { icon: ListChecks, component: IconList, sample: { title: "What's next", tone: "teal", items: [{ icon: "mail", label: "Send revised outline to Alvin", description: "Draft is ready in the shared folder" }, { icon: "calendar", label: "Confirm chapter 13 deadline" }, { icon: "star", label: "Flag chapter 9 for a second review", tone: "amber" }] } },
      "link-preview": { icon: Link2, component: LinkPreview, sample: { title: "Production-Grade AI Engineering — style guide", domain: "docs.company.com", description: "Shared conventions for tone, terminology, and formatting across chapters.", tone: "violet" } },
      "accordion": { icon: ChevronDown, component: Accordion, sample: { title: "Open questions", defaultOpen: 0, items: [{ title: "How is the shard count chosen?", body: "Based on historical duration data, rebalanced weekly." }, { title: "What counts as flaky?", body: "Any test failing on retry with no code change." }] } },
      "tag-cloud": { icon: Tag, component: TagCloud, sample: { title: "Themes in this chapter", size: "comfortable", tags: [{ label: "instrumentation", tone: "violet" }, { label: "observability", tone: "teal" }, { label: "draft", tone: "amber" }, { label: "priority", tone: "#e11d48" }] } },
      "empty-state": { icon: Inbox, component: EmptyState, sample: { icon: "sparkles", title: "No comments yet", message: "Once reviewers weigh in, their notes will show up here.", cta: "Invite a reviewer", tone: "violet" } },
      "divider-label": { icon: Minus, component: DividerLabel, sample: { label: "Earlier this week" } },
      "custom-list": { icon: ListOrdered, component: CustomList, sample: { title: "Revision order", ordered: true, tone: "violet", items: [{ label: "Chapter 9 — intro tightening", meta: "in progress" }, { label: "Chapter 12 — instrumentation section", meta: "queued" }, { label: "Chapter 13 — deadline confirm", meta: "blocked", tone: "amber" }] } },
    },
  },
};

const REGISTRY = Object.fromEntries(Object.values(PACK).flatMap((cat) => Object.entries(cat.blocks).map(([type, def]) => [type, def.component])));
const TOTAL_BLOCKS = Object.values(PACK).reduce((n, cat) => n + Object.keys(cat.blocks).length, 0);

/* ---------------------------------------------------------------------- */
/*  CANVAS                                                                 */
/* ---------------------------------------------------------------------- */

function SideCanvas({ markdown }) {
  const segments = useMemo(() => parseAgentOutput(markdown), [markdown]);
  return (
    <div className="space-y-3">
      {segments.map((seg, i) => {
        if (seg.kind === "prose") return <p key={i} className="text-sm text-slate-600 leading-relaxed">{seg.content}</p>;
        if (seg.error) return <UnknownBlock key={i} error={seg.error} raw={seg.raw} />;
        const Component = REGISTRY[seg.data.type];
        if (!Component) return <UnknownBlock key={i} error={`no renderer for "${seg.data.type}"`} raw={JSON.stringify(seg.data, null, 2)} />;
        return <Component key={i} props={seg.data.props} />;
      })}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCENARIOS                                                              */
/* ---------------------------------------------------------------------- */

function fence(type, sample) {
  return "```ui-block\n" + JSON.stringify({ type, version: 1, props: sample }, null, 0) + "\n```";
}

function allBlocksMarkdown() {
  const parts = ["Every block in the pack, one of each:"];
  Object.values(PACK).forEach((cat) => {
    Object.entries(cat.blocks).forEach(([type, def]) => parts.push(fence(type, def.sample)));
  });
  return parts.join("\n\n");
}

const SCENARIOS = {
  people: { label: "People variants", markdown: `Five ways to show the same kind of fact — pick whichever fits the space you have:\n\n${fence("employee-card-compact", PACK.people.blocks["employee-card-compact"].sample)}\n\n${fence("employee-card-detailed", PACK.people.blocks["employee-card-detailed"].sample)}\n\n${fence("employee-card-stats", PACK.people.blocks["employee-card-stats"].sample)}` },
  stats: { label: "Stats", markdown: `Weekly test health snapshot:\n\n${fence("stat-hero", PACK.data.blocks["stat-hero"].sample)}\n\n${fence("donut-chart", PACK.data.blocks["donut-chart"].sample)}\n\n${fence("area-chart", PACK.data.blocks["area-chart"].sample)}` },
  incident: { label: "Incident", markdown: `${fence("alert-banner", PACK.content.blocks["alert-banner"].sample)}\n\n${fence("timeline", PACK.workflow.blocks["timeline"].sample)}\n\n${fence("approval-compact", PACK.workflow.blocks["approval-compact"].sample)}` },
  everything: { label: `Everything (${TOTAL_BLOCKS})`, markdown: allBlocksMarkdown() },
};

/* ---------------------------------------------------------------------- */
/*  PALETTE                                                                 */
/* ---------------------------------------------------------------------- */

function Palette({ onInsert }) {
  return (
    <div className="space-y-4">
      {Object.entries(PACK).map(([catKey, cat]) => (
        <div key={catKey}>
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1.5">{cat.label} <span className="text-slate-500">({Object.keys(cat.blocks).length})</span></div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(cat.blocks).map(([type, def]) => {
              const Icon = def.icon;
              return (
                <button key={type} onClick={() => onInsert(type, def.sample)} className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium bg-slate-50 text-slate-500 border border-slate-200 hover:border-violet-500/40 hover:text-violet-700 transition-colors">
                  <Plus className="w-3 h-3" /><Icon className="w-3 h-3" />{type}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  APP SHELL                                                              */
/* ---------------------------------------------------------------------- */

export default function AgentUIBlockPack() {
  const [scenarioKey, setScenarioKey] = useState("people");
  const [markdown, setMarkdown] = useState(SCENARIOS.people.markdown);

  function selectScenario(key) {
    setScenarioKey(key);
    setMarkdown(SCENARIOS[key].markdown);
  }

  function insertBlock(type, sample) {
    setScenarioKey(null);
    setMarkdown((prev) => (prev.trim() ? prev.trim() + "\n\n" : "") + fence(type, sample));
  }

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans">
      <div className="max-w-6xl mx-auto px-6 py-8">

        <div className="flex items-center gap-2 mb-1"><Sparkles className="w-4 h-4 text-violet-600" /><span className="text-[11px] font-mono text-slate-500 tracking-wide">agent-ui-block-pack</span></div>
        <h1 className="text-lg font-medium text-slate-900 mb-1">{TOTAL_BLOCKS}-block UI pack for the side canvas</h1>
        <p className="text-sm text-slate-500 mb-6">Multiple variants per idea — five ways to show a person, eight ways to show data. Same parser, same fallback. Click a block to drop it in.</p>

        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr_1fr] gap-4">
          <div>
            <div className="text-[11px] font-mono text-slate-500 mb-2 tracking-wide">block palette · {TOTAL_BLOCKS} types</div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"><Palette onInsert={insertBlock} /></div>
            <div className="text-[11px] font-mono text-slate-500 mt-4 mb-2 tracking-wide">scenarios</div>
            <div className="flex flex-col gap-1.5">
              {Object.entries(SCENARIOS).map(([key, s]) => (
                <button key={key} onClick={() => selectScenario(key)} className={`text-left px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${scenarioKey === key ? "bg-violet-500/15 text-violet-700 border-violet-500/30" : "bg-slate-50 text-slate-500 border-slate-200 hover:text-slate-600"}`}>{s.label}</button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-mono text-slate-500 mb-2 tracking-wide">agent output (editable)</div>
            <textarea value={markdown} onChange={(e) => { setMarkdown(e.target.value); setScenarioKey(null); }} spellCheck={false} className="w-full h-[640px] rounded-lg border border-slate-200 bg-slate-50 p-4 text-[12px] font-mono text-slate-600 leading-relaxed resize-none outline-none focus:border-violet-500/40" />
          </div>

          <div>
            <div className="text-[11px] font-mono text-slate-500 mb-2 tracking-wide">side canvas (rendered)</div>
            <div className="h-[640px] rounded-lg border border-slate-200 bg-slate-50/60 p-4 overflow-y-auto"><SideCanvas markdown={markdown} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
