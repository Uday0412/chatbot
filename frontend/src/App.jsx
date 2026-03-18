import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2, Sparkles, AlertCircle, X, Menu, Trash2, Edit2, Plus, MessageSquare, PanelLeftClose, PanelLeftOpen, LogOut, Settings, ChevronRight, Copy, Check, MoreVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

const BASE_URL = 'http://localhost:8000';

const CustomLoader = () => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex justify-start gap-4 items-start mb-8"
  >
    <div className="w-9 h-9 rounded-[1.25rem] bg-white flex items-center justify-center shrink-0 border-transparent shadow-[0_4px_20px_rgba(255,255,255,0.1)]">
      <Bot size={20} className="text-black" />
    </div>
    <div className="flex gap-3 items-center text-gray-400 bg-[#2f2f2f] px-5 py-3 rounded-[1.5rem] border border-white/5 shadow-lg">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            className="w-1.5 h-1.5 bg-blue-500 rounded-full"
          />
        ))}
      </div>
      <span className="text-xs font-bold tracking-widest text-blue-400/80 uppercase">Processing</span>
    </div>
  </motion.div>
);

const MessageContent = ({ content, role }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group relative w-full max-w-full overflow-hidden">
      <div className={`prose prose-invert max-w-full text-[15.5px] leading-[1.8] tracking-tight break-words 
        prose-p:my-2 prose-p:leading-[1.8]
        prose-headings:text-white prose-headings:font-bold prose-headings:tracking-tight
        prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
        prose-strong:text-white prose-strong:font-bold
        prose-ul:my-4 prose-li:my-1
        prose-code:text-emerald-300 prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none
        prose-pre:bg-transparent prose-pre:p-0 prose-pre:my-6`}>
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={{
            code({node, inline, className, children, ...props}) {
              const match = /language-(\w+)/.exec(className || '')
              return !inline && match ? (
                <div className="relative group/code my-6 rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] bg-[#0d0d0d]">
                  <div className="flex items-center justify-between px-5 py-2.5 bg-white/5 border-b border-white/5">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">{match[1]}</span>
                    <button 
                      onClick={() => navigator.clipboard.writeText(String(children).replace(/\n$/, ''))}
                      className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 hover:text-white transition-colors"
                    >
                      <Copy size={12} />
                      COPY CODE
                    </button>
                  </div>
                  <SyntaxHighlighter
                    style={atomDark}
                    language={match[1]}
                    PreTag="div"
                    customStyle={{
                      margin: 0,
                      padding: '1.5rem',
                      fontSize: '13.5px',
                      background: 'transparent',
                      lineHeight: '1.6',
                    }}
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                </div>
              ) : (
                <code className={`${className}`} {...props}>
                  {children}
                </code>
              )
            }
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
      {role === 'bot' && content && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 flex items-center gap-4 border-t border-white/5 pt-3"
        >
          <button 
            onClick={handleCopy}
            className="flex items-center gap-2 text-[10px] font-black text-[#555] hover:text-[#999] transition-colors tracking-widest uppercase"
          >
            {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy Response'}
          </button>
        </motion.div>
      )}
    </div>
  );
};

const CustomPopup = ({ message, onClose }) => (
  <AnimatePresence>
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        className="bg-[#171717] border border-white/10 rounded-[2.5rem] p-10 max-w-[420px] w-full shadow-[0_25px_100px_rgba(0,0,0,0.8)] text-center relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-500/0 via-red-500/50 to-red-500/0"></div>
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 bg-red-500/10 rounded-[1.75rem] flex items-center justify-center text-red-500">
            <AlertCircle size={36} strokeWidth={1.5} />
          </div>
          <div className="space-y-4">
            <h3 className="text-2xl font-black text-white tracking-tight">System Alert</h3>
            <p className="text-[#989898] text-[15px] leading-relaxed font-normal">{message}</p>
          </div>
          <button 
            onClick={onClose} 
            className="w-full mt-4 py-4.5 group bg-white hover:bg-[#e4e4e4] text-black rounded-2xl font-black text-[13px] uppercase tracking-[0.1em] transition-all transform active:scale-95 flex items-center justify-center gap-2"
          >
            Acknowledge 
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </motion.div>
    </div>
  </AnimatePresence>
);

const ChatItem = ({ session, activeSession, setActiveSession, setMobileSidebar, renameChat, deleteChat }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(session.title === "New Chat" ? "Untitled Journey" : session.title);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing) inputRef.current?.focus();
  }, [isEditing]);

  const handleRename = async () => {
    if (title.trim() === "" || title === session.title) {
      setIsEditing(false);
      return;
    }
    await renameChat(session.id, title);
    setIsEditing(false);
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      onClick={() => { if(!isEditing) { setActiveSession(session); setMobileSidebar(false); } }} 
      className={`group relative flex items-center gap-3 px-4 py-3 rounded-2xl cursor-pointer transition-all duration-500 border-2 ${
        activeSession?.id === session.id 
          ? 'bg-[#2f2f2f] border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.4)] ring-1 ring-blue-500/20' 
          : 'hover:bg-[#2f2f2f]/40 border-transparent hover:border-white/5'
      }`}
    >
      <div className={`p-1.5 rounded-lg transition-colors ${activeSession?.id === session.id ? 'bg-blue-500/10 text-blue-400' : 'text-gray-600 group-hover:text-gray-400'}`}>
        <MessageSquare size={16} strokeWidth={2} />
      </div>
      
      {isEditing ? (
        <input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleRename();
            if (e.key === 'Escape') setIsEditing(false);
          }}
          className="bg-transparent text-[13.5px] font-bold text-white outline-none w-full border-b-2 border-blue-500/80 pb-1"
        />
      ) : (
        <span className={`text-[13px] truncate font-bold tracking-tight flex-1 ${activeSession?.id === session.id ? 'text-white' : 'text-gray-500 group-hover:text-gray-200'}`}>
          {session.title === "New Chat" ? "Untitled Journey" : session.title}
        </span>
      )}

      {activeSession?.id === session.id && !isEditing && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-1.5"
        >
          <button 
            onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} 
            className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-all shadow-sm"
            title="Rename"
          >
            <Edit2 size={13} strokeWidth={2.5} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); deleteChat(session.id); }} 
            className="p-1.5 hover:bg-red-500/15 rounded-lg text-gray-400 hover:text-red-400 transition-all shadow-sm"
            title="Delete"
          >
            <Trash2 size={13} strokeWidth={2.5} />
          </button>
        </motion.div>
      )}
    </motion.div>
  );
};

