import { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Clock, Tag, Info, ShieldCheck } from 'lucide-react';

const AuditLogList = () => {
  const [logs, setLogs] = useState([]);
  const [filters, setFilters] = useState({ user_id: '', action: '', resource_type: '' });

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const params = new URLSearchParams(filters).toString();
        const res = await axios.get(`http://localhost:5000/audit-logs?${params}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(res.data);
      } catch (err) { console.error("Fetch logs failed", err); }
    };
    fetchLogs();
  }, [filters]);

  // ฟังก์ชันช่วยแสดงผลข้อมูลที่อาจเป็น Object
  const formatDetail = (detail) => {
    if (typeof detail === 'object' && detail !== null) {
      return JSON.stringify(detail);
    }
    return detail;
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex gap-4 flex-wrap">
        <input 
          type="text" placeholder="Search User ID..." 
          className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 outline-none text-white focus:border-blue-500 text-sm"
          onChange={(e) => setFilters({...filters, user_id: e.target.value})}
        />
        <select className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 outline-none text-white text-sm" onChange={(e) => setFilters({...filters, action: e.target.value})}>
          <option value="">All Actions</option>
          <option value="LOGIN_SUCCESS">LOGIN</option>
          <option value="CREATE_TRIP">CREATE TRIP</option>
          <option value="COMPLETE_TRIP">COMPLETE TRIP</option>
          <option value="DELETE_VEHICLE">DELETE VEHICLE</option>
        </select>
      </div>

      {/* Log Table */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl overflow-x-auto">
        <table className="w-full text-left min-w-[800px]">
          <thead className="bg-slate-800/50 text-slate-400 text-[10px] uppercase tracking-widest border-b border-slate-800">
            <tr>
              <th className="p-4 font-bold"><div className="flex items-center gap-2"><Clock size={12}/> Time</div></th>
              <th className="p-4 font-bold"><div className="flex items-center gap-2"><User size={12}/> User</div></th>
              <th className="p-4 font-bold"><div className="flex items-center gap-2"><Tag size={12}/> Action</div></th>
              <th className="p-4 font-bold"><div className="flex items-center gap-2"><ShieldCheck size={12}/> Resource</div></th>
              <th className="p-4 font-bold text-right"><div className="flex items-center gap-2 justify-end"><Info size={12}/> Details</div></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-slate-800/30 text-sm transition-colors">
                <td className="p-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="p-4 text-white font-bold tracking-tight">
                   {/* แก้ไขตรงนี้: เช็คว่าเป็น Object หรือไม่ */}
                   {typeof log.user_id === 'object' ? formatDetail(log.user_id) : log.user_id}
                </td>
                <td className="p-4">
                  <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded-md text-[10px] font-bold uppercase border border-blue-500/20">
                    {log.action}
                  </span>
                </td>
                <td className="p-4 text-slate-300 text-xs">
                  <span className="font-semibold text-slate-500">{log.resource_type}</span>
                  <span className="ml-2 px-1.5 py-0.5 bg-slate-800 rounded text-slate-500">{log.resource_id}</span>
                </td>
                <td className="p-4 text-slate-500 text-right font-mono text-[10px] max-w-xs truncate">
                  {formatDetail(log.detail)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && (
            <div className="p-10 text-center text-slate-600 italic">ไม่พบข้อมูล Audit Logs</div>
        )}
      </div>
    </div>
  );
};

export default AuditLogList;