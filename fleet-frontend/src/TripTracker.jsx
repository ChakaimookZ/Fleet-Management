import { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, CheckCircle2, Clock, Loader2, Flag, ArrowRight } from 'lucide-react';

const TripTracker = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- ดึงข้อมูล Trip จริงจาก Backend ---
  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/trips/active', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrips(res.data ? [res.data] : []); 
      setLoading(false);
    } catch (err) { 
      console.error("Fetch Error:", err);
      setLoading(false);
    }
  };

  useEffect(() => { fetchTrips(); }, []);

  // --- ข้อ 3.4: Optimistic Update + Random Fail 30% ---
  const updateCheckpointStatus = async (tripId, cpId, currentStatus) => {
    const nextStatus = currentStatus === 'PENDING' ? 'ARRIVED' : 'DEPARTED';
    const oldTrips = [...trips];

    setTrips(prev => prev.map(t => ({
      ...t,
      checkpoints: t.checkpoints.map(cp => 
        cp.id === cpId ? { ...cp, status: nextStatus, isUpdating: true } : cp
      )
    })));

    try {
      const delay = Math.random() * 500 + 300;
      await new Promise(res => setTimeout(res, delay));

      if (Math.random() < 0.3) {
        throw new Error("ระบบขัดข้องชั่วคราว (Simulated 30% Fail)");
      }

      const token = localStorage.getItem('token');
      await axios.patch(`http://localhost:5000/checkpoints/${cpId}/status`, 
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setTrips(prev => prev.map(t => ({
        ...t,
        checkpoints: t.checkpoints.map(cp => cp.id === cpId ? { ...cp, isUpdating: false } : cp)
      })));

    } catch (err) {
      setTrips(oldTrips);
      alert(`❌ Update Failed: ${err.message}\nสถานะถูกย้อนกลับเพื่อให้คุณลองใหม่อีกครั้ง`);
    }
  };

  // --- ข้อ 3.1 & 2.2: ฟังก์ชันปิดงาน Trip ---
  const handleCompleteTrip = async (tripId) => {
    const distance = prompt("🏁 กรุณาระบุระยะทางรวมที่วิ่งจริงในทริปนี้ (กิโลเมตร):");
    
    if (distance === null) return; // กดยกเลิก
    if (!distance || isNaN(distance) || Number(distance) <= 0) {
      alert("❌ กรุณาระบุระยะทางเป็นตัวเลขที่มากกว่า 0");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.patch(`http://localhost:5000/trips/${tripId}/complete`, 
        { distance_km: Number(distance) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert("🏆 จบงานสำเร็จ!\n- เลขไมล์รถได้รับการอัปเดต\n- ระบบตรวจสอบสถานะการซ่อมบำรุงเรียบร้อย");
      fetchTrips(); // รีโหลดเพื่อลบ Trip ที่จบแล้วออก
    } catch (err) {
      alert(err.response?.data?.error?.message || "ไม่สามารถปิดงานได้");
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="animate-spin text-blue-500" size={40}/>
      <p className="text-slate-500 font-medium">กำลังโหลดข้อมูลการติดตามทริป...</p>
    </div>
  );

  if (trips.length === 0) return (
    <div className="text-center p-20 bg-slate-900/50 border border-slate-800 rounded-3xl">
      <p className="text-slate-500 italic">ไม่พบทริปที่กำลังดำเนินการในขณะนี้</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {trips.map(trip => (
        <div key={trip.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl overflow-hidden relative">
          
          <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-widest">
                  Live Tracking
                </span>
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
              </div>
              <h3 className="text-3xl font-bold text-white">
                {trip.license_plate} 
                <span className="text-slate-500 text-xl font-normal ml-3">| {trip.driver_name}</span>
              </h3>
              <p className="text-slate-400 mt-2 flex items-center gap-2">
                <MapPin size={16} className="text-blue-500"/> 
                {trip.origin} <ArrowRight size={14} className="text-slate-600"/> {trip.destination}
              </p>
            </div>
            
            {/* ปุ่มปิดงาน (Complete Trip) */}
            <button 
              onClick={() => handleCompleteTrip(trip.id)}
              className="group flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
            >
              <Flag size={18} className="group-hover:rotate-12 transition-transform"/> 
              Finish Trip & Close Job
            </button>
          </div>

          <div className="relative flex justify-between items-center py-12 px-10">
            <div className="absolute top-[55px] left-20 right-20 h-1 bg-slate-800 -z-0"></div>
            
            {trip.checkpoints && trip.checkpoints.map((cp, idx) => {
              const isLocked = idx > 0 && trip.checkpoints[idx - 1].status !== 'DEPARTED';
              
              return (
                <div key={cp.id} className="relative z-10 flex flex-col items-center">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center border-4 transition-all duration-700 ${
                    cp.status === 'DEPARTED' ? 'bg-blue-600 border-blue-900 shadow-[0_0_20px_rgba(37,99,235,0.4)]' :
                    cp.status === 'ARRIVED' ? 'bg-amber-500 border-amber-900 animate-pulse' :
                    'bg-slate-800 border-slate-700'
                  }`}>
                    {cp.status === 'DEPARTED' ? 
                      <CheckCircle2 size={24} className="text-white"/> : 
                      <Clock size={24} className={cp.status === 'ARRIVED' ? 'text-white' : 'text-slate-500'}/>
                    }
                  </div>

                  <div className="mt-6 text-center w-36">
                    <p className="font-bold text-sm text-white truncate px-2">{cp.location_name}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold mt-1 tracking-widest">{cp.purpose}</p>
                    
                    {cp.status !== 'DEPARTED' && (
                      <button 
                        onClick={() => updateCheckpointStatus(trip.id, cp.id, cp.status)}
                        disabled={cp.isUpdating || isLocked}
                        className={`mt-4 w-full py-2.5 text-[10px] font-bold rounded-xl transition-all border ${
                          cp.isUpdating ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed' :
                          isLocked ? 'bg-slate-900/50 border-slate-800 text-slate-700 cursor-not-allowed opacity-50' :
                          'bg-slate-800 hover:bg-white hover:text-slate-900 border-slate-700'
                        }`}
                      >
                        {cp.isUpdating ? 'Syncing...' : isLocked ? 'Wait for Prev' : cp.status === 'PENDING' ? 'Arrive Here' : 'Depart Now'}
                      </button>
                    )}
                    {cp.status === 'DEPARTED' && (
                      <div className="mt-4 text-[10px] text-emerald-500 font-bold flex items-center justify-center gap-1 uppercase">
                         Completed
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800/50 flex items-center gap-2 text-slate-500 text-[11px] italic">
            <CheckCircle2 size={14}/> 
            <span>สถานะจะอัปเดตแบบเรียลไทม์ พร้อมระบบสำรองข้อมูลเมื่อการเชื่อมต่อขัดข้อง</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TripTracker;