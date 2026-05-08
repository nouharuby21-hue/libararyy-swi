import { Analysis } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, BookOpen, MessageSquare, Trash2, Flame, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { MouseEvent, useState } from "react";

interface AnalysisCardProps {
  analysis: Analysis;
  onClick: () => void;
  onDelete?: () => void;
  onLike?: () => void;
  isAdmin?: boolean;
  key?: string | number;
}

export default function AnalysisCard({ analysis, onClick, onDelete, onLike, isAdmin }: AnalysisCardProps) {
  const [showBurst, setShowBurst] = useState(false);

  const handleLikeClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (onLike) {
      onLike();
      setShowBurst(true);
      setTimeout(() => setShowBurst(false), 1000);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative group h-full"
    >
      {isAdmin && onDelete && (
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute top-4 left-4 z-20 w-10 h-10 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 transition-all duration-300 opacity-0 group-hover:opacity-100"
        >
          <Trash2 className="w-5 h-5" />
        </Button>
      )}
      
      <div onClick={onClick} className="cursor-pointer h-full">
        <Card className="premium-card spicy-glow min-h-[600px] h-full flex flex-col overflow-hidden border-white/5 hover:border-primary/40 transition-all duration-500 bg-black/40 backdrop-blur-md">
          {/* Story Cover Image */}
          <div className="relative h-48 shrink-0 w-full overflow-hidden">
            <img 
              src={analysis.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(analysis.storyTitle)}/400/600`}
              alt={analysis.storyTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 grayscale-[0.3] group-hover:grayscale-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-80" />
            <div className="absolute bottom-4 right-4">
              <Badge variant="outline" className="border-primary/40 text-primary bg-black/60 backdrop-blur-xl px-4 py-1.5 rounded-xl font-black text-xs uppercase tracking-widest">
                تحليل أدبي
              </Badge>
            </div>
          </div>

          <CardHeader className="pb-2 pt-6 px-6 shrink-0">
            <CardTitle className="text-2xl font-black line-clamp-2 group-hover:text-primary transition-colors leading-tight tracking-tighter text-right dir-rtl">
              {analysis.storyTitle}
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col gap-6 px-6 pb-6 overflow-hidden">
            <div className="flex items-center justify-end gap-2 text-primary/70 text-sm font-black dir-rtl shrink-0">
              <span className="line-clamp-1">{analysis.event}</span>
              <MessageSquare className="w-4 h-4" />
            </div>
            
            <div className="flex-1 min-h-0 overflow-hidden relative">
              <p className="text-muted-foreground line-clamp-[8] text-base leading-relaxed font-light italic text-right dir-rtl break-words">
                "{analysis.analysisText}"
              </p>
              <div className="mt-3 text-right">
                <span className="text-primary text-sm font-black hover:underline cursor-pointer">قراءة المخطوطة كاملة...</span>
              </div>
            </div>

            {/* Action Bar - Pushed to bottom by flex-1 above */}
            <div className="mt-auto pt-4 shrink-0">
              <div className="flex items-center justify-between py-4 px-6 bg-white/5 rounded-[1.25rem] border border-white/5 relative mb-4">
                <div className="flex items-center gap-6">
                  <div 
                    onClick={handleLikeClick}
                    className="flex items-center gap-2 text-primary hover:scale-110 transition-transform cursor-pointer relative"
                  >
                    <Flame className={`w-5 h-5 ${analysis.likes > 0 ? 'fill-primary text-primary drop-shadow-[0_0_8px_rgba(255,0,0,0.8)]' : 'text-primary/40'}`} />
                    <span className="text-sm font-black">{analysis.likes}</span>
                    
                    <AnimatePresence>
                      {showBurst && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.5, y: 0 }}
                          animate={{ opacity: [0, 1, 0], scale: [0.5, 2, 1], y: -40 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 flex items-center justify-center pointer-events-none"
                        >
                          <Flame className="w-8 h-8 text-primary fill-primary" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  <div className="flex items-center gap-2 text-muted-foreground/60">
                    <Eye className="w-5 h-5" />
                    <span className="text-sm font-bold">{analysis.views || 0}</span>
                  </div>
                </div>

                <div className="opacity-20 group-hover:opacity-100 transition-opacity">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                </div>
              </div>
  
              <div className="pt-6 border-t border-white/10 flex items-center justify-end">
                <div className="flex items-center gap-4 dir-rtl">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary group-hover:rotate-12 transition-all duration-700 shadow-2xl shadow-primary/20">
                    <User className="w-6 h-6 text-primary group-hover:text-white" />
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-primary/50 font-black mb-0.5">المحللة</span>
                    <span className="text-base font-black text-white group-hover:text-primary transition-colors duration-300">{analysis.analystName}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
