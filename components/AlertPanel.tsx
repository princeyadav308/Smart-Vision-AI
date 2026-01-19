import React, { useRef, useState } from 'react';
import { Alert, Severity, AlertStatus, DetectionType } from '../types';
import { MODULE_CONFIG, SEVERITY_COLORS } from '../constants';
import { AlertCircle, CheckCircle, Bell, Filter, Check, Clock, X, RotateCcw, Camera } from 'lucide-react';

interface AlertPanelProps {
    alerts: Alert[];
    onStatusUpdate: (id: string, status: AlertStatus) => void;
    onAnalyze: (alert: Alert) => void;
    onViewScreenshot?: (imageUrl: string, alertMessage: string) => void;
}

const AlertPanel: React.FC<AlertPanelProps> = ({ alerts, onStatusUpdate, onAnalyze, onViewScreenshot }) => {
    const bottomRef = useRef<HTMLDivElement>(null);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [selectedStatuses, setSelectedStatuses] = useState<AlertStatus[]>([]);
    const [selectedTypes, setSelectedTypes] = useState<DetectionType[]>([]);

    const toggleStatus = (status: AlertStatus) => {
        setSelectedStatuses(prev =>
            prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
        );
    };

    const toggleType = (type: DetectionType) => {
        setSelectedTypes(prev =>
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        );
    };

    const clearFilters = () => {
        setSelectedStatuses([]);
        setSelectedTypes([]);
    };

    const filteredAlerts = alerts.filter(alert => {
        const statusMatch = selectedStatuses.length === 0 || selectedStatuses.includes(alert.status);
        const typeMatch = selectedTypes.length === 0 || selectedTypes.includes(alert.type);
        return statusMatch && typeMatch;
    });

    const getStatusBadge = (status: AlertStatus) => {
        switch (status) {
            case AlertStatus.ACKNOWLEDGED:
                return <span className="text-[10px] font-bold bg-[#F2F4F7] dark:bg-slate-800 text-[#344054] dark:text-slate-300 px-2 py-0.5 rounded border border-[#D0D5DD] dark:border-slate-700 flex items-center gap-1"><Check size={10} /> ACKNOWLEDGED</span>;
            case AlertStatus.IN_PROGRESS:
                return <span className="text-[10px] font-bold bg-[#EFF8FF] dark:bg-blue-900/20 text-[#175CD3] dark:text-blue-400 px-2 py-0.5 rounded border border-[#B2DDFF] dark:border-blue-900/30 flex items-center gap-1"><Clock size={10} /> IN PROGRESS</span>;
            case AlertStatus.RESOLVED:
                return <span className="text-[10px] font-bold bg-[#ECFDF3] dark:bg-green-900/20 text-[#027A48] dark:text-green-400 px-2 py-0.5 rounded border border-[#D1FADF] dark:border-green-900/30 flex items-center gap-1"><CheckCircle size={10} /> RESOLVED</span>;
            default:
                return <span className="text-[10px] font-bold bg-[#FEF3F2] dark:bg-red-900/20 text-[#B42318] dark:text-red-400 px-2 py-0.5 rounded border border-[#FECDCA] dark:border-red-900/30 flex items-center gap-1">NEW ALERT</span>;
        }
    };

    const isFilterActive = selectedStatuses.length > 0 || selectedTypes.length > 0;

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E4E7EC] dark:border-slate-800 flex flex-col h-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-none overflow-hidden relative transition-colors duration-300">

            {/* Header */}
            <div className="p-5 border-b border-[#F1F3F5] dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 z-10 relative transition-colors duration-300">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#EFF8FF] dark:bg-blue-900/20 rounded-lg border border-[#B2DDFF] dark:border-blue-900/30">
                        <Bell size={18} className="text-[#2E90FA]" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-[#101828] dark:text-white text-base">Live Alert Feed</h2>
                        <p className="text-xs text-[#667085] dark:text-slate-400">Real-time detected violations</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`p-2 rounded-lg transition-all relative border ${isFilterOpen || isFilterActive ? 'bg-[#EFF8FF] dark:bg-blue-900/20 text-[#2E90FA] border-[#B2DDFF] dark:border-blue-900/30' : 'bg-white dark:bg-slate-800 hover:bg-[#F9FAFB] dark:hover:bg-slate-700 text-[#667085] dark:text-slate-400 border-[#E4E7EC] dark:border-slate-700'}`}
                    >
                        <Filter size={18} />
                        {isFilterActive && !isFilterOpen && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#F04438] rounded-full border border-white dark:border-slate-800"></span>
                        )}
                    </button>
                    {alerts.filter(a => a.status === AlertStatus.NEW).length > 0 && (
                        <span className="text-xs font-bold text-white bg-[#F04438] px-2.5 py-1.5 rounded-lg flex items-center border border-[#D92D20] dark:border-transparent">
                            {alerts.filter(a => a.status === AlertStatus.NEW).length}
                        </span>
                    )}
                </div>

                {/* Filter Dropdown */}
                {isFilterOpen && (
                    <div className="absolute top-full right-5 mt-2 w-72 bg-white dark:bg-slate-900 border border-[#E4E7EC] dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-3 border-b border-[#F1F3F5] dark:border-slate-800 flex justify-between items-center bg-[#F9FAFB] dark:bg-slate-800">
                            <span className="text-[11px] font-bold text-[#667085] dark:text-slate-400 uppercase tracking-wider">Filter Options</span>
                            <div className="flex gap-2">
                                {isFilterActive && (
                                    <button onClick={clearFilters} className="text-[10px] text-[#2E90FA] hover:text-[#175CD3] flex items-center gap-1 font-semibold">
                                        <RotateCcw size={10} /> Reset
                                    </button>
                                )}
                                <button onClick={() => setIsFilterOpen(false)} className="text-[#98A2B3] dark:text-slate-500 hover:text-[#667085] dark:hover:text-slate-300">
                                    <X size={14} />
                                </button>
                            </div>
                        </div>
                        <div className="p-3 max-h-[400px] overflow-y-auto custom-scrollbar space-y-4">
                            {/* Status Filter */}
                            <div>
                                <h4 className="text-xs font-semibold text-[#344054] dark:text-slate-300 mb-2">By Status</h4>
                                <div className="grid grid-cols-1 gap-1.5">
                                    {Object.values(AlertStatus).map(status => (
                                        <label key={status} className="flex items-center gap-2 cursor-pointer group hover:bg-[#F9FAFB] dark:hover:bg-slate-800 p-1.5 rounded-md transition-colors">
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedStatuses.includes(status) ? 'bg-[#2E90FA] border-[#2E90FA]' : 'border-[#D0D5DD] dark:border-slate-600 bg-white dark:bg-slate-800'}`}>
                                                {selectedStatuses.includes(status) && <Check size={10} className="text-white" />}
                                            </div>
                                            <input
                                                type="checkbox"
                                                className="hidden"
                                                checked={selectedStatuses.includes(status)}
                                                onChange={() => toggleStatus(status)}
                                            />
                                            <span className="text-sm text-[#475467] dark:text-slate-400 capitalize">{status.replace('_', ' ').toLowerCase()}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Type Filter */}
                            <div>
                                <h4 className="text-xs font-semibold text-[#344054] dark:text-slate-300 mb-2">By Violation Type</h4>
                                <div className="grid grid-cols-1 gap-1.5">
                                    {Object.values(DetectionType).filter(t => t !== DetectionType.SAFE).map(type => (
                                        <label key={type} className="flex items-center gap-2 cursor-pointer group hover:bg-[#F9FAFB] dark:hover:bg-slate-800 p-1.5 rounded-md transition-colors">
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedTypes.includes(type) ? 'bg-[#2E90FA] border-[#2E90FA]' : 'border-[#D0D5DD] dark:border-slate-600 bg-white dark:bg-slate-800'}`}>
                                                {selectedTypes.includes(type) && <Check size={10} className="text-white" />}
                                            </div>
                                            <input
                                                type="checkbox"
                                                className="hidden"
                                                checked={selectedTypes.includes(type)}
                                                onChange={() => toggleType(type)}
                                            />
                                            <span className="text-sm text-[#475467] dark:text-slate-400">{MODULE_CONFIG[type]?.label || type}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-white dark:bg-slate-900 transition-colors duration-300">
                {filteredAlerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-[#98A2B3] dark:text-slate-600 space-y-3 p-8">
                        <div className="w-12 h-12 rounded-full bg-[#F2F4F7] dark:bg-slate-800 flex items-center justify-center">
                            {isFilterActive ? <Filter size={24} className="text-[#667085] dark:text-slate-500" /> : <CheckCircle size={24} className="text-[#12B76A]" />}
                        </div>
                        <div className="text-center">
                            <p className="font-semibold text-[#101828] dark:text-white">{isFilterActive ? 'No Matches Found' : 'System Secure'}</p>
                            <p className="text-sm text-[#667085] dark:text-slate-500">{isFilterActive ? 'Adjust filters to see alerts.' : 'No active safety violations.'}</p>
                        </div>
                    </div>
                ) : (
                    <div className="divide-y divide-[#F1F3F5] dark:divide-slate-800">
                        {filteredAlerts.map((alert) => {
                            const Config = MODULE_CONFIG[alert.type];
                            const Icon = Config?.icon || AlertCircle;
                            const isResolved = alert.status === AlertStatus.RESOLVED;

                            return (
                                <div
                                    key={alert.id}
                                    className={`p-5 hover:bg-[#F9FAFB] dark:hover:bg-slate-800/50 transition-colors group ${isResolved ? 'opacity-60' : ''}`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-1.5 rounded-md ${isResolved ? 'bg-[#F2F4F7] dark:bg-slate-800 text-[#667085] dark:text-slate-400' : 'bg-[#FEF3F2] dark:bg-red-900/20 text-[#F04438] dark:text-red-400'}`}>
                                                <Icon size={16} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold text-[#101828] dark:text-white leading-tight">{Config?.label || alert.type}</h4>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[11px] text-[#667085] dark:text-slate-400 font-medium">{alert.location}</span>
                                                    <span className="text-[#D0D5DD] dark:text-slate-600">•</span>
                                                    <span className="text-[11px] text-[#667085] dark:text-slate-400 font-medium">{alert.camera}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-[11px] text-[#98A2B3] dark:text-slate-500 font-mono">
                                            {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                        </span>
                                    </div>

                                    <p className="text-sm text-[#344054] dark:text-slate-300 pl-10 mb-3 line-clamp-2">{alert.message}</p>

                                    <div className="pl-10 flex items-center justify-between">
                                        {getStatusBadge(alert.status)}

                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {alert.screenshot && onViewScreenshot && (
                                                <button
                                                    onClick={() => onViewScreenshot(alert.screenshot!, alert.message)}
                                                    className="text-xs font-semibold text-[#667085] dark:text-slate-400 hover:text-[#344054] dark:hover:text-slate-200 flex items-center gap-1"
                                                    title="View Screenshot"
                                                >
                                                    <Camera size={12} /> View
                                                </button>
                                            )}
                                            {alert.status !== AlertStatus.RESOLVED && (
                                                <>
                                                    {alert.status === AlertStatus.NEW && (
                                                        <button
                                                            onClick={() => onStatusUpdate(alert.id, AlertStatus.ACKNOWLEDGED)}
                                                            className="text-xs font-semibold text-[#344054] dark:text-slate-300 hover:text-[#101828] dark:hover:text-white underline underline-offset-2"
                                                        >
                                                            Acknowledge
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => onAnalyze(alert)}
                                                        className="text-xs font-semibold text-[#2E90FA] hover:text-[#1570EF] flex items-center gap-1"
                                                    >
                                                        Analyze <AlertCircle size={12} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                <div ref={bottomRef} />
            </div>
        </div>
    );
};

export default AlertPanel;