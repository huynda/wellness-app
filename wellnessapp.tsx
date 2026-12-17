import React, { useState, useRef, useEffect } from 'react';
import { 
  Home, Calendar, User, Activity, Compass, 
  Bell, Settings, ChevronRight, Plus, 
  Leaf, Moon, Heart, Droplet, MapPin, 
  MessageCircle, BarChart2, Star, CheckCircle,
  X, Send, Loader, Sparkles
} from 'lucide-react';

// --- API CONFIGURATION ---
const apiKey = ""; // API Key will be injected by the environment runtime

const callGeminiAPI = async (prompt) => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) {
      throw new Error('API request failed');
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Xin lỗi, tôi không thể trả lời lúc này.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Đang có lỗi kết nối, vui lòng thử lại sau.";
  }
};

// --- COMPONENTS ---

// 1. Navigation Bar
const BottomNav = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'schedule', icon: Calendar, label: 'Lịch' },
    { id: 'passport', icon: Activity, label: 'Hồ sơ' },
    { id: 'explore', icon: Compass, label: 'K.Phá' },
    { id: 'profile', icon: User, label: 'Tôi' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-3 flex justify-between items-center z-40 shadow-[0_-5px_20px_rgba(0,0,0,0.03)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-slate-900 -translate-y-1' : 'text-slate-400'}`}
          >
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className={`text-[10px] font-medium ${isActive ? 'opacity-100' : 'opacity-0 hidden'}`}>
              {tab.label}
            </span>
            {isActive && <div className="w-1 h-1 bg-amber-500 rounded-full mt-1"></div>}
          </button>
        );
      })}
    </div>
  );
};

// 2. Health Score Circle
const HealthScore = ({ score }) => {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center py-6">
      <svg className="transform -rotate-90 w-40 h-40">
        <circle cx="80" cy="80" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
        <circle
          cx="80" cy="80" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent"
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round"
          className="text-amber-400 transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold text-slate-800">{score}</span>
        <span className="text-xs text-slate-500 uppercase tracking-widest mt-1">Health Score</span>
      </div>
    </div>
  );
};

