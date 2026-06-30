const fs = require('fs');
let code = fs.readFileSync('src/views/DashboardSpace.tsx', 'utf-8');

const startStr = `            {/* COLUMN 3: LONG TERM TARGETS & AI SAVED METRICS */}`;
const endStr = `      {/* EXPANDED MODAL OVERLAY */}`;

const startIndex = code.indexOf(startStr);
const endIndex = code.indexOf(endStr);

if (startIndex === -1 || endIndex === -1) {
    console.error("Could not find start or end string", {startIndex, endIndex});
    process.exit(1);
}

const replacement = `            {/* COLUMN 3: SUMMARY & QUICK ACTIONS */}
            <div className="space-y-[32px] flex flex-col justify-start">
              
              {/* SECTION 12: AI DAILY SUMMARY */}
              <motion.div variants={itemVariants} className="h-full max-h-[260px]">
                <GlassSurface intensity="dark" className="p-5 rounded-3xl border border-white/5 text-left h-full flex flex-col">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest block mb-3 border-b border-white/5 pb-2">
                    <Sparkles className="h-4 w-4 inline-block mr-1" /> AI DAILY SUMMARY
                  </span>
                  <div className="space-y-3 overflow-y-auto pr-1 text-[11px] font-mono leading-relaxed flex-1 scrollbar-none">
                    {recentAiActivity.map(act => (
                      <div key={act.id} className="flex flex-col gap-1 pb-2 border-b border-white/5 last:border-0">
                        <div className="flex justify-between items-center">
                          <span className="text-purple-400 font-bold uppercase text-[9px]">[{act.type}]</span>
                          <span className="text-zinc-600 text-[9px]">{act.time}</span>
                        </div>
                        <span className="text-zinc-300">{act.desc}</span>
                      </div>
                    ))}
                  </div>
                </GlassSurface>
              </motion.div>

              {/* QUICK ACTIONS */}
              <motion.div variants={itemVariants} className="h-full max-h-[460px]">
                <GlassSurface intensity="dark" className="p-5 rounded-3xl border border-white/5 text-left h-full flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                        <CheckSquare className="h-4 w-4 text-cyan-400" />
                        Quick Actions
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500">{completedTasksCount}/{totalTasksCount} APPROVED</span>
                    </div>

                    {/* List items */}
                    <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1 scrollbar-none">
                      {tasks.map(task => {
                        const isApproved = task.status === 'approved';
                        return (
                          <div 
                            key={task.id}
                            onClick={() => {
                              sound.playGlass();
                              setTasks(prev => prev.map(t => {
                                if (t.id === task.id) {
                                  const nextState = t.status === 'approved' ? 'pending' : 'approved';
                                  addLog(\`Task: "\${t.title}" status changed to \${nextState}.\`, nextState === 'approved' ? 'success' : 'info');
                                  return { ...t, status: nextState };
                                }
                                return t;
                              }));
                            }}
                            className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all cursor-pointer group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={\`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 transition-all \${
                                isApproved ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' : 'border-zinc-700 group-hover:border-zinc-500'
                              }\`}>
                                {isApproved && <Check className="h-3 w-3" />}
                              </div>
                              <span className={\`text-xs truncate transition-all \${isApproved ? 'text-zinc-500 line-through font-light' : 'text-zinc-200 font-medium'}\`}>
                                {task.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className={\`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded border \${
                                task.urgency === 'critical' ? 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse' : 'bg-zinc-800 text-zinc-500 border-zinc-700'
                              }\`}>
                                {task.urgency || "NORMAL"}
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {tasks.length === 0 && (
                        <div className="py-12 text-center text-zinc-500 text-xs italic">
                          No active tasks in synchronization pipeline. Start a new mission to sync targets.
                        </div>
                      )}
                    </div>
                  </div>

                  <form onSubmit={handleQuickCapture} className="pt-4 border-t border-white/5 flex gap-2.5 mt-4">
                    <input
                      type="text"
                      placeholder="Quick capture idea, study task, or target deadline..."
                      value={quickTaskText}
                      onChange={(e) => setQuickTaskText(e.target.value)}
                      className="bg-white/[0.01] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400/35 flex-1 transition-all"
                    />
                    <button
                      type="submit"
                      className="px-4.5 rounded-xl bg-cyan-500/15 border border-cyan-500/20 hover:bg-cyan-500/25 text-cyan-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <Plus className="h-4 w-4" /> Capture
                    </button>
                  </form>
                </GlassSurface>
              </motion.div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

`;

code = code.substring(0, startIndex) + replacement + code.substring(endIndex);
fs.writeFileSync('src/views/DashboardSpace.tsx', code);
console.log('Successfully replaced column 3 and removed bottom block.');
