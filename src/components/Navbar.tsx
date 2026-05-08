import { Button } from "@/components/ui/button";
import { BookOpen, Search, Plus, LogIn, User } from "lucide-react";
import { motion } from "motion/react";

interface NavbarProps {
  onAddClick?: () => void;
  onSearchClick: () => void;
  onLoginClick: () => void;
  user: any;
}

export default function Navbar({ onAddClick, onSearchClick, onLoginClick, user }: NavbarProps) {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/5 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tight hidden md:block">مكتبة المحللات</span>
          </motion.div>

          <div className="hidden md:flex items-center gap-6">
            <Button variant="ghost" className="text-muted-foreground hover:text-white">المكتبة</Button>
            <Button variant="ghost" className="text-muted-foreground hover:text-white">الأشهر</Button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onSearchClick}
            className="rounded-full hover:bg-white/5 w-12 h-12"
          >
            <Search className="w-6 h-6" />
          </Button>

          {onAddClick && (
            <Button 
              onClick={onAddClick}
              className="rounded-2xl px-8 h-12 gap-2 font-bold shadow-[0_0_20px_-5px_rgba(255,0,0,0.4)] hover:shadow-[0_0_30px_-5px_rgba(255,0,0,0.6)] transition-all"
            >
              <Plus className="w-5 h-5" />
              إضافة تحليل
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
