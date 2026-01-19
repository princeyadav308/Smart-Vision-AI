import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, PlayCircle, StopCircle, Shield, Lock, Search, Bell, User, Sun, Moon, Volume2, VolumeX, X, LogOut } from 'lucide-react';
import VideoFeed from './components/VideoFeed';
import AlertPanel from './components/AlertPanel';
import SafetyGauge from './components/SafetyGauge';
import ActivityChart from './components/ActivityChart';
import ViolationBarChart from './components/ViolationBarChart'; // [NEW]
import AudioController from './components/AudioController'; // [NEW]
import ChatAssistant from './components/ChatAssistant';
import LoginPage from './components/LoginPage'; // [NEW] Authentication Page
import { Detection, Alert, Severity, AlertStatus, SafetyStats, DetectionType } from './types';
import { analyzeSafetyImage } from './services/geminiService';

const App: React.FC = () => {
  // [NEW] Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('isAuthenticated') === 'true';
  });
  const [currentUser, setCurrentUser] = useState(() => {
    return sessionStorage.getItem('currentUser') || '';
  });

  // All other state hooks MUST be declared before any conditional returns
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<SafetyStats>({
    score: 100,
    activeAlerts: 0,
    history: []
  });

  // [NEW] Track violation counts
  const [violationStats, setViolationStats] = useState<Record<DetectionType, number>>({} as any);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMuted, setIsMuted] = useState(false); // [NEW] Audio Mute State

  // [NEW] Screenshot Modal State (Moved from AlertPanel)
  const [screenshotModal, setScreenshotModal] = useState<{ isOpen: boolean; imageUrl: string; alertMessage: string }>({
    isOpen: false,
    imageUrl: '',
    alertMessage: ''
  });

  // State to track which alert is being analyzed by the chatbot
  const [analyzingAlert, setAnalyzingAlert] = useState<Alert | null>(null);

  // Track last alert time to prevent flooding
  const lastAlertTimeRef = React.useRef<{ [key: string]: number }>({});

  // [NEW] Track duration of unattended status (Camera Name -> Timestamp of first detection)
  const unattendedTimerRef = React.useRef<{ [key: string]: number }>({});

  // [NEW] Smart Alert Suppression: Track counts per camera/type
  const violationCountsRef = React.useRef<{ [key: string]: number }>({});

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setCurrentUser(sessionStorage.getItem('currentUser') || '');
  };

  const handleLogout = () => {
    sessionStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('currentUser');
    setIsAuthenticated(false);
    setCurrentUser('');
  };

  // Handle new detections from VideoFeed
  const handleFrameCapture = async (base64: string): Promise<Detection[]> => {
    return await analyzeSafetyImage(base64);
  };

  // If not authenticated, show login page
  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const handleDetectionsUpdate = (detections: Detection[], cameraName: string, frameBase64: string) => {
    const timestamp = Date.now();
    const timeString = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // [NEW] Temporal Logic for Unattended Area
    // Requirements: Flag only if unattended for > 10 seconds (Demo) / 30 mins (Real)
    const UNATTENDED_THRESHOLD = 10000; // 10 seconds for demo

    const hasUnattendedDetection = detections.some(d => d.type === DetectionType.UNATTENDED_AREA);

    let processedDetections = [...detections];

    if (hasUnattendedDetection) {
      // If this is the first time we see it, start the timer
      if (!unattendedTimerRef.current[cameraName]) {
        unattendedTimerRef.current[cameraName] = timestamp;
      }

      const duration = timestamp - unattendedTimerRef.current[cameraName];

      // If duration hasn't passed threshold, filter out the violation
      if (duration < UNATTENDED_THRESHOLD) {
        processedDetections = processedDetections.filter(d => d.type !== DetectionType.UNATTENDED_AREA);
        // Optional: Console log for debugging
        console.log(`[Timer] Unattended Area detected on ${cameraName}. Duration: ${duration}ms / ${UNATTENDED_THRESHOLD}ms - Alert Pending...`);
      } else {
        console.log(`[Timer] Unattended Area CONFIRMED on ${cameraName}. Duration: ${duration}ms - Triggering Alert!`);
      }
    } else {
      // Room is likely attended (or just no violation detected) - Reset timer
      if (unattendedTimerRef.current[cameraName]) {
        console.log(`[Timer] Resetting Unattended Timer for ${cameraName} (Person detected or safe)`);
        delete unattendedTimerRef.current[cameraName];
      }
    }

    let newAlerts: Alert[] = [];
    let violationCount = 0;
    const newViolationsByType: Partial<Record<DetectionType, number>> = {};

    // Simulated locations mapping based on camera name (demo logic)
    const getLocation = (cam: string) => {
      if (cam.includes('01')) return "Engine Room Zone A";
      if (cam.includes('02')) return "Main Deck - Aft";
      if (cam.includes('03')) return "Cargo Hold 2";
      if (cam.includes('04')) return "Bridge Wing (Port)";
      return "Crew Quarters Corridor";
    };

    // [NEW] Smart Alert Suppression: Track counts per camera/type
    // Map: "cameraName-detectionType" -> count

    // (Moved to top-level)

    processedDetections.forEach(det => {
      // Skip safe/low severity checks for alerting (unless you want low severity alerts)
      if (det.severity === Severity.LOW) return;

      violationCount++;

      const alertKey = `${cameraName}-${det.type}`;

      // Get current count for this specific detection type in this frame
      // (We optimize by filtering the current 'detections' array)
      const currentCountForType = processedDetections.filter(d => d.type === det.type).length;
      const prevCountForType = violationCountsRef.current[alertKey] || 0;

      // LOGIC:
      // 1. Did the number of violators increase? (New person entered) -> TRIGGER
      // 2. Is it a long-standing violation needing a reminder? (60s cooldown) -> TRIGGER

      const isNewPerson = currentCountForType > prevCountForType;

      const lastTime = lastAlertTimeRef.current[alertKey] || 0;
      const REMINDER_COOLDOWN = 60000; // 60 seconds reminder for persistent issues
      const isReminderDue = (timestamp - lastTime > REMINDER_COOLDOWN);

      // We only want to trigger the alert signal ONCE per frame per type if the count increased
      // But 'detections.forEach' runs for every detection. 
      // So we need a way to only push 1 alert if count went 1->2 (or 2 alerts if 0->2).
      // SIMPLIFICATION: We will stick to the standard logic but gated by these conditions.

      // To prevent spamming ALL detections when just 1 new person enters (e.g. 5 people total):
      // We rely on the cooldown for existing people.
      // But we bypass cooldown if it's a "New Person" scenario.

      // CRITICAL FIX: We need to update the ref ONLY once per frame type, not inside the loop.
      // But since we are inside the loop, we'll check distinctness.

      // Let's use a simplified approach that works well:
      // Always Alert IF (Time > Cooldown) OR (It's a new burst of detections).
      // Since we can't easily distinguish "which" person is new without ID tracking,
      // we will use the Cooldown Override strategy.

      /* 
         Revised Strategy for "New Person":
         If Count > PrevCount, we reset the Cooldown for this Type, forcing an alert.
      */

      if (currentCountForType > prevCountForType) {
        // Reset last time to 0 to force an alert immediately for the new occurrences
        // But wait! If we set it to 0, ALL detection instances of this type might fire.
        // That's actually okay - if a 2nd person enters, alerting "PPE Violation" again is correct.
        // We just don't want to alert infinitely.

        // Only reset if we haven't already alerted recently (to avoid double firing within same second)
        if (timestamp - lastTime > 1000) {
          // Allow alert to go through
        }
      }

      // Check final condition
      if (isNewPerson || isReminderDue) {
        // If it's a NEW person (count increase), we intentionally allow the alert.
        // Note: This matches the user request "if another person enters... flag the alert".

        // To ensure we don't alert for the *existing* stationary person again immediately,
        // we should ideally logically separate them. But without IDs, this is hard.
        // APPROXIMATION: If count increased, valid to show alert.

        // Just ensure we don't spam 100 times in a millisecond.
        if (timestamp - (lastAlertTimeRef.current[alertKey] || 0) > 2000 || isNewPerson) {

          // One final check: If it is a "New Person", only fire alerts = (Current - Prev).
          // Since we are iterating, we can't easily strictly limit count.
          // We will rely on the "Suppress Repeat" nature of the UI.

          const newAlert: Alert = {
            id: Math.random().toString(36).substr(2, 9),
            timestamp,
            type: det.type,
            severity: det.severity,
            message: det.description || `${det.label} detected`,
            status: AlertStatus.NEW,
            location: getLocation(cameraName),
            camera: cameraName,
            screenshot: frameBase64
          };
          newAlerts.push(newAlert);
          lastAlertTimeRef.current[alertKey] = timestamp;

          // [NEW] Increment type stats
          newViolationsByType[det.type] = (newViolationsByType[det.type] || 0) + 1;
        }
      }
    });

    // Update counts for next frame comparison
    // We do this AFTER processing to ensure 'prevCount' was valid during the loop
    const uniqueTypes = new Set(processedDetections.map(d => d.type));
    uniqueTypes.forEach(type => {
      const count = processedDetections.filter(d => d.type === type).length;
      violationCountsRef.current[`${cameraName}-${type}`] = count;
    });

    if (newAlerts.length > 0) {
      setAlerts(prev => [...newAlerts, ...prev].slice(0, 50));

      // [NEW] Update overall stats
      setViolationStats(prev => {
        const next = { ...prev };
        Object.entries(newViolationsByType).forEach(([key, count]) => {
          const type = key as DetectionType;
          next[type] = (next[type] || 0) + (count as number);
        });
        return next;
      });

      setStats(prev => {
        let currentScore = prev.score;

        newAlerts.forEach(alert => {
          if (alert.severity === Severity.HIGH || alert.severity === Severity.CRITICAL) {
            currentScore *= 0.7; // Reduce by 30%
          } else if (alert.severity === Severity.MEDIUM) {
            currentScore *= 0.8; // Reduce by 20%
          } else if (alert.severity === Severity.LOW) {
            currentScore *= 0.9; // Reduce by 10%
          }
        });

        const newHistory = [...prev.history, {
          time: timeString,
          violations: violationCount,
          safe: detections.length - violationCount
        }].slice(-20);

        return {
          score: Math.max(0, currentScore), // Ensure score doesn't go below 0
          activeAlerts: prev.activeAlerts + newAlerts.length,
          history: newHistory
        };
      });
    } else {
      // Just update history even if no new alerts
      setStats(prev => {
        const newHistory = [...prev.history, {
          time: timeString,
          violations: violationCount,
          safe: detections.length - violationCount
        }].slice(-20);
        return {
          ...prev,
          history: newHistory
        }
      });
    }
  };

  const handleAlertStatusUpdate = (id: string, newStatus: AlertStatus) => {
    const alert = alerts.find(a => a.id === id);

    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));

    // Update safety score when an issue is resolved
    if (newStatus === AlertStatus.RESOLVED && alert && alert.status !== AlertStatus.RESOLVED) {
      setStats(prev => {
        let currentScore = prev.score;

        // Inverse operation to restore score
        if (alert.severity === Severity.HIGH || alert.severity === Severity.CRITICAL) {
          currentScore = currentScore / 0.7;
        } else if (alert.severity === Severity.MEDIUM) {
          currentScore = currentScore / 0.8;
        } else if (alert.severity === Severity.LOW) {
          currentScore = currentScore / 0.9;
        }

        return {
          ...prev,
          score: Math.min(100, currentScore), // Cap at 100
          activeAlerts: Math.max(0, prev.activeAlerts - 1)
        };
      });
    }
  };

  const handleAnalyzeRequest = (alert: Alert) => {
    setAnalyzingAlert(alert);
  };

  const handleViewScreenshot = (imageUrl: string, alertMessage: string) => {
    setScreenshotModal({
      isOpen: true,
      imageUrl,
      alertMessage
    });
  };

  return (
    <div className="min-h-screen bg-[#E2E8F0] dark:bg-slate-950 text-[#344054] dark:text-slate-300 font-sans flex flex-col transition-colors duration-300">

      {/* Navbar */}
      <header className="bg-white dark:bg-slate-900 border-b border-[#E4E7EC] dark:border-slate-800 sticky top-0 z-40 h-20 shadow-md dark:shadow-none transition-colors duration-300">
        <div className="w-full px-6 lg:px-8 h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Logo Image Replacement (Composite Icon) */}
            <div className="relative flex items-center justify-center w-10 h-10">
              <Shield className="text-[#2E90FA] fill-[#2E90FA]" size={40} strokeWidth={0} />
              <Lock className="text-white absolute" size={16} strokeWidth={3} />
            </div>

            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-[#101828] dark:text-white tracking-tight leading-none">
                SMART VISION <span className="text-[#2E90FA]">AI</span>
              </h1>
              <p className="text-[10px] text-[#667085] dark:text-slate-400 font-semibold tracking-wider mt-0.5">MARITIME SAFETY SYSTEM</p>
            </div>
          </div>

          <div className="flex-1 max-w-xl mx-8 hidden lg:block">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] group-focus-within:text-[#2E90FA] transition-colors" size={18} />
              <input
                type="text"
                placeholder="Search detections, cameras, or alerts..."
                className="w-full bg-white dark:bg-slate-950 border border-[#E4E7EC] dark:border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#101828] dark:text-white placeholder-[#98A2B3] focus:ring-2 focus:ring-[#2E90FA]/20 focus:border-[#2E90FA] transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end hidden md:flex border-r border-[#E4E7EC] dark:border-slate-800 pr-6">
              <span className="text-[11px] text-[#667085] dark:text-slate-400 font-semibold uppercase tracking-wider">System Status</span>
              <span className="text-sm font-bold text-[#12B76A] flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#12B76A] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#12B76A]"></span>
                </span>
                ONLINE
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-2.5 border rounded-lg transition-all ${isMuted ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#F04438] dark:bg-red-900/20 dark:border-red-900/30' : 'bg-white dark:bg-slate-800 border-[#E4E7EC] dark:border-slate-700 text-[#667085] dark:text-slate-300 hover:bg-[#F9FAFB] dark:hover:bg-slate-700'}`}
                title={isMuted ? "Unmute Alerts" : "Mute Alerts"}
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>

              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2.5 bg-white dark:bg-slate-800 border border-[#E4E7EC] dark:border-slate-700 hover:bg-[#F9FAFB] dark:hover:bg-slate-700 text-[#667085] dark:text-slate-300 rounded-lg transition-all"
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              <button className="p-2.5 bg-white dark:bg-slate-800 border border-[#E4E7EC] dark:border-slate-700 hover:bg-[#F9FAFB] dark:hover:bg-slate-700 text-[#667085] dark:text-slate-300 rounded-lg transition-all relative">
                <Bell size={20} />
                {alerts.filter(a => a.status === AlertStatus.NEW).length > 0 && (
                  <span className="absolute top-2 right-2.5 w-2 h-2 bg-[#F04438] rounded-full ring-2 ring-white dark:ring-slate-800"></span>
                )}
              </button>
              <div className="flex items-center gap-3 pl-2">
                <div className="w-10 h-10 bg-[#2E90FA] rounded-full flex items-center justify-center text-white font-semibold ring-2 ring-white dark:ring-slate-800 shadow-sm">
                  {currentUser.substring(0, 2).toUpperCase()}
                </div>
                <div className="hidden xl:block leading-tight">
                  <p className="text-sm font-semibold text-[#101828] dark:text-white capitalize">{currentUser}</p>
                  <p className="text-xs text-[#667085] dark:text-slate-400">Authorized User</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2.5 bg-white dark:bg-slate-800 border border-[#E4E7EC] dark:border-slate-700 hover:bg-[#FEF3F2] dark:hover:bg-red-900/20 text-[#667085] hover:text-[#F04438] dark:text-slate-300 dark:hover:text-red-400 rounded-lg transition-all ml-2"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 h-full">

          {/* Left Column: Video & Stats (2/3 width) */}
          <div className="xl:col-span-2 flex flex-col gap-6">

            {/* Video Section */}
            <div className="w-full">
              <VideoFeed
                isMonitoring={isMonitoring}
                onFrameCapture={handleFrameCapture}
                onDetectionsUpdate={handleDetectionsUpdate}
              />
            </div>

            {/* Stats Major Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Activity Chart */}
              <div className="h-80 w-full">
                <ActivityChart data={stats.history} isDarkMode={isDarkMode} />
              </div>

              {/* System Control & Gauge */}
              <div className="h-80 w-full bg-white dark:bg-slate-900 rounded-2xl border border-[#E4E7EC] dark:border-slate-800 p-6 flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-none relative overflow-hidden group hover:-translate-y-0.5 hover:shadow-[0_20px_40px_rgba(0,0,0,0.15)] dark:hover:shadow-none transition-all duration-300">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] dark:opacity-[0.05] transform group-hover:scale-110 transition-transform duration-700 pointer-events-none">
                  <ShieldCheck size={140} className="dark:text-white" />
                </div>

                <div className="flex justify-between items-start z-10">
                  <div>
                    <h3 className="text-[#101828] dark:text-white font-semibold text-lg">System Control</h3>
                    <p className="text-[#667085] dark:text-slate-400 text-sm mt-1">Manual Override & Status</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wider border ${isMonitoring ? 'bg-[#ECFDF3] dark:bg-green-900/20 text-[#12B76A] border-[#D1FADF] dark:border-green-900/30' : 'bg-[#FEF3F2] dark:bg-red-900/20 text-[#F04438] border-[#FECDCA] dark:border-red-900/30'}`}>
                    {isMonitoring ? 'ACTIVE' : 'STANDBY'}
                  </div>
                </div>

                <div className="flex-1 flex items-center justify-center min-h-0">
                  <SafetyGauge score={stats.score} isDarkMode={isDarkMode} />
                </div>

                <div className="z-10 mt-auto">
                  {isMonitoring ? (
                    <button
                      onClick={() => setIsMonitoring(false)}
                      className="w-full flex items-center justify-center gap-2 bg-white dark:bg-slate-800 hover:bg-[#FEF3F2] dark:hover:bg-red-900/20 text-[#F04438] border border-[#FECDCA] dark:border-red-900/30 hover:border-[#F04438] py-3 rounded-xl font-semibold transition-all duration-200 shadow-sm"
                    >
                      <StopCircle size={20} /> Stop Monitoring
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsMonitoring(true)}
                      className="w-full flex items-center justify-center gap-2 bg-[#2E90FA] hover:bg-[#1570EF] text-white border border-transparent shadow-[0_1px_2px_rgba(16,24,40,0.05)] py-3 rounded-xl font-semibold transition-all duration-200"
                    >
                      <PlayCircle size={20} /> Start Monitoring
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* [NEW] Violation Analysis Graph Row */}
            <div className="h-80 w-full">
              <ViolationBarChart data={violationStats} isDarkMode={isDarkMode} />
            </div>

          </div>

          {/* Right Column: Alerts (1/3 width) */}
          <div className="xl:col-span-1 h-full">
            <div className="sticky top-24 h-[calc(100vh-8rem)] min-h-[500px]">
              <AlertPanel
                alerts={alerts}
                onStatusUpdate={handleAlertStatusUpdate}
                onAnalyze={handleAnalyzeRequest}
                onViewScreenshot={handleViewScreenshot}
              />
            </div>
          </div>

        </div>
      </main>

      <ChatAssistant
        contextLogs={alerts.map(a => `${a.timestamp}: [${a.severity}] ${a.message}`)}
        analyzingAlert={analyzingAlert}
        onUpdateAlertStatus={handleAlertStatusUpdate}
      />

      <AudioController alerts={alerts} isMuted={isMuted} />

      {/* [NEW] Screenshot Modal (Moved to Root Level) */}
      {screenshotModal.isOpen && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-[9999] p-4"
          onClick={() => setScreenshotModal({ isOpen: false, imageUrl: '', alertMessage: '' })}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[#E4E7EC] dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
              <div>
                <h3 className="font-semibold text-[#101828] dark:text-white">Violation Evidence</h3>
                <p className="text-sm text-[#667085] dark:text-slate-400 mt-0.5">{screenshotModal.alertMessage}</p>
              </div>
              <button
                onClick={() => setScreenshotModal({ isOpen: false, imageUrl: '', alertMessage: '' })}
                className="p-2 hover:bg-[#F2F4F7] dark:hover:bg-slate-800 rounded-lg transition-colors"
                aria-label="Close modal"
              >
                <X size={20} className="text-[#667085] dark:text-slate-400" />
              </button>
            </div>
            <div className="p-4 bg-black/5 dark:bg-black/20 flex items-center justify-center">
              <img
                src={screenshotModal.imageUrl}
                alt="Violation screenshot"
                className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-sm"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default App;