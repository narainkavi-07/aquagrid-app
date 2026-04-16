import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  Droplets, 
  Gauge, 
  LayoutDashboard, 
  Menu, 
  Bell, 
  Settings, 
  ShieldCheck, 
  Zap, 
  Clock, 
  TrendingUp, 
  ChevronRight,
  X,
  Info
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface NodeData {
  id: string;
  name: string;
  location: string;
  tankLevel: number;
  tds_curr: number;
  tds_base: number;
  flowVelocity: number[];
  status: 'online' | 'offline' | 'warning';
}

interface Alert {
  id: string;
  type: 'phantom' | 'tte' | 'health';
  message: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}

// --- Constants ---
const NODES: NodeData[] = [
  { id: '1', name: 'Node 1: Tank', location: 'Main Reservoir', tankLevel: 82, tds_curr: 145, tds_base: 140, flowVelocity: Array(20).fill(0).map(() => Math.random() * 10), status: 'online' },
  { id: '2', name: 'Node 2: Pump', location: 'Basement B1', tankLevel: 45, tds_curr: 180, tds_base: 140, flowVelocity: Array(20).fill(0).map(() => Math.random() * 15), status: 'online' },
  { id: '3', name: 'Node 3: Filter', location: 'Rooftop East', tankLevel: 95, tds_curr: 142, tds_base: 140, flowVelocity: Array(20).fill(0).map(() => Math.random() * 5), status: 'warning' },
  { id: '4', name: 'Node 4: Restroom', location: 'Block A, L3', tankLevel: 12, tds_curr: 210, tds_base: 140, flowVelocity: Array(20).fill(0).map(() => Math.random() * 8), status: 'online' },
];

// --- Components ---

const RadialGauge = ({ value, color }: { value: number; color: string }) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-[120px] h-[120px]">
      <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke="currentColor"
          strokeWidth="10"
          fill="transparent"
          className="text-white/5"
        />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          stroke={color}
          strokeWidth="10"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold font-mono tracking-tighter">{value}%</span>
      </div>
    </div>
  );
};

const HealthBadge = ({ score }: { score: number }) => {
  let colorClass = "bg-emerald/20 text-emerald border-emerald/30";
  let label = "Excellent";
  
  if (score < 70) {
    colorClass = "bg-crimson/20 text-crimson border-crimson/30";
    label = "Critical";
  } else if (score < 90) {
    colorClass = "bg-amber/20 text-amber border-amber/30";
    label = "Fair";
  }

  return (
    <div className={`health-badge ${colorClass}`}>
      Health: {score.toFixed(0)}% {label}
    </div>
  );
};

