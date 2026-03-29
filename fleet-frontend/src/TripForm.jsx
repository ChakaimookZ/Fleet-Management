import { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, MapPin, ArrowRight, ArrowLeft, Plus, Trash2, Package, CheckCircle2 } from 'lucide-react';

const TripForm = () => {
  const [step, setStep] = useState(1);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  
  // Data State ตามโครงสร้างข้อ 3.3
  const [formData, setFormData] = useState({
    vehicle_id: '',
    driver_id: '',
    origin: '',
    destination: '',
    cargo_type: 'GENERAL',
    checkpoints: [{ id: Date.now(), location_name: '', purpose: 'DELIVERY' }]
  });

  useEffect(() => {
    const loadData = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      try {
        const [vRes, dRes] = await Promise.all([
          axios.get('http://localhost:5000/vehicles', config),
          axios.get('http://localhost:5000/drivers', config)
        ]);
        setVehicles(vRes.data);
        setDrivers(dRes.data);
      } catch (err) { console.error("โหลดข้อมูลล้มเหลว:", err); }
    };
    loadData();
  }, []);

  // ฟังก์ชันจัดการ Checkpoints
  const addCheckpoint = () => {
    setFormData({
      ...formData,
      checkpoints: [...formData.checkpoints, { id: Date.now(), location_name: '', purpose: 'DELIVERY' }]
    });
  };

  const removeCheckpoint = (id) => {
    if (formData.checkpoints.length > 1) {
      setFormData({
        ...formData,
        checkpoints: formData.checkpoints.filter(cp => cp.id !== id)
      });
    }
  };

  const updateCheckpoint = (id, field, value) => {
    const newCheckpoints = formData.checkpoints.map(cp => 
      cp.id === id ? { ...cp, [field]: value } : cp
    );
    setFormData({ ...formData, checkpoints: newCheckpoints });
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/trips', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("สร้าง Trip และบันทึก Checkpoints สำเร็จ! 🚀");
      window.location.reload(); 
    } catch (err) { 
      alert(err.response?.data?.error?.message || "เกิดข้อผิดพลาดในการบันทึก"); 
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-slate-900 rounded-3xl border border-slate-800 p-8 text-white shadow-2xl">
      {/* Step Indicator */}
      <div className="flex mb-10 border-b border-slate-800 pb-4">
        {[1, 2, 3].map(i => (
          <div key={i} className={`flex-1 flex flex-col items-center transition-all ${step >= i ? 'text-blue-500' : 'text-slate-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 font-bold border-2 ${step >= i ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-700'}`}>
              {i}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">
              {i === 1 ? 'Resource' : i === 2 ? 'Route & Cargo' : 'Checkpoints'}
            </span>
          </div>
        ))}
      </div>

      {/* STEP 1: Resource Selection */}
      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <h3 className="text-xl font-bold flex items-center gap-2"><Truck className="text-blue-500"/> Step 1: Vehicle & Driver</h3>
          <div className="space-y-4">
            <select className="w-full p-4 bg-slate-800 rounded-xl border border-slate-700 focus:border-blue-500 outline-none" value={formData.vehicle_id} onChange={(e) => setFormData({...formData, vehicle_id: e.target.value})}>
              <option value="">-- เลือกรถ (IDLE) --</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.license_plate} - {v.context.brand}</option>)}
            </select>
            <select className="w-full p-4 bg-slate-800 rounded-xl border border-slate-700 focus:border-blue-500 outline-none" value={formData.driver_id} onChange={(e) => setFormData({...formData, driver_id: e.target.value})}>
              <option value="">-- เลือกคนขับ (ACTIVE) --</option>
              {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <button disabled={!formData.vehicle_id || !formData.driver_id} onClick={() => setStep(2)} className="w-full py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all disabled:opacity-50">Next: Route Info <ArrowRight className="inline ml-2" size={18}/></button>
        </div>
      )}

      {/* STEP 2: Route & Cargo */}
      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <h3 className="text-xl font-bold flex items-center gap-2"><MapPin className="text-blue-500"/> Step 2: Route & Cargo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder="ต้นทาง (Origin)" className="w-full p-4 bg-slate-800 rounded-xl border border-slate-700 outline-none focus:border-blue-500" value={formData.origin} onChange={(e) => setFormData({...formData, origin: e.target.value})} />
            <input type="text" placeholder="ปลายทาง (Destination)" className="w-full p-4 bg-slate-800 rounded-xl border border-slate-700 outline-none focus:border-blue-500" value={formData.destination} onChange={(e) => setFormData({...formData, destination: e.target.value})} />
          </div>
          <div className="space-y-2">
             <label className="text-xs text-slate-500 ml-1">ประเภทสินค้า (Cargo Type)</label>
             <select className="w-full p-4 bg-slate-800 rounded-xl border border-slate-700 outline-none focus:border-blue-500" value={formData.cargo_type} onChange={(e) => setFormData({...formData, cargo_type: e.target.value})}>
                <option value="GENERAL">GENERAL</option>
                <option value="FRAGILE">FRAGILE</option>
                <option value="HAZARDOUS">HAZARDOUS</option>
                <option value="REFRIGERATED">REFRIGERATED</option>
             </select>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setStep(1)} className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all flex items-center justify-center gap-2"><ArrowLeft size={18}/> Back</button>
            <button disabled={!formData.origin || !formData.destination} onClick={() => setStep(3)} className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all flex items-center justify-center gap-2">Next: Checkpoints <ArrowRight size={18}/></button>
          </div>
        </div>
      )}

      {/* STEP 3: Checkpoints & Confirm */}
      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold flex items-center gap-2"><Plus className="text-blue-500"/> Step 3: Checkpoints</h3>
            <button onClick={addCheckpoint} className="text-blue-400 hover:text-blue-300 text-sm font-bold flex items-center gap-1">
              <Plus size={16}/> Add Point
            </button>
          </div>
          
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {formData.checkpoints.map((cp, index) => (
              <div key={cp.id} className="p-4 bg-slate-800/50 border border-slate-700 rounded-2xl flex gap-3 items-end">
                <div className="flex-1 space-y-3">
                  <div className="text-[10px] text-blue-500 font-bold uppercase">Point {index + 1}</div>
                  <input 
                    type="text" placeholder="Location Name" 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm outline-none focus:border-blue-500"
                    value={cp.location_name} 
                    onChange={(e) => updateCheckpoint(cp.id, 'location_name', e.target.value)}
                  />
                </div>
                <div className="w-32">
                  <select 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs outline-none focus:border-blue-500"
                    value={cp.purpose}
                    onChange={(e) => updateCheckpoint(cp.id, 'purpose', e.target.value)}
                  >
                    <option value="PICKUP">PICKUP</option>
                    <option value="DELIVERY">DELIVERY</option>
                    <option value="FUEL">FUEL</option>
                    <option value="INSPECTION">INSPECTION</option>
                  </select>
                </div>
                <button onClick={() => removeCheckpoint(cp.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all">
                  <Trash2 size={18}/>
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <button onClick={() => setStep(2)} className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all">Back</button>
            <button 
              onClick={handleSubmit} 
              disabled={formData.checkpoints.some(cp => !cp.location_name)}
              className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
            >
              Confirm Trip <CheckCircle2 size={18}/>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripForm;