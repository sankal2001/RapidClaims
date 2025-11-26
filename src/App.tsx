
import MainLayout from "components/MainLayout";
import React, { useState, useMemo } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldCheck,
  BrainCircuit,
  History,
  UploadCloud,
  Search,
  LayoutDashboard,
  User,
  Car,
  MapPin,
  Calendar,
  FileWarning,
  ArrowRight,
  RefreshCcw,
  Eye,
  HelpCircle,
  Hash,
  BarChart3,
  Clock,
  Zap,
  Activity
} from "lucide-react";

import PriorityAttention from "components/PriorityAttention";
import SettlementPayout from "components/SettlementPayout";

// Agentic Claims Orchestrator Prototype with Preview Mode
// Screens: 0) Dashboard 1) Intake  2) Analysis  3) Action Queue

const STEP_DASHBOARD = 0;
const STEP_INTAKE = 1;
const STEP_ANALYSIS = 2;
const STEP_QUEUE = 3;

// --- Types ---
type ClaimDoc = {
  id: string;
  type: "rc" | "invoice" | "id";
  status: "present" | "missing" | "incomplete";
  extractedFields: Record<string, string>;
};

type VerifierResult = {
  status: "ok" | "warn" | "fail";
  notes?: string;
  signals?: string[];
  coverageValid?: boolean;
};

type RiskAssessment = {
  score: number;
  tags: string[];
  recommendation: "auto" | "manual" | "siu";
  verifierResults: {
    metaDataExtractor: VerifierResult;
    policyLookup: VerifierResult;
    fraudChecker: VerifierResult;
  };
};

type Claim = {
  id: string;
  channel: "email" | "voice";
  rawInput: string;
  claimant: string;
  policyNumber: string;
  vehicle: string;
  dateOfLoss: string;
  location: string;
  narrative: string;
  damageSummary: string;
  documents: ClaimDoc[];
  riskAssessment: RiskAssessment;
  route: "auto" | "manual" | "siu";
  status: "in_queue" | "approved" | "siu" | "needs_docs";
};

export default function App() {
  const [step, setStep] = useState(STEP_DASHBOARD);

  // Preview mode toggle
  const [previewMode, setPreviewMode] = useState(true);

  const [channel, setChannel] = useState<"email" | "voice">("email");
  const [rawInput, setRawInput] = useState(sampleEmailFnol);
  const [docs, setDocs] = useState({
    rc: true,
    invoice: true,
    id: false,
  });

  const [claim, setClaim] = useState<Claim | null>(null);
  const [queue, setQueue] = useState<Claim[]>([]);

  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState("");

  const selectedClaim = useMemo(
    () => queue.find((c) => c.id === selectedClaimId) || null,
    [queue, selectedClaimId]
  );

  // Whenever preview mode is turned ON, reset to nice demo state
  React.useEffect(() => {
    if (previewMode) {
      setStep(STEP_DASHBOARD);
      setChannel("email");
      setRawInput(sampleEmailFnol);
      setDocs({ rc: true, invoice: true, id: false });
      const analyzed = runMockAnalysis({
        channel: "email",
        rawInput: sampleEmailFnol,
        docs: { rc: true, invoice: true, id: false },
      });
      setClaim(analyzed);
      setQueue([analyzed]);
      setSelectedClaimId(analyzed.id);
    }
  }, [previewMode]);

  function handleUseSample() {
    if (previewMode) return; // locked in preview
    setChannel("email");
    setRawInput(sampleEmailFnol);
    setDocs({ rc: true, invoice: true, id: false });
  }

  function handleRunAnalysis() {
    const analyzedClaim = runMockAnalysis({
      channel,
      rawInput,
      docs,
    });
    setClaim(analyzedClaim);
    setStep(STEP_ANALYSIS);
  }

  function handleSendToQueue() {
    if (!claim) return;
    setQueue((prev) => {
      const exists = prev.find((c) => c.id === claim!.id);
      if (exists) {
        return prev.map((c) => (c.id === claim!.id ? claim : c));
      }
      return [...prev, claim];
    });
    setStep(STEP_QUEUE);
  }

  function handleAction(claimId: string, action: "approve" | "siu" | "docs") {
    setQueue((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? {
              ...c,
              status:
                action === "approve"
                  ? "approved"
                  : action === "siu"
                  ? "siu"
                  : "needs_docs",
            }
          : c
      )
    );
  }

  function handleSync() {
    setSyncMessage("Synced: claims pushed to Google Sheets view.");
    setTimeout(() => setSyncMessage(""), 2500);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-sky-100 selection:text-sky-900">
      <Header
        previewMode={previewMode}
        setPreviewMode={setPreviewMode}
        onHome={() => setStep(STEP_DASHBOARD)}
      />
      <MainLayout>
        <main className="flex-1 max-w-6xl mx-auto px-4 pb-10 pt-4">
          {step !== STEP_DASHBOARD && <StepIndicator current={step} setStep={setStep} />}

          {previewMode && (
          <div className="mb-4 text-[11px] px-3 py-2 rounded-lg bg-sky-50 text-sky-800 border border-sky-100 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="bg-sky-100 p-1 rounded-full">
              <Eye className="w-3 h-3 text-sky-600" />
            </div>
            <span>
              <strong>Preview mode active:</strong> Using demo data. Inputs are locked.
            </span>
          </div>
        )}

        <div className="animate-in fade-in zoom-in-95 duration-300">
          {step === STEP_DASHBOARD && (
             <DashboardScreen
               onNewClaim={() => setStep(STEP_INTAKE)}
               queue={queue}
               onViewQueue={() => setStep(STEP_QUEUE)}
             />
          )}

          {step === STEP_INTAKE && (
            <IntakeScreen
              previewMode={previewMode}
              channel={channel}
              setChannel={setChannel}
              rawInput={rawInput}
              setRawInput={setRawInput}
              docs={docs}
              setDocs={setDocs}
              claim={claim}
              onUseSample={handleUseSample}
              onRunAnalysis={handleRunAnalysis}
            />
          )}

          {step === STEP_ANALYSIS && claim && (
            <AnalysisScreen
              previewMode={previewMode}
              claim={claim}
              onBack={() => setStep(STEP_INTAKE)}
              onSendToQueue={handleSendToQueue}
            />
          )}

          {step === STEP_QUEUE && (
            <QueueScreen
              previewMode={previewMode}
              queue={queue}
              onSync={handleSync}
              syncMessage={syncMessage}
              selectedClaim={selectedClaim}
              onSelectClaim={setSelectedClaimId}
              onAction={handleAction}
              onBackToAnalysis={() => setStep(STEP_ANALYSIS)}
            />
          )}
          </div>
        </main>
      </MainLayout>
      <Chatbot />
    </div>
  );
}

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ sender: 'user' | 'bot'; text: string }[]>([]);

  const faqs = {
    "What is the status of my claim?": "Please provide your Claim ID.",
    "How long does the process take?": "Claim processing usually takes 3-5 business days.",
    "What documents do I need?": "You will typically need the RC, Invoice/Estimate, and a valid ID.",
  };

  const handleSend = (text: string) => {
    const userMessage: { sender: 'user' | 'bot'; text: string } = { sender: 'user', text };
    let botMessageText = "I'm sorry, I don't understand. Here are some questions I can answer:";
    if (text in faqs) {
      botMessageText = faqs[text as keyof typeof faqs];
    }
    const botMessage: { sender: 'user' | 'bot'; text: string } = { sender: 'bot', text: botMessageText };
    setMessages([...messages, userMessage, botMessage]);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-sky-600 text-white p-4 rounded-full shadow-lg hover:bg-sky-700 transition-all z-50"
      >
        <HelpCircle className="w-6 h-6" />
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col h-96 animate-in fade-in slide-in-from-bottom-4 duration-300 z-50">
          <div className="p-4 bg-slate-800 text-white rounded-t-xl">
            <h3 className="text-sm font-semibold">Claims Assistant</h3>
            <p className="text-xs text-slate-300">Ask me anything about your claim.</p>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-3">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`text-xs px-3 py-2 rounded-lg ${msg.sender === 'user' ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-800'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {messages.length === 0 && (
                 <div className="text-center text-xs text-slate-400 p-4">
                   <p>Welcome! How can I help you today?</p>
                 </div>
              )}
            </div>
          </div>
          <div className="p-2 border-t border-slate-100">
             <div className="flex gap-2 flex-wrap p-2">
                {Object.keys(faqs).map(q => (
                   <button key={q} onClick={() => handleSend(q)} className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-md">
                      {q}
                   </button>
                ))}
             </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------------------- Layout Components ---------------------------- */