function App() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Default open on desktop
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [errorPopup, setErrorPopup] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const initialize = async () => {
      const savedSessionId = localStorage.getItem('activeChatId');
      await fetchSessions(savedSessionId);
    };
    initialize();
  }, []);

  useEffect(() => {
    if (activeSession) {
      localStorage.setItem('activeChatId', activeSession.id);
      fetchMessages(activeSession.id);
    } else {
      // Don't clear messages if we are waiting for sessions to load
      if (sessions.length === 0) return;
      setMessages([{ role: 'bot', content: "New conversation started. How can I help you today?" }]);
    }
  }, [activeSession, sessions.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const fetchSessions = async (savedId) => {
    try {
      const res = await fetch(`${BASE_URL}/sessions`);
      const data = await res.json();
      setSessions(data);
      if (savedId) {
        const found = data.find(s => s.id === savedId);
        if (found) {
          setActiveSession(found);
        } else if (data.length > 0) {
          setActiveSession(data[0]);
        }
      } else if (data.length > 0) {
        setActiveSession(data[0]);
      }
    } catch (err) { console.error(err); }
  };

  const fetchMessages = async (sid) => {
    try {
      const res = await fetch(`${BASE_URL}/sessions/${sid}/messages`);
      const data = await res.json();
      setMessages(data.length ? data : [{ role: 'bot', content: "Continue your conversation..." }]);
    } catch (err) { console.error(err); }
  };

  const handleNewChat = () => {
    // FIXED: If we already have a New Chat session that is empty, just select it
    const existingNewChat = sessions.find(s => s.title === "New Chat");
    if (existingNewChat) {
      setActiveSession(existingNewChat);
      setMobileSidebar(false);
      return;
    }
    createNewChat();
  };

  const createNewChat = async () => {
    try {
      const res = await fetch(`${BASE_URL}/sessions`, { method: 'POST' });
      const newSess = await res.json();
      setSessions([newSess, ...sessions]);
      setActiveSession(newSess);
      setMobileSidebar(false);
    } catch (err) { setErrorPopup("Failed to initialize session"); }
  };

  const deleteChat = async (sid) => {
    if (!sid) return;
    try {
      await fetch(`${BASE_URL}/sessions/${sid}`, { method: 'DELETE' });
      setSessions(prev => prev.filter(s => s.id !== sid));
      if (activeSession?.id === sid) {
        setActiveSession(null);
        localStorage.removeItem('activeChatId');
      }
    } catch (err) { console.error(err); }
  };

  const renameChat = async (sid, newTitle) => {
    if (!sid) return;
    try {
      await fetch(`${BASE_URL}/sessions/${sid}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle })
      });
      // Optimized: Update sessions list locally without full refresh
      setSessions(prev => prev.map(s => s.id === sid ? { ...s, title: newTitle } : s));
    } catch (err) { console.error(err); }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    let sess = activeSession;
    const tempInput = input;
    setInput('');
    
    // Auto-create session if none active
    if (!sess) {
      try {
        const res = await fetch(`${BASE_URL}/sessions`, { method: 'POST' });
        sess = await res.json();
        setSessions(prev => [sess, ...prev]);
        setActiveSession(sess);
      } catch (err) {
        setErrorPopup("Session creation failed");
        return;
      }
    }

    const userMsg = { role: 'user', content: tempInput };
    setMessages(prev => [...prev.filter(m => m.content !== "New conversation started. How can I help you today?"), userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/chat/${sess.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: tempInput })
      });

      if (!response.ok) throw new Error();

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let botContent = "";
      
      setMessages(prev => [...prev, { role: 'bot', content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        botContent += decoder.decode(value, { stream: true });
        
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'bot', content: botContent };
          return updated;
        });
      }
      fetchSessions();
    } catch (err) { 
      setErrorPopup("Connection to Gemini lost. Check backend."); 
    } finally { 
      setIsLoading(false); 
    }
  };

  return (
    <div className="flex h-screen bg-[#212121] text-[#ececec] overflow-hidden font-sans selection:bg-white/20">
      {errorPopup && <CustomPopup message={errorPopup} onClose={() => setErrorPopup(null)} />}

      {/* Mobile Drawer Overlay */}
      {mobileSidebar && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden transition-opacity duration-300" onClick={() => setMobileSidebar(false)} />
      )}

      {/* Sidebar - ChatGPT Style */}
      <aside className={`fixed md:relative inset-y-0 left-0 w-[260px] bg-[#171717] z-[70] transform ${mobileSidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} ${!isSidebarOpen && 'md:hidden'} transition-all duration-300 ease-in-out flex flex-col`}>
        <div className="p-3">
          <button 
            onClick={handleNewChat} 
            className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#2f2f2f] rounded-lg transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center">
                <Bot size={16} className="text-black" />
              </div>
              <span className="text-sm font-medium">New chat</span>
            </div>
            <Edit2 size={16} className="text-[#b4b4b4] group-hover:text-white" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 scrollbar-none hover:scrollbar-thin scrollbar-thumb-[#373737]">
          <p className="text-[10px] font-[900] text-[#4d4d4d] px-3 mb-4 uppercase tracking-[0.2em]">Recent Conversations</p>
          <AnimatePresence mode="popLayout">
            {sessions.map(s => (
              <ChatItem 
                key={s.id} 
                session={s} 
                activeSession={activeSession} 
                setActiveSession={setActiveSession} 
                setMobileSidebar={setMobileSidebar} 
                renameChat={renameChat} 
                deleteChat={deleteChat} 
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="p-3 border-t border-white/5 space-y-1">
          <div className="p-3 flex flex-col items-center gap-1 rounded-xl">
             <p className="text-[10px] uppercase tracking-[0.2em] font-black text-[#676767]">Developer</p>
             <p className="text-xs font-bold text-blue-500/80 tracking-wide">Uday Kushwaha</p>
          </div>
          <button className="w-full flex items-center gap-3 p-3 text-sm hover:bg-[#2f2f2f] rounded-lg transition-colors text-[#b4b4b4] hover:text-white">
            <Settings size={18} /> Settings
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#212121]">
        {/* Responsive Header */}
        <header className="h-14 flex items-center justify-between px-4 sticky top-0 z-40">
          <div className="flex items-center gap-2">
            {!isSidebarOpen && (
              <button onClick={() => setIsSidebarOpen(true)} className="hidden md:flex p-2 hover:bg-[#2f2f2f] rounded-lg text-[#b4b4b4] transition-colors">
                <PanelLeftOpen size={20} />
              </button>
            )}
            {isSidebarOpen && (
              <button onClick={() => setIsSidebarOpen(false)} className="hidden md:flex p-2 hover:bg-[#2f2f2f] rounded-lg text-[#b4b4b4] transition-colors">
                <PanelLeftClose size={20} />
              </button>
            )}
            <button onClick={() => setMobileSidebar(true)} className="md:hidden p-2 hover:bg-[#2f2f2f] rounded-lg text-[#b4b4b4]">
              <Menu size={20} />
            </button>
            
            <div className="flex items-center gap-2 font-semibold text-lg text-[#b4b4b4]">
              <span>Gemini 3 Flash</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#2f2f2f] rounded-full border border-white/5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_green]"></span>
                <span className="text-[10px] font-bold text-gray-400">SECURE</span>
             </div>
          </div>
        </header>

        {/* Chat Feed */}
        <main className="flex-1 overflow-y-auto w-full scrollbar-thin scrollbar-thumb-[#373737]">
          <div className="max-w-[760px] mx-auto px-4 py-8 space-y-10">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center gap-6">
                 <div className="w-16 h-16 bg-[#2f2f2f] rounded-[1.5rem] flex items-center justify-center text-white border border-white/5">
                    <Sparkles size={32} />
                 </div>
                 <h2 className="text-2xl font-bold tracking-tight">How can I help you?</h2>
              </div>
            )}
            
            {messages.map((m, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className={`flex gap-4 md:gap-7 ${m.role === 'user' ? 'justify-end' : 'justify-start'} group mb-8`}
              >
                <div className={`flex w-full ${m.role === 'user' ? 'flex-row-reverse max-w-[85%]' : 'flex-row'} items-start gap-4 md:gap-6`}>
                  <div className={`w-9 h-9 md:w-10 md:h-10 rounded-[1.25rem] flex items-center justify-center shrink-0 border-2 transition-transform hover:scale-105 active:scale-95 ${
                    m.role === 'user' ? 'bg-[#2f2f2f] border-white/5' : 'bg-white border-transparent shadow-[0_4px_20px_rgba(255,255,255,0.1)]'
                  }`}>
                    {m.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={20} className="text-black" />}
                  </div>
                  <div className={`flex-1 ${
                    m.role === 'user' 
                      ? 'bg-[#2f2f2f] px-6 py-4 rounded-[1.75rem] rounded-tr-none text-white border border-white/5 shadow-lg' 
                      : 'text-[#ececec] pt-2 px-2'
                  }`}>
                    <MessageContent content={m.content} role={m.role} />
                  </div>
                </div>
              </motion.div>
            ))}
            {isLoading && <CustomLoader />}
            <div ref={messagesEndRef} className="h-20" />
          </div>
        </main>

        {/* Floating Input Box */}
        <footer className="w-full bg-[#212121]">
          <div className="max-w-[760px] mx-auto px-4 pb-8">
            <form onSubmit={handleSend} className="relative group">
              <input 
                type="text" 
                disabled={isLoading} 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                className="w-full bg-[#2f2f2f] text-[#ececec] rounded-[2rem] py-4 pl-6 pr-14 focus:outline-none focus:ring-0 placeholder:text-[#b4b4b4] text-[16px] transition-all shadow-xl border border-white/5" 
                placeholder="Message Gemini..." 
              />
              <button 
                type="submit" 
                disabled={!input.trim() || isLoading} 
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all ${
                  !input.trim() ? 'text-[#3d3d3d]' : 'bg-white text-black hover:bg-gray-200'
                }`}
              >
                <Send size={20} fill={!input.trim() ? 'none' : 'currentColor'} />
              </button>
            </form>
            <p className="text-center text-[11px] text-[#676767] mt-3 tracking-wide">
              Gemini can make mistakes. Check important info.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;



