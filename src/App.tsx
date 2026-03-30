import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cloud, Sun, CloudRain, Wind, Search, 
  Play, Pause, RotateCcw, Plus, Trash2, 
  CheckCircle, Circle, User, Camera, Droplets,
  Battery, BatteryCharging, Calendar as CalendarIcon,
  Youtube, Github, MessageSquare, Globe, BookOpen
} from 'lucide-react';
import { format } from 'date-fns';
import { uz } from 'date-fns/locale';
import Notebook, { Note } from './components/Notebook';

// Custom Hook for Local Storage
function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue] as const;
}

// Background Component
const AnimatedBackground = () => (
  <div className="fixed inset-0 z-[-1] bg-[#0f172a] overflow-hidden">
    <motion.div 
      animate={{ 
        scale: [1, 1.2, 1], 
        opacity: [0.3, 0.5, 0.3],
        rotate: [0, 90, 0]
      }} 
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }} 
      className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/20 rounded-full blur-[120px]" 
    />
    <motion.div 
      animate={{ 
        scale: [1, 1.5, 1], 
        opacity: [0.2, 0.4, 0.2],
        rotate: [0, -90, 0]
      }} 
      transition={{ duration: 25, repeat: Infinity, ease: "linear" }} 
      className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-purple-600/20 rounded-full blur-[150px]" 
    />
    <motion.div 
      animate={{ 
        scale: [1, 1.3, 1], 
        opacity: [0.1, 0.3, 0.1],
        rotate: [0, 180, 0]
      }} 
      transition={{ duration: 30, repeat: Infinity, ease: "linear" }} 
      className="absolute top-[20%] right-[20%] w-[50%] h-[50%] bg-emerald-600/10 rounded-full blur-[120px]" 
    />
  </div>
);

// Widget Wrapper Component
const Widget = ({ children, className = "", delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay, ease: "easeOut" }}
    className={`bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl hover:bg-white/10 transition-colors duration-300 flex flex-col ${className}`}
  >
    {children}
  </motion.div>
);

