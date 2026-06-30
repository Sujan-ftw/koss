const fs = require('fs');
let code = fs.readFileSync('src/views/DashboardSpace.tsx', 'utf-8');

const returnStartStr = `  return (`;

const returnStartIndex = code.indexOf(returnStartStr);

if (returnStartIndex === -1) {
    console.error("Could not find start string");
    process.exit(1);
}

const newReturnBlock = `  return (
    <div className="w-full text-white flex flex-col font-sans select-none pb-20 max-w-5xl mx-auto px-4 md:px-8">
      
      {/* REAL-TIME CLOCK & PROFILE WIDGET */}
      <div className="flex justify-between items-center mt-4 mb-16">
        <div className="flex items-center gap-4">
          <div className="flex flex-col text-left">
            <span className="text-xl font-medium text-zinc-300 tracking-tight">{personalization.formattedTime}</span>
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{personalization.formattedDate}</span>
          </div>
        </div>

        <div className="group relative cursor-pointer">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-white/10 group-hover:scale-105 transition-all duration-300">
            {personalization.photoURL ? (
              <img src={personalization.photoURL} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-zinc-300 font-medium text-sm">
                {personalization.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          
          {/* Tooltip profile menu */}
          <div className="absolute top-full right-0 mt-3 w-48 bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300 z-50">
            <div className="p-2 border-b border-white/5 mb-2 text-left">
              <div className="text-sm font-medium text-white truncate">{personalization.fullName || personalization.name}</div>
              <div className="text-[10px] text-zinc-500 truncate">{activeUser?.email || (personalization.isGuest ? 'Offline Mode' : '')}</div>
            </div>
            <button onClick={() => { sound.playGlass(); onSpaceChange('settings'); }} className="w-full text-left px-2 py-1.5 text-xs text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2">
              <User className="w-3.5 h-3.5" /> Profile
            </button>
            <button onClick={() => {
              if (onUserUpdate) {
                const guestUser = { email: 'guest.operator@kross.os', username: 'Guest', firstName: 'Guest', fullName: 'Guest Operator', photoURL: '', isGuest: true };
                onUserUpdate(guestUser);
                localStorage.setItem('kross_active_user', JSON.stringify(guestUser));
              }
            }} className="w-full text-left px-2 py-1.5 text-xs text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors flex items-center gap-2 mt-1">
              <X className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: WELCOME */}
      <div className="flex flex-col gap-4 mb-16 text-left relative">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900/50 border border-white/5 text-[9px] font-sans">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/80" />
            <span className="text-zinc-400 uppercase tracking-widest font-medium">
              {personalization.isGuest ? 'Offline Mode' : 'Workspace Synced'}
            </span>
          </div>
        </div>
        
        <motion.div 
          key={personalization.greeting}
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.1 }
            }
          }}
          className="flex flex-wrap items-baseline gap-x-3 text-4xl md:text-5xl lg:text-6xl tracking-tight"
        >
          <motion.h1 
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
            }}
            className="font-medium text-zinc-400"
          >
            Welcome,
          </motion.h1>
          <motion.span 
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
            }}
            className="font-medium text-white"
          >
            {personalization.name}
          </motion.span>
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="h-8 w-8 rounded-full border-2 border-zinc-800 border-t-zinc-400 animate-spin" />
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            exit="hidden"
            className="flex flex-col gap-8 lg:gap-12"
          >
            
            {/* SECTION 2: NEXT BEST ACTION (HERO CARD) */}
            <motion.div variants={itemVariants} className="w-full">
              <div className="p-8 md:p-10 rounded-[2rem] bg-zinc-900/40 border border-white/5 relative overflow-hidden group hover:bg-zinc-900/60 transition-colors duration-500">
                <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 pointer-events-none transition-opacity duration-700">
                   <Sparkles className="w-48 h-48 text-zinc-100 transform rotate-12" />
                </div>
                
                <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-10">
                  <div className="space-y-6 flex-1 text-left">
                    <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                      <Zap className="h-3 w-3" /> Next Best Action
                    </span>
                    
                    <div className="space-y-3">
                      <h2 className="text-2xl sm:text-3xl font-medium text-white leading-tight max-w-xl">
                        {nowTask ? \`Review "\${nowTask.title}"\` : "Synthesize pending Chemistry Flashcards"}
                      </h2>
                      <p className="text-zinc-400 text-sm leading-relaxed max-w-lg">
                        AI Recommendation: Pre-allocated peak energy slot matching. Completing this now will keep you perfectly on track for today's goals.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium pt-2">
                      <div className="px-3 py-1.5 rounded-lg bg-zinc-800/50 text-zinc-300">
                        Mission: <span className="text-white ml-1">DBMS Normalization</span>
                      </div>
                      <div className="px-3 py-1.5 rounded-lg bg-zinc-800/50 text-zinc-300">
                        Est. Time: <span className="text-white ml-1">30 mins</span>
                      </div>
                      <div className="px-3 py-1.5 rounded-lg bg-zinc-800/50 text-zinc-300">
                        Risk: <span className="text-emerald-400 ml-1">Low</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0 w-full md:w-[200px]">
                    <button 
                      onClick={() => {
                        sound.playSuccess();
                        if (nowTask) {
                          startFocusSession(nowTask.durationMinutes || 25);
                        } else {
                          startFocusSession(25);
                        }
                      }}
                      className="w-full py-3.5 rounded-xl bg-white text-zinc-950 text-sm font-semibold hover:bg-zinc-200 transition-colors flex justify-center items-center gap-2 cursor-pointer"
                    >
                      <Play className="h-4 w-4" fill="currentColor" /> Start Now
                    </button>
                    <button 
                      onClick={() => { sound.playGlass(); onSpaceChange('mission'); }}
                      className="w-full py-3.5 rounded-xl bg-transparent hover:bg-white/5 text-zinc-300 text-sm font-medium border border-white/10 transition-colors flex justify-center items-center cursor-pointer"
                    >
                      Open Mission
                    </button>
                    <button 
                      onClick={() => { sound.playGlass(); onSpaceChange('ai'); }}
                      className="w-full py-3.5 rounded-xl bg-transparent hover:bg-white/5 text-zinc-400 text-sm font-medium transition-colors flex justify-center items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Ask AI
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* SECTION 3: KPI CARDS (3 ONLY) */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-3xl bg-zinc-900/30 border border-white/5 text-left flex flex-col justify-between hover:bg-zinc-900/50 transition-colors h-[180px]">
                <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 mb-4">
                  <Activity className="h-3.5 w-3.5" /> Mission Health
                </span>
                <p className="text-[15px] text-white leading-relaxed font-medium">
                  Your current workload is balanced.
                </p>
                <div className="mt-8 flex items-center gap-2 text-xs text-zinc-400">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500/80" />
                  Stable Trajectory
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-zinc-900/30 border border-white/5 text-left flex flex-col justify-between hover:bg-zinc-900/50 transition-colors h-[180px]">
                <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 mb-4">
                  <Target className="h-3.5 w-3.5" /> Today's Focus
                </span>
                <p className="text-[15px] text-white leading-relaxed font-medium">
                  Complete 2 critical assignments and review 1 module.
                </p>
                <div className="mt-8 flex items-center gap-2 text-xs text-zinc-400">
                  <div className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
                  AI Optimized
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-zinc-900/30 border border-white/5 text-left flex flex-col justify-between hover:bg-zinc-900/50 transition-colors h-[180px]">
                <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 mb-4">
                  <Timer className="h-3.5 w-3.5" /> Upcoming Deadline
                </span>
                <p className="text-[15px] text-white leading-relaxed font-medium">
                  DBMS Normalization Quiz
                </p>
                <div className="mt-8 flex items-center gap-2 text-xs text-zinc-400">
                  <div className="h-1.5 w-1.5 rounded-full bg-amber-500/80 animate-pulse" />
                  Due Today, 2:00 PM
                </div>
              </div>
            </motion.div>

            {/* SECTION 4 & 5: TIMELINE & QUICK ACTIONS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* SECTION 4: TIMELINE */}
              <motion.div variants={itemVariants} className="lg:col-span-2">
                <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900/30 border border-white/5 text-left h-full flex flex-col hover:bg-zinc-900/50 transition-colors">
                  <div className="flex justify-between items-center mb-8">
                    <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" /> Today's Timeline
                    </span>
                    <button 
                      onClick={() => { sound.playGlass(); onSpaceChange('planner'); }}
                      className="text-[10px] text-zinc-500 hover:text-white transition-colors tracking-widest uppercase cursor-pointer"
                    >
                      Expand
                    </button>
                  </div>

                  <div className="space-y-5 flex-1">
                    {pendingTasks.slice(0, 5).map((task, i) => (
                      <div key={task.id} className="flex items-start gap-4 group cursor-pointer">
                        <div className="flex flex-col items-center mt-1.5">
                          <div className={\`w-1.5 h-1.5 rounded-full \${i === 0 ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] animate-pulse' : 'bg-zinc-700 group-hover:bg-zinc-500 transition-colors'}\`} />
                          {i !== pendingTasks.slice(0, 5).length - 1 && (
                            <div className="w-px h-8 bg-white/5 my-2 group-hover:bg-white/10 transition-colors" />
                          )}
                        </div>
                        <div className="flex-1 pb-3 group-last:pb-0 min-w-0">
                          <h4 className={\`text-sm truncate transition-colors \${i === 0 ? 'text-white font-medium' : 'text-zinc-400 group-hover:text-zinc-200'}\`}>
                            {task.title}
                          </h4>
                          <span className="text-[11px] text-zinc-600 mt-1 block">
                            {task.durationMinutes || 25} mins
                          </span>
                        </div>
                      </div>
                    ))}
                    {pendingTasks.length === 0 && (
                      <div className="py-12 text-center text-zinc-500 text-sm">
                        No scheduled items remaining for today.
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* SECTION 5: QUICK ACTIONS */}
              <motion.div variants={itemVariants} className="lg:col-span-1">
                <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900/30 border border-white/5 text-left h-full flex flex-col hover:bg-zinc-900/50 transition-colors">
                  <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 mb-8">
                    <Command className="h-3.5 w-3.5" /> Quick Actions
                  </span>
                  
                  <div className="flex flex-col gap-2 flex-1">
                    <button 
                      onClick={() => { sound.playGlass(); onSpaceChange('planner'); }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-transparent hover:border-white/5 transition-all text-left group cursor-pointer"
                    >
                      <div className="text-zinc-500 group-hover:text-white transition-colors">
                        <Calendar className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium text-zinc-400 group-hover:text-white transition-colors">Open Planner</span>
                    </button>

                    <button 
                      onClick={() => { sound.playGlass(); onSpaceChange('study'); }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-transparent hover:border-white/5 transition-all text-left group cursor-pointer"
                    >
                      <div className="text-zinc-500 group-hover:text-white transition-colors">
                        <UploadCloud className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium text-zinc-400 group-hover:text-white transition-colors">Upload File</span>
                    </button>

                    <button 
                      onClick={() => { sound.playGlass(); onSpaceChange('mission'); }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-transparent hover:border-white/5 transition-all text-left group cursor-pointer"
                    >
                      <div className="text-zinc-500 group-hover:text-white transition-colors">
                        <Plus className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium text-zinc-400 group-hover:text-white transition-colors">Capture Note</span>
                    </button>

                    <button 
                      onClick={() => { sound.playGlass(); startFocusSession(25); }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-transparent hover:border-white/5 transition-all text-left group cursor-pointer"
                    >
                      <div className="text-zinc-500 group-hover:text-white transition-colors">
                        <Focus className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium text-zinc-400 group-hover:text-white transition-colors">Start Focus</span>
                    </button>

                    <button 
                      onClick={() => { sound.playGlass(); onSpaceChange('ai'); }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-transparent hover:border-white/5 transition-all text-left group cursor-pointer"
                    >
                      <div className="text-zinc-500 group-hover:text-white transition-colors">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium text-zinc-400 group-hover:text-white transition-colors">Open AI</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardSpace;
`;

code = code.substring(0, returnStartIndex) + newReturnBlock;
fs.writeFileSync('src/views/DashboardSpace.tsx', code);
console.log('Successfully replaced dashboard rendering logic.');
