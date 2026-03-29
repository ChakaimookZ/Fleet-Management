import { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Truck, Navigation, Route, AlertTriangle, Bell, ShieldAlert } from 'lucide-react';

const Dashboard = ({ onNavigate }) => {
  const [data, setData] = useState(null);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };
        
        // ดึงข้อมูล Summary และ Alerts พร้อมกันตามข้อ 5.1 และ 4.2 [cite: 108, 111]
        const [summaryRes, alertsRes] = await Promise.all([
          axios.get('http://localhost:5000/dashboard/summary', config),
          axios.get('http://localhost:5000/alerts', config)
        ]);
        
        setData(summaryRes.data);
        setAlerts(alertsRes.data);
      } catch (err) {
        console.error("Fetch dashboard error", err);
      }
    };
    fetchData();
  }, []);

  if (!data) return <div className="text-center p-10 text-white">กำลังโหลดข้อมูล Dashboard...</div>;

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444']; // Green, Blue, Amber, Red

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* ฝั่งซ้าย: Main Dashboard Content (ข้อ 5.1 & 5.2) [cite: 111, 112] */}
      <div className="flex-1 space-y-8">
        {/* 5.1 Summary Metric Cards พร้อมระบบ Click to Navigate  */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard 
            title="Total Vehicles" 
            value={data.metrics.total_vehicles} 
            icon={<Truck size={20}/>} 
            color="bg-blue-500" 
          />
          <MetricCard 
            title="Active Trips" 
            value={data.metrics.active_trips} 
            icon={<Navigation size={20}/>} 
            color="bg-emerald-500" 
            onClick={() => onNavigate('track-trips')}
          />
          <MetricCard 
            title="Dist. Today" 
            value={`${data.metrics.distance_today} km`} 
            icon={<Route size={20}/>} 
            color="bg-purple-500" 
          />
          <MetricCard 
            title="Overdue Maint." 
            value={data.metrics.overdue_count} 
            icon={<AlertTriangle size={20}/>} 
            color="bg-red-500" 
            highlight={data.metrics.overdue_count > 0} 
            onClick={() => onNavigate('maintenance')}
          />
        </div>

        {/* 5.2 Charts Section [cite: 112] */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Pie Chart: Vehicles by Status */}
          <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-400 mb-6 uppercase tracking-wider">Vehicles by Status</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.charts.vehicle_status_pie} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} label>
                    {data.charts.vehicle_status_pie.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{backgroundColor: '#0f172a', border: 'none', borderRadius: '12px'}} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Line Chart: Distance Trend */}
          <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-400 mb-6 uppercase tracking-wider">7-Day Distance Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.charts.distance_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="date" stroke="#475569" fontSize={10} tickFormatter={(str) => str.split('-').slice(1).join('/')} />
                  <YAxis stroke="#475569" fontSize={10} />
                  <Tooltip contentStyle={{backgroundColor: '#0f172a', border: 'none', borderRadius: '12px'}} />
                  <Line type="monotone" dataKey="distance" stroke="#3b82f6" strokeWidth={3} dot={{fill: '#3b82f6', r: 4}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* ฝั่งขวา: Alert Engine Panel (ข้อ 4.3)  */}
      <aside className="w-full lg:w-80 space-y-6">
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 h-full shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Bell size={20} className="text-amber-500" /> System Alerts
            </h3>
            <span className="px-2 py-1 bg-slate-800 text-slate-400 text-[10px] rounded-md font-mono">
              {alerts.length} New
            </span>
          </div>

          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {alerts.length === 0 ? (
              <div className="text-center py-10 text-slate-600 italic text-sm">No active alerts</div>
            ) : (
              alerts.map((alert, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-xl border-l-4 transition-all hover:translate-x-1 ${
                    alert.severity === 'CRITICAL' 
                    ? 'bg-red-500/5 border-red-500' 
                    : 'bg-amber-500/5 border-amber-500'
                  }`}
                >
                  <div className="flex gap-3">
                    <ShieldAlert size={16} className={alert.severity === 'CRITICAL' ? 'text-red-500' : 'text-amber-500'} />
                    <div>
                      <p className={`text-xs font-bold uppercase ${alert.severity === 'CRITICAL' ? 'text-red-400' : 'text-amber-400'}`}>
                        {alert.severity}
                      </p>
                      <p className="text-sm text-slate-200 mt-1 font-medium leading-tight">{alert.message}</p>
                      <p className="text-[10px] text-slate-500 mt-2 font-mono">ID: {alert.resource_id}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};

// Component ย่อยสำหรับ Card พร้อม Support การคลิก
const MetricCard = ({ title, value, icon, color, onClick, highlight }) => (
  <div 
    onClick={onClick}
    className={`p-5 rounded-2xl border transition-all cursor-pointer group ${
      highlight ? 'border-red-500 bg-red-500/5 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : 'bg-slate-900 border-slate-800 hover:border-slate-700'
    }`}
  >
    <div className={`w-10 h-10 rounded-xl ${color} bg-opacity-10 flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">{title}</p>
    <h3 className={`text-2xl font-bold mt-1 ${highlight ? 'text-red-400' : 'text-white'}`}>{value}</h3>
  </div>
);

export default Dashboard;