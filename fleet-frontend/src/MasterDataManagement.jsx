import { useState } from 'react';
import axios from 'axios';
import { Truck, UserPlus, Save, AlertCircle } from 'lucide-react';

const MasterDataManagement = () => {
  // State สำหรับ Vehicle
  const [vehicleForm, setVehicleForm] = useState({
    id: '', license_plate: '', type: 'TRUCK', brand: '', model: '', next_service_km: ''
  });

  // State สำหรับ Driver
  const [driverForm, setDriverForm] = useState({
    id: '', name: '', license_number: '', license_expires_at: '', phone: ''
  });

  const token = localStorage.getItem('token');

  // ฟังก์ชันบันทึกรถ
  const handleAddVehicle = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/vehicles', vehicleForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("✅ เพิ่มข้อมูลรถสำเร็จ!");
      setVehicleForm({ id: '', license_plate: '', type: 'TRUCK', brand: '', model: '', next_service_km: '' });
    } catch (err) {
      alert("❌ Error: " + (err.response?.data?.error?.message || "บันทึกไม่สำเร็จ"));
    }
  };

  // ฟังก์ชันบันทึกคนขับ (ข้อ 2.1)
  const handleAddDriver = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/drivers', driverForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("✅ เพิ่มข้อมูลคนขับสำเร็จ!");
      setDriverForm({ id: '', name: '', license_number: '', license_expires_at: '', phone: '' });
    } catch (err) {
      alert("❌ Error: " + (err.response?.data?.error?.message || "บันทึกไม่สำเร็จ"));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
      
      {/* --- Section: Add Vehicle --- */}
      <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
            <Truck size={24} />
          </div>
          <h3 className="text-xl font-bold text-white">Vehicle Registration</h3>
        </div>

        <form onSubmit={handleAddVehicle} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <InputGroup label="Vehicle ID" placeholder="veh_00X" value={vehicleForm.id} onChange={(v) => setVehicleForm({...vehicleForm, id: v})} />
            <InputGroup label="License Plate" placeholder="กข-1234" value={vehicleForm.license_plate} onChange={(v) => setVehicleForm({...vehicleForm, license_plate: v})} />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-slate-500 ml-1">Vehicle Type</label>
              <select 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-blue-500 transition-all"
                value={vehicleForm.type} onChange={(e) => setVehicleForm({...vehicleForm, type: e.target.value})}
              >
                <option value="TRUCK">TRUCK</option>
                <option value="VAN">VAN</option>
                <option value="PICKUP">PICKUP</option>
              </select>
            </div>
            <InputGroup label="Brand" placeholder="Isuzu / Hino" value={vehicleForm.brand} onChange={(v) => setVehicleForm({...vehicleForm, brand: v})} />
          </div>

          <InputGroup label="Next Service (Mileage KM)" type="number" placeholder="50000" value={vehicleForm.next_service_km} onChange={(v) => setVehicleForm({...vehicleForm, next_service_km: v})} />
          
          <button type="submit" className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl transition-all mt-4">
            <Save size={18} /> Save Vehicle
          </button>
        </form>
      </div>

      {/* --- Section: Add Driver --- */}
      <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500">
            <UserPlus size={24} />
          </div>
          <h3 className="text-xl font-bold text-white">Driver Registration</h3>
        </div>

        <form onSubmit={handleAddDriver} className="space-y-4">
          <InputGroup label="Driver ID" placeholder="drv_00X" value={driverForm.id} onChange={(v) => setDriverForm({...driverForm, id: v})} />
          <InputGroup label="Full Name" placeholder="นายสมชาย สายซิ่ง" value={driverForm.name} onChange={(v) => setDriverForm({...driverForm, name: v})} />
          
          <div className="grid grid-cols-2 gap-4">
            <InputGroup label="License Number" placeholder="LIC-XXXXX" value={driverForm.license_number} onChange={(v) => setDriverForm({...driverForm, license_number: v})} />
            <InputGroup label="License Expiry" type="date" value={driverForm.license_expires_at} onChange={(v) => setDriverForm({...driverForm, license_expires_at: v})} />
          </div>

          <InputGroup label="Phone Number" placeholder="08X-XXXXXXX" value={driverForm.phone} onChange={(v) => setDriverForm({...driverForm, phone: v})} />

          <button type="submit" className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl transition-all mt-4">
            <Save size={18} /> Save Driver
          </button>
        </form>
      </div>

    </div>
  );
};

// Helper Component เพื่อลดการเขียนซ้ำ
const InputGroup = ({ label, placeholder, value, onChange, type = "text" }) => (
  <div className="space-y-2">
    <label className="text-xs text-slate-500 ml-1">{label}</label>
    <input 
      type={type} placeholder={placeholder} value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-blue-500 transition-all placeholder:text-slate-700"
    />
  </div>
);

export default MasterDataManagement;