import React, { useState, useEffect, useMemo } from 'react';
import JSZip from 'jszip';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  Settings as SettingsIcon,
  ListOrdered,
  History,
  Download,
  Plus,
  Trash2,
  Play,
  Pause,
  SkipForward,
  Filter,
  Search,
  FileSpreadsheet,
  Layers,
  Smartphone,
  Check,
  ChevronRight,
  Code2,
  Copy,
  FolderGit2,
  ExternalLink,
  ShieldCheck,
  Info
} from 'lucide-react';
import { ANDROID_PROJECT_FILES, AndroidFileEntry } from './androidFiles';

// Domain models
type CustomerStatus = 'PENDING' | 'COMPLETED' | 'BUSY' | 'NO_ANSWER' | 'CALLBACK' | 'SKIPPED';
type CallResult = 'CONNECTED' | 'NO_ANSWER' | 'BUSY' | 'CALLBACK' | 'SKIPPED' | 'OTHER';
type SimSlot = 'SIM_1' | 'SIM_2' | 'DEFAULT';
type CallingMode = 'ASSISTED' | 'DIRECT';

interface Customer {
  id: string;
  name: string;
  phone: string;
  status: CustomerStatus;
  notes: string;
  position: number;
}

interface CallSession {
  id: string;
  customerName: string;
  phone: string;
  result: CallResult;
  durationSeconds: number;
  timestamp: Date;
  notes: string;
  simUsed: string;
}

interface ScheduledCallback {
  id: string;
  customerName: string;
  phone: string;
  date: string;
  time: string;
  notes: string;
}

