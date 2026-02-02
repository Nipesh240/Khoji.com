
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Navigation, 
  Map as MapIcon, 
  Settings, 
  Zap, 
  ArrowUpRight,
  Loader2,
  Clock,
  Compass,
  Users,
  UserPlus,
  ShieldCheck,
  Smartphone,
  Mail,
  Phone,
  Signal,
  Radio,
  Wifi,
  Target,
  Globe,
  Lock,
  Unlock,
  Activity,
  LogOut,
  Database,
  ChevronRight,
  User,
  Key,
  Battery,
  Wifi as WifiIcon,
  Signal as SignalIcon,
  Search,
  Plus,
  Layers,
  Home,
  ShieldAlert,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Fingerprint,
  HardDrive,
  Radar
} from 'lucide-react';
import MapView from './components/Map';
import { geminiService } from './services/geminiService';
import { LocationPoint, AIInsight, TrackingStats, Buddy } from './types';

type ViewMode = 'portal_choice' | 'public_auth' | 'public_signup' | 'public' | 'admin_auth' | 'admin_dash';
type Tab = 'map' | 'friends' | 'ai' | 'account';

const App: React.FC = () => {
  // Navigation & Auth State
  const [viewMode, setViewMode] = useState<ViewMode>('portal_choice');
  const [activeTab, setActiveTab] = useState<Tab>('map');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  
  // Credentials
  const [adminPassword, setAdminPassword] = useState('');
  const [publicName, setPublicName] = useState('');
  const [publicEmail, setPublicEmail] = useState('');
  const [publicPassword, setPublicPassword] = useState('');
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string } | null>(null);

  // App State
  const [currentLocation, setCurrentLocation] = useState<LocationPoint | null>(null);
  const [history, setHistory] = useState<LocationPoint[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiInsight, setAiInsight] = useState<AIInsight | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [trackedBuddies, setTrackedBuddies] = useState<Buddy[]>([]);
  const [isSearchingUser, setIsSearchingUser] = useState(false);
  const [focusLocation, setFocusLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  const ADMIN_EMAIL = 'nipeshb791@gmail.com';
  const ADMIN_KEY = '9709596050';

  // Simulated Global User Database
  const REGISTERED_USERS_DB: Record<string, any> = {
    'alice@khoji.com': { lat: 0.012, lng: 0.015, name: 'Alice Chen', type: 'email' },
    'bob@khoji.com': { lat: -0.008, lng: 0.022, name: 'Bob Smith', type: 'email' },
    '9876543210': { lat: 0.025, lng: -0.012, name: 'Rahul Kumar', type: 'phone' },
    '5551234': { lat: -0.015, lng: -0.025, name: 'Sara Miller', type: 'phone' },
    'traveler@gmail.com': { lat: 0.05, lng: 0.05, name: 'Alice Traveler', type: 'email' },
    'demo_unit@mesh.net': { lat: -0.03, lng: -0.04, name: 'Mesh Node 04', type: 'email' }
  };

  const CARRIERS = ['Auto-Detect', 'Verizon', 'AT&T', 'T-Mobile', 'Vodafone', 'Airtel', 'Jio'];

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    await new Promise(r => setTimeout(r, 1500));
    if (adminPassword === ADMIN_KEY) {
      setViewMode('admin_dash');
    } else {
      alert("Verification Failed: Secure Key Incorrect.");
    }
    setIsAuthenticating(false);
  };

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) return;
    setIsTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const point = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
          speed: pos.coords.speed
        };
        setCurrentLocation(point);
        setHistory(prev => [...prev, point]);
      },
      () => setIsTracking(false),
      { enableHighAccuracy: true }
    );
  }, []);

  const stopTracking = () => {
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    setIsTracking(false);
  };

  const trackAndLocateUser = async (userId: string) => {
    const userData = REGISTERED_USERS_DB[userId];
    if (!userData || !currentLocation) return;

    setIsSearchingUser(true);
    
    // Calculate simulated location
    const targetLat = currentLocation.latitude + userData.lat;
    const targetLng = currentLocation.longitude + userData.lng;

    // Check if already tracking, if not add them
    if (!trackedBuddies.some(b => b.id === userId)) {
      const newBuddy: Buddy = {
        id: userId,
        type: userData.type,
        name: userData.name,
        status: 'online',
        lastSeen: Date.now(),
        location: {
          latitude: targetLat,
          longitude: targetLng,
          accuracy: 10,
          timestamp: Date.now(),
          speed: null
        }
      };
      setTrackedBuddies(prev => [...prev, newBuddy]);
    }

    // Delay briefly to simulate signal lock
    await new Promise(r => setTimeout(r, 800));

    // Execute Transition to Map
    setFocusLocation({ latitude: targetLat, longitude: targetLng });
    setViewMode('public');
    setActiveTab('map');
    
    setIsSearchingUser(false);
    
    // Clear focus after transition
    setTimeout(() => setFocusLocation(null), 3000);
  };

  const searchAndTrackUser = async () => {
    if (!userSearchQuery.trim()) return;
    
    if (currentUser?.email !== ADMIN_EMAIL && viewMode !== 'admin_dash') {
      alert("Privileged Access Required: Only administrators can track lost devices.");
      return;
    }

    const query = userSearchQuery.toLowerCase().trim();
    const foundUserKey = Object.keys(REGISTERED_USERS_DB).find(k => k.toLowerCase() === query);

    if (foundUserKey) {
      await trackAndLocateUser(foundUserKey);
    } else {
      alert("No registered device found with this ID.");
    }
    
    setUserSearchQuery('');
  };

  const handleAiInquiry = async () => {
    if (!currentLocation || !aiQuery.trim()) return;
    setIsAiLoading(true);
    const insight = await geminiService.getSpatialInsights(currentLocation.latitude, currentLocation.longitude, aiQuery);
    setAiInsight(insight);
    setIsAiLoading(false);
  };

  const handlePublicLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    await new Promise(r => setTimeout(r, 1000));
    setCurrentUser({ name: publicName || (publicEmail === ADMIN_EMAIL ? 'Super Admin' : 'Active User'), email: publicEmail });
    setViewMode('public');
    setIsAuthenticating(false);
  };

  useEffect(() => {
    if (viewMode === 'public' || viewMode === 'admin_dash') {
      navigator.geolocation.getCurrentPosition((pos) => {
        setCurrentLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy, timestamp: pos.timestamp, speed: pos.coords.speed });
      });
    }
  }, [viewMode]);

  const StatusBar = () => (
    <div className="android-status-bar flex justify-between items-center px-6 py-2 bg-transparent absolute top-0 left-0 w-full z-[2000] text-slate-900">
      <span>{time}</span>
      <div className="flex items-center gap-2">
        <SignalIcon className="w-3.5 h-3.5" />
        <WifiIcon className="w-3.5 h-3.5" />
        <Battery className="w-3.5 h-3.5" />
      </div>
    </div>
  );

  const NavBar = () => (
    <div className="bg-white border-t border-slate-100 px-6 py-2 pb-safe absolute bottom-0 left-0 w-full z-[2000]">
      <div className="flex justify-between items-center mb-1">
        {[
          { id: 'map', icon: MapIcon, label: 'Explore' },
          { id: 'friends', icon: Users, label: 'Lost Devices' },
          { id: 'ai', icon: Zap, label: 'Gemini' },
          { id: 'account', icon: User, label: 'Profile' }
        ].map((t) => (
          <button 
            key={t.id}
            onClick={() => setActiveTab(t.id as Tab)}
            className={`flex flex-col items-center gap-1.5 transition-all py-2 px-4 rounded-2xl ${activeTab === t.id ? 'bg-emerald-100 text-emerald-800' : 'text-slate-400'}`}
          >
            <t.icon className={`w-6 h-6 ${activeTab === t.id ? 'fill-current' : ''}`} />
            <span className="text-[10px] font-bold tracking-tight">{t.label}</span>
          </button>
        ))}
      </div>
      <div className="android-nav-indicator" />
    </div>
  );

  // Portal Choice
  if (viewMode === 'portal_choice') {
    return (
      <div className="h-full bg-slate-50 flex flex-col relative">
        <StatusBar />
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="w-24 h-24 bg-emerald-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-emerald-200 mb-8 animate-pulse">
            <Globe className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter text-center">KHOJI<span className="text-emerald-600">.com</span></h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mt-2 mb-12">Universal Signal Mesh</p>
          
          <div className="w-full space-y-4">
            <button onClick={() => setViewMode('public_auth')} className="w-full bg-emerald-600 p-6 rounded-[2rem] shadow-xl text-left flex items-center justify-between group">
              <div>
                <h2 className="font-black text-white">Public Portal</h2>
                <p className="text-xs text-emerald-100 font-medium opacity-70">Register and protect device</p>
              </div>
              <div className="w-10 h-10 bg-white/20 text-white rounded-full flex items-center justify-center group-hover:bg-white group-hover:text-emerald-600 transition-all">
                <ChevronRight className="w-5 h-5" />
              </div>
            </button>
            <div className="text-center">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Secured by AES-256 Encryption</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Auth Views
  if (viewMode === 'public_auth' || viewMode === 'admin_auth' || viewMode === 'public_signup') {
    const isAdminVerif = viewMode === 'admin_auth';
    return (
      <div className={`h-full ${isAdminVerif ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'} p-8 flex flex-col relative`}>
        <StatusBar />
        <button onClick={() => setViewMode(isAdminVerif ? 'public' : 'portal_choice')} className="mt-12 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-emerald-500 flex items-center gap-2">
          <ChevronRight className="w-4 h-4 rotate-180" /> Back
        </button>
        <div className="mt-12">
          <h1 className="text-4xl font-black tracking-tighter">
            {isAdminVerif ? 'SECURE CONSOLE' : (viewMode === 'public_auth' ? 'Welcome Back' : 'Join Mesh')}
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            {isAdminVerif ? 'Enter Infrastructure Access Key' : 'Create an account to track your device'}
          </p>
        </div>
        <form onSubmit={isAdminVerif ? handleAdminAuth : handlePublicLogin} className="mt-12 space-y-4">
          <div className="space-y-3">
            {!isAdminVerif && viewMode === 'public_signup' && (
              <input type="text" placeholder="Full Name" required value={publicName} onChange={e => setPublicName(e.target.value)}
                className="w-full bg-slate-50 border-none rounded-2xl py-5 px-6 text-slate-900 font-medium outline-none focus:ring-2 focus:ring-emerald-500" />
            )}
            {!isAdminVerif && (
              <input type="email" placeholder="Email Address" required value={publicEmail} onChange={e => setPublicEmail(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 border-none rounded-2xl py-5 px-6 font-medium outline-none focus:ring-2 focus:ring-emerald-500" />
            )}
            <input type="password" placeholder={isAdminVerif ? "Access Key" : "Password"} required 
              value={isAdminVerif ? adminPassword : publicPassword} onChange={e => isAdminVerif ? setAdminPassword(e.target.value) : setPublicPassword(e.target.value)}
              className={`w-full ${isAdminVerif ? 'bg-white/5 border border-white/10 text-white' : 'bg-slate-50 text-slate-900'} border-none rounded-2xl py-5 px-6 font-medium outline-none focus:ring-2 focus:ring-emerald-500`} />
          </div>
          <button className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-sm tracking-widest shadow-xl shadow-emerald-900/20 active:scale-95 transition-all">
            {isAuthenticating ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : (isAdminVerif ? 'GRANT ACCESS' : 'CONTINUE')}
          </button>
        </form>
        {!isAdminVerif && viewMode === 'public_auth' && (
          <p className="mt-8 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
            New user? <button onClick={() => setViewMode('public_signup')} className="text-emerald-600">Register</button>
          </p>
        )}
      </div>
    );
  }

  // Admin Dashboard (Privileged Console)
  if (viewMode === 'admin_dash') {
    return (
      <div className="absolute inset-0 z-[2005] bg-slate-950 text-white flex flex-col">
        <StatusBar />
        <div className="pt-12 px-8 pb-6 border-b border-white/5 flex justify-between items-center bg-slate-900 shadow-xl">
           <div className="flex items-center gap-3">
             <Globe className="text-emerald-500 w-6 h-6" />
             <h2 className="text-xl font-black tracking-tighter uppercase">Operator<span className="text-emerald-500 italic">.Root</span></h2>
           </div>
           <button onClick={() => setViewMode('public')} className="px-4 py-2 bg-white/5 rounded-xl text-[10px] font-black uppercase border border-white/10 active:bg-white/10 transition-all">Exit Root</button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-24">
          {/* SYSTEM STATS */}
          <section className="grid grid-cols-2 gap-4">
             <div className="bg-slate-900 p-6 rounded-[2rem] border border-white/5 shadow-inner">
               <Cpu className="w-5 h-5 text-blue-500 mb-2" />
               <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nodes</div>
               <div className="text-lg font-black font-mono">1,402</div>
             </div>
             <div className="bg-slate-900 p-6 rounded-[2rem] border border-white/5 shadow-inner">
               <Activity className="w-5 h-5 text-emerald-500 mb-2" />
               <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mesh Health</div>
               <div className="text-lg font-black font-mono">99.8%</div>
             </div>
          </section>

          {/* REGISTERED USER DIRECTORY */}
          <section className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <HardDrive className="w-5 h-5 text-emerald-500" />
              <h3 className="text-sm font-black uppercase tracking-widest">Registered User Registry</h3>
            </div>
            <div className="grid gap-3">
              {Object.entries(REGISTERED_USERS_DB).map(([id, user]: [string, any]) => (
                <div 
                  key={id} 
                  onClick={() => trackAndLocateUser(id)}
                  className="p-5 bg-slate-900/50 border border-white/5 rounded-[2rem] flex items-center justify-between group hover:border-emerald-500/50 hover:bg-slate-800 transition-all cursor-pointer active:scale-[0.98]"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border border-white/10 ${user.type === 'phone' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>
                      {user.type === 'phone' ? <Phone className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
                    </div>
                    <div>
                      <div className="text-sm font-black text-white group-hover:text-emerald-400 transition-colors">{user.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono break-all">{id}</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 text-white group-hover:bg-emerald-600 group-hover:text-slate-950 transition-all shadow-lg">
                    {isSearchingUser ? <Loader2 className="w-6 h-6 animate-spin" /> : <Radar className="w-6 h-6" />}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ACTIVE RADAR MONITOR */}
          <section className="space-y-3">
             <div className="flex items-center gap-3 px-2">
               <Signal className="w-5 h-5 text-blue-500" />
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Signal Relays</h4>
             </div>
             {trackedBuddies.length === 0 ? (
               <div className="text-center py-12 border border-dashed border-white/10 rounded-[2rem] text-slate-600 text-[10px] font-black uppercase">No Active Tracking</div>
             ) : (
               trackedBuddies.map(b => (
                 <div key={b.id} className="p-4 bg-slate-900 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                        <Target className="w-5 h-5 text-emerald-500 animate-pulse" />
                      </div>
                      <div>
                        <div className="text-xs font-black">{b.name}</div>
                        <div className="text-[9px] text-slate-500 font-mono uppercase">Streaming Live Latency: 24ms</div>
                      </div>
                   </div>
                   <button 
                    onClick={(e) => { e.stopPropagation(); setTrackedBuddies(prev => prev.filter(p => p.id !== b.id)); }}
                    className="p-2 text-slate-700 hover:text-red-500"
                   >
                     <Plus className="w-4 h-4 rotate-45" />
                   </button>
                 </div>
               ))
             )}
          </section>
        </div>
        <div className="android-nav-indicator" />
      </div>
    );
  }

  // Main Public App
  return (
    <div className="h-full bg-slate-50 flex flex-col relative overflow-hidden">
      <StatusBar />
      <div className="absolute inset-0 z-0">
        <MapView 
          currentLocation={currentLocation} 
          history={history} 
          trackedBuddies={trackedBuddies} 
          focusLocation={focusLocation}
        />
      </div>

      <div className="absolute top-12 left-0 w-full px-6 z-[1001]">
        <div className="bg-white/90 backdrop-blur-xl p-4 rounded-3xl shadow-2xl border border-white flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400" />
          <input placeholder="Search local signals..." className="flex-1 bg-transparent border-none text-sm font-bold focus:ring-0 text-slate-900" />
          <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg"><Plus className="w-5 h-5" /></div>
        </div>
      </div>

      <div className="absolute bottom-32 right-6 z-[1001] flex flex-col gap-3">
        <button className="w-12 h-12 bg-white rounded-2xl shadow-xl flex items-center justify-center text-slate-900 active:bg-slate-50 transition-colors"><Layers className="w-5 h-5" /></button>
        <button onClick={isTracking ? stopTracking : startTracking}
          className={`w-14 h-14 rounded-[1.5rem] shadow-2xl flex items-center justify-center text-white transition-all active:scale-90 ${isTracking ? 'bg-red-500 shadow-red-500/20' : 'bg-emerald-600 shadow-emerald-500/20'}`}>
          {isTracking ? <Target className="w-7 h-7" /> : <SignalIcon className="w-7 h-7" />}
        </button>
      </div>

      {activeTab !== 'map' && (
        <div className="absolute inset-0 z-[1002] bg-white flex flex-col">
          <div className="pt-12 px-8 pb-6 border-b border-slate-100 flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{activeTab === 'friends' ? 'LOST DEVICES' : activeTab}</h2>
              <p className="text-[10px] font-black text-emerald-600 tracking-widest mt-1">SECURE NETWORK PORTAL</p>
            </div>
            <button onClick={() => setActiveTab('map')} className="p-3 bg-slate-100 rounded-full"><Plus className="w-5 h-5 rotate-45" /></button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-24">
            {activeTab === 'friends' && (
              <div className="space-y-6">
                {currentUser?.email === ADMIN_EMAIL ? (
                  <>
                    <div className="bg-slate-950 p-6 rounded-[2.5rem] text-white space-y-4 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10"><Globe className="w-20 h-20" /></div>
                      <h3 className="text-xs font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2"><Target className="w-4 h-4" /> Device Locator</h3>
                      <p className="text-[10px] text-slate-400 font-medium">Search the Khoji database to locate a registered user's missing device.</p>
                      <div className="flex gap-2">
                        <input placeholder="Enter User Email or Phone" value={userSearchQuery} onChange={e => setUserSearchQuery(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && searchAndTrackUser()}
                          className="flex-1 bg-white/5 border-none rounded-xl py-3 px-4 text-sm font-mono focus:ring-1 focus:ring-emerald-500 outline-none text-white" />
                        <button onClick={searchAndTrackUser} disabled={isSearchingUser} className="bg-emerald-600 p-3 rounded-xl">
                          {isSearchingUser ? <Loader2 className="w-6 h-6 animate-spin text-slate-950" /> : <Search className="w-6 h-6 text-slate-950" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Active Surveillance ({trackedBuddies.length})</h4>
                      {trackedBuddies.map(b => (
                        <div key={b.id} className="p-4 bg-white border border-slate-100 rounded-[2rem] flex items-center justify-between shadow-sm">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white ${b.type === 'phone' ? 'bg-emerald-500' : 'bg-slate-900'}`}>
                              {b.type === 'phone' ? <Phone className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
                            </div>
                            <div>
                              <div className="text-sm font-black text-slate-900">{b.name}</div>
                              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Verified Device Active</div>
                            </div>
                          </div>
                          <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50" />
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 px-6 text-center space-y-6">
                    <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center text-amber-600">
                      <ShieldAlert className="w-10 h-10" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Restricted Access</h3>
                      <p className="text-sm text-slate-500 mt-2">To prevent unauthorized tracking, only system administrators can locate other devices.</p>
                    </div>
                    <div className="w-full bg-slate-50 p-6 rounded-[2rem] border border-slate-100 text-left">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">If your device is lost, email <span className="text-emerald-600 font-bold">admin@khoji.com</span> immediately from another device.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-6">
                <div className="bg-emerald-600 p-6 rounded-[2.5rem] text-white shadow-xl shadow-emerald-100">
                  <div className="flex items-center gap-2 mb-4"><Zap className="w-5 h-5 fill-white" /><span className="text-xs font-black uppercase tracking-widest">Gemini Spatial AI</span></div>
                  <div className="relative">
                    <input placeholder="Query geographical intelligence..." value={aiQuery} onChange={e => setAiQuery(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAiInquiry()}
                      className="w-full bg-white/20 border-none rounded-2xl py-4 px-4 text-sm placeholder:text-white/60 outline-none focus:ring-2 focus:ring-white text-white" />
                    <button onClick={handleAiInquiry} className="absolute right-2 top-2 bg-white text-emerald-600 p-2 rounded-xl">
                      {isAiLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowUpRight className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                {aiInsight && <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-200"><p className="text-sm font-medium text-slate-700 leading-relaxed">{aiInsight.text}</p></div>}
              </div>
            )}

            {activeTab === 'account' && (
              <div className="space-y-4">
                <div className="bg-slate-900 p-8 rounded-[3rem] text-white text-center relative overflow-hidden">
                  <div className="w-20 h-20 bg-emerald-500 rounded-[2rem] mx-auto mb-4 flex items-center justify-center shadow-lg"><User className="w-10 h-10 text-slate-950" /></div>
                  <h3 className="text-xl font-black">{currentUser?.name || 'Authorized User'}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-1 uppercase tracking-widest">Node ID: 0x{Math.floor(Math.random()*1000).toString(16)}</p>
                </div>

                {currentUser?.email === ADMIN_EMAIL && (
                  <button onClick={() => setViewMode('admin_auth')}
                    className="w-full p-6 bg-slate-950 border border-emerald-500/30 rounded-[2.5rem] flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/10"><ShieldAlert className="w-6 h-6" /></div>
                      <div className="text-left"><div className="text-sm font-black text-white">Operator Console</div><div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Master Root Access</div></div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-emerald-500" />
                  </button>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-5 rounded-[2rem] border border-slate-100 text-center">
                    <ShieldCheck className="w-6 h-6 text-emerald-600 mx-auto mb-2" /><span className="text-[10px] font-black uppercase text-slate-400">Security</span><div className="text-sm font-black text-slate-900">Active</div>
                  </div>
                  <div className="bg-white p-5 rounded-[2rem] border border-slate-100 text-center">
                    <Database className="w-6 h-6 text-blue-500 mx-auto mb-2" /><span className="text-[10px] font-black uppercase text-slate-400">Mesh Sync</span><div className="text-sm font-black text-slate-900">Stable</div>
                  </div>
                </div>
                <button onClick={() => { setCurrentUser(null); setTrackedBuddies([]); setViewMode('portal_choice'); setActiveTab('map'); }} 
                  className="w-full py-5 bg-red-50 text-red-600 rounded-[2rem] font-black text-xs tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all">
                  <LogOut className="w-4 h-4" /> DISCONNECT MESH
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <NavBar />
    </div>
  );
};

export default App;