function Header({ previewMode, setPreviewMode, onHome }: any) {
  return (
    <header className="bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-md border-b border-slate-700/50 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <button onClick={onHome} className="flex items-center gap-3 hover:opacity-90 transition-opacity text-left">
          <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm border border-white/10">
            <ShieldCheck className="w-5 h-5 text-sky-300" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Agentic Claims Orchestrator
            </h1>
            <p className="text-xs text-slate-300 font-light hidden sm:block">
              From raw FNOL chaos to routed, risk-scored claims in seconds.
            </p>
          </div>
        </button>
        <div className="flex items-center gap-3 bg-slate-800/50 p-1.5 pl-3 pr-1.5 rounded-full border border-slate-700">
          <div className="text-right">
            <div className="text-[10px] font-medium text-slate-200 uppercase tracking-wider">Preview Mode</div>
          </div>
          <button
            onClick={() => setPreviewMode((p: boolean) => !p)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
              previewMode ? "bg-emerald-500" : "bg-slate-600"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                previewMode ? "translate-x-4.5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}

function StepIndicator({ current, setStep }: any) {
  const steps = [
    { id: STEP_INTAKE, label: "Intake", icon: UploadCloud },
    { id: STEP_ANALYSIS, label: "Analysis", icon: BrainCircuit },
    { id: STEP_QUEUE, label: "Action Queue", icon: LayoutDashboard },
  ];
  return (
    <div className="flex items-center gap-2 text-xs my-6 justify-center">
      {steps.map((s, idx) => {
        const Icon = s.icon;
        const isActive = current === s.id;
        const isPast = current > s.id;
        
        return (
          <React.Fragment key={s.id}>
            <button
              onClick={() => setStep(s.id)}
              className={`group flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 ${
                isActive
                  ? "bg-sky-600 text-white border-sky-600 shadow-sm scale-105 font-medium"
                  : isPast 
                    ? "bg-white text-sky-700 border-sky-200 hover:bg-sky-50" 
                    : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : isPast ? "text-sky-600" : "text-slate-400 group-hover:text-slate-500"}`} />
              {s.label}
            </button>
            {idx < steps.length - 1 && (
              <div className={`h-0.5 w-8 rounded-full ${isPast ? "bg-sky-200" : "bg-slate-100"}`} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  );
}

/* ---------------------------- Screen: Dashboard ---------------------------- */
function DashboardScreen({ onNewClaim, queue, onViewQueue }: any) {
  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Control Tower</h2>
            <p className="text-sm text-slate-500">Real-time overview of agentic claims operations.</p>
          </div>
          <button
            onClick={onNewClaim}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-lg shadow-sm flex items-center gap-2 transition-colors"
          >
            <UploadCloud className="w-4 h-4" />
            New Claim Intake
          </button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <StatCard title="Avg. Processing Time" value="1.2m" change="-98%" trend="up" icon={Clock} />
         <StatCard title="Automation Rate" value="84%" change="+12%" trend="up" icon={Zap} />
         <StatCard title="Claims Processed" value="1,204" change="Today" trend="neutral" icon={FileText} />
         <StatCard title="Risk Detection" value="14%" change="Flagged" trend="down" icon={AlertTriangle} />
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PriorityAttention queue={queue} onViewQueue={onViewQueue} />
        <SettlementPayout />
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-500" />
                Live Agent Activity
              </h3>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">System Healthy</span>
            </div>
            <div className="space-y-3">
               <AgentActivityRow name="Email Analyzer Agent" task="Parsing FNOL from support@..." status="active" time="Now" />
               <AgentActivityRow name="Document Validator" task="Extracting fields from Invoice #9921" status="active" time="2s ago" />
               <AgentActivityRow name="Policy Lookup Tool" task="Verifying coverage for POL-8892" status="success" time="5s ago" />
               <AgentActivityRow name="Fraud Checker Tool" task="Cross-referencing image metadata" status="success" time="12s ago" />
               <AgentActivityRow name="Report Generation Agent" task="Drafting settlement offer" status="idle" time="1m ago" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
             <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
               <BarChart3 className="w-4 h-4 text-slate-500" />
               Risk Distribution
             </h3>
             <div className="space-y-4">
               <RiskBar label="Auto-Approved (Low)" percent={65} color="bg-emerald-500" />
               <RiskBar label="Manual Review (Med)" percent={25} color="bg-amber-500" />
               <RiskBar label="SIU / Fraud (High)" percent={10} color="bg-rose-500" />
             </div>
             <div className="mt-6 p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
               <div className="font-medium mb-1">Insight</div>
               Manual review volume has decreased by 15% this week due to improved document classifier confidence.
             </div>
          </div>
       </div>
    </div>
  )
}


function StatCard({ title, value, change, trend, icon: Icon }: any) {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex justify-between items-start mb-2">
        <div className="p-2 bg-slate-50 rounded-lg">
          <Icon className="w-4 h-4 text-slate-500" />
        </div>
        <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
          trend === 'up' ? 'bg-emerald-50 text-emerald-700' :
          trend === 'down' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'
        }`}>
          {change}
        </span>
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500">{title}</div>
    </div>
  )
}

function AgentActivityRow({ name, task, status, time }: any) {
  return (
    <div className="flex items-center justify-between text-xs p-2 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${
          status === 'active' ? 'bg-indigo-500 animate-pulse' : 
          status === 'success' ? 'bg-emerald-500' : 'bg-slate-300'
        }`} />
        <div>
          <div className="font-medium text-slate-900">{name}</div>
          <div className="text-slate-500">{task}</div>
        </div>
      </div>
      <div className="text-slate-400 font-mono">{time}</div>
    </div>
  )
}

function RiskBar({ label, percent, color }: any) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium text-slate-900">{percent}%</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

/* ---------------------------- Screen: Intake ---------------------------- */

function IntakeScreen({
  previewMode,
  channel,
  setChannel,
  rawInput,
  setRawInput,
  docs,
  setDocs,
  claim,
  onUseSample,
  onRunAnalysis,
}: any) {
  function toggleDoc(key: keyof typeof docs) {
    if (previewMode) return;
    setDocs((prev: any) => ({ ...prev, [key]: !prev[key] }));
  }

  const inputDisabled = previewMode;

  return (
    <section className="grid md:grid-cols-2 gap-6">
      {/* Left: Input */}
      <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200 flex flex-col h-full">
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1.5 bg-blue-50 rounded-md">
            <UploadCloud className="w-4 h-4 text-blue-600" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">
            Omnichannel Claim Intake
          </h2>
        </div>
        <p className="text-xs text-slate-500 mb-4 ml-9">
          Ingest email or voice-based FNOL and let agents normalize the claim.
        </p>

        {/* Channel Tabs */}
        <div className="inline-flex text-xs rounded-lg bg-slate-100 p-1 mb-4 self-start border border-slate-200/50">
          <button
            onClick={() => !previewMode && setChannel("email")}
            className={`px-4 py-1.5 rounded-md transition-all ${
              channel === "email"
                ? "bg-white shadow-sm text-slate-900 font-medium"
                : "text-slate-500 hover:text-slate-700"
            } ${previewMode ? "cursor-not-allowed opacity-70" : ""}`}
          >
            Email FNOL
          </button>
          <button
            onClick={() => !previewMode && setChannel("voice")}
            className={`px-4 py-1.5 rounded-md transition-all ${
              channel === "voice"
                ? "bg-white shadow-sm text-slate-900 font-medium"
                : "text-slate-500 hover:text-slate-700"
            } ${previewMode ? "cursor-not-allowed opacity-70" : ""}`}
          >
            Voice Transcript
          </button>
        </div>

        {/* Input Area */}
        <div className="flex-1 flex flex-col">
          <label className="block text-xs font-medium text-slate-700 mb-2 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            {channel === "email"
              ? "Paste FNOL email body"
              : "Paste voice transcript / notes"}
          </label>
          <textarea
            className="w-full border border-slate-200 rounded-lg text-xs p-3 min-h-[160px] focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all disabled:bg-slate-50 disabled:text-slate-500 resize-none font-mono leading-relaxed"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            disabled={inputDisabled}
            placeholder={
              channel === "email"
                ? "Dear claims team, I would like to report an accident..."
                : "Caller: I was rear-ended at a traffic light..."
            }
          />
        </div>

        {/* Attachments */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="text-xs font-medium text-slate-700 mb-2.5">
            Attachments (detected or expected)
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <TogglePill
              label="RC (Registration)"
              active={docs.rc}
              onClick={() => toggleDoc("rc")}
              disabled={previewMode}
            />
            <TogglePill
              label="Invoice / Estimate"
              active={docs.invoice}
              onClick={() => toggleDoc("invoice")}
              disabled={previewMode}
            />
            <TogglePill
              label="ID / KYC"
              active={docs.id}
              onClick={() => toggleDoc("id")}
              disabled={previewMode}
            />
          </div>
          <p className="text-[10px] text-slate-400 mt-2.5 leading-relaxed flex items-start gap-1.5">
            <span className="inline-block w-1 h-1 rounded-full bg-slate-300 mt-1.5 flex-shrink-0" />
            In production, these would be actual uploaded documents processed
            via Document Understanding.
          </p>
        </div>

        {/* Buttons */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onRunAnalysis}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700 shadow-sm hover:shadow transition-all flex items-center gap-2"
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            Run AI Analysis
          </button>
          <button
            onClick={onUseSample}
            disabled={previewMode}
            className={`px-4 py-2 text-xs font-medium rounded-lg bg-white border border-slate-200 hover:bg-slate-50 transition-all ${
              previewMode ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            Use Sample Data
          </button>
        </div>
      </div>

      {/* Right: Preview */}
      <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200 flex flex-col h-full relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <FileText className="w-32 h-32" />
        </div>
        
        <div className="flex items-center gap-2 mb-1 relative">
          <div className="p-1.5 bg-purple-50 rounded-md">
            <Search className="w-4 h-4 text-purple-600" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            AI Intake Preview (Claim Packet 1.0)
          </h3>
        </div>
        <p className="text-xs text-slate-500 mb-5 ml-9 relative">
          This is what the orchestration layer would send to your core claims
          system.
        </p>
        
        <div className="text-xs space-y-3 relative bg-slate-50/50 rounded-lg p-4 border border-slate-100">
          <InfoRow label="Claim ID" value={claim?.id || "CLM-2025-0001"} icon={ShieldCheck} />
          <InfoRow
            label="Channel"
            value={channel === "email" ? "Email" : "Voice"}
            icon={UploadCloud}
          />
          <InfoRow
            label="Claimant"
            value={claim?.claimant || "Alex Rivera"}
            icon={User}
          />
          <InfoRow
            label="Vehicle"
            value={
              claim?.vehicle ||
              "2018 Toyota Corolla · MH 01 AB 1234 (sample)"
            }
            icon={Car}
          />
          <InfoRow
            label="Date of Loss"
            value={claim?.dateOfLoss || "Yesterday (parsed sample)"}
            icon={Calendar}
          />
          <InfoRow
            label="Location"
            value={claim?.location || "Near central traffic signal"}
            icon={MapPin}
          />
          <InfoRow
            label="Damage Summary"
            value={
              claim?.damageSummary ||
              "Rear bumper and trunk damage, drivable (sample)"
            }
            icon={FileWarning}
          />

          <div className="mt-4 pt-3 border-t border-slate-200/50">
            <div className="font-medium text-[11px] text-slate-600 mb-2">
              Documents
            </div>
            <div className="flex flex-wrap gap-2">
              <DocChip label="RC" present={docs.rc} />
              <DocChip label="Invoice" present={docs.invoice} />
              <DocChip label="ID / KYC" present={docs.id} />
            </div>
          </div>
        </div>
        
        <div className="mt-auto pt-4">
            <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3">
              <div className="font-medium text-[11px] text-blue-700 mb-1 flex items-center gap-1.5">
                <div className="w-1 h-1 bg-blue-500 rounded-full" />
                Quick Note
              </div>
              <p className="text-[11px] text-blue-600/80 leading-relaxed">
                Clicking “Run AI Analysis” will simulate Document Understanding
                and Verifier Agents to build a risk-scored claim.
              </p>
            </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------- Screen: Analysis ---------------------------- */

function AnalysisScreen({ previewMode, claim, onBack, onSendToQueue }: any) {
  const riskScorePercent = Math.round(claim.riskAssessment.score * 100);
  const [activeTab, setActiveTab] = useState<"analysis" | "policy" | "history">("analysis");

  return (
    <section className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 rounded-lg border border-indigo-100">
             <BrainCircuit className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              AI Validation & Decisioning
            </h2>
            <p className="text-xs text-slate-500">
              Real-time orchestration of Document Understanding, Policy Check, and Fraud Verification.
            </p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="px-3 py-1.5 text-xs rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          Back to Intake
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 rounded-xl bg-slate-100 p-1 max-w-md">
        <button
          onClick={() => setActiveTab("analysis")}
          className={`w-full rounded-lg py-1.5 text-xs font-medium leading-5 ring-white ring-opacity-60 ring-offset-2 ring-offset-sky-400 focus:outline-none focus:ring-2 ${
             activeTab === 'analysis' ? 'bg-white shadow text-sky-700' : 'text-slate-500 hover:bg-white/[0.12] hover:text-slate-900'
          }`}
        >
          AI Analysis
        </button>
        <button
          onClick={() => setActiveTab("policy")}
          className={`w-full rounded-lg py-1.5 text-xs font-medium leading-5 ring-white ring-opacity-60 ring-offset-2 ring-offset-sky-400 focus:outline-none focus:ring-2 ${
             activeTab === 'policy' ? 'bg-white shadow text-sky-700' : 'text-slate-500 hover:bg-white/[0.12] hover:text-slate-900'
          }`}
        >
          Policy Details
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`w-full rounded-lg py-1.5 text-xs font-medium leading-5 ring-white ring-opacity-60 ring-offset-2 ring-offset-sky-400 focus:outline-none focus:ring-2 ${
             activeTab === 'history' ? 'bg-white shadow text-sky-700' : 'text-slate-500 hover:bg-white/[0.12] hover:text-slate-900'
          }`}
        >
          Claims History
        </button>
      </div>

      {activeTab === 'analysis' && (
        <div className="grid md:grid-cols-2 gap-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
        {/* Claim Summary */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200">
          <h3 className="text-xs font-semibold mb-4 uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <FileText className="w-3.5 h-3.5" /> Claim Summary
          </h3>
          <div className="text-xs space-y-3">
            <InfoRow label="Claim ID" value={claim.id} icon={ShieldCheck} />
            <InfoRow
              label="Channel"
              value={claim.channel === "email" ? "Email" : "Voice"}
              icon={UploadCloud}
            />
            <InfoRow label="Claimant" value={claim.claimant} icon={User} />
            <InfoRow label="Policy #" value={claim.policyNumber} icon={Hash} />
            <InfoRow label="Vehicle" value={claim.vehicle} icon={Car} />
            <InfoRow label="Date of Loss" value={claim.dateOfLoss} icon={Calendar} />
            <InfoRow label="Location" value={claim.location} icon={MapPin} />
            <div className="pt-2">
              <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                Narrative
              </div>
              <p className="text-[11px] text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed italic">
                "{claim.narrative}"
              </p>
            </div>
          </div>
        </div>

        {/* Document Check */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200">
          <h3 className="text-xs font-semibold mb-4 uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Search className="w-3.5 h-3.5" /> Document Check
          </h3>
          <div className="text-xs">
            <p className="text-slate-600 mb-3">
              UiPath Document Understanding has extracted the following:
            </p>
            <ul className="space-y-2">
              {claim.documents.map((doc: ClaimDoc) => (
                <li
                  key={doc.id}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 transition-all ${
                    doc.status === 'present'
                      ? 'bg-emerald-50 border border-emerald-100'
                      : 'bg-rose-50 border border-rose-100 shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {doc.status === "present" ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                    )}
                    <span className={`capitalize font-medium ${
                       doc.status === 'present' ? 'text-slate-700' : 'text-rose-800'
                    }`}>
                      {doc.type === "rc"
                        ? "RC (Registration)"
                        : doc.type === "invoice"
                        ? "Invoice / Estimate"
                        : doc.type === "id"
                        ? "ID / KYC"
                        : doc.type}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      doc.status === "present"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {doc.status}
                  </span>
                </li>
              ))}
            </ul>
            <div className={`mt-4 p-3 rounded-lg text-[11px] flex gap-2 items-start transition-all ${
              claim.documents.some((d:ClaimDoc) => d.status !== 'present')
                ? 'bg-amber-50 border border-amber-100 text-amber-800'
                : 'bg-emerald-50 border border-emerald-100 text-emerald-800'
            }`}>
              {claim.documents.some((d:ClaimDoc) => d.status !== 'present') ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                  Missing documents increase risk and may require manual review or a "Request Docs" action.
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                  All required documents are present and verified.
                </>
              )}
            </div>
          </div>
        </div>
      
      <div className="col-span-1 md:col-span-2 grid md:grid-cols-3 gap-5">
        {/* Verifier Agents */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-sm p-5 border border-slate-200">
          <h3 className="text-xs font-semibold mb-4 uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Smart Claim Verifiers
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-xs h-full">
            <AgentCard
              name="Metadata Extractor (A1)"
              status={claim.riskAssessment.verifierResults.metaDataExtractor.status}
              notes={claim.riskAssessment.verifierResults.metaDataExtractor.notes}
            />
            <AgentCard
              name="Policy Lookup Tool (A2)"
              status={claim.riskAssessment.verifierResults.policyLookup.status}
              notes={claim.riskAssessment.verifierResults.policyLookup.notes}
            />
            <AgentCard
              name="Fraud Checker Tool (A3)"
              status={claim.riskAssessment.verifierResults.fraudChecker.status}
              notes={
                claim.riskAssessment.verifierResults.fraudChecker.signals
                  ?.length
                  ? claim.riskAssessment.verifierResults.fraudChecker.signals.join(
                      "; "
                    )
                  : "No explicit fraud signals detected."
              }
            />
          </div>
        </div>

        {/* Risk & Routing */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200 flex flex-col h-full">
          <h3 className="text-xs font-semibold mb-4 uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <LayoutDashboard className="w-3.5 h-3.5" /> Risk & Routing
          </h3>
          <div className="text-xs flex-1 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-medium text-slate-600 mb-2 flex justify-between">
                <span>Unified Risk Score</span>
                <span className={`font-bold ${
                   claim.riskAssessment.score < 0.25
                        ? "text-emerald-600"
                        : claim.riskAssessment.score < 0.6
                        ? "text-amber-600"
                        : "text-rose-600"
                }`}>{(claim.riskAssessment.score * 100).toFixed(0)}/100</span>
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden shadow-inner">
                  <div
                    className={`h-full transition-all duration-1000 ease-out ${
                      claim.riskAssessment.score < 0.25
                        ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                        : claim.riskAssessment.score < 0.6
                        ? "bg-gradient-to-r from-amber-400 to-amber-500"
                        : "bg-gradient-to-r from-rose-400 to-rose-500"
                    }`}
                    style={{ width: `${riskScorePercent}%` }}
                  />
                </div>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5 mb-5">
                {claim.riskAssessment.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-slate-100 text-[10px] font-medium text-slate-600 border border-slate-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="text-[11px] font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3" />
                  Suggested Route
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {claim.route === "auto" &&
                    "Low risk: auto-process via surveyor path with light-touch human review."}
                  {claim.route === "manual" &&
                    "Medium risk: route to adjuster queue for manual decisioning."}
                  {claim.route === "siu" &&
                    "High risk: send to SIU for deep investigation and fraud review."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={onSendToQueue}
                className="w-full px-4 py-2.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm hover:shadow transition-all flex items-center justify-center gap-2"
              >
                Send to Action Queue <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <p className="text-[10px] text-center text-slate-400">
                The claim will appear in the prioritized queue for human
                decisioning and reporting.
              </p>
            </div>
          </div>
        </div>
        </div>
      </div>
      )}

      {activeTab === 'policy' && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-300">
           <h3 className="text-sm font-semibold mb-6 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-slate-500" />
              Related Policy Details
           </h3>
           <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="text-xs font-medium uppercase tracking-wider text-slate-500">Policy Information</h4>
                <InfoRow label="Policy Number" value="POL-8892" icon={Hash} />
                <InfoRow label="Policy Type" value="Comprehensive Motor" icon={FileText} />
                <InfoRow label="Start Date" value="Jan 15, 2025" icon={Calendar} />
                <InfoRow label="End Date" value="Jan 14, 2026" icon={Calendar} />
                <InfoRow label="Status" value="Active" icon={Activity} />
              </div>
              <div className="space-y-4">
                 <h4 className="text-xs font-medium uppercase tracking-wider text-slate-500">Coverage Limits</h4>
                 <InfoRow label="Own Damage" value="₹ 5,00,000" icon={ShieldCheck} />
                 <InfoRow label="Third Party" value="Unlimited" icon={User} />
                 <InfoRow label="Deductible" value="₹ 2,000" icon={FileWarning} />
                 <div className="pt-2">
                   <div className="text-[11px] font-medium text-slate-500 mb-1.5">Exclusions</div>
                   <ul className="list-disc list-inside text-[11px] text-slate-600 space-y-1">
                     <li>Mechanical breakdown</li>
                     <li>Driving under influence</li>
                     <li>Consequential loss</li>
                   </ul>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <h3 className="text-sm font-semibold mb-6 flex items-center gap-2">
             <History className="w-4 h-4 text-slate-500" />
             Claim History - Alex Rivera
          </h3>
          <div className="relative border-l border-slate-200 ml-3 space-y-6 pb-2">
            <div className="ml-6 relative">
              <div className="absolute -left-[31px] top-1 w-3 h-3 bg-sky-500 rounded-full border-2 border-white ring-1 ring-slate-200" />
              <div className="flex justify-between items-start">
                 <div>
                    <div className="text-sm font-medium text-slate-900">CLM-2025-0001 (Current)</div>
                    <div className="text-xs text-slate-500">Rear bumper damage</div>
                 </div>
                 <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">In Progress</span>
              </div>
              <div className="mt-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg">
                Flagged for manual review due to missing ID proof initially. Risk score: 0.18.
              </div>
            </div>

            <div className="ml-6 relative opacity-60">
              <div className="absolute -left-[31px] top-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-slate-200" />
              <div className="flex justify-between items-start">
                 <div>
                    <div className="text-sm font-medium text-slate-900">CLM-2023-8492</div>
                    <div className="text-xs text-slate-500">Windshield crack</div>
                 </div>
                 <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Settled</span>
              </div>
              <div className="mt-1 text-xs text-slate-400">
                Auto-approved. Paid ₹ 8,500.
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------------------- Screen: Queue ---------------------------- */

function QueueScreen({
  previewMode,
  queue,
  onSync,
  syncMessage,
  selectedClaim,
  onSelectClaim,
  onAction,
  onBackToAnalysis,
}: any) {
  const [filter, setFilter] = useState("all");

  const filteredQueue = useMemo(() => {
    if (filter === "all") return queue;
    return queue.filter((c: Claim) => c.route === filter);
  }, [queue, filter]);

  return (
    <section className="grid lg:grid-cols-[2fr,1.2fr] gap-6">
      <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200 flex flex-col h-full">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-slate-100 rounded-md">
              <LayoutDashboard className="w-4 h-4 text-slate-600" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Claims Action Queue</h2>
              <p className="text-xs text-slate-500">
                Prioritized by risk and route. Ready for human judgment.
              </p>
            </div>
          </div>
          <button
            onClick={onBackToAnalysis}
            className="px-3 py-1.5 text-xs rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Back to Analysis
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
          <div className="flex gap-1 text-[11px] bg-slate-50 rounded-lg p-1 border border-slate-100">
            <FilterPill
              label="All"
              active={filter === "all"}
              onClick={() => setFilter("all")}
            />
            <FilterPill
              label="Auto"
              active={filter === "auto"}
              onClick={() => setFilter("auto")}
            />
            <FilterPill
              label="Manual"
              active={filter === "manual"}
              onClick={() => setFilter("manual")}
            />
            <FilterPill
              label="SIU"
              active={filter === "siu"}
              onClick={() => setFilter("siu")}
            />
          </div>

          <div className="flex items-center gap-3">
            {syncMessage && (
              <span className="text-[11px] text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 animate-in fade-in slide-in-from-right-5">
                {syncMessage}
              </span>
            )}
            <button
              onClick={onSync}
              className="px-3 py-1.5 text-xs rounded-lg bg-slate-800 text-white hover:bg-slate-900 flex items-center gap-2 shadow-sm"
            >
              <RefreshCcw className="w-3 h-3" />
              Sync to Sheets
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-100 bg-slate-50/50">
                <th className="text-left py-3 px-2 font-medium rounded-tl-lg">Claim ID</th>
                <th className="text-left py-3 px-2 font-medium">Channel</th>
                <th className="text-left py-3 px-2 font-medium">Risk</th>
                <th className="text-left py-3 px-2 font-medium">Route</th>
                <th className="text-left py-3 px-2 font-medium">Status</th>
                <th className="text-right py-3 px-2 font-medium rounded-tr-lg">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredQueue.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-slate-400"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <History className="w-8 h-8 text-slate-200" />
                      No claims in this view yet.
                    </div>
                  </td>
                </tr>
              )}
              {filteredQueue.map((c: Claim) => (
                <tr
                  key={c.id}
                  className={`border-b border-slate-50 hover:bg-slate-50/80 transition-colors group cursor-pointer ${selectedClaim?.id === c.id ? "bg-sky-50 hover:bg-sky-50" : ""}`}
                  onClick={() => onSelectClaim(c.id)}
                >
                  <td className="py-3 px-2 font-mono text-slate-600">{c.id}</td>
                  <td className="py-3 px-2 capitalize flex items-center gap-1.5">
                    {c.channel === 'email' ? <UploadCloud className="w-3 h-3 text-slate-400" /> : <User className="w-3 h-3 text-slate-400" />}
                    {c.channel}
                  </td>
                  <td className="py-3 px-2">
                    <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${
                       c.riskAssessment.score < 0.25
                        ? "bg-emerald-400"
                        : c.riskAssessment.score < 0.6
                        ? "bg-amber-400"
                        : "bg-rose-400"
                    }`} />
                    {c.riskAssessment.score.toFixed(2)}
                  </td>
                  <td className="py-3 px-2">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] uppercase font-medium text-slate-600">
                      {c.route}
                    </span>
                  </td>
                  <td className="py-3 px-2 capitalize text-slate-600">{c.status}</td>
                  <td className="py-3 px-2 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectClaim(c.id);
                      }}
                      className="px-2.5 py-1 rounded-md border border-slate-200 text-[10px] bg-white hover:bg-slate-50 text-slate-600 shadow-sm group-hover:border-slate-300"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          <div className="mt-4 text-[10px] text-slate-400 flex items-center gap-1.5">
            <div className="w-1 h-1 bg-slate-300 rounded-full" />
            Each row represents a fully agent-processed claim, ready for
            approve/reject/SIU decisions and audit.
          </div>
      </div>

      {/* Detail Drawer */}
      <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200 flex flex-col h-full">
        <h3 className="text-xs font-semibold mb-4 uppercase tracking-wider text-slate-500 flex items-center gap-2">
          <FileText className="w-3.5 h-3.5" /> Claim Detail & Recommendation
        </h3>
        {selectedClaim ? (
          <div className="text-xs space-y-4 flex-1 flex flex-col">
            <div className="space-y-2.5 p-4 bg-slate-50 rounded-lg border border-slate-100">
              <InfoRow label="Claim ID" value={selectedClaim.id} icon={ShieldCheck} />
              <InfoRow
                label="Channel"
                value={
                  selectedClaim.channel === "email" ? "Email" : "Voice"
                }
                icon={UploadCloud}
              />
              <InfoRow
                label="Risk Score"
                value={selectedClaim.riskAssessment.score.toFixed(2)}
                icon={ShieldCheck}
              />
              <InfoRow
                label="Route"
                value={selectedClaim.route.toUpperCase()}
                icon={ArrowRight}
              />
              <InfoRow
                label="Status"
                value={selectedClaim.status.toUpperCase()}
                icon={CheckCircle2}
              />
            </div>
            
            <div>
              <div className="text-[11px] font-medium text-slate-600 mb-2">
                Recommendation
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-800">
                {selectedClaim.riskAssessment.recommendation === "auto" &&
                  "Low risk and documents mostly present. Recommended: approve via auto-path with minimal review."}
                {selectedClaim.riskAssessment.recommendation === "manual" &&
                  "Some uncertainty in coverage or documents. Recommended: manual adjuster review."}
                {selectedClaim.riskAssessment.recommendation === "siu" &&
                  "Significant fraud signals detected. Recommended: send to SIU."}
              </p>
            </div>
            
            <div className="flex-1">
              <div className="text-[11px] font-medium text-slate-600 mb-2">
                Agent Notes (A1–A3)
              </div>
              <ul className="space-y-2">
                <li className="text-[11px] text-slate-600 flex gap-2">
                  <span className="font-mono text-[10px] text-slate-400 bg-slate-100 px-1 rounded">A1</span>
                  {
                    selectedClaim.riskAssessment.verifierResults
                      .metaDataExtractor.notes
                  }
                </li>
                <li className="text-[11px] text-slate-600 flex gap-2">
                  <span className="font-mono text-[10px] text-slate-400 bg-slate-100 px-1 rounded">A2</span>
                  {
                    selectedClaim.riskAssessment.verifierResults
                      .policyLookup.notes
                  }
                </li>
                <li className="text-[11px] text-slate-600 flex gap-2">
                  <span className="font-mono text-[10px] text-slate-400 bg-slate-100 px-1 rounded">A3</span>
                  {selectedClaim.riskAssessment.verifierResults.fraudChecker
                    .signals?.length
                    ? selectedClaim.riskAssessment.verifierResults.fraudChecker.signals.join(
                        "; "
                      )
                    : "No signals."}
                </li>
              </ul>
            </div>

            <div className="mt-auto pt-4 border-t border-slate-100 flex flex-col gap-2.5">
              <button
                onClick={() => !previewMode && onAction(selectedClaim.id, "approve")}
                className={`w-full px-3 py-2 text-xs font-medium rounded-lg shadow-sm transition-all ${
                  previewMode
                    ? "bg-emerald-100 text-emerald-700 cursor-not-allowed"
                    : "bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow"
                }`}
              >
                Approve & Trigger Payout
              </button>
              <button
                onClick={() => !previewMode && onAction(selectedClaim.id, "siu")}
                className={`w-full px-3 py-2 text-xs font-medium rounded-lg shadow-sm transition-all ${
                  previewMode
                    ? "bg-rose-100 text-rose-700 cursor-not-allowed"
                    : "bg-rose-600 text-white hover:bg-rose-700 hover:shadow"
                }`}
              >
                Send to SIU
              </button>
              <button
                onClick={() => !previewMode && onAction(selectedClaim.id, "docs")}
                className={`w-full px-3 py-2 text-xs font-medium rounded-lg border transition-all ${
                  previewMode
                    ? "bg-amber-50 text-amber-800 border-amber-200 cursor-not-allowed"
                    : "bg-white text-amber-700 border-amber-200 hover:bg-amber-50"
                }`}
              >
                Request Missing Documents
              </button>
              {previewMode && (
                <p className="text-[10px] text-slate-400 text-center mt-1">
                  Actions are disabled in preview mode to keep the demo
                  deterministic.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2 opacity-60">
            <FileText className="w-8 h-8" />
            <p className="text-[11px] text-center max-w-[150px]">
              Select a claim from the queue to review details and take
              action.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------------------- Small Components ---------------------------- */

function TogglePill({ label, active, onClick, disabled }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-2.5 py-1 rounded-full border text-[10px] font-medium transition-all duration-200 ${
        active
          ? "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm"
          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
      } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      {label}
    </button>
  );
}

function DocChip({ label, present }: any) {
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-[10px] font-medium flex items-center gap-1.5 border ${
        present
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-slate-50 text-slate-500 border-slate-200"
      }`}
    >
      {label} {present ? <CheckCircle2 className="w-3 h-3" /> : <div className="w-3 h-3 rounded-full border border-slate-300" />}
    </span>
  );
}

function InfoRow({ label, value, icon: Icon }: any) {
  return (
    <div className="flex justify-between items-center gap-4 group">
      <span className="text-[11px] text-slate-500 flex items-center gap-2">
        {Icon && <Icon className="w-3 h-3 text-slate-400 group-hover:text-sky-500 transition-colors" />}
        {label}
      </span>
      <span className="text-[11px] text-slate-900 font-medium text-right truncate max-w-[200px]">
        {value || "-"}
      </span>
    </div>
  );
}

function AgentCard({ name, status, notes }: any) {
  const color =
    status === "ok"
      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
      : status === "warn"
      ? "bg-amber-50 text-amber-700 border-amber-100"
      : "bg-slate-50 text-slate-600 border-slate-100";

  const label =
    status === "ok"
      ? "Healthy"
      : status === "warn"
      ? "Check"
      : status === "fail"
      ? "Issue"
      : "Unknown";

  return (
    <div className="border border-slate-100 rounded-lg p-3.5 bg-white hover:shadow-md transition-shadow h-full">
      <div className="flex justify-between items-center mb-2">
        <div className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
          <BrainCircuit className="w-3 h-3 text-slate-400" />
          {name}
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border flex items-center gap-1 ${color}`}>
           {label}
        </span>
      </div>
      <p className="text-[10px] text-slate-500 leading-relaxed">{notes}</p>
    </div>
  );
}

function FilterPill({ label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-md text-[10px] font-medium transition-all ${
        active
          ? "bg-white shadow-sm text-slate-900 border border-slate-200"
          : "text-slate-500 hover:text-slate-700 hover:bg-slate-100/50"
      }`}
    >
      {label}
    </button>
  );
}

/* ---------------------------- Mock Logic ---------------------------- */

const sampleEmailFnol = `Dear team,

I would like to report an accident that occurred yesterday around 6:30pm near the central traffic signal. Another car hit me from behind while I was stopped at the light. The rear bumper and trunk are damaged but the vehicle is still drivable. No injuries to any passengers.

My car is a 2018 Toyota Corolla, registration MH 01 AB 1234. Please let me know what documents you need from my side.

Regards,
Alex Rivera`;

function runMockAnalysis({ channel, rawInput, docs }: any): Claim {
  const id = "CLM-2025-0001";
  const claimant = "Alex Rivera";
  const policyNumber = "POL-8892";
  const vehicle = "2018 Toyota Corolla · MH 01 AB 1234";
  const dateOfLoss = "Yesterday (parsed)";
  const location = "Central traffic signal (parsed)";
  const narrative =
    rawInput.slice(0, 320) + (rawInput.length > 320 ? "..." : "");

  const damageSummary =
    "Rear bumper and trunk damage, vehicle drivable, no injuries reported.";

  const documents: ClaimDoc[] = [
    {
      id: id + "-doc-rc",
      type: "rc",
      status: docs.rc ? "present" : "missing",
      extractedFields: { registrationNumber: "MH 01 AB 1234" },
    },
    {
      id: id + "-doc-invoice",
      type: "invoice",
      status: docs.invoice ? "present" : "missing",
      extractedFields: { estimatedAmount: "₹ 32,000" },
    },
    {
      id: id + "-doc-id",
      type: "id",
      status: docs.id ? "present" : "missing",
      extractedFields: {},
    },
  ];

  // Very crude risk logic based on docs + some heuristics
  let score = 0.18;
  const tags = ["First-party", "Rear impact", "No injury"];

  if (!docs.id) {
    score += 0.12;
    tags.push("KYC Incomplete");
  }
  if (!docs.invoice) {
    score += 0.05;
    tags.push("No Invoice");
  }
  if (rawInput.toLowerCase().includes("urgent")) {
    score += 0.1;
    tags.push("Urgent Language");
  }

  const route =
    score > 0.6 ? "siu" : score > 0.25 ? "manual" : "auto";
  const recommendation = route;

  const verifierResults = {
    metaDataExtractor: {
      status: "ok" as "ok" | "warn" | "fail",
      notes: "Metadata consistent with claim details.",
    },
    policyLookup: {
      status: "ok" as "ok" | "warn" | "fail",
      notes: "Policy is active and covers this type of damage.",
      coverageValid: true,
    },
    fraudChecker: {
      status: (!docs.id || score > 0.25 ? "warn" : "ok") as "ok" | "warn" | "fail",
      notes:
        score > 0.25
          ? "Potential flags raised due to missing docs or language."
          : "No major fraud indicators found.",
      signals:
        score > 0.25
          ? tags.filter((t) => t !== "First-party")
          : [],
    },
  };
  return {
    id,
    channel,
    rawInput,
    claimant,
    policyNumber,
    vehicle,
    dateOfLoss,
    location,
    narrative,
    damageSummary,
    documents,
    riskAssessment: {
      score,
      tags,
      recommendation,
      verifierResults,
    },
    route,
    status: "in_queue",
  };
}
