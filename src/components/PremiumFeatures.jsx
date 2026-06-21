import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, GitBranch, Cpu, Coins, MessageSquare, TrendingUp, 
  AlertTriangle, Play, Pause, RefreshCw, Download, Plus, 
  Trash2, CheckCircle2, User, Share2, Eye, EyeOff, Radio, Users 
} from 'lucide-react';

// Web Audio API helper for synthesizer warning alarms
const playSynthBeep = (freq, duration, type = 'sine') => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = freq;
    
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (err) {
    console.warn("Web Audio API is not supported or blocked by browser policies.");
  }
};

// ==========================================
// 1. SINGLE LINE DIAGRAM (SLD) & SIMULATOR
// ==========================================
export const SingleLineDiagram = () => {
  const [breakers, setBreakers] = useState({
    acb: true,
    mccb1: true,
    mccb2: true,
    plc: true,
    cap: false
  });
  const [isSimulatingShort, setIsSimulatingShort] = useState(false);
  const [gridVoltage, setGridVoltage] = useState(398.4);
  const [activePower, setActivePower] = useState(480);
  const [alarmActive, setAlarmActive] = useState(false);
  const [logs, setLogs] = useState([
    { time: '16:02:10', type: 'info', text: '400V Sebeke baglantisi saglandi.' },
    { time: '16:02:12', type: 'info', text: 'Main ACB (2500A) kapatildi, busbar enerjilendi.' }
  ]);

  // Simulate slight voltage fluctuation
  useEffect(() => {
    const timer = setInterval(() => {
      setGridVoltage(v => +(v + (Math.random() - 0.5) * 0.4).toFixed(1));
      
      // Calculate active power based on breaker states
      let basePower = 0;
      if (breakers.acb) {
        if (breakers.mccb1) basePower += 220; // Main motor
        if (breakers.mccb2) basePower += 180; // Aux line
        if (breakers.plc) basePower += 15;     // Control system
        if (breakers.cap) basePower -= 25;    // Reactive correction power factor impact
      }
      setActivePower(Math.max(0, basePower + Math.floor((Math.random() - 0.5) * 10)));
    }, 1500);
    return () => clearInterval(timer);
  }, [breakers]);

  const toggleBreaker = (key) => {
    if (isSimulatingShort && key === 'mccb1') {
      addLog('warning', 'Kritik Ariza: Kisa devre aktifken Motor Salteri kapatilamaz!');
      return;
    }
    
    setBreakers(prev => {
      const next = { ...prev, [key]: !prev[key] };
      playSynthBeep(next[key] ? 880 : 440, 0.15, 'triangle');
      addLog('info', `${key.toUpperCase()} salteri ${next[key] ? 'KAPATILDI (Enerji Var)' : 'ACILDI (Enerji Kesildi)'}.`);
      return next;
    });
  };

  const addLog = (type, text) => {
    const time = new Date().toTimeString().split(' ')[0];
    setLogs(prev => [{ time, type, text }, ...prev.slice(0, 15)]);
  };

  const handleSimulateShortCircuit = () => {
    if (!breakers.acb || !breakers.mccb1) {
      addLog('warning', 'Simulasyon baslatilamadi: Akim yolu acik (Şebeke veya Motor Salteri acik olmali).');
      return;
    }
    
    setIsSimulatingShort(true);
    setAlarmActive(true);
    addLog('error', 'Kritik Ariza: Motor Feeder hatinda kisa devre olustu! Akim yukseliyor...');
    playSynthBeep(120, 0.4, 'sawtooth');

    setTimeout(() => {
      // Auto trip MCCB1
      setBreakers(prev => ({ ...prev, mccb1: false }));
      playSynthBeep(330, 0.6, 'sawtooth');
      addLog('error', 'KORUMA TRIP: MCCB1 (Motor Salteri) kisa devre koruma sebebiyle TRIP etti!');
      setIsSimulatingShort(false);
    }, 1500);
  };

  const handleResetAlarm = () => {
    setAlarmActive(false);
    addLog('info', 'Alarm resetlendi. Sistem normale dondu.');
    playSynthBeep(660, 0.2, 'sine');
  };

  return (
    <div className="grid-cols-3" style={{ gap: '24px' }}>
      {/* Schematic Diagram Canvas */}
      <div className="card" style={{ gridColumn: 'span 2', minHeight: '480px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--accent-cyan)' }}>Tek Hat Seması (Single Line Diagram)</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Kesicilere tiklayarak akim yollarini kontrol edin ve koruma simulasyonunu test edin.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              className={`btn ${alarmActive ? 'btn-danger' : 'btn-secondary'}`} 
              style={{ padding: '8px 12px', fontSize: '12px' }}
              onClick={alarmActive ? handleResetAlarm : handleSimulateShortCircuit}
              disabled={isSimulatingShort}
            >
              {isSimulatingShort ? 'Simule Ediliyor...' : alarmActive ? 'Alarmi Resetle' : 'Kisa Devre Simule Et'}
            </button>
          </div>
        </div>

        {/* Dynamic SVG Schematic */}
        <div style={{ 
          flex: 1, 
          background: 'rgba(0,0,0,0.4)', 
          borderRadius: '12px', 
          border: '1px solid var(--border-color)', 
          position: 'relative', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          overflow: 'hidden'
        }}>
          {isSimulatingShort && (
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(239, 68, 68, 0.08)',
              animation: 'pulse 0.2s infinite alternate',
              pointerEvents: 'none',
              zIndex: 10
            }} />
          )}

          <svg width="100%" height="380" viewBox="0 0 700 380" style={{ pointerEvents: 'auto' }}>
            {/* Grid Pattern Background */}
            <defs>
              <pattern id="sld-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="1"/>
              </pattern>
              
              <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glow-red" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <rect width="100%" height="100%" fill="url(#sld-grid)" />

            {/* Grid Power Source Line */}
            <text x="50" y="45" fill="var(--text-secondary)" fontSize="11" fontWeight="700">400V SEBEKE</text>
            <circle cx="50" cy="70" r="8" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" />
            <circle cx="50" cy="78" r="8" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" />
            
            {/* Path: Source -> ACB */}
            <line 
              x1="50" y1="86" x2="140" y2="86" 
              stroke={breakers.acb ? 'var(--accent-cyan)' : '#4a5568'} 
              strokeWidth="3" 
              filter={breakers.acb ? 'url(#glow-cyan)' : 'none'}
              strokeDasharray={breakers.acb ? '5 5' : 'none'}
              style={{ animation: breakers.acb ? 'dash 10s linear infinite' : 'none' }}
            />
            
            {/* ACB (Air Circuit Breaker) Switch */}
            <g transform="translate(140, 66)" style={{ cursor: 'pointer' }} onClick={() => toggleBreaker('acb')}>
              <rect x="0" y="0" width="60" height="40" rx="4" fill="var(--bg-card)" stroke={breakers.acb ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
              <text x="30" y="18" fill="var(--text-primary)" fontSize="10" fontWeight="bold" textAnchor="middle">ACB 2500A</text>
              <text x="30" y="32" fill={breakers.acb ? '#48bb78' : '#e53e3e'} fontSize="9" fontWeight="bold" textAnchor="middle">
                {breakers.acb ? 'KAPALI (ON)' : 'ACIK (OFF)'}
              </text>
            </g>

            {/* Main Busbar */}
            <line 
              x1="200" y1="86" x2="200" y2="300" 
              stroke={breakers.acb ? 'var(--accent-cyan)' : '#4a5568'} 
              strokeWidth="5"
              filter={breakers.acb ? 'url(#glow-cyan)' : 'none'}
            />
            <text x="180" y="193" fill="var(--text-secondary)" fontSize="11" fontWeight="700" transform="rotate(-90 180 193)">ANA BARA (BUSBAR)</text>

            {/* Feeder 1: Motor 75kW */}
            <g transform="translate(200, 110)">
              {/* Connection line to MCCB1 */}
              <line 
                x1="0" y1="0" x2="80" y2="0" 
                stroke={breakers.acb && breakers.mccb1 ? (isSimulatingShort ? '#f56565' : 'var(--accent-cyan)') : '#4a5568'} 
                strokeWidth="2"
                filter={breakers.acb && breakers.mccb1 ? (isSimulatingShort ? 'url(#glow-red)' : 'url(#glow-cyan)') : 'none'}
                strokeDasharray={breakers.acb && breakers.mccb1 ? '5 5' : 'none'}
                style={{ animation: breakers.acb && breakers.mccb1 ? 'dash 8s linear infinite' : 'none' }}
              />
              
              {/* MCCB1 Switch */}
              <g transform="translate(80, -20)" style={{ cursor: 'pointer' }} onClick={() => toggleBreaker('mccb1')}>
                <rect x="0" y="0" width="70" height="40" rx="4" fill="var(--bg-card)" stroke={breakers.acb && breakers.mccb1 ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
                <text x="35" y="16" fill="var(--text-primary)" fontSize="9" fontWeight="bold" textAnchor="middle">MCCB1 (Motor)</text>
                <text x="35" y="30" fill={breakers.mccb1 ? '#48bb78' : '#e53e3e'} fontSize="9" fontWeight="bold" textAnchor="middle">
                  {breakers.mccb1 ? 'KAPALI' : 'ACIK'}
                </text>
              </g>

              {/* Line to Load */}
              <line 
                x1="150" y1="0" x2="240" y2="0" 
                stroke={breakers.acb && breakers.mccb1 ? (isSimulatingShort ? '#f56565' : 'var(--accent-cyan)') : '#4a5568'} 
                strokeWidth="2"
                filter={breakers.acb && breakers.mccb1 ? (isSimulatingShort ? 'url(#glow-red)' : 'none') : 'none'}
              />
              
              {/* Motor Load representation */}
              <g transform="translate(240, -18)">
                <circle cx="20" cy="18" r="18" fill="var(--bg-card)" stroke={breakers.acb && breakers.mccb1 ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
                <text x="20" y="22" fill="var(--text-primary)" fontSize="11" fontWeight="bold" textAnchor="middle">M</text>
                <text x="45" y="15" fill="var(--text-primary)" fontSize="10" fontWeight="bold">Motor 75kW</text>
                <text x="45" y="27" fill="var(--text-secondary)" fontSize="9">
                  {breakers.acb && breakers.mccb1 ? (isSimulatingShort ? 'AŞIRI AKIM' : '400V | 135A') : 'Enerji Yok'}
                </text>
              </g>
            </g>

            {/* Feeder 2: Aux Feed */}
            <g transform="translate(200, 180)">
              <line 
                x1="0" y1="0" x2="80" y2="0" 
                stroke={breakers.acb && breakers.mccb2 ? 'var(--accent-cyan)' : '#4a5568'} 
                strokeWidth="2"
                strokeDasharray={breakers.acb && breakers.mccb2 ? '5 5' : 'none'}
                style={{ animation: breakers.acb && breakers.mccb2 ? 'dash 12s linear infinite' : 'none' }}
              />
              <g transform="translate(80, -20)" style={{ cursor: 'pointer' }} onClick={() => toggleBreaker('mccb2')}>
                <rect x="0" y="0" width="70" height="40" rx="4" fill="var(--bg-card)" stroke={breakers.acb && breakers.mccb2 ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
                <text x="35" y="16" fill="var(--text-primary)" fontSize="9" fontWeight="bold" textAnchor="middle">MCCB2 (Yard.)</text>
                <text x="35" y="30" fill={breakers.mccb2 ? '#48bb78' : '#e53e3e'} fontSize="9" fontWeight="bold" textAnchor="middle">
                  {breakers.mccb2 ? 'KAPALI' : 'ACIK'}
                </text>
              </g>
              <line x1="150" y1="0" x2="240" y2="0" stroke={breakers.acb && breakers.mccb2 ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
              <g transform="translate(240, -18)">
                <rect x="0" y="5" width="40" height="26" rx="3" fill="var(--bg-card)" stroke={breakers.acb && breakers.mccb2 ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
                <text x="20" y="21" fill="var(--text-primary)" fontSize="9" fontWeight="bold" textAnchor="middle">X1</text>
                <text x="48" y="15" fill="var(--text-primary)" fontSize="10" fontWeight="bold">Dagitim Barasi</text>
                <text x="48" y="27" fill="var(--text-secondary)" fontSize="9">
                  {breakers.acb && breakers.mccb2 ? '400V | 110A' : 'Enerji Yok'}
                </text>
              </g>
            </g>

            {/* Feeder 3: PLC Control System */}
            <g transform="translate(200, 250)">
              <line 
                x1="0" y1="0" x2="80" y2="0" 
                stroke={breakers.acb && breakers.plc ? 'var(--accent-cyan)' : '#4a5568'} 
                strokeWidth="2"
                strokeDasharray={breakers.acb && breakers.plc ? '5 5' : 'none'}
                style={{ animation: breakers.acb && breakers.plc ? 'dash 15s linear infinite' : 'none' }}
              />
              <g transform="translate(80, -20)" style={{ cursor: 'pointer' }} onClick={() => toggleBreaker('plc')}>
                <rect x="0" y="0" width="70" height="40" rx="4" fill="var(--bg-card)" stroke={breakers.acb && breakers.plc ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
                <text x="35" y="16" fill="var(--text-primary)" fontSize="9" fontWeight="bold" textAnchor="middle">MCB 6A (PLC)</text>
                <text x="35" y="30" fill={breakers.plc ? '#48bb78' : '#e53e3e'} fontSize="9" fontWeight="bold" textAnchor="middle">
                  {breakers.plc ? 'KAPALI' : 'ACIK'}
                </text>
              </g>
              
              {/* Transformer to 24VDC */}
              <line x1="150" y1="0" x2="190" y2="0" stroke={breakers.acb && breakers.plc ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
              <g transform="translate(190, -15)">
                <polygon points="0,0 20,15 0,30" fill="none" stroke={breakers.acb && breakers.plc ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
                <polygon points="10,0 30,15 10,30" fill="none" stroke={breakers.acb && breakers.plc ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
              </g>
              <line x1="220" y1="0" x2="240" y2="0" stroke={breakers.acb && breakers.plc ? '#48bb78' : '#4a5568'} strokeWidth="2" />
              
              <g transform="translate(240, -18)">
                <rect x="0" y="5" width="40" height="26" rx="3" fill="var(--bg-card)" stroke={breakers.acb && breakers.plc ? '#48bb78' : '#4a5568'} strokeWidth="2" />
                <text x="20" y="21" fill="#48bb78" fontSize="9" fontWeight="bold" textAnchor="middle">24V</text>
                <text x="48" y="15" fill="var(--text-primary)" fontSize="10" fontWeight="bold">PLC & Otomasyon</text>
                <text x="48" y="27" fill="var(--text-secondary)" fontSize="9">
                  {breakers.acb && breakers.plc ? '24VDC | 8.5A' : 'Enerji Yok'}
                </text>
              </g>
            </g>

            {/* Feeder 4: Capacitor Bank (Kompansazyon) */}
            <g transform="translate(200, 320)">
              <line 
                x1="0" y1="0" x2="80" y2="0" 
                stroke={breakers.acb && breakers.cap ? 'var(--accent-cyan)' : '#4a5568'} 
                strokeWidth="2"
                strokeDasharray={breakers.acb && breakers.cap ? '5 5' : 'none'}
                style={{ animation: breakers.acb && breakers.cap ? 'dash 10s linear infinite' : 'none' }}
              />
              <g transform="translate(80, -20)" style={{ cursor: 'pointer' }} onClick={() => toggleBreaker('cap')}>
                <rect x="0" y="0" width="70" height="40" rx="4" fill="var(--bg-card)" stroke={breakers.acb && breakers.cap ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
                <text x="35" y="16" fill="var(--text-primary)" fontSize="9" fontWeight="bold" textAnchor="middle">MCCB3 (Komp)</text>
                <text x="35" y="30" fill={breakers.cap ? '#48bb78' : '#e53e3e'} fontSize="9" fontWeight="bold" textAnchor="middle">
                  {breakers.cap ? 'KAPALI' : 'ACIK'}
                </text>
              </g>
              <line x1="150" y1="0" x2="240" y2="0" stroke={breakers.acb && breakers.cap ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="2" />
              <g transform="translate(240, -18)">
                {/* Capacitor symbol */}
                <line x1="10" y1="5" x2="10" y2="31" stroke={breakers.acb && breakers.cap ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="3" />
                <line x1="18" y1="5" x2="18" y2="31" stroke={breakers.acb && breakers.cap ? 'var(--accent-cyan)' : '#4a5568'} strokeWidth="3" />
                <text x="48" y="15" fill="var(--text-primary)" fontSize="10" fontWeight="bold">Kondansator Grubu</text>
                <text x="48" y="27" fill="var(--text-secondary)" fontSize="9">
                  {breakers.acb && breakers.cap ? '50 kVAR Aktif' : 'Pasif'}
                </text>
              </g>
            </g>
          </svg>

          {/* Glowing neon path style injection */}
          <style>{`
            @keyframes dash {
              to {
                stroke-dashoffset: -100;
              }
            }
            @keyframes pulse {
              from { background-color: rgba(239, 68, 68, 0.03); }
              to { background-color: rgba(239, 68, 68, 0.15); }
            }
          `}</style>
        </div>
      </div>

      {/* Operational Metrics & Event Logs */}
      <div className="card" style={{ gridColumn: 'span 1', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)' }}>Dinamik Ölçüm & Alarmlar</h3>
        
        {/* Real-time metrics grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Bar Voltaji</span>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{gridVoltage} V</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Aktif Guc</span>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{activePower} kW</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Guc Faktoru (Cosφ)</span>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: breakers.cap ? '#48bb78' : '#ecc94b', fontFamily: 'var(--font-mono)' }}>
              {breakers.acb ? (breakers.cap ? '0.99' : '0.86') : '0.00'}
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Sistem Frekansi</span>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>50.02 Hz</div>
          </div>
        </div>

        {/* Alarm Banner */}
        {alarmActive && (
          <div className="alert alert-danger" style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '16px', animation: 'pulse 1s infinite alternate' }}>
            <AlertTriangle size={18} className="text-danger" />
            <div>
              <strong style={{ fontSize: '12px' }}>Kritik Sebeke Alarmi!</strong>
              <p style={{ fontSize: '11px', margin: 0 }}>E-2041: Motor feeder kisa devre korumasi aktif.</p>
            </div>
          </div>
        )}

        {/* Logs Console */}
        <h4 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Operasyonel Olay Günlüğü</h4>
        <div style={{ 
          flex: 1, 
          background: 'rgba(0,0,0,0.5)', 
          border: '1px solid var(--border-color)', 
          borderRadius: '8px', 
          padding: '12px', 
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          overflowY: 'auto',
          maxHeight: '220px'
        }}>
          {logs.map((log, index) => (
            <div key={index} style={{ marginBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '4px' }}>
              <span style={{ color: 'var(--text-secondary)', marginRight: '6px' }}>[{log.time}]</span>
              <span style={{ 
                color: log.type === 'error' ? '#f56565' : log.type === 'warning' ? '#ecc94b' : 'var(--accent-cyan)',
                marginRight: '6px',
                fontWeight: 'bold'
              }}>[{log.type.toUpperCase()}]</span>
              <span style={{ color: 'var(--text-primary)' }}>{log.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. PLC I/O MAPPING & MODBUS CONFIGURATOR
// ==========================================
export const PlcMapping = () => {
  const [plcModel, setPlcModel] = useState('Siemens-S71200');
  const [mappings, setMappings] = useState([
    { id: '1', deviceName: 'Acil Durum Stop Butonu (E-Stop)', type: 'DI', address: 'I0.0', desc: 'Panel kapagi acil stop serisi.' },
    { id: '2', deviceName: 'Ana Salter Acik/Kapali Durumu', type: 'DI', address: 'I0.1', desc: 'ACB yardimci kontak durumu.' },
    { id: '3', deviceName: 'Kabin Fan Kontak Sensoru', type: 'DI', address: 'I0.2', desc: 'Termal kontrol geri besleme.' },
    { id: '4', deviceName: 'Pano Sicaklik Sensoru (PT100)', type: 'AI', address: 'IW64', desc: 'Ic ortam sicaklik analog degeri.' },
    { id: '5', deviceName: 'Siren ve Alarm Kornasi', type: 'DO', address: 'Q0.0', desc: 'Ariza durumunda sesli ihbar.' },
    { id: '6', deviceName: 'Fan Motoru Kontaktoru', type: 'DO', address: 'Q0.1', desc: 'Sogutma motoru kontaktor bobini.' }
  ]);

  const [newDeviceName, setNewDeviceName] = useState('');
  const [newType, setNewType] = useState('DI');
  const [newAddress, setNewAddress] = useState('I0.3');
  const [newDesc, setNewDesc] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const handleAddMapping = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!newDeviceName.trim()) {
      setValidationError('Cihaz adi bos birakilamaz.');
      return;
    }

    // Address prefix checks based on type and PLC model
    const isSiemens = plcModel === 'Siemens-S71200';
    const isDI = newType === 'DI';
    const isDO = newType === 'DO';
    const isAI = newType === 'AI';

    if (isSiemens) {
      if (isDI && !newAddress.startsWith('I')) {
        setValidationError('Siemens icin Digital Input adresi "I" ile baslamalidir. Ornek: I0.3');
        return;
      }
      if (isDO && !newAddress.startsWith('Q')) {
        setValidationError('Siemens icin Digital Output adresi "Q" ile baslamalidir. Ornek: Q0.2');
        return;
      }
      if (isAI && !newAddress.startsWith('IW')) {
        setValidationError('Siemens icin Analog Input adresi "IW" ile baslamalidir. Ornek: IW96');
        return;
      }
    } else {
      // Fatek / Veichi mapping checks
      if (isDI && !newAddress.startsWith('X')) {
        setValidationError('Modbus PLC için Giriş adresi "X" ile başlamalıdır. Örn: X4');
        return;
      }
      if (isDO && !newAddress.startsWith('Y')) {
        setValidationError('Modbus PLC için Çıkış adresi "Y" ile başlamalıdır. Örn: Y2');
        return;
      }
      if (isAI && !newAddress.startsWith('R')) {
        setValidationError('Modbus PLC için Analog adresi "R" ile başlamalıdır. Örn: R4002');
        return;
      }
    }

    // Duplication check
    if (mappings.some(m => m.address.toLowerCase() === newAddress.toLowerCase())) {
      setValidationError(`Bu PLC adresi (${newAddress}) zaten baska bir komponente atanmis!`);
      return;
    }

    const newMap = {
      id: Date.now().toString(),
      deviceName: newDeviceName,
      type: newType,
      address: newAddress,
      desc: newDesc || 'Manuel atanan otomasyon bileseni.'
    };

    setMappings(prev => [...prev, newMap]);
    setNewDeviceName('');
    setNewDesc('');
    
    // Auto-increment default address
    if (newType === 'DI') {
      const match = newAddress.match(/\d+$/);
      if (match) {
        const nextNum = parseInt(match[0]) + 1;
        setNewAddress(newAddress.replace(/\d+$/, nextNum));
      }
    }

    playSynthBeep(600, 0.1, 'sine');
  };

  const handleRemove = (id) => {
    setMappings(prev => prev.filter(m => m.id !== id));
    playSynthBeep(350, 0.15, 'sawtooth');
  };

  const handleExportCSV = () => {
    setIsExporting(true);
    playSynthBeep(520, 0.25, 'sine');
    
    setTimeout(() => {
      // Format as Siemens TIA Portal importable Tag CSV
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "Name,Path,Data Type,Logical Address,Comment\r\n";
      
      mappings.forEach(m => {
        const dataType = m.type === 'AI' ? 'Int' : 'Bool';
        csvContent += `"${m.deviceName}","Tag Table","${dataType}","%${m.address}","${m.desc}"\r\n`;
      });
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Promek_${plcModel}_PLC_Tags.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setIsExporting(false);
      playSynthBeep(880, 0.15, 'sine');
    }, 1200);
  };

  return (
    <div className="grid-cols-3" style={{ gap: '24px' }}>
      {/* Configuration Form */}
      <div className="card" style={{ gridColumn: 'span 1' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)' }}>PLC Donanım Seçimi</h3>
        
        <div className="form-group">
          <label>PLC Model ve İşlemci Serisi</label>
          <select value={plcModel} onChange={(e) => {
            setPlcModel(e.target.value);
            // reset default addresses format
            if (e.target.value === 'Siemens-S71200') {
              setNewAddress('I0.3');
            } else {
              setNewAddress('X4');
            }
          }} className="form-control">
            <option value="Siemens-S71200">Siemens S7-1200 (TIA Portal v18)</option>
            <option value="Veichi-V5">Veichi V5-MC Core (Modbus TCP)</option>
            <option value="Fatek-FBs">Fatek FBs Series (WinProladder)</option>
          </select>
        </div>

        <h4 style={{ fontSize: '13px', fontWeight: '700', marginTop: '24px', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
          Yeni Saha Sinyali Eşleştir
        </h4>
        
        <form onSubmit={handleAddMapping}>
          <div className="form-group">
            <label>Cihaz / Sinyal Adı</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Örn: Termik Röle Kontak"
              value={newDeviceName}
              onChange={(e) => setNewDeviceName(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Sinyal Tipi</label>
              <select value={newType} onChange={(e) => {
                setNewType(e.target.value);
                // switch address defaults
                if (plcModel === 'Siemens-S71200') {
                  setNewAddress(e.target.value === 'DI' ? 'I0.3' : e.target.value === 'DO' ? 'Q0.2' : 'IW96');
                } else {
                  setNewAddress(e.target.value === 'DI' ? 'X4' : e.target.value === 'DO' ? 'Y2' : 'R4002');
                }
              }} className="form-control">
                <option value="DI">Dijital Giriş (DI)</option>
                <option value="DO">Dijital Çıkış (DO)</option>
                <option value="AI">Analog Giriş (AI)</option>
              </select>
            </div>
            <div className="form-group">
              <label>PLC Adresi</label>
              <input 
                type="text" 
                className="form-control" 
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>İşlev Açıklaması</label>
            <textarea 
              className="form-control" 
              rows="2"
              placeholder="Komponentin panodaki ana işlevi..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              style={{ resize: 'none' }}
            />
          </div>

          {validationError && (
            <div style={{ color: '#e53e3e', fontSize: '11px', marginBottom: '12px', fontWeight: 'bold' }}>
              ⚠️ {validationError}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
            <Plus size={16} /> Sinyal Eşlemini Ekle
          </button>
        </form>
      </div>

      {/* Visual Terminal Blocks and Mappings Matrix */}
      <div className="card" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Aktif PLC G/Ç Haritası (Register Map)</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Panodaki fiziksel kabloların PLC içerisindeki mantıksal adres eşleşmeleri aşağıda listelenmiştir.</p>
          </div>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '8px 16px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', borderColor: 'var(--accent-cyan)' }}
            onClick={handleExportCSV}
            disabled={isExporting}
          >
            {isExporting ? <RefreshCw size={14} className="spin" /> : <Download size={14} />}
            {isExporting ? 'CSV Hazirlaniyor...' : 'TIA Portal CSV Aktar'}
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', maxHeight: '380px' }}>
          <table className="table" style={{ width: '100%', fontSize: '12.5px' }}>
            <thead>
              <tr>
                <th>Saha Komponent / Değişken</th>
                <th>Sinyal Türü</th>
                <th>Donanım Register Adresi</th>
                <th>Açıklama</th>
                <th style={{ textAlign: 'center' }}>Eylem</th>
              </tr>
            </thead>
            <tbody>
              {mappings.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ 
                        width: '8px', height: '8px', borderRadius: '50%',
                        background: m.type === 'DI' ? '#3182ce' : m.type === 'DO' ? '#38a169' : '#d69e2e',
                        display: 'inline-block'
                      }} />
                      <strong>{m.deviceName}</strong>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${m.type === 'DI' ? 'badge-info' : m.type === 'DO' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '10px' }}>
                      {m.type === 'DI' ? 'Digital Input' : m.type === 'DO' ? 'Digital Output' : 'Analog Input'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', color: 'var(--accent-cyan)', background: 'rgba(0, 242, 254, 0.05)', padding: '2px 6px', borderRadius: '4px' }}>
                      %{m.address}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{m.desc}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button 
                      onClick={() => handleRemove(m.id)}
                      className="btn-icon" 
                      style={{ color: '#e53e3e', background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                      title="Eşleşmeyi Sil"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {mappings.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
              Herhangi bir PLC sinyal eşlemesi bulunmuyor. Sol taraftan ekleme yapabilirsiniz.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. LME COPPER/ALUMINUM HEDGING SIMULATOR
// ==========================================
export const LmeHedgingSimulator = () => {
  const [copperHedge, setCopperHedge] = useState(50); // percentage
  const [copperQty, setCopperQty] = useState(4.2);    // Tons
  const [aluminumHedge, setAluminumHedge] = useState(30);
  const [aluminumQty, setAluminumQty] = useState(2.8);
  const [duration, setDuration] = useState(6); // Months
  const [volatility, setVolatility] = useState(15); // Volatility %
  const [trend, setTrend] = useState('bullish'); // bullish, bearish, sideways
  
  const [simulationData, setSimulationData] = useState([]);
  const [summary, setSummary] = useState({
    hedgedCost: 0,
    floatingCost: 0,
    savings: 0,
    riskExposure: 'Medium'
  });

  const BASE_COPPER_PRICE = 9820; // USD/Ton
  const BASE_ALUMINUM_PRICE = 2450; // USD/Ton

  const runSimulation = () => {
    const months = duration;
    let dataPoints = [];
    
    let currentCop = BASE_COPPER_PRICE;
    let currentAlu = BASE_ALUMINUM_PRICE;

    let totalHedgedCop = 0;
    let totalFloatCop = 0;
    let totalHedgedAlu = 0;
    let totalFloatAlu = 0;

    // Monthly copper/alu requirements
    const monthlyCopQty = copperQty / months;
    const monthlyAluQty = aluminumQty / months;

    // Price index starting points
    for (let m = 0; m <= months; m++) {
      // Trend calculation
      let trendFactor = 0;
      if (trend === 'bullish') trendFactor = 0.02; // +2% per month
      if (trend === 'bearish') trendFactor = -0.015; // -1.5% per month
      
      // Random walk with volatility
      const randCop = (Math.random() - 0.5) * (volatility / 100) + trendFactor;
      const randAlu = (Math.random() - 0.5) * (volatility / 100) + trendFactor;

      if (m > 0) {
        currentCop = +(currentCop * (1 + randCop)).toFixed(1);
        currentAlu = +(currentAlu * (1 + randAlu)).toFixed(1);
      }

      // Cost calculation
      // Hedged portion is locked at base price. Floating portion buys at current spot price.
      const copHedgeFrac = copperHedge / 100;
      const aluHedgeFrac = aluminumHedge / 100;

      const monthlyHedgedCostCop = (BASE_COPPER_PRICE * copHedgeFrac + currentCop * (1 - copHedgeFrac)) * monthlyCopQty;
      const monthlyFloatCostCop = currentCop * monthlyCopQty;

      const monthlyHedgedCostAlu = (BASE_ALUMINUM_PRICE * aluHedgeFrac + currentAlu * (1 - aluHedgeFrac)) * monthlyAluQty;
      const monthlyFloatCostAlu = currentAlu * monthlyAluQty;

      if (m > 0) {
        totalHedgedCop += monthlyHedgedCostCop;
        totalFloatCop += monthlyFloatCostCop;
        totalHedgedAlu += monthlyHedgedCostAlu;
        totalFloatAlu += monthlyFloatCostAlu;
      }

      dataPoints.push({
        month: `Ay ${m}`,
        copPrice: currentCop,
        aluPrice: currentAlu,
        cumulativeHedged: Math.round(totalHedgedCop + totalHedgedAlu),
        cumulativeFloat: Math.round(totalFloatCop + totalFloatAlu)
      });
    }

    setSimulationData(dataPoints);

    const hedgedCost = Math.round(totalHedgedCop + totalHedgedAlu);
    const floatingCost = Math.round(totalFloatCop + totalFloatAlu);
    const savings = floatingCost - hedgedCost;

    // Determine risk level based on floating percentage and volatility
    const avgHedge = (copperHedge + aluminumHedge) / 2;
    let risk = 'Yüksek';
    if (avgHedge > 70 && volatility < 20) risk = 'Düşük';
    else if (avgHedge > 35) risk = 'Orta';

    setSummary({
      hedgedCost,
      floatingCost,
      savings,
      riskExposure: risk
    });
  };

  // Re-run simulation when inputs change
  useEffect(() => {
    runSimulation();
  }, [copperHedge, copperQty, aluminumHedge, aluminumQty, duration, volatility, trend]);

  return (
    <div className="grid-cols-3" style={{ gap: '24px' }}>
      {/* Simulation Controls */}
      <div className="card" style={{ gridColumn: 'span 1' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)' }}>LME Risk Simülatörü</h3>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
          Londra Metal Borsası (LME) emtia dalgalanmalarına karşı hedging (fiyat sabitleme) stratejinizi test edin.
        </p>

        {/* Copper configs */}
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '16px' }}>
          <h4 style={{ fontSize: '13px', color: 'var(--accent-cyan)', fontWeight: '700', display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>Bakır Satın Alımı</span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Güncel LME: ${BASE_COPPER_PRICE}/Ton</span>
          </h4>
          <div className="form-group" style={{ marginBottom: '8px' }}>
            <label style={{ fontSize: '11px' }}>Kullanılacak Bakır Metrajı (Ton)</label>
            <input 
              type="number" step="0.1" className="form-control" 
              value={copperQty} onChange={(e) => setCopperQty(Math.max(0.1, parseFloat(e.target.value) || 0.1))} 
            />
          </div>
          <div className="form-group" style={{ marginBottom: '0' }}>
            <label style={{ fontSize: '11px', display: 'flex', justifyContent: 'space-between' }}>
              <span>Hedge (Fiyat Sabitleme) Oranı</span>
              <strong>%{copperHedge}</strong>
            </label>
            <input 
              type="range" min="0" max="100" step="5" style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
              value={copperHedge} onChange={(e) => setCopperHedge(parseInt(e.target.value))} 
            />
          </div>
        </div>

        {/* Aluminum configs */}
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '16px' }}>
          <h4 style={{ fontSize: '13px', color: '#38a169', fontWeight: '700', display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>Alüminyum Satın Alımı</span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Güncel LME: ${BASE_ALUMINUM_PRICE}/Ton</span>
          </h4>
          <div className="form-group" style={{ marginBottom: '8px' }}>
            <label style={{ fontSize: '11px' }}>Kullanılacak Alüminyum Metrajı (Ton)</label>
            <input 
              type="number" step="0.1" className="form-control" 
              value={aluminumQty} onChange={(e) => setAluminumQty(Math.max(0.1, parseFloat(e.target.value) || 0.1))} 
            />
          </div>
          <div className="form-group" style={{ marginBottom: '0' }}>
            <label style={{ fontSize: '11px', display: 'flex', justifyContent: 'space-between' }}>
              <span>Hedge (Fiyat Sabitleme) Oranı</span>
              <strong>%{aluminumHedge}</strong>
            </label>
            <input 
              type="range" min="0" max="100" step="5" style={{ width: '100%', accentColor: '#38a169' }}
              value={aluminumHedge} onChange={(e) => setAluminumHedge(parseInt(e.target.value))} 
            />
          </div>
        </div>

        {/* Macro parameters */}
        <div className="form-group">
          <label>Proje Vadesi (Süre)</label>
          <select value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className="form-control">
            <option value="3">3 Ay</option>
            <option value="6">6 Ay</option>
            <option value="12">12 Ay (Uzun Vade)</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label>Piyasa Trendi</label>
            <select value={trend} onChange={(e) => setTrend(e.target.value)} className="form-control">
              <option value="bullish">Yukarı (Bullish)</option>
              <option value="bearish">Aşağı (Bearish)</option>
              <option value="sideways">Yatay (Sideways)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Fiyat Oynaklığı (Vol)</label>
            <select value={volatility} onChange={(e) => setVolatility(parseInt(e.target.value))} className="form-control">
              <option value="5">%5 (Düşük)</option>
              <option value="15">%15 (Normal)</option>
              <option value="30">%30 (Yüksek)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Charts & Cost Benefit Analysis */}
      <div className="card" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Maliyet Karşılaştırması ve Risk Analizi</h3>
        
        {/* KPI Panel */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div style={{ borderLeft: '3px solid var(--accent-cyan)', background: 'rgba(255,255,255,0.01)', padding: '12px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>HEDGED PLAN MALIYETI</span>
            <div style={{ fontSize: '20px', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>${summary.hedgedCost.toLocaleString()}</div>
            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Fiyat dalgalanmalarina karsi korumali.</span>
          </div>
          <div style={{ borderLeft: '3px solid #718096', background: 'rgba(255,255,255,0.01)', padding: '12px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>YÜZEN (FLOATING) MALIYET</span>
            <div style={{ fontSize: '20px', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>${summary.floatingCost.toLocaleString()}</div>
            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Piyasa spot fiyatlarina endeksli.</span>
          </div>
          <div style={{ 
            borderLeft: `3px solid ${summary.savings >= 0 ? '#48bb78' : '#e53e3e'}`, 
            background: summary.savings >= 0 ? 'rgba(72, 187, 120, 0.05)' : 'rgba(229, 62, 62, 0.05)', 
            padding: '12px' 
          }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {summary.savings >= 0 ? 'HEDGE ILE ELDE EDILEN NET TASARRUF' : 'FLOATING ALIMDA EKSTRA MALIYET'}
            </span>
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 'bold', 
              color: summary.savings >= 0 ? '#48bb78' : '#e53e3e',
              fontFamily: 'var(--font-mono)' 
            }}>
              {summary.savings >= 0 ? '+' : ''}${summary.savings.toLocaleString()}
            </div>
            <span style={{ fontSize: '10px', fontWeight: '500' }}>
              Risk Seviyesi: <span style={{ color: summary.riskExposure === 'Düşük' ? '#48bb78' : summary.riskExposure === 'Orta' ? '#ecc94b' : '#e53e3e' }}>{summary.riskExposure}</span>
            </span>
          </div>
        </div>

        {/* Dynamic Trajectory chart representation (SVG drawing) */}
        <div style={{ flex: 1, minHeight: '220px', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '10px' }}>Emtia Alım Maliyeti Seyri (Projeksiyon)</h4>
          
          <div style={{ flex: 1, position: 'relative', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px', background: 'rgba(0,0,0,0.2)' }}>
            {simulationData.length > 0 && (
              <svg width="100%" height="160" viewBox="0 0 500 100" preserveAspectRatio="none">
                {/* Horizontal guide lines */}
                <line x1="0" y1="25" x2="500" y2="25" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                <line x1="0" y1="75" x2="500" y2="75" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                
                {/* Float trajectory path */}
                <path
                  d={(() => {
                    const maxVal = Math.max(...simulationData.map(d => Math.max(d.cumulativeFloat, d.cumulativeHedged)));
                    const points = simulationData.map((d, i) => {
                      const x = (i / (simulationData.length - 1)) * 500;
                      const y = 90 - (d.cumulativeFloat / maxVal) * 80;
                      return `${x},${y}`;
                    });
                    return `M ${points.join(' L ')}`;
                  })()}
                  fill="none"
                  stroke="#718096"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                />

                {/* Hedged trajectory path */}
                <path
                  d={(() => {
                    const maxVal = Math.max(...simulationData.map(d => Math.max(d.cumulativeFloat, d.cumulativeHedged)));
                    const points = simulationData.map((d, i) => {
                      const x = (i / (simulationData.length - 1)) * 500;
                      const y = 90 - (d.cumulativeHedged / maxVal) * 80;
                      return `${x},${y}`;
                    });
                    return `M ${points.join(' L ')}`;
                  })()}
                  fill="none"
                  stroke="var(--accent-cyan)"
                  strokeWidth="3.5"
                  filter="url(#glow-cyan)"
                />
              </svg>
            )}
            
            {/* Chart Legend */}
            <div style={{ display: 'flex', gap: '20px', marginTop: '10px', fontSize: '11px', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '12px', height: '3px', background: 'var(--accent-cyan)' }} />
                <span style={{ color: 'var(--text-primary)' }}>Hedged Stratejisi Kümülatif Maliyet</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '12px', height: '3px', background: '#718096', borderStyle: 'dashed' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Floating (Piyasa Spot Alım) Maliyeti</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 4. Figma-Style Collaboration & Comments
// ==========================================
export const ProjectCollaboration = ({ activeComments, onAddComment, onRemoveComment, onlineUsers = [] }) => {
  const [commentText, setCommentText] = useState('');
  const [activeAuthor, setActiveAuthor] = useState('Onur Agca (Mühendis)');
  
  const submitComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    
    onAddComment({
      text: commentText,
      author: activeAuthor,
      x: 100 + Math.floor(Math.random() * 200),
      y: 100 + Math.floor(Math.random() * 150)
    });
    setCommentText('');
    playSynthBeep(720, 0.1, 'sine');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Active Avatars & Status */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        paddingBottom: '12px', 
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Users size={16} className="text-cyan" />
          <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Canlı İşbirliği Odası</span>
        </div>
        
        {/* Avatars */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {onlineUsers.map((user, idx) => (
            <div 
              key={idx} 
              style={{
                width: '26px', height: '26px', borderRadius: '50%',
                background: user.color || 'var(--accent-cyan)',
                color: '#fff',
                fontSize: '11px', fontWeight: 'bold',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '2px solid var(--bg-card)',
                boxShadow: '0 0 5px rgba(0,0,0,0.5)',
                position: 'relative',
                cursor: 'pointer'
              }}
              title={`${user.name} (${user.role}) - Çevrimiçi`}
            >
              {user.initials}
              <span style={{
                position: 'absolute', bottom: '0', right: '0',
                width: '6px', height: '6px', borderRadius: '50%',
                background: '#48bb78', border: '1px solid #fff'
              }} />
            </div>
          ))}
        </div>
      </div>

      {/* Discussion List */}
      <div style={{ flex: 1, overflowY: 'auto', marginBottom: '16px', maxHeight: '340px' }}>
        {activeComments.map((c) => (
          <div 
            key={c.id} 
            style={{ 
              background: 'rgba(255,255,255,0.02)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '8px', 
              padding: '10px', 
              marginBottom: '10px',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-cyan)' }}>{c.author}</span>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>{c.timestamp || 'Yeni'}</span>
            </div>
            <p style={{ fontSize: '12px', margin: '0 0 6px 0', color: 'var(--text-primary)' }}>{c.text}</p>
            
            {/* Coordinate reference */}
            {c.x && c.y && (
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.04)', padding: '2px 4px', borderRadius: '4px' }}>
                📍 Pin: {c.x}, {c.y}
              </span>
            )}
            
            <button 
              onClick={() => onRemoveComment(c.id)}
              style={{
                position: 'absolute', top: '8px', right: '8px',
                background: 'none', border: 'none', color: '#718096',
                cursor: 'pointer'
              }}
              title="Yorumu Arşive Kaldır"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
        {activeComments.length === 0 && (
          <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-secondary)', fontSize: '12px' }}>
            Henüz yorum bırakılmamış. Tasarım alanına tıklayarak veya aşağıdaki formdan yorum bırakabilirsiniz.
          </div>
        )}
      </div>

      {/* Leave Comment Form */}
      <form onSubmit={submitComment} style={{ marginTop: 'auto' }}>
        <div className="form-group" style={{ marginBottom: '8px' }}>
          <select 
            value={activeAuthor} 
            onChange={(e) => setActiveAuthor(e.target.value)} 
            className="form-control"
            style={{ fontSize: '11px', padding: '6px' }}
          >
            <option value="Onur Agca (Mühendis)">Onur Agca (Mühendis)</option>
            <option value="Ece Yildiz (Yönetici)">Ece Yildiz (Yönetici)</option>
            <option value="Kemal Sahin (Müşteri)">Kemal Sahin (Müşteri)</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Pano hakkındaki geri bildiriminizi yazın..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            style={{ fontSize: '12px' }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '8px 12px' }}>
            Gönder
          </button>
        </div>
      </form>
    </div>
  );
};
