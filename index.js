import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  PenTool,
  Eraser,
  Save,
  Trash2,
  Plus,
  ChevronLeft,
  Grid3X3,
  Download,
  Highlighter,
  Undo,
  BookOpen,
  Search,
  Calendar,
  Settings,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react';

/**
 * CUSTOM CSS ANIMATIONS
 * Adding some custom animations for a more distinctive feel
 */
const customStyles = `
  @keyframes slideUp {
    from { transform: translateY(20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  @keyframes slideDown {
    from { transform: translateY(-10px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-5px); }
  }

  @keyframes pulse-glow {
    0%, 100% { box-shadow: 0 0 20px rgba(139, 92, 246, 0.3); }
    50% { box-shadow: 0 0 30px rgba(139, 92, 246, 0.6); }
  }

  .animate-slideUp {
    animation: slideUp 0.3s ease-out;
  }

  .animate-slideDown {
    animation: slideDown 0.2s ease-out;
  }

  .animate-float {
    animation: float 3s ease-in-out infinite;
  }

  .animate-pulse-glow {
    animation: pulse-glow 2s ease-in-out infinite;
  }

  /* Custom scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: rgba(139, 92, 246, 0.1);
    border-radius: 10px;
  }

  ::-webkit-scrollbar-thumb {
    background: linear-gradient(45deg, #8b5cf6, #3b82f6);
    border-radius: 10px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(45deg, #7c3aed, #2563eb);
  }
`;

// Inject custom styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.type = "text/css";
  styleSheet.innerText = customStyles;
  document.head.appendChild(styleSheet);
}

/**
 * STORAGE UTILITIES
 * Handles CRUD operations with localStorage
 */
const STORAGE_KEY = 'scholar_sketch_data';

// Returns object { success: boolean, error: string }
const saveToStorage = (notes) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return { success: true };
  } catch (e) {
    console.error("Storage Error:", e);
    return { success: false, error: "Storage full! Delete old notes." };
  }
};

const loadFromStorage = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

/**
 * MAIN COMPONENT
 */