export default function App() {
  // State
  const [time, setTime] = useState(new Date());
  const [userName, setUserName] = useLocalStorage('userName', 'Mehmon');
  const [isEditingName, setIsEditingName] = useState(false);
  const [profilePic, setProfilePic] = useLocalStorage('profilePic', '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [weather, setWeather] = useState<any>(null);
  const [locationName, setLocationName] = useState("Yuklanmoqda...");
  const [weatherLoading, setWeatherLoading] = useState(true);

  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isWorkMode, setIsWorkMode] = useState(true);

  const [tasks, setTasks] = useLocalStorage<{id: string, text: string, completed: boolean}[]>('tasks', []);
  const [newTask, setNewTask] = useState('');

  const [notes, setNotes] = useLocalStorage('notes', '');
  const [searchQuery, setSearchQuery] = useState('');
  const [quote, setQuote] = useState({ text: "Katta maqsadlar kichik qadamlardan boshlanadi.", author: "Noma'lum" });

  const [waterGlasses, setWaterGlasses] = useLocalStorage('waterGlasses', 0);
  const WATER_GOAL = 8;

  const [battery, setBattery] = useState<{ level: number, charging: boolean } | null>(null);

  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [notebookNotes, setNotebookNotes] = useLocalStorage<Note[]>('notebookNotes', []);

  // Time Effect
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Weather Effect (Offline Support)
  useEffect(() => {
    const fetchWeather = async (lat: number, lon: number, locName: string) => {
      if (!navigator.onLine) {
        setLocationName("Oflayn rejim");
        setWeatherLoading(false);
        return;
      }
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&windspeed_unit=kmh`);
        const data = await res.json();
        setWeather(data.current_weather);
        setLocationName(locName);
        setWeatherLoading(false);
      } catch (error) {
        console.error("Ob-havo xatosi:", error);
        setLocationName("Xatolik yuz berdi");
        setWeatherLoading(false);
      }
    };

    const fetchWeatherByIP = async () => {
      if (!navigator.onLine) {
        setLocationName("Oflayn rejim");
        setWeatherLoading(false);
        return;
      }
      try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        fetchWeather(data.latitude, data.longitude, data.city || data.region || "Sizning hududingiz");
      } catch (error) {
        console.error("IP orqali aniqlashda xatolik:", error);
        fetchWeather(41.2995, 69.2401, "Toshkent (Standart)");
      }
    };

    if ("geolocation" in navigator && navigator.onLine) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(position.coords.latitude, position.coords.longitude, "Sizning joylashuvingiz");
        },
        (error) => {
          console.warn("GPS ruxsati berilmadi, IP orqali aniqlanmoqda...", error);
          fetchWeatherByIP();
        },
        { timeout: 5000 }
      );
    } else {
      fetchWeatherByIP();
    }

    const handleOnline = () => {
      setWeatherLoading(true);
      fetchWeatherByIP();
    };
    const handleOffline = () => {
      setLocationName("Oflayn rejim");
      setWeather(null);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Pomodoro Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
      if (isWorkMode) {
        setTimeLeft(5 * 60);
        setIsWorkMode(false);
      } else {
        setTimeLeft(25 * 60);
        setIsWorkMode(true);
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, isWorkMode]);

  // Quote Effect
  useEffect(() => {
    const quotes = [
      { text: "Muvaffaqiyat - bu xatolardan xatolarga ishtiyoqni yo'qotmasdan borishdir.", author: "Winston Churchill" },
      { text: "Eng yaxshi vaqt kecha edi. Ikkinchi eng yaxshi vaqt - bugun.", author: "Xitoy maqoli" },
      { text: "O'zgarishni xohlasang, o'zingdan boshla.", author: "Mahatma Gandhi" },
      { text: "Hech qachon taslim bo'lmang. Buyuk ishlar vaqt talab etadi.", author: "Noma'lum" }
    ];
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  // Battery Effect
  useEffect(() => {
    let batteryManager: any = null;

    const updateBattery = () => {
      if (batteryManager) {
        setBattery({
          level: Math.round(batteryManager.level * 100),
          charging: batteryManager.charging
        });
      }
    };

    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((bm: any) => {
        batteryManager = bm;
        updateBattery();
        bm.addEventListener('levelchange', updateBattery);
        bm.addEventListener('chargingchange', updateBattery);
      });
    }

    return () => {
      if (batteryManager) {
        batteryManager.removeEventListener('levelchange', updateBattery);
        batteryManager.removeEventListener('chargingchange', updateBattery);
      }
    };
  }, []);

  // Handlers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.open(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`, '_blank');
      setSearchQuery('');
    }
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim()) {
      setTasks([{ id: Date.now().toString(), text: newTask, completed: false }, ...tasks]);
      setNewTask('');
    }
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getGreeting = () => {
    const hour = time.getHours();
    if (hour < 12) return "Xayrli tong";
    if (hour < 18) return "Xayrli kun";
    return "Xayrli kech";
  };

  const getWeatherIcon = (code: number) => {
    if (code <= 3) return <Sun className="w-10 h-10 text-yellow-400" />;
    if (code <= 67) return <CloudRain className="w-10 h-10 text-blue-400" />;
    return <Cloud className="w-10 h-10 text-gray-400" />;
  };

  const quickLinks = [
    { name: 'YouTube', url: 'https://youtube.com', icon: <Youtube className="w-6 h-6 text-red-500" /> },
    { name: 'GitHub', url: 'https://github.com', icon: <Github className="w-6 h-6 text-white" /> },
    { name: 'ChatGPT', url: 'https://chat.openai.com', icon: <MessageSquare className="w-6 h-6 text-green-500" /> },
    { name: 'Google', url: 'https://google.com', icon: <Globe className="w-6 h-6 text-blue-400" /> },
  ];

  return (
    <div className="min-h-screen text-white relative font-sans selection:bg-blue-500/30">
      <AnimatedBackground />

      <div className="max-w-7xl mx-auto p-4 md:p-8 h-screen overflow-y-auto custom-scrollbar">
        
        {/* Header / Search */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8"
        >
          <form onSubmit={handleSearch} className="w-full md:w-96 relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Google'dan qidiring..." 
              className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 transition-all placeholder-gray-400 backdrop-blur-md"
            />
          </form>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsNotebookOpen(true)}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-2 rounded-full transition-colors"
            >
              <BookOpen className="w-5 h-5 text-blue-400" />
              <span className="hidden md:inline font-medium">Daftar</span>
            </button>
            <div className="text-right hidden md:block">
              <p className="text-sm text-gray-400">{format(time, 'EEEE, d-MMMM', { locale: uz })}</p>
              <p className="font-medium">{getGreeting()}</p>
            </div>
          </div>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 auto-rows-max pb-10">
          
          {/* 1. Greeting & Profile (Col Span 2) */}
          <Widget className="md:col-span-2 lg:col-span-2 flex flex-row items-center justify-between" delay={0.1}>
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                {format(time, 'HH:mm')}
              </h2>
              <div className="flex items-center gap-2 text-xl md:text-2xl font-light text-gray-300">
                <span>{getGreeting()},</span>
                {isEditingName ? (
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    onBlur={() => setIsEditingName(false)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                    className="bg-transparent border-b border-blue-400 focus:outline-none w-32 md:w-48 text-white"
                    autoFocus
                  />
                ) : (
                  <span 
                    onClick={() => setIsEditingName(true)}
                    className="cursor-pointer hover:text-white transition-colors border-b border-transparent hover:border-white/30"
                  >
                    {userName}
                  </span>
                )}
              </div>
            </div>
            
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-2 border-white/20 group-hover:border-blue-400 transition-colors relative bg-white/10 flex items-center justify-center">
                {profilePic ? (
                  <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-gray-400" />
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          </Widget>

          {/* 2. Weather */}
          <Widget delay={0.2} className="justify-center">
            {weatherLoading ? (
              <div className="animate-pulse flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-white/20 rounded-full"></div>
                <div className="h-4 w-24 bg-white/20 rounded"></div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center">
                {weather ? getWeatherIcon(weather.weathercode) : <Cloud className="w-10 h-10 text-gray-500" />}
                <h3 className="text-4xl font-bold mt-3 bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
                  {weather ? `${Math.round(weather.temperature)}°C` : '--'}
                </h3>
                <p className="text-gray-400 text-sm mt-1">{locationName}</p>
                {weather && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                    <Wind className="w-3 h-3" />
                    <span>{weather.windspeed} km/h</span>
                  </div>
                )}
              </div>
            )}
          </Widget>

          {/* 3. Water Tracker */}
          <Widget delay={0.3} className="justify-center items-center">
            <div className="flex items-center gap-2 mb-4">
              <Droplets className="w-5 h-5 text-blue-400" />
              <h3 className="font-medium text-gray-200">Suv ichish</h3>
            </div>
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/10" />
                <motion.circle 
                  cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" fill="transparent" 
                  strokeDasharray={251.2}
                  strokeDashoffset={251.2 - (251.2 * (waterGlasses / WATER_GOAL))}
                  className="text-blue-500 transition-all duration-500 ease-out" 
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-bold">{waterGlasses}</span>
                <span className="text-xs text-gray-400">/ {WATER_GOAL}</span>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setWaterGlasses(Math.max(0, waterGlasses - 1))} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">-</button>
              <button onClick={() => setWaterGlasses(Math.min(WATER_GOAL, waterGlasses + 1))} className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 hover:bg-blue-500/40 flex items-center justify-center transition-colors">+</button>
            </div>
          </Widget>

          {/* 4. Pomodoro Timer */}
          <Widget delay={0.4} className="md:col-span-2 lg:col-span-1">
            <h3 className="text-lg font-medium text-gray-200 mb-4 flex items-center justify-between">
              <span>{isWorkMode ? 'Fokus vaqti' : 'Tanaffus'}</span>
              <span className={`text-xs px-2 py-1 rounded-full ${isWorkMode ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                {isWorkMode ? 'Ish' : 'Dam'}
              </span>
            </h3>
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="text-5xl font-mono font-bold tracking-wider mb-6">
                {formatTime(timeLeft)}
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsRunning(!isRunning)}
                  className={`p-4 rounded-full transition-all ${isRunning ? 'bg-white/10 hover:bg-white/20' : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/30'}`}
                >
                  {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                </button>
                <button 
                  onClick={() => {
                    setIsRunning(false);
                    setTimeLeft(isWorkMode ? 25 * 60 : 5 * 60);
                  }}
                  className="p-4 rounded-full bg-white/5 hover:bg-white/10 transition-all"
                >
                  <RotateCcw className="w-6 h-6 text-gray-400" />
                </button>
              </div>
            </div>
          </Widget>

          {/* 5. Tasks (Col Span 2) */}
          <Widget delay={0.5} className="md:col-span-2 lg:col-span-2 row-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-200">Vazifalar</h3>
              {tasks.some(t => t.completed) && (
                <button 
                  onClick={() => setTasks(tasks.filter(t => !t.completed))}
                  className="text-xs text-gray-400 hover:text-red-400 transition-colors px-2 py-1 rounded-md bg-white/5 hover:bg-white/10"
                >
                  Bajarilganlarni tozalash
                </button>
              )}
            </div>
            <form onSubmit={addTask} className="flex gap-2 mb-4">
              <input 
                type="text" 
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Yangi vazifa qo'shish..." 
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 focus:outline-none focus:border-blue-500/50 transition-colors"
              />
              <button type="submit" className="bg-blue-600 hover:bg-blue-500 p-2 rounded-xl transition-colors">
                <Plus className="w-6 h-6" />
              </button>
            </form>
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2 max-h-[300px]">
              <AnimatePresence mode="popLayout">
                {tasks.length === 0 ? (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gray-500 text-center mt-8">Hozircha vazifalar yo'q</motion.p>
                ) : (
                  tasks.map(task => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, x: -20, scale: 0.9 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 20, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                      key={task.id} 
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all ${task.completed ? 'bg-white/5 border-transparent' : 'bg-white/10 border-white/5 hover:border-white/20'}`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <button onClick={() => toggleTask(task.id)} className="flex-shrink-0">
                          {task.completed ? <CheckCircle className="w-5 h-5 text-green-400" /> : <Circle className="w-5 h-5 text-gray-400" />}
                        </button>
                        <span className={`truncate transition-all ${task.completed ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                          {task.text}
                        </span>
                      </div>
                      <button onClick={() => deleteTask(task.id)} className="text-gray-500 hover:text-red-400 transition-colors p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </Widget>

          {/* 6. Quick Notes */}
          <Widget delay={0.6} className="md:col-span-1 lg:col-span-1 row-span-2 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-200">Tezkor Eslatmalar</h3>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500">{notes.length} belgi</span>
                <button 
                  onClick={() => setNotes('')} 
                  className="text-gray-500 hover:text-red-400 transition-colors"
                  title="Tozalash"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Fikrlaringizni yozib qoldiring..."
              className="flex-1 w-full bg-transparent border-none resize-none focus:outline-none text-gray-300 placeholder-gray-600 custom-scrollbar leading-relaxed"
            />
            <div className="mt-2 text-right">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider">Avtomatik saqlanadi</span>
            </div>
          </Widget>

          {/* 7. Quick Links, Battery & Calendar */}
          <div className="md:col-span-3 lg:col-span-1 flex flex-col gap-6">
            {/* Battery Widget */}
            <Widget delay={0.7} className="flex-row items-center justify-between py-4">
              <div className="flex items-center gap-3">
                {battery?.charging ? (
                  <BatteryCharging className="w-6 h-6 text-green-400" />
                ) : (
                  <Battery className={`w-6 h-6 ${battery && battery.level <= 20 ? 'text-red-400' : 'text-gray-300'}`} />
                )}
                <span className="font-medium text-gray-200">Batareya</span>
              </div>
              <span className="text-xl font-bold">{battery ? `${battery.level}%` : '--%'}</span>
            </Widget>

            {/* Mini Calendar Widget */}
            <Widget delay={0.75} className="flex flex-col items-center justify-center py-6">
              <div className="flex items-center gap-2 mb-2 text-blue-400">
                <CalendarIcon className="w-5 h-5" />
                <span className="font-medium uppercase tracking-wider text-sm">{format(time, 'MMMM', { locale: uz })}</span>
              </div>
              <span className="text-5xl font-bold text-white mb-1">{format(time, 'd')}</span>
              <span className="text-gray-400 text-sm">{format(time, 'EEEE', { locale: uz })}</span>
            </Widget>

            {/* Quick Links Widget */}
            <Widget delay={0.8} className="flex-1">
              <h3 className="text-lg font-medium text-gray-200 mb-4">Tezkor Havolalar</h3>
              <div className="grid grid-cols-2 gap-3">
                {quickLinks.map((link, index) => (
                  <a 
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5 hover:border-white/20"
                  >
                    {link.icon}
                    <span className="text-xs text-gray-400 mt-2">{link.name}</span>
                  </a>
                ))}
              </div>
            </Widget>
          </div>

          {/* 8. Quote of the Day */}
          <Widget delay={0.9} className="md:col-span-3 lg:col-span-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-none">
            <div className="flex flex-col items-center text-center px-4 py-2">
              <p className="text-lg md:text-xl font-medium italic text-gray-200 mb-2">"{quote.text}"</p>
              <p className="text-sm text-gray-400">— {quote.author}</p>
            </div>
          </Widget>

        </div>
      </div>

      <AnimatePresence>
        {isNotebookOpen && (
          <Notebook 
            notes={notebookNotes} 
            setNotes={setNotebookNotes} 
            onClose={() => setIsNotebookOpen(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

