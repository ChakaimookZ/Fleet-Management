import { useState } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';
import TripForm from './TripForm';
import TripTracker from './TripTracker';
import MaintenanceSchedule from './MaintenanceSchedule';
import VehicleList from './VehicleList';
import AuditLogList from './AuditLogList';
import MasterDataManagement from './MasterDataManagement'; // <--- Import ตัวใหม่
import { 
  LayoutDashboard, LogOut, Truck, MapPin, 
  Wrench, List, ClipboardList, Database 
} from 'lucide-react';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
      <div className="flex min-h-screen">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col fixed h-full z-50">
          <div className="flex items-center space-x-3 mb-10 px-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">F</div>
            <h1 className="text-xl font-bold text-white tracking-tight">FleetOps</h1>
          </div>

          <nav className="flex-1 space-y-2">
            <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={20}/>} label="Dashboard" />
            
            {/* เมนูใหม่: Manage Data */}
            <NavItem active={activeTab === 'manage-data'} onClick={() => setActiveTab('manage-data')} icon={<Database size={20}/>} label="Manage Data" />
            
            <NavItem active={activeTab === 'vehicles'} onClick={() => setActiveTab('vehicles')} icon={<List size={20}/>} label="Vehicle List" />
            <NavItem active={activeTab === 'create-trip'} onClick={() => setActiveTab('create-trip')} icon={<Truck size={20}/>} label="Create Trip" />
            <NavItem active={activeTab === 'track-trips'} onClick={() => setActiveTab('track-trips')} icon={<MapPin size={20}/>} label="Track Trips" />
            <NavItem active={activeTab === 'maintenance'} onClick={() => setActiveTab('maintenance')} icon={<Wrench size={20}/>} label="Maintenance" />
            <NavItem active={activeTab === 'audit-logs'} onClick={() => setActiveTab('audit-logs')} icon={<ClipboardList size={20}/>} label="Audit Logs" />
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-800">
            <div className="flex items-center space-x-3 px-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600 font-bold text-white uppercase">{user?.username?.charAt(0)}</div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{user?.username}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">{user?.role}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-400 rounded-lg transition-all text-sm border border-transparent hover:border-red-500/20">
              <LogOut size={16} /><span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-8 ml-64">
          <header className="mb-8">
            <h2 className="text-3xl font-bold text-white capitalize tracking-tight">{activeTab.replace('-', ' ')}</h2>
            <p className="text-slate-400 mt-1">
              {activeTab === 'manage-data' && "เพิ่มข้อมูลพื้นฐานของกองรถและคนขับเข้าสู่ระบบ (Master Data)"}
              {activeTab === 'dashboard' && "ภาพรวมสถิติและการทำงานของกองรถวันนี้"}
              {activeTab === 'vehicles' && "จัดการข้อมูลยานพาหนะ ค้นหา และตรวจสอบสถานะรถทั้งหมด"}
              {activeTab === 'create-trip' && "มอบหมายงานใหม่ให้กับรถและคนขับในระบบ"}
              {activeTab === 'track-trips' && "ติดตามสถานะ Checkpoint และความคืบหน้าการเดินทางแบบ Real-time"}
              {activeTab === 'maintenance' && "ตารางการซ่อมบำรุง รายการที่ใกล้ถึงกำหนด และรายการที่เลยกำหนด"}
              {activeTab === 'audit-logs' && "ประวัติการทำงานและ Audit Log ของระบบตามสิทธิ์การเข้าถึง"}
            </p>
          </header>

          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && <Dashboard onNavigate={setActiveTab} />}
            {activeTab === 'manage-data' && <MasterDataManagement />}
            {activeTab === 'vehicles' && <VehicleList />}
            {activeTab === 'create-trip' && <TripForm />}
            {activeTab === 'track-trips' && <TripTracker />}
            {activeTab === 'maintenance' && <MaintenanceSchedule />}
            {activeTab === 'audit-logs' && <AuditLogList />}
          </div>
        </main>
      </div>
    </div>
  );
}

const NavItem = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800 text-slate-400'}`}>
    {icon} <span className="font-medium">{label}</span>
  </button>
);

export default App;