// 3. AI Chat Modal
const ChatModal = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Xin chào Linh! Mình là trợ lý Wellness AI. Bạn cảm thấy thế nào hôm nay?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Call Gemini API
    const prompt = `Bạn là một chuyên gia tư vấn sức khỏe tại một resort cao cấp. Tên khách hàng là Linh. Hãy trả lời ngắn gọn, thân thiện và hữu ích cho câu hỏi sau: "${input}"`;
    const aiResponseText = await callGeminiAPI(prompt);

    setMessages(prev => [...prev, { role: 'assistant', text: aiResponseText }]);
    setIsLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center animate-fade-in">
      <div className="bg-white w-full max-w-md h-[85vh] sm:h-[600px] rounded-t-3xl sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden">
        {/* Chat Header */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Wellness AI Assistant</h3>
              <p className="text-[10px] text-slate-300 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span> Online
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                msg.role === 'user' 
                  ? 'bg-slate-800 text-white rounded-tr-none' 
                  : 'bg-white text-slate-700 shadow-sm border border-slate-100 rounded-tl-none'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 flex gap-1 items-center">
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Hỏi về chế độ ăn, bài tập..."
              className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-slate-200 outline-none"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-amber-400 text-slate-900 p-3 rounded-xl hover:bg-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- SCREENS ---

const HomeScreen = () => (
  <div className="space-y-6 pb-24 animate-fade-in">
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-light text-slate-800">Xin chào, <span className="font-bold">Linh</span></h1>
        <p className="text-slate-500 text-sm">Ngày thứ 3 tại Resort</p>
      </div>
      <div className="bg-slate-50 p-2 rounded-full relative">
        <Bell size={20} className="text-slate-800" />
        <span className="absolute top-1 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
      </div>
    </div>

    <div className="bg-white rounded-3xl p-6 shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-slate-50">
      <HealthScore score={85} />
      <div className="grid grid-cols-3 gap-4 mt-4 text-center">
        <div className="bg-slate-50 p-3 rounded-2xl">
          <Moon size={20} className="mx-auto text-indigo-500 mb-2" />
          <div className="text-sm font-bold text-slate-700">7.5h</div>
          <div className="text-[10px] text-slate-400">Giấc ngủ</div>
        </div>
        <div className="bg-slate-50 p-3 rounded-2xl">
          <Heart size={20} className="mx-auto text-pink-500 mb-2" />
          <div className="text-sm font-bold text-slate-700">72</div>
          <div className="text-[10px] text-slate-400">Nhịp tim</div>
        </div>
        <div className="bg-slate-50 p-3 rounded-2xl">
          <Droplet size={20} className="mx-auto text-cyan-500 mb-2" />
          <div className="text-sm font-bold text-slate-700">2L</div>
          <div className="text-[10px] text-slate-400">Nước</div>
        </div>
      </div>
    </div>

    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Star size={16} className="text-amber-500 fill-amber-500" />
          Gợi ý AI hôm nay
        </h2>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar">
        <div className="min-w-[260px] bg-slate-800 text-white p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/20 rounded-bl-[100px] -mr-4 -mt-4"></div>
          <h3 className="font-bold text-lg mb-1">Thiền Detox</h3>
          <p className="text-slate-300 text-sm mb-4">Dựa trên mức stress hôm qua</p>
          <div className="flex gap-2 text-xs">
            <span className="bg-white/10 px-3 py-1 rounded-full">30 phút</span>
            <span className="bg-white/10 px-3 py-1 rounded-full">Yoga Studio</span>
          </div>
        </div>
         <div className="min-w-[260px] bg-slate-50 border border-slate-100 p-5 rounded-2xl">
          <h3 className="font-bold text-lg text-slate-800 mb-1">Trà Thảo Mộc</h3>
          <p className="text-slate-500 text-sm mb-4">Giảm nhiệt sau Yoga</p>
          <div className="flex gap-2 text-xs">
            <span className="bg-slate-200 px-3 py-1 rounded-full text-slate-700">Detox Bar</span>
            <span className="bg-slate-200 px-3 py-1 rounded-full text-slate-700">10:00 AM</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ScheduleScreen = () => {
  const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const dates = [24, 25, 26, 27, 28, 29, 30];
  const [selectedDate, setSelectedDate] = useState(26);

  return (
    <div className="space-y-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-800">Lịch trình Wellness</h1>
      <div className="flex justify-between bg-white p-2 rounded-2xl shadow-sm border border-slate-50">
        {days.map((day, index) => {
          const date = dates[index];
          const isSelected = date === selectedDate;
          return (
            <div 
              key={index} 
              onClick={() => setSelectedDate(date)}
              className={`flex flex-col items-center justify-center w-10 h-16 rounded-xl transition-all cursor-pointer ${isSelected ? 'bg-slate-800 text-white shadow-lg shadow-slate-800/20' : 'text-slate-400'}`}
            >
              <span className="text-[10px] font-medium mb-1">{day}</span>
              <span className={`text-sm font-bold ${isSelected ? 'text-amber-400' : 'text-slate-700'}`}>{date}</span>
            </div>
          )
        })}
      </div>
      <div className="space-y-4">
        <div className="flex gap-4">
          <div className="w-12 text-right text-xs text-slate-400 font-medium pt-2">08:00</div>
          <div className="flex-1 bg-amber-50 border-l-4 border-amber-400 p-4 rounded-xl">
            <h3 className="font-bold text-slate-800 text-sm">Morning Yoga Flow</h3>
            <p className="text-xs text-slate-500 mt-1">Sân vườn khu A • 60 phút</p>
            <div className="flex -space-x-2 mt-3">
              <div className="w-6 h-6 rounded-full bg-slate-300 border-2 border-white"></div>
              <div className="w-6 h-6 rounded-full bg-slate-400 border-2 border-white"></div>
              <div className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[8px] font-bold text-slate-600">+5</div>
            </div>
          </div>
        </div>
        <div className="flex gap-4 opacity-50">
          <div className="w-12 text-right text-xs text-slate-400 font-medium pt-2">10:30</div>
          <div className="flex-1 bg-white border border-slate-200 border-dashed p-4 rounded-xl flex items-center justify-center flex-col gap-2 cursor-pointer">
             <Plus size={20} className="text-slate-400" />
             <span className="text-xs font-bold text-slate-400">Đặt dịch vụ</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const PassportScreen = () => (
  <div className="space-y-6 pb-24">
    <h1 className="text-2xl font-bold text-slate-800">Hộ chiếu sức khỏe</h1>
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full border-2 border-amber-400 p-1">
             <div className="w-full h-full rounded-full bg-slate-400 bg-[url('https://i.pravatar.cc/150?img=32')] bg-cover"></div>
          </div>
          <div>
            <h2 className="text-xl font-bold">Nguyễn Thùy Linh</h2>
            <p className="text-slate-400 text-sm">Thành viên Hạng Gold</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
           <div className="text-center">
             <div className="text-amber-400 text-lg font-bold">21.5</div>
             <div className="text-[10px] text-slate-400 uppercase">BMI</div>
           </div>
           <div className="text-center border-l border-white/10">
             <div className="text-amber-400 text-lg font-bold">45kg</div>
             <div className="text-[10px] text-slate-400 uppercase">Cơ</div>
           </div>
           <div className="text-center border-l border-white/10">
             <div className="text-amber-400 text-lg font-bold">18%</div>
             <div className="text-[10px] text-slate-400 uppercase">Mỡ</div>
           </div>
        </div>
    </div>

    <div className="bg-white p-5 rounded-2xl border border-slate-100">
      <h3 className="font-bold text-slate-800 mb-4 flex items-center justify-between">
        Chỉ số Stress
        <span className="text-green-500 text-xs bg-green-50 px-2 py-1 rounded-lg font-bold">Ổn định</span>
      </h3>
      <div className="flex items-end justify-between h-24 gap-2">
         {[40, 60, 35, 50, 30, 25, 20].map((h, i) => (
           <div key={i} className="w-full bg-slate-100 rounded-t-md relative group">
              <div 
                className={`absolute bottom-0 w-full rounded-t-md transition-all duration-500 ${i === 6 ? 'bg-amber-400' : 'bg-slate-300'}`} 
                style={{height: `${h}%`}}
              ></div>
           </div>
         ))}
      </div>
      <div className="flex justify-between text-xs text-slate-400 mt-2">
        <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span className="text-amber-600 font-bold">CN</span>
      </div>
    </div>
  </div>
);

const ExploreScreen = () => {
    const categories = ['Tất cả', 'Workshop', 'Spa', 'Tour', 'Ẩm thực'];
    return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Khám phá Resort</h1>
        <div className="flex overflow-x-auto gap-2 hide-scrollbar pb-2">
           {categories.map((cat, i) => (
             <button key={i} className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium ${i === 0 ? 'bg-slate-800 text-white' : 'bg-white text-slate-500 border border-slate-200'}`}>
               {cat}
             </button>
           ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
           <div className="h-24 bg-slate-200 rounded-xl mb-3 relative overflow-hidden">
             <div className="absolute inset-0 bg-slate-800/10 flex items-center justify-center text-slate-400 text-xs">IMG: Workshop</div>
           </div>
           <h3 className="font-bold text-slate-800 text-sm">Lớp học làm nến thơm</h3>
           <p className="text-[10px] text-slate-500 mt-1">15:00 • Club House</p>
           <div className="flex justify-between items-center mt-3">
              <span className="text-xs font-bold text-amber-500">Free</span>
              <button className="bg-slate-900 text-white p-1.5 rounded-lg"><Plus size={14}/></button>
           </div>
        </div>
        <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm col-span-2 flex gap-4">
           <div className="w-24 h-24 bg-amber-100 rounded-xl flex-shrink-0"></div>
           <div className="py-1 flex flex-col justify-center">
             <div className="text-xs text-amber-600 font-bold uppercase mb-1">Dinh Dưỡng</div>
             <h3 className="font-bold text-slate-800">Set trà chiều Detox</h3>
             <p className="text-xs text-slate-500 mt-1 line-clamp-2">Thưởng thức các loại trà thảo mộc tự nhiên cùng bánh ngọt healthy ít đường.</p>
           </div>
        </div>
      </div>
    </div>
    )
};

const ProfileScreen = ({ onOpenChat }) => (
  <div className="space-y-6 pb-24">
     <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Cá nhân</h1>
        <Settings size={20} className="text-slate-400" />
     </div>

     <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-50">
        <div className="p-4 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="bg-blue-50 p-2 rounded-xl text-blue-600"><BarChart2 size={20}/></div>
              <span className="font-medium text-slate-700">Báo cáo tổng quan</span>
           </div>
           <ChevronRight size={16} className="text-slate-300"/>
        </div>
     </div>

     <div>
        <h2 className="text-lg font-bold text-slate-800 mb-3">Hành trình sau chuyến đi</h2>
        <div className="bg-slate-800 text-white rounded-3xl p-5 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
           <div className="flex justify-between items-start mb-4">
              <div>
                 <p className="text-slate-400 text-xs uppercase tracking-widest">Mini Challenge</p>
                 <h3 className="font-bold text-xl mt-1">7 ngày thở bụng</h3>
              </div>
              <div className="bg-amber-500 text-slate-900 text-xs font-bold px-2 py-1 rounded">Ngày 2/7</div>
           </div>
           <div className="space-y-3">
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                 <CheckCircle size={20} className="text-amber-400"/>
                 <span className="text-sm">Sáng: 10 phút thở 4-7-8</span>
              </div>
           </div>
           <button className="w-full mt-4 bg-white text-slate-900 py-3 rounded-xl font-bold text-sm">
              Cập nhật tiến độ
           </button>
        </div>
     </div>

      {/* Support Button */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
         <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
            <MessageCircle size={20}/>
         </div>
         <div className="flex-1">
            <h4 className="font-bold text-slate-800 text-sm">Hỗ trợ chuyên gia AI</h4>
            <p className="text-xs text-slate-500">Hỏi đáp dinh dưỡng & tập luyện 24/7</p>
         </div>
         <button 
           onClick={onOpenChat}
           className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg font-medium shadow-md hover:bg-slate-800 transition-colors"
         >
           Chat ngay
         </button>
      </div>
  </div>
);

// --- MAIN APP ---

const WellnessApp = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [isChatOpen, setIsChatOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen />;
      case 'schedule': return <ScheduleScreen />;
      case 'passport': return <PassportScreen />;
      case 'explore': return <ExploreScreen />;
      case 'profile': return <ProfileScreen onOpenChat={() => setIsChatOpen(true)} />;
      default: return <HomeScreen />;
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-900 flex justify-center">
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col">
        <div className="flex-1 overflow-y-auto hide-scrollbar p-6">
           {renderContent()}
        </div>
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
        
        {/* Chat Modal Layer */}
        <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default WellnessApp;