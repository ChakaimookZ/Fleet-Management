import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, AlertTriangle, CheckCircle } from 'lucide-react';

const MaintenanceSchedule = () => {
    const [schedule, setSchedule] = useState([]);

    useEffect(() => {
        const fetchMaintenance = async () => {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/maintenance', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSchedule(res.data);
        };
        fetchMaintenance();
    }, []);

    const getStatusStyles = (date, status) => {
        if (status === 'COMPLETED') return 'border-slate-800 opacity-50';
        const today = new Date();
        const scheduledDate = new Date(date);
        const diffDays = Math.ceil((scheduledDate - today) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'border-red-500 bg-red-500/10 text-red-400'; // OVERDUE 
        if (diffDays <= 7) return 'border-amber-500 bg-amber-500/10 text-amber-400'; // DUE IN 7 DAYS 
        return 'border-slate-700 bg-slate-800 text-slate-300';
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Calendar className="text-blue-500" /> Maintenance Schedule
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {schedule.map(item => (
                    <div key={item.id} className={`p-6 rounded-2xl border-2 transition-all ${getStatusStyles(item.scheduled_at, item.status)}`}>
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest opacity-60">Vehicle ID</p>
                                <h4 className="text-xl font-bold">{item.license_plate}</h4>
                            </div>
                            {new Date(item.scheduled_at) < new Date() && item.status !== 'COMPLETED' && <AlertTriangle size={24} />}
                        </div>
                        <div className="space-y-2 text-sm">
                            <p><strong>Scheduled:</strong> {new Date(item.scheduled_at).toLocaleDateString()}</p>
                            <p><strong>Status:</strong> {item.status}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MaintenanceSchedule;