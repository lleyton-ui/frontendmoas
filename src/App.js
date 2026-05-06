import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';

function App() {
  // State management with safety initializations
  const [schedule, setSchedule] = useState([]);
  const [scheduleMap, setScheduleMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [lastSubmission, setLastSubmission] = useState(null);

  const [task, setTask] = useState({
    name: '',
    time: '5:00 AM',
    position: 'Thurifer'
  });

  const timeSlots = [
    "5:00 AM", "6:30 AM", "8:00 AM", 
    "8:00 AM (Pontifical)", "9:30 AM", 
    "4:00 PM", "5:30 PM", "7:00 PM"
  ];

  const standardPositions = [
    "Thurifer", "Boat Bearer", "Cross",
    "Candle 1-A", "Candle 1-B", "Candle 2-A", "Candle 2-B",
    "Chimes", "Sanctus Bell",
    "Server 1", "Server 2", "Server 3", "Server 4", "MC"
  ];

  const pontificalPositions = [
    "Thurifer", "Boat Bearer", "Cross",
    "Candle 1-A", "Candle 1-B", "Candle 2-A", "Candle 2-B", "Candle 3-A", "Candle 3-B",
    "Chimes", "Sanctus Bell",
    "Server 1", "Server 2", "Server 3", "Server 4",
    "MC", "Mitre", "Baculo/Crozier"
  ];

  const API_URL = 'https://sunday-mass-backend.onrender.com/api/schedule';

  const getRolesForTime = (time) =>
    time.includes("Pontifical") ? pontificalPositions : standardPositions;

  const formatRole = (role) => role.replace(/-A|-B/g, '');

  const buildScheduleMap = (data) => {
    const map = {};
    if (Array.isArray(data)) {
      data.forEach(item => {
        map[`${item.time}-${item.position}`] = item;
      });
    }
    return map;
  };

  const getSchedule = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      const data = Array.isArray(res.data) ? res.data : [];
      setSchedule(data);
      setScheduleMap(buildScheduleMap(data));
    } catch (err) {
      console.error("Fetch error:", err);
      setMessage("⚠️ Sync failed. Check connection.");
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    getSchedule();
  }, [getSchedule]);

  const availablePositions = useMemo(() => {
    const roles = getRolesForTime(task.time);
    const taken = (schedule || [])
      .filter(item => item.time === task.time)
      .map(item => item.position);

    return roles.filter(r => !taken.includes(r));
  }, [task.time, schedule]);

  useEffect(() => {
    if (availablePositions.length > 0 && !availablePositions.includes(task.position)) {
      setTask(prev => ({ ...prev, position: availablePositions[0] }));
    }
  }, [task.time, availablePositions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    const cleanName = task.name.trim().replace(/\s+/g, ' ');

    if (cleanName.length < 2) {
      return setMessage("⚠️ Name too short.");
    }

    try {
      setSubmitting(true);
      const res = await axios.get(API_URL);
      const latest = Array.isArray(res.data) ? res.data : [];

      // Logic check using strict equality
      if (latest.some(item => item.time === task.time && item.position === task.position)) {
        setSubmitting(false);
        return setMessage("❌ Position already taken.");
      }

      await axios.post(API_URL, {
        title: cleanName,
        time: task.time,
        position: task.position
      });

      setLastSubmission({ name: cleanName, time: task.time, position: task.position });
      setTask({ ...task, name: '' });
      setShowModal(true);
      getSchedule();
    } catch (err) {
      setMessage("⚠️ Deployment failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] p-4 md:p-10 text-slate-300 font-sans selection:bg-cyan-500/30 overflow-x-hidden">
      
      {/* SUCCESS MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-slate-900 border-2 border-cyan-500 rounded-[2rem] p-6 md:p-8 max-w-sm w-full shadow-[0_0_50px_rgba(6,182,212,0.3)] animate-in fade-in zoom-in duration-300">
            <div className="text-center">
              <div className="w-14 h-14 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-500">
                <span className="text-2xl">✅</span>
              </div>
              <h2 className="text-xl md:text-2xl font-black text-white mb-2 uppercase tracking-tighter">Schedule Confirmed</h2>
              <div className="bg-slate-950 p-4 rounded-2xl mb-6 border border-slate-800 text-left">
                <p className="text-cyan-400 font-bold text-base md:text-lg truncate">{lastSubmission?.name}</p>
                <div className="h-px bg-slate-800 my-2"></div>
                <p className="text-slate-400 text-[10px] uppercase tracking-widest leading-tight">
                   Position: <span className="text-white">{lastSubmission?.position}</span> <br/> 
                   Time: <span className="text-white">{lastSubmission?.time}</span>
                </p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 rounded-2xl transition-all uppercase tracking-widest text-[10px] active:scale-95"
              >
                Close Deployment Feed
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full">
        <header className="mb-8 md:mb-12 flex flex-col items-center text-center">
          <div className="inline-block px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-[10px] font-bold tracking-[0.2em] uppercase mb-4">
            System Online • 2026 Deployment
          </div>
          <h1 className="text-3xl md:text-6xl font-black text-white tracking-tighter mb-2 leading-none">
            MOAS <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent underline decoration-cyan-500/20">SCHEDULE SYSTEM</span>
          </h1>
          <p className="text-slate-500 text-xs md:text-sm font-medium tracking-wide uppercase">Liturgical Server Deployment Interface</p>
        </header>

        <div className="grid lg:grid-cols-12 gap-6 md:gap-10 items-start">
          
          {/* REGISTRATION FORM - TOP ON MOBILE */}
          <div className="lg:col-span-4 lg:sticky lg:top-10 order-1">
            <div className="bg-slate-900/50 backdrop-blur-xl p-6 md:p-8 rounded-[2rem] border border-slate-800 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse shadow-[0_0_8px_cyan]"></div>
                <h2 className="text-white font-black uppercase tracking-widest text-[10px] md:text-sm">Register Assignment</h2>
              </div>

              {message && !showModal && (
                <div className="mb-6 p-4 rounded-xl border text-[10px] font-bold bg-red-500/10 border-red-500/50 text-red-400">
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase ml-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter name"
                    className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder:text-slate-700 focus:outline-none focus:border-cyan-500 text-sm"
                    value={task.name}
                    onChange={(e) => setTask({ ...task, name: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase ml-1">Mass Time</label>
                  <select
                    className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 text-sm cursor-pointer"
                    value={task.time}
                    onChange={(e) => setTask({ ...task, time: e.target.value })}
                  >
                    {timeSlots.map(t => <option key={t} className="bg-slate-900">{t}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase ml-1">Position</label>
                  <select
                    className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 text-sm cursor-pointer disabled:opacity-40"
                    value={task.position}
                    onChange={(e) => setTask({ ...task, position: e.target.value })}
                    disabled={availablePositions.length === 0}
                  >
                    {availablePositions.length > 0 ? (
                      availablePositions.map(p => (
                        <option key={p} value={p} className="bg-slate-900">{formatRole(p)}</option>
                      ))
                    ) : (
                      <option>System: Fully Booked</option>
                    )}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting || availablePositions.length === 0}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 p-4 rounded-xl font-black text-white text-[10px] tracking-widest transition-all active:scale-95 disabled:opacity-20 uppercase"
                >
                  {submitting ? "ENCRYPTING..." : "Confirm Deployment"}
                </button>
              </form>
            </div>
          </div>

          {/* SCHEDULE FEED */}
          <div className="lg:col-span-8 order-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {loading ? (
                <div className="col-span-full flex flex-col items-center py-20">
                  <div className="w-8 h-8 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
                  <p className="mt-4 text-slate-500 font-bold text-[10px] tracking-widest animate-pulse uppercase">Syncing Database...</p>
                </div>
              ) : (
                timeSlots.map(slot => {
                  const roles = getRolesForTime(slot);
                  const isHighMass = slot.includes("Pontifical");

                  return (
                    <div 
                      key={slot} 
                      className={`p-6 rounded-[2rem] border transition-all duration-500 ${
                        isHighMass 
                        ? 'bg-amber-900/10 border-amber-500/30 shadow-[0_0_40px_rgba(245,158,11,0.05)]' 
                        : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h3 className={`text-lg font-black ${isHighMass ? 'text-amber-400' : 'text-white'}`}>
                            {slot.split(' (')[0]}
                          </h3>
                          {isHighMass && (
                            <span className="text-[9px] font-bold text-amber-500 tracking-tighter uppercase block">Pontifical High Mass</span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {roles.map(role => {
                          const assignment = scheduleMap[`${slot}-${role}`];
                          return (
                            <div key={role} className="flex justify-between items-center text-[10px] md:text-xs">
                              <span className="text-slate-500 font-medium">{formatRole(role)}</span>
                              <div className={`h-[1px] flex-grow mx-3 border-t border-dotted ${isHighMass ? 'border-amber-500/10' : 'border-slate-800'}`}></div>
                              <span className={`font-bold max-w-[120px] truncate ${assignment ? (isHighMass ? 'text-amber-400' : 'text-cyan-400') : 'text-slate-700 italic'}`}>
                                {assignment ? assignment.title : "EMPTY"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <footer className="mt-20 py-8 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-4 text-[9px] md:text-[11px] font-bold tracking-widest text-slate-500 uppercase">
          <p>© 2026 MINISTRY OF ALTAR SERVER • LIVE DATA FEED</p>
          <p>Made by <span className="text-white hover:text-cyan-400 cursor-pointer">Bro. Lleyton Yabut🧡😁</span></p>
        </footer>
      </div>
    </div>
  );
}

export default App;