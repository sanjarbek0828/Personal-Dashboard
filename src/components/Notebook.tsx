import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, ChevronLeft, Save, FileText, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { uz } from 'date-fns/locale';

export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

interface NotebookProps {
  notes: Note[];
  setNotes: (notes: Note[]) => void;
  onClose: () => void;
}

export default function Notebook({ notes, setNotes, onClose }: NotebookProps) {
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  // Update local edit state when active note changes
  useEffect(() => {
    const activeNote = notes.find(n => n.id === activeNoteId);
    if (activeNote) {
      setEditTitle(activeNote.title);
      setEditContent(activeNote.content);
    } else {
      setEditTitle('');
      setEditContent('');
    }
  }, [activeNoteId]);

  const handleCreateNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Yangi qayd',
      content: '',
      updatedAt: Date.now(),
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const saveNote = (title: string, content: string) => {
    if (!activeNoteId) return;
    const updatedNotes = notes.map(n => 
      n.id === activeNoteId 
        ? { ...n, title: title || 'Nomsiz qayd', content: content, updatedAt: Date.now() } 
        : n
    );
    // Sort so newest is first
    updatedNotes.sort((a, b) => b.updatedAt - a.updatedAt);
    setNotes(updatedNotes);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditTitle(e.target.value);
    saveNote(e.target.value, editContent);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditContent(e.target.value);
    saveNote(editTitle, e.target.value);
  };

  const deleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Haqiqatan ham bu qaydni o'chirmoqchimisiz?")) {
      setNotes(notes.filter(n => n.id !== id));
      if (activeNoteId === id) {
        setActiveNoteId(null);
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute inset-0 z-50 bg-[#0f172a] flex flex-col md:flex-row overflow-hidden"
    >
      {/* Sidebar - Note List */}
      <div className={`w-full md:w-80 lg:w-96 border-r border-white/10 flex flex-col bg-white/5 ${activeNoteId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400 hover:text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-semibold text-white">Daftar</h2>
          <button onClick={handleCreateNote} className="p-2 bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors text-white">
            <Plus className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
          <AnimatePresence>
            {notes.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-gray-500 mt-10">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Hozircha qaydlar yo'q</p>
                <p className="text-sm mt-1">Yangi fikr yozish uchun + tugmasini bosing</p>
              </motion.div>
            ) : (
              notes.map(note => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={note.id}
                  onClick={() => setActiveNoteId(note.id)}
                  className={`p-4 rounded-2xl cursor-pointer transition-all border ${activeNoteId === note.id ? 'bg-blue-600/20 border-blue-500/50' : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-white truncate pr-4">{note.title}</h3>
                    <button onClick={(e) => deleteNote(note.id, e)} className="text-gray-500 hover:text-red-400 transition-colors p-1 rounded-md hover:bg-white/10">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2 mb-3">
                    {note.content || "Bo'sh qayd..."}
                  </p>
                  <div className="flex items-center text-xs text-gray-500 gap-1">
                    <Clock className="w-3 h-3" />
                    {format(note.updatedAt, 'd MMM, HH:mm', { locale: uz })}
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Editor Area */}
      <div className={`flex-1 flex flex-col bg-[#0f172a] relative ${!activeNoteId ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
        {!activeNoteId ? (
          <div className="text-center text-gray-500">
            <FileText className="w-24 h-24 mx-auto mb-6 opacity-10" />
            <p className="text-2xl font-light text-gray-400 mb-2">Qaydni tanlang</p>
            <p className="text-gray-500">yoki yangi fikr yozishni boshlang</p>
            <button 
              onClick={handleCreateNote}
              className="mt-6 px-6 py-3 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl transition-colors flex items-center gap-2 mx-auto"
            >
              <Plus className="w-5 h-5" />
              <span>Yangi qayd yaratish</span>
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col h-full max-w-4xl mx-auto w-full p-4 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setActiveNoteId(null)} className="md:hidden p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400 mr-2">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <input
                type="text"
                value={editTitle}
                onChange={handleTitleChange}
                placeholder="Qayd sarlavhasi..."
                className="flex-1 bg-transparent text-2xl md:text-4xl font-bold text-white focus:outline-none placeholder-gray-600 px-2"
              />
              <div className="flex items-center gap-2 text-sm text-gray-500 ml-4 bg-white/5 px-3 py-1.5 rounded-full">
                <Save className="w-4 h-4" />
                <span className="hidden md:inline">Saqlanmoqda</span>
              </div>
            </div>
            
            <textarea
              value={editContent}
              onChange={handleContentChange}
              placeholder="Fikrlaringizni shu yerga yozing..."
              className="flex-1 w-full bg-transparent resize-none focus:outline-none text-gray-300 text-lg leading-relaxed placeholder-gray-600 custom-scrollbar px-2"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
