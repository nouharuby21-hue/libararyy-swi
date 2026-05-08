import { BookOpen, Github, Twitter, Instagram } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#2e0000] py-12 mt-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tight">مكتبة المحللات</span>
            </div>
            <p className="text-muted-foreground max-w-sm leading-relaxed">
              عالم يجمع المحللات الحارات، توحدهن عظمة حضورهن. منصة حصرية للإبداع والتحليل القصصي العميق.
            </p>
          </div>

          <div className="space-y-6">
            <h4 className="text-lg font-bold">المكتبة</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">أحدث التحليلات</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">الأكثر تفاعلاً</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">إضافة تحليل جديد</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-white/5 text-center text-sm text-muted-foreground">
          <p>© 2026 مكتبة المحللات. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
