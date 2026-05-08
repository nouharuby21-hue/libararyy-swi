import { useState, useEffect, ChangeEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, X, Book, User, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string) => void;
  results?: any[];
  onResultClick?: (analysis: any) => void;
}

export default function SearchOverlay({ isOpen, onClose, onSearch, results = [], onResultClick }: SearchOverlayProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
      setQuery(""); // Reset query when closing
      onSearch("");
    }
  }, [isOpen]);

  const handleQueryChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    onSearch(val);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-background/98 backdrop-blur-2xl p-6 md:p-12 overflow-y-auto"
        >
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="flex justify-between items-center sticky top-0 z-10 bg-background/50 py-4 backdrop-blur-sm">
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-primary">البحث السريع</h2>
              <button 
                onClick={onClose}
                className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-red-500/20 hover:text-red-500 transition-all duration-300 border border-white/10"
              >
                <X className="w-8 h-8" />
              </button>
            </div>

            <div className="relative group">
              <Search className="absolute right-8 top-1/2 -translate-y-1/2 w-8 h-8 text-primary/40 group-focus-within:text-primary transition-colors" />
              <Input
                autoFocus
                placeholder="اكتبي اسم القصة أو المحللة..."
                value={query}
                onChange={handleQueryChange}
                className="h-24 pr-20 text-2xl md:text-3xl font-bold bg-white/5 border-white/10 focus:border-primary/50 rounded-3xl shadow-2xl transition-all dir-rtl"
              />
            </div>

            {query && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="text-muted-foreground font-bold">نتائج البحث ({results.length})</span>
                  {results.length === 0 && <span className="text-red-400 text-sm">لم يتم العثور على نتائج</span>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.map((result) => (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => onResultClick?.(result)}
                      className="premium-card p-6 flex items-center gap-6 cursor-pointer hover:bg-primary/5 group border-white/5"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/10">
                        <img 
                          src={result.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(result.storyTitle)}/100/100`} 
                          alt="" 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        />
                      </div>
                      <div className="flex-1 text-right dir-rtl">
                        <h4 className="text-xl font-black text-white group-hover:text-primary transition-colors">{result.storyTitle}</h4>
                        <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground mt-1">
                          <span>{result.analystName}</span>
                          <User className="w-3 h-3" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {!query && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60">
                <div className="premium-card p-8 flex flex-col items-center text-center gap-4">
                  <Book className="w-8 h-8 text-primary" />
                  <h3 className="text-lg font-bold">اسم القصة</h3>
                </div>
                <div className="premium-card p-8 flex flex-col items-center text-center gap-4">
                  <User className="w-8 h-8 text-primary" />
                  <h3 className="text-lg font-bold">اسم المحللة</h3>
                </div>
                <div className="premium-card p-8 flex flex-col items-center text-center gap-4">
                  <MessageCircle className="w-8 h-8 text-primary" />
                  <h3 className="text-lg font-bold">تفاصيل المشهد</h3>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
