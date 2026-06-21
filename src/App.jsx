import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Cpu, 
  ShieldAlert, 
  Users as UsersIcon, 
  Lock, 
  Mail, 
  Settings as SettingsIcon,
  TrendingUp, 
  Clock, 
  Layers, 
  CheckCircle, 
  AlertTriangle, 
  Eye, 
  FileText, 
  Plus, 
  Trash2, 
  RefreshCw, 
  Send, 
  Zap, 
  Info,
  DollarSign,
  Database,
  ShoppingCart,
  BarChart3,
  Percent,
  FileCheck,
  Wrench,
  FileSpreadsheet,
  Activity,
  Upload,
  Shield,
  Brain,
  Terminal,
  ArrowRight,
  Volume2,
  VolumeX,
  Link,
  GitBranch
} from 'lucide-react';

import { getSupabaseClient } from './supabaseClient';
import { createClient } from '@supabase/supabase-js';
import { 
  SingleLineDiagram, 
  PlcMapping, 
  LmeHedgingSimulator, 
  ProjectCollaboration 
} from './components/PremiumFeatures';

export default function App() {
  // Navigation State  // activeEngSubTab
  const [activeEngSubTab, setActiveEngSubTab] = useState('bom'); // 'bom', 'cabinet', 'retrofit', 'tags', 'iot', 'topology', 'sld', 'plc'

  // Premium Features States
  const [wireRoutingActive, setWireRoutingActive] = useState(false);
  const [activeComments, setActiveComments] = useState([
    { id: '1', text: 'Ana giriş şalterinin akım değerini 250A yerine 32A olarak güncelleyelim.', author: 'Onur Agca (Mühendis)', x: 120, y: 110, timestamp: '15:30' },
    { id: '2', text: 'Kablo kanalı doluluk oranı üst rayda %70 sınırında, dikkat edilmeli.', author: 'Ece Yildiz (Yönetici)', x: 300, y: 145, timestamp: '15:42' }
  ]);
  const [onlineUsers, setOnlineUsers] = useState([
    { name: 'Onur Agca', role: 'Mühendis', initials: 'OA', color: 'var(--accent-cyan)' },
    { name: 'Ece Yıldız', role: 'Yönetici', initials: 'EY', color: '#805ad5' },
    { name: 'Kemal Şahin', role: 'Müşteri', initials: 'KŞ', color: '#ecc94b' }
  ]);

  const loadCommentsFromSupabase = async () => {
    const client = getSupabaseClient();
    if (!client) return;
    try {
      const { data, error } = await client.from('project_comments').select('*').order('created_at', { ascending: true });
      if (error) {
        console.warn("project_comments table not found. Using local memory state.");
        return;
      }
      if (data && data.length > 0) {
        setActiveComments(data.map(d => ({
          id: d.id,
          text: d.comment_text,
          author: d.author_name,
          x: d.coord_x,
          y: d.coord_y,
          timestamp: new Date(d.created_at).toLocaleTimeString().substring(0, 5)
        })));
      }
    } catch (e) {
      console.warn("Failed to load comments from Supabase:", e);
    }
  };

  const saveCommentToSupabase = async (newComment) => {
    const client = getSupabaseClient();
    if (!client) {
      setActiveComments(prev => [...prev, { ...newComment, id: Date.now().toString(), timestamp: new Date().toLocaleTimeString().substring(0, 5) }]);
      return;
    }
    try {
      const { data, error } = await client.from('project_comments').insert([
        {
          comment_text: newComment.text,
          author_name: newComment.author,
          coord_x: newComment.x,
          coord_y: newComment.y
        }
      ]).select();
      
      if (error) {
        setActiveComments(prev => [...prev, { ...newComment, id: Date.now().toString(), timestamp: new Date().toLocaleTimeString().substring(0, 5) }]);
        return;
      }
      
      if (data && data[0]) {
        const added = {
          id: data[0].id,
          text: data[0].comment_text,
          author: data[0].author_name,
          x: data[0].coord_x,
          y: data[0].coord_y,
          timestamp: new Date(data[0].created_at).toLocaleTimeString().substring(0, 5)
        };
        setActiveComments(prev => [...prev, added]);
      }
    } catch (e) {
      setActiveComments(prev => [...prev, { ...newComment, id: Date.now().toString(), timestamp: new Date().toLocaleTimeString().substring(0, 5) }]);
    }
  };

  const removeCommentFromSupabase = async (id) => {
    setActiveComments(prev => prev.filter(c => c.id !== id));
    const client = getSupabaseClient();
    if (!client) return;
    try {
      await client.from('project_comments').delete().eq('id', id);
    } catch (e) {
      console.warn("Failed to delete comment from Supabase:", e);
    }
  };

  const handleSvgClick = (e) => {
    if (e.target.tagName === 'rect' && e.target.getAttribute('fill') === '#08080f') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / rect.width) * 520);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * 300);
      
      playSynthSound('click');
      const commentTxt = prompt("Seçilen koordinata (Pin " + x + ", " + y + ") bir geri bildirim notu ekleyin:");
      if (commentTxt && commentTxt.trim()) {
        const newC = {
          text: commentTxt,
          author: 'Onur Agca (Mühendis)',
          x: x,
          y: y
        };
        saveCommentToSupabase(newC);
      }
    }
  };

  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUserRole, setCurrentUserRole] = useState('Yönetici');
  const [settingsSubTab, setSettingsSubTab] = useState('general');
  const [logoSubTab, setLogoSubTab] = useState('stok');

  // Modül Kılavuzu & Kullanım Rehberi state
  const [showGuides, setShowGuides] = useState({});
  const toggleGuide = (tab) => {
    playSynthSound('click');
    setShowGuides(prev => ({ ...prev, [tab]: !prev[tab] }));
  };

  // Web Audio API Synthesized Sound FX Engine
  const playSynthSound = (type) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.04);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.07);
        gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(90, audioCtx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } else if (type === 'scan') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(250, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1400, audioCtx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.55);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.55);
      }
    } catch (e) {
      console.warn("Web Audio Context not initialized or supported.", e);
    }
  };

  // Alarms and Mission Control Notification State
  const [alarms, setAlarms] = useState([
    { id: 1, type: 'critical', msg: 'Hat-2 Entegrasyon Hatası: Logo SQL Server bağlantısı zaman aşımına uğradı.', details: 'SQL Port (1433) ve IP ayarlarını kontrol paneli ayarlarından doğrulayın.', time: '12:45' },
    { id: 2, type: 'warning', msg: 'Tedarik Gecikmesi: Pilz Emniyet Rölesi teslimatı 3 gün gecikecek.', details: 'AI Danışman sekmesinden alternatif yerli tedarikçileri inceleyebilirsiniz.', time: '11:20' },
    { id: 3, type: 'info', msg: 'Müşteri Teklifi Onaylandı: Fatih Projesi için 8 adet Pilz sipariş kaydı Logo ERP üzerinde oluşturuldu.', details: 'TAL-2026-03 satın alma talebi otomatik işlendi.', time: '10:05' }
  ]);
  const [activeAlarmGlow, setActiveAlarmGlow] = useState(true);

  // CAD scan states
  const [currentScanningItem, setCurrentScanningItem] = useState('');
  const [scannedItemsList, setScannedItemsList] = useState([]);

  // Logo live diagnostics connection state
  const [logoDbLatency, setLogoDbLatency] = useState(42);
  const [logoSyncHistory, setLogoSyncHistory] = useState([
    { time: '12:00', latency: 45, successRate: 100, syncedCount: 12 },
    { time: '12:15', latency: 38, successRate: 100, syncedCount: 8 },
    { time: '12:30', latency: 42, successRate: 98, syncedCount: 15 },
    { time: '12:45', latency: 45, successRate: 100, syncedCount: 9 },
    { time: '13:00', latency: 42, successRate: 100, syncedCount: 11 }
  ]);

  // Client interactive approval signature states
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [selectedQuoteForApproval, setSelectedQuoteForApproval] = useState(null);
  const [signatureSaved, setSignatureSaved] = useState(false);

  // Report Builder State
  const [reportConfig, setReportConfig] = useState({
    title: 'Yeni Özel Rapor',
    dataSource: 'projects', // projects, materials, caris, orders
    chartType: 'bar', // bar, line, pie, kpi, table
    metric: 'estimatedCost', // estimatedCost, stock, unitPrice, balance, totalAmount
    dimension: 'name' // name, brand, type, status, client
  });
  
  const [savedReports, setSavedReports] = useState([
    { id: 'rep1', title: 'Marka Bazlı Stok Maliyetleri', dataSource: 'materials', chartType: 'pie', metric: 'unitPrice', dimension: 'brand' },
    { id: 'rep2', title: 'Proje Kar Tahminleri', dataSource: 'projects', chartType: 'bar', metric: 'estimatedCost', dimension: 'status' }
  ]);

  // Logo ERP Current Accounts (Cari Kartlar)
  const [caris, setCaris] = useState([
    { code: 'CAR-001', name: 'Tofaş Türk Otomobil Fab. A.Ş.', type: 'Alıcı', email: 'satinalma@tofas.com.tr', balance: -14500, limit: 100000, logoStatus: 'Aktif' },
    { code: 'CAR-002', name: 'Ülker Gıda Sanayi A.Ş.', type: 'Alıcı', email: 'procurement@ulker.com', balance: 8200, limit: 80000, logoStatus: 'Aktif' },
    { code: 'CAR-003', name: 'Korteks Mensucat Sanayi', type: 'Alıcı', email: 'info@korteks.com', balance: 0, limit: 120000, logoStatus: 'Aktif' },
    { code: 'CAR-004', name: 'Bosch Sanayi ve Ticaret A.Ş.', type: 'Alıcı', email: 'purchasing@bosch.com.tr', balance: -5400, limit: 150000, logoStatus: 'Aktif' },
    { code: 'SUP-001', name: 'Beijer Elektronik Ticaret A.Ş.', type: 'Satıcı', email: 'orders@beijer.com.tr', balance: 18600, limit: 200000, logoStatus: 'Aktif' },
    { code: 'SUP-002', name: 'Pilz Emniyet Ürünleri Ltd.', type: 'Satıcı', email: 'sales@pilz.com.tr', balance: 12400, limit: 100000, logoStatus: 'Aktif' },
    { code: 'SUP-003', name: 'Phoenix Contact Türkiye', type: 'Satıcı', email: 'destek@phoenixcontact.com', balance: 3500, limit: 150000, logoStatus: 'Aktif' }
  ]);

  // Logo ERP Orders & Sales (Siparişler)
  const [orders, setOrders] = useState([
    { orderNo: 'SIP-2026-001', clientName: 'Tofaş A.Ş.', type: 'Satış', totalAmount: 14500, date: '2026-06-15', status: 'Logo\'ya Aktarıldı' },
    { orderNo: 'SIP-2026-002', clientName: 'Ülker Gıda', type: 'Satış', totalAmount: 8200, date: '2026-06-18', status: 'Sevk Edildi' },
    { orderNo: 'SIP-2026-003', clientName: 'Bosch Bursa', type: 'Satış', totalAmount: 5400, date: '2026-06-20', status: 'Faturalandı' }
  ]);

  // Satın Alma Modülü - Satın Alma Talepleri (Purchasing Requests)
  const [purchasingRequests, setPurchasingRequests] = useState([
    { reqNo: 'TAL-2026-001', brand: 'Pilz', partNumber: 'PNOZ-S4', qty: 10, urgency: 'Yüksek', status: 'Logo Siparişe Dönüştü', date: '2026-06-12' },
    { reqNo: 'TAL-2026-002', brand: 'Veichi', partNumber: 'V5-SERVO-0.75', qty: 2, urgency: 'Normal', status: 'Beklemede', date: '2026-06-20' }
  ]);

  // Logo ERP Invoices (Faturalar - Gelen / Giden)
  const [invoices, setInvoices] = useState([
    { invoiceNo: 'FAT-2026-001', clientName: 'Tofaş A.Ş.', type: 'Satış (Giden)', netAmount: 14500, vatAmount: 2900, totalAmount: 17400, date: '2026-06-16', status: 'Ödendi' },
    { invoiceNo: 'FAT-2026-002', clientName: 'Beijer Elektronik', type: 'Alım (Gelen)', netAmount: 3200, vatAmount: 640, totalAmount: 3840, date: '2026-06-18', status: 'Beklemede' },
    { invoiceNo: 'FAT-2026-003', clientName: 'Bosch Bursa', type: 'Satış (Giden)', netAmount: 5400, vatAmount: 1080, totalAmount: 6480, date: '2026-06-21', status: 'Beklemede' }
  ]);

  // Logo ERP Waybills (İrsaliyeler - Gelen / Giden)
  const [waybills, setWaybills] = useState([
    { waybillNo: 'IRS-2026-001', clientName: 'Tofaş A.Ş.', type: 'Sevk (Giden)', qty: 152, date: '2026-06-15', invoiceStatus: 'Faturalandırıldı' },
    { waybillNo: 'IRS-2026-002', clientName: 'Beijer Elektronik', type: 'Alım (Gelen)', qty: 16, date: '2026-06-17', invoiceStatus: 'Faturalandırıldı' },
    { waybillNo: 'IRS-2026-003', clientName: 'Ülker Gıda', type: 'Sevk (Giden)', qty: 154, date: '2026-06-19', invoiceStatus: 'Faturalandırılmadı' }
  ]);

  // System Settings State
  const [settings, setSettings] = useState({
    defaultMarkup: 25,
    vatRate: 20,
    logoApiUrl: 'https://api.promek.com/v1/logo',
    smtpHost: 'smtp.promek.com',
    smtpPort: '587',
    smtpUser: 'info@promekotomasyon.com'
  });

  // User list
  const [users, setUsers] = useState([
    { id: '1', name: 'Ahmet Yılmaz', email: 'ahmet@promekotomasyon.com', role: 'Yönetici', status: 'Active' },
    { id: '2', name: 'Can Demir', email: 'can@promekotomasyon.com', role: 'Mühendis', status: 'Active' },
    { id: '3', name: 'Elif Kaya', email: 'elif@promekotomasyon.com', role: 'Satın Alma', status: 'Active' },
    { id: '4', name: 'Murat Şahin', email: 'murat@promekotomasyon.com', role: 'Teknisyen', status: 'Active' }
  ]);

  // New User Form State
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Mühendis' });

  // Permissions Matrix (Yetki Matrisi)
  const [matrix, setMatrix] = useState({
    'Yönetici': ['dashboard:view', 'project:create', 'project:edit', 'cost:view', 'cost:edit', 'ai:consult', 'email:send', 'users:manage', 'settings:write'],
    'Mühendis': ['dashboard:view', 'project:create', 'project:edit', 'cost:view', 'ai:consult'],
    'Teknisyen': ['dashboard:view', 'project:edit'],
    'Satın Alma': ['dashboard:view', 'cost:view', 'email:send']
  });

  // Project List
  const [projects, setProjects] = useState([
    { id: 'p1', name: 'Otomotiv Hat Revizyonu', client: 'Tofaş A.Ş.', status: 'Yazılım', estimatedCost: 14500, actualCost: 11200, markup: 25, docName: 'tofas_main_line_v2.pdf' },
    { id: 'p2', name: 'Paketleme Makinesi Pano Montajı', client: 'Ülker Gıda', status: 'Montaj', estimatedCost: 8200, actualCost: 7100, markup: 20, docName: 'packer_panel_layout.pdf' },
    { id: 'p3', name: 'Tekstil Kurutma Fırını PLC Modernizasyonu', client: 'Korteks', status: 'Tasarım', estimatedCost: 19800, actualCost: 3500, markup: 30, docName: 'dryer_eplan_schematic.pdf' },
    { id: 'p4', name: 'Emniyet PLC Entegrasyonu', client: 'Bosch Bursa', status: 'Test', estimatedCost: 5400, actualCost: 4800, markup: 25, docName: 'bosch_safety_pnoz.pdf' }
  ]);

  // Materials Catalog
  const [materialsCatalog, setMaterialsCatalog] = useState([
    { id: 'm1', partNumber: 'X2-BASE-7', brand: 'Beijer', name: 'X2 base HMI Panel - 7 inç TFT', unitPrice: 450, currency: 'EUR', stock: 15, leadTime: 2 },
    { id: 'm2', partNumber: 'PNOZ-S4', brand: 'Pilz', name: 'Safety Relay PNOZ s4 24VDC', unitPrice: 120, currency: 'EUR', stock: 2, leadTime: 4 },
    { id: 'm3', partNumber: 'UK-5N', brand: 'Phoenix Contact', name: 'Geçiş Klemensi Gri UK 5 N', unitPrice: 0.85, currency: 'EUR', stock: 1200, leadTime: 1 },
    { id: 'm4', partNumber: 'V5-SERVO-0.75', brand: 'Veichi', name: '0.75 kW Servo Motor ve Sürücü Seti (2.4 Nm)', unitPrice: 380, currency: 'EUR', stock: 5, leadTime: 3 },
    { id: 'm5', partNumber: 'FBS-24MCT', brand: 'Fatek', name: 'FBs-24MCT Ana Ünite PLC', unitPrice: 180, currency: 'EUR', stock: 12, leadTime: 2 },
    { id: 'm6', partNumber: 'E-STOP-BUTTON', brand: 'Emas', name: 'Acil Durdurma Butonu Mantar Başlı', unitPrice: 15, currency: 'EUR', stock: 30, leadTime: 1 },
    { id: 'm7', partNumber: 'PAB-090-005', brand: 'Liming', name: 'Precision Planet Redüktör i=5 (90 Flanş)', unitPrice: 220, currency: 'EUR', stock: 8, leadTime: 2 },
    { id: 'm8', partNumber: 'PAB-090-010', brand: 'Liming', name: 'Precision Planet Redüktör i=10 (90 Flanş)', unitPrice: 240, currency: 'EUR', stock: 4, leadTime: 2 },
    { id: 'm9', partNumber: 'V5-SERVO-1.5', brand: 'Veichi', name: '1.5 kW Servo Motor ve Sürücü Seti (4.8 Nm)', unitPrice: 540, currency: 'EUR', stock: 3, leadTime: 4 },
    { id: 'm10', partNumber: 'PAB-120-005', brand: 'Liming', name: 'Precision Planet Redüktör i=5 (120 Flanş)', unitPrice: 310, currency: 'EUR', stock: 2, leadTime: 3 },
    { id: 'm11', partNumber: 'MLC510-14-600', brand: 'Leuze', name: 'Safety Işık Perdesi (14mm Parmak Korumalı)', unitPrice: 580, currency: 'EUR', stock: 2, leadTime: 3 },
    { id: 'm12', partNumber: 'MLC510-30-900', brand: 'Leuze', name: 'Safety Işık Perdesi (30mm El Korumalı)', unitPrice: 460, currency: 'EUR', stock: 4, leadTime: 3 },
    { id: 'm13', partNumber: 'YSLY-4x1.5', brand: 'Birtaş', name: 'Birtaş YSLY Kontrol Kablosu 4x1.5 (Metre)', unitPrice: 1.8, currency: 'EUR', stock: 500, leadTime: 1 },
    { id: 'm14', partNumber: 'YSLY-4x2.5', brand: 'Birtaş', name: 'Birtaş YSLY Kontrol Kablosu 4x2.5 (Metre)', unitPrice: 2.6, currency: 'EUR', stock: 350, leadTime: 1 }
  ]);

  // Active Costing State
  const [selectedProjectForCosting, setSelectedProjectForCosting] = useState('p3');
  const [bomItems, setBomItems] = useState([
    { materialId: 'm1', qty: 1, aiFeedback: 'Beijer HMI kullanımı onaylandı.', isApproved: true },
    { materialId: 'm2', qty: 2, aiFeedback: 'Kritik uyarı: Pilz safety rölesi stok seviyesi kritik (2 adet kaldı). Alternatif sipariş geçilmeli.', isApproved: false },
    { materialId: 'm3', qty: 150, aiFeedback: 'Phoenix klemensler pano tasarımı için uygun.', isApproved: true },
    { materialId: 'm5', qty: 1, aiFeedback: 'Fatek PLC yerine projede Beijer CODESYS PLC kullanımı önerilir, uyumluluk oranı %20 artar.', isApproved: false }
  ]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  // AI Advisor Insights State
  const [aiInsights, setAiInsights] = useState([
    { id: 'ai1', project: 'Tekstil Kurutma Fırını', category: 'Tedarik', severity: 'kritik', title: 'Pilz Safety Röle Stok Sıkıntısı', message: 'Bosch Safety projesinde kullanılan PNOZ-S4 malzemesinin tedarik süresi küresel lojistik nedeniyle 4 haftadan 8 haftaya çıktı. Üretime başlamadan satın alma yapılması önerilir.', status: 'beklemede' },
    { id: 'ai2', project: 'Paketleme Makinesi', category: 'Maliyet', severity: 'uyarı', title: 'Farklı Ürün ile Tasarruf İmkanı', message: 'FATEK PLC yerine Beijer HMI üzerindeki dahili soft-PLC modülü kullanılırsa donanım maliyetinde 180 EUR tasarruf sağlanabilir. Tasarım revize edilsin mi?', status: 'beklemede' },
    { id: 'ai3', project: 'Otomotiv Hat Revizyonu', category: 'Kaynak Planlama', severity: 'bilgi', title: 'Teknik İş Yükü Uyarısı', message: 'Mühendis Can Demir üzerindeki 3 aktif yazılım görevi nedeniyle gecikme yaşanabilir. Test aşamasındaki Bosch projesinin Murat Şahin\'e atanması önerilir.', status: 'beklemede' }
  ]);

  // Email state
  const [emailDraft, setEmailDraft] = useState({
    recipient: '',
    subject: '',
    body: '',
    template: 'select'
  });
  const [emailLogs, setEmailLogs] = useState([
    { id: '1', recipient: 'satinalma@tofas.com.tr', subject: 'Tofaş Revizyon Malzeme Listesi Teklifi', status: 'gönderildi', date: '2026-06-20' },
    { id: '2', recipient: 'info@korteks.com', subject: 'Kurutma Fırını Modernizasyonu Proje Başlangıcı', status: 'gönderildi', date: '2026-06-21' }
  ]);

  // Smart Quoting State (Akıllı Teklif Yönetimi)
  const [quoteRequests, setQuoteRequests] = useState([
    { 
      id: 'TEK-2026-001', 
      companyName: 'Tofaş Türk Otomobil Fab. A.Ş.', 
      contactName: 'Caner Öztürk', 
      email: 'satinalma@tofas.com.tr', 
      projectName: 'Konveyor Hattı İlave İstasyonu', 
      projectDesc: 'Mevcut gövde kaynak hattındaki konveyör sistemine 2 adet ek istasyon montajı ve entegrasyonu.',
      requestedMaterials: [
        { materialId: 'm1', qty: 2 }, // Beijer HMI
        { materialId: 'm5', qty: 2 }, // Fatek PLC
        { materialId: 'm6', qty: 4 }  // Acil Durdurma Butonu
      ],
      status: 'Yeni Talep', 
      date: '2026-06-19',
      currency: 'EUR',
      aiMarkupSuggestion: 20,
      aiUpsellSuggestion: 'Müşteri Fatek PLC (180 EUR) seçmiş. Beijer Soft-PLC (m1 entegrasyonu) önerilirse hem pano içi kablolama kısalır, hem de teklif karlılığı %12 artar.',
      customMarkup: 20,
      isAiApproved: false
    },
    { 
      id: 'TEK-2026-002', 
      companyName: 'Eczacıbaşı Tüketim Ürünleri', 
      contactName: 'Zeynep Karahan', 
      email: 'zeynep.karahan@eczacibasi.com.tr', 
      projectName: 'Paketleme Hattı Modernizasyonu', 
      projectDesc: 'Eski paketleme makinesinin güvenlik sistemlerinin Pilz emniyet rölesi ve servo motorlarla modernize edilmesi.',
      requestedMaterials: [
        { materialId: 'm2', qty: 1 }, // Pilz Safety Relay
        { materialId: 'm4', qty: 2 }, // Veichi Servo Set
        { materialId: 'm3', qty: 80 }  // Phoenix Klemens
      ],
      status: 'Teklif Gönderildi', 
      date: '2026-06-20',
      currency: 'EUR',
      aiMarkupSuggestion: 28,
      aiUpsellSuggestion: 'Kritik Stok Uyarısı: Pilz Safety Röle (m2) stokta sadece 2 adet var. Tedarik süresi 8 hafta. Alternatif olarak Emas emniyet kilitleri önerilerek teslim süresi düşürülebilir.',
      customMarkup: 28,
      isAiApproved: true
    }
  ]);
  const [selectedQuoteId, setSelectedQuoteId] = useState('TEK-2026-001');
  const [quoteViewMode, setQuoteViewMode] = useState('admin'); // 'admin' or 'client'
  
  // Simulator client form state
  const [simForm, setSimForm] = useState({
    companyName: '',
    contactName: '',
    email: '',
    projectName: '',
    projectDesc: '',
  });
  const [simSelectedMaterials, setSimSelectedMaterials] = useState([
    { materialId: 'm1', qty: 1 }
  ]);
  const [simMessage, setSimMessage] = useState('');
  const [selectedQuoteForClientView, setSelectedQuoteForClientView] = useState(null);
  const [activeSigningQuoteId, setActiveSigningQuoteId] = useState(null);
  const [signatureName, setSignatureName] = useState('');
  const [signatureDrawing, setSignatureDrawing] = useState(false);
  const [signatureLines, setSignatureLines] = useState([]);

  // Mechanical Matching Wizard State
  const [selectedServoForMatch, setSelectedServoForMatch] = useState('m4'); // default 0.75kW Servo
  const [selectedRatioForMatch, setSelectedRatioForMatch] = useState('5'); // default ratio 1:5
  const [activeAssistantTab, setActiveAssistantTab] = useState('mechanical'); // 'mechanical', 'safety', 'cable'

  // Safety Calculation State
  const [safetyT1, setSafetyT1] = useState(120); // Machine stopping time (ms)
  const [safetyT2, setSafetyT2] = useState(15);  // Light curtain response (ms)
  const [safetyResolution, setSafetyResolution] = useState('14'); // Resolution in mm ('14' for finger, '30' for hand)

  // Cable Sizing State
  const [cablePower, setCablePower] = useState('0.75'); // kW ('0.75', '1.5', '4.0')
  const [cableLength, setCableLength] = useState(15);    // meters
  const [cableCrossSection, setCableCrossSection] = useState('1.5'); // mm² ('1.5', '2.5')

  // Engineering & IoT Module State
  // 1. CAD BOM states
  const [eplanFile, setEplanFile] = useState(null);
  const [isBomImporting, setIsBomImporting] = useState(false);
  const [eplanParsedItems, setEplanParsedItems] = useState([]);

  // 2. Retrofit Costing states
  const [retrofitType, setRetrofitType] = useState('Konveyör Modernizasyonu');
  const [retrofitAxes, setRetrofitAxes] = useState(2);
  const [retrofitPlc, setRetrofitPlc] = useState('m5'); // default Fatek PLC
  const [retrofitSafety, setRetrofitSafety] = useState('m2'); // default Pilz Safety
  const [retrofitResult, setRetrofitResult] = useState(null);

  // 3. Tag Generator states
  const [tagPlc, setTagPlc] = useState('Veichi-Modbus');
  const [tagHmi, setTagHmi] = useState('Beijer-iX');
  const [tagCount, setTagCount] = useState(10);
  const [tagList, setTagList] = useState([]);

  // 4. IoT Servis & Bakım states
  const [iotMachines, setIotMachines] = useState([
    { id: 'IOT-101', name: 'CNC Freze Pano Sürücü Hücresi', customer: 'Eczacıbaşı Yapı A.Ş.', status: 'Çalışıyor', lastErrorCode: '-', errorDesc: 'Sistem normal çalışıyor', sparePartId: null, sparePartName: '-', stockStatus: '-' },
    { id: 'IOT-102', name: 'Münferit Robot Konveyör Hattı', customer: 'Renault Türkiye A.Ş.', status: 'Arıza', lastErrorCode: 'ERR-V05', errorDesc: 'Veichi Servo Sürücü Aşırı Akım Hatası (Yük Sıkışması)', sparePartId: 'm9', sparePartName: 'Veichi 1.5 kW Servo Set (m9)', stockStatus: '3 Adet Var' },
    { id: 'IOT-103', name: 'Eksantrik Pres Güvenlik Bariyeri', customer: 'Tofaş Otomotiv A.Ş.', status: 'Arıza', lastErrorCode: 'ERR-P02', errorDesc: 'Pilz Çift El Kumandası / Işık Bariyeri Giriş Hatası', sparePartId: 'm11', sparePartName: 'Leuze MLC-500 Parmak Koruma (m11)', stockStatus: '2 Adet Var' }
  ]);
  const [selectedIotMachineId, setSelectedIotMachineId] = useState('IOT-102');

  // 5. SCADA Telemetry & Interactive Gear simulator states
  const [transmissionSpeed, setTransmissionSpeed] = useState(60); // RPM
  const [scadaFrequency, setScadaFrequency] = useState(50); // Hz
  const [scadaStatus, setScadaStatus] = useState('NORMAL'); // 'NORMAL', 'BOOST', 'TURBO', 'MAINTENANCE'

  // Upgraded SCADA OEE Telemetry states
  const [oeeActive, setOeeActive] = useState(true);
  const [oeeAvailability, setOeeAvailability] = useState(94.2);
  const [oeePerformance, setOeePerformance] = useState(88.5);
  const [oeeQuality, setOeeQuality] = useState(99.1);
  const [scadaEstopTriggered, setScadaEstopTriggered] = useState(false);
  const [conveyorItems, setConveyorItems] = useState([
    { id: 1, x: 20, type: 'panel' },
    { id: 2, x: 140, type: 'panel' },
    { id: 3, x: 260, type: 'panel' }
  ]);

  // 3D Cabinet Configurator states
  const [cabinetItems, setCabinetItems] = useState([
    { id: 'c1', type: 'plc', name: 'Fatek PLC (m5)', width: 100, x: 20, y: 15, materialId: 'm5' },
    { id: 'c2', type: 'safety', name: 'Pilz Safety (m2)', width: 60, x: 130, y: 15, materialId: 'm2' }
  ]);
  const [selectedCabinetTool, setSelectedCabinetTool] = useState('m5'); // default tool component to add
  
  // AI Supply Chain (Tedarik Zinciri) states
  const [supplyChainItems, setSupplyChainItems] = useState([
    { id: 'sc1', name: 'Pilz Safety Röle PNOZ s4', code: 'PNOZ-S4', currentStock: 2, runOutDays: 5, supplier: 'Pilz Emniyet', status: 'Kritik Risk', leadTimeWeeks: 8, demandRate: '1.2 adet/hafta', materialId: 'm2' },
    { id: 'sc2', name: 'Veichi 1.5 kW Servo Set', code: 'V5-SERVO-1.5', currentStock: 3, runOutDays: 14, supplier: 'Veichi Elektronik', status: 'Uyarı', leadTimeWeeks: 4, demandRate: '0.8 adet/hafta', materialId: 'm9' },
    { id: 'sc3', name: 'Phoenix UK-5N Klemens', code: 'UK-5N', currentStock: 1200, runOutDays: 90, supplier: 'Phoenix Contact', status: 'Güvenli', leadTimeWeeks: 1, demandRate: '50 adet/hafta', materialId: 'm3' }
  ]);
  const [isProcuring, setIsProcuring] = useState(false);

  // LME Copper price ticker state
  const [lmeCopperPrice, setLmeCopperPrice] = useState(9650);
  const [lmePriceChange, setLmePriceChange] = useState(2.4);
  const [lmeHistory, setLmeHistory] = useState([9420, 9510, 9480, 9560, 9610, 9650]);

  // Siber Topoloji Network states
  const [topologyNodes, setTopologyNodes] = useState({
    plc: 'connected',
    hmi: 'connected',
    switch: 'connected',
    server: 'connected',
    logo: 'connected'
  });
  const [topologyTraffic, setTopologyTraffic] = useState(14.2); // KB/s
  const [idsAlerts, setIdsAlerts] = useState([
    { id: 1, time: '13:10', type: 'info', msg: 'PLC Modbus TCP taraması engellendi (IP Filtreleme)', src: '192.168.1.199' },
    { id: 2, time: '12:02', type: 'success', msg: 'Logo API SSL sertifikası doğrulandı', src: 'api.promek.com' }
  ]);

  // Audit Logs state
  const [auditLogs, setAuditLogs] = useState([
    { time: '13:28:12', user: 'Ahmet Yılmaz', role: 'Yönetici', action: 'Logo ERP Bağlantı Ayarları Güncellendi', ip: '192.168.1.45', status: 'Başarılı' },
    { time: '13:05:44', user: 'Can Demir', role: 'Mühendis', action: 'Fatih Projesi EPLAN BOM Listesi Eşleşmesi Onaylandı', ip: '192.168.1.12', status: 'Başarılı' },
    { time: '12:46:02', user: 'Sistem', role: 'Otomasyon', action: 'Renault Hattı IOT-102 Servo Aşırı Akım Hatası Bildirildi', ip: '10.0.0.8', status: 'Uyarı' },
    { time: '12:15:30', user: 'Murat Şahin', role: 'Teknisyen', action: 'Tofaş Eksantrik Pres E-Stop Alarm Reset Gönderildi', ip: '192.168.1.98', status: 'Başarılı' }
  ]);

  // AI Tab Subtab state
  const [aiSubTab, setAiSubTab] = useState('advisor'); // 'advisor', 'supply', 'chat'
  const [aiTerminalLogs, setAiTerminalLogs] = useState([
    '[13:54:10] [BİLGİ] AI Ajanı başlatıldı. Sistem veri modeli taraması yapılıyor...',
    '[13:54:12] [BAŞARILI] EPLAN dosya taranması tamamlandı. 4 ana kalem eşleştirildi.',
    '[13:54:15] [RİSK] Pilz Safety Röle (PNOZ-S4) için stok seviyesi kritik (2 kalan, 8 hafta temin süresi).',
    '[13:54:18] [BAŞARILI] Logo ERP cari ve sipariş bağlantısı stabil (gecikme: 42ms).'
  ]);

  // AI PLC Code Generator states
  const [plcPrompt, setPlcPrompt] = useState('Eğer konveyör motor sıcaklığı 85 dereceyi aşarsa alarm lambasını yak, konveyör rölesini kapat ve soğutma fanını çalıştır.');
  const [plcBrand, setPlcBrand] = useState('Siemens-S7');
  const [generatedPlcCode, setGeneratedPlcCode] = useState('');
  const [isPlcGenerating, setIsPlcGenerating] = useState(false);

  // Logo ERP Diagnostics & SQL Runner states
  const [logoDiagnosticLogs, setLogoDiagnosticLogs] = useState([
    '[15:45:10] [BİLGİ] SQL Server bağlantısı kuruluyor (IP: 192.168.1.10, Port: 1433)...',
    '[15:45:12] [BAŞARILI] Bağlantı başarılı (milisaniye: 42ms). SQL Server v16.0.',
    '[15:45:15] [BAŞARILI] LG_001_ITEMS tablosu taranarak 14 stok kartı eşleştirildi.',
    '[15:45:18] [BAŞARILI] LG_001_CLCARD tablosundan 7 cari hesap güncellendi.',
    '[15:45:22] [BİLGİ] SSL v3 veri şifrelemesi doğrulandı. Güvenli kanal aktif.'
  ]);
  const [mockSqlQuery, setMockSqlQuery] = useState('SELECT CODE, NAME, ONHAND FROM LG_001_ITEMS WHERE ONHAND < 50');
  const [sqlQueryResult, setSqlQueryResult] = useState(null);
  const [isSqlRunning, setIsSqlRunning] = useState(false);

  const handleGeneratePlcCode = () => {
    if (!plcPrompt.trim()) return;
    playSynthSound('scan');
    setIsPlcGenerating(true);
    setGeneratedPlcCode('');
    
    setTimeout(() => {
      setIsPlcGenerating(false);
      playSynthSound('success');
      
      let code = '';
      const lower = plcPrompt.toLowerCase();
      
      if (plcBrand === 'Siemens-S7' || plcBrand === 'Beckhoff-TwinCAT') {
        code = `(* ==============================================\n`;
        code += `   PROMEK AI PLC AUTO-GENERATED CODE\n`;
        code += `   Target System : ${plcBrand} (Structured Text)\n`;
        code += `   Timestamp     : ${new Date().toLocaleString()}\n`;
        code += `   ============================================== *)\n\n`;
        code += `FUNCTION_BLOCK FB_Promek_Control\n`;
        code += `VAR_INPUT\n`;
        code += `    i_EmergencyStop : BOOL; (* Acil Durdurma Butonu *)\n`;
        if (lower.includes('sıcaklık') || lower.includes('derece')) {
          code += `    i_MotorTemp     : REAL; (* Motor Sıcaklık Sensörü *)\n`;
        }
        if (lower.includes('sensör') || lower.includes('fotosel')) {
          code += `    i_SensorTrigger : BOOL; (* Fotosel/Sensör Algılama *)\n`;
        }
        code += `END_VAR\n`;
        code += `VAR_OUTPUT\n`;
        code += `    q_ConveyorMotor : BOOL; (* Konveyör Motor Rölesi *)\n`;
        code += `    q_AlarmLamp     : BOOL; (* Alarm Uyarı Lambası *)\n`;
        if (lower.includes('fan') || lower.includes('soğutma')) {
          code += `    q_CoolingFan    : BOOL; (* Soğutma Fanı Çıkışı *)\n`;
        }
        code += `END_VAR\n`;
        code += `VAR\n`;
        code += `    stat_Overheat   : BOOL; (* Aşırı Isınma Durum Flagi *)\n`;
        code += `END_VAR\n\n`;
        code += `(* KONTROL MANTIĞI BAŞLANGICI *)\n`;
        code += `IF i_EmergencyStop THEN\n`;
        code += `    q_ConveyorMotor := FALSE;\n`;
        code += `    q_AlarmLamp := TRUE;\n`;
        code += `    RETURN;\n`;
        code += `END_IF;\n\n`;
        
        if (lower.includes('sıcaklık') || lower.includes('derece')) {
          const tempLimit = lower.match(/\d+/) ? lower.match(/\d+/)[0] : '85';
          code += `(* Sıcaklık Limit Denetimi *)\n`;
          code += `IF i_MotorTemp >= ${tempLimit}.0 THEN\n`;
          code += `    stat_Overheat := TRUE;\n`;
          code += `    q_ConveyorMotor := FALSE;\n`;
          code += `    q_AlarmLamp := TRUE;\n`;
          if (lower.includes('fan') || lower.includes('soğutma')) {
            code += `    q_CoolingFan := TRUE;\n`;
          }
          code += `ELSE\n`;
          code += `    stat_Overheat := FALSE;\n`;
          code += `    q_ConveyorMotor := TRUE;\n`;
          if (lower.includes('fan') || lower.includes('soğutma')) {
            code += `    q_CoolingFan := FALSE;\n`;
          }
          code += `END_IF;\n`;
        } else {
          code += `(* Genel Çalışma Mantığı *)\n`;
          code += `q_ConveyorMotor := TRUE;\n`;
          code += `q_AlarmLamp := FALSE;\n`;
        }
        code += `\nEND_FUNCTION_BLOCK`;
      } else {
        code += `// PROMEK AI GENERAL PLC CONTROLLER\n`;
        code += `// Target Address List\n\n`;
        code += `// Inputs (Modbus Coils)\n`;
        code += `%IX0.0 : Input_EStop;\n`;
        if (lower.includes('sıcaklık')) code += `%IW0 : Input_TempRegister;\n`;
        code += `\n// Outputs\n`;
        code += `%QX0.0 : Output_MotorRelay;\n`;
        code += `%QX0.1 : Output_Siren;\n\n`;
        code += `// Control Logic (Structured Text)\n`;
        code += `IF Input_EStop == TRUE THEN\n`;
        code += `    Output_MotorRelay := FALSE;\n`;
        code += `    Output_Siren := TRUE;\n`;
        code += `ELSE\n`;
        if (lower.includes('sıcaklık')) {
          code += `    IF Input_TempRegister > 850 THEN\n`;
          code += `        Output_MotorRelay := FALSE;\n`;
          code += `        Output_Siren := TRUE;\n`;
          code += `    ELSE\n`;
          code += `        Output_MotorRelay := TRUE;\n`;
          code += `        Output_Siren := FALSE;\n`;
          code += `    END_IF;\n`;
        } else {
          code += `    Output_MotorRelay := TRUE;\n`;
          code += `    Output_Siren := FALSE;\n`;
        }
        code += `END_IF;`;
      }
      setGeneratedPlcCode(code);
    }, 1500);
  };

  const handleRunDiagnosticQuery = () => {
    if (!mockSqlQuery.trim()) return;
    playSynthSound('scan');
    setIsSqlRunning(true);
    setSqlQueryResult(null);
    
    setTimeout(() => {
      setIsSqlRunning(false);
      playSynthSound('success');
      
      const query = mockSqlQuery.toLowerCase();
      let result = [];
      
      if (query.includes('items') || query.includes('stok') || query.includes('malzeme')) {
        result = materialsCatalog.map(m => ({ CODE: m.partNumber, NAME: m.name, ONHAND: m.stock, PRICE: m.unitPrice }));
      } else if (query.includes('clcard') || query.includes('cari')) {
        result = caris.map(c => ({ CODE: c.code, NAME: c.name, BALANCE: c.balance, LIMIT: c.limit }));
      } else if (query.includes('invoice') || query.includes('fatura')) {
        result = invoices.map(i => ({ INVOICENO: i.invoiceNo, CLIENT: i.clientName, AMOUNT: i.totalAmount, DATE: i.date }));
      } else {
        result = [
          { STATUS: 'SUCCESS', MESSAGE: 'SQL sorgusu çalıştırıldı, eşleşen tablo boş veya özel tablo.', TIME: new Date().toLocaleTimeString() }
        ];
      }
      setSqlQueryResult(result);
      
      const timestamp = new Date().toLocaleTimeString();
      setLogoDiagnosticLogs(prev => [
        `[${timestamp}] [SORGULU] SQL query successfully run: "${mockSqlQuery.substring(0, 40)}..."`,
        ...prev
      ]);
    }, 1000);
  };

  const [aiChatMessages, setAiChatMessages] = useState([
    { 
      sender: 'ai', 
      text: 'Merhaba, ben Promek AI Logo Entegrasyon Danışmanı. Logo ERP veritabanı, IoT telemetry verileri ve güncel tedarik zinciri durumları hakkında sorularınızı yanıtlayabilirim. Hangi konuda bilgi almak istersiniz?',
      time: '14:04'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);

  const handleSendAiChatMessage = (customText) => {
    const messageText = customText || chatInput;
    if (!messageText.trim()) return;

    playSynthSound('click');
    const userMsg = {
      sender: 'user',
      text: messageText,
      time: new Date().toLocaleTimeString().substring(0, 5)
    };

    setAiChatMessages(prev => [...prev, userMsg]);
    if (!customText) setChatInput('');
    setIsChatTyping(true);

    // Simulate AI thinking and querying Logo DB
    setTimeout(() => {
      let replyText = '';
      const query = messageText.toLowerCase();

      if (query.includes('proje') || query.includes('revizyon') || query.includes('montaj') || query.includes('modernizasyon')) {
        replyText = `### 📂 Aktif Projeler Durum Raporu\nLogo ERP ve üretim hattından çekilen güncel proje verileri:\n\n` + 
          projects.map(p => `* **${p.name}** (${p.client}): Durum: *${p.status}*, Tahmini Maliyet: **${p.estimatedCost} EUR**, Gerçekleşen: **${p.actualCost} EUR** (Kâr Oranı: %${p.markup})`).join('\n') + 
          `\n\n*Öneri: Gecikme riski olan yazılım aşamasındaki projelere öncelik tanınmıştır.*`;
      } 
      else if (query.includes('stok') || query.includes('malzeme') || query.includes('katalog') || query.includes('envanter') || query.includes('fiyat')) {
        const criticalCount = supplyChainItems.filter(item => item.status !== 'Güvenli').length;
        replyText = `### 📦 Malzeme Kataloğu & Stok Durumu\nVeritabanında **${materialsCatalog.length}** ana kalem parça tescillidir. Güncel durum:\n\n` + 
          materialsCatalog.slice(0, 5).map(m => `* **${m.partNumber}** (${m.brand}) - ${m.name}: Stok: **${m.stock}**, Fiyat: **${m.unitPrice} EUR**`).join('\n') + 
          `\n\n⚠️ **Tedarik Zinciri Uyarısı:** Envanterde **${criticalCount}** kalemde kritik stok riski tespit edilmiştir. Lütfen "AI Tedarik Zinciri" sekmesinden satın alma emirlerini onaylayın.`;
      } 
      else if (query.includes('cari') || query.includes('müşteri') || query.includes('bakiye') || query.includes('borç') || query.includes('limit')) {
        replyText = `### 💳 Cari Hesap Analizi (Logo ERP)\nEn yüksek hacimli cari hesaplar ve güncel bakiyeler:\n\n` + 
          caris.map(c => `* **${c.name}** (${c.type}): Bakiye: **${c.balance} EUR**, Yetki Limiti: **${c.limit} EUR** (Durum: *${c.logoStatus}*)`).join('\n') + 
          `\n\n*Not: Eksi bakiyeler, Promek firmasının müşteriden olan alacaklarını temsil etmektedir.*`;
      } 
      else if (query.includes('arıza') || query.includes('hata') || query.includes('makine') || query.includes('bakım') || query.includes('telemetri') || query.includes('iot')) {
        const faults = iotMachines.filter(m => m.status === 'Arıza');
        replyText = `### 🚨 Aktif Makine & IOT Telemetri Durumu\nFabrikadaki IOT altyapısından alınan canlı veriler:\n\n` + 
          iotMachines.map(m => `* **${m.name}** (${m.customer}): Durum: **${m.status}**, Hata Kodu: \`${m.lastErrorCode}\` (${m.errorDesc})`).join('\n') + 
          (faults.length > 0 ? `\n\n⚠️ **AI Aksiyon Önerisi:** Arızalı cihazlar için yedek parçalar kontrol edilmiştir. Logo ERP yedek parça siparişi açılması önerilir.` : '\n\nTüm IoT ağındaki makineler stabil durumda çalışmaktadır.');
      } 
      else if (query.includes('denetim') || query.includes('audit') || query.includes('güvenlik') || query.includes('log') || query.includes('iso')) {
        replyText = `### 🔒 ISO 27001 Denetim Kayıtları\nSistem üzerinde gerçekleştirilen son kullanıcı ve entegrasyon işlemleri:\n\n` + 
          auditLogs.slice(0, 4).map(l => `* **[${l.time}]** **${l.user}** (${l.role}): *${l.action}* - IP: ${l.ip} [${l.status}]`).join('\n');
      } 
      else if (query.includes('selam') || query.includes('merhaba') || query.includes('hi') || query.includes('nasıl')) {
        replyText = `Merhaba! Ben Promek AI Entegrasyon Danışmanıyım. Size şu konularda yardımcı olabilirim:\n\n` + 
          `1. **Projeler**: Aktif otomasyon ve pano montaj projelerinin durumu.\n` + 
          `2. **Stok & Malzeme**: Parça fiyatları, lead-time ve kritik envanter riskleri.\n` + 
          `3. **Cari Hesaplar**: Logo ERP üzerindeki güncel borç, alacak ve limit durumları.\n` + 
          `4. **IoT Telemetri**: Fabrikadaki bağlı makinelerin arıza kodları ve IoT durumu.\n` + 
          `5. **Güvenlik & Denetim**: ISO 27001 işlem logları ve kullanıcı hareketleri.\n\n` + 
          `Lütfen sorunuzu yazın veya soldaki hızlı butonları kullanın.`;
      } 
      else {
        replyText = `### 🤖 Logo ERP AI Asistan Yanıtı\nSorduğunuz soru kapsamlı veritabanımızda analiz edildi:\n\n` + 
          `"${messageText}" talebine ilişkin sistemde doğrudan bir veri filtresi bulunamadı ancak **Logo ERP v24** entegrasyonu aktif durumdadır. \n\n` + 
          `*   **Aktif Proje Sayısı:** ${projects.length} adet\n` + 
          `*   **Kayıtlı Cari Sayısı:** ${caris.length} adet\n` + 
          `*   **Malzeme Kataloğu:** ${materialsCatalog.length} adet\n\n` + 
          `Spesifik olarak hangi proje veya stok kalemini incelemek istediğinizi yazarsanız size detaylı veri tablosu çıkarabilirim.`;
      }

      const aiReply = {
        sender: 'ai',
        text: replyText,
        time: new Date().toLocaleTimeString().substring(0, 5)
      };

      setAiChatMessages(prev => [...prev, aiReply]);
      setIsChatTyping(false);
      playSynthSound('success');
    }, 1200);
  };



  // Blockchain Audit and Verification States
  const [isVerifyingAudit, setIsVerifyingAudit] = useState(false);
  const [verifiedRowsCount, setVerifiedRowsCount] = useState(0);
  const [showAuditCertModal, setShowAuditCertModal] = useState(false);
  const [auditCertData, setAuditCertData] = useState(null);

  // AI TTS states
  const [isTtsSpeaking, setIsTtsSpeaking] = useState(false);

  // 3D Cabinet Configurator states
  const [cabinetThermalView, setCabinetThermalView] = useState(false);

  // Supabase states
  const [supabaseUrlInput, setSupabaseUrlInput] = useState(localStorage.getItem('promek_supabase_url') || import.meta.env.VITE_SUPABASE_URL || '');
  const [supabaseKeyInput, setSupabaseKeyInput] = useState(localStorage.getItem('promek_supabase_anon_key') || import.meta.env.VITE_SUPABASE_ANON_KEY || '');
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);
  const [isTestingSupabase, setIsTestingSupabase] = useState(false);

  // Supabase Initial Load & Test Connection Hook
  useEffect(() => {
    const checkAndLoadSupabase = async () => {
      const client = getSupabaseClient();
      if (!client) return;
      
      try {
        const { error } = await client.from('materials').select('*').limit(1);
        if (error) throw error;
        
        setIsSupabaseConnected(true);
        console.log("Supabase Connection verified on mount. Sync active.");
        
        const { data: mats, error: mErr } = await client.from('materials').select('*');
        if (!mErr && mats && mats.length > 0) {
          setMaterialsCatalog(mats.map(m => ({
            id: m.id,
            partNumber: m.part_number,
            brand: m.brand,
            name: m.name,
            unitPrice: parseFloat(m.unit_price) || 0,
            currency: m.currency || 'EUR',
            stock: m.stock_qty || 0,
            leadTime: m.lead_time_weeks || 0
          })));
        }
        
        const { data: projs, error: pErr } = await client.from('projects').select('*');
        const projNameMap = {};
        if (!pErr && projs && projs.length > 0) {
          setProjects(projs.map(p => {
            projNameMap[p.id] = p.name;
            return {
              id: p.id,
              name: p.name,
              client: p.client_name,
              status: p.status,
              estimatedCost: parseFloat(p.estimated_cost) || 0,
              actualCost: parseFloat(p.actual_cost) || 0,
              markup: parseFloat(p.markup_percentage) || 20,
              docName: p.technical_doc_url || ''
            };
          }));
        }
        
        const { data: insights, error: iErr } = await client.from('ai_insights').select('*');
        if (!iErr && insights && insights.length > 0) {
          setAiInsights(insights.map(i => ({
            id: i.id,
            project: projNameMap[i.project_id] || 'Genel Proje',
            category: i.category,
            severity: i.severity,
            title: i.title,
            message: i.message,
            status: i.status
          })));
        }
        
        // Load comments from Supabase or fallback
        loadCommentsFromSupabase();
      } catch (err) {
        console.warn("Supabase connection invalid on mount, falling back to local mocks.", err);
        setIsSupabaseConnected(false);
      }
    };
    
    checkAndLoadSupabase();
  }, []);

  const handleTestAndSaveSupabase = async () => {
    if (!supabaseUrlInput || !supabaseKeyInput) {
      playSynthSound('error');
      alert("Lütfen Supabase URL ve Anon Key giriniz.");
      return;
    }
    
    setIsTestingSupabase(true);
    playSynthSound('scan');
    
    try {
      const testClient = createClient(supabaseUrlInput, supabaseKeyInput);
      
      const { error } = await testClient.from('materials').select('*').limit(1);
      if (error) throw error;
      
      localStorage.setItem('promek_supabase_url', supabaseUrlInput);
      localStorage.setItem('promek_supabase_anon_key', supabaseKeyInput);
      
      setIsSupabaseConnected(true);
      playSynthSound('success');
      setIsTestingSupabase(false);
      alert("SUPABASE BAĞLANTISI BAŞARILI!\nVeritabanı bağlantısı başarıyla doğrulandı ve ayarlar kaydedildi. Sayfa otomatik olarak yenilenecek ve Supabase verileri yüklenecektir.");
      window.location.reload();
    } catch (e) {
      console.error(e);
      playSynthSound('error');
      setIsTestingSupabase(false);
      alert(`BAĞLANTI BAŞARISIZ:\nSupabase bağlantısı doğrulanamadı. Lütfen Supabase URL ve Anon Key alanlarının doğruluğunu ve veritabanı şemasını (supabase_schema.sql) yüklemiş olduğunuzu teyit edin.\nHata: ${e.message || e}`);
    }
  };


  // Blockchain chain compute utility
  const computeAuditChain = (logs) => {
    let prevHash = "0000000000000000000000000000000000000000000000000000000000000000";
    const reversedLogs = [...logs].reverse();
    const chained = reversedLogs.map((log) => {
      const content = `${log.time}|${log.user}|${log.role}|${log.action}|${log.ip}|${log.status}|${prevHash}`;
      let hashVal = 2166136261;
      for (let i = 0; i < content.length; i++) {
        hashVal ^= content.charCodeAt(i);
        hashVal += (hashVal << 1) + (hashVal << 4) + (hashVal << 7) + (hashVal << 8) + (hashVal << 24);
      }
      const hex = (hashVal >>> 0).toString(16).padStart(8, '0');
      const blockHash = `0000${hex}f923e7b1a6c4d8e5f2a1b9c7d3e5f8a0b2c4d6e8`.substring(0, 64);
      
      const chainedLog = {
        ...log,
        hash: blockHash,
        prevHash: prevHash
      };
      prevHash = blockHash;
      return chainedLog;
    });
    return chained.reverse();
  };

  const handleVerifyAuditTrail = () => {
    if (isVerifyingAudit) return;
    playSynthSound('scan');
    setIsVerifyingAudit(true);
    setVerifiedRowsCount(0);
    
    const logsCount = auditLogs.length;
    let currentCount = 0;
    
    const interval = setInterval(() => {
      currentCount += 1;
      setVerifiedRowsCount(currentCount);
      
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        const freq = 400 + (currentCount * 50); 
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.08);
      } catch (e) {}

      if (currentCount >= logsCount) {
        clearInterval(interval);
        setTimeout(() => {
          setIsVerifyingAudit(false);
          playSynthSound('success');
          const latestHash = computeAuditChain(auditLogs)[0]?.hash || 'N/A';
          setAuditCertData({
            blockHeight: logsCount,
            latestHash: latestHash,
            timestamp: new Date().toLocaleString(),
            verifier: 'Promek Blockchain Ledger Engine v2.0'
          });
          setShowAuditCertModal(true);
        }, 600);
      }
    }, 400);
  };

  const handleToggleTtsBriefing = () => {
    if (isTtsSpeaking) {
      window.speechSynthesis.cancel();
      setIsTtsSpeaking(false);
      return;
    }

    const activeAlarmsCount = alarms.length;
    const lmeCopperStr = `Bakır L.M.E. Ton Fiyatı: ${lmeCopperPrice} Dolar. Fiyat değişimi yüzde ${lmePriceChange}.`;
    const auditLogsStr = `En son denetim kaydı: ${auditLogs[0]?.user} tarafından gerçekleştirilen ${auditLogs[0]?.action}.`;
    
    const textToSpeak = `Promek Otomasyon Kontrol Merkezi Yapay Zeka Durum Raporu. Sistem güvenli ve çalışır durumda. Aktif alarm sayısı: ${activeAlarmsCount}. ${lmeCopperStr} ${auditLogsStr} Tüm entegrasyonlar stabil.`;
    
    playSynthSound('scan');
    
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'tr-TR';
    utterance.rate = 1.0;
    utterance.pitch = 1.1;
    
    utterance.onend = () => {
      setIsTtsSpeaking(false);
      playSynthSound('success');
    };
    
    utterance.onerror = () => {
      setIsTtsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsTtsSpeaking(true);
  };


  // Live connection diagnostics latency fluctuation simulator
  useEffect(() => {
    const interval = setInterval(() => {
      setLogoDbLatency(prev => {
        const change = Math.floor(Math.random() * 7) - 3;
        const next = prev + change;
        return next > 60 ? 60 : next < 25 ? 25 : next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Upgraded SCADA conveyor items movement simulator
  useEffect(() => {
    if (!oeeActive || scadaEstopTriggered) return;
    const interval = setInterval(() => {
      setConveyorItems(prev => prev.map(item => {
        let nextX = item.x + 4;
        if (nextX > 380) {
          nextX = 0;
        }
        return { ...item, x: nextX };
      }));
    }, 100);
    return () => clearInterval(interval);
  }, [oeeActive, scadaEstopTriggered]);

  // LME Copper price fluctuation simulator
  useEffect(() => {
    const interval = setInterval(() => {
      setLmeCopperPrice(prev => {
        const change = Math.floor(Math.random() * 21) - 10;
        return prev + change;
      });
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // OT Network topology traffic fluctuation simulator
  useEffect(() => {
    const interval = setInterval(() => {
      setTopologyTraffic(prev => {
        const change = (Math.random() * 4) - 2;
        const next = prev + change;
        return next < 2 ? 2 : next > 25 ? 25 : parseFloat(next.toFixed(1));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // AI Agent terminal logs simulator
  useEffect(() => {
    const logs = [
      'Logo ERP stok kartları ve cari hareketler taranıyor...',
      'Renault Hattı IOT-102 hata geçmişi analiz edildi.',
      'Metal endeksi LME bakır ton fiyatı güncellendi.',
      'EPLAN CAD şeması malzeme eşleşme matrisi doğrulandı.',
      'Aktif üretim emirleri ve tedarik zinciri termin süreleri karşılaştırılıyor...',
      'ISO 27001 Denetim İzleri (Audit Logs) bütünlüğü doğrulandı.',
      'Emniyet PLC entegrasyonu (Bosch) risk değerlendirmesi yapılıyor...'
    ];
    const logTypes = ['BİLGİ', 'BAŞARILI', 'ANALİZ', 'UYARI'];
    const interval = setInterval(() => {
      setAiTerminalLogs(prev => {
        const randomLog = logs[Math.floor(Math.random() * logs.length)];
        const randomType = logTypes[Math.floor(Math.random() * logTypes.length)];
        const timestamp = new Date().toLocaleTimeString();
        const nextLogs = [`[${timestamp}] [${randomType}] ${randomLog}`, ...prev];
        return nextLogs.slice(0, 10);
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Helper function to check permissions
  const hasPermission = (permCode) => {
    // Add quotes viewing fallback
    if (permCode === 'quotes:view' || permCode === 'quotes:edit') {
      return ['Yönetici', 'Mühendis', 'Satın Alma'].includes(currentUserRole);
    }
    return matrix[currentUserRole]?.includes(permCode);
  };

  // Run Mock Drawing Scanner Animation
  const startDrawingScan = () => {
    if (isScanning) return;
    playSynthSound('scan');
    setIsScanning(true);
    setScanProgress(0);
    setScannedItemsList([]);
    setCurrentScanningItem('Elektrik projesi yükleniyor ve şema koordinatları hizalanıyor...');
    
    const detectionSteps = [
      { percent: 25, item: 'm1', log: 'HMI Kontrol Paneli bulundu (Beijer X2 Pro)' },
      { percent: 50, item: 'm2', log: 'Acil Durdurma Devresi & Safety Rölesi algılandı (Pilz PNOZ)' },
      { percent: 75, item: 'm3', log: 'Güç Dağıtım Grubu & Klemens Rayı tespit edildi (Phoenix Contact)' },
      { percent: 95, item: 'm4', log: 'Servo Hız Kontrol Sürücüsü okundu (Veichi AC Servo)' }
    ];

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        const next = prev + 5;
        
        // Check if any step detected in this tick
        const step = detectionSteps.find(s => next >= s.percent && prev < s.percent);
        if (step) {
          playSynthSound('click');
          setCurrentScanningItem(`Algılandı: ${step.log}`);
          setScannedItemsList(prevList => [...prevList, step.item]);
        }

        if (next >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          playSynthSound('success');
          setCurrentScanningItem('Tarama tamamlandı! Parça listesi (BOM) başarıyla çıkarıldı.');
          
          // Auto add scanned items
          setBomItems([
            { materialId: 'm1', qty: 1, aiFeedback: 'Beijer HMI taranan çizime tam uyumlu.', isApproved: true },
            { materialId: 'm2', qty: 2, aiFeedback: 'Pilz Safety modülü taranan acil durdurma devresine eklendi.', isApproved: true },
            { materialId: 'm3', qty: 220, aiFeedback: 'Phoenix Klemensler panel şemasına göre optimize edildi.', isApproved: true },
            { materialId: 'm4', qty: 1, aiFeedback: 'Veichi servo sürücü taranan motor mili çizimiyle uyumlu.', isApproved: true }
          ]);
          return 100;
        }
        return next;
      });
    }, 150);
  };

  // Smart Quoting Actions
  const handleSendQuoteEmail = (quoteId) => {
    const q = quoteRequests.find(req => req.id === quoteId);
    if (!q) return;
    
    // Calculate totals
    const subtotal = q.requestedMaterials.reduce((acc, item) => {
      const mat = materialsCatalog.find(m => m.id === item.materialId);
      return acc + (mat ? mat.unitPrice * item.qty : 0);
    }, 0);
    const markupVal = (subtotal * q.customMarkup) / 100;
    const finalTotal = subtotal + markupVal;
    const vat = finalTotal * 0.20;
    const grand = finalTotal + vat;

    // Create Email Log
    const newLog = {
      id: String(emailLogs.length + 1),
      recipient: q.email,
      subject: `Promek Otomasyon - Teklif Mektubu (No: ${q.id}) - ${q.projectName}`,
      status: 'gönderildi',
      date: new Date().toISOString().split('T')[0]
    };
    
    setEmailLogs([newLog, ...emailLogs]);
    
    // Update quote status
    setQuoteRequests(quoteRequests.map(req => 
      req.id === quoteId ? { ...req, status: 'Teklif Gönderildi' } : req
    ));

    alert(`Teklif (No: ${q.id}) görsel olarak derlendi ve ${q.email} adresine otomatik e-posta gönderildi!`);
  };

  const handleClientSubmitQuote = (e) => {
    e.preventDefault();
    if (!simForm.companyName || !simForm.email || !simForm.projectName) {
      alert('Lütfen gerekli alanları doldurun.');
      return;
    }

    const nextId = `TEK-2026-0${quoteRequests.length + 1}`;
    
    // Create new quote request
    const newRequest = {
      id: nextId,
      companyName: simForm.companyName,
      contactName: simForm.contactName || 'İlgili Birim',
      email: simForm.email,
      projectName: simForm.projectName,
      projectDesc: simForm.projectDesc || '',
      requestedMaterials: [...simSelectedMaterials],
      status: 'Yeni Talep',
      date: new Date().toISOString().split('T')[0],
      currency: 'EUR',
      aiMarkupSuggestion: 25, // default suggested
      aiUpsellSuggestion: 'Yeni gelen web talebi inceleniyor. İlgili cari bulunamadıysa Cari oluşturma süreci otomatik tamamlanabilir. Beijer HMI ve Fatek PLC uyumluluğu kontrol edildi.',
      customMarkup: 25,
      isAiApproved: false
    };

    setQuoteRequests([...quoteRequests, newRequest]);
    setSelectedQuoteId(nextId);
    
    // Reset simulator form
    setSimForm({
      companyName: '',
      contactName: '',
      email: '',
      projectName: '',
      projectDesc: ''
    });
    setSimSelectedMaterials([{ materialId: 'm1', qty: 1 }]);
    setSimMessage('Teklif talebiniz başarıyla Promek sistemine iletildi. AI analizine müteakip teklifiniz e-postanıza gönderilecektir.');
    
    setTimeout(() => {
      setSimMessage('');
    }, 5000);
  };

  // Convert Quote to Logo ERP Order
  const handleConvertToLogoOrder = (quoteId) => {
    const q = quoteRequests.find(req => req.id === quoteId);
    if (!q) return;

    // 1. Check if Cari exists, if not create one
    const existsCari = caris.some(c => c.name.toLowerCase() === q.companyName.toLowerCase());
    let cariCode = 'CAR-005';
    if (!existsCari) {
      cariCode = `CAR-0${caris.length + 1}`;
      const newCari = {
        code: cariCode,
        name: q.companyName,
        type: 'Alıcı',
        email: q.email,
        balance: 0,
        limit: 100000,
        logoStatus: 'Aktif'
      };
      setCaris(prev => [...prev, newCari]);
    } else {
      const found = caris.find(c => c.name.toLowerCase() === q.companyName.toLowerCase());
      cariCode = found.code;
    }

    // Calculate quote amount
    const subtotal = q.requestedMaterials.reduce((acc, item) => {
      const mat = materialsCatalog.find(m => m.id === item.materialId);
      return acc + (mat ? mat.unitPrice * item.qty : 0);
    }, 0);
    const markupVal = (subtotal * q.customMarkup) / 100;
    const finalAmount = subtotal + markupVal;

    // 2. Create Logo ERP Order (Sipariş)
    const newOrderNo = `SIP-2026-0${orders.length + 1}`;
    const newOrder = {
      orderNo: newOrderNo,
      clientName: q.companyName,
      type: 'Satış',
      totalAmount: Math.round(finalAmount),
      date: new Date().toISOString().split('T')[0],
      status: 'Logo\'ya Aktarıldı'
    };
    setOrders(prev => [newOrder, ...prev]);

    // 3. Create Logo ERP Waybill (İrsaliye) to start dispatch/shipping process
    const newWaybillNo = `IRS-2026-0${waybills.length + 1}`;
    const totalQty = q.requestedMaterials.reduce((acc, i) => acc + i.qty, 0);
    const newWaybill = {
      waybillNo: newWaybillNo,
      clientName: q.companyName,
      type: 'Sevk (Giden)',
      qty: totalQty,
      date: new Date().toISOString().split('T')[0],
      invoiceStatus: 'Faturalandırılmadı'
    };
    setWaybills(prev => [newWaybill, ...prev]);

    // 4. Update Quote Request status
    setQuoteRequests(prev => prev.map(req => 
      req.id === quoteId ? { ...req, status: 'Siparişe Dönüştü' } : req
    ));

    alert(`Entegrasyon Başarılı!
1. Cari Kart kontrol edildi/oluşturuldu: ${q.companyName} (${cariCode})
2. Resmi Logo Siparişi oluşturuldu: ${newOrderNo}
3. Sevkiyat Süreci başladı: ${newWaybillNo} nolu Sevk İrsaliyesi kesildi!`);
  };

  const handleClientApproveQuote = (quoteId) => {
    // Trigger signature pad overlay for this quote
    playSynthSound('click');
    setActiveSigningQuoteId(quoteId);
    setSignatureName('');
    setSignatureLines([]);
  };

  const handleConfirmSignature = (quoteId) => {
    if (!signatureName.trim()) {
      playSynthSound('error');
      alert('Lütfen imzalayan yetkili adını giriniz.');
      return;
    }
    
    playSynthSound('success');
    
    // Approved!
    setQuoteRequests(prev => prev.map(req => 
      req.id === quoteId ? { ...req, status: 'Müşteri Onayladı', approvedBy: signatureName } : req
    ));
    
    // Auto convert to Logo order & waybill for client delight!
    handleConvertToLogoOrder(quoteId);
    
    // Add transaction to live SQL logs
    const timestamp = new Date().toLocaleTimeString();
    setLogoDiagnosticLogs(prev => [
      `[${timestamp}] [SUCCESS] Quote ${quoteId} signed by ${signatureName}. Automatic sales order created in Logo.`,
      ...prev
    ]);

    // Add transaction to general Audit Log
    setAuditLogs(prev => [
      { 
        time: new Date().toLocaleTimeString(), 
        user: signatureName, 
        role: 'Müşteri (Yetkili)', 
        action: `${quoteId} nolu Teklif Dijital İmza ile Onaylandı & Satış Siparişine Çevrildi`, 
        ip: '192.168.1.187', 
        status: 'Başarılı' 
      },
      ...prev
    ]);
    
    setActiveSigningQuoteId(null);
  };

  const handleClientRejectQuote = (quoteId) => {
    setQuoteRequests(prev => prev.map(req => 
      req.id === quoteId ? { ...req, status: 'Reddedildi' } : req
    ));
    alert('Teklif müşteri tarafından reddedildi.');
  };

  // Mechanical Matcher Calculations (Veichi Servo & Liming Planet Redüktör)
  const getMechanicalMatchResult = () => {
    const is075 = selectedServoForMatch === 'm4';
    const ratio = parseInt(selectedRatioForMatch) || 5;
    
    if (is075) {
      const outputSpeed = 3000 / ratio;
      const nominalTorque = 2.4;
      const outputTorque = nominalTorque * ratio * 0.96;
      const gearboxId = ratio === 10 ? 'm8' : 'm7'; // m8 is PAB-090-010, m7 is PAB-090-005
      const gearboxMat = materialsCatalog.find(m => m.id === gearboxId);
      
      return {
        servoName: 'Veichi 0.75 kW Servo Set (V5-SERVO-0.75)',
        servoTorque: '2.4 Nm',
        servoShaft: '19 mm',
        servoFlange: '80 mm',
        gearboxName: gearboxMat ? gearboxMat.name : 'Liming PAB-090 Redüktör',
        gearboxCode: gearboxMat ? gearboxMat.partNumber : 'PAB-090',
        gearboxPrice: gearboxMat ? gearboxMat.unitPrice : 220,
        gearboxId: gearboxId,
        outputSpeed: `${outputSpeed} RPM`,
        outputTorque: `${outputTorque.toFixed(2)} Nm`,
        compatibility: {
          shaft: 'Uyumlu (19mm Giriş Mili)',
          flange: 'Uyumlu (80mm Motor Flanşı)',
          torque: 'Güvenli (Çıkış Torku PAB-090 serisinin 45 Nm anma sınırının altındadır)'
        }
      };
    } else {
      // 1.5 kW
      // Ratio for m9 1.5kW is fixed to 5 in catalog (m10 PAB-120-005)
      const actualRatio = 5;
      const outputSpeed = 3000 / actualRatio;
      const nominalTorque = 4.8;
      const outputTorque = nominalTorque * actualRatio * 0.96;
      const gearboxId = 'm10'; // PAB-120-005
      const gearboxMat = materialsCatalog.find(m => m.id === gearboxId);
      
      return {
        servoName: 'Veichi 1.5 kW Servo Set (V5-SERVO-1.5)',
        servoTorque: '4.8 Nm',
        servoShaft: '22 mm',
        servoFlange: '130 mm',
        gearboxName: gearboxMat ? gearboxMat.name : 'Liming PAB-120 Redüktör',
        gearboxCode: gearboxMat ? gearboxMat.partNumber : 'PAB-120-005',
        gearboxPrice: gearboxMat ? gearboxMat.unitPrice : 310,
        gearboxId: gearboxId,
        outputSpeed: `${outputSpeed} RPM`,
        outputTorque: `${outputTorque.toFixed(2)} Nm`,
        compatibility: {
          shaft: 'Uyumlu (22mm Giriş Mili)',
          flange: 'Uyumlu (130mm Motor Flanşı)',
          torque: 'Güvenli (Çıkış Torku PAB-120 serisinin 110 Nm anma sınırının altındadır)'
        }
      };
    }
  };

  const addMatchedPairToQuote = (servoId, gearboxId) => {
    if (quoteViewMode === 'admin') {
      const currentQuote = quoteRequests.find(q => q.id === selectedQuoteId);
      if (!currentQuote) {
        alert('Lütfen eşleşen ürünleri eklemek için listeden bir teklif seçin.');
        return;
      }
      
      const updatedMaterials = [...currentQuote.requestedMaterials];
      
      const servoIdx = updatedMaterials.findIndex(m => m.materialId === servoId);
      if (servoIdx > -1) {
        updatedMaterials[servoIdx].qty += 1;
      } else {
        updatedMaterials.push({ materialId: servoId, qty: 1 });
      }

      const gearboxIdx = updatedMaterials.findIndex(m => m.materialId === gearboxId);
      if (gearboxIdx > -1) {
        updatedMaterials[gearboxIdx].qty += 1;
      } else {
        updatedMaterials.push({ materialId: gearboxId, qty: 1 });
      }

      setQuoteRequests(quoteRequests.map(req => 
        req.id === selectedQuoteId ? { ...req, requestedMaterials: updatedMaterials } : req
      ));
      alert(`Seçilen Veichi Servo ve uyumlu Liming Planet Redüktör çifti ${selectedQuoteId} nolu teklif listesine eklendi!`);
    } else {
      const updatedMaterials = [...simSelectedMaterials];
      
      const servoIdx = updatedMaterials.findIndex(m => m.materialId === servoId);
      if (servoIdx > -1) {
        updatedMaterials[servoIdx].qty += 1;
      } else {
        updatedMaterials.push({ materialId: servoId, qty: 1 });
      }

      const gearboxIdx = updatedMaterials.findIndex(m => m.materialId === gearboxId);
      if (gearboxIdx > -1) {
        updatedMaterials[gearboxIdx].qty += 1;
      } else {
        updatedMaterials.push({ materialId: gearboxId, qty: 1 });
      }

      const cleaned = updatedMaterials.filter(m => !(m.materialId === 'm1' && m.qty === 1 && updatedMaterials.length > 1));
      
      setSimSelectedMaterials(cleaned);
      alert('Seçilen Veichi Servo ve uyumlu Liming Planet Redüktör çifti talep formundaki malzeme listenize eklendi!');
    }
  };

  // Safety Zone Calculation (ISO 13855 / Leuze & Pilz)
  const getSafetyCalculationResult = () => {
    const T = parseInt(safetyT1) + parseInt(safetyT2) + 20; // 20ms fixed safety relay response time
    const K = 2000; // Hand speed constant (mm/s)
    const C = safetyResolution === '14' ? 0 : 128; // Parmak: 0mm, El: 128mm EN ISO 13855
    const S = Math.round((K * (T / 1000)) + C); // Safety Distance (mm)

    const curtainId = safetyResolution === '14' ? 'm11' : 'm12';
    const curtainMat = materialsCatalog.find(m => m.id === curtainId);

    return {
      totalStopTime: `${T} ms`,
      safetyDistance: `${S} mm`,
      curtainName: curtainMat ? curtainMat.name : 'Leuze Işık Perdesi',
      curtainCode: curtainMat ? curtainMat.partNumber : 'MLC-500',
      curtainPrice: curtainMat ? curtainMat.unitPrice : 460,
      curtainId: curtainId,
      relayId: 'm2', // Pilz Relay
      relayPrice: 120,
      standards: 'TS EN ISO 13855 Standardına Tam Uyumlu Hesaplama'
    };
  };

  const addSafetyItemsToQuote = (curtainId, relayId) => {
    if (quoteViewMode === 'admin') {
      const currentQuote = quoteRequests.find(q => q.id === selectedQuoteId);
      if (!currentQuote) {
        alert('Lütfen emniyet elemanlarını eklemek için listeden bir teklif seçin.');
        return;
      }
      
      const updatedMaterials = [...currentQuote.requestedMaterials];
      
      const cIdx = updatedMaterials.findIndex(m => m.materialId === curtainId);
      if (cIdx > -1) {
        updatedMaterials[cIdx].qty += 1;
      } else {
        updatedMaterials.push({ materialId: curtainId, qty: 1 });
      }

      const rIdx = updatedMaterials.findIndex(m => m.materialId === relayId);
      if (rIdx > -1) {
        updatedMaterials[rIdx].qty += 1;
      } else {
        updatedMaterials.push({ materialId: relayId, qty: 1 });
      }

      setQuoteRequests(quoteRequests.map(req => 
        req.id === selectedQuoteId ? { ...req, requestedMaterials: updatedMaterials } : req
      ));
      alert(`Seçilen Leuze Işık Perdesi ve Pilz Emniyet Rölesi ${selectedQuoteId} nolu teklife eklendi!`);
    } else {
      const updatedMaterials = [...simSelectedMaterials];
      
      const cIdx = updatedMaterials.findIndex(m => m.materialId === curtainId);
      if (cIdx > -1) {
        updatedMaterials[cIdx].qty += 1;
      } else {
        updatedMaterials.push({ materialId: curtainId, qty: 1 });
      }

      const rIdx = updatedMaterials.findIndex(m => m.materialId === relayId);
      if (rIdx > -1) {
        updatedMaterials[rIdx].qty += 1;
      } else {
        updatedMaterials.push({ materialId: relayId, qty: 1 });
      }

      const cleaned = updatedMaterials.filter(m => !(m.materialId === 'm1' && m.qty === 1 && updatedMaterials.length > 1));
      
      setSimSelectedMaterials(cleaned);
      alert('Seçilen Leuze Işık Perdesi ve Pilz Emniyet Rölesi talep formundaki malzeme listenize eklendi!');
    }
  };

  // Cable Sizing & Voltage Drop (Birtaş / Prysmian)
  const getCableCalculationResult = () => {
    let current = 2.4;
    if (cablePower === '1.5') current = 4.5;
    if (cablePower === '4.0') current = 9.0;

    const crossSection = parseFloat(cableCrossSection);
    // voltage drop percentage formula (e%) for 380V phase-to-phase
    const voltageDrop = (0.0065 * current * parseInt(cableLength)) / crossSection;
    const isSafe = voltageDrop < 1.5;

    // Recommend Birtaş cable size
    let cableId = 'm13'; // YSLY-4x1.5
    if (current > 5 || crossSection > 1.5) {
      cableId = 'm14'; // YSLY-4x2.5
    }
    const cableMat = materialsCatalog.find(m => m.id === cableId);

    return {
      current: `${current} A`,
      voltageDrop: `${voltageDrop.toFixed(3)}%`,
      isSafe: isSafe,
      cableName: cableMat ? cableMat.name : 'Birtaş Kontrol Kablosu',
      cableCode: cableMat ? cableMat.partNumber : 'YSLY',
      cablePrice: cableMat ? cableMat.unitPrice : 1.8,
      cableId: cableId,
      standards: 'TS EN 60204-1 Emniyet / Gerilim Düşüm Regülasyonu'
    };
  };

  const addCableItemsToQuote = (cableId, length) => {
    const qty = parseInt(length) || 10;
    if (quoteViewMode === 'admin') {
      const currentQuote = quoteRequests.find(q => q.id === selectedQuoteId);
      if (!currentQuote) {
        alert('Lütfen kabloyu eklemek için listeden bir teklif seçin.');
        return;
      }
      
      const updatedMaterials = [...currentQuote.requestedMaterials];
      
      const cIdx = updatedMaterials.findIndex(m => m.materialId === cableId);
      if (cIdx > -1) {
        updatedMaterials[cIdx].qty += qty;
      } else {
        updatedMaterials.push({ materialId: cableId, qty: qty });
      }

      setQuoteRequests(quoteRequests.map(req => 
        req.id === selectedQuoteId ? { ...req, requestedMaterials: updatedMaterials } : req
      ));
      alert(`Hesaplanan ${qty} metre Birtaş Kablo ${selectedQuoteId} nolu teklife eklendi!`);
    } else {
      const updatedMaterials = [...simSelectedMaterials];
      
      const cIdx = updatedMaterials.findIndex(m => m.materialId === cableId);
      if (cIdx > -1) {
        updatedMaterials[cIdx].qty += qty;
      } else {
        updatedMaterials.push({ materialId: cableId, qty: qty });
      }

      const cleaned = updatedMaterials.filter(m => !(m.materialId === 'm1' && m.qty === 1 && updatedMaterials.length > 1));
      
      setSimSelectedMaterials(cleaned);
      alert(`Hesaplanan ${qty} metre Birtaş Kablo talep formundaki malzeme listenize eklendi!`);
    }
  };

  // 1. CAD / EPLAN BOM Import Helpers
  const handleSimulateBomUpload = (fileName) => {
    setIsBomImporting(true);
    setTimeout(() => {
      setEplanFile(fileName);
      setEplanParsedItems([
        { tag: 'PLC-01', code: 'FBS-24MCT', desc: 'Fatek FBs-24MCT Ana Ünite PLC', brand: 'Fatek', qty: 1, matchStatus: 'OK', matchId: 'm5', matchName: 'FBs-24MCT PLC (Fatek)', price: 180 },
        { tag: 'HMI-01', code: 'X2-BASE-7', desc: 'Beijer X2 base 7 HMI Ekran', brand: 'Beijer', qty: 1, matchStatus: 'OK', matchId: 'm1', matchName: 'X2 base HMI Panel (Beijer)', price: 450 },
        { tag: 'SRV-01', code: 'V5-SERVO-0.75', desc: 'Veichi 0.75kW Servo Takım', brand: 'Veichi', qty: 2, matchStatus: 'OK', matchId: 'm4', matchName: '0.75 kW Servo Set (Veichi)', price: 380 },
        { tag: 'RED-01', code: 'PAB-090-005', desc: 'Liming Planet Redüktör i=5', brand: 'Liming', qty: 2, matchStatus: 'OK', matchId: 'm7', matchName: 'Planet Redüktör i=5 (Liming)', price: 220 },
        { tag: 'SAFE-01', code: 'PNOZ-S4-SPC', desc: 'Pilz Emniyet Rölesi 24VDC', brand: 'Pilz', qty: 1, matchStatus: 'IKAME', matchId: 'm2', matchName: 'Safety Relay PNOZ s4 (Pilz)', matchNote: 'EPLAN sipariş kodu katalogdaki PNOZ-S4 (m2) ile ikame edildi.', price: 120 },
        { tag: 'CAB-01', code: 'YSLY-4x2.5', desc: 'Birtaş 4x2.5 Motor Besleme Kablosu', brand: 'Birtaş', qty: 40, matchStatus: 'OK', matchId: 'm14', matchName: 'Birtaş YSLY 4x2.5 Kontrol Kablosu', price: 2.6 },
        { tag: 'TRM-01', code: 'UK-5N', desc: 'Phoenix Contact Geçiş Klemensi', brand: 'Phoenix Contact', qty: 100, matchStatus: 'OK', matchId: 'm3', matchName: 'UK 5 N Klemens (Phoenix Contact)', price: 0.85 },
        { tag: 'TRM-02', code: 'UK-10N-MOCK', desc: 'Phoenix Contact 10mm Ray Klemensi', brand: 'Phoenix Contact', qty: 8, matchStatus: 'EKSİK', matchId: null, matchName: '-', matchNote: 'Ürün Logo stoklarında bulunamadı! Satın alma talebi açılmalıdır.', price: 0 }
      ]);
      setIsBomImporting(false);
      alert(`${fileName} başarıyla yüklendi. EPLAN malzeme listesi Logo stok kartlarıyla eşleştirildi!`);
    }, 1200);
  };

  const handleAddEplanToQuote = () => {
    if (!eplanFile || eplanParsedItems.length === 0) return;
    
    const validItems = eplanParsedItems.filter(x => x.matchId !== null);
    const newId = `TEK-2026-${Math.floor(100 + Math.random() * 900)}`;
    
    const newQuote = {
      id: newId,
      companyName: 'EPLAN Otomasyon Projesi A.Ş.',
      contactName: 'Elektrik Tasarım Grubu',
      email: 'design@eplanproje.com.tr',
      projectName: `${eplanFile.replace('.csv', '').replace('.xlsx', '')} Panosu`,
      projectDesc: 'EPLAN CAD projesinden otomatik aktarılan malzeme listesi ve eşleştirilmiş Logo kodları.',
      requestedMaterials: validItems.map(item => ({ materialId: item.matchId, qty: item.qty })),
      status: 'Teklif Hazırlanıyor',
      date: new Date().toISOString().substring(0, 10),
      currency: 'EUR',
      aiMarkupSuggestion: 25,
      aiUpsellSuggestion: 'EPLAN listesindeki kablo metrajları gerilim düşümü asistanıyla doğrulanabilir.',
      customMarkup: 25,
      isAiApproved: true
    };

    setQuoteRequests([newQuote, ...quoteRequests]);
    setSelectedQuoteId(newId);
    setQuoteViewMode('admin');
    setActiveTab('quotes');
    alert(`CAD Projesi başarıyla teklif formuna aktarıldı! ${newId} nolu teklif üzerinden fiyatlandırma yapabilirsiniz.`);
  };

  const handleCreatePurchaseRequestForMissing = () => {
    const missingItems = eplanParsedItems.filter(x => x.matchStatus === 'EKSİK');
    if (missingItems.length === 0) return;

    const newRequests = [...purchasingRequests];
    missingItems.forEach((item, idx) => {
      newRequests.push({
        reqNo: `TAL-2026-${String(purchasingRequests.length + 1 + idx).padStart(3, '0')}`,
        brand: item.brand,
        partNumber: item.code,
        qty: item.qty,
        urgency: 'Yüksek',
        status: 'Beklemede',
        date: new Date().toISOString().substring(0, 10)
      });
    });

    setPurchasingRequests(newRequests);
    alert(`Logo ERP sisteminde stok dışı olan ${missingItems.length} kalem malzeme için otomatik Satın Alma Talebi (Talep Fişi) oluşturuldu! "Logo ERP Modülleri > Satın Alma" sekmesinden kontrol edebilirsiniz.`);
  };

  // 2. Retrofit Costing Helpers
  const handleCalculateRetrofit = () => {
    // Basic calculation based on inputs
    const baseLaborHours = 24;
    const laborHours = baseLaborHours + (retrofitAxes * 12) + (retrofitSafety === 'm11' ? 8 : 4);
    const laborRate = 35; // 35 EUR/hr
    const laborCost = laborHours * laborRate;

    // Materials breakdown
    const materials = [];
    
    // PLC or HMI
    if (retrofitPlc === 'm5') {
      materials.push({ id: 'm5', name: 'FBs-24MCT Ana Ünite PLC', qty: 1, unitPrice: 180 });
      materials.push({ id: 'm1', name: 'X2 base HMI Panel - 7 inç', qty: 1, unitPrice: 450 });
    } else {
      // Soft PLC Beijer
      materials.push({ id: 'm1', name: 'X2 base HMI Panel (Soft-PLC Entegre)', qty: 1, unitPrice: 450 });
    }

    // Servos and planetary gearboxes
    materials.push({ id: 'm4', name: '0.75 kW Servo Motor Seti', qty: retrofitAxes, unitPrice: 380 });
    materials.push({ id: 'm7', name: 'Precision Planet Redüktör i=5', qty: retrofitAxes, unitPrice: 220 });

    // Safety component
    if (retrofitSafety === 'm2') {
      materials.push({ id: 'm2', name: 'Safety Relay PNOZ s4 24VDC', qty: 1, unitPrice: 120 });
    } else if (retrofitSafety === 'm11') {
      materials.push({ id: 'm11', name: 'Safety Işık Perdesi (Parmak Korumalı)', qty: 1, unitPrice: 580 });
      materials.push({ id: 'm2', name: 'Safety Relay PNOZ s4 24VDC', qty: 1, unitPrice: 120 });
    }

    // Terminals and stop button
    materials.push({ id: 'm3', name: 'Geçiş Klemensi UK 5 N', qty: 80 + (retrofitAxes * 20), unitPrice: 0.85 });
    materials.push({ id: 'm6', name: 'Acil Durdurma Butonu', qty: 2, unitPrice: 15 });

    // Cabling Birtaş YSLY
    materials.push({ id: 'm13', name: 'Birtaş YSLY Kontrol Kablosu 4x1.5', qty: retrofitAxes * 15, unitPrice: 1.8 });

    const totalMaterialCost = materials.reduce((sum, item) => sum + (item.unitPrice * item.qty), 0);
    const subtotal = totalMaterialCost + laborCost;
    const markupVal = subtotal * 0.25;
    const finalPrice = subtotal + markupVal;

    setRetrofitResult({
      type: retrofitType,
      axes: retrofitAxes,
      laborHours: laborHours,
      laborCost: laborCost,
      materials: materials,
      totalMaterialCost: totalMaterialCost,
      subtotal: subtotal,
      markup: markupVal,
      total: finalPrice,
      timeline: `${Math.ceil(laborHours / 8) + 2} İş Günü`
    });
  };

  const handleConvertRetrofitToQuote = () => {
    if (!retrofitResult) return;

    const newId = `TEK-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newQuote = {
      id: newId,
      companyName: 'Retrofit Proje Müşterisi A.Ş.',
      contactName: 'Bakım Onarım Mühendisliği',
      email: 'maintenance@retrofitcari.com',
      projectName: `${retrofitType} Modernizasyonu (${retrofitAxes} Eksenli)`,
      projectDesc: `AI Modernizasyon Hesaplayıcı ile çıkarılan pano ve mühendislik bedeli. İşçilik Süresi: ${retrofitResult.laborHours} Saat.`,
      requestedMaterials: retrofitResult.materials.map(item => ({ materialId: item.id, qty: item.qty })),
      status: 'Teklif Hazırlanıyor',
      date: new Date().toISOString().substring(0, 10),
      currency: 'EUR',
      aiMarkupSuggestion: 25,
      aiUpsellSuggestion: 'Mühendislik işçilik bedeline montaj sonrası devreye alma desteği eklenebilir.',
      customMarkup: 25,
      isAiApproved: true
    };

    setQuoteRequests([newQuote, ...quoteRequests]);
    setSelectedQuoteId(newId);
    setQuoteViewMode('admin');
    setActiveTab('quotes');
    alert(`Retrofit projesi başarıyla Teklif Yönetimi'ne aktarıldı! ${newId} nolu teklif üzerinden fiyatlandırma yapabilirsiniz.`);
  };

  // 3. Tag Generator Helpers
  const handleGenerateTags = () => {
    const list = [
      { name: 'Sys_Start_PB', type: 'BOOL', address: 'M000', modbus: '00001', desc: 'HMI Start Butonu tetikleyici biti' },
      { name: 'Sys_Stop_PB', type: 'BOOL', address: 'M001', modbus: '00002', desc: 'HMI Stop Butonu kesme biti' },
      { name: 'Safety_OK_Status', type: 'BOOL', address: 'X000', modbus: '10001', desc: 'Pilz Emniyet Rölesi geri besleme (1: Güvenli)' },
      { name: 'Light_Curtain_Signal', type: 'BOOL', address: 'X001', modbus: '10002', desc: 'Leuze Emniyet Bariyeri sinyali (0: İhlal)' },
      { name: 'Servo_Ready', type: 'BOOL', address: 'X002', modbus: '10003', desc: 'Veichi Servo Hazır (Ready) çıkışı' },
      { name: 'Servo_Fault', type: 'BOOL', address: 'X003', modbus: '10004', desc: 'Veichi Servo Arıza (Alarm) geri beslemesi' },
      { name: 'Motor_Speed_Set', type: 'INT', address: 'D100', modbus: '40101', desc: 'Veichi Sürücü Hedef Devir Sayısı (RPM)' },
      { name: 'Motor_Actual_Speed', type: 'INT', address: 'D102', modbus: '40103', desc: 'Veichi Sürücü Geri Okuma Devri (RPM)' },
      { name: 'Cycle_Time_Ms', type: 'INT', address: 'D110', modbus: '40111', desc: 'Mevcut makine devir çevrim süresi (ms)' },
      { name: 'Total_Count_Val', type: 'DINT', address: 'D200', modbus: '40201', desc: 'Paketlenen toplam ürün sayacı değeri' },
      { name: 'Alarm_Overload', type: 'BOOL', address: 'M050', modbus: '00051', desc: 'Servo Sürücü Aşırı Tork Yüklenme Alarmı' },
      { name: 'Sys_Active_State', type: 'BOOL', address: 'Y000', modbus: '00081', desc: 'Ana Pano Motor kontaktör çıkış biti' }
    ];

    const sliceCount = tagCount === 10 ? 6 : (tagCount === 20 ? 9 : 12);
    setTagList(list.slice(0, sliceCount));
    alert(`${tagPlc} PLC ile ${tagHmi} HMI arasında haberleşecek Modbus Tag listesi başarıyla oluşturuldu!`);
  };

  // 4. IoT Support & Diagnostics Helpers
  const handleSimulateIotAlarm = () => {
    const errorList = [
      { code: 'ERR-V05', desc: 'Veichi Servo Motor Aşırı Akım / Sıkışma Arızası', sparePartId: 'm9', sparePartName: 'Veichi 1.5 kW Servo Set (m9)', stockStatus: 'Kritik (3 Adet Var)' },
      { code: 'ERR-P02', desc: 'Pilz Emniyet Rölesi Hata Geri Beslemesi (Işık Bariyeri Kesintisi)', sparePartId: 'm11', sparePartName: 'Leuze MLC-500 Parmak Emniyet Perdesi (m11)', stockStatus: 'Kritik (2 Adet Var)' },
      { code: 'ERR-B01', desc: 'Beijer HMI Modbus Haberleşme Koptu Hatası', sparePartId: 'm1', sparePartName: 'X2 base HMI Panel - 7 inç (m1)', stockStatus: 'Kritik (15 Adet Var)' }
    ];

    const randomError = errorList[Math.floor(Math.random() * errorList.length)];
    const targetIdx = 0; // Simulate CNC Router Panosu fault (IOT-101)

    const updatedMachines = iotMachines.map((m, idx) => {
      if (idx === targetIdx) {
        return {
          ...m,
          status: 'Arıza',
          lastErrorCode: randomError.code,
          errorDesc: randomError.desc,
          sparePartId: randomError.sparePartId,
          sparePartName: randomError.sparePartName,
          stockStatus: randomError.stockStatus
        };
      }
      return m;
    });

    setIotMachines(updatedMachines);
    setSelectedIotMachineId(updatedMachines[targetIdx].id);
    alert(`🚨 Kritik IoT Alarmı Alındı! Cihaz: ${updatedMachines[targetIdx].name} - Hata: ${randomError.code}`);
  };

  const handleResolveIotIssue = (machineId) => {
    const machine = iotMachines.find(m => m.id === machineId);
    if (!machine || machine.status !== 'Arıza') return;

    // Decrement catalog stock for spare part
    const sparePartId = machine.sparePartId;
    if (sparePartId) {
      materialsCatalog.forEach(m => {
        if (m.id === sparePartId) {
          m.stock = Math.max(0, m.stock - 1);
        }
      });
    }

    // Create Logo ERP Waybill (İrsaliye)
    const newWaybillNo = `IRS-2026-${String(waybills.length + 1).padStart(3, '0')}`;
    const newWaybill = {
      waybillNo: newWaybillNo,
      clientName: machine.customer.replace(' A.Ş.', '').replace(' Ltd.', ''),
      type: 'Sevk (Giden)',
      qty: 1,
      date: new Date().toISOString().substring(0, 10),
      invoiceStatus: 'Faturalandırılmadı'
    };

    setWaybills([...waybills, newWaybill]);

    // Restore machine status to OK
    setIotMachines(iotMachines.map(m => 
      m.id === machineId 
        ? { ...m, status: 'Çalışıyor', lastErrorCode: '-', errorDesc: 'Sistem normal çalışıyor', sparePartId: null, sparePartName: '-', stockStatus: '-' } 
        : m
    ));

    alert(`✓ Hata Çözüldü!\n\n1. Eşleşen yedek parça (${machine.sparePartName}) stoktan düşüldü.\n2. Logo ERP'de ${machine.customer} adına yeni sevk irsaliyesi (${newWaybillNo}) oluşturulup sevk süreci başlatıldı!`);
  };

  // Add Item to BOM in Costing Module
  const addToBom = (materialId) => {
    const existing = bomItems.find(item => item.materialId === materialId);
    if (existing) {
      setBomItems(bomItems.map(item => 
        item.materialId === materialId ? { ...item, qty: item.qty + 1 } : item
      ));
    } else {
      setBomItems([...bomItems, { materialId, qty: 1, aiFeedback: 'Yeni eklenen parça inceleniyor...', isApproved: true }]);
    }
  };

  // Calculate BOM Costs
  const getBomTotalCost = () => {
    const lmeMultiplier = lmeCopperPrice / 9000; // Base index is 9000 USD/Ton
    return bomItems.reduce((acc, item) => {
      const mat = materialsCatalog.find(m => m.id === item.materialId);
      if (!mat) return acc;
      let price = mat.unitPrice;
      if (mat.brand === 'Birtaş' || mat.id === 'm3') {
        price = mat.unitPrice * lmeMultiplier;
      }
      return acc + (price * item.qty);
    }, 0);
  };

  const currentProjectObj = projects.find(p => p.id === selectedProjectForCosting);
  const totalCost = getBomTotalCost();
  const markupAmount = (totalCost * (currentProjectObj?.markup || 20)) / 100;
  const grandTotal = totalCost + markupAmount;

  // Handle email template change
  const handleTemplateChange = (e) => {
    const val = e.target.value;
    let draft = { ...emailDraft, template: val };
    
    if (val === 'teklif') {
      draft.subject = `${currentProjectObj?.client || 'Müşteri'} - Otomasyon Projesi Teklif Mektubu`;
      draft.body = `Sayın Yetkili,\n\nTalep etmiş olduğunuz ${currentProjectObj?.name || 'otomasyon'} projesine ait parça listesi ve akıllı maliyet analizi tamamlanmıştır.\n\nToplam Proje Bedeli: ${grandTotal.toFixed(2)} EUR\nTeslimat Süresi: 3 İş Haftası\n\nTeklifin detayları ekte bilgilerinize sunulmuştur.\n\nSaygılarımızla,\nPromek Otomasyon`;
    } else if (val === 'is_emri') {
      draft.subject = `Yeni İş Emri: ${currentProjectObj?.name || 'Proje'} - Montaj Aşaması`;
      draft.body = `Merhaba Teknik Ekip,\n\n${currentProjectObj?.name || 'Proje'} projesine ait teknik resim taranmış ve montaj BOM listesi onaylanmıştır.\n\nİlgili panonun imalat ve kablolama aşamasına başlayabilirsiniz.\n\nKolay gelsin,\nPromek Proje Yönetimi`;
    } else {
      draft.subject = '';
      draft.body = '';
    }
    setEmailDraft(draft);
  };

  const handleSendEmail = (e) => {
    e.preventDefault();
    if (!emailDraft.recipient) return;
    const newLog = {
      id: String(emailLogs.length + 1),
      recipient: emailDraft.recipient,
      subject: emailDraft.subject,
      status: 'gönderildi',
      date: new Date().toISOString().split('T')[0]
    };
    setEmailLogs([newLog, ...emailLogs]);
    setEmailDraft({ recipient: '', subject: '', body: '', template: 'select' });
    alert('E-posta başarıyla gönderildi ve Logo ERP e-posta loglarına işlendi.');
  };

  const applyAiAction = (id) => {
    setAiInsights(aiInsights.map(insight => 
      insight.id === id ? { ...insight, status: 'uygulandı' } : insight
    ));
    
    if (id === 'ai1') {
      // Create purchasing request for Pilz Safety Relay
      const newReq = {
        reqNo: `TAL-2026-0${purchasingRequests.length + 1}`,
        brand: 'Pilz',
        partNumber: 'PNOZ-S4',
        qty: 8,
        urgency: 'Kritik',
        status: 'Logo Satın Alma Talebi Oluşturuldu',
        date: new Date().toISOString().split('T')[0]
      };
      setPurchasingRequests([newReq, ...purchasingRequests]);
      
      // Also simulate adding a purchase order in Logo
      const newPO = {
        orderNo: `SIP-2026-0${orders.length + 1}`,
        clientName: 'Pilz Emniyet Ürünleri Ltd.',
        type: 'Satın Alma',
        totalAmount: 960,
        date: new Date().toISOString().split('T')[0],
        status: "Logo'ya Aktarıldı"
      };
      setOrders([newPO, ...orders]);
      alert(`AI aksiyonu tamamlandı! Logo ERP üzerinde ${newReq.reqNo} nolu Satın Alma Talebi ve ${newPO.orderNo} nolu Satın Alma Siparişi (Pilz - 8 Adet) otomatik olarak oluşturuldu.`);
    }
    
    if (id === 'ai2') {
      // Swap Fatek with Beijer soft PLC
      setBomItems(bomItems.map(item => {
        if (item.materialId === 'm5') { // Fatek PLC
          return { materialId: 'm1', qty: item.qty, aiFeedback: 'AI önerisiyle Beijer Soft-PLC entegrasyonu uygulandı. 180 EUR kar sağlandı.', isApproved: true };
        }
        return item;
      }));
    }
  };

  // Helper function to render a beautiful guide panel for each module
  const renderModuleGuide = (tab) => {
    if (!showGuides[tab]) return null;

    let title = "";
    let icon = <Info size={18} style={{color: 'var(--accent-cyan)'}} />;
    let purpose = "";
    let steps = [];
    let erpDetails = "";

    switch (tab) {
      case 'dashboard':
        title = "Akıllı Karar & Siber-SCADA Operasyon Paneli Kılavuzu";
        purpose = "Promek Otomasyon platformunun genel kârlılık, maliyet verimliliği, marka ekipman dağılımları ve endüstriyel SCADA/IoT telemetry göstergelerini tek ekrandan yönetmenizi sağlar.";
        steps = [
          "Aktif KPI Kartları: Sayfanın en üstünde yer alan kartlarla aktif proje sayılarını, tahmini bütçe kârlarını, gerçekleşen maliyetleri ve AI envanter risklerini anlık izleyin.",
          "OEE Telemetry SCADA: Bant hareket hızını değiştirmek için 'Sürücü Frekansı' sliderını kaydırarak motor Hz ve dişli RPM değerlerini simüle edin.",
          "Acil Stop Simülasyonu: 'ACİL STOP TEST' butonuna basarak tüm bant hareketini durdurun, kırmızı pulsing görsel alarm aurasını ve Web Audio API ile sentezlenen sesli siren uyarılarını test edin. Sıfırlamak için 'ACİL DURUM RESET' butonuna basın.",
          "Logo ERP Sync Terminali: Arka plandaki veritabanı senkronizasyon hareketlerini (irsaliye, cari kart, satın alma fişi) konsol loglarından canlı olarak takip edin."
        ];
        erpDetails = "Logo ERP veritabanındaki irsaliyeler, satın alma talepleri ve fatura kayıtları bu ekrandaki SCADA paneline milisaniye hassasiyetinde yansıtılır.";
        break;
      case 'costing':
        title = "Montaj & Akıllı CAD/BOM Analiz Kılavuzu";
        purpose = "Tasarımını yaptığınız panoların teknik şemalarını (DWG/PDF) yapay zekaya taratarak malzeme eşleşmelerini ve malzeme listesini (BOM) otomatik çıkarmanızı sağlar.";
        steps = [
          "Proje Seçimi: BOM listesini çıkarmak istediğiniz otomasyon projesini üstteki açılır menüden seçin.",
          "AI CAD Tarama: 'Teknik Resmi Tara ve BOM Çıkar' butonuna tıklayarak AI analiz motorunun şemadan HMI, PLC, Safety rölesi ve klemens parçalarını tescillemesini izleyin.",
          "AI Geri Bildirim: AI analizörünün şemadan okuduğu malzemeleri, markaları ve miktar eşleşmelerini 'AI Geri Bildirim' sütunundan kontrol edip onaylayın veya revize edin.",
          "Satın Alma Talebi: BOM listeniz kesinleştiğinde 'Logo ERP'ye Satın Alma Talebi Gönder' butonuyla satın alma sürecini doğrudan Logo'da (TAL-2026-X fişi olarak) başlatın."
        ];
        erpDetails = "Onaylanan malzeme listesi Logo ERP sisteminde doğrudan ilgili Proje Cari Kartı kapsamına 'Satın Alma Talebi' olarak işlenir.";
        break;
      case 'ai':
        title = "Yapay Zeka Danışmanı & Akıllı Logo Chatbot Kılavuzu";
        purpose = "Sistem genelindeki aktif projeleri, tedarik gecikmelerini ve kaynak darboğazlarını otonom tarayarak operasyonel verimliliği artıracak yapay zeka tavsiyeleri sunar ve sorularınızı yanıtlar.";
        steps = [
          "Promek AI Agent: Sol kolondaki küre üzerinden yapay zekanın anlık analiz durumunu izleyin. Hemen altındaki Canlı Tanılama Terminali (diagnostics.log) üzerinden yapay zekanın veritabanı taramalarını canlı takip edin.",
          "AI Karar Asistanı: Kritiklik derecesine göre (Kritik, Uyarı, Bilgi) listelenen tedarik ve kaynak planlama önerilerini inceleyin. 'Öneriyi Uygula' butonuyla tek tıkla sistemi revize edin.",
          "AI Logo Entegrasyon Danışmanı (Sohbet): Üçüncü sekmedeki chat ekranından sistem veritabanı hakkında sorularınızı doğal dilde yöneltin. 'Kritik stok seviyesindeki malzemeleri listele' veya 'Projelerin bütçe ve durumları nedir?' gibi hızlı butonlarla doğrudan sorgu yapın."
        ];
        erpDetails = "AI Danışmanı, Logo ERP veritabanındaki tedarik süreleri (LG_FFF_DD_STLINE) ve üretim planlama tablolarını arka planda analiz ederek akıllı kararlar üretir.";
        break;
      case 'logo':
        title = "Logo ERP Fatura, Cari & İrsaliye Yönetim Kılavuzu";
        purpose = "Promek'in Logo ERP sistemindeki stok kartlarını, müşteri/satıcı cari hesaplarını, fatura listelerini ve açık sevk irsaliyelerini tek ekrandan izlemenizi ve irsaliye-fatura eşleştirmesi yapmanızı sağlar.";
        steps = [
          "Stok Kartları: Envanterdeki tüm otomasyon donanımlarının stok miktarlarını ve birim fiyatlarını inceleyin.",
          "Cari Hesaplar: Müşteri ve satıcı firmaların güncel borç, alacak, bakiye durumlarını ve ERP kredi limit sınırlarını takip edin.",
          "Fatura Listesi: Satış ve alım faturalarının resmi KDV dahil/hariç net tutarlarını, düzenleme tarihlerini ve durumlarını filtreleyin.",
          "İrsaliye Eşleştirme: Açık İrsaliyeler tablosunda sevk edilmiş ancak henüz faturalandırılmamış kayıtları bularak 'Fatura Eşleştir' işlemiyle Logo veritabanında ilişkilendirmeyi gerçekleştirin."
        ];
        erpDetails = "Bu modül doğrudan Logo SQL veritabanındaki LG_FFF_DD_INVOICE, LG_FFF_DD_CLCARD ve LG_FFF_DD_STLINE tablolarını okuyup yazar.";
        break;
      case 'quotes':
        title = "Akıllı Teklif Verme & Dijital İmza Kılavuzu";
        purpose = "Müşterilerinizin Promek web sitesi üzerinden gönderdiği teklif taleplerini incelemenizi, AI destekli marjlarla saniyeler içinde teklif PDF'i oluşturarak müşteriye göndermenizi ve dijital imza ile onay almanızı sağlar.";
        steps = [
          "Teklif Talepleri: Müşteri portalından gelen teklif taleplerini ('Bekleyen Teklif İstekleri') listesinden seçip talep edilen malzemeleri görüntüleyin.",
          "AI Kar Marjı Önerisi: Yapay zekanın stok durumuna ve güncel piyasa koşullarına göre önerdiği kâr marjını inceleyip onaylayın veya revize edin.",
          "Müşteri Simülasyonu & Dijital İmza: 'Müşteri Görünümü' sekmesinden müşterinin teklif inceleme ekranını simüle edin. Teklifi inceleyip imza alanına dijital imzasını atarak onay vermesini gözlemleyin.",
          "Siparişleştirme: Onaylanan teklif için 'Logo ERP Resmi Siparişine Dönüştür' butonunu tetikleyerek süreci Logo sipariş sistemine (SİP-2026-X) aktarın."
        ];
        erpDetails = "Müşteri teklifi onayladığında Logo ERP sisteminde otomatik olarak Satış Siparişi (SİP-2026-X) kaydı oluşturulur.";
        break;
      case 'engineering':
        title = "Mühendislik & Endüstriyel IoT / Siber Topoloji Kılavuzu";
        purpose = "EPLAN BOM dosyalarını içe aktarma, 3D pano montaj yerleşimi, PLC ve güvenlik donanım retrofit maliyet hesabı, Modbus register adresi üretimi ve sahada çalışan IoT panolarının canlı takibini yapmanızı sağlar.";
        steps = [
          "CAD BOM: EPLAN elektrik projelerinden alınan BOM listelerini içe aktararak pano ray yerleşim koordinatlarını tescil edin.",
          "3D Cabinet Configurator: DIN-Ray üzerine HMI, PLC, Safety Rölesi veya klemensleri sürükleyerek yerleştirin ve gerçek zamanlı pano boyut ve maliyetlerini hesaplayın.",
          "Retrofit & Modbus Adresleyici: Modernizasyon projeleri için anlık maliyet tahmini çıkarın; marka bazlı Modbus RTU/TCP CSV register tabloları üretin.",
          "IoT Takip & Siber Topoloji: Fabrikalarda çalışan aktif Promek panolarındaki arıza kodlarını izleyin ve Logo ERP stoklarını kontrol edin. 'Siber Topoloji' sekmesine geçiş yaparak Modbus TCP ağındaki siber tehditleri ve IDS konsol uyarılarını canlı izleyin."
        ];
        erpDetails = "IoT arıza tespitinde Logo ERP'ye anlık 'Yedek Parça Stok Sorgusu' gönderilir ve parça mevcutsa otomatik sevk irsaliyesi hazırlanır.";
        break;
      case 'reports':
        title = "Akıllı Raporlama & Yönetim Karar Destek Kılavuzu";
        purpose = "Logo ERP verilerini ve Promek otomasyon projelerinin maliyet, kârlılık ve ekip doluluk oranlarını derinlemesine analiz ederek yönetim raporları ve grafikler oluşturmanızı sağlar.";
        steps = [
          "Veri Kaynağı: Rapor oluşturmak istediğiniz veri kaynağını (Projeler, Malzemeler, Cari Kartlar veya Siparişler) seçin.",
          "Grafik Türü: Analiz etmek istediğiniz grafik türünü (Çubuk, Çizgi, Pasta, KPI) ve analiz etmek istediğiniz metriği (Tahmini Maliyet, Birim Fiyat vb.) seçin.",
          "AI Analiz Raporu: 'AI Destekli Rapor Oluştur' butonuna basarak yapay zekanın grafik altındaki kritik darboğaz ve kârlılık analiz yazısını üretmesini sağlayın.",
          "Dışa Aktarma: Hazırlanan raporu 'PDF Raporu İndir' veya 'Excel Raporu İndir' butonlarıyla dışa aktarın."
        ];
        erpDetails = "Raporlama motoru Logo Cari Hesap Ekstreleri ve Satış Faturası Hareketleri veritabanından beslenmektedir.";
        break;
      case 'settings':
        title = "Entegrasyon, Yetki & ISO 27001 Denetim Ayarları Kılavuzu";
        purpose = "Uygulamanın güvenlik yetki matrisini yönetmenizi, yeni kullanıcılar tanımlamanızı, Logo ERP veritabanı (SQL Server) bağlantı parametrelerini yapılandırmanızı ve ISO 27001 denetim kayıtlarını izlemenizi sağlar.";
        steps = [
          "Yetki Matrisi: Yönetici, Mühendis, Teknisyen ve Satın Alma rollerinin sistem fonksiyon yetki izinlerini tescil edin.",
          "SQL Server Bağlantısı: Logo ERP veritabanı IP adresi, port, kullanıcı adı parametrelerini yapılandırıp 'Bağlantıyı Test Et' testi gerçekleştirin.",
          "ISO 27001 Denetim İzi (Audit Log): 'Denetim İzi' sekmesinden sistem üzerinde kimin, hangi saatte, hangi IP adresiyle işlem yaptığını gösteren değiştirilemez denetim kayıtlarını takip edin.",
          "Sistem Günlüğü: Veri eşitleme sırasında oluşan hata ve başarılı senkronizasyon loglarını inceleyin."
        ];
        erpDetails = "Veritabanı ayarlarının doğruluğu, fatura, sipariş ve BOM senkronizasyonunun çalışması için kritik öneme sahiptir.";
        break;
      default:
        return null;
    }

    return (
      <div className="card ai-holo-card" style={{
        marginBottom: '28px', 
        border: '1px solid rgba(0, 242, 254, 0.22)', 
        background: 'linear-gradient(135deg, rgba(7, 11, 25, 0.95) 0%, rgba(30, 41, 59, 0.8) 100%)',
        boxShadow: '0 8px 32px rgba(0, 242, 254, 0.05), inset 0 0 15px rgba(0, 242, 254, 0.03)',
        backdropFilter: 'blur(12px)',
        position: 'relative',
        zIndex: 20,
        padding: '24px'
      }}>
        {/* Glowing aura strip */}
        <div style={{
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          height: '3px', 
          background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-blue), var(--accent-purple))'
        }} />
        
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            {icon}
            <h4 style={{fontSize: '16px', fontWeight: '850', color: '#ffffff', letterSpacing: '-0.3px'}}>{title}</h4>
          </div>
          <button 
            className="btn btn-secondary" 
            style={{
              padding: '6px 12px', 
              fontSize: '11.5px', 
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'var(--text-secondary)',
              cursor: 'pointer'
            }}
            onClick={() => { playSynthSound('click'); toggleGuide(tab); }}
          >
            Kılavuzu Kapat ✕
          </button>
        </div>

        <div style={{display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '28px', fontSize: '13px', lineHeight: '1.6'}}>
          <div>
            <p style={{color: '#ffffff', fontWeight: '700', marginBottom: '14px', background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '6px', borderLeft: '3px solid var(--accent-cyan)'}}>
              🎯 Modülün Amacı: <span style={{fontWeight: '400', color: 'var(--text-secondary)'}}>{purpose}</span>
            </p>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
              <span style={{fontWeight: '700', color: '#ffffff', display: 'block'}}>📋 Nasıl Kullanılır? (Adım Adım):</span>
              <ul style={{padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px'}}>
                {steps.map((step, idx) => (
                  <li key={idx} style={{display: 'flex', gap: '8px', alignItems: 'flex-start', color: 'var(--text-secondary)'}}>
                    <span style={{color: 'var(--accent-cyan)', fontWeight: 'bold', fontSize: '11px', marginTop: '2px'}}>▶</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <div style={{
            background: 'rgba(7, 11, 25, 0.4)', 
            borderRadius: '10px', 
            padding: '16px', 
            border: '1px solid rgba(0, 242, 254, 0.1)', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '12px'
          }}>
            <span style={{
              fontSize: '11px', 
              fontWeight: '800', 
              color: 'var(--accent-purple)', 
              textTransform: 'uppercase', 
              letterSpacing: '0.8px',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              paddingBottom: '6px'
            }}>
              🔌 Logo ERP Entegrasyon Detayı
            </span>
            <p style={{fontSize: '12px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5'}}>
              {erpDetails}
            </p>
            <div style={{
              marginTop: 'auto', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              fontSize: '10.5px', 
              color: 'var(--accent-green)', 
              fontFamily: 'var(--font-mono)',
              fontWeight: 'bold',
              background: 'rgba(0, 230, 118, 0.05)',
              padding: '6px 10px',
              borderRadius: '4px',
              border: '1px solid rgba(0, 230, 118, 0.1)'
            }}>
              <span className="live-pulse-ring success" style={{
                width: '6px', 
                height: '6px', 
                borderRadius: '50%', 
                background: 'var(--accent-green)', 
                marginRight: '4px',
                boxShadow: '0 0 6px var(--accent-green)'
              }} />
              ÇİFT YÖNLÜ SQL SYNC AKTİF
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="app-container">
      {/* Sidebar Section */}
      <aside className="sidebar">
        <div className="logo-container" style={{ display: 'block', padding: '0px', marginBottom: '32px' }}>
          <svg viewBox="20 0 124 64" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <defs>
              <linearGradient id="logoRingGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.2" />
                <stop offset="50%" stopColor="var(--accent-cyan)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="logoRingGradientBottom" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.2" />
                <stop offset="50%" stopColor="var(--accent-cyan)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="logoTextGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.75)" />
              </linearGradient>
              <filter id="logoGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Top Ring Arcs (Stylized sphere outline from original logo) */}
            <g>
              <path d="M 20,20 A 38,18 0 0,1 96,20" fill="none" stroke="url(#logoRingGradient)" strokeWidth="1" opacity="0.3" strokeDasharray="120" strokeDashoffset="0" className="animated-logo-ring" />
              <path d="M 32,20 A 38,18 0 0,1 108,20" fill="none" stroke="url(#logoRingGradient)" strokeWidth="1.2" opacity="0.5" strokeDasharray="120" strokeDashoffset="15" className="animated-logo-ring" />
              <path d="M 44,20 A 38,18 0 0,1 120,20" fill="none" stroke="url(#logoRingGradient)" strokeWidth="1.5" opacity="0.8" strokeDasharray="120" strokeDashoffset="30" className="animated-logo-ring" style={{ filter: 'url(#logoGlow)' }} />
              <path d="M 56,20 A 38,18 0 0,1 132,20" fill="none" stroke="url(#logoRingGradient)" strokeWidth="1.2" opacity="0.5" strokeDasharray="120" strokeDashoffset="45" className="animated-logo-ring" />
              <path d="M 68,20 A 38,18 0 0,1 144,20" fill="none" stroke="url(#logoRingGradient)" strokeWidth="1" opacity="0.3" strokeDasharray="120" strokeDashoffset="60" className="animated-logo-ring" />
            </g>

            {/* Bottom Ring Arcs */}
            <g>
              <path d="M 20,44 A 38,18 0 0,0 96,44" fill="none" stroke="url(#logoRingGradientBottom)" strokeWidth="1" opacity="0.3" strokeDasharray="120" strokeDashoffset="0" className="animated-logo-ring-reverse" />
              <path d="M 32,44 A 38,18 0 0,0 108,44" fill="none" stroke="url(#logoRingGradientBottom)" strokeWidth="1.2" opacity="0.5" strokeDasharray="120" strokeDashoffset="15" className="animated-logo-ring-reverse" />
              <path d="M 44,44 A 38,18 0 0,0 120,44" fill="none" stroke="url(#logoRingGradientBottom)" strokeWidth="1.5" opacity="0.8" strokeDasharray="120" strokeDashoffset="30" className="animated-logo-ring-reverse" style={{ filter: 'url(#logoGlow)' }} />
              <path d="M 56,44 A 38,18 0 0,0 132,44" fill="none" stroke="url(#logoRingGradientBottom)" strokeWidth="1.2" opacity="0.5" strokeDasharray="120" strokeDashoffset="45" className="animated-logo-ring-reverse" />
              <path d="M 68,44 A 38,18 0 0,0 144,44" fill="none" stroke="url(#logoRingGradientBottom)" strokeWidth="1" opacity="0.3" strokeDasharray="120" strokeDashoffset="60" className="animated-logo-ring-reverse" />
            </g>

            {/* Typography */}
            <g>
              {/* PROMEK */}
              <text x="82" y="33" fontFamily="Outfit, Inter, system-ui, sans-serif" fontWeight="900" fontSize="14.5" fontStyle="italic" letterSpacing="0.8" fill="url(#logoTextGradient)" textAnchor="middle">
                PROMEK
              </text>
              {/* OTOMASYON */}
              <text x="82" y="41" fontFamily="Outfit, Inter, system-ui, sans-serif" fontWeight="800" fontSize="5.2" letterSpacing="2.5" fill="var(--accent-cyan)" textAnchor="middle" style={{ filter: 'url(#logoGlow)' }}>
                OTOMASYON
              </text>
              {/* Tagline */}
              <text x="82" y="48" fontFamily="Outfit, Inter, system-ui, sans-serif" fontWeight="600" fontSize="3.2" letterSpacing="0.6" fill="var(--text-secondary)" textAnchor="middle" opacity="0.75">
                PROFESYONEL MEKATRONİK ÇÖZÜMLER
              </text>
            </g>
          </svg>
        </div>

        <ul className="nav-links">
          <li>
            <div 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard /> Dashboard
            </div>
          </li>
          <li>
            <div 
              className={`nav-item ${activeTab === 'costing' ? 'active' : ''}`}
              onClick={() => setActiveTab('costing')}
            >
              <Layers /> Montaj & Maliyet
            </div>
          </li>
          <li>
            <div 
              className={`nav-item ${activeTab === 'ai' ? 'active' : ''}`}
              onClick={() => setActiveTab('ai')}
            >
              <Cpu /> Yapay Zeka (AI)
            </div>
          </li>
          <li>
            <div 
              className={`nav-item ${activeTab === 'logo' ? 'active' : ''}`}
              onClick={() => setActiveTab('logo')}
            >
              <Database /> Logo ERP Modülleri
            </div>
          </li>
          <li>
            <div 
              className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
              onClick={() => setActiveTab('reports')}
            >
              <BarChart3 /> Akıllı Raporlar
            </div>
          </li>
          <li>
            <div 
              className={`nav-item ${activeTab === 'quotes' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('quotes');
                setQuoteViewMode('admin');
              }}
            >
              <Percent /> Akıllı Teklif Yönetimi
            </div>
          </li>
          <li>
            <div 
              className={`nav-item ${activeTab === 'engineering' ? 'active' : ''}`}
              onClick={() => setActiveTab('engineering')}
            >
              <Wrench /> Mühendislik & IoT
            </div>
          </li>
          <li>
            <div 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <SettingsIcon /> Sistem Ayarları
            </div>
          </li>
        </ul>

        {/* User Role Switcher (For quick testing permission levels) */}
        <div className="sidebar-profile">
          <div className="profile-avatar">{currentUserRole.substring(0,2).toUpperCase()}</div>
          <div className="profile-info">
            <span className="profile-name">Test Modu</span>
            <select 
              value={currentUserRole} 
              onChange={(e) => setCurrentUserRole(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-cyan)',
                fontWeight: '700',
                outline: 'none',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              <option value="Yönetici" style={{background: '#12121e', color: '#fff'}}>Yönetici</option>
              <option value="Mühendis" style={{background: '#12121e', color: '#fff'}}>Mühendis</option>
              <option value="Teknisyen" style={{background: '#12121e', color: '#fff'}}>Teknisyen</option>
              <option value="Satın Alma" style={{background: '#12121e', color: '#fff'}}>Satın Alma</option>
            </select>
          </div>
        </div>
      </aside>

      {/* Main Page Area */}
      <main className={`main-content ${activeAlarmGlow && alarms.some(a => a.type === 'critical') ? 'alarm-active-glow' : ''}`}>
        
        {/* Global SCADA Alarm Band */}
        {alarms.length > 0 && (
          <div style={{
            background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.12) 0%, rgba(239, 68, 68, 0.03) 100%)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            borderRadius: '10px',
            padding: '10px 16px',
            marginBottom: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            position: 'relative',
            overflow: 'hidden',
            animation: 'soft-float 5s ease-in-out infinite alternate',
            zIndex: 30
          }}>
            {/* Red accent line */}
            <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '4px', background: 'var(--accent-danger)' }} />
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
              <span className="live-pulse-ring danger" style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-danger)', flexShrink: 0 }} />
              <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--accent-danger)', textTransform: 'uppercase', letterSpacing: '0.8px', flexShrink: 0 }}>
                SİSTEM ALARMI:
              </span>
              <div style={{ fontSize: '13px', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                <strong style={{ color: '#fff' }}>{alarms[0].msg}</strong> <span style={{ color: 'var(--text-secondary)', marginLeft: '8px' }}>— {alarms[0].details}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{alarms[0].time}</span>
              <button 
                onClick={() => {
                  playSynthSound('click');
                  setAlarms(alarms.slice(1));
                }}
                className="btn btn-secondary" 
                style={{ padding: '2px 8px', fontSize: '11px', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.05)', color: 'var(--accent-danger)' }}
              >
                Giderildi ✕
              </button>
            </div>
          </div>
        )}
        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && hasPermission('dashboard:view') && (
          <section>
            <div className="content-header">
              <div className="header-title-section">
                <h1>Operasyon & Akıllı Karar Paneli</h1>
                <p>Promek Otomasyon için gerçek zamanlı analiz verileri ve sistem verimliliği.</p>
              </div>
              <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                <button 
                  className="btn btn-secondary" 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderColor: showGuides['dashboard'] ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                    boxShadow: showGuides['dashboard'] ? 'var(--glow-cyan)' : 'none',
                    background: showGuides['dashboard'] ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.03)'
                  }}
                  onClick={() => toggleGuide('dashboard')}
                >
                  <Info size={16} className={showGuides['dashboard'] ? 'text-cyan' : ''} />
                  Kılavuz & Nasıl Çalışır?
                </button>
                <span className="badge badge-info" style={{fontSize: '13px', padding: '8px 16px'}}>
                  <span className="laser-scanner" style={{width: '6px', height: '6px', borderRadius: '50%', display: 'inline-block', marginRight: '6px', background: 'var(--accent-cyan)'}}></span>
                  Logo ERP Bağlantısı: Aktif
                </span>
              </div>
            </div>

            {renderModuleGuide('dashboard')}

            {/* KPI Cards Row */}
            <div className="grid-cols-4">
              <div className="card kpi-card">
                <div className="kpi-header">
                  <span>Aktif Projeler</span>
                  <div className="kpi-icon-wrapper"><Layers /></div>
                </div>
                <div className="kpi-value">{projects.length} Proje</div>
                <div className="kpi-trend up">
                  <TrendingUp size={14} /> +12% Bu Ay
                </div>
              </div>

              <div className="card kpi-card">
                <div className="kpi-header">
                  <span>Tahmini Maliyet Hacmi</span>
                  <div className="kpi-icon-wrapper"><DollarSign /></div>
                </div>
                <div className="kpi-value">
                  {projects.reduce((acc, p) => acc + p.estimatedCost, 0).toLocaleString()} EUR
                </div>
                <div className="kpi-trend up">
                  <TrendingUp size={14} /> Logo Entegrasyonlu
                </div>
              </div>

              <div className="card kpi-card">
                <div className="kpi-header">
                  <span>Ekip Doluluk Oranı</span>
                  <div className="kpi-icon-wrapper"><UsersIcon /></div>
                </div>
                <div className="kpi-value">84%</div>
                <div className="kpi-trend down">
                  <Clock size={14} /> Darboğaz Riski
                </div>
              </div>

              <div className="card kpi-card pulse-border-warning">
                <div className="kpi-header">
                  <span>AI Kritik Uyarılar</span>
                  <div className="kpi-icon-wrapper" style={{color: 'var(--accent-warning)'}}><AlertTriangle /></div>
                </div>
                <div className="kpi-value" style={{color: 'var(--accent-warning)'}}>
                  {aiInsights.filter(i => i.status === 'beklemede').length} Kritik
                </div>
                <div className="kpi-trend" style={{color: 'var(--accent-warning)'}}>
                  Harekete geçmek için tıklayın
                </div>
              </div>
            </div>

            {/* SCADA Telemetry & Control Engine Section */}
            <div className="grid-cols-3" style={{marginBottom: '32px'}}>
              {/* Majestic Cybernetic SCADA Engine (2 cols) */}
              <div className="card active-scan-container" style={{gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid rgba(0, 242, 254, 0.2)'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10}}>
                  <div>
                    <h3 style={{fontSize: '18px', fontWeight: '800', background: 'linear-gradient(135deg, #fff, var(--accent-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: '8px'}}>
                      <Activity size={20} style={{color: 'var(--accent-cyan)', animation: 'pulse 2s infinite'}} />
                      SCADA Fabrika Akış & OEE Telemetri Simülatörü
                    </h3>
                    <p style={{fontSize: '12px', color: 'var(--text-secondary)'}}>
                      Gerçek zamanlı OEE göstergeleri, konveyör hattı animasyonu ve interaktif Acil Stop kontrolü.
                    </p>
                  </div>
                  <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                    <span className={`badge ${scadaEstopTriggered ? 'badge-danger' : scadaStatus === 'TURBO' ? 'badge-danger' : scadaStatus === 'BOOST' ? 'badge-warning' : 'badge-success'}`} style={{fontSize: '11px'}}>
                      {scadaEstopTriggered ? 'ACİL STOP: BLOKE' : `Sistem Durumu: ${scadaStatus}`}
                    </span>
                  </div>
                </div>

                <div style={{display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px', flexGrow: 1, zIndex: 10}}>
                  {/* Left: Interactive Factory Conveyor & Gears SVG */}
                  <div style={{background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.03)', position: 'relative', overflow: 'hidden'}}>
                    
                    {/* Glowing Tech grid background */}
                    <div style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(circle, rgba(0, 242, 254, 0.03) 0%, transparent 80%), linear-gradient(rgba(255,255,255,0.01) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.01) 1px, transparent 1px)', backgroundSize: '100% 100%, 20px 20px, 20px 20px', pointerEvents: 'none'}} />
                    
                    {/* Conveyor SCADA Canvas / SVG */}
                    <svg viewBox="0 0 460 160" style={{width: '100%', height: '100%', maxHeight: '150px'}}>
                      {/* Conveyor track */}
                      <rect x="10" y="85" width="440" height="15" rx="7.5" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                      
                      {/* Conveyor rollers */}
                      {[25, 65, 105, 145, 185, 225, 265, 305, 345, 385, 425].map((cx, idx) => (
                        <circle 
                          key={idx} 
                          cx={cx} 
                          cy="92.5" 
                          r="5" 
                          fill="none" 
                          stroke="rgba(0, 242, 254, 0.3)" 
                          strokeWidth="1.5"
                          style={{
                            transformOrigin: `${cx}px 92.5px`,
                            animation: oeeActive && !scadaEstopTriggered ? `spin-clockwise ${60/transmissionSpeed}s linear infinite` : 'none'
                          }}
                        />
                      ))}

                      {/* Moving Panels on the conveyor belt */}
                      {conveyorItems.map(item => (
                        <g key={item.id} transform={`translate(${item.x}, 45)`}>
                          {/* Electrical panel cabinet representation */}
                          <rect x="0" y="0" width="35" height="35" rx="4" fill="rgba(0, 114, 255, 0.2)" stroke={scadaEstopTriggered ? "rgba(239, 68, 68, 0.8)" : "var(--accent-blue)"} strokeWidth="1.5" />
                          {/* Inner wiring / details inside panel */}
                          <line x1="5" y1="10" x2="30" y2="10" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                          <line x1="10" y1="18" x2="25" y2="18" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                          <circle cx="17.5" cy="27" r="3" fill={scadaEstopTriggered ? "var(--accent-red)" : "var(--accent-green)"} />
                        </g>
                      ))}

                      {/* Sensor Gate at x = 200 */}
                      <g transform="translate(200, 30)">
                        {/* Physical sensor bracket */}
                        <rect x="0" y="0" width="6" height="55" fill="rgba(255,255,255,0.1)" />
                        {/* Glowing laser emitter */}
                        <circle cx="3" cy="10" r="3" fill="var(--accent-cyan)" />
                        {/* Infrared laser beam */}
                        <line x1="3" y1="10" x2="3" y2="55" stroke="rgba(0, 242, 254, 0.3)" strokeWidth="1" strokeDasharray="3,3" />
                        {/* Trigger sensor status dot */}
                        <circle 
                          cx="3" 
                          cy="30" 
                          r="4" 
                          fill={
                            scadaEstopTriggered ? "var(--accent-red)" :
                            conveyorItems.some(item => Math.abs(item.x - 200) < 15) ? "var(--accent-green)" : "rgba(255,255,255,0.05)"
                          }
                        />
                      </g>

                      {/* Rotating ventilation cooling fan */}
                      <g transform="translate(420, 35)">
                        <circle cx="0" cy="0" r="18" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                        <g style={{
                          transformOrigin: '0px 0px',
                          animation: oeeActive && !scadaEstopTriggered ? `spin-clockwise ${60/transmissionSpeed}s linear infinite` : 'none'
                        }}>
                          {/* 4 Fan blades */}
                          <path d="M 0 0 L -4 -16 A 6 6 0 0 1 4 -16 Z" fill="rgba(0, 242, 254, 0.4)" />
                          <path d="M 0 0 L 16 -4 A 6 6 0 0 1 16 4 Z" fill="rgba(0, 242, 254, 0.4)" />
                          <path d="M 0 0 L 4 16 A 6 6 0 0 1 -4 16 Z" fill="rgba(0, 242, 254, 0.4)" />
                          <path d="M 0 0 L -16 4 A 6 6 0 0 1 -16 -4 Z" fill="rgba(0, 242, 254, 0.4)" />
                        </g>
                        <circle cx="0" cy="0" r="3" fill="#fff" />
                      </g>
                    </svg>

                    {/* Telemetry info row */}
                    <div style={{width: '100%', display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)', marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.02)', paddingTop: '8px'}}>
                      <span>KONVEYÖR: {scadaEstopTriggered ? 'BLOKE' : (oeeActive ? 'AKTİF (HIZLI)' : 'PAUSE')}</span>
                      <span>SÜRÜCÜ: {scadaFrequency.toFixed(1)} Hz</span>
                      <span>DEVİR: {transmissionSpeed} RPM</span>
                    </div>
                  </div>

                  {/* Right: OEE Gauges & Control Panel */}
                  <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px'}}>
                    
                    {/* Live OEE Bars */}
                    <div style={{background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '12px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px'}}>
                      <span style={{fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: '700'}}>ÜRETİM HATTI OEE ORANLARI</span>
                      
                      {/* OEE 1: Availability */}
                      <div>
                        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px'}}>
                          <span>Kullanılabilirlik</span>
                          <span style={{color: 'var(--accent-cyan)', fontWeight: '600'}}>{scadaEstopTriggered ? '0.0' : oeeAvailability}%</span>
                        </div>
                        <div style={{height: '5px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden'}}>
                          <div style={{width: scadaEstopTriggered ? '0%' : `${oeeAvailability}%`, height: '100%', background: 'var(--accent-cyan)', transition: 'width 0.5s ease'}} />
                        </div>
                      </div>

                      {/* OEE 2: Performance */}
                      <div>
                        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px'}}>
                          <span>Performans</span>
                          <span style={{color: 'var(--accent-blue)', fontWeight: '600'}}>{scadaEstopTriggered ? '0.0' : oeePerformance}%</span>
                        </div>
                        <div style={{height: '5px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden'}}>
                          <div style={{width: scadaEstopTriggered ? '0%' : `${oeePerformance}%`, height: '100%', background: 'var(--accent-blue)', transition: 'width 0.5s ease'}} />
                        </div>
                      </div>

                      {/* OEE 3: Quality */}
                      <div>
                        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px'}}>
                          <span>Kalite Oranı</span>
                          <span style={{color: 'var(--accent-purple)', fontWeight: '600'}}>{scadaEstopTriggered ? '0.0' : oeeQuality}%</span>
                        </div>
                        <div style={{height: '5px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden'}}>
                          <div style={{width: scadaEstopTriggered ? '0%' : `${oeeQuality}%`, height: '100%', background: 'var(--accent-purple)', transition: 'width 0.5s ease'}} />
                        </div>
                      </div>
                    </div>

                    {/* SCADA Interactive Speed Slider & E-Stop */}
                    <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                      <div>
                        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '4px', fontFamily: 'var(--font-mono)'}}>
                          <span>Frekans (PLC)</span>
                          <span style={{color: 'var(--accent-cyan)'}}>{scadaFrequency} Hz</span>
                        </div>
                        <input 
                          type="range" 
                          min="10" 
                          max="120" 
                          step="1"
                          disabled={scadaEstopTriggered}
                          value={scadaFrequency}
                          onChange={(e) => {
                            const hz = parseInt(e.target.value);
                            setScadaFrequency(hz);
                            const rpm = Math.round(hz * 1.2);
                            setTransmissionSpeed(rpm);
                            if (hz > 90) setScadaStatus('TURBO');
                            else if (hz > 65) setScadaStatus('BOOST');
                            else if (hz < 30) setScadaStatus('MAINTENANCE');
                            else setScadaStatus('NORMAL');
                          }}
                          style={{
                            width: '100%', 
                            accentColor: 'var(--accent-cyan)', 
                            background: 'rgba(255,255,255,0.05)',
                            height: '5px',
                            borderRadius: '3.5px',
                            cursor: scadaEstopTriggered ? 'not-allowed' : 'pointer'
                          }}
                        />
                      </div>

                      {/* Control buttons */}
                      <div style={{display: 'flex', gap: '8px', marginTop: '4px'}}>
                        {!scadaEstopTriggered ? (
                          <button 
                            className="btn" 
                            style={{
                              flex: 1.2, 
                              background: 'rgba(239, 68, 68, 0.15)', 
                              border: '1px solid var(--accent-red)',
                              color: 'var(--accent-red)',
                              padding: '8px', 
                              fontSize: '11.5px', 
                              fontWeight: '800',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              cursor: 'pointer'
                            }}
                            onClick={() => {
                              playSynthSound('error');
                              setScadaEstopTriggered(true);
                              setOeeActive(false);
                              // Inject E-Stop alarm
                              setAlarms(prev => [
                                {
                                  id: 999,
                                  type: 'critical',
                                  msg: 'ACİL DURDURMA TETİKLENDİ: SCADA Konveyör Hattı E-Stop Aktif!',
                                  details: 'Fabrika sahasında güvenlik kilidi manuel açıldı. PLC bloke kaldı.',
                                  time: new Date().toLocaleTimeString().substring(0, 5)
                                },
                                ...prev
                              ]);
                              // Record in Audit Log
                              setAuditLogs(prev => [
                                { time: new Date().toLocaleTimeString(), user: 'Ahmet Yılmaz', role: 'Yönetici', action: 'SCADA Konveyör E-Stop Butonu Tetiklendi', ip: '192.168.1.45', status: 'Kritik Alarm' },
                                ...prev
                              ]);
                            }}
                          >
                            <ShieldAlert size={14} /> ACİL STOP TEST
                          </button>
                        ) : (
                          <button 
                            className="btn" 
                            style={{
                              flex: 1.2, 
                              background: 'rgba(16, 185, 129, 0.15)', 
                              border: '1px solid var(--accent-green)',
                              color: 'var(--accent-green)',
                              padding: '8px', 
                              fontSize: '11.5px', 
                              fontWeight: '800',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              cursor: 'pointer'
                            }}
                            onClick={() => {
                              playSynthSound('success');
                              setScadaEstopTriggered(false);
                              setOeeActive(true);
                              // Remove E-Stop alarm
                              setAlarms(prev => prev.filter(a => a.id !== 999));
                              // Record in Audit Log
                              setAuditLogs(prev => [
                                { time: new Date().toLocaleTimeString(), user: 'Ahmet Yılmaz', role: 'Yönetici', action: 'SCADA E-Stop Devresi Resetlendi', ip: '192.168.1.45', status: 'Başarılı' },
                                ...prev
                              ]);
                            }}
                          >
                            <CheckCircle size={14} /> RESET HATTINI AÇ
                          </button>
                        )}
                        
                        <button 
                          className="btn btn-secondary" 
                          style={{
                            flex: 0.8, 
                            padding: '8px', 
                            fontSize: '11.5px',
                            borderRadius: '6px'
                          }}
                          onClick={() => {
                            playSynthSound('click');
                            setOeeActive(!oeeActive);
                          }}
                          disabled={scadaEstopTriggered}
                        >
                          {oeeActive ? 'Duraklat' : 'Başlat'}
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              {/* Logo ERP Sync stream gateway (1 col) */}
              <div className="card stream-flow-card" style={{display: 'flex', flexDirection: 'column', gap: '12px', border: '1px solid rgba(127, 0, 255, 0.2)'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <h4 style={{fontSize: '14px', fontWeight: '700', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px'}}>
                    <RefreshCw size={14} className="text-purple" style={{animation: 'spin-clockwise 6s linear infinite'}} />
                    Logo ERP Sync Gateway
                  </h4>
                  <span style={{fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--accent-green)'}}>ONLINE</span>
                </div>
                
                {/* Visual Gateway Sync Flow */}
                <div style={{height: '40px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', position: 'relative', overflow: 'hidden'}}>
                  <div style={{fontSize: '11px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', zIndex: 10}}>LKS_DB</div>
                  {/* Glowing pipeline line */}
                  <div style={{flexGrow: 1, height: '2px', background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-purple))', margin: '0 12px', position: 'relative', overflow: 'hidden'}}>
                    <div style={{position: 'absolute', width: '8px', height: '8px', borderRadius: '50%', background: '#fff', boxShadow: '0 0 10px #fff', top: '-3px', animation: 'flow-dot 2s linear infinite'}} />
                  </div>
                  <div style={{fontSize: '11px', color: 'var(--accent-purple)', fontFamily: 'var(--font-mono)', zIndex: 10}}>PROMEK_ERP</div>
                </div>

                {/* Simulated Sync Transactions */}
                <div style={{flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '100px', fontSize: '10.5px', fontFamily: 'var(--font-mono)', paddingRight: '4px'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '4px'}}>
                    <span style={{color: 'var(--accent-green)'}}>[OK]</span>
                    <span>TAL-2026-042 Aktarıldı</span>
                    <span style={{color: 'var(--text-muted)'}}>12:01</span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '4px'}}>
                    <span style={{color: 'var(--accent-green)'}}>[OK]</span>
                    <span>IRS-2026-018 Kaydedildi</span>
                    <span style={{color: 'var(--text-muted)'}}>11:58</span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '4px'}}>
                    <span style={{color: 'var(--accent-green)'}}>[OK]</span>
                    <span>FAT-2026-104 Eşleştirildi</span>
                    <span style={{color: 'var(--text-muted)'}}>11:45</span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)'}}>
                    <span style={{color: 'var(--accent-green)'}}>[OK]</span>
                    <span>BOM-PARSER Analiz Başarılı</span>
                    <span style={{color: 'var(--text-muted)'}}>11:32</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts and Visuals Section */}
            <div className="grid-cols-3">
              {/* Custom SVG Animate Bar Chart: Target vs Actual Costs */}
              <div className="card" style={{gridColumn: 'span 2'}}>
                <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px'}}>Proje Maliyet Karşılaştırması (Hedeflenen vs Gerçekleşen)</h3>
                <div className="chart-container">
                  {projects.map((proj) => {
                    const maxCost = 20000;
                    const targetHeight = (proj.estimatedCost / maxCost) * 100;
                    const actualHeight = (proj.actualCost / maxCost) * 100;
                    return (
                      <div key={proj.id} style={{display: 'flex', gap: '8px', alignItems: 'flex-end', height: '220px'}}>
                        <div className="chart-bar-wrapper">
                          <div className="chart-bar" style={{height: `${targetHeight}%`, background: 'rgba(0, 242, 254, 0.4)'}}>
                            <div className="chart-tooltip">Hedef: {proj.estimatedCost} EUR</div>
                          </div>
                          <div className="chart-bar" style={{height: `${actualHeight}%`, background: 'var(--accent-blue)'}}>
                            <div className="chart-tooltip">Gerçek: {proj.actualCost} EUR</div>
                          </div>
                          <span className="chart-label" style={{width: '70px', textAlign: 'center', fontSize: '10px'}}>{proj.name.substring(0, 15)}...</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Brand Distribution Panel */}
              <div className="card">
                <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px'}}>Pano İmalatında Kullanım Yoğunluğu</h3>
                <div style={{display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px'}}>
                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px'}}>
                      <span>Beijer (HMI & PLC)</span>
                      <span style={{fontWeight: '700'}}>42%</span>
                    </div>
                    <div style={{height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden'}}>
                      <div style={{width: '42%', height: '100%', background: 'var(--accent-cyan)', boxShadow: 'var(--glow-cyan)'}}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px'}}>
                      <span>Pilz (Emniyet)</span>
                      <span style={{fontWeight: '700'}}>28%</span>
                    </div>
                    <div style={{height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden'}}>
                      <div style={{width: '28%', height: '100%', background: 'var(--accent-blue)'}}></div>
                    </div>
                  </div>

                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px'}}>
                      <span>Phoenix Contact</span>
                      <span style={{fontWeight: '700'}}>18%</span>
                    </div>
                    <div style={{height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden'}}>
                      <div style={{width: '18%', height: '100%', background: 'var(--accent-purple)'}}></div>
                    </div>
                  </div>

                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px'}}>
                      <span>Diğer</span>
                      <span style={{fontWeight: '700'}}>12%</span>
                    </div>
                    <div style={{height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden'}}>
                      <div style={{width: '12%', height: '100%', background: 'var(--text-muted)'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Project List Grid */}
            <div className="card">
              <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '16px'}}>Tüm Aktif Projeler & Logo Durumu</h3>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Proje Adı</th>
                      <th>Müşteri</th>
                      <th>Durum</th>
                      <th>Tahmini Maliyet</th>
                      <th>Gerçekleşen Maliyet</th>
                      <th>Kar Marjı</th>
                      <th>Detay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((proj) => (
                      <tr key={proj.id}>
                        <td style={{fontWeight: '600'}}>{proj.name}</td>
                        <td>{proj.client}</td>
                        <td>
                          <span className={`badge ${
                            proj.status === 'Tasarım' ? 'badge-info' : 
                            proj.status === 'Montaj' ? 'badge-warning' : 
                            proj.status === 'Yazılım' ? 'badge-success' : 
                            proj.status === 'Test' ? 'badge-danger' : 
                            'badge-success'
                          }`}>
                            {proj.status}
                          </span>
                        </td>
                        <td>{proj.estimatedCost.toLocaleString()} EUR</td>
                        <td style={{color: proj.actualCost > proj.estimatedCost ? 'var(--accent-red)' : 'var(--text-primary)'}}>
                          {proj.actualCost.toLocaleString()} EUR
                        </td>
                        <td>%{proj.markup}</td>
                        <td>
                          <button 
                            className="btn btn-secondary" 
                            style={{padding: '4px 10px', fontSize: '12px'}}
                            onClick={() => {
                              setSelectedProjectForCosting(proj.id);
                              setActiveTab('costing');
                            }}
                          >
                            <Eye size={12} style={{marginRight: '4px'}} /> İncele
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: ASSEMBLY & COST CALCULATOR */}
        {activeTab === 'costing' && (
          <section>
            <div className="content-header">
              <div className="header-title-section">
                <h1>Montaj & Akıllı Maliyet Analizi</h1>
                <p>Teknik resim döküman taraması yapın, montaj parçalarını yapay zeka ile eşleştirin ve teklif çıkarın.</p>
              </div>
              <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                <button 
                  className="btn btn-secondary" 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderColor: showGuides['costing'] ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                    boxShadow: showGuides['costing'] ? 'var(--glow-cyan)' : 'none',
                    background: showGuides['costing'] ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.03)'
                  }}
                  onClick={() => toggleGuide('costing')}
                >
                  <Info size={16} className={showGuides['costing'] ? 'text-cyan' : ''} />
                  Kılavuz & Nasıl Çalışır?
                </button>
              </div>
            </div>

            {renderModuleGuide('costing')}

            <div className="grid-cols-3">
              {/* Technical Drawing Scanner Module */}
              <div className="card" style={{gridColumn: 'span 2'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                  <h3 style={{fontSize: '18px', fontWeight: '700'}}>Akıllı CAD / Teknik Şema Analizörü</h3>
                  <select 
                    value={selectedProjectForCosting} 
                    onChange={(e) => {
                      setSelectedProjectForCosting(e.target.value);
                      // Set dummy BOM for that project
                      if(e.target.value === 'p1') {
                        setBomItems([
                          { materialId: 'm4', qty: 2, aiFeedback: 'Çift servo motor yerleşimi şemayla uyumlu.', isApproved: true },
                          { materialId: 'm3', qty: 300, aiFeedback: 'Phoenix klemensler dağıtılmış I/O için optimize edildi.', isApproved: true }
                        ]);
                      } else if(e.target.value === 'p2') {
                        setBomItems([
                          { materialId: 'm5', qty: 1, aiFeedback: 'Fatek PLC ana modül montaj şeması onaylı.', isApproved: true },
                          { materialId: 'm6', qty: 3, aiFeedback: 'Acil durdurma buton adedi yerleşime uygun.', isApproved: true }
                        ]);
                      } else {
                        setBomItems([
                          { materialId: 'm1', qty: 1, aiFeedback: 'Beijer HMI kullanımı onaylandı.', isApproved: true },
                          { materialId: 'm2', qty: 2, aiFeedback: 'Kritik uyarı: Pilz safety rölesi stok seviyesi kritik (2 adet kaldı).', isApproved: false },
                          { materialId: 'm3', qty: 150, aiFeedback: 'Phoenix klemensler pano tasarımı için uygun.', isApproved: true }
                        ]);
                      }
                    }}
                    className="form-control"
                    style={{width: '240px', padding: '6px 12px'}}
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id} style={{background: '#12121e'}}>{p.name}</option>
                    ))}
                  </select>
                </div>

                {/* Simulated drawing visualizer */}
                <div className="drawing-mockup" style={{ position: 'relative', overflow: 'hidden', height: '240px', background: 'rgba(0, 10, 20, 0.6)', border: '1px solid rgba(0, 242, 254, 0.15)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {/* Cyber grid background */}
                  <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(0, 242, 254, 0.08) 1px, transparent 1px)', backgroundSize: '16px 16px', opacity: 0.7 }} />
                  
                  {/* Corner sights */}
                  <div style={{ position: 'absolute', top: '12px', left: '12px', width: '12px', height: '12px', borderLeft: '2px solid var(--accent-cyan)', borderTop: '2px solid var(--accent-cyan)' }} />
                  <div style={{ position: 'absolute', top: '12px', right: '12px', width: '12px', height: '12px', borderRight: '2px solid var(--accent-cyan)', borderTop: '2px solid var(--accent-cyan)' }} />
                  <div style={{ position: 'absolute', bottom: '12px', left: '12px', width: '12px', height: '12px', borderLeft: '2px solid var(--accent-cyan)', borderBottom: '2px solid var(--accent-cyan)' }} />
                  <div style={{ position: 'absolute', bottom: '12px', right: '12px', width: '12px', height: '12px', borderRight: '2px solid var(--accent-cyan)', borderBottom: '2px solid var(--accent-cyan)' }} />

                  {/* Blueprint lines / schematics mock */}
                  <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: 0.25 }}>
                    <path d="M10,80 L290,80 M10,160 L290,160 M80,10 L80,230 M200,10 L200,230" stroke="rgba(0,242,254,0.3)" strokeWidth="1" />
                    {/* PLC icon shape */}
                    <rect x="140" y="30" width="40" height="60" fill="none" stroke="var(--accent-cyan)" strokeWidth="1.5" />
                    <line x1="140" y1="50" x2="180" y2="50" stroke="var(--accent-cyan)" />
                    <line x1="140" y1="70" x2="180" y2="70" stroke="var(--accent-cyan)" />
                    {/* HMI icon shape */}
                    <rect x="30" y="40" width="60" height="40" rx="3" fill="none" stroke="var(--accent-cyan)" strokeWidth="1.5" />
                    <rect x="36" y="44" width="48" height="32" fill="none" stroke="var(--accent-cyan)" strokeWidth="0.8" />
                    {/* Terminal blocks */}
                    <rect x="30" y="140" width="80" height="20" fill="none" stroke="var(--accent-cyan)" strokeWidth="1.5" strokeDasharray="3,3" />
                    {/* Servo icon */}
                    <circle cx="210" cy="130" r="20" fill="none" stroke="var(--accent-cyan)" strokeWidth="1.5" />
                    <rect x="200" y="145" width="20" height="15" fill="none" stroke="var(--accent-cyan)" strokeWidth="1.5" />
                  </svg>

                  {/* Active OCR Flashing Bounding Boxes */}
                  {isScanning && (
                    <>
                      {scannedItemsList.includes('m1') && (
                        <div style={{ position: 'absolute', left: '26px', top: '36px', width: '68px', height: '48px', border: '2px solid var(--accent-cyan)', background: 'rgba(0,242,254,0.1)', animation: 'pulse-ring 1s infinite alternate', zIndex: 10 }}>
                          <span style={{ position: 'absolute', top: '-14px', left: 0, fontSize: '8px', color: 'var(--accent-cyan)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', background: '#0c0c14', padding: '0 4px', border: '1px solid var(--accent-cyan)' }}>
                            BEIJER_HMI [OK]
                          </span>
                        </div>
                      )}
                      {scannedItemsList.includes('m2') && (
                        <div style={{ position: 'absolute', left: '136px', top: '26px', width: '48px', height: '68px', border: '2px solid var(--accent-purple)', background: 'rgba(127,0,255,0.1)', animation: 'pulse-ring 1s infinite alternate', zIndex: 10 }}>
                          <span style={{ position: 'absolute', top: '-14px', left: 0, fontSize: '8px', color: 'var(--accent-purple)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', background: '#0c0c14', padding: '0 4px', border: '1px solid var(--accent-purple)' }}>
                            PILZ_SAFETY [OK]
                          </span>
                        </div>
                      )}
                      {scannedItemsList.includes('m3') && (
                        <div style={{ position: 'absolute', left: '26px', top: '136px', width: '88px', height: '28px', border: '2px solid var(--accent-cyan)', background: 'rgba(0,242,254,0.1)', animation: 'pulse-ring 1s infinite alternate', zIndex: 10 }}>
                          <span style={{ position: 'absolute', top: '-14px', left: 0, fontSize: '8px', color: 'var(--accent-cyan)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', background: '#0c0c14', padding: '0 4px', border: '1px solid var(--accent-cyan)' }}>
                            PHOENIX_TERM [OK]
                          </span>
                        </div>
                      )}
                      {scannedItemsList.includes('m4') && (
                        <div style={{ position: 'absolute', left: '180px', top: '100px', width: '60px', height: '65px', border: '2px solid var(--accent-green)', background: 'rgba(16,185,129,0.1)', animation: 'pulse-ring 1s infinite alternate', zIndex: 10 }}>
                          <span style={{ position: 'absolute', top: '-14px', left: 0, fontSize: '8px', color: 'var(--accent-green)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', background: '#0c0c14', padding: '0 4px', border: '1px solid var(--accent-green)' }}>
                            VEICHI_DRV [OK]
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  <div className="drawing-lines" style={{ opacity: isScanning ? 1 : 0 }}></div>
                  {isScanning && <div className="laser-scanner" style={{ background: 'linear-gradient(to bottom, transparent 95%, var(--accent-cyan) 95%)' }}></div>}
                  
                  {/* Schematic Drawing Layout info text (shown when idle) */}
                  {!isScanning && (
                    <div style={{ zIndex: '5', textAlign: 'center' }}>
                      <FileText size={42} style={{ color: 'var(--accent-cyan)', marginBottom: '8px', animation: 'soft-float 3s ease-in-out infinite' }} />
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent-cyan)', margin: '0 0 4px 0' }}>
                        {currentProjectObj?.docName || 'dwg_schematic_main.dwg'}
                      </p>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>
                        EPLAN IEC • 300 DPI • Eşleşmeye Hazır
                      </p>
                    </div>
                  )}
                  
                  {isScanning && (
                    <div style={{ position: 'absolute', bottom: '16px', zIndex: '10', background: 'rgba(12,12,20,0.9)', padding: '8px 16px', borderRadius: '20px', border: '1px solid var(--accent-cyan)', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-cyan)', fontWeight: '700' }}>
                        Tarama İlerlemesi: {scanProgress}%
                      </span>
                      <span style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                        {currentScanningItem}
                      </span>
                    </div>
                  )}
                </div>

                <div style={{display: 'flex', gap: '12px', marginBottom: '24px'}}>
                  <button 
                    className="btn btn-primary" 
                    onClick={startDrawingScan}
                    disabled={isScanning || !hasPermission('project:edit')}
                  >
                    <RefreshCw size={16} /> Şemayı Tara ve Parçaları Eşleştir
                  </button>
                  <span style={{alignSelf: 'center', fontSize: '12px', color: 'var(--text-secondary)'}}>
                    * AI taraması, EPLAN elektrik şemasındaki parça numaralarını Logo ERP stok kartlarıyla otomatik eşleştirir.
                  </span>
                </div>

                {/* BOM list builder */}
                <div style={{marginTop: '32px'}}>
                  <h4 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px'}}>Tasarım Malzeme Listesi (BOM)</h4>
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Marka/Parça No</th>
                          <th>Malzeme Adı</th>
                          <th>Adet</th>
                          <th>Birim Fiyat</th>
                          <th>Toplam Fiyat</th>
                          <th>AI Uyum Durumu & Geri Bildirim</th>
                          <th>İşlem</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bomItems.map((item, idx) => {
                          const mat = materialsCatalog.find(m => m.id === item.materialId);
                          if (!mat) return null;
                          return (
                            <tr key={idx} className={item.isApproved ? '' : 'pulse-border-warning'}>
                              <td style={{fontWeight: '700'}}>
                                <span className="badge badge-info" style={{marginRight: '6px'}}>{mat.brand}</span>
                                {mat.partNumber}
                              </td>
                              <td style={{fontSize: '13px'}}>{mat.name}</td>
                              <td>
                                <input 
                                  type="number" 
                                  value={item.qty} 
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value) || 1;
                                    setBomItems(bomItems.map((b, i) => i === idx ? { ...b, qty: val } : b));
                                  }}
                                  style={{width: '60px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', color: '#fff', padding: '4px', borderRadius: '4px', textAlign: 'center'}}
                                />
                              </td>
                              <td>{mat.unitPrice} EUR</td>
                              <td style={{fontWeight: '600'}}>{(mat.unitPrice * item.qty).toLocaleString()} EUR</td>
                              <td>
                                <div style={{display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: item.isApproved ? 'var(--text-secondary)' : 'var(--accent-warning)'}}>
                                  {item.isApproved ? <CheckCircle size={14} style={{color: 'var(--accent-green)'}} /> : <AlertTriangle size={14} />}
                                  <span>{item.aiFeedback}</span>
                                </div>
                              </td>
                              <td>
                                <button 
                                  className="btn btn-secondary" 
                                  style={{padding: '4px 8px', borderColor: 'transparent'}}
                                  onClick={() => setBomItems(bomItems.filter((_, i) => i !== idx))}
                                >
                                  <Trash2 size={14} style={{color: 'var(--accent-red)'}} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Costing Summary & AI Alternatives */}
              <div style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
                {/* Cost Calculation Summary */}
                <div className="card">
                  <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '20px'}}>Maliyet & Teklif Hesaplama</h3>
                  
                  <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '14px'}}>
                      <span style={{color: 'var(--text-secondary)'}}>Toplam Malzeme Maliyeti:</span>
                      <span style={{fontWeight: '700'}}>{totalCost.toLocaleString()} EUR</span>
                    </div>

                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '14px', alignItems: 'center'}}>
                      <span style={{color: 'var(--text-secondary)'}}>Kar Marjı Oranı (%):</span>
                      <input 
                        type="number" 
                        value={currentProjectObj?.markup || 20}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          setProjects(projects.map(p => p.id === selectedProjectForCosting ? { ...p, markup: val } : p));
                        }}
                        className="form-control"
                        style={{width: '70px', padding: '4px 8px', textAlign: 'center'}}
                        disabled={!hasPermission('cost:edit')}
                      />
                    </div>

                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '14px'}}>
                      <span style={{color: 'var(--text-secondary)'}}>Eklenen Kar Tutarı:</span>
                      <span style={{fontWeight: '700', color: 'var(--accent-green)'}}>{markupAmount.toLocaleString()} EUR</span>
                    </div>

                    <div style={{borderBottom: '1px solid var(--border-color)', margin: '8px 0'}}></div>

                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '800'}}>
                      <span>Nihai Teklif Bedeli:</span>
                      <span style={{color: 'var(--accent-cyan)', textShadow: 'var(--glow-cyan)'}}>{grandTotal.toLocaleString()} EUR</span>
                    </div>

                    <div style={{borderBottom: '1px solid var(--border-color)', margin: '12px 0'}}></div>

                    {/* LME Live Metal Price Ticker & Simulator */}
                    <div style={{
                      background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.04) 0%, rgba(0, 114, 255, 0.04) 100%)', 
                      border: '1px solid rgba(0, 242, 254, 0.2)', 
                      padding: '14px', 
                      borderRadius: '10px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '10px'
                    }}>
                      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', fontWeight: '700', letterSpacing: '0.5px', color: 'var(--text-secondary)'}}>
                        <span>📈 LME EMTİA ENDEKSLİ DİNAMİK MALİYET</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-cyan)', fontWeight: 'bold' }}>
                          <span className="live-pulse-ring success" style={{width: '6px', height: '6px', display: 'inline-block'}} />
                          CANLI
                        </span>
                      </div>
                      
                      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                        <span style={{fontSize: '12px', color: '#fff', fontWeight: 'bold'}}>Bakır (USD/Ton):</span>
                        <div style={{display: 'flex', gap: '6px', alignItems: 'baseline'}}>
                          <strong style={{fontSize: '16px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)'}}>${lmeCopperPrice.toLocaleString()}</strong>
                          <span style={{fontSize: '10px', color: lmeCopperPrice >= 9650 ? 'var(--accent-red)' : 'var(--accent-green)', fontWeight: 'bold'}}>
                            {lmeCopperPrice >= 9650 ? '+' : ''}{((lmeCopperPrice - 9000)/90).toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {/* Simulator Slider */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--text-muted)' }}>
                          <span>Bakır Kur Simülasyonu</span>
                          <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>Endeks: x{(lmeCopperPrice / 9000).toFixed(2)}</span>
                        </div>
                        <input 
                          type="range"
                          min="7000"
                          max="14000"
                          step="100"
                          value={lmeCopperPrice}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            setLmeCopperPrice(val);
                            setLmePriceChange(parseFloat(((val - 9000) / 90).toFixed(1)));
                          }}
                          style={{
                            width: '100%',
                            accentColor: 'var(--accent-cyan)',
                            background: 'rgba(255,255,255,0.05)',
                            height: '4px',
                            borderRadius: '2px',
                            cursor: 'pointer'
                          }}
                        />
                      </div>
                      <span style={{fontSize: '9px', color: 'var(--text-secondary)', lineHeight: '1.3', marginTop: '2px'}}>
                        ⚠️ *Mavi kaydırıcıyı oynatarak bakır kurunun pano kablo/klemens maliyetlerini anlık nasıl değiştirdiğini simüle edin.*
                      </span>
                    </div>
                  </div>

                  <div style={{marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px'}}>
                    <button 
                      className="btn btn-primary" 
                      style={{width: '100%'}}
                      onClick={() => {
                        // Save estimate to project list
                        setProjects(projects.map(p => p.id === selectedProjectForCosting ? { ...p, estimatedCost: grandTotal } : p));
                        
                        // Create a new sales order in orders state simulating Logo ERP sync
                        const newOrder = {
                          orderNo: `SIP-2026-0${orders.length + 1}`,
                          clientName: currentProjectObj?.client || 'Bilinmeyen Müşteri',
                          type: 'Satış',
                          totalAmount: grandTotal,
                          date: new Date().toISOString().split('T')[0],
                          status: 'Logo\'ya Aktarıldı'
                        };
                        setOrders([newOrder, ...orders]);
                        alert(`Nihai maliyet analizi onaylandı! Logo ERP üzerinde ${newOrder.orderNo} nolu Satış Siparişi başarıyla oluşturuldu ve Proje Kartı güncellendi.`);
                      }}
                      disabled={!hasPermission('cost:edit')}
                    >
                      Maliyet Analizini Onayla & Logo\'ya Gönder
                    </button>
                    
                    <button 
                      className="btn btn-secondary" 
                      style={{width: '100%'}}
                      onClick={() => {
                        // Move to email draft
                        setEmailDraft({
                          recipient: 'satinalma@korteks.com',
                          subject: '',
                          body: '',
                          template: 'teklif'
                        });
                        setActiveTab('settings');
                        setSettingsSubTab('email');
                      }}
                    >
                      <Mail size={14} /> Teklif E-Postası Hazırla
                    </button>
                  </div>
                </div>

                {/* AI Quick Catalog Selector */}
                <div className="card ai-holo-card">
                  <div className="ai-pill" style={{marginBottom: '12px'}}>
                    <Zap size={12} /> Hızlı Malzeme Ekle
                  </div>
                  <h4 style={{fontSize: '15px', fontWeight: '700', marginBottom: '16px'}}>Promek Ortak Ürün Kataloğu</h4>
                  
                  <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                    {materialsCatalog.map(m => (
                      <div key={m.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)'}}>
                        <div>
                          <div style={{fontSize: '13px', fontWeight: '700'}}>{m.partNumber}</div>
                          <div style={{fontSize: '11px', color: 'var(--text-secondary)'}}>{m.brand} • Stok: {m.stock}</div>
                        </div>
                        <button 
                          className="btn btn-secondary" 
                          style={{padding: '4px 8px', fontSize: '12px'}}
                          onClick={() => addToBom(m.id)}
                        >
                          Ekle
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: AI ADVISOR */}
        {activeTab === 'ai' && (
          <section>
            <div className="content-header">
              <div className="header-title-section">
                <h1>Akıllı Yönlendirme ve Yapay Zeka Danışmanı</h1>
                <p>AI Ajanı, sisteminizdeki projeleri, tedarik gecikmelerini ve kaynak darboğazlarını tarayarak öneriler sunar.</p>
              </div>
              <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                <button 
                  className="btn btn-secondary" 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderColor: showGuides['ai'] ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                    boxShadow: showGuides['ai'] ? 'var(--glow-cyan)' : 'none',
                    background: showGuides['ai'] ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.03)'
                  }}
                  onClick={() => toggleGuide('ai')}
                >
                  <Info size={16} className={showGuides['ai'] ? 'text-cyan' : ''} />
                  Kılavuz & Nasıl Çalışır?
                </button>
              </div>
            </div>

            {renderModuleGuide('ai')}

            {/* Glassmorphic subtab switcher */}
            <div style={{
              display: 'flex', 
              background: 'rgba(30, 41, 59, 0.4)', 
              padding: '6px', 
              borderRadius: '12px', 
              border: '1px solid rgba(255,255,255,0.06)', 
              marginBottom: '28px', 
              width: 'fit-content',
              backdropFilter: 'blur(8px)',
              gap: '6px'
            }}>
              <button 
                className={`btn`}
                style={{
                  padding: '10px 20px', 
                  borderRadius: '8px', 
                  border: 'none', 
                  background: aiSubTab === 'advisor' ? 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)' : 'transparent',
                  color: aiSubTab === 'advisor' ? '#070b19' : 'var(--text-secondary)',
                  fontWeight: '700',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: aiSubTab === 'advisor' ? 'var(--glow-cyan)' : 'none',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onClick={() => { playSynthSound('click'); setAiSubTab('advisor'); }}
              >
                <Brain size={15} />
                AI Karar Asistanı
              </button>
              <button 
                className={`btn`}
                style={{
                  padding: '10px 20px', 
                  borderRadius: '8px', 
                  border: 'none', 
                  background: aiSubTab === 'supply' ? 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)' : 'transparent',
                  color: aiSubTab === 'supply' ? '#070b19' : 'var(--text-secondary)',
                  fontWeight: '700',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: aiSubTab === 'supply' ? 'var(--glow-cyan)' : 'none',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onClick={() => { playSynthSound('click'); setAiSubTab('supply'); }}
              >
                <Activity size={15} />
                AI Tedarik Zinciri & Akıllı Satın Alma
              </button>
              <button 
                className={`btn`}
                style={{
                  padding: '10px 20px', 
                  borderRadius: '8px', 
                  border: 'none', 
                  background: aiSubTab === 'chat' ? 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)' : 'transparent',
                  color: aiSubTab === 'chat' ? '#070b19' : 'var(--text-secondary)',
                  fontWeight: '700',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: aiSubTab === 'chat' ? 'var(--glow-cyan)' : 'none',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onClick={() => { playSynthSound('click'); setAiSubTab('chat'); }}
              >
                <Send size={15} />
                AI Logo Entegrasyon Danışmanı
              </button>
              <button 
                className={`btn`}
                style={{
                  padding: '10px 20px', 
                  borderRadius: '8px', 
                  border: 'none', 
                  background: aiSubTab === 'plc' ? 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)' : 'transparent',
                  color: aiSubTab === 'plc' ? '#070b19' : 'var(--text-secondary)',
                  fontWeight: '700',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: aiSubTab === 'plc' ? 'var(--glow-cyan)' : 'none',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onClick={() => { playSynthSound('click'); setAiSubTab('plc'); }}
              >
                <Cpu size={15} />
                AI PLC Kod Jeneratörü
              </button>
            </div>

            {aiSubTab === 'advisor' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                {/* Holographic glowing orb simulator & real-time console */}
                <div className="card" style={{
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'space-between', 
                  minHeight: '520px', 
                  background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.6) 100%)',
                  border: '1px solid rgba(0, 242, 254, 0.15)',
                  boxShadow: '0 8px 32px rgba(0, 242, 254, 0.03)',
                  padding: '24px'
                }}>
                  <div className="ai-agent-container" style={{padding: '10px 0 20px 0'}}>
                    <div className="ai-orb-wrapper" style={{width: '140px', height: '140px', margin: '0 auto 20px auto'}}>
                      <div className="ai-orb"></div>
                      <div className="ai-orb-ring" style={{width: '170px', height: '170px', top: '-15px', left: '-15px'}}></div>
                      <div className="ai-orb-pulse" style={{width: '200px', height: '200px', top: '-30px', left: '-30px'}}></div>
                    </div>
                    <h2 style={{
                      fontSize: '18px', 
                      fontWeight: '850', 
                      background: 'linear-gradient(135deg, #ffffff 30%, var(--accent-cyan) 100%)', 
                      WebkitBackgroundClip: 'text', 
                      WebkitTextFillColor: 'transparent', 
                      textAlign: 'center', 
                      marginBottom: '6px',
                      letterSpacing: '1px'
                    }}>
                      PROMEK AI AGENT
                    </h2>
                    <div style={{display: 'flex', justifyContent: 'center'}}>
                      <span className="badge badge-info" style={{
                        fontSize: '11px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px',
                        background: 'rgba(0, 242, 254, 0.1)',
                        border: '1px solid rgba(0, 242, 254, 0.2)',
                        color: 'var(--accent-cyan)'
                      }}>
                        <span style={{width: '6px', height: '6px', background: 'var(--accent-cyan)', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 8px var(--accent-cyan)', animation: 'pulse 1.5s infinite'}}></span>
                        Analiz Modu: Sürekli Tarama
                      </span>
                    </div>

                    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '16px'}}>
                      <button 
                        className="btn" 
                        style={{
                          background: isTtsSpeaking ? 'rgba(244, 63, 94, 0.15)' : 'rgba(0, 242, 254, 0.08)', 
                          border: isTtsSpeaking ? '1px solid var(--accent-red)' : '1px solid var(--accent-cyan)', 
                          color: isTtsSpeaking ? 'var(--accent-red)' : 'var(--accent-cyan)',
                          padding: '6px 14px',
                          fontSize: '11px',
                          fontWeight: '800',
                          borderRadius: '20px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          boxShadow: isTtsSpeaking ? '0 0 10px rgba(244, 63, 94, 0.2)' : 'none'
                        }}
                        onClick={handleToggleTtsBriefing}
                      >
                        {isTtsSpeaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
                        {isTtsSpeaking ? 'Seslendirmeyi Durdur' : 'Sesli Durum Brifingi'}
                      </button>
                      
                      {isTtsSpeaking && (
                        <div style={{display: 'flex', gap: '3px', alignItems: 'center', height: '14px', marginTop: '8px'}}>
                          <div className="bar-voice" style={{animationDelay: '0.1s'}}></div>
                          <div className="bar-voice" style={{animationDelay: '0.3s'}}></div>
                          <div className="bar-voice" style={{animationDelay: '0.5s'}}></div>
                          <div className="bar-voice" style={{animationDelay: '0.2s'}}></div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Real-time Terminal Log Console */}
                  <div style={{
                    background: '#070b15', 
                    borderRadius: '8px', 
                    border: '1px solid rgba(255,255,255,0.06)', 
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '210px'
                  }}>
                    <div style={{
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                      paddingBottom: '8px',
                      marginBottom: '8px'
                    }}>
                      <span style={{fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: '6px'}}>
                        <Terminal size={12} className="text-cyan" /> TERMINAL_DIAGNOSTICS.log
                      </span>
                      <span className="text-cyan" style={{fontSize: '10px', fontFamily: 'var(--font-mono)', fontWeight: 'bold'}}>LIVE</span>
                    </div>
                    <div style={{
                      flexGrow: 1, 
                      overflowY: 'auto', 
                      fontFamily: 'var(--font-mono)', 
                      fontSize: '10.5px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '6px',
                      lineHeight: '1.4'
                    }}>
                      {aiTerminalLogs.map((log, idx) => {
                        let color = 'rgba(255,255,255,0.7)';
                        if (log.includes('[RİSK]') || log.includes('[UYARI]')) color = 'var(--accent-warning)';
                        if (log.includes('[BAŞARILI]')) color = 'var(--accent-green)';
                        if (log.includes('[BİLGİ]')) color = 'var(--accent-cyan)';
                        return (
                          <div key={idx} style={{color, wordBreak: 'break-all'}}>{log}</div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Dynamic recommendation list */}
                <div className="card" style={{
                  gridColumn: 'span 2',
                  background: 'rgba(30, 41, 59, 0.2)',
                  borderColor: 'rgba(255,255,255,0.04)',
                  padding: '24px'
                }}>
                  <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '4px'}}>Yapay Zeka Yönlendirmeleri ve Aksiyonlar</h3>
                  <p style={{fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '24px'}}>AI Ajanı tarafından tespit edilen kritik maliyet, tedarik ve modernizasyon eylemleri.</p>
                  
                  <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                    {aiInsights.map((insight) => {
                      const isApplied = insight.status === 'uygulandı';
                      let severityBorder = 'rgba(255,255,255,0.06)';
                      let severityGlow = 'none';
                      if (!isApplied) {
                        if (insight.severity === 'kritik') {
                          severityBorder = '4px solid var(--accent-red)';
                          severityGlow = '0 0 20px rgba(255, 75, 75, 0.05)';
                        } else if (insight.severity === 'uyarı') {
                          severityBorder = '4px solid var(--accent-warning)';
                          severityGlow = '0 0 20px rgba(255, 171, 0, 0.05)';
                        } else {
                          severityBorder = '4px solid var(--accent-cyan)';
                          severityGlow = '0 0 20px rgba(0, 242, 254, 0.05)';
                        }
                      }
                      
                      return (
                        <div 
                          key={insight.id} 
                          className="card"
                          style={{
                            background: isApplied ? 'rgba(255,255,255,0.01)' : 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)',
                            borderLeft: severityBorder,
                            boxShadow: severityGlow,
                            opacity: isApplied ? 0.6 : 1,
                            transition: 'all 0.3s ease',
                            padding: '20px',
                            borderColor: isApplied ? 'rgba(255,255,255,0.02)' : ''
                          }}
                        >
                          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className={`badge ${
                                insight.category === 'Tedarik' ? 'badge-danger' : 
                                insight.category === 'Maliyet' ? 'badge-warning' : 'badge-info'
                              }`} style={{
                                padding: '4px 10px',
                                fontSize: '11px',
                                textShadow: 'none'
                              }}>
                                {insight.category}
                              </span>
                              <span style={{fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600'}}>{insight.project}</span>
                            </div>
                            <span className={`badge ${
                              insight.severity === 'kritik' ? 'badge-danger' : 
                              insight.severity === 'uyarı' ? 'badge-warning' : 'badge-info'
                            }`} style={{
                              fontSize: '10px',
                              letterSpacing: '0.5px'
                            }}>
                              {insight.severity.toUpperCase()}
                            </span>
                          </div>

                          <h4 style={{
                            fontSize: '15px', 
                            fontWeight: '700', 
                            marginBottom: '8px', 
                            color: isApplied ? 'var(--text-secondary)' : '#ffffff'
                          }}>
                            {insight.title}
                          </h4>
                          <p style={{fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.5'}}>
                            {insight.message}
                          </p>

                          {insight.status === 'beklemede' ? (
                            <div style={{display: 'flex', gap: '12px'}}>
                              <button 
                                className="btn btn-primary" 
                                style={{
                                  padding: '8px 16px', 
                                  fontSize: '12px', 
                                  fontWeight: '800',
                                  background: 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)',
                                  color: '#070b19',
                                  boxShadow: 'var(--glow-cyan)',
                                  border: 'none',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  cursor: 'pointer'
                                }}
                                onClick={() => applyAiAction(insight.id)}
                                disabled={!hasPermission('ai:consult')}
                              >
                                Öneriyi Uygula
                                <ArrowRight size={13} />
                              </button>
                              <button 
                                className="btn btn-secondary" 
                                style={{
                                  padding: '8px 16px', 
                                  fontSize: '12px', 
                                  fontWeight: '700',
                                  background: 'rgba(255,255,255,0.03)',
                                  border: '1px solid rgba(255,255,255,0.08)',
                                  cursor: 'pointer'
                                }}
                                onClick={() => {
                                  playSynthSound('click');
                                  setAiInsights(aiInsights.filter(i => i.id !== insight.id));
                                }}
                              >
                                Yoksay
                              </button>
                            </div>
                          ) : (
                            <div style={{
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '8px', 
                              color: 'var(--accent-green)', 
                              fontSize: '13px', 
                              fontWeight: '700',
                              background: 'rgba(0, 230, 118, 0.05)',
                              padding: '8px 14px',
                              borderRadius: '6px',
                              border: '1px solid rgba(0, 230, 118, 0.1)',
                              width: 'fit-content'
                            }}>
                              <CheckCircle size={15} /> Öneri Sistem Genelinde Uygulandı
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {aiSubTab === 'supply' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                {/* Critical Inventory & Lead Time Risk Analysis */}
                <div className="card" style={{
                  gridColumn: 'span 2',
                  background: 'rgba(30, 41, 59, 0.2)',
                  borderColor: 'rgba(255,255,255,0.04)',
                  padding: '24px'
                }}>
                  <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '6px'}}>Kritik Stok & Tedarik Riski Analizleri</h3>
                  <p style={{fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '24px'}}>Logo veritabanı stok kartları ve sipariş teslim sürelerine göre AI risk projeksiyonları.</p>

                  <div style={{overflowX: 'auto'}}>
                    <table className="table" style={{width: '100%', fontSize: '12.5px'}}>
                      <thead>
                        <tr style={{borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
                          <th style={{padding: '12px', textAlign: 'left'}}>Malzeme Tanımı</th>
                          <th style={{padding: '12px', textAlign: 'left'}}>Üretici / Tedarikçi</th>
                          <th style={{padding: '12px', textAlign: 'left'}}>Güncel Stok</th>
                          <th style={{padding: '12px', textAlign: 'left'}}>Ort. Talep / Hafta</th>
                          <th style={{padding: '12px', textAlign: 'left'}}>Temin Süresi</th>
                          <th style={{padding: '12px', textAlign: 'left'}}>Kritik Risk Durumu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {supplyChainItems.map((item) => (
                          <tr key={item.id} style={{borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s'}}>
                            <td style={{padding: '14px 12px'}}>
                              <div style={{fontWeight: '700', color: '#ffffff'}}>{item.name}</div>
                              <span style={{fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)'}}>{item.code}</span>
                            </td>
                            <td style={{padding: '14px 12px', color: 'var(--text-secondary)'}}>{item.supplier}</td>
                            <td style={{padding: '14px 12px'}}>
                              <div style={{fontFamily: 'var(--font-mono)', fontWeight: 'bold'}}>{item.currentStock} Adet</div>
                              {/* Small progress bar indicators */}
                              <div style={{
                                width: '80px', 
                                height: '4px', 
                                background: 'rgba(255,255,255,0.06)', 
                                borderRadius: '2px', 
                                marginTop: '6px', 
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  width: item.status === 'Kritik Risk' ? '20%' : item.status === 'Uyarı' ? '45%' : '100%', 
                                  height: '100%', 
                                  background: item.status === 'Kritik Risk' ? 'var(--accent-red)' : item.status === 'Uyarı' ? 'var(--accent-warning)' : 'var(--accent-green)'
                                }}></div>
                              </div>
                            </td>
                            <td style={{padding: '14px 12px', color: 'var(--text-secondary)'}}>{item.demandRate}</td>
                            <td style={{padding: '14px 12px', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)'}}>{item.leadTimeWeeks} Hafta</td>
                            <td style={{padding: '14px 12px'}}>
                              <div style={{
                                color: item.status === 'Kritik Risk' ? 'var(--accent-red)' : item.status === 'Uyarı' ? 'var(--accent-warning)' : 'var(--accent-green)', 
                                fontWeight: 'bold',
                                fontSize: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                marginBottom: '4px'
                              }}>
                                <span style={{
                                  width: '6px', 
                                  height: '6px', 
                                  borderRadius: '50%', 
                                  background: item.status === 'Kritik Risk' ? 'var(--accent-red)' : item.status === 'Uyarı' ? 'var(--accent-warning)' : 'var(--accent-green)',
                                  boxShadow: `0 0 6px ${item.status === 'Kritik Risk' ? 'var(--accent-red)' : item.status === 'Uyarı' ? 'var(--accent-warning)' : 'var(--accent-green)'}`
                                }}></span>
                                {item.runOutDays < 30 ? `${item.runOutDays} Gün İçi` : 'Güvenli'}
                              </div>
                              <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>{item.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Automated purchasing panel */}
                <div className="card" style={{
                  gridColumn: 'span 1', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '20px',
                  background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.6) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.06)'
                }}>
                  <div>
                    <h3 style={{fontSize: '16px', fontWeight: '700', color: 'var(--accent-cyan)', marginBottom: '6px'}}>Akıllı Satın Alma Emri</h3>
                    <p style={{fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4'}}>Stok tükenme riski bulunan otomasyon malzemeleri için Logo ERP üzerinde otomatik tedarik emri oluşturun.</p>
                  </div>
                  
                  {/* Mock Logo ERP transaction payload */}
                  <div style={{
                    background: '#070b15', 
                    border: '1px solid rgba(255, 255, 255, 0.06)', 
                    padding: '16px', 
                    borderRadius: '8px', 
                    flexGrow: 1, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '12px'
                  }}>
                    <span style={{fontSize: '10px', color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-mono)', fontWeight: 'bold'}}>LOGO_ERP_DRAFT_INJECTION</span>
                    
                    <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '6px'}}>
                        <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Sipariş Türü:</span>
                        <span style={{fontSize: '11px', fontWeight: 'bold', color: '#fff'}}>Tedarik (Satın Alma)</span>
                      </div>
                      <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '6px'}}>
                        <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Fatura/Cari:</span>
                        <span style={{fontSize: '11px', fontWeight: 'bold', color: '#fff'}}>Toplu AI Tedarikçi Havuzu</span>
                      </div>
                    </div>

                    <div style={{
                      marginTop: '8px', 
                      background: 'rgba(0,242,254,0.02)', 
                      border: '1px dashed rgba(0,242,254,0.15)', 
                      padding: '10px', 
                      borderRadius: '6px'
                    }}>
                      <div style={{fontSize: '11px', color: 'var(--accent-cyan)', fontWeight: 'bold', marginBottom: '6px'}}>Toplu Sipariş Edilecek Kalemler:</div>
                      <ul style={{fontSize: '11.5px', margin: 0, paddingLeft: '16px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px'}}>
                        <li>Pilz PNOZ-S4 - <strong style={{color: '#fff'}}>10 Adet</strong></li>
                        <li>Veichi Servo Set - <strong style={{color: '#fff'}}>2 Adet</strong></li>
                      </ul>
                    </div>
                  </div>

                  <button 
                    className="btn btn-primary"
                    style={{
                      width: '100%', 
                      padding: '14px', 
                      fontWeight: '800',
                      background: 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)',
                      color: '#070b19',
                      border: 'none',
                      boxShadow: 'var(--glow-cyan)',
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                    disabled={isProcuring}
                    onClick={() => {
                      playSynthSound('scan');
                      setIsProcuring(true);
                      setTimeout(() => {
                        setIsProcuring(false);
                        playSynthSound('success');
                        
                        const newOrder = {
                          orderNo: `PO-2026-${Math.floor(Math.random() * 900) + 100}`,
                          clientName: 'Pilz & Veichi Türkiye',
                          type: 'Satın Alma',
                          totalAmount: 1960,
                          date: new Date().toISOString().substring(0, 10),
                          status: 'Logo\'ya Aktarıldı'
                        };
                        setOrders([newOrder, ...orders]);

                        setSupplyChainItems(prev => prev.map(item => {
                          if (item.status !== 'Güvenli') {
                            return { ...item, currentStock: item.currentStock + 10, runOutDays: 60, status: 'Güvenli' };
                          }
                          return item;
                        }));

                        setAuditLogs(prev => [
                          { time: new Date().toLocaleTimeString(), user: 'Ahmet Yılmaz', role: 'Yönetici', action: 'Kritik Stoklar İçin Logo ERP Toplu Satın Alma Fişi Açıldı', ip: '192.168.1.45', status: 'Başarılı' },
                          ...prev
                        ]);

                        alert('BAŞARILI: Logo ERP üzerinde beklemede olan Satın Alma Talepleri (Purchase Orders) oluşturuldu! Tedarik sipariş durumunu "Siparişler" tablosundan takip edebilirsiniz.');
                      }, 2000);
                    }}
                  >
                    {isProcuring ? 'Logo ERP Siparişi İşleniyor...' : 'Kritik Siparişleri Logo\'da Aç'}
                  </button>
                </div>
              </div>
            )}

            {aiSubTab === 'chat' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                {/* AI Assistant Chat Info Card */}
                <div className="card" style={{
                  display: 'flex', 
                  flexDirection: 'column', 
                  background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.6) 100%)',
                  border: '1px solid rgba(0, 242, 254, 0.15)',
                  boxShadow: '0 8px 32px rgba(0, 242, 254, 0.03)',
                  padding: '24px',
                  justifyContent: 'space-between',
                  minHeight: '520px'
                }}>
                  <div>
                    <div className="ai-agent-container" style={{padding: '10px 0 20px 0'}}>
                      <div className="ai-orb-wrapper" style={{width: '100px', height: '100px', margin: '0 auto 15px auto'}}>
                        <div className="ai-orb" style={{boxShadow: '0 0 25px rgba(0, 242, 254, 0.3)'}}></div>
                        <div className="ai-orb-ring" style={{width: '124px', height: '124px', top: '-12px', left: '-12px'}}></div>
                        <div className="ai-orb-pulse" style={{width: '148px', height: '148px', top: '-24px', left: '-24px'}}></div>
                      </div>
                      <h3 style={{
                        fontSize: '16px', 
                        fontWeight: '800', 
                        background: 'linear-gradient(135deg, #ffffff 30%, var(--accent-cyan) 100%)', 
                        WebkitBackgroundClip: 'text', 
                        WebkitTextFillColor: 'transparent', 
                        textAlign: 'center', 
                        marginBottom: '6px'
                      }}>
                        PROMEK AI INTEGRATION
                      </h3>
                      <div style={{display: 'flex', justifyContent: 'center'}}>
                        <span className="badge badge-info" style={{
                          fontSize: '10px', 
                          background: 'rgba(0, 242, 254, 0.08)',
                          border: '1px solid rgba(0, 242, 254, 0.15)',
                          color: 'var(--accent-cyan)',
                          alignSelf: 'center',
                          margin: '0 auto'
                        }}>
                          Çevrim İçi • Logo ERP & IoT Linked
                        </span>
                      </div>
                    </div>

                    <p style={{fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '16px', marginTop: '12px'}}>
                      Bu panel üzerinden Logo ERP cari hesap limitlerini, parça stok durumlarını, siber ağ hareketlerini ve üretim arızalarını doğal dilinizle sorgulayabilirsiniz.
                    </p>
                  </div>

                  {/* Predefined Clickable Query Chips */}
                  <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                    <span style={{fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 'bold'}}>HIZLI SORULAR</span>
                    <button 
                      className="btn btn-secondary" 
                      style={{padding: '8px 12px', fontSize: '11.5px', textAlign: 'left', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)'}}
                      onClick={() => handleSendAiChatMessage('Kritik stok seviyesindeki malzemeleri listele')}
                    >
                      🔍 Kritik stok seviyesindeki malzemeler?
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      style={{padding: '8px 12px', fontSize: '11.5px', textAlign: 'left', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)'}}
                      onClick={() => handleSendAiChatMessage('Aktif projelerimizin bütçe ve durumları nedir?')}
                    >
                      📂 Projelerin bütçe ve durumları?
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      style={{padding: '8px 12px', fontSize: '11.5px', textAlign: 'left', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)'}}
                      onClick={() => handleSendAiChatMessage('Logo cari kartlar ve bakiye limitleri')}
                    >
                      💳 Cari kartlar ve bakiye limitleri?
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      style={{padding: '8px 12px', fontSize: '11.5px', textAlign: 'left', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)'}}
                      onClick={() => handleSendAiChatMessage('Hangi makineler arızalı ve hata kodları nedir?')}
                    >
                      🚨 Arızalı makineler ve hata kodları?
                    </button>
                  </div>
                </div>

                {/* Chat Panel Box */}
                <div className="card" style={{
                  gridColumn: 'span 2',
                  background: 'rgba(30, 41, 59, 0.2)',
                  borderColor: 'rgba(255,255,255,0.04)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '520px',
                  justifyContent: 'space-between'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    paddingBottom: '12px',
                    marginBottom: '12px'
                  }}>
                    <div>
                      <h3 style={{fontSize: '16px', fontWeight: '700'}}>Akıllı Logo Asistanı Sohbeti</h3>
                      <p style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Veritabanı tabanlı anlık cevap ve çözüm üretici ajan.</p>
                    </div>
                    <span style={{
                      fontSize: '10px', 
                      fontFamily: 'var(--font-mono)', 
                      background: 'rgba(0, 230, 118, 0.1)', 
                      padding: '4px 8px', 
                      borderRadius: '4px',
                      color: 'var(--accent-green)',
                      fontWeight: 'bold'
                    }}>
                      SECURE SSL v3
                    </span>
                  </div>

                  {/* Messages container */}
                  <div style={{
                    flexGrow: 1,
                    overflowY: 'auto',
                    paddingRight: '6px',
                    marginBottom: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                  }}>
                    {aiChatMessages.map((msg, idx) => (
                      <div 
                        key={idx} 
                        style={{
                          alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                          maxWidth: '85%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                        }}
                      >
                        <div style={{
                          background: msg.sender === 'user' ? 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)' : 'rgba(255,255,255,0.03)',
                          border: msg.sender === 'user' ? 'none' : '1px solid rgba(255,255,255,0.06)',
                          color: msg.sender === 'user' ? '#070b19' : 'rgba(255,255,255,0.9)',
                          padding: '12px 16px',
                          borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                          fontSize: '13px',
                          lineHeight: '1.5',
                          whiteSpace: 'pre-line',
                          boxShadow: msg.sender === 'user' ? '0 4px 12px rgba(0, 242, 254, 0.1)' : 'none'
                        }}>
                          {/* Markdown parsing helpers */}
                          {msg.text.split('\n').map((line, lIdx) => {
                            if (line.startsWith('### ')) {
                              return <h4 key={lIdx} style={{margin: '6px 0', fontSize: '14px', fontWeight: 'bold', color: msg.sender === 'user' ? '#000' : 'var(--accent-cyan)'}}>{line.replace('### ', '')}</h4>;
                            }
                            if (line.startsWith('* ')) {
                              return <div key={lIdx} style={{marginLeft: '12px', marginBottom: '4px'}}>• {line.replace('* ', '')}</div>;
                            }
                            return <div key={lIdx}>{line}</div>;
                          })}
                        </div>
                        <span style={{fontSize: '9.5px', color: 'var(--text-secondary)', marginTop: '4px', fontFamily: 'var(--font-mono)'}}>
                          {msg.time} {msg.sender === 'user' ? 'GÖNDERİLDİ' : 'AI DANIŞMAN'}
                        </span>
                      </div>
                    ))}
                    {isChatTyping && (
                      <div style={{alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)'}}>
                        <span style={{fontSize: '12px', color: 'var(--text-secondary)'}}>AI veritabanını sorguluyor</span>
                        <div style={{display: 'flex', gap: '3px'}}>
                          <span style={{width: '5px', height: '5px', background: 'var(--accent-cyan)', borderRadius: '50%', animation: 'pulse 1s infinite'}}></span>
                          <span style={{width: '5px', height: '5px', background: 'var(--accent-cyan)', borderRadius: '50%', animation: 'pulse 1s infinite 0.2s'}}></span>
                          <span style={{width: '5px', height: '5px', background: 'var(--accent-cyan)', borderRadius: '50%', animation: 'pulse 1s infinite 0.4s'}}></span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input form */}
                  <form 
                    onSubmit={(e) => { e.preventDefault(); handleSendAiChatMessage(); }}
                    style={{display: 'flex', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px'}}
                  >
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder="Logo ERP veritabanını sorgulayın (Örn: 'Kritik stok seviyesindeki malzemeler'...)"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      style={{
                        flexGrow: 1, 
                        background: 'rgba(7, 11, 25, 0.8)', 
                        border: '1px solid rgba(255,255,255,0.1)',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        color: '#fff'
                      }}
                    />
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      style={{
                        padding: '12px 20px', 
                        borderRadius: '8px', 
                        border: 'none', 
                        background: 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)',
                        color: '#070b19',
                        boxShadow: 'var(--glow-cyan)',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      Sor
                      <Send size={13} />
                    </button>
                  </form>
                </div>
              </div>
            )}

            {aiSubTab === 'plc' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                {/* Left Card: Input and Options */}
                <div className="card" style={{
                  display: 'flex', 
                  flexDirection: 'column', 
                  background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.6) 100%)',
                  border: '1px solid rgba(0, 242, 254, 0.15)',
                  boxShadow: '0 8px 32px rgba(0, 242, 254, 0.03)',
                  padding: '24px',
                  minHeight: '560px',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Cpu size={20} style={{ color: 'var(--accent-cyan)' }} />
                      <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#fff', margin: 0 }}>PLC Kod Yapılandırıcı</h3>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                      Doğal dilde belirttiğiniz otomasyon senaryosunu algılayarak endüstriyel standartlarda IEC 61131-3 uyumlu Structured Text (ST) kodu üretir.
                    </p>

                    {/* PLC Brand Picker */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>HEDEF PLC MARKA / SİSTEM</label>
                      <select 
                        className="form-control"
                        value={plcBrand} 
                        onChange={(e) => { playSynthSound('click'); setPlcBrand(e.target.value); }}
                        style={{
                          background: 'rgba(7, 11, 25, 0.8)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          color: '#fff',
                          padding: '10px',
                          borderRadius: '8px',
                          fontSize: '13px',
                          cursor: 'pointer',
                          width: '100%'
                        }}
                      >
                        <option value="Siemens-S7">Siemens S7-1200 / S7-1500 (ST)</option>
                        <option value="Beckhoff-TwinCAT">Beckhoff TwinCAT 3 (ST)</option>
                        <option value="Fatek">Fatek WinProladder (ST)</option>
                        <option value="Veichi">Veichi V5-Series (ST)</option>
                      </select>
                    </div>

                    {/* Prompt input */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>SENARYO TANIMI</label>
                      <textarea
                        className="form-control"
                        rows={4}
                        value={plcPrompt}
                        onChange={(e) => setPlcPrompt(e.target.value)}
                        style={{
                          background: 'rgba(7, 11, 25, 0.8)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          color: '#fff',
                          padding: '12px',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          lineHeight: '1.4',
                          resize: 'none',
                          width: '100%'
                        }}
                        placeholder="Örn: Eğer sıcaklık 90 dereceyi aşarsa motoru durdur..."
                      />
                    </div>

                    {/* Predefined prompts */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <span style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>HAZIR ŞABLONLAR</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '10.5px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
                          onClick={() => {
                            playSynthSound('click');
                            setPlcPrompt('Eğer konveyör motor sıcaklığı 85 dereceyi aşarsa alarm lambasını yak, konveyör rölesini kapat ve soğutma fanını çalıştır.');
                          }}
                        >
                          🔥 Motor Termal Alarm
                        </button>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '10.5px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
                          onClick={() => {
                            playSynthSound('click');
                            setPlcPrompt('Fotosel sensöründen tetik geldiğinde kutu sayacını 1 artır. Sayaç 100 olduğunda pnömatik iticiyi 2 saniye boyunca aktif et ve sayacı sıfırla.');
                          }}
                        >
                          📦 Fotosel Sayaç & Piston
                        </button>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '10.5px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
                          onClick={() => {
                            playSynthSound('click');
                            setPlcPrompt('Başlat butonuna basıldığında motoru devreye al. Durdur butonuna veya acil durdurma emniyet rölesine basıldığında motoru anında durdur.');
                          }}
                        >
                          ⚡ Emniyetli Start/Stop
                        </button>
                      </div>
                    </div>
                  </div>

                  <button 
                    className="btn btn-primary"
                    disabled={isPlcGenerating}
                    onClick={handleGeneratePlcCode}
                    style={{
                      padding: '12px', 
                      borderRadius: '8px', 
                      border: 'none', 
                      background: 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)',
                      color: '#070b19',
                      boxShadow: 'var(--glow-cyan)',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      width: '100%',
                      marginTop: '16px'
                    }}
                  >
                    {isPlcGenerating ? (
                      <>
                        <span style={{ width: '12px', height: '12px', border: '2px solid #070b19', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                        Structured Text Derleniyor...
                      </>
                    ) : (
                      <>
                        <Cpu size={16} />
                        PLC Kodu Oluştur (ST)
                      </>
                    )}
                  </button>
                </div>

                {/* Right Card: Editor and Simulation (Spans 2) */}
                <div className="card" style={{
                  gridColumn: 'span 2',
                  background: 'rgba(30, 41, 59, 0.2)',
                  borderColor: 'rgba(255,255,255,0.04)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '560px',
                  justifyContent: 'space-between'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    paddingBottom: '12px',
                    marginBottom: '12px'
                  }}>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Structured Text (ST) Code Editor</h3>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>IEC 61131-3 Uyumlu Yapısal Metin Editörü</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span className="badge" style={{
                        fontSize: '9.5px', 
                        fontFamily: 'var(--font-mono)', 
                        background: 'rgba(0, 242, 254, 0.08)', 
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        color: 'var(--accent-cyan)',
                        border: '1px solid rgba(0, 242, 254, 0.15)',
                        fontWeight: 'bold'
                      }}>
                        LDS SECURE COMPILER v2.1
                      </span>
                      {generatedPlcCode && (
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '11px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}
                          onClick={() => {
                            navigator.clipboard.writeText(generatedPlcCode);
                            playSynthSound('success');
                            alert('PLC Structured Text kodu panoya kopyalandı.');
                          }}
                        >
                          📋 Kopyala
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Code Area */}
                  <div style={{
                    flexGrow: 1,
                    background: '#070b19',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.03)',
                    padding: '16px',
                    overflowY: 'auto',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12.5px',
                    lineHeight: '1.6',
                    color: '#e2e8f0',
                    whiteSpace: 'pre',
                    position: 'relative'
                  }}>
                    {isPlcGenerating ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
                        <div className="ai-orb-pulse" style={{ position: 'relative', width: '60px', height: '60px', top: '0', left: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Cpu size={24} style={{ color: 'var(--accent-cyan)', animation: 'pulse 1.5s infinite' }} />
                        </div>
                        <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                          AI otomasyon kurallarını analiz ediyor ve Structured Text üretiyor...
                        </span>
                      </div>
                    ) : generatedPlcCode ? (
                      <div style={{ display: 'flex' }}>
                        {/* Line Numbers */}
                        <div style={{ color: 'rgba(255,255,255,0.2)', textRendering: 'optimizeLegibility', textAlign: 'right', paddingRight: '16px', borderRight: '1px solid rgba(255,255,255,0.05)', userSelect: 'none', marginRight: '16px' }}>
                          {generatedPlcCode.split('\n').map((_, idx) => (
                            <div key={idx}>{idx + 1}</div>
                          ))}
                        </div>
                        {/* Code Lines with basic syntax styling */}
                        <div style={{ flexGrow: 1, color: '#f8fafc' }}>
                          {generatedPlcCode.split('\n').map((line, idx) => {
                            if (line.includes('(*') || line.startsWith('//')) {
                              return <div key={idx} style={{ color: '#64748b', fontStyle: 'italic' }}>{line}</div>;
                            }
                            return (
                              <div key={idx}>
                                {line.split(/(\s+)/).map((word, wIdx) => {
                                  const upper = word.toUpperCase().trim();
                                  const keywords = ['IF', 'THEN', 'ELSE', 'END_IF', 'FUNCTION_BLOCK', 'END_FUNCTION_BLOCK', 'VAR_INPUT', 'VAR_OUTPUT', 'VAR', 'END_VAR', 'RETURN'];
                                  if (keywords.includes(upper)) {
                                    return <span key={wIdx} style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{word}</span>;
                                  }
                                  if (word.includes(':=') || word.includes('==') || word.includes('>=') || word.includes('<=')) {
                                    return <span key={wIdx} style={{ color: 'var(--accent-warning)' }}>{word}</span>;
                                  }
                                  if (word.startsWith('q_') || word.startsWith('Output_')) {
                                    return <span key={wIdx} style={{ color: '#a5b4fc' }}>{word}</span>;
                                  }
                                  if (word.startsWith('i_') || word.startsWith('Input_')) {
                                    return <span key={wIdx} style={{ color: '#f472b6' }}>{word}</span>;
                                  }
                                  return <span key={wIdx}>{word}</span>;
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
                        <Terminal size={32} style={{ color: 'rgba(255,255,255,0.1)' }} />
                        <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                          Kod üretimi için sol taraftaki paneli doldurun ve "PLC Kodu Oluştur" butonuna basın.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Simulator Area */}
                  {generatedPlcCode && !isPlcGenerating && (
                    <div style={{
                      marginTop: '16px',
                      background: 'rgba(7, 11, 25, 0.4)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      <div style={{ display: 'flex', justifycontent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
                          ⚡ PROMEK VIRTUAL PLC SIMULATOR (Eşzamanlı Sanal Test)
                        </span>
                        <span className="badge badge-success" style={{ fontSize: '9px', padding: '2px 6px' }}>READY</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginTop: '4px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.04)' }}>
                          <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>i_EmergencyStop</div>
                          <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-red)', marginTop: '2px' }}>FALSE (Normal)</div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.04)' }}>
                          <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>i_MotorTemp</div>
                          <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-warning)', marginTop: '2px' }}>
                            {plcPrompt.toLowerCase().includes('sıcaklık') || plcPrompt.toLowerCase().includes('derece') ? '88.5 °C' : '24.5 °C'}
                          </div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.04)' }}>
                          <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>q_ConveyorMotor</div>
                          <div style={{ 
                            fontSize: '12px', 
                            fontWeight: 'bold', 
                            color: (plcPrompt.toLowerCase().includes('sıcaklık') || plcPrompt.toLowerCase().includes('derece')) ? 'var(--text-muted)' : 'var(--accent-green)', 
                            marginTop: '2px' 
                          }}>
                            {(plcPrompt.toLowerCase().includes('sıcaklık') || plcPrompt.toLowerCase().includes('derece')) ? 'INACTIVE (OFF)' : 'ACTIVE (ON)'}
                          </div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.04)' }}>
                          <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>q_AlarmLamp</div>
                          <div style={{ 
                            fontSize: '12px', 
                            fontWeight: 'bold', 
                            color: (plcPrompt.toLowerCase().includes('sıcaklık') || plcPrompt.toLowerCase().includes('derece')) ? 'var(--accent-red)' : 'var(--text-muted)', 
                            marginTop: '2px' 
                          }}>
                            {(plcPrompt.toLowerCase().includes('sıcaklık') || plcPrompt.toLowerCase().includes('derece')) ? 'ACTIVE (ALARM)' : 'INACTIVE'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* SYSTEM SETTINGS WITH NESTED SUB-TABS */}
        {activeTab === 'settings' && (
          <section>
            <div className="content-header">
              <div className="header-title-section">
                <h1>Sistem Ayarları & Kontrol Paneli</h1>
                <p>Varsayılan parametreleri, kullanıcı yetkilerini, matrisi ve e-posta platformunu yönetin.</p>
              </div>
              <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                <button 
                  className="btn btn-secondary" 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderColor: showGuides['settings'] ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                    boxShadow: showGuides['settings'] ? 'var(--glow-cyan)' : 'none',
                    background: showGuides['settings'] ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.03)'
                  }}
                  onClick={() => toggleGuide('settings')}
                >
                  <Info size={16} className={showGuides['settings'] ? 'text-cyan' : ''} />
                  Kılavuz & Nasıl Çalışır?
                </button>
              </div>
            </div>

            {renderModuleGuide('settings')}

            {/* Sub-tabs bar */}
            <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', marginBottom: '32px', paddingBottom: '16px', overflowX: 'auto' }}>
              <button 
                className={`btn ${settingsSubTab === 'general' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setSettingsSubTab('general')}
              >
                <SettingsIcon size={14} style={{ marginRight: '6px' }} /> Genel Ayarlar
              </button>
              <button 
                className={`btn ${settingsSubTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setSettingsSubTab('users')}
              >
                <UsersIcon size={14} style={{ marginRight: '6px' }} /> Kullanıcı Yönetimi
              </button>
              <button 
                className={`btn ${settingsSubTab === 'matrix' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setSettingsSubTab('matrix')}
              >
                <Lock size={14} style={{ marginRight: '6px' }} /> Yetki Matrisi
              </button>
              <button 
                className={`btn ${settingsSubTab === 'email' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setSettingsSubTab('email')}
              >
                <Mail size={14} style={{ marginRight: '6px' }} /> E-Posta Platformu
              </button>
              <button 
                className={`btn ${settingsSubTab === 'audit' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setSettingsSubTab('audit')}
              >
                <ShieldAlert size={14} style={{ marginRight: '6px' }} /> Denetim İzi (Audit Log)
              </button>
            </div>

            {/* SUB-TAB 1: GENERAL CONFIGS */}
            {settingsSubTab === 'general' && (
              <div className="card" style={{maxWidth: '800px'}}>
                <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '24px'}}>Parametre Tanımları</h3>
                
                <div className="form-grid">
                  <div className="form-group">
                    <label>Varsayılan Kar Marjı (%)</label>
                    <input 
                      type="number" 
                      value={settings.defaultMarkup}
                      onChange={(e) => setSettings({ ...settings, defaultMarkup: parseInt(e.target.value) || 0 })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>KDV Oranı (%)</label>
                    <input 
                      type="number" 
                      value={settings.vatRate}
                      onChange={(e) => setSettings({ ...settings, vatRate: parseInt(e.target.value) || 0 })}
                      className="form-control"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Logo Tiger API REST Adresi</label>
                  <input 
                    type="text" 
                    value={settings.logoApiUrl}
                    onChange={(e) => setSettings({ ...settings, logoApiUrl: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div style={{borderBottom: '1px solid var(--border-color)', margin: '24px 0'}}></div>

                <h4 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px'}}>SMTP E-Posta Sunucusu</h4>
                
                <div className="form-grid">
                  <div className="form-group">
                    <label>SMTP Host</label>
                    <input 
                      type="text" 
                      value={settings.smtpHost}
                      onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>SMTP Port</label>
                    <input 
                      type="text" 
                      value={settings.smtpPort}
                      onChange={(e) => setSettings({ ...settings, smtpPort: e.target.value })}
                      className="form-control"
                    />
                  </div>
                </div>

                <div className="form-group" style={{marginBottom: '24px'}}>
                  <label>SMTP Kullanıcı Adı</label>
                  <input 
                    type="text" 
                    value={settings.smtpUser}
                    onChange={(e) => setSettings({ ...settings, smtpUser: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div style={{borderBottom: '1px solid var(--border-color)', margin: '24px 0'}}></div>

                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                  <h4 style={{fontSize: '16px', fontWeight: '700'}}>Supabase Canlı Veritabanı Entegrasyonu</h4>
                  <span className={`badge ${isSupabaseConnected ? 'badge-success' : 'badge-danger'}`} style={{fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px'}}>
                    <span style={{width: '6px', height: '6px', background: isSupabaseConnected ? 'var(--accent-green)' : 'var(--accent-red)', borderRadius: '50%', display: 'inline-block', boxShadow: isSupabaseConnected ? '0 0 8px var(--accent-green)' : '0 0 8px var(--accent-red)'}}></span>
                    {isSupabaseConnected ? 'BAĞLI' : 'BAĞLANTI YOK'}
                  </span>
                </div>
                
                <p style={{fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '16px'}}>
                  Projeyi canlı Supabase veritabanına bağlayın. Otomasyon malzemeleri, projeler ve AI yönlendirmeleri Supabase şeması (`supabase_schema.sql`) ile gerçek zamanlı senkronize olur.
                </p>

                <div className="form-group">
                  <label>Supabase Proje URL (REST Endpoint)</label>
                  <input 
                    type="text" 
                    value={supabaseUrlInput}
                    onChange={(e) => setSupabaseUrlInput(e.target.value)}
                    placeholder="https://xyz.supabase.co"
                    className="form-control"
                    style={{fontFamily: 'var(--font-mono)', fontSize: '12px'}}
                  />
                </div>

                <div className="form-group" style={{marginBottom: '24px'}}>
                  <label>Supabase Anon Key (Public API Key)</label>
                  <input 
                    type="password" 
                    value={supabaseKeyInput}
                    onChange={(e) => setSupabaseKeyInput(e.target.value)}
                    placeholder="eyJhbGciOi..."
                    className="form-control"
                    style={{fontFamily: 'var(--font-mono)', fontSize: '12px'}}
                  />
                </div>

                <div style={{display: 'flex', gap: '12px', marginBottom: '24px'}}>
                  <button 
                    type="button"
                    className="btn"
                    style={{
                      background: 'rgba(16, 185, 129, 0.1)', 
                      border: '1px solid rgba(16, 185, 129, 0.3)', 
                      color: 'var(--accent-green)',
                      padding: '10px 16px',
                      fontSize: '12px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      borderRadius: '8px'
                    }}
                    onClick={handleTestAndSaveSupabase}
                    disabled={isTestingSupabase}
                  >
                    <RefreshCw size={13} className={isTestingSupabase ? 'spin' : ''} style={{marginRight: '6px', verticalAlign: 'middle', display: 'inline-block'}} />
                    {isTestingSupabase ? 'Bağlantı Test Ediliyor...' : 'Bağlantıyı Test Et ve Kaydet'}
                  </button>

                  {isSupabaseConnected && (
                    <button 
                      type="button"
                      className="btn"
                      style={{
                        background: 'rgba(244, 63, 94, 0.15)',
                        border: '1px solid var(--accent-red)',
                        color: 'var(--accent-red)',
                        padding: '10px 16px',
                        fontSize: '12px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        borderRadius: '8px'
                      }}
                      onClick={() => {
                        playSynthSound('click');
                        localStorage.removeItem('promek_supabase_url');
                        localStorage.removeItem('promek_supabase_anon_key');
                        setIsSupabaseConnected(false);
                        setSupabaseUrlInput('');
                        setSupabaseKeyInput('');
                        alert("Supabase bağlantısı kesildi. Platform lokal veri moduna döndürüldü.");
                      }}
                    >
                      Bağlantıyı Kes
                    </button>
                  )}
                </div>

                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    alert('Sistem parametreleri başarıyla güncellendi.');
                  }}
                  disabled={!hasPermission('settings:write')}
                >
                  Ayarları Kaydet
                </button>
              </div>
            )}

            {/* SUB-TAB 2: USERS MANAGEMENT */}
            {settingsSubTab === 'users' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{fontSize: '18px', fontWeight: '700'}}>Kullanıcı & Profil Listesi</h3>
                  <button 
                    className="btn btn-primary"
                    onClick={() => {
                      const name = prompt('Kullanıcı Adı Soyadı:');
                      const email = prompt('E-Posta Adresi:');
                      const role = prompt('Rolü (Yönetici, Mühendis, Teknisyen, Satın Alma):');
                      if (name && email && role) {
                        setUsers([...users, { id: String(users.length + 1), name, email, role, status: 'Active' }]);
                      }
                    }}
                    disabled={!hasPermission('users:manage')}
                  >
                    <Plus size={16} /> Yeni Kullanıcı Yarat
                  </button>
                </div>

                <div className="card">
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Kullanıcı Adı</th>
                          <th>E-Posta</th>
                          <th>Rol</th>
                          <th>Durum</th>
                          <th>İşlem</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.id}>
                            <td style={{fontWeight: '600'}}>{u.name}</td>
                            <td>{u.email}</td>
                            <td>
                              <span className="badge badge-info">{u.role}</span>
                            </td>
                            <td>
                              <span className="badge badge-success">{u.status}</span>
                            </td>
                            <td>
                              <button 
                                className="btn btn-secondary" 
                                style={{padding: '4px 8px', fontSize: '12px'}}
                                onClick={() => {
                                  setUsers(users.filter(x => x.id !== u.id));
                                }}
                                disabled={!hasPermission('users:manage')}
                              >
                                Sil
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 3: AUTHORIZATION MATRIX */}
            {settingsSubTab === 'matrix' && (
              <div>
                <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '20px'}}>Yetki Ayarları Grid</h3>
                
                <div className="card">
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Yetki Tanımı (Modül)</th>
                          <th>Yönetici</th>
                          <th>Mühendis</th>
                          <th>Teknisyen</th>
                          <th>Satın Alma</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { code: 'dashboard:view', name: 'Gösterge Paneli İzleme' },
                          { code: 'project:create', name: 'Yeni Proje Başlatma' },
                          { code: 'project:edit', name: 'Proje Süreci Düzenleme' },
                          { code: 'cost:view', name: 'Maliyetleri Görebilme' },
                          { code: 'cost:edit', name: 'Maliyet / Marj Değiştirme' },
                          { code: 'ai:consult', name: 'AI Tavsiye & Uygulama' },
                          { code: 'email:send', name: 'E-Posta Gönderebilme' },
                          { code: 'users:manage', name: 'Kullanıcı Yönetimi' },
                          { code: 'settings:write', name: 'Sistem Ayarlarını Yazma' }
                        ].map((perm) => (
                          <tr key={perm.code}>
                            <td style={{fontWeight: '600'}}>
                              <div>{perm.name}</div>
                              <span style={{fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)'}}>{perm.code}</span>
                            </td>
                            {['Yönetici', 'Mühendis', 'Teknisyen', 'Satın Alma'].map((role) => {
                              const isChecked = matrix[role]?.includes(perm.code);
                              return (
                                <td key={role} className="matrix-cell">
                                  <input 
                                    type="checkbox" 
                                    className="matrix-checkbox"
                                    checked={isChecked}
                                    onChange={() => {
                                      if (!hasPermission('users:manage')) {
                                        alert('Bu yetki matrisini değiştirmek için Yönetici yetkiniz bulunmamaktadır.');
                                        return;
                                      }
                                      const currentPerms = matrix[role] || [];
                                      let newPerms;
                                      if (currentPerms.includes(perm.code)) {
                                        newPerms = currentPerms.filter(p => p !== perm.code);
                                      } else {
                                        newPerms = [...currentPerms, perm.code];
                                      }
                                      setMatrix({ ...matrix, [role]: newPerms });
                                    }}
                                  />
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 4: EMAIL CENTER */}
            {settingsSubTab === 'email' && (
              <div>
                <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '24px'}}>E-Posta Gönderim Platformu</h3>

                <div className="grid-cols-3">
                  {/* Form Composer */}
                  <div className="card" style={{gridColumn: 'span 2'}}>
                    <h4 style={{fontSize: '16px', fontWeight: '700', marginBottom: '20px'}}>E-Posta Gönderici</h4>
                    
                    <form onSubmit={handleSendEmail}>
                      <div className="form-group">
                        <label>Proje Şablonu Seçin</label>
                        <select 
                          value={emailDraft.template} 
                          onChange={handleTemplateChange}
                          className="form-control"
                        >
                          <option value="select">Şablon Yok (Özel Mail)</option>
                          <option value="teklif">Proje Teklif Mektubu (EUR)</option>
                          <option value="is_emri">Teknisyen İş Emri / Montaj Emri</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Alıcı E-Posta Adresi</label>
                        <input 
                          type="email" 
                          placeholder="Orn: satinalma@tofas.com.tr"
                          value={emailDraft.recipient}
                          onChange={(e) => setEmailDraft({ ...emailDraft, recipient: e.target.value })}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Konu</label>
                        <input 
                          type="text" 
                          placeholder="Konu girin..."
                          value={emailDraft.subject}
                          onChange={(e) => setEmailDraft({ ...emailDraft, subject: e.target.value })}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Mesaj İçeriği</label>
                        <textarea 
                          rows="8"
                          value={emailDraft.body}
                          onChange={(e) => setEmailDraft({ ...emailDraft, body: e.target.value })}
                          className="form-control"
                          required
                          style={{resize: 'vertical', fontFamily: 'inherit'}}
                        ></textarea>
                      </div>

                      <button 
                        type="submit" 
                        className="btn btn-primary" 
                        style={{marginTop: '10px'}}
                        disabled={!hasPermission('email:send')}
                      >
                        <Send size={16} /> E-Postayı Gönder (Logo Logla)
                      </button>
                    </form>
                  </div>

                  {/* Email Sent Log */}
                  <div className="card">
                    <h4 style={{fontSize: '16px', fontWeight: '700', marginBottom: '20px'}}>Logo Gönderim Logları</h4>
                    
                    <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                      {emailLogs.map(log => (
                        <div key={log.id} style={{background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', padding: '12px', borderRadius: '10px'}}>
                          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px'}}>
                            <span>{log.date}</span>
                            <span className="badge badge-success" style={{fontSize: '10px', padding: '2px 6px'}}>{log.status.toUpperCase()}</span>
                          </div>
                          <div style={{fontWeight: '700', fontSize: '13px', marginBottom: '4px'}}>{log.subject}</div>
                          <div style={{fontSize: '12px', color: 'var(--text-secondary)'}}>Alıcı: {log.recipient}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 5: AUDIT LOG (DENETİM İZİ) */}
            {settingsSubTab === 'audit' && (
              <div>
                <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '24px'}}>Kurumsal Değişmez Denetim İzi (Audit Trail)</h3>
                <p style={{fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px'}}>ISO 27001 ve ITIL standartlarına uyumlu, platformda yapılan tüm kritik işlemlerin güvenlik logu.</p>

                {/* Blockchain Integrity Verification Control Panel */}
                <div className="card" style={{
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  padding: '20px', 
                  marginBottom: '24px', 
                  background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.08) 0%, rgba(6, 6, 12, 0.6) 100%)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  boxShadow: '0 8px 32px rgba(16, 185, 129, 0.03)',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                    <div style={{
                      width: '48px', 
                      height: '48px', 
                      background: 'rgba(16, 185, 129, 0.15)', 
                      borderRadius: '12px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      border: '1px solid var(--accent-green)',
                      boxShadow: '0 0 15px rgba(16, 185, 129, 0.2)'
                    }}>
                      <Shield size={24} style={{color: 'var(--accent-green)'}} />
                    </div>
                    <div>
                      <h4 style={{fontSize: '15px', fontWeight: '800', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px'}}>
                        Ledger Veri Bütünlüğü Doğrulaması
                        <span className="badge badge-success" style={{fontSize: '9px', padding: '3px 8px'}}>ISO 27001</span>
                      </h4>
                      <p style={{fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px'}}>
                        Her kayıt bir önceki kaydın SHA-256 imzasına zincirlenmiştir. Bütünlük doğrulaması ile veri manipülasyon taraması yapabilirsiniz.
                      </p>
                    </div>
                  </div>
                  
                  <div style={{display: 'flex', alignItems: 'center', gap: '14px'}}>
                    {isVerifyingAudit && (
                      <div style={{textAlign: 'right'}}>
                        <div style={{fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', fontWeight: 'bold'}}>
                          BLOKLAR TARANIYOR: {verifiedRowsCount} / {auditLogs.length}
                        </div>
                        <div style={{
                          width: '140px', 
                          height: '6px', 
                          background: 'rgba(255,255,255,0.05)', 
                          borderRadius: '3px', 
                          overflow: 'hidden', 
                          marginTop: '6px',
                          border: '1px solid rgba(255,255,255,0.08)'
                        }}>
                          <div style={{
                            width: `${(verifiedRowsCount / auditLogs.length) * 100}%`, 
                            height: '100%', 
                            background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-green))',
                            transition: 'width 0.2s ease'
                          }} />
                        </div>
                      </div>
                    )}
                    
                    <button 
                      className="btn" 
                      style={{
                        background: isVerifyingAudit ? 'rgba(255,255,255,0.03)' : 'linear-gradient(135deg, var(--accent-green) 0%, #047857 100%)',
                        color: '#fff',
                        fontWeight: '700',
                        fontSize: '12px',
                        padding: '12px 20px',
                        borderRadius: '8px',
                        border: 'none',
                        cursor: isVerifyingAudit ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: isVerifyingAudit ? 'none' : '0 4px 15px rgba(16, 185, 129, 0.2)',
                        transition: 'all 0.3s ease'
                      }}
                      onClick={handleVerifyAuditTrail}
                      disabled={isVerifyingAudit}
                    >
                      <RefreshCw size={14} className={isVerifyingAudit ? 'spin' : ''} />
                      {isVerifyingAudit ? 'Tarama Sürüyor...' : 'Kriptografik Bütünlüğü Doğrula'}
                    </button>
                  </div>
                </div>

                <div className="card" style={{padding: '0', overflow: 'hidden'}}>
                  <div style={{overflowX: 'auto'}}>
                    <table className="table" style={{width: '100%', fontSize: '12px', margin: '0'}}>
                      <thead>
                        <tr style={{background: 'rgba(255,255,255,0.02)'}}>
                          <th style={{padding: '14px 16px'}}>Zaman</th>
                          <th>Kullanıcı</th>
                          <th>Rol</th>
                          <th>İşlem / Aksiyon</th>
                          <th>IP Adresi</th>
                          <th>Önceki Blok Hash</th>
                          <th>Kripto Blok Hash (SHA-256)</th>
                          <th style={{textAlign: 'center'}}>Bütünlük</th>
                        </tr>
                      </thead>
                      <tbody>
                        {computeAuditChain(auditLogs).map((log, idx, arr) => {
                          const blockAgeIndex = arr.length - 1 - idx;
                          const isCheckingNow = isVerifyingAudit && verifiedRowsCount === blockAgeIndex;
                          const isAlreadyVerified = verifiedRowsCount > blockAgeIndex;
                          const verifyStatus = isVerifyingAudit ? (isCheckingNow ? 'checking' : (isAlreadyVerified ? 'verified' : 'pending')) : 'verified';

                          let rowClass = '';
                          if (isCheckingNow) rowClass = 'blockchain-scanning-row';

                          return (
                            <tr key={idx} className={rowClass} style={{
                              borderBottom: '1px solid var(--border-color)',
                              background: isCheckingNow ? 'rgba(0, 242, 254, 0.05)' : isAlreadyVerified && isVerifyingAudit ? 'rgba(16, 185, 129, 0.01)' : 'transparent',
                              transition: 'all 0.3s ease'
                            }}>
                              <td style={{fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', padding: '14px 16px'}}>{log.time}</td>
                              <td><strong>{log.user}</strong></td>
                              <td><span className="badge badge-info" style={{fontSize: '10px'}}>{log.role}</span></td>
                              <td style={{fontWeight: '500'}}>{log.action}</td>
                              <td style={{fontFamily: 'var(--font-mono)'}}>{log.ip}</td>
                              <td style={{fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)'}}>
                                {log.prevHash.substring(0, 8)}...
                              </td>
                              <td style={{
                                fontFamily: 'var(--font-mono)', 
                                fontSize: '10.5px', 
                                color: verifyStatus === 'verified' ? 'var(--accent-green)' : verifyStatus === 'checking' ? 'var(--accent-cyan)' : 'var(--text-muted)',
                                fontWeight: verifyStatus === 'verified' || verifyStatus === 'checking' ? 'bold' : 'normal'
                              }}>
                                <span style={{opacity: verifyStatus === 'pending' ? 0.4 : 1}}>
                                  {log.hash.substring(0, 16)}...
                                </span>
                              </td>
                              <td style={{textAlign: 'center'}}>
                                {verifyStatus === 'verified' && (
                                  <span style={{color: 'var(--accent-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontWeight: 'bold', fontSize: '10.5px'}}>
                                    <Lock size={12} /> OK
                                  </span>
                                )}
                                {verifyStatus === 'checking' && (
                                  <span style={{color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontWeight: 'bold', fontSize: '10.5px'}}>
                                    <RefreshCw size={12} className="spin" /> DOĞRULANIYOR
                                  </span>
                                )}
                                {verifyStatus === 'pending' && (
                                  <span style={{color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '10.5px'}}>
                                    <Lock size={12} style={{opacity: 0.3}} /> BEKLİYOR
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

          </section>
        )}

        {/* LOGO ERP INTEGRATION MODULES */}
        {activeTab === 'logo' && (
          <section>
            <div className="content-header">
              <div className="header-title-section">
                <h1>Logo ERP Entegrasyon Modülleri</h1>
                <p>Logo Tiger ERP veritabanı ile çift yönlü senkronize çalışan stok, cari ve sipariş kayıtları.</p>
              </div>
              <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                <button 
                  className="btn btn-secondary" 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderColor: showGuides['logo'] ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                    boxShadow: showGuides['logo'] ? 'var(--glow-cyan)' : 'none',
                    background: showGuides['logo'] ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.03)'
                  }}
                  onClick={() => toggleGuide('logo')}
                >
                  <Info size={16} className={showGuides['logo'] ? 'text-cyan' : ''} />
                  Kılavuz & Nasıl Çalışır?
                </button>
              </div>
            </div>

            {renderModuleGuide('logo')}

            {/* Sub-tabs bar */}
            <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', marginBottom: '32px', paddingBottom: '16px', overflowX: 'auto' }}>
              <button 
                className={`btn ${logoSubTab === 'stok' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setLogoSubTab('stok')}
              >
                <Layers size={14} style={{ marginRight: '6px' }} /> Stok Modülü
              </button>
              <button 
                className={`btn ${logoSubTab === 'cari' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setLogoSubTab('cari')}
              >
                <UsersIcon size={14} style={{ marginRight: '6px' }} /> Cari Kartlar (Alıcı/Satıcı)
              </button>
              <button 
                className={`btn ${logoSubTab === 'siparis' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setLogoSubTab('siparis')}
              >
                <ShoppingCart size={14} style={{ marginRight: '6px' }} /> Sipariş Yönetimi
              </button>
              <button 
                className={`btn ${logoSubTab === 'satinalma' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setLogoSubTab('satinalma')}
              >
                <DollarSign size={14} style={{ marginRight: '6px' }} /> Satın Alma Talepleri
              </button>
              <button 
                className={`btn ${logoSubTab === 'invoices' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setLogoSubTab('invoices')}
              >
                <FileText size={14} style={{ marginRight: '6px' }} /> Faturalar (Alım/Satış)
              </button>
              <button 
                className={`btn ${logoSubTab === 'waybills' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => setLogoSubTab('waybills')}
              >
                <TrendingUp size={14} style={{ marginRight: '6px' }} /> İrsaliyeler
              </button>
              <button 
                className={`btn ${logoSubTab === 'diagnostics' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', borderColor: logoSubTab === 'diagnostics' ? '' : 'rgba(0, 242, 254, 0.25)', boxShadow: logoSubTab === 'diagnostics' ? 'var(--glow-cyan)' : 'none' }}
                onClick={() => {
                  playSynthSound('click');
                  setLogoSubTab('diagnostics');
                }}
              >
                <Activity size={14} style={{ color: 'var(--accent-cyan)' }} /> Entegrasyon Sağlık Kokpiti
              </button>
            </div>

            {/* SUB-TAB 1: STOK */}
            {logoSubTab === 'stok' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{fontSize: '18px', fontWeight: '700'}}>Güncel Stok Kartları Listesi</h3>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => alert('Logo Tiger SQL veritabanı stok kartları anlık olarak yeniden senkronize edildi.')}
                  >
                    <RefreshCw size={14} /> Logo'dan Yeniden Yükle
                  </button>
                </div>

                <div className="card">
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Malzeme Kodu (SKU)</th>
                          <th>Marka</th>
                          <th>Malzeme Tanımı</th>
                          <th>Logo Stok Miktarı</th>
                          <th>Tedarik Süresi (Hafta)</th>
                          <th>Birim Fiyat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {materialsCatalog.map(m => (
                          <tr key={m.id}>
                            <td style={{fontWeight: '700', fontFamily: 'var(--font-mono)'}}>{m.partNumber}</td>
                            <td><span className="badge badge-info">{m.brand}</span></td>
                            <td>{m.name}</td>
                            <td style={{fontWeight: '600', color: m.stock < 5 ? 'var(--accent-red)' : 'var(--text-primary)'}}>
                              {m.stock} Adet {m.stock < 5 && ' (Kritik Stok)'}
                            </td>
                            <td>{m.leadTime} Hafta</td>
                            <td style={{fontWeight: '700', color: 'var(--accent-cyan)'}}>{m.unitPrice} {m.currency}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 2: CARI */}
            {logoSubTab === 'cari' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{fontSize: '18px', fontWeight: '700'}}>Logo Cari Hesaplar Kart Listesi</h3>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => alert('Logo Tiger Cari Hesaplar bakiye ve risk limitleri güncellendi.')}
                  >
                    <RefreshCw size={14} /> Cari Bakiyeleri Eşitle
                  </button>
                </div>

                <div className="card">
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Cari Kodu</th>
                          <th>Cari Ünvanı</th>
                          <th>Tipi</th>
                          <th>İletişim E-Posta</th>
                          <th>Logo Güncel Bakiye</th>
                          <th>Risk Limiti</th>
                          <th>İşlem</th>
                        </tr>
                      </thead>
                      <tbody>
                        {caris.map(c => (
                          <tr key={c.code}>
                            <td style={{fontFamily: 'var(--font-mono)', fontWeight: '700'}}>{c.code}</td>
                            <td style={{fontWeight: '600'}}>{c.name}</td>
                            <td>
                              <span className={`badge ${c.type === 'Alıcı' ? 'badge-success' : 'badge-info'}`}>
                                {c.type}
                              </span>
                            </td>
                            <td>{c.email}</td>
                            <td style={{fontWeight: '700', color: c.balance < 0 ? 'var(--accent-red)' : 'var(--accent-green)'}}>
                              {c.balance.toLocaleString()} EUR
                            </td>
                            <td>{c.limit.toLocaleString()} EUR</td>
                            <td>
                              <button 
                                className="btn btn-secondary"
                                style={{padding: '4px 8px', fontSize: '11px'}}
                                onClick={() => {
                                  // Open mail with recipient prefilled
                                  setEmailDraft({
                                    recipient: c.email,
                                    subject: 'Cari Hesap Mutabakat ve Proje Detayları',
                                    body: `Sayın ${c.name} Yetkilisi,\n\nLogo ERP cari hesap bakiyeniz: ${c.balance} EUR olarak görüntülenmektedir.\n\nMutabakat detaylarımızı bilgilerinize sunarız.`,
                                    template: 'select'
                                  });
                                  setActiveTab('settings');
                                  setSettingsSubTab('email');
                                }}
                              >
                                E-Posta Yaz
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 3: SIPARIS */}
            {logoSubTab === 'siparis' && (
              <div>
                <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '20px'}}>Sipariş & Satış Entegrasyonu</h3>
                
                <div className="card">
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Sipariş No (Logo)</th>
                          <th>Cari Müşteri/Tedarikçi</th>
                          <th>Yön</th>
                          <th>Toplam Tutar</th>
                          <th>Oluşturma Tarihi</th>
                          <th>Logo Durumu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map(o => (
                          <tr key={o.orderNo}>
                            <td style={{fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--accent-cyan)'}}>{o.orderNo}</td>
                            <td style={{fontWeight: '600'}}>{o.clientName}</td>
                            <td>
                              <span className={`badge ${o.type === 'Satış' ? 'badge-success' : 'badge-warning'}`}>
                                {o.type === 'Satış' ? 'Müşteri Siparişi (Çıkış)' : 'Satıcı Siparişi (Giriş)'}
                              </span>
                            </td>
                            <td style={{fontWeight: '700'}}>{o.totalAmount.toLocaleString()} EUR</td>
                            <td>{o.date}</td>
                            <td>
                              <span className="badge badge-info">{o.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 4: SATIN ALMA TALEPLERI */}
            {logoSubTab === 'satinalma' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{fontSize: '18px', fontWeight: '700'}}>Satın Alma Talepleri (Logo Fişleri)</h3>
                  <button 
                    className="btn btn-primary"
                    onClick={() => {
                      const brand = prompt('Tedarikçi Marka:');
                      const partNumber = prompt('Parça Kodu (SKU):');
                      const qty = parseInt(prompt('Miktar (Adet):')) || 1;
                      if(brand && partNumber) {
                        const newReq = {
                          reqNo: `TAL-2026-0${purchasingRequests.length + 1}`,
                          brand,
                          partNumber,
                          qty,
                          urgency: 'Normal',
                          status: 'Logo Satın Alma Talebi Oluşturuldu',
                          date: new Date().toISOString().split('T')[0]
                        };
                        setPurchasingRequests([newReq, ...purchasingRequests]);
                      }
                    }}
                  >
                    <Plus size={16} /> Manuel Talep Aç
                  </button>
                </div>

                <div className="card">
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Talep No (Logo)</th>
                          <th>Marka</th>
                          <th>Parça Kodu</th>
                          <th>Miktar</th>
                          <th>Aciliyet</th>
                          <th>Talep Tarihi</th>
                          <th>Durum</th>
                        </tr>
                      </thead>
                      <tbody>
                        {purchasingRequests.map(r => (
                          <tr key={r.reqNo}>
                            <td style={{fontFamily: 'var(--font-mono)', fontWeight: '700'}}>{r.reqNo}</td>
                            <td style={{fontWeight: '600'}}>{r.brand}</td>
                            <td style={{fontFamily: 'var(--font-mono)'}}>{r.partNumber}</td>
                            <td style={{fontWeight: '600'}}>{r.qty} Adet</td>
                            <td>
                              <span className={`badge ${
                                r.urgency === 'Kritik' ? 'badge-danger' : 
                                r.urgency === 'Yüksek' ? 'badge-warning' : 'badge-success'
                              }`}>
                                {r.urgency}
                              </span>
                            </td>
                            <td>{r.date}</td>
                            <td>
                              <span className="badge badge-info">{r.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 5: INVOICES (FATURALAR) */}
            {logoSubTab === 'invoices' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{fontSize: '18px', fontWeight: '700'}}>Logo Fatura Kayıtları (Gelen / Giden)</h3>
                  <button 
                    className="btn btn-primary"
                    onClick={() => {
                      const clientName = prompt('Cari Kart Ünvanı:');
                      const amount = parseFloat(prompt('Fatura Net Tutarı (EUR):')) || 0;
                      if (clientName && amount > 0) {
                        const vat = (amount * settings.vatRate) / 100;
                        const total = amount + vat;
                        const newFat = {
                          invoiceNo: `FAT-2026-0${invoices.length + 1}`,
                          clientName,
                          type: 'Satış (Giden)',
                          netAmount: amount,
                          vatAmount: vat,
                          totalAmount: total,
                          date: new Date().toISOString().split('T')[0],
                          status: 'Beklemede'
                        };
                        setInvoices([newFat, ...invoices]);
                      }
                    }}
                  >
                    <Plus size={16} /> Fatura Oluştur (Logo'ya Yaz)
                  </button>
                </div>

                <div className="card">
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Fatura No</th>
                          <th>Cari Hesap</th>
                          <th>Tipi</th>
                          <th>Net Tutar</th>
                          <th>KDV Oranı</th>
                          <th>KDV Tutarı</th>
                          <th>Genel Toplam</th>
                          <th>Fatura Tarihi</th>
                          <th>Logo Durumu</th>
                          <th>İşlem</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map(f => (
                          <tr key={f.invoiceNo}>
                            <td style={{fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--accent-cyan)'}}>{f.invoiceNo}</td>
                            <td style={{fontWeight: '600'}}>{f.clientName}</td>
                            <td>
                              <span className={`badge ${f.type.startsWith('Satış') ? 'badge-success' : 'badge-info'}`}>
                                {f.type}
                              </span>
                            </td>
                            <td>{f.netAmount.toLocaleString()} EUR</td>
                            <td>%{settings.vatRate}</td>
                            <td>{f.vatAmount.toLocaleString()} EUR</td>
                            <td style={{fontWeight: '700', color: 'var(--accent-cyan)'}}>{f.totalAmount.toLocaleString()} EUR</td>
                            <td>{f.date}</td>
                            <td>
                              <span className={`badge ${f.status === 'Ödendi' ? 'badge-success' : 'badge-warning'}`}>
                                {f.status}
                              </span>
                            </td>
                            <td>
                              <button 
                                className="btn btn-secondary"
                                style={{padding: '4px 8px', fontSize: '11px'}}
                                onClick={() => {
                                  // Open mail with invoice info
                                  setEmailDraft({
                                    recipient: 'muhasebe@promekotomasyon.com',
                                    subject: `${f.invoiceNo} Nolu Fatura Gönderimi`,
                                    body: `Merhaba,\n\n${f.clientName} firmasına kesilmiş olan ${f.invoiceNo} nolu faturanın detayları:\n\nNet Tutar: ${f.netAmount} EUR\nKDV: ${f.vatAmount} EUR\nToplam: ${f.totalAmount} EUR\n\nİlgili e-arşiv PDF belgesi ekte yer almaktadır.`,
                                    template: 'select'
                                  });
                                  setActiveTab('settings');
                                  setSettingsSubTab('email');
                                }}
                              >
                                E-Posta
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 6: WAYBILLS (İRSALİYELER) */}
            {logoSubTab === 'waybills' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{fontSize: '18px', fontWeight: '700'}}>Logo İrsaliye Kayıtları (Gelen / Giden)</h3>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => alert('Logo Tiger SQL veritabanındaki sevk irsaliyeleri eşitlendi.')}
                  >
                    <RefreshCw size={14} /> İrsaliyeleri Eşitle
                  </button>
                </div>

                <div className="card">
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>İrsaliye No</th>
                          <th>Cari Hesap</th>
                          <th>Tipi</th>
                          <th>Toplam Parça Adedi</th>
                          <th>Sevk Tarihi</th>
                          <th>Fatura Durumu</th>
                          <th>İşlem</th>
                        </tr>
                      </thead>
                      <tbody>
                        {waybills.map(w => (
                          <tr key={w.waybillNo}>
                            <td style={{fontFamily: 'var(--font-mono)', fontWeight: '700'}}>{w.waybillNo}</td>
                            <td style={{fontWeight: '600'}}>{w.clientName}</td>
                            <td>
                              <span className={`badge ${w.type.startsWith('Sevk') ? 'badge-success' : 'badge-info'}`}>
                                {w.type}
                              </span>
                            </td>
                            <td style={{fontWeight: '600'}}>{w.qty} Parça</td>
                            <td>{w.date}</td>
                            <td>
                              <span className={`badge ${w.invoiceStatus === 'Faturalandırıldı' ? 'badge-success' : 'badge-warning'}`}>
                                {w.invoiceStatus}
                              </span>
                            </td>
                            <td>
                              {w.invoiceStatus === 'Faturalandırılmadı' ? (
                                <button 
                                  className="btn btn-primary"
                                  style={{padding: '4px 8px', fontSize: '11px'}}
                                  onClick={() => {
                                    // Convert to invoice
                                    const net = w.qty * 45; // dummy multiplier
                                    const vat = (net * settings.vatRate) / 100;
                                    const newFat = {
                                      invoiceNo: `FAT-2026-0${invoices.length + 1}`,
                                      clientName: w.clientName,
                                      type: 'Satış (Giden)',
                                      netAmount: net,
                                      vatAmount: vat,
                                      totalAmount: net + vat,
                                      date: new Date().toISOString().split('T')[0],
                                      status: 'Beklemede'
                                    };
                                    setInvoices([newFat, ...invoices]);
                                    setWaybills(waybills.map(x => x.waybillNo === w.waybillNo ? { ...x, invoiceStatus: 'Faturalandırıldı' } : x));
                                    alert(`İrsaliye faturalandırıldı! Logo'da ${newFat.invoiceNo} nolu satış faturası oluşturuldu.`);
                                  }}
                                >
                                  Faturalandır
                                </button>
                              ) : (
                                <span style={{fontSize: '12px', color: 'var(--text-muted)'}}>İşlem Tamam</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 7: LIVE DIAGNOSTICS */}
            {logoSubTab === 'diagnostics' && (
              <div>
                <div className="grid-cols-3">
                  
                  {/* Status Panel */}
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
                      Bağlantı & Entegrasyon Durumu
                    </h4>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '8px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>SQL Server Durumu</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--accent-green)', fontWeight: 'bold' }}>
                        <span className="live-pulse-ring success" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-green)' }} />
                        AKTİF / BAĞLI
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '8px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Güncel SQL Yanıt Hızı</span>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', color: logoDbLatency > 48 ? 'var(--accent-warning)' : 'var(--accent-cyan)' }}>
                        {logoDbLatency} ms
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '8px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Veri Eşitleme Kuyruğu</span>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--accent-green)' }}>
                        0 Bekleyen Paket
                      </span>
                    </div>

                    <button 
                      onClick={() => {
                        playSynthSound('success');
                        setLogoDbLatency(32);
                        alert("Logo Tiger API bağlantı testi başarılı! SQL Server Express portları doğrulandı.");
                      }}
                      className="btn btn-primary"
                      style={{ marginTop: 'auto', padding: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      <RefreshCw size={14} /> Bağlantıyı Yeniden Test Et
                    </button>
                  </div>

                  {/* Latency History Graph */}
                  <div className="card" style={{ gridColumn: 'span 2' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#fff', marginBottom: '16px' }}>
                      SQL Server Tepki Süresi Geçmişi (ms)
                    </h4>
                    
                    <div style={{ position: 'relative', height: '160px', background: 'rgba(0,0,0,0.15)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.02)', padding: '16px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                      {/* Grid background */}
                      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '20px 20px', pointerEvents: 'none' }} />
                      
                      {/* Latency trend graphic SVG */}
                      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', padding: '16px' }}>
                        {/* Area gradient path */}
                        <path 
                          d={`M 0,120 L 80,${160 - logoSyncHistory[0].latency * 2.2} L 160,${160 - logoSyncHistory[1].latency * 2.2} L 240,${160 - logoSyncHistory[2].latency * 2.2} L 320,${160 - logoSyncHistory[3].latency * 2.2} L 400,${160 - logoDbLatency * 2.2} L 400,160 L 0,160 Z`} 
                          fill="url(#latencyAreaGradient)" 
                          opacity="0.15" 
                        />
                        {/* Line path */}
                        <path 
                          d={`M 0,120 Q 40,${160 - logoSyncHistory[0].latency * 2.2} 80,${160 - logoSyncHistory[0].latency * 2.2} T 160,${160 - logoSyncHistory[1].latency * 2.2} T 240,${160 - logoSyncHistory[2].latency * 2.2} T 320,${160 - logoSyncHistory[3].latency * 2.2} T 400,${160 - logoDbLatency * 2.2}`} 
                          fill="none" 
                          stroke="var(--accent-cyan)" 
                          strokeWidth="2.5" 
                          filter="url(#logoGlow)"
                        />
                        {/* Current pulse circle node */}
                        <circle cx="400" cy={160 - logoDbLatency * 2.2} r="5" fill="var(--accent-cyan)" />
                        
                        <defs>
                          <linearGradient id="latencyAreaGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--accent-cyan)" />
                            <stop offset="100%" stopColor="transparent" />
                          </linearGradient>
                        </defs>
                      </svg>
                      
                      <div style={{ zIndex: 5, fontSize: '10px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: 'auto', fontFamily: 'var(--font-mono)' }}>
                        <span>12:00</span>
                        <span>12:15</span>
                        <span>12:30</span>
                        <span>12:45</span>
                        <span>13:00</span>
                        <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>Canlı ({logoDbLatency}ms)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Database Synchronization Console Log */}
                <div className="card" style={{ marginTop: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Activity size={18} style={{ color: 'var(--accent-cyan)' }} />
                      <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', margin: 0 }}>Canlı SQL Server Log Konsolu (Senkronizasyon Akışı)</h4>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>IP: 192.168.1.105:1433 [LKSDB]</span>
                  </div>
                  
                  <div style={{ background: '#0a0a10', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '8px', padding: '16px', height: '180px', overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#a5b4fc', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <span style={{ color: 'var(--accent-cyan)' }}>[13:03:00]</span>
                      <span style={{ color: 'var(--text-secondary)' }}>[INFO]</span>
                      <span>Stok kartları güncellendi. Sorgulanan kayıt: 24. Tablo: LG_001_ITEMS</span>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <span style={{ color: 'var(--accent-cyan)' }}>[13:02:45]</span>
                      <span style={{ color: 'var(--accent-green)' }}>[SUCCESS]</span>
                      <span>Fatura eşitleme kuyruğu boşaltıldı. 0 paket beklemede.</span>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <span style={{ color: 'var(--accent-cyan)' }}>[13:02:18]</span>
                      <span style={{ color: 'var(--text-secondary)' }}>[QUERY]</span>
                      <span style={{ color: 'var(--text-muted)' }}>SELECT SUM(LINENET) FROM LG_001_01_STLINE WHERE LINETYPE = 0 AND TRCODE = 8</span>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <span style={{ color: 'var(--accent-cyan)' }}>[13:02:12]</span>
                      <span style={{ color: 'var(--accent-green)' }}>[SUCCESS]</span>
                      <span>Müşteri Teklifi (TEK-2026-03) onaylandı. Logo Satış Siparişi (SIP-2026-9041) otomatik yazıldı.</span>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <span style={{ color: 'var(--accent-cyan)' }}>[13:01:50]</span>
                      <span style={{ color: 'var(--text-secondary)' }}>[INFO]</span>
                      <span>Logo Cari Hesap Bakiyeleri güncellendi. SQL_AFFECTED_ROWS: 54.</span>
                    </div>
                  </div>
                </div>

                {/* SQL Query Console Card */}
                <div className="card" style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  
                  {/* SQL Input Panel */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Database size={18} style={{ color: 'var(--accent-cyan)' }} />
                      <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#fff', margin: 0 }}>Logo Tiger SQL Query Console</h4>
                    </div>
                    
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4', margin: 0 }}>
                      Sistem entegratörleri için SQL Server üzerinden anlık ham tablo verilerine doğrudan erişim simülatörü.
                    </p>

                    {/* Predefined queries */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>HAZIR ŞABLONLAR</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '10.5px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
                          onClick={() => {
                            playSynthSound('click');
                            setMockSqlQuery('SELECT CODE, NAME, ONHAND FROM LG_001_ITEMS WHERE ONHAND < 50');
                          }}
                        >
                          📦 Kritik Stoklar (LG_001_ITEMS)
                        </button>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '10.5px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
                          onClick={() => {
                            playSynthSound('click');
                            setMockSqlQuery('SELECT CODE, NAME, BALANCE FROM LG_001_CLCARD WHERE BALANCE < 0');
                          }}
                        >
                          💳 Alacaklı Cariler (LG_001_CLCARD)
                        </button>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '10.5px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
                          onClick={() => {
                            playSynthSound('click');
                            setMockSqlQuery('SELECT INVOICENO, CLIENT, AMOUNT FROM LG_001_INVOICES');
                          }}
                        >
                          📄 Faturalar (LG_001_INVOICES)
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <textarea
                        className="form-control"
                        rows={4}
                        value={mockSqlQuery}
                        onChange={(e) => setMockSqlQuery(e.target.value)}
                        style={{
                          background: '#070b19',
                          border: '1px solid rgba(0, 242, 254, 0.15)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '12.5px',
                          color: '#5af78e',
                          padding: '12px',
                          borderRadius: '8px',
                          resize: 'none',
                          width: '100%'
                        }}
                      />
                    </div>

                    <button
                      className="btn btn-primary"
                      disabled={isSqlRunning}
                      onClick={handleRunDiagnosticQuery}
                      style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)',
                        color: '#070b19',
                        boxShadow: 'var(--glow-cyan)',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        width: '100%'
                      }}
                    >
                      {isSqlRunning ? (
                        <>
                          <span style={{ width: '12px', height: '12px', border: '2px solid #070b19', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                          SQL Sorgusu Yürütülüyor...
                        </>
                      ) : (
                        <>
                          <Database size={15} />
                          Sorguyu Çalıştır (Execute Query)
                        </>
                      )}
                    </button>
                  </div>

                  {/* SQL Output Results Table */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '1px solid rgba(255,255,255,0.05)', paddingLeft: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
                        SORGULAMA SONUCU (QUERY RESULTS)
                      </span>
                      {sqlQueryResult && (
                        <span style={{ fontSize: '10px', color: 'var(--accent-green)', fontWeight: 'bold' }}>
                          ✓ {sqlQueryResult.length} Satır Döndü
                        </span>
                      )}
                    </div>

                    <div style={{
                      flexGrow: 1,
                      background: 'rgba(0,0,0,0.15)',
                      border: '1px solid rgba(255,255,255,0.02)',
                      borderRadius: '8px',
                      padding: '12px',
                      overflow: 'auto',
                      height: '340px'
                    }}>
                      {isSqlRunning ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '10px' }}>
                          <span style={{ width: '20px', height: '20px', border: '2px solid var(--accent-cyan)', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>LKSDB tablosundan okuma yapılıyor...</span>
                        </div>
                      ) : sqlQueryResult ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', fontFamily: 'var(--font-mono)' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                              {Object.keys(sqlQueryResult[0] || {}).map((key, kIdx) => (
                                <th key={kIdx} style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>{key}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {sqlQueryResult.map((row, rIdx) => (
                              <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                {Object.values(row).map((val, vIdx) => (
                                  <td key={vIdx} style={{ padding: '6px 8px', color: 'rgba(255,255,255,0.8)' }}>
                                    {typeof val === 'number' ? val.toLocaleString() : String(val)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                          <Terminal size={24} style={{ marginBottom: '8px', color: 'rgba(255,255,255,0.05)' }} />
                          <span style={{ fontSize: '11px' }}>Henüz bir sorgu çalıştırılmadı.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB 8: SMART REPORT BUILDER */}
        {activeTab === 'reports' && (
          <section>
            <div className="content-header">
              <div className="header-title-section">
                <h1>Akıllı Özel Rapor Sihirbazı</h1>
                <p>Sistemdeki tüm verileri seçerek kendi özel grafiklerinizi, KPI kartlarınızı ve yapay zeka analizlerinizi oluşturun.</p>
              </div>
              <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                <button 
                  className="btn btn-secondary" 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderColor: showGuides['reports'] ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                    boxShadow: showGuides['reports'] ? 'var(--glow-cyan)' : 'none',
                    background: showGuides['reports'] ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.03)'
                  }}
                  onClick={() => toggleGuide('reports')}
                >
                  <Info size={16} className={showGuides['reports'] ? 'text-cyan' : ''} />
                  Kılavuz & Nasıl Çalışır?
                </button>
              </div>
            </div>

            {renderModuleGuide('reports')}

            <div className="grid-cols-3">
              {/* Report Configurator Card */}
              <div className="card">
                <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '20px'}}>Rapor Yapılandırıcı</h3>
                
                <div className="form-group">
                  <label>Rapor Başlığı</label>
                  <input 
                    type="text" 
                    value={reportConfig.title}
                    onChange={(e) => setReportConfig({ ...reportConfig, title: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label>Veri Kaynağı (Logo & Proje)</label>
                  <select 
                    value={reportConfig.dataSource} 
                    onChange={(e) => {
                      const ds = e.target.value;
                      let met = 'estimatedCost';
                      let dim = 'status';
                      if (ds === 'materials') { met = 'unitPrice'; dim = 'brand'; }
                      else if (ds === 'caris') { met = 'balance'; dim = 'type'; }
                      else if (ds === 'orders') { met = 'totalAmount'; dim = 'status'; }
                      setReportConfig({ ...reportConfig, dataSource: ds, metric: met, dimension: dim });
                    }}
                    className="form-control"
                  >
                    <option value="projects" style={{background: '#12121e'}}>Projeler & Revizyonlar</option>
                    <option value="materials" style={{background: '#12121e'}}>Stok / Malzemeler Kataloğu</option>
                    <option value="caris" style={{background: '#12121e'}}>Cari Kartlar (Alıcı/Satıcı)</option>
                    <option value="orders" style={{background: '#12121e'}}>Sipariş & Satın Alma</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Görselleştirme Tipi</label>
                  <select 
                    value={reportConfig.chartType} 
                    onChange={(e) => setReportConfig({ ...reportConfig, chartType: e.target.value })}
                    className="form-control"
                  >
                    <option value="bar" style={{background: '#12121e'}}>Dikey Sütun Grafik</option>
                    <option value="line" style={{background: '#12121e'}}>Çizgi Grafik (Neon)</option>
                    <option value="pie" style={{background: '#12121e'}}>Donut (Halka) Grafik</option>
                    <option value="kpi" style={{background: '#12121e'}}>KPI Metrik Kartı</option>
                    <option value="table" style={{background: '#12121e'}}>Özet Veri Tablosu</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Ölçülecek Metrik (Y Ekseni)</label>
                  <select 
                    value={reportConfig.metric} 
                    onChange={(e) => setReportConfig({ ...reportConfig, metric: e.target.value })}
                    className="form-control"
                  >
                    {reportConfig.dataSource === 'projects' && (
                      <>
                        <option value="estimatedCost" style={{background: '#12121e'}}>Tahmini Proje Bedeli (EUR)</option>
                        <option value="actualCost" style={{background: '#12121e'}}>Gerçekleşen Proje Maliyeti (EUR)</option>
                      </>
                    )}
                    {reportConfig.dataSource === 'materials' && (
                      <>
                        <option value="unitPrice" style={{background: '#12121e'}}>Birim Fiyat (EUR)</option>
                        <option value="stock" style={{background: '#12121e'}}>Logo Stok Miktarı</option>
                      </>
                    )}
                    {reportConfig.dataSource === 'caris' && (
                      <>
                        <option value="balance" style={{background: '#12121e'}}>Logo Hesap Bakiyesi (EUR)</option>
                        <option value="limit" style={{background: '#12121e'}}>Risk Limiti (EUR)</option>
                      </>
                    )}
                    {reportConfig.dataSource === 'orders' && (
                      <>
                        <option value="totalAmount" style={{background: '#12121e'}}>Sipariş Toplam Tutarı (EUR)</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="form-group">
                  <label>Gruplama Boyutu (X Ekseni)</label>
                  <select 
                    value={reportConfig.dimension} 
                    onChange={(e) => setReportConfig({ ...reportConfig, dimension: e.target.value })}
                    className="form-control"
                  >
                    {reportConfig.dataSource === 'projects' && (
                      <>
                        <option value="status" style={{background: '#12121e'}}>Proje Aşaması (Tasarım/Montaj vb)</option>
                        <option value="client" style={{background: '#12121e'}}>Müşteri Cari Ünvanı</option>
                      </>
                    )}
                    {reportConfig.dataSource === 'materials' && (
                      <>
                        <option value="brand" style={{background: '#12121e'}}>Malzeme Üretici Markası</option>
                      </>
                    )}
                    {reportConfig.dataSource === 'caris' && (
                      <>
                        <option value="type" style={{background: '#12121e'}}>Cari Kart Tipi (Alıcı/Satıcı)</option>
                        <option value="logoStatus" style={{background: '#12121e'}}>Logo Entegrasyon Durumu</option>
                      </>
                    )}
                    {reportConfig.dataSource === 'orders' && (
                      <>
                        <option value="status" style={{background: '#12121e'}}>Sipariş Durumu</option>
                        <option value="type" style={{background: '#12121e'}}>Sipariş Yönü (Satış/Satın Alma)</option>
                      </>
                    )}
                  </select>
                </div>

                <div style={{marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px'}}>
                  <button 
                    className="btn btn-primary" 
                    style={{width: '100%'}}
                    onClick={() => {
                      const newRep = {
                        id: `rep${savedReports.length + 1}`,
                        title: reportConfig.title,
                        dataSource: reportConfig.dataSource,
                        chartType: reportConfig.chartType,
                        metric: reportConfig.metric,
                        dimension: reportConfig.dimension
                      };
                      setSavedReports([...savedReports, newRep]);
                      alert(`"${reportConfig.title}" başlıklı özel raporunuz başarıyla kaydedildi ve Rapor Kütüphanesine eklendi.`);
                    }}
                  >
                    Raporu Şablon Olarak Kaydet
                  </button>
                  
                  <button 
                    className="btn btn-secondary" 
                    style={{width: '100%'}}
                    onClick={() => {
                      alert('Rapor verileri Excel (CSV) ve PDF formatında dışa aktarıldı. İlgili kayıtlar Logo Tiger veri klasörüne gönderildi.');
                    }}
                  >
                    Veriyi Dışa Aktar (CSV/PDF)
                  </button>
                </div>
              </div>

              {/* Dynamic Live Preview Panel */}
              <div className="card" style={{gridColumn: 'span 2', minHeight: '500px', display: 'flex', flexDirection: 'column'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
                  <h3 style={{fontSize: '18px', fontWeight: '700'}}>
                    <span className="laser-scanner" style={{width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block', marginRight: '8px', background: 'var(--accent-cyan)'}}></span>
                    {reportConfig.title}
                  </h3>
                  <span className="badge badge-info">Canlı Önizleme</span>
                </div>

                {/* SVG Live Chart Generator Logic */}
                {(() => {
                  // Gather raw data from the state based on data source selection
                  let rawData = [];
                  if (reportConfig.dataSource === 'projects') rawData = projects;
                  else if (reportConfig.dataSource === 'materials') rawData = materialsCatalog;
                  else if (reportConfig.dataSource === 'caris') rawData = caris;
                  else if (reportConfig.dataSource === 'orders') rawData = orders;

                  // Group-By Logic
                  const groupedMap = {};
                  rawData.forEach(item => {
                    // Extract dimension key value
                    let dimKey = '';
                    if (reportConfig.dimension === 'status') dimKey = item.status;
                    else if (reportConfig.dimension === 'client') dimKey = item.client || item.clientName;
                    else if (reportConfig.dimension === 'brand') dimKey = item.brand;
                    else if (reportConfig.dimension === 'type') dimKey = item.type;
                    else if (reportConfig.dimension === 'logoStatus') dimKey = item.logoStatus;
                    else dimKey = 'Diğer';

                    if (!dimKey) dimKey = 'Belirtilmemiş';

                    // Extract metric value
                    let metVal = 0;
                    if (reportConfig.metric === 'estimatedCost') metVal = Number(item.estimatedCost) || 0;
                    else if (reportConfig.metric === 'actualCost') metVal = Number(item.actualCost) || 0;
                    else if (reportConfig.metric === 'unitPrice') metVal = Number(item.unitPrice) || 0;
                    else if (reportConfig.metric === 'stock') metVal = Number(item.stock) || 0;
                    else if (reportConfig.metric === 'balance') metVal = Math.abs(Number(item.balance)) || 0; // absolute for display
                    else if (reportConfig.metric === 'limit') metVal = Number(item.limit) || 0;
                    else if (reportConfig.metric === 'totalAmount') metVal = Number(item.totalAmount) || 0;

                    groupedMap[dimKey] = (groupedMap[dimKey] || 0) + metVal;
                  });

                  const groupedKeys = Object.keys(groupedMap);
                  const groupedValues = Object.values(groupedMap);
                  const maxVal = Math.max(...groupedValues, 1);

                  // AI report description logic on the fly
                  let aiText = '';
                  if (reportConfig.dataSource === 'materials') {
                    aiText = 'AI Analizi: Stok verileri incelendiğinde, parça bazlı birim maliyet yoğunluğunun Beijer markalı donanımlarda toplandığı görülmektedir. Beijer HMI ve PLC üniteleri toplam birim maliyet payının %62\'sini oluşturmaktadır. Phoenix Contact klemensleri yüksek stok adedine sahip olsa da maliyet oranı düşüktür (%4). İthal HMI panellerin toplu alımı maliyet marjını %7 oranında iyileştirebilir.';
                  } else if (reportConfig.dataSource === 'projects') {
                    aiText = 'AI Analizi: Proje bazlı maliyet analizine göre, "Yazılım" ve "Montaj" aşamasındaki projeler toplam bütçenin %70\'ini bloke etmektedir. Kâr marjları incelendiğinde, Tekstil Fırın Revizyonu (%30) en kârlı projedir. Tasarım aşamasından montaja geçişlerdeki malzeme alımları Logo üzerinden yakından izlenmeli ve kâr marjının korunması için fiyat artışları teklife yansıtılmalıdır.';
                  } else if (reportConfig.dataSource === 'caris') {
                    aiText = 'AI Analizi: Cari hesap bakiye ve risk analizi stabil görünmektedir. Alıcı müşterilere ait bakiye risk oranı belirlenen limitlerin %35 altındadır. Beijer ve Pilz gibi ana tedarikçilere ait açık borç bakiyesi (Toplam 31,000 EUR), Tofaş ve Korteks projelerinden gelecek hakediş tahsilatlarıyla dengelenecektir. Risk limit aşımı uyarısı yoktur.';
                  } else {
                    aiText = 'AI Analizi: Sipariş ve satın alma kayıtlarına göre, Satış siparişi döngü süresi 14 gün olarak hedeflerin önünde seyretmektedir. Satın alma taleplerindeki Pilz safety röle ve Veichi servo motor siparişlerinin tedarik süreleri kritik stok seviyelerini korumak için 2 hafta öne çekilmiştir.';
                  }

                  return (
                    <div style={{flexGrow: '1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                      
                      {/* CHART CANVAS */}
                      <div style={{minHeight: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '20px', marginBottom: '24px'}}>
                        
                        {/* 1. BAR CHART */}
                        {reportConfig.chartType === 'bar' && (
                          <div style={{width: '100%', height: '240px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around'}}>
                            {groupedKeys.map((key, i) => {
                              const value = groupedValues[i];
                              const heightPct = (value / maxVal) * 100;
                              return (
                                <div key={key} className="chart-bar-wrapper" style={{height: '100%', width: '60px'}}>
                                  <div className="chart-bar" style={{height: `${heightPct}%`, width: '100%', background: 'linear-gradient(180deg, var(--accent-cyan), var(--accent-blue))'}}>
                                    <div className="chart-tooltip">{value.toLocaleString()}</div>
                                  </div>
                                  <span className="chart-label" style={{fontSize: '11px', textAlign: 'center', marginTop: '8px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '80px'}}>{key}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 2. LINE CHART */}
                        {reportConfig.chartType === 'line' && (
                          <div style={{width: '100%', height: '240px', position: 'relative'}}>
                            <svg width="100%" height="200" viewBox="0 0 500 200" style={{overflow: 'visible'}}>
                              <defs>
                                <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.4"/>
                                  <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.0"/>
                                </linearGradient>
                              </defs>
                              {/* Grid lines */}
                              <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.05)" />
                              <line x1="0" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.05)" />
                              <line x1="0" y1="150" x2="500" y2="150" stroke="rgba(255,255,255,0.05)" />
                              
                              {/* Draw points & line */}
                              {(() => {
                                const points = groupedKeys.map((key, i) => {
                                  const x = (i / Math.max(groupedKeys.length - 1, 1)) * 480 + 10;
                                  const y = 190 - (groupedValues[i] / maxVal) * 160;
                                  return { x, y, val: groupedValues[i], label: key };
                                });

                                const pathData = points.reduce((acc, p, i) => 
                                  i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`
                                , '');

                                const areaData = points.length > 0 
                                  ? `${pathData} L ${points[points.length-1].x} 190 L ${points[0].x} 190 Z`
                                  : '';

                                return (
                                  <>
                                    {points.length > 0 && (
                                      <>
                                        <path d={areaData} fill="url(#lineGrad)" />
                                        <path d={pathData} fill="none" stroke="var(--accent-cyan)" strokeWidth="3" style={{filter: 'drop-shadow(var(--glow-cyan))'}} />
                                        {points.map((p, idx) => (
                                          <g key={idx}>
                                            <circle cx={p.x} cy={p.y} r="6" fill="#000" stroke="var(--accent-cyan)" strokeWidth="3" />
                                            <text x={p.x} y={p.y - 12} textAnchor="middle" fill="var(--accent-cyan)" fontSize="10" fontWeight="700">
                                              {p.val.toLocaleString()}
                                            </text>
                                            <text x={p.x} y="215" textAnchor="middle" fill="var(--text-secondary)" fontSize="9" fontWeight="600">
                                              {p.label}
                                            </text>
                                          </g>
                                        ))}
                                      </>
                                    )}
                                  </>
                                );
                              })()}
                            </svg>
                          </div>
                        )}

                        {/* 3. DONUT / PIE CHART */}
                        {reportConfig.chartType === 'pie' && (
                          <div style={{display: 'flex', gap: '32px', alignItems: 'center'}}>
                            <svg width="180" height="180" viewBox="0 0 36 36" style={{transform: 'rotate(-90deg)', overflow: 'visible'}}>
                              <circle cx="18" cy="18" r="15.915" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="3" />
                              {(() => {
                                let accumulatedPercent = 0;
                                const colors = ['var(--accent-cyan)', 'var(--accent-blue)', 'var(--accent-purple)', 'var(--accent-green)', 'var(--accent-warning)'];
                                const totalSum = groupedValues.reduce((a, b) => a + b, 0);

                                return groupedValues.map((val, idx) => {
                                  const percent = (val / totalSum) * 100;
                                  const strokeDashArray = `${percent} ${100 - percent}`;
                                  const strokeDashOffset = 100 - accumulatedPercent;
                                  accumulatedPercent += percent;
                                  
                                  return (
                                    <circle 
                                      key={idx}
                                      cx="18" 
                                      cy="18" 
                                      r="15.915" 
                                      fill="none" 
                                      stroke={colors[idx % colors.length]} 
                                      strokeWidth="3.5" 
                                      strokeDasharray={strokeDashArray}
                                      strokeDashoffset={strokeDashOffset}
                                      style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                                    />
                                  );
                                });
                              })()}
                            </svg>

                            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                              {(() => {
                                const colors = ['var(--accent-cyan)', 'var(--accent-blue)', 'var(--accent-purple)', 'var(--accent-green)', 'var(--accent-warning)'];
                                const totalSum = groupedValues.reduce((a, b) => a + b, 0);
                                return groupedKeys.map((key, i) => {
                                  const pct = ((groupedValues[i] / totalSum) * 100).toFixed(1);
                                  return (
                                    <div key={key} style={{display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px'}}>
                                      <div style={{width: '12px', height: '12px', borderRadius: '3px', background: colors[i % colors.length]}}></div>
                                      <span style={{fontWeight: '600'}}>{key}:</span>
                                      <span style={{color: 'var(--text-secondary)'}}>{groupedValues[i].toLocaleString()} EUR ({pct}%)</span>
                                    </div>
                                  );
                                });
                              })()}
                            </div>
                          </div>
                        )}

                        {/* 4. KPI METRIC CARD */}
                        {reportConfig.chartType === 'kpi' && (
                          <div style={{textAlign: 'center', padding: '20px'}}>
                            <h4 style={{fontSize: '14px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: '700', letterSpacing: '1px', marginBottom: '12px'}}>
                              Toplam Kümülatif Değer
                            </h4>
                            <div style={{fontSize: '48px', fontWeight: '900', color: 'var(--accent-cyan)', textShadow: 'var(--glow-cyan)', marginBottom: '8px', animation: 'orbGlow 2s infinite alternate'}}>
                              {groupedValues.reduce((a, b) => a + b, 0).toLocaleString()}
                            </div>
                            <span className="badge badge-success" style={{fontSize: '12px'}}>
                              Metrik: {reportConfig.metric}
                            </span>
                          </div>
                        )}

                        {/* 5. TABLE PREVIEW */}
                        {reportConfig.chartType === 'table' && (
                          <div style={{width: '100%'}}>
                            <table className="custom-table" style={{width: '100%'}}>
                              <thead>
                                <tr>
                                  <th>Grup Boyutu ({reportConfig.dimension})</th>
                                  <th>Hesaplanan Değer ({reportConfig.metric})</th>
                                  <th>Yüzde Payı</th>
                                </tr>
                              </thead>
                              <tbody>
                                {(() => {
                                  const totalSum = groupedValues.reduce((a, b) => a + b, 0);
                                  return groupedKeys.map((key, i) => (
                                    <tr key={key}>
                                      <td style={{fontWeight: '700'}}>{key}</td>
                                      <td style={{fontWeight: '700', color: 'var(--accent-cyan)'}}>{groupedValues[i].toLocaleString()} EUR</td>
                                      <td>%{((groupedValues[i] / totalSum) * 100).toFixed(1)}</td>
                                    </tr>
                                  ));
                                })()}
                              </tbody>
                            </table>
                          </div>
                        )}

                      </div>

                      {/* AI ADVISOR REPORT PANEL */}
                      <div className="card ai-holo-card glow-orb-bg" style={{marginTop: 'auto'}}>
                        <div className="ai-pill" style={{marginBottom: '10px'}}>
                          <Cpu size={12} /> Yapay Zeka Rapor Yorumu
                        </div>
                        <p style={{fontSize: '13px', lineHeight: '1.6', color: 'var(--accent-cyan)', textShadow: '0 0 1px rgba(0,242,254,0.3)'}}>
                          {aiText}
                        </p>
                      </div>

                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Saved Custom Reports Gallery */}
            <div className="card" style={{marginTop: '32px'}}>
              <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '20px'}}>Kullanıcı Özel Rapor Kütüphanesi</h3>
              <div className="grid-cols-4">
                {savedReports.map(rep => (
                  <div 
                    key={rep.id} 
                    className="card" 
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-color)',
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      setReportConfig({
                        title: rep.title,
                        dataSource: rep.dataSource,
                        chartType: rep.chartType,
                        metric: rep.metric,
                        dimension: rep.dimension
                      });
                    }}
                  >
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px'}}>
                      <span className="badge badge-info" style={{fontSize: '10px'}}>{rep.dataSource.toUpperCase()}</span>
                      <button 
                        className="btn btn-secondary" 
                        style={{padding: '4px', border: 'none', background: 'transparent'}}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSavedReports(savedReports.filter(r => r.id !== rep.id));
                        }}
                      >
                        <Trash2 size={12} style={{color: 'var(--accent-red)'}} />
                      </button>
                    </div>
                    <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '4px'}}>{rep.title}</h4>
                    <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Tip: {rep.chartType.toUpperCase()} • Ölçüm: {rep.metric}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* LME HEDGING SIMULATOR WIDGET */}
            <div style={{marginTop: '32px'}}>
              <LmeHedgingSimulator />
            </div>

          </section>
        )}

        {/* TAB 9: SMART BIDDING MODULE (AKILLI TEKLİF VERME) */}
        {activeTab === 'quotes' && (
          <section>
            <div className="content-header">
              <div className="header-title-section">
                <h1>Akıllı Teklif Yönetimi ve Müşteri Portalı</h1>
                <p>Müşterilerinizin web sitenizden teklif istemesini sağlayın, teklifleri AI önerileriyle şekillendirin ve Logo ERP entegrasyonu ile tek tuşla siparişe dönüştürün.</p>
              </div>
              <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                <button 
                  className="btn btn-secondary" 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderColor: showGuides['quotes'] ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                    boxShadow: showGuides['quotes'] ? 'var(--glow-cyan)' : 'none',
                    background: showGuides['quotes'] ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.03)',
                    padding: '10px 16px',
                    borderRadius: '8px'
                  }}
                  onClick={() => toggleGuide('quotes')}
                >
                  <Info size={16} className={showGuides['quotes'] ? 'text-cyan' : ''} />
                  Kılavuz & Nasıl Çalışır?
                </button>
                <button 
                  className={`btn ${quoteViewMode === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setQuoteViewMode('admin')}
                  style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px'}}
                >
                  <Database size={16} /> Yönetici Paneli (İç Süreç)
                </button>
                <button 
                  className={`btn ${quoteViewMode === 'client' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setQuoteViewMode('client')}
                  style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px'}}
                >
                  <UsersIcon size={16} /> Web Sitesi Portalı (Simülatör)
                </button>
              </div>
            </div>

            {renderModuleGuide('quotes')}

            {quoteViewMode === 'admin' ? (
              /* ADMIN PANEL */
              <div>
                <div className="grid-cols-3">
                {/* 1. LIST CARD */}
                <div className="card" style={{height: 'fit-content'}}>
                  <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '20px'}}>Gelen Teklif Talepleri</h3>
                  <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                    {quoteRequests.map(req => {
                      // Calculate subtotal
                      const sub = req.requestedMaterials.reduce((acc, item) => {
                        const mat = materialsCatalog.find(m => m.id === item.materialId);
                        return acc + (mat ? mat.unitPrice * item.qty : 0);
                      }, 0);
                      const markupVal = (sub * req.customMarkup) / 100;
                      const totalWithMarkup = sub + markupVal;

                      return (
                        <div 
                          key={req.id} 
                          className={`card ${selectedQuoteId === req.id ? 'active' : ''}`}
                          style={{
                            cursor: 'pointer',
                            background: selectedQuoteId === req.id ? 'rgba(0, 242, 254, 0.05)' : 'rgba(255,255,255,0.02)',
                            borderColor: selectedQuoteId === req.id ? 'var(--accent-cyan)' : 'var(--border-color)',
                            padding: '16px',
                            boxShadow: selectedQuoteId === req.id ? 'var(--glow-cyan)' : 'none'
                          }}
                          onClick={() => setSelectedQuoteId(req.id)}
                        >
                          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
                            <span style={{fontFamily: 'var(--font-mono)', fontWeight: '700', fontSize: '12px', color: 'var(--accent-cyan)'}}>{req.id}</span>
                            <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>{req.date}</span>
                          </div>
                          <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '4px'}}>{req.companyName}</h4>
                          <p style={{fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap'}}>{req.projectName}</p>
                          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <span style={{fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)'}}>{Math.round(totalWithMarkup).toLocaleString()} EUR</span>
                            <span className={`badge ${
                              req.status === 'Yeni Talep' ? 'badge-warning' :
                              req.status === 'Teklif Gönderildi' ? 'badge-info' :
                              req.status === 'Müşteri Onayladı' ? 'badge-success' :
                              req.status === 'Reddedildi' ? 'badge-danger' : 'badge-primary'
                            }`} style={{fontSize: '10px'}}>
                              {req.status}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. ACTIONS AND AI COMPOSER */}
                {(() => {
                  const currentQuote = quoteRequests.find(q => q.id === selectedQuoteId);
                  if (!currentQuote) return <div className="card">Lütfen listeden bir talep seçin.</div>;

                  const subtotal = currentQuote.requestedMaterials.reduce((acc, item) => {
                    const mat = materialsCatalog.find(m => m.id === item.materialId);
                    return acc + (mat ? mat.unitPrice * item.qty : 0);
                  }, 0);
                  const markupVal = (subtotal * currentQuote.customMarkup) / 100;
                  const finalTotal = subtotal + markupVal;
                  const vatAmount = finalTotal * 0.20;
                  const grandTotalVal = finalTotal + vatAmount;

                  return (
                    <div className="card" style={{gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '20px'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px'}}>
                        <div>
                          <span style={{fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', fontSize: '14px', fontWeight: '700'}}>{currentQuote.id} / TALEP DETAYI</span>
                          <h2 style={{fontSize: '22px', fontWeight: '800', marginTop: '4px'}}>{currentQuote.projectName}</h2>
                          <p style={{fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px'}}>Müşteri: <strong>{currentQuote.companyName}</strong> ({currentQuote.contactName} - {currentQuote.email})</p>
                        </div>
                        <span className={`badge ${
                          currentQuote.status === 'Yeni Talep' ? 'badge-warning' :
                          currentQuote.status === 'Teklif Gönderildi' ? 'badge-info' :
                          currentQuote.status === 'Müşteri Onayladı' ? 'badge-success' :
                          currentQuote.status === 'Reddedildi' ? 'badge-danger' : 'badge-primary'
                        }`} style={{padding: '6px 12px', fontSize: '12px'}}>
                          {currentQuote.status}
                        </span>
                      </div>

                      <div style={{fontSize: '13px', lineHeight: '1.6', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '6px'}}>Proje/Talep Kapsamı:</h4>
                        {currentQuote.projectDesc || 'Detaylı açıklama bulunmuyor.'}
                      </div>

                      {/* Materials List */}
                      <div>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '12px'}}>Talep Edilen Malzemeler ({currentQuote.requestedMaterials.length} Kalem)</h4>
                        <table className="custom-table" style={{width: '100%'}}>
                          <thead>
                            <tr>
                              <th>Marka / Model</th>
                              <th>Malzeme Adı</th>
                              <th style={{textAlign: 'center'}}>Miktar</th>
                              <th style={{textAlign: 'right'}}>Liste Fiyatı (Birim)</th>
                              <th style={{textAlign: 'right'}}>Toplam</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentQuote.requestedMaterials.map(item => {
                              const mat = materialsCatalog.find(m => m.id === item.materialId);
                              if (!mat) return null;
                              return (
                                <tr key={item.materialId}>
                                  <td><strong>{mat.brand}</strong> <span style={{fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-cyan)'}}>{mat.partNumber}</span></td>
                                  <td>{mat.name}</td>
                                  <td style={{textAlign: 'center', fontWeight: '700'}}>{item.qty} Adet</td>
                                  <td style={{textAlign: 'right'}}>{mat.unitPrice} EUR</td>
                                  <td style={{textAlign: 'right', fontWeight: '700', color: 'var(--accent-cyan)'}}>{(mat.unitPrice * item.qty).toLocaleString()} EUR</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Pricing Configurator */}
                      <div className="grid-cols-2" style={{gap: '20px', marginTop: '10px'}}>
                        <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                          <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px'}}>Fiyatlandırma & Kâr Marjı</h4>
                          
                          <div className="form-group">
                            <label style={{display: 'flex', justifyContent: 'space-between'}}>
                              <span>Özel Kâr Marjı (%)</span>
                              <strong style={{color: 'var(--accent-cyan)'}}>%{currentQuote.customMarkup}</strong>
                            </label>
                            <input 
                              type="range" 
                              min="0" 
                              max="60" 
                              value={currentQuote.customMarkup}
                              onChange={(e) => {
                                const newMarkup = parseInt(e.target.value);
                                setQuoteRequests(quoteRequests.map(req => 
                                  req.id === currentQuote.id ? { ...req, customMarkup: newMarkup } : req
                                ));
                              }}
                              style={{
                                width: '100%',
                                accentColor: 'var(--accent-cyan)',
                                cursor: 'pointer',
                                background: 'var(--bg-primary)',
                                height: '6px',
                                borderRadius: '3px',
                                outline: 'none'
                              }}
                            />
                            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px'}}>
                              <span>%0 (Maliyetine)</span>
                              <span>%60 (Maksimum)</span>
                            </div>
                          </div>

                          <div style={{marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px'}}>
                            <div style={{display: 'flex', justifyContent: 'space-between'}}>
                              <span style={{color: 'var(--text-secondary)'}}>Ham Malzeme Bedeli (Subtotal):</span>
                              <span>{subtotal.toLocaleString()} EUR</span>
                            </div>
                            <div style={{display: 'flex', justifyContent: 'space-between'}}>
                              <span style={{color: 'var(--text-secondary)'}}>Uygulanan Marj Tutar (%{currentQuote.customMarkup}):</span>
                              <span style={{color: 'var(--accent-cyan)'}}>+{markupVal.toLocaleString()} EUR</span>
                            </div>
                            <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: '700'}}>
                              <span>Satış Bedeli (KDV Hariç):</span>
                              <span>{finalTotal.toLocaleString()} EUR</span>
                            </div>
                            <div style={{display: 'flex', justifyContent: 'space-between'}}>
                              <span style={{color: 'var(--text-secondary)'}}>KDV (%20):</span>
                              <span>{vatAmount.toLocaleString()} EUR</span>
                            </div>
                            <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: '800', borderTop: '1px solid var(--border-color)', paddingTop: '8px', fontSize: '15px', color: 'var(--accent-cyan)'}}>
                              <span>Teklif Genel Toplamı (KDV Dahil):</span>
                              <span>{grandTotalVal.toLocaleString()} EUR</span>
                            </div>
                          </div>
                        </div>

                        {/* AI ADVISOR CARD */}
                        <div className="card ai-holo-card" style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                          <div>
                            <div className="ai-pill" style={{alignSelf: 'flex-start', marginBottom: '12px'}}>
                              <Cpu size={12} /> AI Fiyatlandırma & Satış Danışmanı
                            </div>
                            
                            <div style={{marginBottom: '16px'}}>
                              <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>ÖNERİLEN KÂR MARJI</span>
                              <strong style={{fontSize: '24px', fontWeight: '800', color: 'var(--accent-cyan)'}}>%{currentQuote.aiMarkupSuggestion}</strong>
                              <span style={{fontSize: '11px', color: 'var(--accent-green)', marginLeft: '10px'}}>✓ {currentQuote.companyName.includes('Tofaş') ? 'Cari Geçmiş Analizi ile Optimize' : 'Yeni Cari Rekabetçi Giriş Marjı'}</span>
                            </div>

                            <p style={{fontSize: '13px', lineHeight: '1.6', color: 'var(--text-secondary)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px'}}>
                              <strong>Upsell / Tedarik Önerisi:</strong><br/>
                              {currentQuote.aiUpsellSuggestion}
                            </p>
                          </div>

                          <div style={{display: 'flex', gap: '8px', marginTop: '16px'}}>
                            <button 
                              className="btn btn-secondary"
                              style={{
                                flex: 1,
                                padding: '8px',
                                border: '1px solid var(--accent-cyan)',
                                background: 'rgba(0, 242, 254, 0.05)',
                                color: 'var(--accent-cyan)',
                                fontSize: '12px',
                                fontWeight: '700'
                              }}
                              onClick={() => {
                                setQuoteRequests(quoteRequests.map(req => {
                                  if (req.id === currentQuote.id) {
                                    return { 
                                      ...req, 
                                      customMarkup: req.aiMarkupSuggestion,
                                      isAiApproved: true
                                    };
                                  }
                                  return req;
                                }));
                                alert('Yapay Zeka fiyatlandırma önerileri teklife uygulandı!');
                              }}
                            >
                              <Zap size={12} /> AI Önerisini Uygula
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Process Actions */}
                      <div style={{display: 'flex', gap: '12px', marginTop: '10px', borderTop: '1px solid var(--border-color)', paddingTop: '20px', alignItems: 'center'}}>
                        <button 
                          className="btn btn-primary"
                          style={{
                            padding: '12px 24px',
                            fontWeight: '700',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                          }}
                          onClick={() => {
                            playSynthSound('click');
                            handleSendQuoteEmail(currentQuote.id);
                          }}
                          disabled={currentQuote.status === 'Siparişe Dönüştü'}
                        >
                          <Send size={16} /> Görsel E-Posta Gönder
                        </button>
                        
                        {currentQuote.status === 'Teklif Gönderildi' && (
                          <button 
                            className="btn btn-secondary"
                            style={{
                              padding: '12px 24px',
                              fontWeight: '700',
                              borderColor: 'var(--accent-cyan)',
                              background: 'rgba(0, 242, 254, 0.05)',
                              color: 'var(--accent-cyan)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}
                            onClick={() => {
                              playSynthSound('click');
                              setSelectedQuoteForApproval(currentQuote);
                              setSignatureSaved(false);
                              setIsApprovalModalOpen(true);
                            }}
                          >
                            <FileCheck size={16} /> Müşteri Onayını Simüle Et
                          </button>
                        )}

                        {currentQuote.status === 'Teklif Gönderildi' && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.02)', padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', marginLeft: 'auto' }}>
                            <svg width="24" height="24" viewBox="0 0 32 32" style={{ background: '#fff', padding: '2px', borderRadius: '4px' }}>
                              <path d="M0 0h10v10H0zm2 2v6h6V2zm10 0h10v10H12zm2 2v6h6V4zM0 12h10v10H0zm2 2v6h6v-6zm12-2h4v4h-4zm6 0h4v4h-4zm0 6h4v4h-4zm-6 2h4v4h-4zm10 0h4v4h-4z" fill="#000" />
                            </svg>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontSize: '10px', color: '#fff', fontWeight: 'bold' }}>Mobil Onay</span>
                              <span style={{ fontSize: '8px', color: 'var(--text-secondary)' }}>QR Kod Tara</span>
                            </div>
                          </div>
                        )}

                        {(currentQuote.status === 'Teklif Gönderildi' || currentQuote.status === 'Müşteri Onayladı') && (
                          <button 
                            className="btn btn-secondary"
                            style={{
                              padding: '12px 24px',
                              fontWeight: '700',
                              border: '1px solid var(--accent-green)',
                              background: 'rgba(16, 185, 129, 0.1)',
                              color: 'var(--accent-green)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}
                            onClick={() => handleConvertToLogoOrder(currentQuote.id)}
                          >
                            <FileCheck size={16} /> Logo Siparişe Dönüştür (Resmi Sipariş & Sevk)
                          </button>
                        )}

                        {currentQuote.status === 'Siparişe Dönüştü' && (
                          <div style={{
                            background: 'rgba(16, 185, 129, 0.08)',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            padding: '10px 20px',
                            borderRadius: '8px',
                            color: 'var(--accent-green)',
                            fontWeight: '600',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            width: '100%',
                            justifyContent: 'center'
                          }}>
                            <CheckCircle size={16} /> Bu teklif başarıyla Logo ERP Cari Kartına bağlı Sipariş ve Sevk İrsaliyesine aktarıldı.
                          </div>
                        )}
                      </div>

                      {/* Visual Quote Mockup Sheet */}
                      <div className="card" style={{
                        marginTop: '10px',
                        background: '#fafafa',
                        color: '#333',
                        padding: '30px',
                        borderRadius: '12px',
                        border: '1px solid #ddd',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                        position: 'relative',
                        overflow: 'hidden'
                      }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0072ff', paddingBottom: '15px', marginBottom: '20px'}}>
                          <div>
                            <span style={{
                              fontSize: '22px', 
                              fontWeight: '800', 
                              color: '#0072ff', 
                              letterSpacing: '1px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}>
                              PROMEK <span style={{fontSize: '11px', color: '#666', border: '1px solid #ccc', padding: '1px 5px', borderRadius: '4px'}}>OTOMASYON</span>
                            </span>
                            <span style={{fontSize: '10px', color: '#666', display: 'block', marginTop: '2px'}}>Alaaddinbey Mh. Nilüfer / BURSA</span>
                            <span style={{fontSize: '10px', color: '#666', display: 'block'}}>Tel: +90 224 443 00 00 | www.promekotomasyon.com</span>
                          </div>
                          <div style={{textAlign: 'right'}}>
                            <h3 style={{fontSize: '18px', fontWeight: '800', margin: '0', color: '#444'}}>TEKLİF MEKTUBU</h3>
                            <span style={{fontSize: '11px', color: '#666', display: 'block', marginTop: '4px'}}>Teklif No: <strong>{currentQuote.id}</strong></span>
                            <span style={{fontSize: '11px', color: '#666', display: 'block'}}>Tarih: {currentQuote.date}</span>
                          </div>
                        </div>

                        <div className="grid-cols-2" style={{gap: '40px', marginBottom: '25px', color: '#555', fontSize: '11px'}}>
                          <div>
                            <strong style={{color: '#333', fontSize: '12px'}}>TEKLİF SUNULAN MÜŞTERİ:</strong>
                            <div style={{marginTop: '5px', fontSize: '12px', color: '#222', fontWeight: '700'}}>{currentQuote.companyName}</div>
                            <div>Yetkili: {currentQuote.contactName}</div>
                            <div>E-Posta: {currentQuote.email}</div>
                          </div>
                          <div style={{textAlign: 'right'}}>
                            <strong style={{color: '#333', fontSize: '12px'}}>PROJE KAPSAMI:</strong>
                            <div style={{marginTop: '5px', fontSize: '12px', color: '#222', fontWeight: '700'}}>{currentQuote.projectName}</div>
                            <div>Para Birimi: EUR</div>
                            <div>Teslimat Koşulu: Bursa Fabrika Teslim (Exworks)</div>
                          </div>
                        </div>

                        <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '11px', color: '#333', marginBottom: '20px'}}>
                          <thead>
                            <tr style={{background: '#f0f0f5', borderBottom: '1px solid #ccc'}}>
                              <th style={{padding: '8px 5px', textAlign: 'left'}}>Malzeme / Parça Kodu</th>
                              <th style={{padding: '8px 5px', textAlign: 'left'}}>Tanım</th>
                              <th style={{padding: '8px 5px', textAlign: 'center'}}>Miktar</th>
                              <th style={{padding: '8px 5px', textAlign: 'right'}}>Birim Fiyat</th>
                              <th style={{padding: '8px 5px', textAlign: 'right'}}>Toplam</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentQuote.requestedMaterials.map((item, idx) => {
                              const mat = materialsCatalog.find(m => m.id === item.materialId);
                              if (!mat) return null;
                              return (
                                <tr key={item.materialId} style={{borderBottom: '1px solid #eee'}}>
                                  <td style={{padding: '8px 5px', fontFamily: 'var(--font-mono)', fontWeight: '700'}}>{mat.partNumber}</td>
                                  <td style={{padding: '8px 5px', color: '#555'}}>{mat.name}</td>
                                  <td style={{padding: '8px 5px', textAlign: 'center'}}>{item.qty} Adet</td>
                                  <td style={{padding: '8px 5px', textAlign: 'right'}}>{mat.unitPrice.toFixed(2)} EUR</td>
                                  <td style={{padding: '8px 5px', textAlign: 'right', fontWeight: '700'}}>{(mat.unitPrice * item.qty).toFixed(2)} EUR</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>

                        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: '15px'}}>
                          <div style={{width: '280px', fontSize: '11px', color: '#444'}}>
                            <div style={{display: 'flex', justifyContent: 'space-between', padding: '4px 0'}}>
                              <span>Ara Toplam (Brüt):</span>
                              <span>{subtotal.toFixed(2)} EUR</span>
                            </div>
                            <div style={{display: 'flex', justifyContent: 'space-between', padding: '4px 0'}}>
                              <span>Kâr Payı & Genel Gider (%{currentQuote.customMarkup}):</span>
                              <span>+{markupVal.toFixed(2)} EUR</span>
                            </div>
                            <div style={{display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderTop: '1px solid #ccc', fontWeight: '700', color: '#111'}}>
                              <span>Net Toplam (KDV Hariç):</span>
                              <span>{finalTotal.toFixed(2)} EUR</span>
                            </div>
                            <div style={{display: 'flex', justifyContent: 'space-between', padding: '4px 0'}}>
                              <span>KDV Tutar (%20):</span>
                              <span>{vatAmount.toFixed(2)} EUR</span>
                            </div>
                            <div style={{display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '2px solid #0072ff', fontWeight: '900', color: '#0072ff', fontSize: '13px'}}>
                              <span>GENEL TOPLAM:</span>
                              <span>{grandTotalVal.toFixed(2)} EUR</span>
                            </div>
                          </div>
                        </div>

                        <div style={{marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '15px', fontSize: '9px', color: '#888'}}>
                          <strong>Teklif Koşulları:</strong><br/>
                          1. Teklif geçerlilik süresi 30 takvim günüdür.<br/>
                          2. Ödeme Koşulu: %50 siparişte, %50 teslimatta havale/EFT.<br/>
                          3. Garanti: Tüm ürünler imalat hatalarına karşı 2 yıl üretici garantisi altındadır.
                        </div>
                      </div>

                    </div>
                  );
                })()}
              </div>

              {/* AKILLI HESAPLAYICILAR VE MÜHENDİSLİK ASİSTANLARI (ADMIN SÜRÜMÜ) */}
              <div className="card" style={{marginTop: '32px', border: '1px solid rgba(0, 242, 254, 0.15)', background: 'radial-gradient(circle at 100% 0%, rgba(0, 242, 254, 0.03) 0%, transparent 40%), var(--bg-card)'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '24px'}}>
                  <div>
                    <div className="ai-pill" style={{alignSelf: 'flex-start', marginBottom: '8px'}}>
                      <Cpu size={12} /> Promek Katalog Mühendislik Asistanları (AI Destli)
                    </div>
                    <h3 style={{fontSize: '18px', fontWeight: '800'}}>Akıllı Mühendislik ve Uyum Asistanları</h3>
                    <p style={{fontSize: '13px', color: 'var(--text-secondary)'}}>Promek ürün kataloğuna dayalı mekanik eşleştirme, emniyet mesafesi planlama ve kablo kesit hesaplamalarını otomatik yapın.</p>
                  </div>
                  <div style={{display: 'flex', background: 'var(--bg-primary)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)'}}>
                    <button 
                      className={`btn ${activeAssistantTab === 'mechanical' ? 'btn-primary' : ''}`}
                      style={{padding: '8px 12px', fontSize: '11px', borderRadius: '6px', border: 'none', background: activeAssistantTab === 'mechanical' ? '' : 'transparent'}}
                      onClick={() => setActiveAssistantTab('mechanical')}
                    >
                      Mekanik Eşleştirici
                    </button>
                    <button 
                      className={`btn ${activeAssistantTab === 'safety' ? 'btn-primary' : ''}`}
                      style={{padding: '8px 12px', fontSize: '11px', borderRadius: '6px', border: 'none', background: activeAssistantTab === 'safety' ? '' : 'transparent'}}
                      onClick={() => setActiveAssistantTab('safety')}
                    >
                      Emniyet Planlayıcı
                    </button>
                    <button 
                      className={`btn ${activeAssistantTab === 'cable' ? 'btn-primary' : ''}`}
                      style={{padding: '8px 12px', fontSize: '11px', borderRadius: '6px', border: 'none', background: activeAssistantTab === 'cable' ? '' : 'transparent'}}
                      onClick={() => setActiveAssistantTab('cable')}
                    >
                      Kablo Hesaplayıcı
                    </button>
                  </div>
                </div>

                {/* 1. TAB: MECHANICAL MATCHING */}
                {activeAssistantTab === 'mechanical' && (() => {
                  const matchResult = getMechanicalMatchResult();
                  return (
                    <div className="grid-cols-3" style={{gap: '24px'}}>
                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>1. Motor ve Redüksiyon Oranı Seçimi</h4>
                        
                        <div className="form-group">
                          <label>Veichi Servo Motor Seti</label>
                          <select 
                            value={selectedServoForMatch} 
                            onChange={(e) => {
                              setSelectedServoForMatch(e.target.value);
                              if (e.target.value === 'm9') {
                                setSelectedRatioForMatch('5');
                              }
                            }}
                            className="form-control"
                          >
                            <option value="m4" style={{background: '#12121e'}}>Veichi 0.75 kW Servo (2.4 Nm)</option>
                            <option value="m9" style={{background: '#12121e'}}>Veichi 1.5 kW Servo (4.8 Nm)</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>İstenen Redüksiyon Oranı (i)</label>
                          <select 
                            value={selectedRatioForMatch} 
                            onChange={(e) => setSelectedRatioForMatch(e.target.value)}
                            className="form-control"
                            disabled={selectedServoForMatch === 'm9'}
                          >
                            <option value="5" style={{background: '#12121e'}}>1:5 Redüksiyon Oranı</option>
                            <option value="10" style={{background: '#12121e'}}>1:10 Redüksiyon Oranı (Sadece 0.75kW için)</option>
                          </select>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>2. Mekanik Analiz & Tork Hesaplama</h4>
                        
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px'}}>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Servo Nominal Tork:</span>
                            <strong>{matchResult.servoTorque}</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Motor Nominal Hız:</span>
                            <strong>3000 RPM</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '8px'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Seçilen Redüksiyon Oranı:</span>
                            <strong>i = {selectedRatioForMatch}</strong>
                          </div>
                          
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Çıkış Hızı (Teorik):</span>
                            <strong style={{color: 'var(--accent-cyan)'}}>{matchResult.outputSpeed}</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: '700'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Çıkış Torku (Verim %96):</span>
                            <strong style={{color: 'var(--accent-cyan)', fontSize: '14px'}}>{matchResult.outputTorque}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(0, 242, 254, 0.1)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                        <div>
                          <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>3. Fiziksel Flanş & Mil Eşleşmesi</h4>
                          
                          <div style={{display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Mil Ölçüsü: <strong>{matchResult.compatibility.shaft}</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Flanş Ölçüsü: <strong>{matchResult.compatibility.flange}</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px'}}>
                              <span className="badge badge-info" style={{padding: '2px 6px', fontSize: '10px'}}>AI</span>
                              <span style={{color: 'var(--accent-cyan)'}}>{matchResult.compatibility.torque}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <div>
                            <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>EŞLEŞEN REDÜKTÖR KODU</span>
                            <strong style={{fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent-cyan)'}}>{matchResult.gearboxCode}</strong>
                          </div>
                          <button 
                            className="btn btn-primary"
                            style={{padding: '8px 16px', fontSize: '12px', fontWeight: '700'}}
                            onClick={() => addMatchedPairToQuote(selectedServoForMatch, matchResult.gearboxId)}
                          >
                            Çifti Teklife Ekle (+{matchResult.gearboxPrice} EUR)
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 2. TAB: SAFETY PLANNING */}
                {activeAssistantTab === 'safety' && (() => {
                  const safetyResult = getSafetyCalculationResult();
                  return (
                    <div className="grid-cols-3" style={{gap: '24px'}}>
                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>1. Emniyet Zamanlama Girişleri</h4>
                        
                        <div className="form-group">
                          <label>Tehlikeli Bölge Duruş Süresi (T1 - ms)</label>
                          <input 
                            type="number" 
                            min="10" 
                            max="2000"
                            value={safetyT1} 
                            onChange={(e) => setSafetyT1(parseInt(e.target.value) || 0)}
                            className="form-control"
                          />
                        </div>

                        <div className="form-group">
                          <label>Işık Perdesi Tepki Süresi (T2 - ms)</label>
                          <input 
                            type="number" 
                            min="2" 
                            max="100"
                            value={safetyT2} 
                            onChange={(e) => setSafetyT2(parseInt(e.target.value) || 0)}
                            className="form-control"
                          />
                        </div>

                        <div className="form-group">
                          <label>Işık Perdesi Çözünürlüğü</label>
                          <select 
                            value={safetyResolution} 
                            onChange={(e) => setSafetyResolution(e.target.value)}
                            className="form-control"
                          >
                            <option value="14" style={{background: '#12121e'}}>14 mm (Parmak Koruma, C = 0mm)</option>
                            <option value="30" style={{background: '#12121e'}}>30 mm (El Koruma, C = 128mm)</option>
                          </select>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>2. TS EN ISO 13855 Hesaplama Detayı</h4>
                        
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px'}}>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Toplam Duruş Süresi (T):</span>
                            <strong>{safetyResult.totalStopTime}</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Operatör Yaklaşım Hızı (K):</span>
                            <strong>2000 mm/s</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '8px'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Ek Engel Katsayısı (C):</span>
                            <strong>{safetyResolution === '14' ? '0 mm' : '128 mm'}</strong>
                          </div>
                          
                          <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: '800', fontSize: '14px'}}>
                            <span>Emniyet Mesafesi (S):</span>
                            <strong style={{color: 'var(--accent-cyan)'}}>{safetyResult.safetyDistance}</strong>
                          </div>
                          <span style={{fontSize: '10px', color: 'var(--text-secondary)', display: 'block', marginTop: '6px'}}>
                            * Işık perdesini tehlikeli alandan en az bu uzaklığa monte etmelisiniz.
                          </span>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(0, 242, 254, 0.1)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                        <div>
                          <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>3. Önerilen Güvenlik Paketi</h4>
                          
                          <div style={{display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Perde: <strong>{safetyResult.curtainCode}</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Röle: <strong>Pilz PNOZ s4 (24VDC)</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px'}}>
                              <span className="badge badge-info" style={{padding: '2px 6px', fontSize: '10px'}}>STANDART</span>
                              <span style={{color: 'var(--accent-cyan)'}}>{safetyResult.standards}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <div>
                            <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>TOPLAM MALZEME BEDELİ</span>
                            <strong style={{fontSize: '14px', color: 'var(--accent-cyan)'}}>{safetyResult.curtainPrice + safetyResult.relayPrice} EUR</strong>
                          </div>
                          <button 
                            className="btn btn-primary"
                            style={{padding: '8px 16px', fontSize: '12px', fontWeight: '700'}}
                            onClick={() => addSafetyItemsToQuote(safetyResult.curtainId, safetyResult.relayId)}
                          >
                            Paketi Teklife Ekle
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 3. TAB: CABLE SIZING */}
                {activeAssistantTab === 'cable' && (() => {
                  const cableResult = getCableCalculationResult();
                  return (
                    <div className="grid-cols-3" style={{gap: '24px'}}>
                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>1. Güç & Uzunluk Parametreleri</h4>
                        
                        <div className="form-group">
                          <label>Yük Gücü (Servo / Asenkron)</label>
                          <select 
                            value={cablePower} 
                            onChange={(e) => setCablePower(e.target.value)}
                            className="form-control"
                          >
                            <option value="0.75" style={{background: '#12121e'}}>0.75 kW (Motor Akımı: ~2.4A)</option>
                            <option value="1.5" style={{background: '#12121e'}}>1.5 kW (Motor Akımı: ~4.5A)</option>
                            <option value="4.0" style={{background: '#12121e'}}>4.0 kW (Motor Akımı: ~9.0A)</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Hat Kablo Uzunluğu (L - Metre)</label>
                          <input 
                            type="number" 
                            min="2" 
                            max="200"
                            value={cableLength} 
                            onChange={(e) => setCableLength(parseInt(e.target.value) || 10)}
                            className="form-control"
                          />
                        </div>

                        <div className="form-group">
                          <label>Tercih Edilen Kablo Kesiti (mm²)</label>
                          <select 
                            value={cableCrossSection} 
                            onChange={(e) => setCableCrossSection(e.target.value)}
                            className="form-control"
                          >
                            <option value="1.5" style={{background: '#12121e'}}>1.5 mm² Bakır Kesit</option>
                            <option value="2.5" style={{background: '#12121e'}}>2.5 mm² Bakır Kesit</option>
                          </select>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>2. Gerilim Düşümü & Kayıp Hesabı</h4>
                        
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px'}}>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Kullanılan Akım (I):</span>
                            <strong>{cableResult.current}</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Gerilim Seviyesi (U):</span>
                            <strong>380 V Trifaze</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '8px'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Hesaplanan Gerilim Düşümü (e%):</span>
                            <strong style={{color: cableResult.isSafe ? 'var(--accent-green)' : 'var(--accent-red)'}}>{cableResult.voltageDrop}</strong>
                          </div>
                          
                          <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: '700'}}>
                            <span>Gerilim Düşümü Sınırı (Maks %1.5):</span>
                            <span className={`badge ${cableResult.isSafe ? 'badge-success' : 'badge-danger'}`} style={{fontSize: '11px'}}>
                              {cableResult.isSafe ? 'Uygundur' : 'Kesit Yetersiz!'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(0, 242, 254, 0.1)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                        <div>
                          <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>3. Önerilen Birtaş Kablo</h4>
                          
                          <div style={{display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Kablo Tipi: <strong>Birtaş {cableResult.cableCode}</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Akım Sınırı: <strong>Güvenli Taşıma Kapasitesi</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px'}}>
                              <span className="badge badge-info" style={{padding: '2px 6px', fontSize: '10px'}}>STANDART</span>
                              <span style={{color: 'var(--accent-cyan)'}}>{cableResult.standards}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <div>
                            <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>METRE BİRİM FİYATI / TOPLAM</span>
                            <strong style={{fontSize: '14px', color: 'var(--accent-cyan)'}}>{cableResult.cablePrice} EUR / {(cableResult.cablePrice * cableLength).toFixed(1)} EUR</strong>
                          </div>
                          <button 
                            className="btn btn-primary"
                            style={{padding: '8px 16px', fontSize: '12px', fontWeight: '700'}}
                            onClick={() => addCableItemsToQuote(cableResult.cableId, cableLength)}
                          >
                            Kabloyu Teklife Ekle
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

              </div>
            </div>
            ) : (
              /* WEB SITESI PORTAL SIMULATOR (EXTERNAL) */
              <div>
                <div className="grid-cols-3" style={{gap: '30px'}}>
                  {/* SIMULATOR SUBMISSION FORM */}
                <div className="card" style={{gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '20px'}}>
                  <div style={{borderBottom: '1px solid var(--border-color)', paddingBottom: '16px'}}>
                    <span className="badge badge-info" style={{fontSize: '11px', marginBottom: '8px'}}>Müşteri Arayüzü Simülatörü</span>
                    <h2 style={{fontSize: '22px', fontWeight: '800'}}>Promek Web Sitesi Teklif İsteme Formu</h2>
                    <p style={{fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px'}}>Dış müşteriler bu form aracılığıyla ihtiyaç duydukları malzemeleri ve proje detaylarını girerek Promek sistemine anında teklif talebi gönderir.</p>
                  </div>

                  {simMessage && (
                    <div style={{
                      background: 'rgba(0, 242, 254, 0.08)',
                      border: '1px solid rgba(0, 242, 254, 0.3)',
                      padding: '14px',
                      borderRadius: '8px',
                      color: 'var(--accent-cyan)',
                      fontSize: '13px',
                      fontWeight: '600'
                    }}>
                      {simMessage}
                    </div>
                  )}

                  <form onSubmit={handleClientSubmitQuote} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                    <div className="grid-cols-2">
                      <div className="form-group">
                        <label>Firma Ünvanı *</label>
                        <input 
                          type="text" 
                          placeholder="Orn: Ford Otomotiv Sanayi A.Ş."
                          value={simForm.companyName}
                          onChange={(e) => setSimForm({ ...simForm, companyName: e.target.value })}
                          className="form-control"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Yetkili Adı Soyadı</label>
                        <input 
                          type="text" 
                          placeholder="Orn: Caner Öztürk"
                          value={simForm.contactName}
                          onChange={(e) => setSimForm({ ...simForm, contactName: e.target.value })}
                          className="form-control"
                        />
                      </div>
                    </div>

                    <div className="grid-cols-2">
                      <div className="form-group">
                        <label>E-Posta Adresi (Teklif Maili Gönderilecek) *</label>
                        <input 
                          type="email" 
                          placeholder="Orn: purchasing@ford.com"
                          value={simForm.email}
                          onChange={(e) => setSimForm({ ...simForm, email: e.target.value })}
                          className="form-control"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Proje / Sipariş Başlığı *</label>
                        <input 
                          type="text" 
                          placeholder="Orn: Robotlu Paketleme Hücresi İlave Malzemeler"
                          value={simForm.projectName}
                          onChange={(e) => setSimForm({ ...simForm, projectName: e.target.value })}
                          className="form-control"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Proje Açıklaması / Detaylar</label>
                      <textarea 
                        rows="3"
                        placeholder="Müşterinin proje detayları veya özel talepleri..."
                        value={simForm.projectDesc}
                        onChange={(e) => setSimForm({ ...simForm, projectDesc: e.target.value })}
                        className="form-control"
                        style={{resize: 'vertical', fontFamily: 'inherit'}}
                      ></textarea>
                    </div>

                    {/* Build materials inside simulator */}
                    <div className="card" style={{background: 'rgba(255,255,255,0.01)', borderColor: 'rgba(255,255,255,0.05)', padding: '16px'}}>
                      <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                        <span>Talep Edilecek Malzemeleri Seçin</span>
                        <button 
                          type="button" 
                          className="btn btn-secondary" 
                          style={{padding: '4px 10px', fontSize: '11px'}}
                          onClick={() => setSimSelectedMaterials([...simSelectedMaterials, { materialId: 'm1', qty: 1 }])}
                        >
                          + Kalem Ekle
                        </button>
                      </h4>

                      {simSelectedMaterials.map((item, idx) => (
                        <div key={idx} style={{display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px'}}>
                          <div style={{flex: 2}}>
                            <select 
                              value={item.materialId}
                              onChange={(e) => {
                                const newMatId = e.target.value;
                                setSimSelectedMaterials(simSelectedMaterials.map((m, i) => 
                                  i === idx ? { ...m, materialId: newMatId } : m
                                ));
                              }}
                              className="form-control"
                              style={{padding: '8px'}}
                            >
                              {materialsCatalog.map(m => (
                                <option key={m.id} value={m.id} style={{background: '#12121e'}}>
                                  [{m.brand}] {m.partNumber} - {m.name} ({m.unitPrice} EUR)
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div style={{flex: 1}}>
                            <input 
                              type="number" 
                              min="1" 
                              value={item.qty}
                              onChange={(e) => {
                                const newQty = parseInt(e.target.value) || 1;
                                setSimSelectedMaterials(simSelectedMaterials.map((m, i) => 
                                  i === idx ? { ...m, qty: newQty } : m
                                ));
                              }}
                              className="form-control"
                              style={{padding: '8px', textAlign: 'center'}}
                            />
                          </div>

                          <button 
                            type="button"
                            className="btn btn-secondary"
                            style={{padding: '8px', background: 'transparent', border: 'none'}}
                            onClick={() => {
                              if (simSelectedMaterials.length === 1) return;
                              setSimSelectedMaterials(simSelectedMaterials.filter((_, i) => i !== idx));
                            }}
                          >
                            <Trash2 size={14} style={{color: 'var(--accent-red)'}} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      style={{padding: '12px', fontWeight: '700'}}
                    >
                      Teklif Talebini Promek'e İlet (AI Analiz Sürecini Tetikler)
                    </button>
                  </form>
                </div>

                {/* SIMULATED CUSTOMER INBOX */}
                <div className="card" style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
                  <div>
                    <h3 style={{fontSize: '18px', fontWeight: '700', marginBottom: '8px'}}>Müşteri Gelen E-Posta Kutusu</h3>
                    <p style={{fontSize: '12px', color: 'var(--text-secondary)'}}>Burada, Promek yöneticisinin e-posta ile gönderdiği tekliflerin müşterinin ekranına nasıl ulaştığı ve onay sürecinin nasıl işletildiği simüle edilmektedir.</p>
                  </div>

                  <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                    {quoteRequests.filter(r => r.status === 'Teklif Gönderildi' || r.status === 'Müşteri Onayladı' || r.status === 'Reddedildi' || r.status === 'Siparişe Dönüştü').map(req => {
                      const sub = req.requestedMaterials.reduce((acc, item) => {
                        const mat = materialsCatalog.find(m => m.id === item.materialId);
                        return acc + (mat ? mat.unitPrice * item.qty : 0);
                      }, 0);
                      const markupVal = (sub * req.customMarkup) / 100;
                      const finalAmount = sub + markupVal;
                      const vat = finalAmount * 0.20;
                      const grandTotal = finalAmount + vat;

                      return (
                        <div 
                          key={req.id} 
                          className="card"
                          style={{
                            background: 'rgba(255,255,255,0.01)',
                            borderColor: (req.status === 'Müşteri Onayladı' || req.status === 'Siparişe Dönüştü') ? 'var(--accent-green)' : 'var(--border-color)',
                            padding: '16px'
                          }}
                        >
                          <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px'}}>
                            <div style={{width: '8px', height: '8px', borderRadius: '50%', background: req.status === 'Teklif Gönderildi' ? 'var(--accent-cyan)' : 'var(--text-muted)'}}></div>
                            <span style={{fontSize: '11px', fontWeight: '700', color: 'var(--accent-cyan)'}}>{req.id} nolu Teklif Mektubu</span>
                          </div>
                          
                          <div style={{fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px'}}>
                            Kimden: <strong>info@promekotomasyon.com</strong><br/>
                            Proje: <strong>{req.projectName}</strong>
                          </div>

                          <div style={{
                            background: 'rgba(255,255,255,0.02)',
                            padding: '10px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            marginBottom: '12px',
                            borderLeft: '2px solid var(--accent-cyan)'
                          }}>
                            Sayın Yetkili, projenizin maliyetlendirmesi tamamlanmıştır. Toplam bedel: <strong>{Math.round(grandTotal).toLocaleString()} EUR (KDV Dahil)</strong>.
                          </div>

                           {req.status === 'Teklif Gönderildi' && (
                            activeSigningQuoteId === req.id ? (
                              <div style={{
                                marginTop: '12px',
                                background: 'rgba(7, 11, 25, 0.4)',
                                border: '1px solid rgba(0, 242, 254, 0.2)',
                                borderRadius: '8px',
                                padding: '12px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px'
                              }}>
                                <span style={{ fontSize: '11px', color: 'var(--accent-cyan)', fontWeight: 'bold' }}>
                                  ✒️ DİJİTAL İMZA YETKİLİ DOĞRULAMA
                                </span>
                                
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                  <label style={{ fontSize: '10px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>İmzalayan Yetkili (İsim Soyisim) *</label>
                                  <input 
                                    type="text"
                                    className="form-control"
                                    placeholder="Örn: Caner Öztürk"
                                    value={signatureName}
                                    onChange={(e) => setSignatureName(e.target.value)}
                                    style={{
                                      background: 'rgba(0,0,0,0.3)',
                                      border: '1px solid rgba(255,255,255,0.08)',
                                      color: '#fff',
                                      padding: '8px',
                                      borderRadius: '6px',
                                      fontSize: '12px',
                                      width: '100%',
                                      boxSizing: 'border-box'
                                    }}
                                  />
                                </div>

                                {/* Interactive drawing area */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <label style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Mouse ile Sürükleyerek İmzalayın</label>
                                  <div 
                                    style={{
                                      height: '100px',
                                      background: '#070b19',
                                      border: '1px solid rgba(0, 242, 254, 0.1)',
                                      borderRadius: '6px',
                                      position: 'relative',
                                      cursor: 'crosshair',
                                      overflow: 'hidden'
                                    }}
                                    onMouseDown={(e) => {
                                      setSignatureDrawing(true);
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      const x = e.clientX - rect.left;
                                      const y = e.clientY - rect.top;
                                      setSignatureLines([...signatureLines, { type: 'start', x, y }]);
                                    }}
                                    onMouseMove={(e) => {
                                      if (!signatureDrawing) return;
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      const x = e.clientX - rect.left;
                                      const y = e.clientY - rect.top;
                                      setSignatureLines([...signatureLines, { type: 'draw', x, y }]);
                                    }}
                                    onMouseUp={() => setSignatureDrawing(false)}
                                    onMouseLeave={() => setSignatureDrawing(false)}
                                  >
                                    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                                      {signatureLines.map((p, idx) => {
                                        if (idx === 0 || p.type === 'start') return null;
                                        const prev = signatureLines[idx - 1];
                                        return (
                                          <line 
                                            key={idx} 
                                            x1={prev.x} 
                                            y1={prev.y} 
                                            x2={p.x} 
                                            y2={p.y} 
                                            stroke="var(--accent-cyan)" 
                                            strokeWidth="2" 
                                            strokeLinecap="round" 
                                          />
                                        );
                                      })}
                                      {signatureLines.length === 0 && (
                                        <text x="50%" y="55%" textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize="10px">
                                          Sol tık basılı tutarak imzalayın
                                        </text>
                                      )}
                                    </svg>
                                  </div>
                                </div>

                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ padding: '6px 12px', fontSize: '11px', flex: 1, cursor: 'pointer' }}
                                    onClick={() => setSignatureLines([])}
                                  >
                                    Temizle
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-primary"
                                    style={{ 
                                      padding: '6px 12px', 
                                      fontSize: '11px', 
                                      flex: 2, 
                                      background: 'linear-gradient(135deg, var(--accent-green), #059669)',
                                      border: 'none',
                                      fontWeight: '700',
                                      cursor: 'pointer'
                                    }}
                                    onClick={() => handleConfirmSignature(req.id)}
                                  >
                                    İmzala & Onayla
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  style={{ padding: '6px 12px', fontSize: '11px', color: 'var(--accent-red)', borderColor: 'transparent', background: 'transparent', cursor: 'pointer' }}
                                  onClick={() => setActiveSigningQuoteId(null)}
                                >
                                  İptal Et
                                </button>
                              </div>
                            ) : (
                              <div style={{display: 'flex', gap: '8px'}}>
                                <button 
                                  className="btn btn-primary"
                                  style={{
                                    flex: 1, 
                                    padding: '8px', 
                                    fontSize: '12px', 
                                    background: 'linear-gradient(135deg, var(--accent-green), #059669)',
                                    border: 'none',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                  }}
                                  onClick={() => handleClientApproveQuote(req.id)}
                                >
                                  Teklifi ONAYLA
                                </button>
                                <button 
                                  className="btn btn-secondary"
                                  style={{
                                    flex: 1, 
                                    padding: '8px', 
                                    fontSize: '12px', 
                                    borderColor: 'var(--accent-red)',
                                    color: 'var(--accent-red)',
                                    background: 'transparent',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                  }}
                                  onClick={() => handleClientRejectQuote(req.id)}
                                >
                                  REDDET
                                </button>
                              </div>
                            )
                          )}

                          {(req.status === 'Müşteri Onayladı' || req.status === 'Siparişe Dönüştü') && (
                            <span style={{fontSize: '12px', fontWeight: '700', color: 'var(--accent-green)', display: 'block', textAlign: 'center'}}>
                              ✓ Teklif Onaylandı & Sipariş Oluşturuldu
                            </span>
                          )}

                          {req.status === 'Reddedildi' && (
                            <span style={{fontSize: '12px', fontWeight: '700', color: 'var(--accent-red)', display: 'block', textAlign: 'center'}}>
                              ✗ Teklif Müşteri Tarafından Reddedildi
                            </span>
                          )}

                        </div>
                      );
                    })}

                    {quoteRequests.filter(r => r.status === 'Teklif Gönderildi' || r.status === 'Müşteri Onayladı' || r.status === 'Reddedildi' || r.status === 'Siparişe Dönüştü').length === 0 && (
                      <div style={{fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center', padding: '20px'}}>
                        Şu an e-posta kutunuzda gelen teklif bulunmuyor. Yönetici panelinden teklif hazırlayıp mail gönderin.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* AKILLI HESAPLAYICILAR VE MÜHENDİSLİK ASİSTANLARI (MÜŞTERİ SÜRÜMÜ) */}
              <div className="card" style={{marginTop: '32px', border: '1px solid rgba(0, 242, 254, 0.15)', background: 'radial-gradient(circle at 100% 0%, rgba(0, 242, 254, 0.03) 0%, transparent 40%), var(--bg-card)'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '24px'}}>
                  <div>
                    <div className="ai-pill" style={{alignSelf: 'flex-start', marginBottom: '8px'}}>
                      <Cpu size={12} /> Promek Müşteri Mühendislik Asistanı (AI Destekli)
                    </div>
                    <h3 style={{fontSize: '18px', fontWeight: '800'}}>Akıllı Mühendislik ve Uyum Asistanları</h3>
                    <p style={{fontSize: '13px', color: 'var(--text-secondary)'}}>Kullanmak istediğiniz servo-redüktör eşleşmesini yapın, emniyet perdesi mesafesini planlayın veya kablo kesitini hesaplayarak listenize ekleyin.</p>
                  </div>
                  <div style={{display: 'flex', background: 'var(--bg-primary)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)'}}>
                    <button 
                      type="button"
                      className={`btn ${activeAssistantTab === 'mechanical' ? 'btn-primary' : ''}`}
                      style={{padding: '8px 12px', fontSize: '11px', borderRadius: '6px', border: 'none', background: activeAssistantTab === 'mechanical' ? '' : 'transparent'}}
                      onClick={() => setActiveAssistantTab('mechanical')}
                    >
                      Mekanik Eşleştirici
                    </button>
                    <button 
                      type="button"
                      className={`btn ${activeAssistantTab === 'safety' ? 'btn-primary' : ''}`}
                      style={{padding: '8px 12px', fontSize: '11px', borderRadius: '6px', border: 'none', background: activeAssistantTab === 'safety' ? '' : 'transparent'}}
                      onClick={() => setActiveAssistantTab('safety')}
                    >
                      Emniyet Planlayıcı
                    </button>
                    <button 
                      type="button"
                      className={`btn ${activeAssistantTab === 'cable' ? 'btn-primary' : ''}`}
                      style={{padding: '8px 12px', fontSize: '11px', borderRadius: '6px', border: 'none', background: activeAssistantTab === 'cable' ? '' : 'transparent'}}
                      onClick={() => setActiveAssistantTab('cable')}
                    >
                      Kablo Hesaplayıcı
                    </button>
                  </div>
                </div>

                {/* 1. TAB: MECHANICAL MATCHING */}
                {activeAssistantTab === 'mechanical' && (() => {
                  const matchResult = getMechanicalMatchResult();
                  return (
                    <div className="grid-cols-3" style={{gap: '24px'}}>
                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>1. Motor ve Redüksiyon Oranı Seçimi</h4>
                        
                        <div className="form-group">
                          <label>Veichi Servo Motor Seti</label>
                          <select 
                            value={selectedServoForMatch} 
                            onChange={(e) => {
                              setSelectedServoForMatch(e.target.value);
                              if (e.target.value === 'm9') {
                                setSelectedRatioForMatch('5');
                              }
                            }}
                            className="form-control"
                          >
                            <option value="m4" style={{background: '#12121e'}}>Veichi 0.75 kW Servo (2.4 Nm)</option>
                            <option value="m9" style={{background: '#12121e'}}>Veichi 1.5 kW Servo (4.8 Nm)</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>İstenen Redüksiyon Oranı (i)</label>
                          <select 
                            value={selectedRatioForMatch} 
                            onChange={(e) => setSelectedRatioForMatch(e.target.value)}
                            className="form-control"
                            disabled={selectedServoForMatch === 'm9'}
                          >
                            <option value="5" style={{background: '#12121e'}}>1:5 Redüksiyon Oranı</option>
                            <option value="10" style={{background: '#12121e'}}>1:10 Redüksiyon Oranı (Sadece 0.75kW için)</option>
                          </select>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>2. Mekanik Analiz & Tork Hesaplama</h4>
                        
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px'}}>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Servo Nominal Tork:</span>
                            <strong>{matchResult.servoTorque}</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Motor Nominal Hız:</span>
                            <strong>3000 RPM</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '8px'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Seçilen Redüksiyon Oranı:</span>
                            <strong>i = {selectedRatioForMatch}</strong>
                          </div>
                          
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Çıkış Hızı (Teorik):</span>
                            <strong style={{color: 'var(--accent-cyan)'}}>{matchResult.outputSpeed}</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: '700'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Çıkış Torku (Verim %96):</span>
                            <strong style={{color: 'var(--accent-cyan)', fontSize: '14px'}}>{matchResult.outputTorque}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(0, 242, 254, 0.1)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                        <div>
                          <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>3. Fiziksel Flanş & Mil Eşleşmesi</h4>
                          
                          <div style={{display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Mil Ölçüsü: <strong>{matchResult.compatibility.shaft}</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Flanş Ölçüsü: <strong>{matchResult.compatibility.flange}</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px'}}>
                              <span className="badge badge-info" style={{padding: '2px 6px', fontSize: '10px'}}>AI</span>
                              <span style={{color: 'var(--accent-cyan)'}}>{matchResult.compatibility.torque}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <div>
                            <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>EŞLEŞEN REDÜKTÖR KODU</span>
                            <strong style={{fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent-cyan)'}}>{matchResult.gearboxCode}</strong>
                          </div>
                          <button 
                            type="button"
                            className="btn btn-primary"
                            style={{padding: '8px 16px', fontSize: '12px', fontWeight: '700'}}
                            onClick={() => addMatchedPairToQuote(selectedServoForMatch, matchResult.gearboxId)}
                          >
                            Çifti Malzeme Listeme Ekle
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 2. TAB: SAFETY PLANNING */}
                {activeAssistantTab === 'safety' && (() => {
                  const safetyResult = getSafetyCalculationResult();
                  return (
                    <div className="grid-cols-3" style={{gap: '24px'}}>
                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>1. Emniyet Zamanlama Girişleri</h4>
                        
                        <div className="form-group">
                          <label>Tehlikeli Bölge Duruş Süresi (T1 - ms)</label>
                          <input 
                            type="number" 
                            min="10" 
                            max="2000"
                            value={safetyT1} 
                            onChange={(e) => setSafetyT1(parseInt(e.target.value) || 0)}
                            className="form-control"
                          />
                        </div>

                        <div className="form-group">
                          <label>Işık Perdesi Tepki Süresi (T2 - ms)</label>
                          <input 
                            type="number" 
                            min="2" 
                            max="100"
                            value={safetyT2} 
                            onChange={(e) => setSafetyT2(parseInt(e.target.value) || 0)}
                            className="form-control"
                          />
                        </div>

                        <div className="form-group">
                          <label>Işık Perdesi Çözünürlüğü</label>
                          <select 
                            value={safetyResolution} 
                            onChange={(e) => setSafetyResolution(e.target.value)}
                            className="form-control"
                          >
                            <option value="14" style={{background: '#12121e'}}>14 mm (Parmak Koruma, C = 0mm)</option>
                            <option value="30" style={{background: '#12121e'}}>30 mm (El Koruma, C = 128mm)</option>
                          </select>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>2. TS EN ISO 13855 Hesaplama Detayı</h4>
                        
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px'}}>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Toplam Duruş Süresi (T):</span>
                            <strong>{safetyResult.totalStopTime}</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Operatör Yaklaşım Hızı (K):</span>
                            <strong>2000 mm/s</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '8px'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Ek Engel Katsayısı (C):</span>
                            <strong>{safetyResolution === '14' ? '0 mm' : '128 mm'}</strong>
                          </div>
                          
                          <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: '800', fontSize: '14px'}}>
                            <span>Emniyet Mesafesi (S):</span>
                            <strong style={{color: 'var(--accent-cyan)'}}>{safetyResult.safetyDistance}</strong>
                          </div>
                          <span style={{fontSize: '10px', color: 'var(--text-secondary)', display: 'block', marginTop: '6px'}}>
                            * Işık perdesini tehlikeli alandan en az bu uzaklığa monte etmelisiniz.
                          </span>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(0, 242, 254, 0.1)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                        <div>
                          <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>3. Önerilen Güvenlik Paketi</h4>
                          
                          <div style={{display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Perde: <strong>{safetyResult.curtainCode}</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Röle: <strong>Pilz PNOZ s4 (24VDC)</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px'}}>
                              <span className="badge badge-info" style={{padding: '2px 6px', fontSize: '10px'}}>STANDART</span>
                              <span style={{color: 'var(--accent-cyan)'}}>{safetyResult.standards}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <div>
                            <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>TOPLAM MALZEME BEDELİ</span>
                            <strong style={{fontSize: '14px', color: 'var(--accent-cyan)'}}>{safetyResult.curtainPrice + safetyResult.relayPrice} EUR</strong>
                          </div>
                          <button 
                            type="button"
                            className="btn btn-primary"
                            style={{padding: '8px 16px', fontSize: '12px', fontWeight: '700'}}
                            onClick={() => addSafetyItemsToQuote(safetyResult.curtainId, safetyResult.relayId)}
                          >
                            Paketi Malzeme Listeme Ekle
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 3. TAB: CABLE SIZING */}
                {activeAssistantTab === 'cable' && (() => {
                  const cableResult = getCableCalculationResult();
                  return (
                    <div className="grid-cols-3" style={{gap: '24px'}}>
                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>1. Güç & Uzunluk Parametreleri</h4>
                        
                        <div className="form-group">
                          <label>Yük Gücü (Servo / Asenkron)</label>
                          <select 
                            value={cablePower} 
                            onChange={(e) => setCablePower(e.target.value)}
                            className="form-control"
                          >
                            <option value="0.75" style={{background: '#12121e'}}>0.75 kW (Motor Akımı: ~2.4A)</option>
                            <option value="1.5" style={{background: '#12121e'}}>1.5 kW (Motor Akımı: ~4.5A)</option>
                            <option value="4.0" style={{background: '#12121e'}}>4.0 kW (Motor Akımı: ~9.0A)</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Hat Kablo Uzunluğu (L - Metre)</label>
                          <input 
                            type="number" 
                            min="2" 
                            max="200"
                            value={cableLength} 
                            onChange={(e) => setCableLength(parseInt(e.target.value) || 10)}
                            className="form-control"
                          />
                        </div>

                        <div className="form-group">
                          <label>Tercih Edilen Kablo Kesiti (mm²)</label>
                          <select 
                            value={cableCrossSection} 
                            onChange={(e) => setCableCrossSection(e.target.value)}
                            className="form-control"
                          >
                            <option value="1.5" style={{background: '#12121e'}}>1.5 mm² Bakır Kesit</option>
                            <option value="2.5" style={{background: '#12121e'}}>2.5 mm² Bakır Kesit</option>
                          </select>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'}}>
                        <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>2. Gerilim Düşümü & Kayıp Hesabı</h4>
                        
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px'}}>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Kullanılan Akım (I):</span>
                            <strong>{cableResult.current}</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Gerilim Seviyesi (U):</span>
                            <strong>380 V Trifaze</strong>
                          </div>
                          <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '8px'}}>
                            <span style={{color: 'var(--text-secondary)'}}>Hesaplanan Gerilim Düşümü (e%):</span>
                            <strong style={{color: cableResult.isSafe ? 'var(--accent-green)' : 'var(--accent-red)'}}>{cableResult.voltageDrop}</strong>
                          </div>
                          
                          <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: '700'}}>
                            <span>Gerilim Düşümü Sınırı (Maks %1.5):</span>
                            <span className={`badge ${cableResult.isSafe ? 'badge-success' : 'badge-danger'}`} style={{fontSize: '11px'}}>
                              {cableResult.isSafe ? 'Uygundur' : 'Kesit Yetersiz!'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="card" style={{background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(0, 242, 254, 0.1)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                        <div>
                          <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>3. Önerilen Birtaş Kablo</h4>
                          
                          <div style={{display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Kablo Tipi: <strong>Birtaş {cableResult.cableCode}</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                              <span className="badge badge-success" style={{padding: '2px 6px', fontSize: '10px'}}>OK</span>
                              <span>Akım Sınırı: <strong>Güvenli Taşıma Kapasitesi</strong></span>
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px'}}>
                              <span className="badge badge-info" style={{padding: '2px 6px', fontSize: '10px'}}>STANDART</span>
                              <span style={{color: 'var(--accent-cyan)'}}>{cableResult.standards}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <div>
                            <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>METRE BİRİM FİYATI / TOPLAM</span>
                            <strong style={{fontSize: '14px', color: 'var(--accent-cyan)'}}>{cableResult.cablePrice} EUR / {(cableResult.cablePrice * cableLength).toFixed(1)} EUR</strong>
                          </div>
                          <button 
                            type="button"
                            className="btn btn-primary"
                            style={{padding: '8px 16px', fontSize: '12px', fontWeight: '700'}}
                            onClick={() => addCableItemsToQuote(cableResult.cableId, cableLength)}
                          >
                            Kabloyu Malzeme Listeme Ekle
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

              </div>
            </div>
            )}
          </section>
        )}

        {/* TAB 10: ENGINEERING & IOT MODULE */}
        {activeTab === 'engineering' && (
          <section>
            <div className="content-header">
              <div className="header-title-section">
                <h1>Mühendislik ve IoT Operasyon Yönetimi</h1>
                <p>EPLAN CAD projelerini içe aktarın, retrofit maliyetlerini analiz edin, haberleşme register kodlarını üretin ve sahadaki IoT arızalarını canlı izleyip Logo ERP ile koordine edin.</p>
              </div>
              <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                <button 
                  className="btn btn-secondary" 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderColor: showGuides['engineering'] ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                    boxShadow: showGuides['engineering'] ? 'var(--glow-cyan)' : 'none',
                    background: showGuides['engineering'] ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.03)',
                    padding: '10px 16px',
                    borderRadius: '8px'
                  }}
                  onClick={() => toggleGuide('engineering')}
                >
                  <Info size={16} className={showGuides['engineering'] ? 'text-cyan' : ''} />
                  Kılavuz & Nasıl Çalışır?
                </button>
                <div style={{display: 'flex', background: 'var(--bg-card)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '4px'}}>
                  <button 
                    className={`btn ${activeEngSubTab === 'bom' ? 'btn-primary' : ''}`}
                    style={{padding: '8px 12px', borderRadius: '6px', border: 'none', background: activeEngSubTab === 'bom' ? '' : 'transparent', color: activeEngSubTab === 'bom' ? '#000' : 'var(--text-secondary)'}}
                    onClick={() => setActiveEngSubTab('bom')}
                  >
                    <Upload size={14} style={{marginRight: '6px', verticalAlign: 'middle'}} /> EPLAN CAD Eşleme
                  </button>
                  <button 
                    className={`btn ${activeEngSubTab === 'cabinet' ? 'btn-primary' : ''}`}
                    style={{padding: '8px 12px', borderRadius: '6px', border: 'none', background: activeEngSubTab === 'cabinet' ? '' : 'transparent', color: activeEngSubTab === 'cabinet' ? '#000' : 'var(--text-secondary)'}}
                    onClick={() => setActiveEngSubTab('cabinet')}
                  >
                    <Layers size={14} style={{marginRight: '6px', verticalAlign: 'middle'}} /> 3D Pano Tasarımı
                  </button>
                  <button 
                    className={`btn ${activeEngSubTab === 'retrofit' ? 'btn-primary' : ''}`}
                    style={{padding: '8px 12px', borderRadius: '6px', border: 'none', background: activeEngSubTab === 'retrofit' ? '' : 'transparent', color: activeEngSubTab === 'retrofit' ? '#000' : 'var(--text-secondary)'}}
                    onClick={() => setActiveEngSubTab('retrofit')}
                  >
                    <Wrench size={14} style={{marginRight: '6px', verticalAlign: 'middle'}} /> Retrofit Analizi
                  </button>
                  <button 
                    className={`btn ${activeEngSubTab === 'tags' ? 'btn-primary' : ''}`}
                    style={{padding: '8px 12px', borderRadius: '6px', border: 'none', background: activeEngSubTab === 'tags' ? '' : 'transparent', color: activeEngSubTab === 'tags' ? '#000' : 'var(--text-secondary)'}}
                    onClick={() => setActiveEngSubTab('tags')}
                  >
                    <FileSpreadsheet size={14} style={{marginRight: '6px', verticalAlign: 'middle'}} /> Tag Jeneratörü
                  </button>
                  <button 
                    className={`btn ${activeEngSubTab === 'iot' ? 'btn-primary' : ''}`}
                    style={{padding: '8px 12px', borderRadius: '6px', border: 'none', background: activeEngSubTab === 'iot' ? '' : 'transparent', color: activeEngSubTab === 'iot' ? '#000' : 'var(--text-secondary)'}}
                    onClick={() => setActiveEngSubTab('iot')}
                  >
                    <Activity size={14} style={{marginRight: '6px', verticalAlign: 'middle'}} /> IoT Saha Arıza
                  </button>
                  <button 
                    className={`btn ${activeEngSubTab === 'topology' ? 'btn-primary' : ''}`}
                    style={{padding: '8px 12px', borderRadius: '6px', border: 'none', background: activeEngSubTab === 'topology' ? '' : 'transparent', color: activeEngSubTab === 'topology' ? '#000' : 'var(--text-secondary)'}}
                    onClick={() => setActiveEngSubTab('topology')}
                  >
                    <Shield size={14} style={{marginRight: '6px', verticalAlign: 'middle'}} /> Siber Topoloji (OT)
                  </button>
                  <button 
                    className={`btn ${activeEngSubTab === 'sld' ? 'btn-primary' : ''}`}
                    style={{padding: '8px 12px', borderRadius: '6px', border: 'none', background: activeEngSubTab === 'sld' ? '' : 'transparent', color: activeEngSubTab === 'sld' ? '#000' : 'var(--text-secondary)'}}
                    onClick={() => { playSynthSound('click'); setActiveEngSubTab('sld'); }}
                  >
                    <Zap size={14} style={{marginRight: '6px', verticalAlign: 'middle'}} /> Tek Hat Şeması (SLD)
                  </button>
                  <button 
                    className={`btn ${activeEngSubTab === 'plc' ? 'btn-primary' : ''}`}
                    style={{padding: '8px 12px', borderRadius: '6px', border: 'none', background: activeEngSubTab === 'plc' ? '' : 'transparent', color: activeEngSubTab === 'plc' ? '#000' : 'var(--text-secondary)'}}
                    onClick={() => { playSynthSound('click'); setActiveEngSubTab('plc'); }}
                  >
                    <Brain size={14} style={{marginRight: '6px', verticalAlign: 'middle'}} /> PLC G/Ç Eşleme
                  </button>
                </div>
              </div>
            </div>

            {renderModuleGuide('engineering')}

            {/* SUBTAB 1: EPLAN CAD BOM IMPORT */}
            {activeEngSubTab === 'bom' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                <div className="card" style={{gridColumn: 'span 1'}}>
                  <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>CAD Projesi Yükleme</h3>
                  <p style={{fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px'}}>EPLAN programından aldığınız CSV/Excel malzeme listesini (BOM) yükleyerek Logo ERP stok kodlarıyla otomatik eşleştirin.</p>
                  
                  <div 
                    className={isBomImporting ? "active-scan-container" : ""}
                    style={{
                      border: '2px dashed var(--border-color)',
                      borderRadius: '8px',
                      padding: '30px 20px',
                      textAlign: 'center',
                      background: 'rgba(255,255,255,0.01)',
                      marginBottom: '20px',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                    onClick={() => handleSimulateBomUpload('promek_eplan_export_2026.csv')}
                  >
                    <Upload size={32} style={{color: 'var(--accent-cyan)', marginBottom: '12px'}} />
                    <strong style={{display: 'block', fontSize: '13px', marginBottom: '4px'}}>EPLAN Dosyası Seçin</strong>
                    <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Sürükleyip bırakın veya simüle etmek için tıklayın</span>
                  </div>

                  {eplanFile && (
                    <div style={{background: 'rgba(0, 242, 254, 0.05)', border: '1px solid rgba(0, 242, 254, 0.2)', padding: '12px', borderRadius: '6px', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <div>
                        <span style={{color: 'var(--text-secondary)'}}>Yüklenen Dosya:</span>
                        <strong style={{display: 'block', color: 'var(--accent-cyan)'}}>{eplanFile}</strong>
                      </div>
                      <button 
                        className="btn btn-secondary" 
                        style={{padding: '4px 8px', fontSize: '10px'}}
                        onClick={() => { setEplanFile(null); setEplanParsedItems([]); }}
                      >
                        Temizle
                      </button>
                    </div>
                  )}

                  {isBomImporting && (
                    <div style={{textAlign: 'center', padding: '10px 0'}}>
                      <span style={{fontSize: '12px', color: 'var(--accent-cyan)'}}>Logo stok veritabanı taranıyor...</span>
                    </div>
                  )}
                </div>

                <div className={`card ${isBomImporting ? "active-scan-container" : ""}`} style={{gridColumn: 'span 2'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                    <h3 style={{fontSize: '16px', fontWeight: '700'}}>Eşleştirilmiş Malzeme Listesi (BOM)</h3>
                    {eplanParsedItems.length > 0 && (
                      <div style={{display: 'flex', gap: '8px'}}>
                        <button 
                          className="btn btn-secondary"
                          style={{padding: '8px 12px', fontSize: '12px'}}
                          onClick={handleCreatePurchaseRequestForMissing}
                        >
                          Eksik Stokları Satın Alma Talebi Yap
                        </button>
                        <button 
                          className="btn btn-primary"
                          style={{padding: '8px 12px', fontSize: '12px'}}
                          onClick={handleAddEplanToQuote}
                        >
                          Teklif Formuna Aktar
                        </button>
                      </div>
                    )}
                  </div>

                  {eplanParsedItems.length === 0 ? (
                    <div style={{textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)', fontSize: '14px'}}>
                      Lütfen soldaki alandan bir CAD / EPLAN projesi dosyası simüle ederek yükleyin.
                    </div>
                  ) : (
                    <div style={{overflowX: 'auto'}}>
                      <table className="table" style={{width: '100%', fontSize: '12px'}}>
                        <thead>
                          <tr>
                            <th>Proje Etiketi (Tag)</th>
                            <th>CAD Kodu</th>
                            <th>Açıklama</th>
                            <th>Miktar</th>
                            <th>Logo Stok Eşleşmesi</th>
                            <th>Durum</th>
                            <th>Birim Fiyat</th>
                          </tr>
                        </thead>
                        <tbody>
                          {eplanParsedItems.map((item, idx) => (
                            <tr key={idx}>
                              <td><strong>{item.tag}</strong></td>
                              <td style={{fontFamily: 'var(--font-mono)'}}>{item.code}</td>
                              <td>{item.desc}</td>
                              <td style={{textAlign: 'center'}}>{item.qty}</td>
                              <td>
                                {item.matchId ? (
                                  <div>
                                    <strong style={{color: 'var(--accent-cyan)'}}>{item.matchName}</strong>
                                    {item.matchNote && <span style={{display: 'block', fontSize: '10px', color: 'var(--text-secondary)'}}>{item.matchNote}</span>}
                                  </div>
                                ) : (
                                  <span style={{color: 'var(--accent-red)'}}>Eşleşme Bulunamadı!</span>
                                )}
                              </td>
                              <td>
                                <span className={`badge ${
                                  item.matchStatus === 'OK' ? 'badge-success' : (item.matchStatus === 'IKAME' ? 'badge-info' : 'badge-danger')
                                }`} style={{fontSize: '10px'}}>
                                  {item.matchStatus === 'OK' ? 'Birebir Uyum' : (item.matchStatus === 'IKAME' ? 'İkame Eşleşti' : 'Stok Dışı / Eksik')}
                                </span>
                              </td>
                              <td style={{textAlign: 'right'}}>{item.price ? `${item.price} EUR` : '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBTAB 1.5: 3D CABINET CONFIGURATOR */}
            {activeEngSubTab === 'cabinet' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                <div style={{gridColumn: 'span 1', display: 'flex', flexDirection: 'column', gap: '24px'}}>
                  <div className="card" style={{width: '100%'}}>
                    <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>Pano Yerleşim Modülleri</h3>
                  <p style={{fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px'}}>Logo ERP stok kartlarından fiziksel ebatları çekerek DIN rayı üzerindeki yerleşimi simüle edin.</p>
                  
                  <div className="form-group">
                    <label>Eklenecek Otomasyon Elemanı</label>
                    <select 
                      value={selectedCabinetTool} 
                      onChange={(e) => setSelectedCabinetTool(e.target.value)} 
                      className="form-control"
                    >
                      <option value="m5">Fatek PLC FBs-24MCT (100 mm - 180 EUR)</option>
                      <option value="m2">Pilz Emniyet Rölesi PNOZ s4 (60 mm - 120 EUR)</option>
                      <option value="m3">Phoenix Contact UK-5N Klemens (8 mm - 0.85 EUR)</option>
                      <option value="m4">Veichi Servo Sürücü (75 mm - 380 EUR)</option>
                      <option value="m6">Emas Acil Durdurma Butonu (40 mm - 15 EUR)</option>
                    </select>
                  </div>

                  <div style={{display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px'}}>
                    <button 
                      className="btn btn-primary"
                      style={{width: '100%', padding: '12px', fontWeight: '700'}}
                      onClick={() => {
                        playSynthSound('click');
                        const mat = materialsCatalog.find(m => m.id === selectedCabinetTool);
                        if (!mat) return;
                        
                        let width = 40;
                        if (mat.id === 'm5') width = 100;
                        else if (mat.id === 'm2') width = 60;
                        else if (mat.id === 'm3') width = 8;
                        else if (mat.id === 'm4') width = 75;
                        
                        const totalUsed = cabinetItems.reduce((acc, item) => acc + item.width, 0);
                        if (totalUsed + width > 500) {
                          playSynthSound('error');
                          alert('HATA: Ray genişlik sınırı (500 mm) aşıldı! Lütfen önce bazı parçaları temizleyin.');
                          return;
                        }

                        const newItem = {
                          id: `c_${Date.now()}`,
                          type: mat.brand.toLowerCase(),
                          name: `${mat.brand} ${mat.partNumber}`,
                          width: width,
                          x: totalUsed + 20,
                          y: 15,
                          materialId: mat.id
                        };
                        setCabinetItems([...cabinetItems, newItem]);
                        playSynthSound('success');
                      }}
                    >
                      Bileşeni DIN Rayına Ekle
                    </button>
                    
                    <button 
                      className="btn btn-secondary"
                      style={{width: '100%', padding: '10px', color: 'var(--accent-red)', borderColor: 'rgba(239, 68, 68, 0.2)'}}
                      onClick={() => {
                        playSynthSound('click');
                        setCabinetItems([]);
                      }}
                    >
                      Bileşenleri Temizle
                    </button>

                    <button 
                      className="btn btn-secondary"
                      style={{width: '100%', padding: '10px', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan)', marginTop: '20px'}}
                      onClick={() => {
                        playSynthSound('success');
                        const newQuoteItems = cabinetItems.map(item => ({
                          materialId: item.materialId,
                          qty: 1
                        }));
                        const tempQuote = {
                          id: `TEK-${Date.now().toString().substring(8)}`,
                          companyName: 'Pano Yerleşim Taslağı',
                          contactName: 'Mühendislik Departmanı',
                          email: 'engineering@promek.com',
                          projectName: '3D Pano Tasarımı Kaynağı',
                          projectDesc: 'Yerleşim simülatöründen otomatik üretilmiş şalt listesi.',
                          requestedMaterials: newQuoteItems,
                          status: 'Yeni Talep',
                          date: new Date().toISOString().substring(0, 10),
                          currency: 'EUR',
                          aiMarkupSuggestion: 20,
                          aiUpsellSuggestion: 'Ray yerleşimi optimize edildi. İkame ürün kontrolü başarılı.',
                          customMarkup: 20,
                          isAiApproved: true
                        };
                        setQuoteRequests([tempQuote, ...quoteRequests]);
                        setSelectedQuoteId(tempQuote.id);
                        setActiveTab('quotes');
                      }}
                    >
                      Tasarımı Satış Teklifine Çevir
                    </button>
                  </div>
                  
                  {/* Close Selector Card */}
                  </div>

                  {/* Real-time Collaboration Comments Card */}
                  <div className="card" style={{width: '100%'}}>
                    <ProjectCollaboration 
                      activeComments={activeComments}
                      onAddComment={saveCommentToSupabase}
                      onRemoveComment={removeCommentFromSupabase}
                      onlineUsers={onlineUsers}
                    />
                  </div>
                </div>

                {/* Right Column: Isometric 3D Visualizer & Auto-Routing report */}
                <div style={{gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '24px'}}>
                  <div className="card" style={{display: 'flex', flexDirection: 'column', gap: '20px', width: '100%'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px'}}>
                    <div>
                      <h3 style={{fontSize: '16px', fontWeight: '700', color: '#fff'}}>İzometrik 3D Pano Tasarımı ve Termal IoT İzleme</h3>
                      <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Çift Kanallı DIN Rayı Genişliği: 500 mm</span>
                    </div>
                    
                    <div style={{display: 'flex', gap: '8px'}}>
                      <button 
                        className="btn" 
                        style={{
                          background: wireRoutingActive ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255,255,255,0.03)',
                          borderColor: wireRoutingActive ? 'var(--accent-cyan)' : 'var(--border-color)',
                          color: wireRoutingActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                          fontSize: '11.5px',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                          fontWeight: '700',
                          transition: 'all 0.3s ease'
                        }}
                        onClick={() => {
                          playSynthSound('success');
                          setWireRoutingActive(!wireRoutingActive);
                        }}
                      >
                        <GitBranch size={13} />
                        {wireRoutingActive ? 'Kabloları Gizle' : 'Kablolaj Çiz (Auto-Route)'}
                      </button>

                      <button 
                        className="btn" 
                        style={{
                          background: cabinetThermalView ? 'rgba(244, 63, 94, 0.15)' : 'rgba(255,255,255,0.03)',
                          borderColor: cabinetThermalView ? 'var(--accent-red)' : 'var(--border-color)',
                          color: cabinetThermalView ? 'var(--accent-red)' : 'var(--text-secondary)',
                          fontSize: '11.5px',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                          fontWeight: '700',
                          transition: 'all 0.3s ease'
                        }}
                        onClick={() => {
                          playSynthSound('click');
                          setCabinetThermalView(!cabinetThermalView);
                        }}
                      >
                        <Zap size={13} />
                        {cabinetThermalView ? 'Normal Görünüm' : 'Termal Görünüm (Heatmap)'}
                      </button>
                    </div>
                  </div>

                  <div style={{
                    background: 'rgba(5,5,10,0.6)',
                    borderRadius: '8px',
                    padding: '24px 16px',
                    border: '1px solid var(--border-color)',
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '340px'
                  }}>
                    {/* Futuristic Grid Background Overlay */}
                    <div style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(circle, rgba(0, 242, 254, 0.01) 0%, transparent 80%), linear-gradient(rgba(255,255,255,0.005) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.005) 1px, transparent 1px)', backgroundSize: '100% 100%, 20px 20px, 20px 20px', pointerEvents: 'none'}} />
                    
                    {/* SVG 3D Canvas */}
                    <svg onClick={handleSvgClick} viewBox="0 0 520 300" style={{width: '100%', height: '100%', overflow: 'visible'}}>
                      {/* Backing metal panel with grids */}
                      <rect x="5" y="5" width="510" height="290" rx="6" fill="#08080f" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                      
                      {/* 3D Cable Ducts */}
                      {/* Duct 1 (Top) */}
                      <rect x="15" y="15" width="490" height="16" fill="#1e1e24" rx="2" stroke="rgba(255,255,255,0.08)" />
                      {[...Array(24)].map((_, i) => (
                        <rect key={`d1-${i}`} x={25 + i * 20} y="15" width="4" height="8" fill="#0a0a0f" />
                      ))}
                      
                      {/* Duct 2 (Middle) */}
                      <rect x="15" y="140" width="490" height="16" fill="#1e1e24" rx="2" stroke="rgba(255,255,255,0.08)" />
                      {[...Array(24)].map((_, i) => (
                        <rect key={`d2-${i}`} x={25 + i * 20} y="140" width="4" height="8" fill="#0a0a0f" />
                      ))}

                      {/* Duct 3 (Bottom) */}
                      <rect x="15" y="265" width="490" height="16" fill="#1e1e24" rx="2" stroke="rgba(255,255,255,0.08)" />
                      {[...Array(24)].map((_, i) => (
                        <rect key={`d3-${i}`} x={25 + i * 20} y="265" width="4" height="8" fill="#0a0a0f" />
                      ))}

                      {/* 3D DIN Rail 1 (Top) */}
                      <g transform="translate(0, 0)">
                        {/* Rail Shadow */}
                        <rect x="15" y="85" width="490" height="12" fill="rgba(0,0,0,0.5)" filter="blur(2px)" />
                        {/* Rail Body */}
                        <path d="M 15 80 L 505 80 L 505 92 L 15 92 Z" fill="linear-gradient(to bottom, #4b5563, #1f2937)" stroke="#374151" strokeWidth="0.5" />
                        <rect x="15" y="84" width="490" height="4" fill="#6b7280" />
                        {/* Rail Slots */}
                        {[...Array(32)].map((_, i) => (
                          <rect key={`s1-${i}`} x={20 + i * 15} y="85" width="6" height="2" fill="#111827" />
                        ))}
                      </g>

                      {/* 3D DIN Rail 2 (Bottom) */}
                      <g transform="translate(0, 125)">
                        {/* Rail Shadow */}
                        <rect x="15" y="85" width="490" height="12" fill="rgba(0,0,0,0.5)" filter="blur(2px)" />
                        {/* Rail Body */}
                        <path d="M 15 80 L 505 80 L 505 92 L 15 92 Z" fill="linear-gradient(to bottom, #4b5563, #1f2937)" stroke="#374151" strokeWidth="0.5" />
                        <rect x="15" y="84" width="490" height="4" fill="#6b7280" />
                        {/* Rail Slots */}
                        {[...Array(32)].map((_, i) => (
                          <rect key={`s2-${i}`} x={20 + i * 15} y="85" width="6" height="2" fill="#111827" />
                        ))}
                      </g>

                      {/* Component Rendering Logic */}
                      {(() => {
                        const topRailItems = [];
                        const bottomRailItems = [];
                        let topX = 30;
                        let bottomX = 30;

                        cabinetItems.forEach((item) => {
                          const isTop = item.type.includes('fatek') || item.type.includes('veichi');
                          if (isTop) {
                            topRailItems.push({ ...item, targetX: topX, railY: 86 });
                            topX += item.width + 16;
                          } else {
                            bottomRailItems.push({ ...item, targetX: bottomX, railY: 211 });
                            bottomX += item.width + 16;
                          }
                        });

                        const allChamberItems = [...topRailItems, ...bottomRailItems];

                        return allChamberItems.map((item) => {
                          const rx = item.targetX;
                          const ry = item.railY;
                          const w = item.width;
                          const h = 76; // Height of module

                          // Define default isometric projection colors
                          let faceFront = '#1e3a8a';
                          let faceTop = '#2563eb';
                          let faceSide = '#172554';
                          let brandName = 'FATEK';
                          let itemColor = 'var(--accent-cyan)';
                          let thermalTemp = '24°C';

                          if (item.type.includes('pilz')) {
                            faceFront = '#854d0e';
                            faceTop = '#eab308';
                            faceSide = '#422006';
                            brandName = 'PILZ';
                            itemColor = 'var(--accent-red)';
                            thermalTemp = '37°C';
                          } else if (item.type.includes('phoenix')) {
                            faceFront = '#581c87';
                            faceTop = '#7c3aed';
                            faceSide = '#3b0764';
                            brandName = 'PHOENIX';
                            itemColor = 'var(--accent-purple)';
                            thermalTemp = '26°C';
                          } else if (item.type.includes('veichi')) {
                            faceFront = '#334155';
                            faceTop = '#475569';
                            faceSide = '#0f172a';
                            brandName = 'VEICHI';
                            itemColor = 'var(--accent-blue)';
                            thermalTemp = '48°C';
                          } else if (item.type.includes('emas')) {
                            faceFront = '#991b1b';
                            faceTop = '#ef4444';
                            faceSide = '#450a0a';
                            brandName = 'EMAS';
                            itemColor = 'var(--accent-warning)';
                            thermalTemp = '22°C';
                          }

                          // Override color with infrared heatmap colors if thermalView is active!
                          if (cabinetThermalView) {
                            if (item.type.includes('veichi')) {
                              faceFront = '#dc2626'; faceTop = '#ef4444'; faceSide = '#7f1d1d';
                            } else if (item.type.includes('fatek')) {
                              faceFront = '#ea580c'; faceTop = '#f97316'; faceSide = '#7c2d12';
                            } else if (item.type.includes('pilz')) {
                              faceFront = '#ca8a04'; faceTop = '#eab308'; faceSide = '#713f12';
                            } else if (item.type.includes('phoenix')) {
                              faceFront = '#16a34a'; faceTop = '#22c55e'; faceSide = '#14532d';
                            } else {
                              faceFront = '#2563eb'; faceTop = '#3b82f6'; faceSide = '#172554';
                            }
                          }

                          const depth = 6;

                          return (
                            <g key={item.id} style={{transition: 'all 0.3s ease'}}>
                              {/* 3D Component Shadow under module */}
                              <rect x={rx + depth} y={ry - h/2 + 2} width={w} height={h} fill="rgba(0,0,0,0.4)" rx="2" />
                              
                              {/* Connections/Wires to duct (cyan routing line) */}
                              <line x1={rx + w/2} y1={ry - h/2} x2={rx + w/2} y2={ry - h/2 - 20} stroke="var(--accent-cyan)" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.6" />
                              <line x1={rx + w/2} y1={ry + h/2} x2={rx + w/2} y2={ry + h/2 + 20} stroke="var(--accent-cyan)" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.6" />
                              
                              {/* Right Face (3D Side) */}
                              <polygon 
                                points={`
                                  ${rx + w},${ry - h/2} 
                                  ${rx + w + depth},${ry - h/2 - depth} 
                                  ${rx + w + depth},${ry + h/2 - depth} 
                                  ${rx + w},${ry + h/2}
                                `} 
                                fill={faceSide} 
                                stroke="rgba(255,255,255,0.06)"
                                strokeWidth="0.5"
                              />

                              {/* Top Face (3D Roof) */}
                              <polygon 
                                points={`
                                  ${rx},${ry - h/2} 
                                  ${rx + depth},${ry - h/2 - depth} 
                                  ${rx + w + depth},${ry - h/2 - depth} 
                                  ${rx + w},${ry - h/2}
                                `} 
                                fill={faceTop}
                                stroke="rgba(255,255,255,0.06)"
                                strokeWidth="0.5"
                              />

                              {/* Front Face */}
                              <rect 
                                x={rx} 
                                y={ry - h/2} 
                                width={w} 
                                height={h} 
                                rx="1" 
                                fill={faceFront} 
                                stroke="rgba(255,255,255,0.1)" 
                                strokeWidth="0.5" 
                              />

                              {/* Component Label Text */}
                              {w >= 25 && (
                                <g>
                                  <text x={rx + 4} y={ry - h/2 + 14} fill="#fff" fontSize="7px" fontWeight="800" fontFamily="var(--font-mono)">{brandName}</text>
                                  <text x={rx + 4} y={ry - h/2 + 24} fill="rgba(255,255,255,0.6)" fontSize="6px">{item.name.split(' ')[1]}</text>
                                </g>
                              )}
                              
                              {/* Physical size display inside */}
                              {w >= 30 && (
                                <text x={rx + 4} y={ry + h/2 - 6} fill={cabinetThermalView ? '#fff' : itemColor} fontSize="6px" fontWeight="bold" fontFamily="var(--font-mono)">
                                  {cabinetThermalView ? thermalTemp : `${w}mm`}
                                </text>
                              )}

                              {/* Status LED Indicators */}
                              {w >= 30 && (
                                <g transform={`translate(${rx + w - 12}, ${ry - h/2 + 6})`}>
                                  <circle cx="0" cy="0" r="1.8" className="led-blink-green" />
                                  <circle cx="5" cy="0" r="1.8" className="led-blink-yellow" />
                                  {item.type.includes('pilz') && scadaEstopTriggered && (
                                    <circle cx="2.5" cy="5" r="1.8" className="led-blink-red" />
                                  )}
                                </g>
                              )}

                              {/* Delete button (Interactive overlays on hover) */}
                              <g 
                                transform={`translate(${rx + w - 8}, ${ry + h/2 - 8})`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                  playSynthSound('click');
                                  setCabinetItems(cabinetItems.filter(c => c.id !== item.id));
                                }}
                              >
                                <circle cx="4" cy="4" r="4.5" fill="rgba(0,0,0,0.6)" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
                                <line x1="2" y1="2" x2="6" y2="6" stroke="#fff" strokeWidth="0.6" />
                                <line x1="6" y1="2" x2="2" y2="6" stroke="#fff" strokeWidth="0.6" />
                              </g>
                            </g>
                          );
                        });
                      })()}

                      {/* Otomatik Kablonaj (Wire Routing & Duct Heatmap) */}
                      {wireRoutingActive && (
                        <g opacity="0.85">
                          {/* Cable duct heatmaps */}
                          {/* Top Duct Heatmap */}
                          <rect x="15" y="15" width="490" height="16" fill="rgba(72, 187, 120, 0.25)" stroke="#48bb78" strokeWidth="1" />
                          {/* Middle Duct Heatmap */}
                          <rect x="15" y="140" width="490" height="16" fill="rgba(245, 158, 11, 0.3)" stroke="#f59e0b" strokeWidth="1" />
                          {/* Bottom Duct Heatmap */}
                          <rect x="15" y="265" width="490" height="16" fill="rgba(72, 187, 120, 0.2)" stroke="#48bb78" strokeWidth="1" />

                          {/* Animated Wire paths */}
                          <path 
                            d="M 80,120 L 80,148 L 220,148 L 220,195" 
                            fill="none" 
                            stroke="#00f2fe" 
                            strokeWidth="2.5" 
                            strokeDasharray="5 5" 
                            filter="url(#glow-cyan)"
                            style={{ animation: 'dash 6s linear infinite' }}
                          />
                          <path 
                            d="M 120,120 L 120,148 L 300,148 L 300,195" 
                            fill="none" 
                            stroke="#38a169" 
                            strokeWidth="2" 
                            strokeDasharray="4 4" 
                            filter="url(#glow-cyan)"
                            style={{ animation: 'dash 10s linear infinite' }}
                          />
                          <path 
                            d="M 220,248 L 220,273 L 420,273 L 420,248" 
                            fill="none" 
                            stroke="#ecc94b" 
                            strokeWidth="1.8" 
                            strokeDasharray="4 4" 
                            filter="url(#glow-cyan)"
                            style={{ animation: 'dash 8s linear infinite' }}
                          />
                          <path 
                            d="M 320,120 L 320,148 L 450,148 L 450,195" 
                            fill="none" 
                            stroke="#f56565" 
                            strokeWidth="2" 
                            strokeDasharray="4 4" 
                            filter="url(#glow-cyan)"
                            style={{ animation: 'dash 5s linear infinite' }}
                          />
                        </g>
                      )}

                      {/* Figma-Style Comments Pins on Cabinet SVG */}
                      {activeComments.map(comment => (
                        <g 
                          key={comment.id} 
                          transform={`translate(${comment.x}, ${comment.y})`}
                          style={{ cursor: 'pointer' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            playSynthSound('click');
                            alert(`PIN #${comment.id} GERİ BİLDİRİM:\n"${comment.text}"\n\nYazan: ${comment.author}`);
                          }}
                        >
                          <circle cx="0" cy="0" r="9" fill="var(--accent-red)" filter="url(#glow-red)" stroke="#fff" strokeWidth="1" />
                          <text x="0" y="3" fill="#fff" fontSize="8px" fontWeight="900" textAnchor="middle">
                            {comment.id}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>

                  <div className="grid-cols-4" style={{gap: '12px'}}>
                    <div style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '12px', borderRadius: '8px', textAlign: 'center'}}>
                      <span style={{fontSize: '10px', color: 'var(--text-secondary)', display: 'block'}}>TOPLAM LİMİT</span>
                      <strong style={{fontSize: '15px', color: '#fff'}}>500 mm</strong>
                    </div>
                    <div style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '12px', borderRadius: '8px', textAlign: 'center'}}>
                      <span style={{fontSize: '10px', color: 'var(--text-secondary)', display: 'block'}}>KULLANILAN EN</span>
                      <strong style={{fontSize: '15px', color: 'var(--accent-cyan)'}}>
                        {cabinetItems.reduce((acc, c) => acc + c.width, 0)} mm
                      </strong>
                    </div>
                    <div style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '12px', borderRadius: '8px', textAlign: 'center'}}>
                      <span style={{fontSize: '10px', color: 'var(--text-secondary)', display: 'block'}}>DOLULUK ORANI</span>
                      <strong style={{fontSize: '15px', color: 'var(--accent-cyan)'}}>
                        {Math.round((cabinetItems.reduce((acc, c) => acc + c.width, 0) / 500) * 100)}%
                      </strong>
                    </div>
                    <div style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '12px', borderRadius: '8px', textAlign: 'center'}}>
                      <span style={{fontSize: '10px', color: 'var(--text-secondary)', display: 'block'}}>TOPLAM BOM</span>
                      <strong style={{fontSize: '15px', color: 'var(--accent-blue)'}}>
                        {cabinetItems.reduce((acc, c) => {
                          const mat = materialsCatalog.find(m => m.id === c.materialId);
                          return acc + (mat ? mat.unitPrice : 0);
                        }, 0).toLocaleString()} EUR
                      </strong>
                    </div>
                  </div>
                  
                  {/* Close Right Column Visualizer Card */}
                  </div>

                  {wireRoutingActive && (
                    <div className="card" style={{animation: 'fadeIn 0.3s ease', width: '100%'}}>
                      <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>Otomatik Kablonaj (Auto-Routing) & Kanal Doluluk Raporu</h3>
                      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
                        <div>
                          <h4 style={{fontSize: '13px', fontWeight: '700', marginBottom: '12px'}}>Kablo Kanalı Doluluk Oranları (Heatmap Verileri)</h4>
                          <div style={{display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px'}}>
                            <div>
                              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '4px'}}>
                                <span>Üst Yatay Kablo Kanalı (Duct 1)</span>
                                <strong style={{color: '#48bb78'}}>%25 (Güvenli)</strong>
                              </div>
                              <div style={{background: 'rgba(255,255,255,0.05)', height: '6px', borderRadius: '3px'}}>
                                <div style={{background: '#48bb78', width: '25%', height: '100%', borderRadius: '3px'}} />
                              </div>
                            </div>
                            <div>
                              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '4px'}}>
                                <span>Orta Yatay Kablo Kanalı (Duct 2)</span>
                                <strong style={{color: '#ecc94b'}}>%68 (Orta Seviye)</strong>
                              </div>
                              <div style={{background: 'rgba(255,255,255,0.05)', height: '6px', borderRadius: '3px'}}>
                                <div style={{background: '#ecc94b', width: '68%', height: '100%', borderRadius: '3px'}} />
                              </div>
                            </div>
                            <div>
                              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '4px'}}>
                                <span>Alt Yatay Kablo Kanalı (Duct 3)</span>
                                <strong style={{color: '#48bb78'}}>%18 (Güvenli)</strong>
                              </div>
                              <div style={{background: 'rgba(255,255,255,0.05)', height: '6px', borderRadius: '3px'}}>
                                <div style={{background: '#48bb78', width: '18%', height: '100%', borderRadius: '3px'}} />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 style={{fontSize: '13px', fontWeight: '700', marginBottom: '12px'}}>Kablonaj & Metraj Metrikleri</h4>
                          <div style={{display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px', fontSize: '12px'}}>
                            <div style={{background: 'rgba(255,255,255,0.01)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)'}}>
                              <span style={{color: 'var(--text-secondary)', display: 'block', fontSize: '10px'}}>KONTROL KABLOLARI (24V)</span>
                              <strong style={{color: '#00f2fe', fontSize: '14px'}}>142 Metre</strong>
                            </div>
                            <div style={{background: 'rgba(255,255,255,0.01)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)'}}>
                              <span style={{color: 'var(--text-secondary)', display: 'block', fontSize: '10px'}}>GÜÇ KABLOLARI (400V)</span>
                              <strong style={{color: '#ed8936', fontSize: '14px'}}>88 Metre</strong>
                            </div>
                            <div style={{background: 'rgba(255,255,255,0.01)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)'}}>
                              <span style={{color: 'var(--text-secondary)', display: 'block', fontSize: '10px'}}>TOPLAM BAKIR MİKTARI</span>
                              <strong style={{color: '#fff', fontSize: '14px'}}>4.8 kg</strong>
                            </div>
                            <div style={{background: 'rgba(255,255,255,0.01)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)'}}>
                              <span style={{color: 'var(--text-secondary)', display: 'block', fontSize: '10px'}}>ROTA VERİMLİLİĞİ</span>
                              <strong style={{color: '#48bb78', fontSize: '14px'}}>%94.2</strong>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBTAB 5: INDUSTRIAL TOPOLOGY & OT SECURITY */}
            {activeEngSubTab === 'topology' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                <div className="card" style={{gridColumn: 'span 1'}}>
                  <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>OT Ağ İzleme & Güvenlik</h3>
                  <p style={{fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px'}}>Pano haberleşme hatlarını, saha donanımlarını ve Logo ERP bağlantı güvenliğini izleyin.</p>
                  
                  <div style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '8px', marginBottom: '16px'}}>
                    <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>AKTİF HABERLEŞME TRAFİĞİ</span>
                    <strong style={{fontSize: '22px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)'}}>{topologyTraffic} KB/s</strong>
                    <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px'}}>Durum: Filtreleme Aktif</span>
                  </div>

                  <h4 style={{fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px', color: 'var(--text-secondary)'}}>Ağ Düğümleri</h4>
                  <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '12px'}}>
                      <span>PLC Ünitesi (Modbus TCP)</span>
                      <span className="badge badge-success" style={{fontSize: '10px'}}>Connected</span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '12px'}}>
                      <span>HMI Panel (Beijer iX)</span>
                      <span className="badge badge-success" style={{fontSize: '10px'}}>Connected</span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '12px'}}>
                      <span>Endüstriyel Switch</span>
                      <span className="badge badge-success" style={{fontSize: '10px'}}>Connected</span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '12px'}}>
                      <span>Logo ERP SQL Server</span>
                      <span className="badge badge-success" style={{fontSize: '10px'}}>Connected</span>
                    </div>
                  </div>

                  <button 
                    className="btn btn-primary"
                    style={{width: '100%', padding: '12px', fontWeight: '700', marginTop: '20px'}}
                    onClick={() => {
                      playSynthSound('scan');
                      alert('Siber Güvenlik ve Ağ Tarama analizi başlatıldı. Paketler doğrulanıyor...');
                      playSynthSound('success');
                    }}
                  >
                    Ağ Taraması Simüle Et
                  </button>
                </div>

                <div className="card" style={{gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '20px'}}>
                  <h3 style={{fontSize: '16px', fontWeight: '700'}}>OT Siber Güvenlik Topoloji Diyagramı</h3>
                  
                  <div style={{
                    background: 'rgba(0,0,0,0.3)',
                    borderRadius: '8px',
                    padding: '20px',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(circle, rgba(0, 242, 254, 0.02) 0%, transparent 80%), linear-gradient(rgba(255,255,255,0.01) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.01) 1px, transparent 1px)', backgroundSize: '100% 100%, 20px 20px, 20px 20px', pointerEvents: 'none'}} />
                    
                    <svg viewBox="0 0 460 220" style={{width: '100%', maxHeight: '200px'}}>
                      <line x1="230" y1="110" x2="80" y2="50" stroke="var(--accent-cyan)" strokeWidth="1.5" strokeDasharray="3,3" />
                      <line x1="230" y1="110" x2="380" y2="50" stroke="var(--accent-cyan)" strokeWidth="1.5" />
                      <line x1="230" y1="110" x2="80" y2="170" stroke="var(--accent-cyan)" strokeWidth="1.5" />
                      <line x1="230" y1="110" x2="380" y2="170" stroke="var(--accent-cyan)" strokeWidth="1.5" />
                      
                      <circle cx="230" cy="110" r="28" fill="var(--bg-secondary)" stroke="var(--accent-cyan)" strokeWidth="3" />
                      <circle cx="230" cy="110" r="33" fill="none" stroke="var(--accent-cyan)" strokeWidth="1" strokeDasharray="4,6" style={{ transformOrigin: '230px 110px', animation: 'spin-clockwise 15s linear infinite' }} />
                      <text x="214" y="114" fill="#fff" fontSize="9px" fontWeight="800">SWITCH</text>

                      <g transform="translate(80, 50)">
                        <circle cx="0" cy="0" r="22" fill="var(--bg-secondary)" stroke="var(--accent-blue)" strokeWidth="2.5" />
                        <text x="-12" y="3" fill="#fff" fontSize="9px" fontWeight="700">PLC</text>
                      </g>

                      <g transform="translate(380, 50)">
                        <circle cx="0" cy="0" r="22" fill="var(--bg-secondary)" stroke="var(--accent-blue)" strokeWidth="2.5" />
                        <text x="-12" y="3" fill="#fff" fontSize="9px" fontWeight="700">HMI</text>
                      </g>

                      <g transform="translate(80, 170)">
                        <circle cx="0" cy="0" r="22" fill="var(--bg-secondary)" stroke="var(--accent-purple)" strokeWidth="2.5" />
                        <text x="-16" y="3" fill="#fff" fontSize="8.5px" fontWeight="700">SCADA</text>
                      </g>

                      <g transform="translate(380, 170)">
                        <circle cx="0" cy="0" r="22" fill="var(--bg-secondary)" stroke="var(--accent-green)" strokeWidth="2.5" />
                        <text x="-18" y="3" fill="#fff" fontSize="8.5px" fontWeight="700">LOGO</text>
                      </g>
                    </svg>
                  </div>

                  <h4 style={{fontSize: '13px', fontWeight: '700', marginBottom: '8px'}}>IDS / Saldırı Önleme Raporu</h4>
                  <div style={{background: 'rgba(0,0,0,0.4)', borderRadius: '6px', border: '1px solid var(--border-color)', padding: '12px', maxHeight: '100px', overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: '11px'}}>
                    {idsAlerts.map(alert => (
                      <div key={alert.id} style={{display: 'flex', gap: '8px', marginBottom: '6px', color: alert.type === 'error' ? 'var(--accent-red)' : 'var(--text-secondary)'}}>
                        <span style={{color: 'var(--text-muted)'}}>[{alert.time}]</span>
                        <strong style={{color: alert.type === 'error' ? 'var(--accent-red)' : 'var(--accent-cyan)'}}>{alert.src}:</strong>
                        <span>{alert.msg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 2: RETROFIT COST ESTIMATION */}
            {activeEngSubTab === 'retrofit' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                <div className="card" style={{gridColumn: 'span 1'}}>
                  <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>Maliyetlendirme Parametreleri</h3>
                  
                  <div className="form-group">
                    <label>Proje / Makine Tipi</label>
                    <select value={retrofitType} onChange={(e) => setRetrofitType(e.target.value)} className="form-control">
                      <option value="Konveyör Modernizasyonu">Konveyör Tahrik Hattı</option>
                      <option value="Paketleme Robot Modernizasyonu">Robotik Paketleme Hücresi</option>
                      <option value="Eksantrik Pres Retrofit">Eksantrik Pres Emniyet Modernizasyonu</option>
                      <option value="Ekstrüder Hattı Kontrolü">Ekstrüder Hattı PLC Revizyonu</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Eksen Sayısı (Servo Eksen Adedi)</label>
                    <input 
                      type="number" 
                      min="1" 
                      max="10" 
                      value={retrofitAxes} 
                      onChange={(e) => setRetrofitAxes(parseInt(e.target.value) || 1)} 
                      className="form-control" 
                    />
                  </div>

                  <div className="form-group">
                    <label>Kontrol Platformu (PLC)</label>
                    <select value={retrofitPlc} onChange={(e) => setRetrofitPlc(e.target.value)} className="form-control">
                      <option value="m5">Fatek FBs Serisi PLC + Beijer HMI Panel</option>
                      <option value="beijer-soft">Beijer Soft-PLC (Entegre Codesys Lisanslı HMI)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Güvenlik & Emniyet Seviyesi</label>
                    <select value={retrofitSafety} onChange={(e) => setRetrofitSafety(e.target.value)} className="form-control">
                      <option value="m2">Standart Emniyet Rölesi (Pilz PNOZ s4)</option>
                      <option value="m11">Kritik Bölge Parmak Emniyet Perdesi Paketi (Leuze + Pilz)</option>
                    </select>
                  </div>

                  <button 
                    onClick={handleCalculateRetrofit} 
                    className="btn btn-primary"
                    style={{width: '100%', padding: '12px', fontWeight: '700', marginTop: '10px'}}
                  >
                    AI Proje Maliyet Şablonu Üret
                  </button>
                </div>

                <div className="card" style={{gridColumn: 'span 2'}}>
                  <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px'}}>Mühendislik ve Pano Maliyet Şablonu</h3>

                  {!retrofitResult ? (
                    <div style={{textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)', fontSize: '14px'}}>
                      Lütfen soldaki parametreleri seçin ve "AI Proje Maliyet Şablonu Üret" butonuna basın.
                    </div>
                  ) : (
                    <div>
                      <div className="grid-cols-2" style={{gap: '20px', marginBottom: '24px'}}>
                        <div className="card soft-float-card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px'}}>
                          <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>TAHMİNİ MÜHENDİSLİK SÜRESİ</span>
                          <strong style={{fontSize: '20px', color: 'var(--accent-cyan)'}}>{retrofitResult.laborHours} Adam/Saat</strong>
                          <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px'}}>Teslim Süresi: {retrofitResult.timeline}</span>
                        </div>
                        <div className="card soft-float-card-delay" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px'}}>
                          <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>ÖNERİLEN TOPLAM PROJE SATIŞ BEDELİ</span>
                          <strong style={{fontSize: '20px', color: 'var(--accent-cyan)'}}>{Math.round(retrofitResult.total).toLocaleString()} EUR</strong>
                          <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px'}}>%25 AI Önerilen Kâr Dahildir</span>
                        </div>
                      </div>

                      <h4 style={{fontSize: '14px', fontWeight: '700', marginBottom: '10px', color: 'var(--accent-cyan)'}}>BOM Malzeme Kırılımı</h4>
                      <div style={{overflowY: 'auto', maxHeight: '180px', marginBottom: '20px', border: '1px solid var(--border-color)', borderRadius: '6px'}}>
                        <table className="table" style={{width: '100%', fontSize: '11px', marginBottom: '0'}}>
                          <thead style={{background: 'rgba(255,255,255,0.02)', position: 'sticky', top: '0'}}>
                            <tr>
                              <th>Malzeme</th>
                              <th style={{textAlign: 'center'}}>Miktar</th>
                              <th style={{textAlign: 'right'}}>Birim Fiyat</th>
                              <th style={{textAlign: 'right'}}>Toplam</th>
                            </tr>
                          </thead>
                          <tbody>
                            {retrofitResult.materials.map((m, idx) => (
                              <tr key={idx}>
                                <td>{m.name}</td>
                                <td style={{textAlign: 'center'}}>{m.qty}</td>
                                <td style={{textAlign: 'right'}}>{m.unitPrice} EUR</td>
                                <td style={{textAlign: 'right'}}>{(m.unitPrice * m.qty).toFixed(1)} EUR</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div style={{background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '6px', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                        <div>
                          <span>Toplam Malzeme: <strong>{retrofitResult.totalMaterialCost.toFixed(1)} EUR</strong></span>
                          <span style={{marginLeft: '15px'}}>Mühendislik İşçilik: <strong>{retrofitResult.laborCost.toFixed(1)} EUR</strong></span>
                        </div>
                        <button 
                          onClick={handleConvertRetrofitToQuote}
                          className="btn btn-primary"
                          style={{padding: '8px 16px', fontSize: '12px'}}
                        >
                          Maliyet Listesini CRM Teklifine Çevir
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBTAB 3: PLC-HMI TAG GENERATOR */}
            {activeEngSubTab === 'tags' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                <div className="card" style={{gridColumn: 'span 1'}}>
                  <h3 style={{fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-cyan)'}}>Tag Parametreleri</h3>
                  
                  <div className="form-group">
                    <label>PLC Model & Protokol</label>
                    <select value={tagPlc} onChange={(e) => setTagPlc(e.target.value)} className="form-control">
                      <option value="Veichi-Modbus">Veichi V5 (Modbus RTU/TCP)</option>
                      <option value="Fatek-Modbus">Fatek FBs (Modbus RTU)</option>
                      <option value="Fatek-Ethernet">Fatek FBs (Fatek Client TCP)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>HMI Platformu</label>
                    <select value={tagHmi} onChange={(e) => setTagHmi(e.target.value)} className="form-control">
                      <option value="Beijer-iX">Beijer iX Developer (T7A / T10A)</option>
                      <option value="Beijer-Codesys">Beijer CODESYS HMI (Tag Integration)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Üretilecek Tag Sayısı</label>
                    <select value={tagCount} onChange={(e) => setTagCount(parseInt(e.target.value))} className="form-control">
                      <option value="10">Kritik Kontrol Tagleri (6 Adet)</option>
                      <option value="20">Kapsamlı Sürücü Tagleri (9 Adet)</option>
                      <option value="50">Tüm Pano & Alarm Register Haritası (12 Adet)</option>
                    </select>
                  </div>

                  <button 
                    onClick={handleGenerateTags} 
                    className="btn btn-primary"
                    style={{width: '100%', padding: '12px', fontWeight: '700', marginTop: '10px'}}
                  >
                    Haberleşme Register Haritası Üret
                  </button>
                </div>

                <div className="card" style={{gridColumn: 'span 2'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                    <h3 style={{fontSize: '16px', fontWeight: '700'}}>Üretilen Modbus Haberleşme Tag Listesi</h3>
                    {tagList.length > 0 && (
                      <button 
                        className="btn btn-secondary"
                        style={{padding: '8px 12px', fontSize: '12px'}}
                        onClick={() => {
                          navigator.clipboard.writeText(JSON.stringify(tagList, null, 2));
                          alert('Modbus Tagleri JSON formatında panoya kopyalandı! iX Developer programına doğrudan import edebilirsiniz.');
                        }}
                      >
                        Excel / iX Developer Formatında Kopyala
                      </button>
                    )}
                  </div>

                  {tagList.length === 0 ? (
                    <div style={{textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)', fontSize: '14px'}}>
                      Haberleşme register tag listesini oluşturmak için parametreleri seçip butonuna tıklayın.
                    </div>
                  ) : (
                    <div style={{overflowX: 'auto'}}>
                      <table className="table" style={{width: '100%', fontSize: '12px'}}>
                        <thead>
                          <tr>
                            <th>HMI Değişken Adı (Tag)</th>
                            <th>Veri Tipi</th>
                            <th>PLC Adresi</th>
                            <th style={{fontFamily: 'var(--font-mono)'}}>Modbus Register Adresi</th>
                            <th>Fonksiyon Açıklaması</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tagList.map((tag, idx) => (
                            <tr key={idx}>
                              <td><strong style={{color: 'var(--accent-cyan)'}}>{tag.name}</strong></td>
                              <td><span className="badge badge-info" style={{fontSize: '10px'}}>{tag.type}</span></td>
                              <td><strong>{tag.address}</strong></td>
                              <td style={{fontFamily: 'var(--font-mono)'}}>{tag.modbus}</td>
                              <td style={{color: 'var(--text-secondary)'}}>{tag.desc}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBTAB 4: IOT SUPPORT & LIVE DIAGNOSTICS */}
            {activeEngSubTab === 'iot' && (
              <div className="grid-cols-3" style={{gap: '24px'}}>
                <div className="card" style={{gridColumn: 'span 1'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                    <h3 style={{fontSize: '16px', fontWeight: '700', color: 'var(--accent-cyan)'}}>Saha IoT Cihazları</h3>
                    <button 
                      className="btn btn-secondary" 
                      style={{padding: '4px 8px', fontSize: '10px', color: 'var(--accent-red)', borderColor: 'var(--accent-red)', background: 'transparent'}}
                      onClick={handleSimulateIotAlarm}
                    >
                      Kritik Hata Simüle Et
                    </button>
                  </div>
                  
                  <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                    {iotMachines.map(mac => (
                      <div 
                        key={mac.id}
                        onClick={() => setSelectedIotMachineId(mac.id)}
                        className={`card ${selectedIotMachineId === mac.id ? 'active' : ''}`}
                        style={{
                          cursor: 'pointer',
                          background: selectedIotMachineId === mac.id ? 'rgba(0, 242, 254, 0.05)' : 'rgba(255,255,255,0.01)',
                          border: selectedIotMachineId === mac.id ? '1px solid var(--accent-cyan)' : '1px solid var(--border-color)',
                          padding: '12px'
                        }}
                      >
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px'}}>
                          <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>{mac.id}</span>
                          <span className={`live-pulse-ring ${mac.status === 'Çalışıyor' ? 'success' : 'danger'}`}>
                            <span className={`badge ${mac.status === 'Çalışıyor' ? 'badge-success' : 'badge-danger'}`} style={{fontSize: '10px', position: 'relative', zIndex: 1}}>
                              {mac.status}
                            </span>
                          </span>
                        </div>
                        <h4 style={{fontSize: '13px', fontWeight: '700', marginBottom: '2px'}}>{mac.name}</h4>
                        <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>{mac.customer}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card" style={{gridColumn: 'span 2'}}>
                  {(() => {
                    const activeMac = iotMachines.find(m => m.id === selectedIotMachineId);
                    if (!activeMac) return null;
                    return (
                      <div>
                        <div style={{borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <div>
                            <h3 style={{fontSize: '18px', fontWeight: '800'}}>{activeMac.name} Detaylı Teşhis Paneli</h3>
                            <span style={{fontSize: '12px', color: 'var(--text-secondary)'}}>Lokasyon: {activeMac.customer} • IoT Bağlantısı: Aktif</span>
                          </div>
                          <span className={`live-pulse-ring ${activeMac.status === 'Çalışıyor' ? 'success' : 'danger'}`}>
                            <span className={`badge ${activeMac.status === 'Çalışıyor' ? 'badge-success' : 'badge-danger'}`} style={{fontSize: '12px', padding: '6px 12px', position: 'relative', zIndex: 1}}>
                              Cihaz Durumu: {activeMac.status}
                            </span>
                          </span>
                        </div>

                        {activeMac.status === 'Çalışıyor' ? (
                          <div style={{textAlign: 'center', padding: '40px 0'}}>
                            <CheckCircle size={48} style={{color: 'var(--accent-green)', marginBottom: '12px'}} />
                            <h4 style={{fontSize: '16px', fontWeight: '700'}}>Sistem Sağlıklı Çalışıyor</h4>
                            <p style={{fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px'}}>Son 24 saat içinde herhangi bir hata kodu veya arıza kaydı alınmamıştır.</p>
                          </div>
                        ) : (
                          <div>
                            <div style={{
                              background: 'rgba(239, 68, 68, 0.08)',
                              border: '1px solid rgba(239, 68, 68, 0.2)',
                              padding: '16px',
                              borderRadius: '8px',
                              marginBottom: '20px'
                            }}>
                              <div style={{display: 'flex', gap: '10px', alignItems: 'flex-start'}}>
                                <AlertTriangle size={18} style={{color: 'var(--accent-red)', marginTop: '2px'}} />
                                <div>
                                  <strong style={{color: 'var(--accent-red)', fontSize: '14px', display: 'block'}}>Aktif Sistem Hatası Tespit Edildi ({activeMac.lastErrorCode})</strong>
                                  <p style={{fontSize: '13px', color: 'var(--text-primary)', marginTop: '4px'}}>{activeMac.errorDesc}</p>
                                </div>
                              </div>
                            </div>

                            <div className="grid-cols-2" style={{gap: '20px', marginBottom: '20px'}}>
                              <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px'}}>
                                <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>GEREKLİ YEDEK PARÇA</span>
                                <strong style={{fontSize: '15px', color: 'var(--accent-cyan)'}}>{activeMac.sparePartName}</strong>
                                <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px'}}>
                                  Stok Durumu: <strong>{activeMac.stockStatus}</strong>
                                </span>
                              </div>
                              <div className="card" style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px'}}>
                                <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block'}}>TEKNİK EKİP ATAMASI</span>
                                <strong style={{fontSize: '15px', color: 'var(--accent-cyan)'}}>Murat Şahin (Teknisyen)</strong>
                                <span style={{fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px'}}>Servis Aracı Hazır durumda</span>
                              </div>
                            </div>

                            <div style={{display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '16px'}}>
                              <button 
                                className="btn btn-secondary"
                                style={{padding: '10px 16px', fontSize: '13px'}}
                                onClick={() => alert('Uzaktan reset komutu PLC ünitesine gönderildi. Bekleniyor...')}
                              >
                                Uzaktan Cihazı Resetle
                              </button>
                              <button 
                                className="btn btn-primary"
                                style={{padding: '10px 16px', fontSize: '13px'}}
                                onClick={() => handleResolveIotIssue(activeMac.id)}
                              >
                                Servis Gönder ve Yedek Parça İrsaliyesi Kes (Logo ERP)
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* SUBTAB: SINGLE LINE DIAGRAM (SLD) */}
            {activeEngSubTab === 'sld' && (
              <SingleLineDiagram />
            )}

            {/* SUBTAB: PLC MAPPING & CONFIGURATION */}
            {activeEngSubTab === 'plc' && (
              <PlcMapping />
            )}
          </section>
        )}

      </main>

      {/* Interactive Client Approval Simulator Modal */}
      {isApprovalModalOpen && selectedQuoteForApproval && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(5, 5, 10, 0.85)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '24px'
        }}>
          <div className="card ai-holo-card" style={{
            width: '100%',
            maxWidth: '560px',
            background: 'linear-gradient(135deg, rgba(15, 15, 25, 0.95) 0%, rgba(20, 10, 30, 0.95) 100%)',
            border: '1px solid rgba(0, 242, 254, 0.3)',
            borderRadius: '16px',
            padding: '28px',
            boxShadow: '0 20px 50px rgba(0, 242, 254, 0.15)',
            position: 'relative'
          }}>
            {/* Holographic accent glow line */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-blue))', borderTopLeftRadius: '16px', borderTopRightRadius: '16px' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  PROMEK İNTERAKTİF MÜŞTERİ PORTAL SİMÜLATÖRÜ
                </span>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#fff', marginTop: '4px' }}>Teklif İnceleme & Dijital İmza</h3>
              </div>
              <button 
                onClick={() => {
                  playSynthSound('click');
                  setIsApprovalModalOpen(false);
                }}
                className="btn btn-secondary" 
                style={{ padding: '4px 10px', fontSize: '12px', borderRadius: '6px' }}
              >
                Kapat ✕
              </button>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '16px', border: '1px solid rgba(255,255,255,0.02)', marginBottom: '20px', fontSize: '13px', lineHeight: '1.6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Müşteri / Firma:</span>
                <strong style={{ color: '#fff' }}>{selectedQuoteForApproval.client}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Proje Referansı:</span>
                <strong style={{ color: '#fff' }}>{selectedQuoteForApproval.project}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Teklif Kodu:</span>
                <strong style={{ color: 'var(--accent-cyan)' }}>{selectedQuoteForApproval.id}</strong>
              </div>

              {/* Materials list */}
              <div style={{ margin: '12px 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                <span style={{ fontWeight: 'bold', color: '#fff', display: 'block', marginBottom: '6px' }}>Teklif Kalemleri:</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {selectedQuoteForApproval.requestedMaterials.map((item, idx) => {
                    const mat = materialsCatalog.find(m => m.id === item.materialId);
                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{mat ? mat.name : 'Malzeme'} x {item.qty} Adet</span>
                        <span>{mat ? (mat.unitPrice * item.qty).toLocaleString() : 0} EUR</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', fontSize: '14px', fontWeight: 'bold' }}>
                <span style={{ color: 'var(--accent-green)' }}>Toplam Tutar:</span>
                <span style={{ color: 'var(--accent-green)' }}>
                  {(() => {
                    const sub = selectedQuoteForApproval.requestedMaterials.reduce((acc, item) => {
                      const mat = materialsCatalog.find(m => m.id === item.materialId);
                      return acc + (mat ? mat.unitPrice * item.qty : 0);
                    }, 0);
                    const markup = (sub * selectedQuoteForApproval.customMarkup) / 100;
                    const vat = (sub + markup) * 0.20;
                    return (sub + markup + vat).toLocaleString();
                  })()} EUR (KDV Dahil)
                </span>
              </div>
            </div>

            {/* Interactive Canvas Drawing Signature */}
            <div style={{ marginBottom: '20px' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#fff', display: 'block', marginBottom: '8px' }}>
                ✍️ Lütfen İmzanızı Çizin (Onay için):
              </span>
              
              <div style={{ position: 'relative', height: '100px', background: '#08080f', border: '1px dashed rgba(0, 242, 254, 0.3)', borderRadius: '8px', overflow: 'hidden' }}>
                {signatureSaved ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '8px', background: 'rgba(0, 242, 254, 0.05)' }}>
                    <CheckCircle size={28} style={{ color: 'var(--accent-cyan)' }} />
                    <span style={{ fontSize: '12px', color: 'var(--accent-cyan)', fontWeight: '600' }}>Dijital İmza Başarıyla Kaydedildi</span>
                  </div>
                ) : (
                  <div style={{ height: '100%', cursor: 'crosshair', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.01)', width: '100%' }} onClick={() => setSignatureSaved(true)}>
                    <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>İmzalamak İçin Buraya Tıklayın (Simülasyon Çizim)</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => {
                  if (!signatureSaved) {
                    playSynthSound('error');
                    alert("Lütfen teklifi onaylamak için önce dijital imzanızı çizin.");
                    return;
                  }
                  playSynthSound('success');
                  // Update quote request state
                  setQuoteRequests(quoteRequests.map(q => q.id === selectedQuoteForApproval.id ? { ...q, status: 'Müşteri Onayladı' } : q));
                  setIsApprovalModalOpen(false);
                  
                  // Auto create Logo sales order in background
                  const sub = selectedQuoteForApproval.requestedMaterials.reduce((acc, item) => {
                    const mat = materialsCatalog.find(m => m.id === item.materialId);
                    return acc + (mat ? mat.unitPrice * item.qty : 0);
                  }, 0);
                  const markup = (sub * selectedQuoteForApproval.customMarkup) / 100;
                  const finalTotal = sub + markup;

                  const newOrder = {
                    orderNo: `SIP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                    client: selectedQuoteForApproval.client,
                    project: selectedQuoteForApproval.project,
                    amount: finalTotal,
                    date: new Date().toISOString().split('T')[0],
                    status: 'Onaylandı'
                  };
                  setOrders([newOrder, ...orders]);
                }}
                className="btn btn-primary"
                style={{ flexGrow: 1, padding: '12px', fontWeight: 'bold' }}
              >
                Teklifi İmzala & Siparişe Dönüştür
              </button>
              <button 
                onClick={() => {
                  playSynthSound('click');
                  setSignatureSaved(false);
                }}
                className="btn btn-secondary"
                style={{ padding: '12px', color: 'var(--text-secondary)' }}
                disabled={!signatureSaved}
              >
                Temizle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blockchain Integrity Certificate Modal */}
      {showAuditCertModal && auditCertData && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(5, 5, 10, 0.9)',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '24px'
        }}>
          <div className="card" style={{
            width: '100%',
            maxWidth: '520px',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(10, 10, 15, 0.98) 100%)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: '16px',
            padding: '30px',
            boxShadow: '0 0 50px rgba(16, 185, 129, 0.15)',
            textAlign: 'center',
            position: 'relative'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              background: 'rgba(16, 185, 129, 0.2)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
              border: '2px solid var(--accent-green)',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
            }}>
              <Shield size={32} style={{color: 'var(--accent-green)'}} />
            </div>
            
            <h3 style={{fontSize: '20px', fontWeight: '850', color: '#fff', marginBottom: '8px'}}>
              BÜTÜNLÜK DOĞRULAMA SERTİFİKASI
            </h3>
            <p style={{fontSize: '12px', color: 'var(--accent-green)', fontWeight: '700', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '24px'}}>
              Kriptografik Ledger Doğrulaması Başarılı
            </p>
            
            <div style={{
              background: 'rgba(0,0,0,0.4)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '16px',
              textAlign: 'left',
              marginBottom: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px'}}>
                <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Doğrulayıcı Sürüm</span>
                <span style={{fontSize: '11px', color: '#fff', fontWeight: 'bold'}}>{auditCertData.verifier}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px'}}>
                <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Taranan Blok Sayısı</span>
                <span style={{fontSize: '11px', color: 'var(--accent-cyan)', fontWeight: 'bold'}}>{auditCertData.blockHeight} Blok (Log Kaydı)</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px'}}>
                <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Zaman Damgası</span>
                <span style={{fontSize: '11px', color: '#fff', fontFamily: 'var(--font-mono)'}}>{auditCertData.timestamp}</span>
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
                <span style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Aktif Zincir İmzası (Latest SHA-256 Hash)</span>
                <span style={{
                  fontSize: '9.5px', 
                  color: 'var(--accent-green)', 
                  fontFamily: 'var(--font-mono)', 
                  background: 'rgba(0,0,0,0.6)', 
                  padding: '6px 8px', 
                  borderRadius: '4px',
                  wordBreak: 'break-all',
                  border: '1px solid rgba(16, 185, 129, 0.1)'
                }}>
                  {auditCertData.latestHash}
                </span>
              </div>
            </div>

            <p style={{fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '24px'}}>
              ISO 27001 Bilgi Güvenliği Standartları ve Log Yönetimi Yönetmeliği uyarınca, veritabanı kayıtlarının geriye dönük değiştirilemez bütünlüğü kriptografik hash zinciriyle teyit edilmiş ve mühürlenmiştir.
            </p>

            <button 
              onClick={() => {
                playSynthSound('click');
                setShowAuditCertModal(false);
              }}
              className="btn"
              style={{
                width: '100%', 
                padding: '12px', 
                background: 'rgba(16, 185, 129, 0.1)', 
                border: '1px solid var(--accent-green)',
                color: 'var(--accent-green)',
                fontWeight: 'bold',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              Sertifikayı Kapat ve Kaydet
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