export default function App() {
  const [view, setView] = useState('dashboard'); // dashboard | editor
  const [notes, setNotes] = useState([]);
  const [currentNoteId, setCurrentNoteId] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [noteToDelete, setNoteToDelete] = useState(null); // State for delete confirmation

  // Load notes on mount
  useEffect(() => {
    setNotes(loadFromStorage());
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
  };

  // CRUD: Create
  const createNote = () => {
    const newNote = {
      id: Date.now().toString(),
      title: 'Untitled Canvas',
      subject: 'General',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      thumbnail: null, // Base64 preview
      data: null, // Full canvas data
      paperType: 'grid' // grid, line, dots, blank
    };
    setNotes([newNote, ...notes]);
    setCurrentNoteId(newNote.id);
    setView('editor');
  };

  // CRUD: Update
  const updateNote = (id, data, thumbnail) => {
    const updatedNotes = notes.map(note => 
      note.id === id 
        ? { ...note, ...data, thumbnail, updatedAt: new Date().toISOString() } 
        : note
    );
    
    setNotes(updatedNotes);
    const result = saveToStorage(updatedNotes);
    
    if (result.success) {
      showToast("Note saved successfully!");
    } else {
      showToast(result.error, "error");
    }
  };

  // CRUD: Request Delete
  const requestDelete = (id) => {
    setNoteToDelete(id);
  };

  // CRUD: Execute Delete
  const confirmDelete = () => {
    if (!noteToDelete) return;
    
    const filtered = notes.filter(n => n.id !== noteToDelete);
    setNotes(filtered);
    const result = saveToStorage(filtered);
    
    if (result.success) {
      showToast("Canvas deleted permanently");
    } else {
      showToast("Error deleting note", "error");
    }
    setNoteToDelete(null);
  };

  // Navigation
  const openNote = (id) => {
    setCurrentNoteId(id);
    setView('editor');
  };

  const goHome = () => {
    setView('dashboard');
    setCurrentNoteId(null);
  };

  const activeNote = notes.find(n => n.id === currentNoteId);

  return (
    <div className="h-screen w-full bg-gradient-to-br from-violet-50 via-blue-50 to-cyan-50 text-slate-800 font-sans overflow-hidden flex flex-col relative">
      {view === 'dashboard' ? (
        <Dashboard 
          notes={notes} 
          onCreate={createNote} 
          onOpen={openNote} 
          onDelete={requestDelete} 
        />
      ) : (
        <Editor 
          note={activeNote} 
          onSave={updateNote} 
          onBack={goHome}
          showToast={showToast}
        />
      )}
      
      {/* Toast Notification */}
      <Toast 
        show={toast.show} 
        message={toast.message} 
        type={toast.type} 
        onClose={() => setToast(prev => ({...prev, show: false}))} 
      />

      {/* Delete Confirmation Modal */}
      {noteToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xs md:max-w-sm overflow-hidden transform scale-100 border border-white/20">
            <div className="p-6 flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                <Trash2 size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Delete this note?</h3>
              <p className="text-sm text-slate-500 mb-6">
                This action cannot be undone. The note will be permanently removed from your local storage.
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setNoteToDelete(null)}
                  className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-slate-600 font-medium hover:bg-gradient-to-r hover:from-slate-50 hover:to-slate-100 hover:border-slate-400 transition-all duration-200 shadow-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-500 to-red-600 rounded-xl text-white font-medium hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-500/25 transition-all duration-200 transform hover:scale-105"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * TOAST COMPONENT
 */
const Toast = ({ show, message, type, onClose }) => {
  if (!show) return null;

  const isError = type === 'error';
  
  return (
    <div className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl backdrop-blur-sm animate-slideUp border
      ${isError ? 'bg-red-500/10 text-red-700 border-red-200/50 backdrop-blur-md' : 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-violet-300/20'}`}>
      {isError ? <AlertCircle size={20} /> : <CheckCircle size={20} className="text-teal-400" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="opacity-70 hover:opacity-100 ml-2">
        <X size={16} />
      </button>
    </div>
  );
};

/**
 * DASHBOARD COMPONENT
 */
const Dashboard = ({ notes, onCreate, onOpen, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          note.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'All' ? true : note.subject === filter;
    return matchesSearch && matchesFilter;
  });

  // Extract unique subjects for filter
  const subjects = ['All', ...new Set(notes.map(n => n.subject))];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-white/20 p-4 shadow-lg z-10">
        <div className="max-w-6xl mx-auto w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 p-3 rounded-2xl text-white shadow-lg shadow-violet-500/25">
              <BookOpen size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">CanvasCraft</h1>
              <p className="text-sm text-slate-600 font-medium">🎨 Where Ideas Take Shape</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto bg-white/60 backdrop-blur-sm px-4 py-3 rounded-2xl border border-white/40 shadow-lg">
            <Search size={20} className="text-violet-500" />
            <input
              type="text"
              placeholder="Search your creative canvases..."
              className="bg-transparent border-none outline-none text-sm w-full md:w-64 text-slate-700 placeholder-slate-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-white/20 px-4 py-3 overflow-x-auto shadow-sm">
        <div className="max-w-6xl mx-auto flex gap-3">
          {subjects.map(sub => (
            <button
              key={sub}
              onClick={() => setFilter(sub)}
              className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 whitespace-nowrap transform hover:scale-105 shadow-sm
                ${filter === sub
                  ? 'bg-gradient-to-r from-violet-500 to-blue-500 text-white shadow-violet-500/25 border border-violet-400/50'
                  : 'bg-white/60 text-slate-600 border border-white/40 hover:bg-white/80 hover:text-slate-800 hover:shadow-md'}`}
            >
              {sub === 'All' ? '🎨 All Canvases' : `📖 ${sub}`}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <main className="flex-1 overflow-y-auto p-4 bg-gradient-to-br from-violet-50/30 via-blue-50/30 to-cyan-50/30">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6 pb-20 px-2 sm:px-4">
          {/* Create New Card */}
          <button
            onClick={onCreate}
            className="group flex flex-col items-center justify-center h-64 bg-gradient-to-br from-white/80 to-white/60 backdrop-blur-sm border-2 border-dashed border-violet-300/50 rounded-3xl hover:border-violet-400 hover:bg-gradient-to-br hover:from-violet-50/80 hover:to-blue-50/80 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 hover:rotate-1 animate-float"
          >
            <div className="bg-gradient-to-r from-violet-500 to-blue-500 p-5 rounded-full mb-4 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 shadow-lg shadow-violet-500/25">
              <Plus size={36} className="text-white" />
            </div>
            <span className="font-bold text-slate-700 group-hover:text-violet-700 text-lg">✨ Create New Canvas</span>
            <span className="text-sm text-slate-500 mt-1">Start your creativity</span>
          </button>

          {/* Note Cards */}
          {filteredNotes.map(note => (
            <div key={note.id} className="bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-sm rounded-3xl border border-white/40 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col h-64 overflow-hidden group relative transform hover:scale-105 hover:-rotate-1 hover:shadow-violet-500/10">
              {/* Preview Area */}
              <div
                onClick={() => onOpen(note.id)}
                className="flex-1 bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden cursor-pointer rounded-t-3xl"
                style={{
                  backgroundImage: `url(${note.thumbnail})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: note.thumbnail ? 1 : 0.6
                }}
              >
                {!note.thumbnail && (
                  <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                    <div className="text-center">
                      <Grid3X3 size={48} className="mx-auto mb-2" />
                      <span className="text-xs font-medium">Empty Canvas</span>
                    </div>
                  </div>
                )}
                {/* Delete Button - Visible on hover for desktop, always visible on touch via media query logic or just always visible */}
                <div className="absolute top-3 right-3 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 transform md:translate-y-2 md:group-hover:translate-y-0">
                   <button
                    onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
                    className="bg-white/90 backdrop-blur-sm p-2.5 rounded-full text-red-500 hover:bg-red-500 hover:text-white shadow-lg border border-white/50 transition-all duration-200 hover:scale-110"
                    title="Delete Canvas"
                   >
                     <Trash2 size={16} />
                   </button>
                </div>
                {/* Decorative gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>

              {/* Info Area */}
              <div className="p-4 border-t border-white/30 bg-gradient-to-r from-white/50 to-white/30">
                <h3 className="font-bold text-slate-800 truncate mb-2 flex items-center gap-2">
                  📝 {note.title}
                </h3>
                <div className="flex justify-between items-center">
                  <span className="text-xs px-3 py-1.5 bg-gradient-to-r from-violet-100 to-blue-100 rounded-full text-violet-700 font-semibold border border-violet-200/50 flex items-center gap-1">
                    🏷️ {note.subject}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1.5 bg-white/60 px-2 py-1 rounded-full backdrop-blur-sm">
                    <Calendar size={12} />
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

/**
 * EDITOR COMPONENT
 * The main drawing interface
 */
const Editor = ({ note, onSave, onBack, showToast }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('pen'); // pen, highlighter, eraser
  const [color, setColor] = useState('#1e293b');
  const [brushSize, setBrushSize] = useState(2);
  const [title, setTitle] = useState(note.title);
  const [subject, setSubject] = useState(note.subject);
  const [paperType, setPaperType] = useState(note.paperType || 'grid');
  const [showSettings, setShowSettings] = useState(false);
  
  // History for Undo
  const [history, setHistory] = useState([]);
  
  // Track if we have loaded the initial data
  const hasLoadedData = useRef(false);

  // Initialize Canvas with ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const handleResize = () => {
        const rect = container.getBoundingClientRect();
        
        // If container has no size yet, don't do anything
        if (rect.width === 0 || rect.height === 0) return;

        // 1. Save current content to avoid loss on resize
        let tempCanvas = null;
        if (canvas.width > 0 && canvas.height > 0) {
             tempCanvas = document.createElement('canvas');
             tempCanvas.width = canvas.width;
             tempCanvas.height = canvas.height;
             const tempCtx = tempCanvas.getContext('2d');
             tempCtx.drawImage(canvas, 0, 0);
        }

        // 2. Update dimensions
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        // 3. Scale context
        ctx.scale(dpr, dpr);
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
        
        // 4. Restore context settings
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // 5. Restore Content
        if (tempCanvas) {
            // We are resizing an existing session
            ctx.drawImage(tempCanvas, 0, 0, rect.width, rect.height);
        } else if (note.data && !hasLoadedData.current) {
            // Initial load of saved note
            const img = new Image();
            img.src = note.data;
            img.onload = () => {
                ctx.drawImage(img, 0, 0, rect.width, rect.height);
                saveStateToHistory(); 
                hasLoadedData.current = true;
            };
        } else if (!hasLoadedData.current) {
            // New blank note
            saveStateToHistory();
            hasLoadedData.current = true;
        }
    };

    const observer = new ResizeObserver(() => {
        window.requestAnimationFrame(handleResize);
    });

    observer.observe(container);

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  const saveStateToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    // Guard: Don't save history if canvas has 0 dimension
    if (canvas.width === 0 || canvas.height === 0) return;

    if (history.length > 9) {
        setHistory(prev => [...prev.slice(1), canvas.toDataURL()]);
    } else {
        setHistory(prev => [...prev, canvas.toDataURL()]);
    }
  }, [history]);

  const handleUndo = () => {
      if (history.length <= 1) return;
      const newHistory = [...history];
      newHistory.pop(); // Remove current state
      const previousState = newHistory[newHistory.length - 1];
      setHistory(newHistory);

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = previousState;
      img.onload = () => {
          const dpr = window.devicePixelRatio || 1;
          ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
          ctx.drawImage(img, 0, 0, canvas.width / dpr, canvas.height / dpr);
      };
  };

  const startDrawing = (e) => {
    // Prevent default to stop scrolling on touch devices
    if (e.cancelable) e.preventDefault();

    const { offsetX, offsetY } = getCoordinates(e);
    const ctx = canvasRef.current.getContext('2d');
    
    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
    
    // Tool Settings
    if (tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = brushSize * 4; // Eraser is bigger
    } else if (tool === 'highlighter') {
        ctx.globalCompositeOperation = 'multiply'; // Better highlighter effect
        ctx.strokeStyle = color + '40'; // Add transparency
        ctx.lineWidth = brushSize * 3;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = color;
        ctx.lineWidth = brushSize;
    }

    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    if (e.cancelable) e.preventDefault(); // Stop scrolling on mobile
    const { offsetX, offsetY } = getCoordinates(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineTo(offsetX, offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.closePath();
        setIsDrawing(false);
        ctx.globalCompositeOperation = 'source-over'; // Reset
        saveStateToHistory();
    }
  };

  const getCoordinates = (e) => {
    // Handle Touch and Mouse uniformly
    if (e.nativeEvent.touches && e.nativeEvent.touches.length > 0) {
        const rect = canvasRef.current.getBoundingClientRect();
        return {
            offsetX: e.nativeEvent.touches[0].clientX - rect.left,
            offsetY: e.nativeEvent.touches[0].clientY - rect.top
        };
    } else if (e.nativeEvent.changedTouches && e.nativeEvent.changedTouches.length > 0) {
         // For touchend
        const rect = canvasRef.current.getBoundingClientRect();
        return {
            offsetX: e.nativeEvent.changedTouches[0].clientX - rect.left,
            offsetY: e.nativeEvent.changedTouches[0].clientY - rect.top
        };
    }
    return { offsetX: e.nativeEvent.offsetX, offsetY: e.nativeEvent.offsetY };
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    // Guard against 0-size
    if (canvas.width === 0 || canvas.height === 0) return;

    // Create a thumbnail (smaller version)
    const thumbCanvas = document.createElement('canvas');
    const thumbCtx = thumbCanvas.getContext('2d');
    thumbCanvas.width = 300;
    thumbCanvas.height = 200;
    
    // Fill white background for thumbnail
    thumbCtx.fillStyle = '#ffffff';
    thumbCtx.fillRect(0, 0, 300, 200);
    thumbCtx.drawImage(canvas, 0, 0, 300, 200);

    onSave(note.id, {
        title,
        subject,
        paperType,
        data: canvas.toDataURL()
    }, thumbCanvas.toDataURL('image/jpeg', 0.4)); // Lower quality for thumb to save space
  };

  const downloadImage = () => {
    const canvas = canvasRef.current;
    // Guard against 0-size to prevent InvalidStateError
    if (canvas.width === 0 || canvas.height === 0) {
        showToast("Canvas not ready", "error");
        return;
    }

    try {
        // Composite background for download
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const ctx = tempCanvas.getContext('2d');
        
        // Draw background color white
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        
        // If grid/lines, manually draw them (omitted for simplicity, just saving white bg + drawing)
        ctx.drawImage(canvas, 0, 0);
        
        const link = document.createElement('a');
        link.download = `${title.replace(/\s+/g, '_')}.png`;
        link.href = tempCanvas.toDataURL();
        link.click();
        showToast("Image Downloaded!");
    } catch (e) {
        showToast("Download failed", "error");
    }
  };

  // Paper Pattern CSS
  const getPaperStyle = () => {
      const gridSize = '30px 30px';
      const lineColor = '#c4b5fd'; // violet-300
      const dotColor = '#93c5fd'; // blue-300
      switch(paperType) {
          case 'grid':
            return {
                backgroundImage: `linear-gradient(${lineColor} 1px, transparent 1px), linear-gradient(90deg, ${lineColor} 1px, transparent 1px)`,
                backgroundSize: gridSize
            };
          case 'line':
            return {
                backgroundImage: `linear-gradient(${lineColor} 1px, transparent 1px)`,
                backgroundSize: '100% 30px'
            };
          case 'dots':
            return {
                backgroundImage: `radial-gradient(${dotColor} 2px, transparent 2px)`,
                backgroundSize: '25px 25px'
            };
          default: return { backgroundColor: 'rgba(255, 255, 255, 0.95)' };
      }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-violet-50 via-blue-50 to-cyan-50">
        {/* Top Bar */}
        <div className="bg-white/80 backdrop-blur-lg border-b border-white/20 p-3 flex items-center gap-4 justify-between shadow-lg z-20">
            <div className="flex items-center gap-4">
                <button onClick={() => { handleSave(); onBack(); }} className="p-3 hover:bg-gradient-to-r hover:from-slate-100 hover:to-slate-50 rounded-xl text-slate-600 transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105">
                    <ChevronLeft size={24} />
                </button>
                <div className="flex flex-col gap-1">
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="font-bold text-xl text-slate-800 outline-none bg-transparent w-48 md:w-72 placeholder-slate-400 border-b-2 border-transparent focus:border-violet-400 transition-colors"
                        placeholder="🎨 Creative Canvas Title"
                    />
                    <input
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="text-sm text-slate-600 outline-none bg-transparent w-40 placeholder-slate-400 border-b border-transparent focus:border-blue-400 transition-colors"
                        placeholder="🏷️ Canvas Category"
                    />
                </div>
            </div>

            <div className="flex items-center gap-3">
                <button onClick={handleUndo} className="p-3 text-slate-600 hover:bg-gradient-to-r hover:from-slate-100 hover:to-slate-50 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105" title="Undo">
                    <Undo size={20} />
                </button>
                <button onClick={() => setShowSettings(!showSettings)} className="p-3 text-slate-600 hover:bg-gradient-to-r hover:from-slate-100 hover:to-slate-50 rounded-xl md:hidden transition-all duration-200 shadow-sm hover:shadow-md">
                    <Settings size={20} />
                </button>
                <div className="hidden md:flex items-center gap-3 border-l border-white/30 pl-4">
                    <select
                        value={paperType}
                        onChange={(e) => setPaperType(e.target.value)}
                        className="text-sm border border-white/40 rounded-xl px-3 py-2 bg-white/60 backdrop-blur-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all"
                    >
                        <option value="grid">🎯 Grid</option>
                        <option value="line">📏 Lines</option>
                        <option value="dots">⚪ Dots</option>
                        <option value="blank">📄 Blank</option>
                    </select>
                    <button onClick={downloadImage} className="p-3 text-violet-600 hover:bg-gradient-to-r hover:from-violet-50 hover:to-blue-50 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105">
                        <Download size={20} />
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 shadow-lg shadow-violet-500/25 transform hover:scale-105"
                    >
                        <Save size={18} /> Save Canvas
                    </button>
                </div>
            </div>
        </div>

        {/* Mobile Settings Drawer (Optional overlay for small screens) */}
        {showSettings && (
            <div className="md:hidden absolute top-20 right-0 left-0 bg-white/90 backdrop-blur-lg border-b border-white/20 p-5 z-30 shadow-xl animate-slideDown rounded-b-3xl">
                 <div className="flex flex-col gap-5">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">🎨 Canvas Style</label>
                        <select
                            value={paperType}
                            onChange={(e) => setPaperType(e.target.value)}
                            className="text-sm border border-white/40 rounded-xl px-3 py-2 bg-white/60 backdrop-blur-sm shadow-sm"
                        >
                            <option value="grid">🎯 Grid</option>
                            <option value="line">📏 Lines</option>
                            <option value="dots">⚪ Dots</option>
                            <option value="blank">📄 Blank</option>
                        </select>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => { handleSave(); setShowSettings(false); }}
                            className="flex-1 bg-gradient-to-r from-violet-600 to-blue-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-violet-500/25 transform hover:scale-105 transition-all duration-200"
                        >
                            💾 Save Canvas
                        </button>
                        <button
                            onClick={downloadImage}
                            className="flex-1 bg-gradient-to-r from-slate-100 to-slate-200 text-slate-600 py-3 rounded-xl border border-white/40 font-semibold shadow-sm hover:shadow-md transition-all duration-200"
                        >
                            📤 Export PNG
                        </button>
                    </div>
                 </div>
            </div>
        )}

        {/* Main Canvas Area */}
        <div className="flex-1 relative overflow-hidden flex flex-col md:flex-row">

            {/* Toolbar - Left on Desktop, Bottom on Mobile */}
            <div className="bg-white/80 backdrop-blur-lg border-r border-white/20 p-3 md:w-20 flex md:flex-col items-center justify-center md:justify-start gap-5 md:pt-8 z-10 shadow-lg order-2 md:order-1 h-20 md:h-auto w-full rounded-t-3xl md:rounded-none">
                {/* Tools */}
                <div className="flex md:flex-col gap-2 bg-gradient-to-r from-white/60 to-white/40 backdrop-blur-sm p-2 rounded-2xl shadow-lg border border-white/30">
                    <ToolButton
                        active={tool === 'pen'}
                        onClick={() => setTool('pen')}
                        icon={<PenTool size={22} />}
                        label="Pen"
                    />
                    <ToolButton
                        active={tool === 'highlighter'}
                        onClick={() => setTool('highlighter')}
                        icon={<Highlighter size={22} />}
                        label="Highlight"
                    />
                    <ToolButton
                        active={tool === 'eraser'}
                        onClick={() => setTool('eraser')}
                        icon={<Eraser size={22} />}
                        label="Erase"
                    />
                </div>

                <div className="h-8 w-px bg-slate-200 md:h-px md:w-8"></div>

                {/* Colors */}
                <div className="flex md:flex-col gap-3 items-center">
                    {[
                        { color: '#1e293b', emoji: '⚫' },
                        { color: '#ef4444', emoji: '🔴' },
                        { color: '#2563eb', emoji: '🔵' },
                        { color: '#16a34a', emoji: '🟢' }
                    ].map(({ color: c, emoji }) => (
                        <button
                            key={c}
                            onClick={() => { setColor(c); setTool('pen'); }}
                            className={`group relative w-8 h-8 rounded-full border-3 transition-all duration-200 transform hover:scale-125 shadow-lg ${
                                color === c && tool !== 'eraser'
                                ? 'scale-125 border-white shadow-xl ring-2 ring-violet-300/50'
                                : 'border-white/50 hover:border-white/80'
                            }`}
                            style={{ backgroundColor: c }}
                            title={`Color: ${c}`}
                        >
                            <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 flex items-center justify-center">
                                {emoji}
                            </span>
                        </button>
                    ))}
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => { setColor(e.target.value); setTool('pen'); }}
                        className="w-8 h-8 p-0 border-0 rounded-full overflow-hidden cursor-pointer shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-110"
                        title="Custom Color"
                    />
                </div>

                <div className="h-8 w-px bg-slate-200 md:h-px md:w-8"></div>

                {/* Brush Size */}
                <div className="flex md:flex-col gap-4 items-center">
                    {[2, 4, 8].map(size => (
                        <button
                            key={size}
                            onClick={() => setBrushSize(size)}
                            className={`group relative rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-200 transform hover:scale-110 shadow-lg ${
                                brushSize === size
                                ? 'opacity-100 shadow-violet-500/25 scale-110 ring-2 ring-violet-300/50'
                                : 'opacity-60 hover:opacity-80'
                            }`}
                            style={{ width: size * 2 + 6, height: size * 2 + 6 }}
                            title={`Size: ${size}`}
                        >
                            <span className="text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 flex items-center justify-center">
                                {size}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Canvas Container */}
            <div
                ref={containerRef}
                className="flex-1 relative bg-gradient-to-br from-white/95 to-white/80 cursor-crosshair order-1 md:order-2 overflow-hidden touch-none shadow-inner rounded-b-3xl md:rounded-none border border-white/30"
                style={getPaperStyle()}
            >
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="absolute top-0 left-0 touch-none"
                    style={{ touchAction: 'none' }} 
                />
            </div>
        </div>
    </div>
  );
};

// Small utility component for tool buttons
const ToolButton = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`group relative p-3 rounded-xl transition-all duration-200 transform hover:scale-110 ${
            active
            ? 'bg-gradient-to-r from-violet-500 to-blue-500 text-white shadow-lg shadow-violet-500/25 ring-2 ring-violet-300/50 animate-pulse-glow'
            : 'text-slate-500 hover:text-violet-600 hover:bg-white/60 hover:shadow-md'
        }`}
        title={label}
    >
        {icon}
        {/* Tooltip for mobile */}
        <span className="md:hidden absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {label}
        </span>
    </button>
);