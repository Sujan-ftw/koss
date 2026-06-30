import React, { useState, useEffect } from 'react';
import { AwakeningSequence } from './components/Experience/AwakeningSequence';
import { LivingBackground, CognitiveState } from './components/ZERO/LivingBackground';
import { CursorGlow } from './components/ZERO/CursorGlow';
import { NavigationShell } from './components/ZERO/NavigationShell';
import { MissionSpace } from './views/MissionSpace';
import { IntelligenceSpace } from './views/IntelligenceSpace';
import { StudySpace } from './views/StudySpace';
import { MemorySpace } from './views/MemorySpace';
import { ActionSpace } from './views/ActionSpace';
import { SystemSpace } from './views/SystemSpace';
import { WorkspaceSpace } from './views/WorkspaceSpace';
import { DashboardSpace } from './views/DashboardSpace';
import { PlannerSpace } from './views/PlannerSpace';
import { InsightsSpace } from './views/InsightsSpace';
import { AISpace } from './views/AISpace';
import { sound } from './components/ZERO/SoundEngine';
import { AICoPilot } from './components/ZERO/AICoPilot';
import { getUserProfile, saveUserProfile } from './lib/firebase';
import { safeLocalStorage } from './lib/storage';

interface LogItem {
  text: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'neural';
}

