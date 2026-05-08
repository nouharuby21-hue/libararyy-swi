import { Analysis } from "@/types";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Heart, User, BookOpen, Calendar, ArrowRight, Share2, Trash2, Edit3 } from "lucide-react";
import { motion } from "motion/react";

interface AnalysisDetailProps {
  analysis: Analysis;
  onBack: () => void;
  onLike: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
  isLiked: boolean;
  isAdmin?: boolean;
  key?: string | number;
}

export default function AnalysisDetail({ analysis, onBack, onLike, onDelete, onEdit, isLiked, isAdmin }: AnalysisDetailProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto"
    >
      <Button 
        variant="ghost" 
        onClick={onBack} 
        className="mb-8 hover:bg-white/5 text-muted-foreground hover:text-white"
      >
        <ArrowRight className="ml-2 w-5 h-5" />
        العودة للمكتبة
      </Button>

      <div className="premium-card p-8 md:p-12 space-y-8">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Badge className="bg-primary/20 text-primary border-primary/30 px-3 py-1">
              تحليل أدبي
            </Badge>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Calendar className="w-4 h-4" />
              <span>{new Date(analysis.createdAt?.seconds * 1000).toLocaleDateString('ar-EG')}</span>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-black text-white leading-tight">
            {analysis.storyTitle}
          </h1>
          
          <div className="flex items-center gap-4 pt-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">بواسطة المحلل</p>
              <p className="text-lg font-bold text-white">{analysis.analystName}</p>
            </div>
          </div>
        </div>

        <div className="h-px bg-white/10" />

        <div className="space-y-6">
          <div className="flex items-center justify-end gap-3 text-primary dir-rtl">
            <h2 className="text-2xl font-bold">المشهد: {analysis.event}</h2>
            <BookOpen className="w-6 h-6" />
          </div>
          
          <div className="text-xl md:text-2xl leading-relaxed text-foreground/90 whitespace-pre-wrap font-light text-right dir-rtl break-words">
            "{analysis.analysisText}"
          </div>
        </div>

        <div className="h-px bg-white/10" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 w-full md:w-auto">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
            >
              <Button
                onClick={onLike}
                variant={isLiked ? "default" : "outline"}
                className={`h-14 px-8 rounded-2xl gap-3 transition-all duration-500 font-black ${
                  isLiked 
                    ? 'bg-primary shadow-[0_0_30px_-5px_rgba(255,0,0,0.6)]' 
                    : 'border-white/10 hover:border-primary/50'
                }`}
              >
                <Heart className={`w-6 h-6 transition-transform duration-300 ${isLiked ? 'fill-white scale-110' : ''}`} />
                <span className="text-lg">{analysis.likes} إعجاب</span>
              </Button>
            </motion.div>
            
            <Button variant="outline" className="h-14 w-14 rounded-2xl border-white/10 hover:border-primary/50">
              <Share2 className="w-6 h-6" />
            </Button>

            {isAdmin && onEdit && (
              <Button 
                onClick={onEdit}
                variant="outline" 
                className="h-14 px-6 rounded-2xl border-primary/20 text-primary hover:bg-primary/10 gap-2 font-bold"
              >
                <Edit3 className="w-5 h-5" />
                تعديل التحليل
              </Button>
            )}

            {isAdmin && onDelete && (
              <Button 
                onClick={() => {
                  onDelete();
                  onBack();
                }}
                variant="ghost" 
                className="h-14 px-6 rounded-2xl text-red-500 hover:bg-red-500/10 hover:text-red-500 gap-2 font-bold"
              >
                <Trash2 className="w-5 h-5" />
                حذف التحليل
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
