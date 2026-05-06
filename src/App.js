import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [schedule, setSchedule] = useState([]);
  const [task, setTask] = useState({ name: '', time: '5:00 AM', position: 'Thurifer' });

  const timeSlots = ["5:00 AM", "6:30 AM", "9:00 AM", "4:00 PM", "5:30 PM", "7:00 PM"];
  const positions = ["Thurifer", "Boat", "Cross", "Candle", "Bell Bearer", "Server"];

  const getSchedule = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/schedule');
      setSchedule(res.data);
    } catch (err) {
      console.error("Error loading schedule:", err);
    }
  };

  useEffect(() => { getSchedule(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/schedule', {
        title: task.name,
        time: task.time,
        position: task.position
      });
      setTask({ ...task, name: '' }); 
      getSchedule(); 
      alert("Successfully added to the list!");
    } catch (err) {
      alert("Error adding to list. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans flex flex-col items-center">
      <div className="max-w-2xl w-full flex-grow">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-blue-900 uppercase tracking-wide">Sunday Mass Schedule</h1>
          <p className="text-blue-600 font-medium italic">Member Submission Portal</p>
        </header>

        {/* Entry Form */}
        <div className="bg-white p-6 rounded-xl shadow-lg mb-10 border-t-8 border-blue-900">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
              <input 
                type="text" 
                className="w-full p-3 border-2 border-gray-100 rounded-lg focus:border-blue-500 outline-none transition"
                placeholder="Enter your name"
                value={task.name} 
                onChange={(e) => setTask({...task, name: e.target.value})} 
                required 
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Your Position</label>
                <select 
                  className="w-full p-3 border-2 border-gray-100 rounded-lg bg-white outline-none focus:border-blue-500"
                  value={task.position} 
                  onChange={(e) => setTask({...task, position: e.target.value})}
                >
                  {positions.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Mass Time</label>
                <select 
                  className="w-full p-3 border-2 border-gray-100 rounded-lg bg-white outline-none focus:border-blue-500"
                  value={task.time} 
                  onChange={(e) => setTask({...task, time: e.target.value})}
                >
                  {timeSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full bg-blue-900 hover:bg-blue-800 text-white font-black py-3 rounded-lg shadow-md transition transform active:scale-95"
            >
              SUBMIT MY NAME
            </button>
          </form>
        </div>

        {/* Schedule Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest border-b">
              <tr>
                <th className="p-4">Time</th>
                <th className="p-4">Name</th>
                <th className="p-4 text-right">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {schedule.map((item) => (
                <tr key={item._id} className="hover:bg-blue-50/50 transition">
                  <td className="p-4 font-bold text-blue-900">{item.time}</td>
                  <td className="p-4 text-gray-700 font-medium">{item.title}</td>
                  <td className="p-4 text-right">
                    <span className="bg-blue-900 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase">
                      {item.position}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {schedule.length === 0 && (
            <div className="p-10 text-center text-gray-400 italic">No assignments yet. Be the first!</div>
          )}
        </div>
      </div>

      <footer className="mt-12 text-center pb-8">
        <p className="text-gray-300 text-xs font-medium tracking-tighter">
          - made by lley ;)
        </p>
      </footer>
    </div>
  );
}

export default App;