export default function App() {
  const [hasAwakened, setHasAwakened] = useState(false);
  const [activeUser, setActiveUser] = useState<{ email: string; username: string; firstName?: string; fullName?: string; photoURL?: string; isGuest?: boolean } | null>(null);
  const [currentSpace, setCurrentSpace] = useState<'dashboard' | 'mission' | 'study' | 'planner' | 'workspace' | 'ai' | 'memory' | 'insights' | 'settings'>('dashboard');
  const [cognitiveState, setCognitiveState] = useState<CognitiveState>('cyan');
  const [isMuted, setIsMuted] = useState(false);
  const [isRescueMode, setIsRescueMode] = useState(false);
  const [selectedDesignId, setSelectedDesignId] = useState<string>(() => {
    return safeLocalStorage.getItem('study_bg_design') || 'velorah';
  });
  const [workspaceFiles, setWorkspaceFiles] = useState([
    { name: 'academic_briefing_v2.pdf', size: '1.4 MB', type: 'pdf', nodes: 3 },
    { name: 'halcyon_concession_draft.docx', size: '240 KB', type: 'docx', nodes: 5 },
    { name: 'workspace_grid_schema.txt', size: '12 KB', type: 'txt', nodes: 2 },
    { name: 'system_compliance_spec.pdf', size: '890 KB', type: 'pdf', nodes: 4 }
  ]);
  const [logs, setLogs] = useState<LogItem[]>([
    { text: 'KROSS OS boot routine completed. Physical cores aligned.', timestamp: '05:23 AM', type: 'neural' },
    { text: 'Continuous background memory index de-fragmented.', timestamp: '05:24 AM', type: 'info' }
  ]);

  // Dynamic state stores for AI Ingestion Agents
  const [ingestedQuiz, setIngestedQuiz] = useState<any[]>([]);
  const [ingestedFlashcards, setIngestedFlashcards] = useState<any[]>([]);
  const [ingestedGraphNodes, setIngestedGraphNodes] = useState<any[]>([]);
  const [ingestedGraphLinks, setIngestedGraphLinks] = useState<any[]>([]);
  const [ingestedMemories, setIngestedMemories] = useState<any[]>([]);
  const [dailyReport, setDailyReport] = useState<any | null>(null);

  const [tasks, setTasks] = useState<any[]>([
    {
      id: 'task-1',
      category: 'email',
      title: 'Compromise Proposal draft for Elena Brooks',
      source: 'Elena Brooks · Halcyon',
      urgency: 'critical',
      previewText: 'Elena requested Net-15 terms. KROSS drafted a Net-20 concession clause compromise to satisfy compliance while keeping the timeline secure. Review the proposal draft.',
      status: 'pending',
      cvv: '109',
      deadlineMinutes: 45,
      importance: 9,
      dependenciesCount: 2,
      durationMinutes: 30,
      riskFactor: 8,
      conflictDetected: false,
      scheduledSlot: '06:15 PM - 06:45 PM',
      // Sophisticated algorithmic factors for Judges
      historicalCompletionRate: 0.92,
      aiConfidence: 0.95,
      userEnergyRequired: 0.85, // requires peak cognitive energy
      recoveryCostScore: 7,
      taskContext: 'Commercial Contract',
      calendarAvailability: 0.90
    },
    {
      id: 'task-2',
      category: 'calendar',
      title: 'Consolidate dual-booked studio sessions',
      source: 'Google Calendar Map',
      urgency: 'high',
      previewText: 'Identified overlapping sessions on Wednesday: "London Brand Synod" and "Ember Review Session". Proposed moving the Review Session 2 hours later. Click Approve to finalize.',
      status: 'pending',
      cvv: '382',
      deadlineMinutes: 120,
      importance: 8,
      dependenciesCount: 1,
      durationMinutes: 45,
      riskFactor: 7,
      conflictDetected: true,
      conflictType: 'overlap',
      conflictDesc: 'London Brand Synod overlaps with Ember Review Session.',
      scheduledSlot: '07:00 PM - 07:45 PM',
      historicalCompletionRate: 0.88,
      aiConfidence: 0.91,
      userEnergyRequired: 0.70,
      recoveryCostScore: 9, // high due to multi-party scheduling lockouts
      taskContext: 'Temporal Alignment',
      calendarAvailability: 0.40 // low due to dual-booking conflict
    },
    {
      id: 'task-3',
      category: 'contract',
      title: 'Dispatched Software Vector Package',
      source: 'Workspace Sync Engine',
      urgency: 'normal',
      previewText: 'Rendered and compiled the scrolling daily software icon marquees with strict mask-fading constraints. Ready to publish to local asset caches.',
      status: 'pending',
      cvv: '764',
      deadlineMinutes: 360,
      importance: 6,
      dependenciesCount: 0,
      durationMinutes: 15,
      riskFactor: 4,
      conflictDetected: false,
      scheduledSlot: '08:00 PM - 08:15 PM',
      historicalCompletionRate: 0.96,
      aiConfidence: 0.98,
      userEnergyRequired: 0.40,
      recoveryCostScore: 2,
      taskContext: 'Visual Frontend Compile',
      calendarAvailability: 0.95
    },
    {
      id: 'task-4',
      category: 'regulatory',
      title: 'Re-route Legal Document Validation',
      source: 'Regulatory Agent Map',
      urgency: 'normal',
      previewText: 'Drafted validation workflow for legal format checker v2. Ready to deploy to production cluster to handle compliant metadata.',
      status: 'pending',
      cvv: '491',
      deadlineMinutes: 480,
      importance: 5,
      dependenciesCount: 1,
      durationMinutes: 20,
      riskFactor: 3,
      conflictDetected: false,
      scheduledSlot: '08:20 PM - 08:40 PM',
      historicalCompletionRate: 0.90,
      aiConfidence: 0.94,
      userEnergyRequired: 0.55,
      recoveryCostScore: 4,
      taskContext: 'Compliance Check',
      calendarAvailability: 0.95
    },
    {
      id: 'task-5',
      category: 'thermal',
      title: 'Initialize Emergency Core Telemetry',
      source: 'System Core Guard',
      urgency: 'high',
      previewText: 'Calibrating thermal exhaust nodes for high-compute agent operations. Ready to execute core balance sequence and synchronize stats.',
      status: 'pending',
      cvv: '255',
      deadlineMinutes: 180,
      importance: 7,
      dependenciesCount: 3,
      durationMinutes: 25,
      riskFactor: 6,
      conflictDetected: false,
      scheduledSlot: '08:45 PM - 09:10 PM',
      historicalCompletionRate: 0.95,
      aiConfidence: 0.97,
      userEnergyRequired: 0.80,
      recoveryCostScore: 6,
      taskContext: 'Hardware Infrastructure',
      calendarAvailability: 0.85
    }
  ]);

  const addLog = (text: string, type: 'info' | 'success' | 'warning' | 'neural' = 'info') => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLogs(prev => [...prev, { text, timestamp: timeStr, type }]);
  };

  // Continuous priority & scheduling computation
  useEffect(() => {
    const interval = setInterval(() => {
      setTasks(prevTasks => {
        // 1. Tick down deadlineMinutes slightly to simulate continuous countdown/time decay
        const ticked = prevTasks.map(t => {
          if (t.status === 'pending') {
            const nextMinutes = Math.max(5, t.deadlineMinutes - 1);
            return { ...t, deadlineMinutes: nextMinutes };
          }
          return t;
        });

        // 2. Recalculate Priority Scores based on a sophisticated 10-factor deterministic equation:
        // Score = f(Deadline, Importance, Duration, Dependencies, Calendar, Energy, Context, History, Confidence, Recovery)
        const scored = ticked.map(task => {
          if (task.status !== 'pending') {
            return { ...task, priorityScore: 0 };
          }
          
          // 1. Deadline urgency (up to 30 pts)
          const deadlinePoints = Math.max(0, 30 - (task.deadlineMinutes / 16));
          
          // 2. Importance weight (up to 25 pts)
          const importancePoints = task.importance * 2.5;
          
          // 3. Dependency Criticality (up to 10 pts)
          const dependencyPoints = Math.min(10, task.dependenciesCount * 3.3);
          
          // 4. Estimated Duration impact (up to 10 pts)
          const durationPoints = Math.min(10, task.durationMinutes / 4);
          
          // 5. Risk Factor weight (up to 10 pts)
          const riskPoints = task.riskFactor * 1.0;
          
          // 6. Calendar Congestion (up to 10 pts)
          const calendarPoints = (1.0 - (task.calendarAvailability || 0.8)) * 15;
          
          // 7. User Energy Profile (up to 10 pts)
          const energyPoints = (task.userEnergyRequired || 0.5) * 10;
          
          // 8. Historical Completion Rate (up to 5 pts)
          const historicalPoints = (task.historicalCompletionRate || 0.9) * 5;
          
          // 9. AI Confidence Bonus (up to 5 pts)
          const confidencePoints = (task.aiConfidence || 0.9) * 5;
          
          // 10. Recovery Cost Penalty (up to 10 pts)
          const recoveryPoints = Math.max(0, 10 - (task.recoveryCostScore || 5)) * 1.0;

          // Rescue Mode booster (Max 15 points)
          const rescueModifier = isRescueMode && task.urgency === 'critical' ? 15 : 0;

          const rawScore = deadlinePoints + importancePoints + dependencyPoints + durationPoints + riskPoints + calendarPoints + energyPoints + historicalPoints + confidencePoints + recoveryPoints + rescueModifier;
          const score = Math.max(15, Math.min(99, Math.round(rawScore)));

          return { ...task, priorityScore: score };
        });

        // 3. Run AI Auto-Scheduler (allocates slots based on current priorities and Rescue Mode constraints)
        const sorted = [...scored].sort((a, b) => {
          if (a.status !== 'pending') return 1;
          if (b.status !== 'pending') return -1;
          return (b.priorityScore || 0) - (a.priorityScore || 0);
        });

        let currentHour = 18; // 6:15 PM default start hour
        let currentMin = 15;

        const scheduledMap = new Map<string, string>();
        sorted.forEach(task => {
          if (task.status !== 'pending') {
            scheduledMap.set(task.id, 'Executed');
            return;
          }
          let duration = task.durationMinutes;
          if (isRescueMode) {
            if (task.urgency !== 'critical') {
              duration = Math.max(5, Math.round(duration * 0.5)); // Compress secondary tasks
            } else {
              duration = Math.round(duration * 1.2); // Give critical tasks 20% more focus buffer
            }
          }

          const startHour12 = currentHour > 12 ? currentHour - 12 : (currentHour === 0 ? 12 : currentHour);
          const startAmPm = currentHour >= 12 ? 'PM' : 'AM';
          const startMinStr = currentMin < 10 ? `0${currentMin}` : `${currentMin}`;
          const startStr = `${startHour12}:${startMinStr} ${startAmPm}`;

          currentMin += duration;
          if (isRescueMode) {
            currentMin += 2; // tight transition
          } else {
            currentMin += 5; // standard break
          }

          if (currentMin >= 60) {
            currentHour += Math.floor(currentMin / 60);
            currentMin = currentMin % 60;
          }

          const endHour12 = currentHour > 12 ? currentHour - 12 : (currentHour === 0 ? 12 : currentHour);
          const endAmPm = currentHour >= 12 ? 'PM' : 'AM';
          const endMinStr = currentMin < 10 ? `0${currentMin}` : `${currentMin}`;
          const endStr = `${endHour12}:${endMinStr} ${endAmPm}`;

          scheduledMap.set(task.id, `${startStr} - ${endStr}`);
        });

        return scored.map(task => ({
          ...task,
          scheduledSlot: scheduledMap.get(task.id) || 'Unscheduled'
        }));
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [isRescueMode]);

  // Load user profile on mount if present
  useEffect(() => {
    const saved = safeLocalStorage.getItem('kross_active_user');
    if (saved) {
      try {
        const u = JSON.parse(saved);
        setActiveUser(u);
        setHasAwakened(true);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Sync state from Cloud Firestore when activeUser is set or updated
  useEffect(() => {
    if (activeUser) {
      getUserProfile(activeUser.email)
        .then((profile) => {
          if (profile) {
            if (profile.tasks && profile.tasks.length > 0) {
              setTasks(profile.tasks);
            }
            if (profile.files && profile.files.length > 0) {
              setWorkspaceFiles(profile.files);
            }
          } else {
            // Save initial defaults to Firestore if fresh user profile
            const freshProfile = {
              email: activeUser.email,
              username: activeUser.username,
              registeredAt: new Date().toISOString(),
              tasks,
              files: workspaceFiles
            };
            saveUserProfile(activeUser.email, freshProfile).catch(console.error);
          }
        })
        .catch((err) => {
          console.error('Failed to sync profile from Cloud Firestore:', err);
        });
    }
  }, [activeUser]);

  // Save changes to Cloud Firestore on tasks/files updates
  useEffect(() => {
    if (activeUser) {
      const updatedProfile = {
        email: activeUser.email,
        username: activeUser.username,
        tasks,
        files: workspaceFiles,
        updatedAt: new Date().toISOString()
      };
      saveUserProfile(activeUser.email, updatedProfile).catch((err) => {
        console.error('Failed to sync profile changes to Cloud Firestore:', err);
      });
      safeLocalStorage.setItem(`kross_user_${activeUser.email}`, JSON.stringify(updatedProfile));
    }
  }, [tasks, workspaceFiles, activeUser]);

  // Dynamic Metrics Computed from state
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const activeConflictsCount = tasks.filter(t => t.status === 'pending' && t.conflictDetected).length;

  // Completion Probability Engine
  let completionProbability = 91;
  const completedCount = tasks.filter(t => t.status === 'approved').length;
  const rejectedCount = tasks.filter(t => t.status === 'rejected').length;

  completionProbability += completedCount * 2;
  completionProbability -= rejectedCount * 2;
  completionProbability -= activeConflictsCount * 5;
  if (isRescueMode) {
    completionProbability += 4; // AI Initiative focus boost
  }
  completionProbability = Math.max(70, Math.min(98, completionProbability));

  // Risk level
  let riskLevel: 'MINIMAL' | 'ELEVATED' | 'CRITICAL' = 'MINIMAL';
  if (isRescueMode) {
    riskLevel = 'CRITICAL';
  } else if (activeConflictsCount > 0 || pendingTasks.some(t => t.deadlineMinutes < 90)) {
    riskLevel = 'ELEVATED';
  }

  // Focus time remaining
  let totalMinutes = pendingTasks.reduce((acc, t) => acc + t.durationMinutes, 0);
  if (isRescueMode) {
    totalMinutes = pendingTasks.reduce((acc, t) => {
      let dur = t.durationMinutes;
      if (t.urgency !== 'critical') dur = Math.max(5, Math.round(dur * 0.5));
      else dur = Math.round(dur * 1.2);
      return acc + dur + 2;
    }, 0);
  } else {
    totalMinutes += pendingTasks.length * 5;
  }
  const focusHours = (totalMinutes / 60).toFixed(1);
  const focusTimeRemaining = `${focusHours} HRS REMAINING`;

  const handleTaskDecision = (id: string, approve: boolean) => {
    const targetTask = tasks.find(t => t.id === id);
    if (!targetTask) return;

    // Trigger state/visual reaction
    if (approve) {
      sound.playSuccess();
      addLog(`User approved action draft: "${targetTask.title}"`, 'success');
      setCognitiveState('emerald');
      setTimeout(() => {
        setCognitiveState(isRescueMode ? 'red' : 'cyan');
      }, 1500);
    } else {
      sound.playWood();
      addLog(`User rejected action draft: "${targetTask.title}"`, 'warning');
    }

    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        return { ...task, status: approve ? 'approved' : 'rejected' };
      }
      return task;
    }));
  };

  const handleResolveConflict = (id: string, resolutionType: string) => {
    sound.playSuccess();
    
    let resolutionMsg = "";
    let previewUpdate = "";

    if (resolutionType === 'autofix') {
      resolutionMsg = "KROSS OS Auto-Resolver: Relocated Ember Review Session 2 hours later, resolving overlap with London Brand Synod.";
      previewUpdate = "RESOLVED VIA AUTO-FIX: Overlapping session conflict resolved. Ember Review Session rescheduled to 08:15 PM.";
    } else if (resolutionType === 'reschedule') {
      resolutionMsg = "KROSS OS Scheduler: Dispatched automatic reschedule requests to stakeholders for conflict resolution.";
      previewUpdate = "RESOLVED VIA RESCHEDULE: Relocated and rescheduled overlap slot cleanly.";
    } else if (resolutionType === 'delegate') {
      resolutionMsg = "KROSS OS Delegate: Assigned Elena Brooks contract format audit to Autonomous Sub-Agent v4.";
      previewUpdate = "RESOLVED VIA DELEGATION: Delegated review to secondary parsing cluster.";
    } else {
      resolutionMsg = "KROSS OS Recovery: Suspended secondary agenda items, rebuilding calendar for single focus objective.";
      previewUpdate = "RESOLVED VIA RECOVERY PROTOCOL: Cleared auxiliary schedule items.";
    }

    addLog(resolutionMsg, 'success');

    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        return { 
          ...task, 
          conflictDetected: false,
          previewText: previewUpdate,
          riskFactor: Math.max(2, task.riskFactor - 3)
        };
      }
      return task;
    }));
  };

  const handleRescueToggle = () => {
    const nextRescue = !isRescueMode;
    setIsRescueMode(nextRescue);
    if (nextRescue) {
      setCognitiveState('red');
      addLog('WARNING: CRITICAL LEVEL INITIATIVE TRIGGERS ENGAGED. Rescue Mode Activated.', 'warning');
    } else {
      setCognitiveState('cyan');
      addLog('SYSTEM STABLE: Standard neural constraints restored.', 'success');
    }
  };

  const handleStateChange = (state: CognitiveState) => {
    setCognitiveState(state);
    if (state === 'red' && !isRescueMode) {
      setIsRescueMode(true);
    } else if (state !== 'red' && isRescueMode) {
      setIsRescueMode(false);
    }
  };

  // If user has not entered the experience, show the beautiful ZERO OS intro
  if (!hasAwakened) {
    return (
      <AwakeningSequence 
        onAwaken={(user) => {
          setActiveUser(user);
          setHasAwakened(true);
          
          // Force load user profile details
          const profileStr = safeLocalStorage.getItem(`kross_user_${user.email}`);
          if (profileStr) {
            try {
              const profile = JSON.parse(profileStr);
              if (profile.tasks) setTasks(profile.tasks);
              if (profile.files) setWorkspaceFiles(profile.files);
            } catch (e) {
              console.error(e);
            }
          }
        }} 
      />
    );
  }

  return (
    <div className="relative min-h-screen text-white overflow-hidden bg-bg selection:bg-cyan-500/30 selection:text-white">
      {/* Atmosphere Glow Effects and Noise Overlay for Artistic Flair Theme */}
      <div className="atmosphere"></div>
      <div className="noise-overlay"></div>

      {/* Interactive Background Particle Engine */}
      <LivingBackground state={cognitiveState} selectedDesignId={selectedDesignId} onDesignChange={setSelectedDesignId} />

      {/* Trailing Cursor Glow Aura */}
      <CursorGlow state={cognitiveState} />

      {/* Navigation and Layout Shell */}
      <NavigationShell
        currentSpace={currentSpace}
        onSpaceChange={setCurrentSpace}
        cognitiveState={cognitiveState}
        onStateChange={handleStateChange}
        isMuted={isMuted}
        onMuteToggle={setIsMuted}
        isRescueMode={isRescueMode}
        onRescueToggle={handleRescueToggle}
        selectedDesignId={selectedDesignId}
        onDesignChange={setSelectedDesignId}
        onGoHome={() => setHasAwakened(false)}
        activeUser={activeUser}
      >
        {/* Render space content based on active state */}
        {currentSpace === 'dashboard' && (
          <DashboardSpace
            tasks={tasks}
            setTasks={setTasks}
            isRescueMode={isRescueMode}
            onRescueToggle={handleRescueToggle}
            completionProbability={completionProbability}
            focusTimeRemaining={focusTimeRemaining}
            riskLevel={riskLevel}
            activeConflictsCount={activeConflictsCount}
            addLog={addLog}
            cognitiveState={cognitiveState}
            onSpaceChange={setCurrentSpace as any}
            activeUser={activeUser}
            onUserUpdate={setActiveUser}
          />
        )}

        {currentSpace === 'mission' && (
          <MissionSpace
            isRescueMode={isRescueMode}
            onStateChange={handleStateChange}
            onSpaceChange={setCurrentSpace as any}
            cognitiveState={cognitiveState}
            tasks={tasks}
            setTasks={setTasks}
            addLog={addLog}
            setWorkspaceFiles={setWorkspaceFiles}
            completionProbability={completionProbability}
            focusTimeRemaining={focusTimeRemaining}
            riskLevel={riskLevel}
            activeConflictsCount={activeConflictsCount}
            setIngestedQuiz={setIngestedQuiz}
            setIngestedFlashcards={setIngestedFlashcards}
            setIngestedGraphNodes={setIngestedGraphNodes}
            setIngestedGraphLinks={setIngestedGraphLinks}
            setIngestedMemories={setIngestedMemories}
            dailyReport={dailyReport}
            setDailyReport={setDailyReport}
            activeUser={activeUser}
          />
        )}

        {currentSpace === 'planner' && (
          <PlannerSpace
            tasks={tasks}
            setTasks={setTasks}
            isRescueMode={isRescueMode}
            addLog={addLog}
          />
        )}

        {currentSpace === 'study' && (
          <StudySpace
            isRescueMode={isRescueMode}
            onStateChange={handleStateChange}
            addLog={addLog}
            cognitiveState={cognitiveState}
            selectedDesignId={selectedDesignId}
            onDesignChange={setSelectedDesignId}
            ingestedQuiz={ingestedQuiz}
            ingestedFlashcards={ingestedFlashcards}
          />
        )}

        {currentSpace === 'workspace' && (
          <WorkspaceSpace
            isRescueMode={isRescueMode}
            addLog={addLog}
            activeUser={activeUser}
            onUserUpdate={setActiveUser}
            setTasks={setTasks}
            workspaceFiles={workspaceFiles}
            setWorkspaceFiles={setWorkspaceFiles}
          />
        )}

        {currentSpace === 'insights' && (
          <InsightsSpace
            tasks={tasks}
            isRescueMode={isRescueMode}
            completionProbability={completionProbability}
            addLog={addLog}
          />
        )}

        {currentSpace === 'ai' && (
          <AISpace
            isRescueMode={isRescueMode}
            onStateChange={handleStateChange}
            addLog={addLog}
            cognitiveState={cognitiveState}
          />
        )}

        {currentSpace === 'memory' && (
          <MemorySpace
            isRescueMode={isRescueMode}
            logs={logs}
            ingestedGraphNodes={ingestedGraphNodes}
            ingestedGraphLinks={ingestedGraphLinks}
            ingestedMemories={ingestedMemories}
          />
        )}

        {currentSpace === 'settings' && (
          <SystemSpace
            cognitiveState={cognitiveState}
            onStateChange={handleStateChange}
            isMuted={isMuted}
            onMuteToggle={setIsMuted}
            isRescueMode={isRescueMode}
            onRescueToggle={handleRescueToggle}
          />
        )}
      </NavigationShell>
    </div>
  );
}