export default function App() {
  // Navigation tabs for the phone screen
  const [activeScreen, setActiveScreen] = useState<'home' | 'queue' | 'history' | 'callbacks' | 'settings'>('home');
  const [activeMainTab, setActiveMainTab] = useState<'simulator' | 'code_explorer' | 'studio_guide'>('simulator');

  // Queue state
  const [customers, setCustomers] = useState<Customer[]>([
    { id: '1', name: 'Rahul Sharma', phone: '9876543210', status: 'PENDING', notes: 'First contact from referral', position: 1 },
    { id: '2', name: 'Aman Verma', phone: '9123456780', status: 'PENDING', notes: 'Inquired about service details', position: 2 },
    { id: '3', name: 'Rohit Gupta', phone: '8765432109', status: 'PENDING', notes: '', position: 3 },
    { id: '4', name: 'Priya Patel', phone: '9988776655', status: 'PENDING', notes: 'Prefers morning calls', position: 4 },
    { id: '5', name: 'Suresh Kumar', phone: '9012345678', status: 'PENDING', notes: '', position: 5 }
  ]);

  const [isQueuePaused, setIsQueuePaused] = useState<boolean>(false);
  const [currentCustomerIndex, setCurrentCustomerIndex] = useState<number>(0);

  // Active call state
  const [isInCall, setIsInCall] = useState<boolean>(false);
  const [callDuration, setCallDuration] = useState<number>(0);
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [showImportModal, setShowImportModal] = useState<boolean>(false);

  // Settings state
  const [selectedSim, setSelectedSim] = useState<SimSlot>('SIM_1');
  const [sim1Label, setSim1Label] = useState<string>('SIM 1 — Company SIM');
  const [sim2Label, setSim2Label] = useState<string>('SIM 2 — Personal SIM');
  const [callingMode, setCallingMode] = useState<CallingMode>('ASSISTED');
  const [confirmBeforeCall, setConfirmBeforeCall] = useState<boolean>(true);
  const [autoMoveToNext, setAutoMoveToNext] = useState<boolean>(true);

  // Call history & callbacks state
  const [callSessions, setCallSessions] = useState<CallSession[]>([
    {
      id: 'h1',
      customerName: 'Anil Mehta',
      phone: '9822334455',
      result: 'CONNECTED',
      durationSeconds: 142,
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      notes: 'Interested in annual package, send brochure',
      simUsed: 'SIM 1 — Company SIM'
    },
    {
      id: 'h2',
      customerName: 'Kavita Rao',
      phone: '9766554433',
      result: 'NO_ANSWER',
      durationSeconds: 22,
      timestamp: new Date(Date.now() - 85 * 60 * 1000),
      notes: 'Ringing not picked up',
      simUsed: 'SIM 1 — Company SIM'
    }
  ]);

  const [callbacks, setCallbacks] = useState<ScheduledCallback[]>([
    {
      id: 'cb1',
      customerName: 'Vikram Singh',
      phone: '9811223344',
      date: 'Tomorrow',
      time: '11:00 AM',
      notes: 'Busy in meeting, asked to call tomorrow at 11 AM'
    }
  ]);

  // Result dialog input
  const [selectedResult, setSelectedResult] = useState<CallResult>('CONNECTED');
  const [resultNotes, setResultNotes] = useState<string>('');
  const [cbDateInput, setCbDateInput] = useState<string>('Tomorrow');
  const [cbTimeInput, setCbTimeInput] = useState<string>('11:00 AM');

  // Import dialog state
  const [importText, setImportText] = useState<string>('');
  const [importReport, setImportReport] = useState<{
    total: number;
    valid: { name: string; phone: string }[];
    duplicates: { name: string; phone: string }[];
    invalid: { raw: string; reason: string }[];
  } | null>(null);

  // Code explorer state
  const [selectedFile, setSelectedFile] = useState<AndroidFileEntry>(ANDROID_PROJECT_FILES[0]);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  // Current customer
  const pendingCustomers = useMemo(() => customers.filter(c => c.status === 'PENDING'), [customers]);
  const currentCustomer = pendingCustomers.length > 0 ? pendingCustomers[0] : null;

  // Activity stats
  const totalCount = customers.length;
  const completedCount = customers.filter(c => c.status === 'COMPLETED').length;
  const remainingCount = pendingCustomers.length;

  // Call timer effect
  useEffect(() => {
    let interval: any = null;
    if (isInCall) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isInCall]);

  // Actions
  const handleStartCall = () => {
    if (!currentCustomer || isQueuePaused) return;
    setIsInCall(true);
    setCallDuration(0);
  };

  const handleEndCall = () => {
    setIsInCall(false);
    setShowResultModal(true);
  };

  const handleSaveResultAndNext = () => {
    if (!currentCustomer) return;

    const simName = selectedSim === 'SIM_1' ? sim1Label : selectedSim === 'SIM_2' ? sim2Label : 'System Default SIM';

    // 1. Record call session
    const newSession: CallSession = {
      id: Date.now().toString(),
      customerName: currentCustomer.name,
      phone: currentCustomer.phone,
      result: selectedResult,
      durationSeconds: callDuration,
      timestamp: new Date(),
      notes: resultNotes.trim(),
      simUsed: simName
    };
    setCallSessions(prev => [newSession, ...prev]);

    // 2. Schedule callback if chosen
    if (selectedResult === 'CALLBACK') {
      setCallbacks(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          customerName: currentCustomer.name,
          phone: currentCustomer.phone,
          date: cbDateInput,
          time: cbTimeInput,
          notes: resultNotes.trim()
        }
      ]);
    }

    // 3. Update customer status
    const statusMap: Record<CallResult, CustomerStatus> = {
      CONNECTED: 'COMPLETED',
      NO_ANSWER: 'NO_ANSWER',
      BUSY: 'BUSY',
      CALLBACK: 'CALLBACK',
      SKIPPED: 'SKIPPED',
      OTHER: 'COMPLETED'
    };

    setCustomers(prev =>
      prev.map(c => (c.id === currentCustomer.id ? { ...c, status: statusMap[selectedResult], notes: resultNotes.trim() } : c))
    );

    // 4. Reset modal
    setShowResultModal(false);
    setResultNotes('');
    setSelectedResult('CONNECTED');
    setCallDuration(0);
  };

  const handleSkipCustomer = () => {
    if (!currentCustomer) return;
    setCustomers(prev =>
      prev.map(c => (c.id === currentCustomer.id ? { ...c, status: 'SKIPPED' } : c))
    );
  };

  // Indian 10-digit Normalizer & Validator
  const handleValidateInput = () => {
    const lines = importText.split('\n').map(l => l.trim()).filter(Boolean);
    const valid: { name: string; phone: string }[] = [];
    const duplicates: { name: string; phone: string }[] = [];
    const invalid: { raw: string; reason: string }[] = [];

    const existingPhones = new Set(customers.map(c => c.phone));
    const seenBatch = new Set<string>();

    lines.forEach((line, idx) => {
      // Ignore CSV header if present
      if (idx === 0 && (line.toLowerCase().includes('name') || line.toLowerCase().includes('phone'))) {
        return;
      }

      let name = '';
      let rawPhone = line;

      if (line.includes(',')) {
        const parts = line.split(',');
        name = parts[0].trim();
        rawPhone = parts[1].trim();
      }

      // Normalization
      let cleaned = rawPhone.replace(/[\s\-().]/g, '');
      if (cleaned.startsWith('+91')) cleaned = cleaned.substring(3);
      else if (cleaned.startsWith('91') && cleaned.length === 12) cleaned = cleaned.substring(2);
      else if (cleaned.startsWith('0') && cleaned.length === 11) cleaned = cleaned.substring(1);

      if (!/^\d+$/.test(cleaned)) {
        invalid.push({ raw: line, reason: 'Contains invalid non-digit characters' });
        return;
      }

      if (cleaned.length === 10) {
        if (!['6', '7', '8', '9'].includes(cleaned[0])) {
          invalid.push({ raw: line, reason: '10-digit Indian number must start with 6, 7, 8, or 9' });
          return;
        }
      } else if (cleaned.length < 8 || cleaned.length > 15) {
        invalid.push({ raw: line, reason: `Invalid length (${cleaned.length} digits, expected 10 digits)` });
        return;
      }

      if (seenBatch.has(cleaned) || existingPhones.has(cleaned)) {
        duplicates.push({ name, phone: cleaned });
      } else {
        seenBatch.add(cleaned);
        valid.push({ name: name || `Customer #${customers.length + valid.length + 1}`, phone: cleaned });
      }
    });

    setImportReport({
      total: lines.length,
      valid,
      duplicates,
      invalid
    });
  };

  const handleConfirmImport = () => {
    if (!importReport) return;
    const startPos = customers.length;
    const newCustomers: Customer[] = importReport.valid.map((item, idx) => ({
      id: (Date.now() + idx).toString(),
      name: item.name,
      phone: item.phone,
      status: 'PENDING',
      notes: '',
      position: startPos + idx + 1
    }));

    setCustomers(prev => [...prev, ...newCustomers]);
    setShowImportModal(false);
    setImportText('');
    setImportReport(null);
  };

  // ZIP Download Generator
  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();

      // Put files directly at project root so Android Studio opens it immediately
      ANDROID_PROJECT_FILES.forEach(file => {
        zip.file(file.path, file.content);
      });

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CallQueue-Android-Studio-Project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    } finally {
      setIsZipping(false);
    }
  };

  // CSV Export for History
  const handleExportHistoryCsv = () => {
    let csv = 'ID,Date,Time,Customer Name,Phone Number,Result,Duration Seconds,Notes,SIM Used\n';
    callSessions.forEach(s => {
      const d = s.timestamp.toISOString().split('T')[0];
      const t = s.timestamp.toLocaleTimeString();
      csv += `"${s.id}","${d}","${t}","${s.customerName}","${s.phone}","${s.result}",${s.durationSeconds},"${s.notes.replace(/"/g, '""')}","${s.simUsed}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'callqueue_history.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Bar Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-black text-lg">
            CQ
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-base tracking-tight text-white">CallQueue</h1>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Android 15 Ready
              </span>
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                100% Local / Offline
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Private Cellular Telecaller Queue & Dual SIM Calling Architecture
            </p>
          </div>
        </div>

        {/* View Switcher & Download CTA */}
        <div className="flex items-center space-x-2">
          <div className="bg-slate-800 p-1 rounded-lg flex items-center text-xs">
            <button
              onClick={() => setActiveMainTab('simulator')}
              className={`px-3 py-1.5 rounded-md font-medium transition flex items-center space-x-1.5 ${
                activeMainTab === 'simulator'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile Simulator</span>
            </button>
            <button
              onClick={() => setActiveMainTab('code_explorer')}
              className={`px-3 py-1.5 rounded-md font-medium transition flex items-center space-x-1.5 ${
                activeMainTab === 'code_explorer'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Android Code</span>
            </button>
            <button
              onClick={() => setActiveMainTab('studio_guide')}
              className={`px-3 py-1.5 rounded-md font-medium transition flex items-center space-x-1.5 ${
                activeMainTab === 'studio_guide'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>Build APK Guide</span>
            </button>
          </div>

          <button
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center space-x-1.5 shadow-md shadow-emerald-700/20 transition disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isZipping ? 'Packaging ZIP...' : 'Download Android Studio ZIP'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {/* TAB 1: INTERACTIVE MOBILE SIMULATOR */}
        {activeMainTab === 'simulator' && (
          <div className="flex-1 flex items-center justify-center p-4 lg:p-8 bg-slate-950 overflow-y-auto">
            {/* Realistic Android Device Mockup */}
            <div className="w-[380px] h-[780px] bg-slate-900 border-[8px] border-slate-800 rounded-[44px] shadow-2xl shadow-blue-950/40 flex flex-col relative overflow-hidden ring-1 ring-slate-700/50">
              {/* Phone Speaker & Camera Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-full flex items-center justify-center z-50">
                <div className="w-2.5 h-2.5 bg-slate-800 rounded-full mr-2"></div>
                <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
              </div>

              {/* Android Status Bar */}
              <div className="h-9 px-6 flex items-center justify-between text-[11px] font-semibold text-slate-300 bg-slate-900 z-40 select-none pt-1">
                <span>09:41</span>
                <div className="flex items-center space-x-1.5 text-slate-300">
                  <span className="text-[10px] text-emerald-400 font-bold">4G [SIM 1]</span>
                  <div className="w-3.5 h-2 border border-slate-300 rounded-[2px] p-[0.5px]">
                    <div className="w-full h-full bg-emerald-400"></div>
                  </div>
                </div>
              </div>

              {/* Phone Content Screen */}
              <div className="flex-1 bg-slate-900 text-slate-100 flex flex-col overflow-y-auto relative pb-16 select-none">
                {/* 1. HOME SCREEN */}
                {activeScreen === 'home' && (
                  <div className="p-4 flex flex-col space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xl font-black text-blue-400 tracking-tight">CALLQUEUE</div>
                        <div className="text-xs text-slate-400 flex items-center space-x-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          <span>Active: {selectedSim === 'SIM_1' ? sim1Label : sim2Label}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowImportModal(true)}
                        className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center space-x-1 hover:bg-blue-600/30 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>

                    {/* Today's Activity Card */}
                    <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-3.5 shadow-sm">
                      <div className="text-xs font-semibold text-slate-400 mb-2">Today's Activity</div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                          <div className="text-lg font-black text-white">{totalCount}</div>
                          <div className="text-[11px] text-slate-400">Total</div>
                        </div>
                        <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                          <div className="text-lg font-black text-emerald-400">{completedCount}</div>
                          <div className="text-[11px] text-slate-400">Completed</div>
                        </div>
                        <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                          <div className="text-lg font-black text-rose-400">{remainingCount}</div>
                          <div className="text-[11px] text-slate-400">Remaining</div>
                        </div>
                      </div>
                    </div>

                    {/* Current Customer Card */}
                    <div className="bg-slate-800 border-2 border-blue-500/40 rounded-2xl p-5 shadow-lg flex flex-col items-center text-center relative overflow-hidden">
                      <div className="text-[10px] font-extrabold tracking-widest text-blue-400 uppercase mb-1">
                        CURRENT CUSTOMER
                      </div>

                      {currentCustomer ? (
                        <>
                          <div className="text-sm font-semibold text-slate-200 mt-1">
                            {currentCustomer.name || 'Unnamed Customer'}
                          </div>
                          <div className="text-2xl font-black text-white tracking-wide mt-0.5">
                            {currentCustomer.phone}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            #{currentCustomer.position} in queue
                          </div>

                          {currentCustomer.notes && (
                            <div className="bg-slate-900/70 border border-slate-700/50 rounded-lg text-[11px] text-slate-300 p-2 mt-2 max-w-full text-left">
                              <span className="font-semibold text-slate-400">Notes: </span>
                              {currentCustomer.notes}
                            </div>
                          )}

                          {/* Big Action Buttons */}
                          <div className="w-full mt-5 space-y-2">
                            <button
                              onClick={handleStartCall}
                              disabled={isQueuePaused}
                              className={`w-full h-12 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg transition active:scale-[0.98] ${
                                isQueuePaused
                                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-700/30'
                              }`}
                            >
                              <Phone className="w-5 h-5" />
                              <span className="text-sm tracking-wide">
                                {isQueuePaused ? 'QUEUE IS PAUSED' : 'CALL NOW'}
                              </span>
                            </button>

                            <button
                              onClick={handleSkipCustomer}
                              className="w-full h-9 rounded-xl border border-slate-700 hover:bg-slate-700/50 text-slate-300 font-medium text-xs flex items-center justify-center space-x-1.5 transition"
                            >
                              <SkipForward className="w-3.5 h-3.5 text-slate-400" />
                              <span>Skip Customer</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="py-6 flex flex-col items-center">
                          <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-2" />
                          <div className="font-bold text-sm text-white">Queue Completed!</div>
                          <div className="text-xs text-slate-400 mt-1 max-w-[200px]">
                            All customer numbers have been called.
                          </div>
                          <button
                            onClick={() => setShowImportModal(true)}
                            className="mt-4 bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                          >
                            Import More Numbers
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Queue Status Control */}
                    <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-400 font-medium">Queue Status</div>
                        <div className="text-sm font-bold text-white">
                          {isQueuePaused ? (
                            <span className="text-amber-400">Paused</span>
                          ) : (
                            `${remainingCount} Remaining`
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => setIsQueuePaused(!isQueuePaused)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition ${
                          isQueuePaused
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                        }`}
                      >
                        {isQueuePaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                        <span>{isQueuePaused ? 'RESUME' : 'PAUSE QUEUE'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. QUEUE SCREEN */}
                {activeScreen === 'queue' && (
                  <div className="p-4 flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-base font-black text-white">
                        QUEUE — {customers.length}
                      </div>
                      <button
                        onClick={() => setCustomers(prev => prev.filter(c => c.status !== 'COMPLETED'))}
                        className="text-[11px] text-slate-400 hover:text-white underline"
                      >
                        Clear Completed
                      </button>
                    </div>

                    {/* List */}
                    <div className="space-y-2">
                      {customers.map((c, index) => (
                        <div
                          key={c.id}
                          className="bg-slate-800/90 border border-slate-700/70 rounded-xl p-3 flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-3">
                            <span className="text-xs font-bold text-slate-400 w-5">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <div>
                              <div className="font-bold text-xs text-white">{c.phone}</div>
                              {c.name && <div className="text-[10px] text-slate-400">{c.name}</div>}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <span
                              className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                                c.status === 'PENDING'
                                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                  : c.status === 'COMPLETED'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : c.status === 'CALLBACK'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  : 'bg-slate-700 text-slate-400'
                              }`}
                            >
                              {c.status}
                            </span>

                            <button
                              onClick={() => {
                                setCustomers(prev => prev.filter(item => item.id !== c.id));
                              }}
                              className="text-slate-500 hover:text-rose-400 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. HISTORY SCREEN */}
                {activeScreen === 'history' && (
                  <div className="p-4 flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-base font-black text-white">CALL HISTORY</div>
                      <button
                        onClick={handleExportHistoryCsv}
                        className="text-xs text-blue-400 font-semibold flex items-center space-x-1 hover:underline"
                      >
                        <Download className="w-3 h-3" />
                        <span>Export CSV</span>
                      </button>
                    </div>

                    {/* Stats summary */}
                    <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 text-xs">
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>Today's Calls: {callSessions.length}</span>
                        <span className="text-emerald-400">
                          Connected:{' '}
                          {Math.round(
                            (callSessions.filter(s => s.result === 'CONNECTED').length /
                              (callSessions.length || 1)) *
                              100
                          )}
                          %
                        </span>
                      </div>
                    </div>

                    {/* Sessions list */}
                    <div className="space-y-2">
                      {callSessions.map(session => (
                        <div
                          key={session.id}
                          className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 text-xs"
                        >
                          <div className="flex items-center justify-between text-slate-400 text-[10px] mb-1">
                            <span>{session.timestamp.toLocaleTimeString()}</span>
                            <span className="font-semibold text-blue-400">{session.simUsed.split('—')[0]}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="font-bold text-white text-sm">{session.phone}</div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                session.result === 'CONNECTED'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : session.result === 'NO_ANSWER'
                                  ? 'bg-rose-500/20 text-rose-400'
                                  : session.result === 'BUSY'
                                  ? 'bg-orange-500/20 text-orange-400'
                                  : 'bg-amber-500/20 text-amber-400'
                              }`}
                            >
                              {session.result === 'CONNECTED' ? '✓ Connected' : session.result}
                            </span>
                          </div>
                          {session.durationSeconds > 0 && (
                            <div className="text-[11px] text-slate-400 mt-1">
                              Duration: {formatSeconds(session.durationSeconds)}
                            </div>
                          )}
                          {session.notes && (
                            <div className="text-[11px] text-slate-300 mt-1 bg-slate-900/60 p-1.5 rounded">
                              "{session.notes}"
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. CALLBACKS SCREEN */}
                {activeScreen === 'callbacks' && (
                  <div className="p-4 flex flex-col space-y-3">
                    <div className="text-base font-black text-white">UPCOMING CALLBACKS</div>
                    {callbacks.length === 0 ? (
                      <div className="text-center py-10 text-slate-400 text-xs">
                        No scheduled callbacks pending.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {callbacks.map(cb => (
                          <div
                            key={cb.id}
                            className="bg-slate-800 border border-slate-700 rounded-xl p-3.5 text-xs"
                          >
                            <div className="flex items-center justify-between text-amber-400 font-bold mb-1">
                              <span className="flex items-center space-x-1">
                                <Clock className="w-3.5 h-3.5" />
                                <span>
                                  {cb.date} at {cb.time}
                                </span>
                              </span>
                              <button
                                onClick={() => setCallbacks(prev => prev.filter(item => item.id !== cb.id))}
                                className="text-slate-500 hover:text-emerald-400"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="font-bold text-white text-sm">{cb.phone}</div>
                            {cb.customerName && (
                              <div className="text-[11px] text-slate-400">{cb.customerName}</div>
                            )}
                            {cb.notes && (
                              <div className="text-[11px] text-slate-300 mt-1 bg-slate-900/60 p-1.5 rounded">
                                Notes: {cb.notes}
                              </div>
                            )}
                            <button
                              onClick={() => {
                                handleStartCall();
                              }}
                              className="w-full mt-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-1.5 rounded-lg flex items-center justify-center space-x-1"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>Call Customer Now</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 5. SETTINGS SCREEN */}
                {activeScreen === 'settings' && (
                  <div className="p-4 flex flex-col space-y-4 text-xs">
                    <div className="text-base font-black text-white">SETTINGS</div>

                    {/* Calling SIM selection */}
                    <div className="bg-slate-800 p-3.5 rounded-xl border border-slate-700 space-y-2">
                      <div className="font-bold text-slate-200">Calling SIM (Dual SIM Support)</div>
                      <div className="space-y-1.5">
                        <label className="flex items-center space-x-2 p-1.5 rounded hover:bg-slate-700/50 cursor-pointer">
                          <input
                            type="radio"
                            name="sim"
                            checked={selectedSim === 'SIM_1'}
                            onChange={() => setSelectedSim('SIM_1')}
                            className="accent-blue-500"
                          />
                          <span className="font-semibold text-slate-200">{sim1Label}</span>
                        </label>
                        <label className="flex items-center space-x-2 p-1.5 rounded hover:bg-slate-700/50 cursor-pointer">
                          <input
                            type="radio"
                            name="sim"
                            checked={selectedSim === 'SIM_2'}
                            onChange={() => setSelectedSim('SIM_2')}
                            className="accent-blue-500"
                          />
                          <span className="font-semibold text-slate-200">{sim2Label}</span>
                        </label>
                      </div>
                    </div>

                    {/* Calling Mode */}
                    <div className="bg-slate-800 p-3.5 rounded-xl border border-slate-700 space-y-2">
                      <div className="font-bold text-slate-200">Calling Mode</div>
                      <div className="space-y-1.5">
                        <label className="flex items-center space-x-2 p-1.5 rounded hover:bg-slate-700/50 cursor-pointer">
                          <input
                            type="radio"
                            name="mode"
                            checked={callingMode === 'ASSISTED'}
                            onChange={() => setCallingMode('ASSISTED')}
                            className="accent-blue-500"
                          />
                          <div>
                            <div className="font-semibold text-slate-200">Assisted Calling (Recommended)</div>
                            <div className="text-[10px] text-slate-400">
                              Smoothly prepares phone dialer and opens result dialog when finished.
                            </div>
                          </div>
                        </label>
                        <label className="flex items-center space-x-2 p-1.5 rounded hover:bg-slate-700/50 cursor-pointer">
                          <input
                            type="radio"
                            name="mode"
                            checked={callingMode === 'DIRECT'}
                            onChange={() => setCallingMode('DIRECT')}
                            className="accent-blue-500"
                          />
                          <div>
                            <div className="font-semibold text-slate-200">Direct Calling</div>
                            <div className="text-[10px] text-slate-400">
                              Uses CALL_PHONE permission to dial directly through physical SIM.
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Toggles */}
                    <div className="bg-slate-800 p-3.5 rounded-xl border border-slate-700 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span>Confirm before calling</span>
                        <input
                          type="checkbox"
                          checked={confirmBeforeCall}
                          onChange={e => setConfirmBeforeCall(e.target.checked)}
                          className="accent-blue-500"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Auto move to next customer</span>
                        <input
                          type="checkbox"
                          checked={autoMoveToNext}
                          onChange={e => setAutoMoveToNext(e.target.checked)}
                          className="accent-blue-500"
                        />
                      </div>
                    </div>

                    {/* Privacy & Data Management */}
                    <div className="bg-slate-800 p-3.5 rounded-xl border border-slate-700 space-y-2">
                      <div className="font-bold text-slate-200 flex items-center space-x-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Privacy & Local Data</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        All numbers, notes, and call sessions remain strictly on this device in the local Room SQLite
                        database. No data is sent to the cloud.
                      </p>
                      <button
                        onClick={() => {
                          setCustomers([]);
                          setCallSessions([]);
                          setCallbacks([]);
                        }}
                        className="w-full bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 font-semibold py-1.5 rounded-lg border border-rose-500/30 transition mt-2"
                      >
                        Delete All Data
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* ACTIVE IN-CALL OVERLAY */}
              {isInCall && currentCustomer && (
                <div className="absolute inset-0 bg-slate-950 z-50 flex flex-col justify-between p-6 animate-fade-in">
                  <div className="text-center pt-8">
                    <span className="text-[10px] font-bold bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30">
                      CELLULAR CALLING — {selectedSim === 'SIM_1' ? 'SIM 1' : 'SIM 2'}
                    </span>
                    <div className="text-2xl font-black text-white mt-4">{currentCustomer.phone}</div>
                    <div className="text-sm text-slate-400 mt-0.5">{currentCustomer.name || 'Customer'}</div>
                    <div className="text-emerald-400 text-lg font-mono font-bold mt-2">
                      {formatSeconds(callDuration)}
                    </div>
                  </div>

                  {/* Dialpad/In-call utilities mockup */}
                  <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto text-slate-400 text-xs">
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex flex-col items-center">
                      <div className="w-4 h-4 rounded-full bg-slate-800 mb-1"></div>
                      <span>Mute</span>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex flex-col items-center">
                      <div className="w-4 h-4 rounded-full bg-slate-800 mb-1"></div>
                      <span>Keypad</span>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex flex-col items-center">
                      <div className="w-4 h-4 rounded-full bg-slate-800 mb-1"></div>
                      <span>Speaker</span>
                    </div>
                  </div>

                  {/* End Call Button */}
                  <div className="pb-8 flex justify-center">
                    <button
                      onClick={handleEndCall}
                      className="w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 active:scale-95 transition"
                    >
                      <PhoneOff className="w-7 h-7" />
                    </button>
                  </div>
                </div>
              )}

              {/* CALL RESULT MODAL */}
              {showResultModal && currentCustomer && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 w-full text-xs shadow-2xl">
                    <div className="text-center mb-3">
                      <div className="text-[10px] font-extrabold text-blue-400 tracking-widest uppercase">
                        CALL FINISHED
                      </div>
                      <div className="text-lg font-black text-white">{currentCustomer.phone}</div>
                      {callDuration > 0 && (
                        <div className="text-[11px] text-emerald-400 font-medium">
                          Duration: {formatSeconds(callDuration)}
                        </div>
                      )}
                    </div>

                    <div className="text-slate-300 font-semibold mb-2">What happened?</div>

                    {/* Result choices */}
                    <div className="grid grid-cols-2 gap-1.5 mb-3">
                      {(
                        [
                          { res: 'CONNECTED', label: '✓ CONNECTED' },
                          { res: 'NO_ANSWER', label: 'NO ANSWER' },
                          { res: 'BUSY', label: 'BUSY' },
                          { res: 'CALLBACK', label: 'CALLBACK' },
                          { res: 'SKIPPED', label: 'SKIPPED' },
                          { res: 'OTHER', label: 'OTHER' }
                        ] as const
                      ).map(item => (
                        <button
                          key={item.res}
                          type="button"
                          onClick={() => setSelectedResult(item.res)}
                          className={`py-2 px-2 rounded-lg font-bold text-[11px] border transition ${
                            selectedResult === item.res
                              ? item.res === 'CONNECTED'
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : 'bg-blue-600 text-white border-blue-500'
                              : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700/60'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    {/* If Callback selected, show date/time */}
                    {selectedResult === 'CALLBACK' && (
                      <div className="bg-slate-800/90 border border-slate-700 p-2.5 rounded-xl mb-3 space-y-1.5">
                        <div className="text-[10px] font-bold text-amber-400">CALLBACK SCHEDULE</div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[9px] text-slate-400">Date</label>
                            <input
                              type="text"
                              value={cbDateInput}
                              onChange={e => setCbDateInput(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 rounded p-1 text-slate-200 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-slate-400">Time</label>
                            <input
                              type="text"
                              value={cbTimeInput}
                              onChange={e => setCbTimeInput(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 rounded p-1 text-slate-200 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    <div className="mb-3">
                      <label className="text-slate-400 text-[10px] block mb-1">Notes / Remarks</label>
                      <textarea
                        value={resultNotes}
                        onChange={e => setResultNotes(e.target.value)}
                        placeholder="e.g. Interested in plan, call back at 5 PM..."
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 text-xs resize-none h-14 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setShowResultModal(false)}
                        className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveResultAndNext}
                        className="flex-2 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center space-x-1 shadow-md shadow-emerald-700/20"
                      >
                        <span>SAVE & NEXT</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* IMPORT NUMBERS MODAL */}
              {showImportModal && (
                <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 w-full h-[520px] text-xs flex flex-col justify-between shadow-2xl">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-bold text-sm text-white">IMPORT PHONE NUMBERS</div>
                        <button
                          onClick={() => {
                            setShowImportModal(false);
                            setImportReport(null);
                          }}
                          className="text-slate-400 hover:text-white"
                        >
                          ✕
                        </button>
                      </div>

                      {!importReport ? (
                        <>
                          <div className="text-[11px] text-slate-400 mb-2">
                            Paste numbers (one per line) or CSV format (name,phone):
                          </div>

                          <div className="flex space-x-2 mb-2">
                            <button
                              onClick={() => {
                                setImportText(`9876543210\n9123456780\n8765432109\n9988776655\n9012345678\n9876543210\nabc12345`);
                              }}
                              className="bg-slate-800 hover:bg-slate-700 text-blue-400 px-2 py-1 rounded text-[10px] font-semibold border border-slate-700"
                            >
                              Load Plain Numbers Sample
                            </button>
                            <button
                              onClick={() => {
                                setImportText(`name,phone\nRahul,9876543210\nAman,9123456780\nRohit,8765432109\nKaran,9988776655`);
                              }}
                              className="bg-slate-800 hover:bg-slate-700 text-emerald-400 px-2 py-1 rounded text-[10px] font-semibold border border-slate-700"
                            >
                              Load CSV Sample
                            </button>
                          </div>

                          <textarea
                            value={importText}
                            onChange={e => setImportText(e.target.value)}
                            placeholder={`9876543210\n9123456780\n8765432109\n9988776655`}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 text-xs resize-none h-48 focus:outline-none focus:border-blue-500 font-mono"
                          />
                        </>
                      ) : (
                        <div className="space-y-2">
                          <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700 space-y-1">
                            <div className="font-bold text-slate-200">IMPORT PREVIEW</div>
                            <div className="flex justify-between text-slate-300">
                              <span>Total rows:</span> <span className="font-bold">{importReport.total}</span>
                            </div>
                            <div className="flex justify-between text-emerald-400">
                              <span>Valid numbers:</span>{' '}
                              <span className="font-bold">{importReport.valid.length}</span>
                            </div>
                            <div className="flex justify-between text-amber-400">
                              <span>Duplicates:</span>{' '}
                              <span className="font-bold">{importReport.duplicates.length}</span>
                            </div>
                            <div className="flex justify-between text-rose-400">
                              <span>Invalid numbers:</span>{' '}
                              <span className="font-bold">{importReport.invalid.length}</span>
                            </div>
                          </div>

                          <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
                            {importReport.valid.map((v, i) => (
                              <div
                                key={i}
                                className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-1.5 rounded flex justify-between text-[11px]"
                              >
                                <span>{v.phone} ({v.name})</span>
                                <span className="font-bold text-[9px]">VALID</span>
                              </div>
                            ))}
                            {importReport.invalid.map((inv, i) => (
                              <div
                                key={i}
                                className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-1.5 rounded flex justify-between text-[11px]"
                              >
                                <span>{inv.raw}</span>
                                <span className="font-bold text-[9px]">{inv.reason}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800">
                      {!importReport ? (
                        <button
                          onClick={handleValidateInput}
                          disabled={!importText.trim()}
                          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl transition disabled:opacity-50"
                        >
                          Validate Phone Numbers
                        </button>
                      ) : (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setImportReport(null)}
                            className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl"
                          >
                            Edit
                          </button>
                          <button
                            onClick={handleConfirmImport}
                            disabled={importReport.valid.length === 0}
                            className="flex-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl disabled:opacity-50"
                          >
                            ADD TO QUEUE ({importReport.valid.length})
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Android Bottom Navigation Bar */}
              <div className="absolute bottom-0 inset-x-0 h-14 bg-slate-900 border-t border-slate-800 flex items-center justify-around z-40 text-slate-400 px-1">
                <button
                  onClick={() => setActiveScreen('home')}
                  className={`flex flex-col items-center py-1 flex-1 ${
                    activeScreen === 'home' ? 'text-blue-400 font-bold' : 'hover:text-slate-200'
                  }`}
                >
                  <Phone className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5">Home</span>
                </button>

                <button
                  onClick={() => setActiveScreen('queue')}
                  className={`flex flex-col items-center py-1 flex-1 ${
                    activeScreen === 'queue' ? 'text-blue-400 font-bold' : 'hover:text-slate-200'
                  }`}
                >
                  <ListOrdered className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5">Queue</span>
                </button>

                <button
                  onClick={() => setActiveScreen('history')}
                  className={`flex flex-col items-center py-1 flex-1 ${
                    activeScreen === 'history' ? 'text-blue-400 font-bold' : 'hover:text-slate-200'
                  }`}
                >
                  <History className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5">History</span>
                </button>

                <button
                  onClick={() => setActiveScreen('callbacks')}
                  className={`flex flex-col items-center py-1 flex-1 ${
                    activeScreen === 'callbacks' ? 'text-blue-400 font-bold' : 'hover:text-slate-200'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5">Callbacks</span>
                </button>

                <button
                  onClick={() => setActiveScreen('settings')}
                  className={`flex flex-col items-center py-1 flex-1 ${
                    activeScreen === 'settings' ? 'text-blue-400 font-bold' : 'hover:text-slate-200'
                  }`}
                >
                  <SettingsIcon className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5">Settings</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ANDROID SOURCE CODE EXPLORER */}
        {activeMainTab === 'code_explorer' && (
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-slate-900">
            {/* File List Sidebar */}
            <div className="w-full lg:w-80 border-r border-slate-800 bg-slate-950 flex flex-col">
              <div className="p-3 border-b border-slate-800">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Android Project Files
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Package: com.callqueue.app
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {ANDROID_PROJECT_FILES.map(file => (
                  <button
                    key={file.path}
                    onClick={() => {
                      setSelectedFile(file);
                      setCopiedCode(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg text-xs transition flex items-start space-x-2 ${
                      selectedFile.path === file.path
                        ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40'
                        : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-blue-400" />
                    <div className="truncate">
                      <div className="font-mono text-[11px] truncate text-slate-200">{file.path}</div>
                      <div className="text-[10px] text-slate-500 truncate">{file.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Code Viewer */}
            <div className="flex-1 flex flex-col bg-slate-900 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900">
                <div>
                  <div className="font-mono text-xs font-bold text-white">{selectedFile.path}</div>
                  <div className="text-xs text-slate-400">{selectedFile.description}</div>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedFile.content);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition border border-slate-700"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>

              <div className="flex-1 p-4 overflow-auto font-mono text-xs bg-slate-950 text-slate-300 leading-relaxed">
                <pre>{selectedFile.content}</pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STEP-BY-STEP ANDROID STUDIO & APK BUILD GUIDE */}
        {activeMainTab === 'studio_guide' && (
          <div className="flex-1 p-6 lg:p-12 overflow-y-auto bg-slate-950 text-slate-200">
            <div className="max-w-3xl mx-auto space-y-8">
              <div>
                <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                  Beginner Friendly Tutorial
                </span>
                <h2 className="text-2xl font-bold text-white mt-3">
                  How to Build the CallQueue APK in Android Studio
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Follow these exact 5 steps to generate and install the CallQueue APK on your Android phone.
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-4">
                {/* Step 1 */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                      1
                    </div>
                    <h3 className="font-bold text-base text-white">
                      Download & Extract the Project ZIP
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 ml-10">
                    Click the green <strong>"Download Android Studio ZIP"</strong> button at the top right. Extract the ZIP file into a folder on your computer (e.g. <code className="bg-slate-800 px-1.5 py-0.5 rounded text-blue-400">~/AndroidStudioProjects/CallQueue</code>).
                  </p>
                </div>

                {/* Step 2 */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                      2
                    </div>
                    <h3 className="font-bold text-base text-white">
                      Open Project in Android Studio
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 ml-10">
                    Launch Android Studio, select <strong>File → Open...</strong>, and choose the extracted <code className="bg-slate-800 px-1.5 py-0.5 rounded text-blue-400">CallQueue</code> folder. Wait for Gradle Sync to complete. The project uses Java 17, Kotlin 2.0, and Gradle 8.7.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                      3
                    </div>
                    <h3 className="font-bold text-base text-white">
                      Connect your Phone via USB
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 ml-10">
                    On your Android phone with the company SIM:
                    <br />
                    1. Go to <strong>Settings → About Phone</strong> and tap <strong>Build Number 7 times</strong> to enable Developer Options.
                    <br />
                    2. In <strong>Developer Options</strong>, toggle <strong>USB Debugging [ON]</strong>.
                    <br />
                    3. Plug your phone into your computer with a USB cable.
                  </p>
                </div>

                {/* Step 4 */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                      4
                    </div>
                    <h3 className="font-bold text-base text-white">
                      Build APK or Run directly
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 ml-10">
                    To install directly on your device: Select your phone from the device dropdown and click the green <strong>Play (Run 'app')</strong> button.
                    <br />
                    Or to generate a shareable APK: Click <strong>Build → Build Bundle(s) / APK(s) → Build APK(s)</strong>. Android Studio will generate the APK at <code className="bg-slate-800 px-1.5 py-0.5 rounded text-blue-400">app/build/outputs/apk/debug/app-debug.apk</code>.
                  </p>
                </div>

                {/* Step 5 */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                      5
                    </div>
                    <h3 className="font-bold text-base text-white">
                      Grant Permissions & Start Calling
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 ml-10">
                    When you launch CallQueue for the first time, tap <strong>Allow</strong> for <strong>Phone Calls</strong> and <strong>Phone State</strong>. Select your company physical SIM in <strong>Settings</strong>, import your list of numbers, and tap <strong>CALL NOW</strong>!
                  </p>
                </div>
              </div>

              {/* Callout: Dual SIM note */}
              <div className="bg-blue-950/40 border border-blue-800/60 rounded-2xl p-4 text-xs text-blue-200 flex items-start space-x-3">
                <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block mb-0.5">Physical SIM & Telecom API Note</strong>
                  CallQueue uses the Android <code className="bg-blue-900/50 px-1 rounded">TelecomManager.EXTRA_PHONE_ACCOUNT_HANDLE</code> API alongside multi-SIM extras (<code className="bg-blue-900/50 px-1 rounded">simSlot</code>, <code className="bg-blue-900/50 px-1 rounded">slot</code>) so calls route through the exact SIM slot chosen in settings. If OEM manufacturer locks prevent background selection on specific handsets, Assisted Calling opens the native dialer with the number pre-filled.
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