export default function App() {
  const [selectedNodeId, setSelectedNodeId] = useState('1');
  const [nodes, setNodes] = useState(NODES);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'quality' | 'alerts'>('overview');

  const selectedNode = useMemo(() => 
    nodes.find(n => n.id === selectedNodeId) || nodes[0]
  , [selectedNodeId, nodes]);

  // Health % = 100 - ((TDS_curr - TDS_base) / TDS_base * 100)
  const healthScore = useMemo(() => {
    const score = 100 - ((selectedNode.tds_curr - selectedNode.tds_base) / selectedNode.tds_base * 100);
    return Math.max(0, Math.min(100, score));
  }, [selectedNode]);

  // Simulate Live Data
  useEffect(() => {
    const interval = setInterval(() => {
      setNodes(prev => prev.map(node => ({
        ...node,
        flowVelocity: [...node.flowVelocity.slice(1), Math.random() * (node.id === '2' ? 20 : 10)],
        tankLevel: Math.max(0, Math.min(100, node.tankLevel + (Math.random() - 0.5) * 2))
      })));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Simulate Alerts
  useEffect(() => {
    const phantomTimer = setTimeout(() => {
      const newAlert: Alert = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'phantom',
        message: 'Phantom Flow Detected: High usage at 3:14 AM in Block A',
        timestamp: new Date().toLocaleTimeString(),
        severity: 'high'
      };
      setAlerts(prev => [newAlert, ...prev]);
    }, 5000);

    const tteTimer = setTimeout(() => {
      const newAlert: Alert = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'tte',
        message: 'Warning: Tank empty in 14 minutes at Node 4',
        timestamp: new Date().toLocaleTimeString(),
        severity: 'medium'
      };
      setAlerts(prev => [newAlert, ...prev]);
    }, 12000);

    return () => {
      clearTimeout(phantomTimer);
      clearTimeout(tteTimer);
    };
  }, []);

  const chartData = useMemo(() => 
    selectedNode.flowVelocity.map((v, i) => ({ time: i, velocity: v }))
  , [selectedNode]);

  return (
    <div className="min-h-screen bg-bg-deep flex flex-col lg:flex-row overflow-hidden">
      
      {/* --- Sidebar --- */}
      <AnimatePresence>
        {(isSidebarOpen || window.innerWidth >= 1024) && (
          <motion.aside 
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="fixed lg:relative z-50 w-[220px] h-full bg-black/40 backdrop-blur-xl border-r border-glass-border p-6 flex flex-col gap-8"
          >
            <div className="flex items-center justify-between lg:justify-start gap-2">
              <div className="logo text-cyan font-extrabold text-xl tracking-tighter">
                AQUAGRID_
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 text-white/40">
                <X size={20} />
              </button>
            </div>

            <nav className="flex flex-col gap-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-text-dim font-bold mb-2">Main Menu</p>
              {[
                { id: 'overview', icon: LayoutDashboard, label: 'Dashboard' },
                { id: 'quality', icon: ShieldCheck, label: 'Water Quality' },
                { id: 'alerts', icon: Bell, label: 'Alert Center', count: alerts.length },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 group ${
                    activeTab === item.id ? 'bg-card-bg text-cyan border border-cyan/30 shadow-[0_0_15px_rgba(0,242,255,0.1)]' : 'text-text-dim hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon size={16} className={activeTab === item.id ? 'text-cyan' : 'group-hover:text-white'} />
                    <span className="font-medium text-[13px]">{item.label}</span>
                  </div>
                  {item.count && item.count > 0 && (
                    <span className="bg-crimson text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            <div className="mt-auto space-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-text-dim font-bold mb-4">Active Nodes</p>
                <div className="flex flex-col gap-2">
                  {nodes.map((node) => (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                        selectedNodeId === node.id 
                          ? 'bg-card-bg border-cyan/50 text-cyan shadow-[0_0_15px_rgba(0,242,255,0.1)]' 
                          : 'bg-transparent border-transparent text-text-dim hover:bg-white/5'
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full ${node.status === 'online' ? 'bg-emerald' : 'bg-amber'} animate-pulse`} />
                      <div className="flex flex-col items-start">
                        <span className="text-[13px] font-bold">{node.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="formula-bar">
                Health % = 100 - ((TDS_curr - TDS_base) / TDS_base * 100)
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* --- Main Content --- */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto lg:overflow-hidden relative">
        
        {/* Header */}
        <header className="sticky top-0 z-40 bg-bg-deep/80 backdrop-blur-md border-b border-glass-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 bg-white/5 rounded-lg">
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-text-main">AquaGrid Live Node 0{selectedNode.id} | SSN Hostel Block A</h1>
              <p className="text-[12px] text-text-dim font-medium">Telemetry sync: Active • Latency 24ms</p>
            </div>
          </div>
          <HealthBadge score={healthScore} />
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 p-[24px] overflow-y-auto space-y-6">
          
          {/* Top Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Liters Saved (MTD)', value: '14,204.5 L', color: 'text-emerald' },
              { label: 'Active Nodes', value: '04 / 04', color: 'text-text-main' },
              { label: 'System Status', value: 'STABLE', color: 'text-cyan' },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-4 flex flex-col gap-1">
                <span className="text-[10px] uppercase tracking-wider text-text-dim font-bold">{stat.label}</span>
                <span className={`text-xl font-bold font-mono ${stat.color}`}>{stat.value}</span>
              </div>
            ))}
          </div>

          {/* Notifications / Alerts Area */}
          <AnimatePresence>
            {alerts.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="text-[10px] uppercase tracking-wider text-text-dim font-bold">Active Incident Logs</span>
                {alerts.slice(0, 2).map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`alert-item ${alert.severity === 'high' ? 'alert-item-urgent' : 'alert-item-warning'}`}
                  >
                    <div className="flex items-center gap-3">
                      <AlertTriangle size={16} />
                      <span className="text-xs font-semibold">{alert.message}</span>
                    </div>
                    <span className="text-[10px] font-mono opacity-60">{alert.type === 'tte' ? `TTE ${alert.timestamp.split(' ')[0]}` : alert.timestamp}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Middle Content: Chart & Gauges */}
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
            
            {/* Flow Velocity Chart */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-text-dim font-bold">Acoustic Non-Mapping Flow Velocity</span>
                  <h2 className="text-sm font-bold text-cyan">Frequency vs. Time (ms)</h2>
                </div>
                <div className="text-[11px] text-text-dim font-medium">
                  Real-time Stream: 48kHz
                </div>
              </div>

              <div className="flex-1 min-h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-cyan)" stopOpacity={0.5}/>
                        <stop offset="100%" stopColor="var(--color-cyan)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="time" hide />
                    <YAxis 
                      stroke="rgba(255,255,255,0.2)" 
                      fontSize={10} 
                      tickFormatter={(v) => `${v}m/s`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '10px' }}
                      itemStyle={{ color: 'var(--color-cyan)' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="velocity" 
                      stroke="var(--color-cyan)" 
                      fillOpacity={1} 
                      fill="url(#cyanGradient)" 
                      strokeWidth={2}
                      isAnimationActive={false}
                      style={{ filter: 'drop-shadow(0 0 10px rgba(0, 242, 255, 0.5))' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Side Panels: Gauge & Info */}
            <div className="flex flex-col gap-6">
              <div className="glass-card p-6 flex flex-col items-center justify-center gap-4 text-center">
                <span className="text-[10px] uppercase tracking-wider text-text-dim font-bold">Availability (Tank Level)</span>
                <RadialGauge value={Math.round(selectedNode.tankLevel)} color="var(--color-cyan)" />
                <p className="text-[11px] text-text-dim font-medium">3,600L / 5,000L Capacity</p>
              </div>

              <div className="glass-card p-6 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <Activity size={16} className="text-cyan" />
                  <span className="text-[10px] uppercase tracking-wider text-text-dim font-bold">Live Telemetry</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 p-3 rounded-lg">
                    <p className="text-[9px] text-text-dim uppercase font-bold mb-1">Current TDS</p>
                    <p className="text-lg font-mono font-bold text-white">{selectedNode.tds_curr} <span className="text-[10px] opacity-40">ppm</span></p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-lg">
                    <p className="text-[9px] text-text-dim uppercase font-bold mb-1">Flow Rate</p>
                    <p className="text-lg font-mono font-bold text-cyan">4.2 <span className="text-[10px] opacity-40">L/s</span></p>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}
