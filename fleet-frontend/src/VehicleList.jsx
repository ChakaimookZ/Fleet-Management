import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, RotateCcw, ExternalLink, Settings2 } from 'lucide-react';

const VehicleList = () => {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState(new URLSearchParams(window.location.search).get('search') || '');
  const [status, setStatus] = useState(new URLSearchParams(window.location.search).get('status') || '');
  const [type, setType] = useState(new URLSearchParams(window.location.search).get('type') || '');

  const fetchVehicles = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/vehicles', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVehicles(res.data);
      setLoading(false);
    } catch (err) { console.error(err); setLoading(false); }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  // --- ข้อ 2.5: ฟังก์ชันตรวจสอบ Status Transition ---
  const handleStatusChange = async (vId, currentStatus, nextStatus) => {
    const validTransitions = {
      'IDLE': ['ACTIVE'],
      'ACTIVE': ['IDLE', 'MAINTENANCE'],
      'MAINTENANCE': ['IDLE']
    };

    if (!validTransitions[currentStatus]?.includes(nextStatus)) {
      const allowed = validTransitions[currentStatus]?.join(' หรือ ') || 'ไม่มี';
      alert(`❌ ผิดเงื่อนไข: จาก ${currentStatus} ไป ${nextStatus} ไม่ได้!\nสถานะที่ทำได้คือ: ${allowed}`);
      return;
    }

    if (window.confirm(`ยืนยันการเปลี่ยนสถานะเป็น ${nextStatus}?`)) {
      try {
        const token = localStorage.getItem('token');
        // หมายเหตุ: ตรงนี้ต้องมี API รองรับการ Patch Status ใน Backend
        await axios.patch(`http://localhost:5000/vehicles/${vId}/status`, 
          { status: nextStatus },
          { headers: { Authorization: `Bearer ${token}` }}
        );
        fetchVehicles(); // Refresh ข้อมูล
      } catch (err) { alert(err.response?.data?.error?.message || "เกิดข้อผิดพลาด"); }
    }
  };

  useEffect(() => {
    const filtered = vehicles.filter(v => {
      const matchSearch = v.license_plate.toLowerCase().includes(search.toLowerCase()) || 
                          v.context.brand.toLowerCase().includes(search.toLowerCase());
      const matchStatus = status === '' || v.status === status;
      const matchType = type === '' || v.type === type;
      return matchSearch && matchStatus && matchType;
    });
    setFilteredVehicles(filtered);

    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (type) params.set('type', type);
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
  }, [search, status, type, vehicles]);

  if (loading) return <div className="p-10 text-center text-white">Loading Vehicles...</div>;

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-4 top-3 text-slate-500" size={18} />
          <input 
            type="text" placeholder="Search by license plate or brand..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-12 pr-4 focus:border-blue-500 outline-none text-white transition-all"
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 outline-none text-white focus:border-blue-500" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="IDLE">IDLE</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="MAINTENANCE">MAINTENANCE</option>
        </select>
        <button onClick={() => {setSearch(''); setStatus(''); setType('');}} className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-white transition-all">
          <RotateCcw size={18} />
        </button>
      </div>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVehicles.map(v => (
          <div key={v.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 hover:border-blue-500/50 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                v.status === 'IDLE' ? 'bg-emerald-500/10 text-emerald-400' : 
                v.status === 'MAINTENANCE' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'
              }`}>{v.status}</span>
              
              {/* ปุ่มเปลี่ยนสถานะ (ข้อ 2.5) */}
              <div className="flex gap-1">
                {v.status === 'MAINTENANCE' && (
                  <button onClick={() => handleStatusChange(v.id, v.status, 'IDLE')} className="p-1 hover:bg-emerald-500/20 text-emerald-500 rounded transition-colors" title="ซ่อมเสร็จแล้ว">
                    <RotateCcw size={14} />
                  </button>
                )}
                {v.status === 'ACTIVE' && (
                  <button onClick={() => handleStatusChange(v.id, v.status, 'MAINTENANCE')} className="p-1 hover:bg-red-500/20 text-red-500 rounded transition-colors" title="ส่งซ่อม">
                    <Settings2 size={14} />
                  </button>
                )}
              </div>
            </div>
            <h4 className="text-2xl font-bold text-white mb-1">{v.license_plate}</h4>
            <p className="text-slate-400 text-sm mb-6">{v.context.brand} {v.context.model}</p>
            <div className="space-y-3">
              <div className="flex justify-between text-xs"><span className="text-slate-500">Mileage</span><span className="text-white font-bold">{v.context.mileage_km.toLocaleString()} km</span></div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500" style={{ width: `${Math.min((v.context.mileage_km / v.context.next_service_km) * 100, 100)}%` }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VehicleList;