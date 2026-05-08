import { useState, FormEvent, ChangeEvent, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Send, User, Book, MessageCircle, FileText, Image as ImageIcon, Upload, X, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { refineAnalysisText } from "../services/aiService";
import { storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

interface AnalysisFormProps {
  onSubmit: (data: {
    analystName: string;
    storyTitle: string;
    event: string;
    analysisText: string;
    imageUrl?: string;
  }) => void;
  isSubmitting: boolean;
  initialData?: {
    analystName: string;
    storyTitle: string;
    event: string;
    analysisText: string;
    imageUrl?: string;
  };
  key?: string | number;
}

export default function AnalysisForm({ onSubmit, isSubmitting, initialData }: AnalysisFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAiRefining, setIsAiRefining] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    analystName: initialData?.analystName || "",
    storyTitle: initialData?.storyTitle || "",
    event: initialData?.event || "",
    analysisText: initialData?.analysisText || "",
    imageUrl: initialData?.imageUrl || "",
  });

  const handleAiRefine = async () => {
    if (!formData.analysisText || isAiRefining) return;
    setIsAiRefining(true);
    try {
      const refined = await refineAnalysisText(formData.analysisText);
      setFormData({ ...formData, analysisText: refined });
    } catch (error) {
      console.error("AI Refinement failed:", error);
      alert("فشل التواصل مع مخزن الذكاء الاصطناعي. يرجى التأكد من مفاتيح العبور.");
    } finally {
      setIsAiRefining(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { 
        alert("الصورة كبيرة جداً. يرجى اختيار صورة أقل من 4 ميجابايت.");
        return;
      }
      setSelectedFile(file);
      const previewUrl = URL.createObjectURL(file);
      setFormData({ ...formData, imageUrl: previewUrl });
    }
  };

  const removeImage = () => {
    setFormData({ ...formData, imageUrl: "" });
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.analystName || !formData.storyTitle || !formData.event || !formData.analysisText || isSubmitting || isUploading) return;

    let finalImageUrl = formData.imageUrl;

    if (selectedFile) {
      setIsUploading(true);
      setUploadProgress(0);
      
      try {
        const storageRef = ref(storage, `covers/${Date.now()}_${selectedFile.name}`);
        const uploadTask = uploadBytesResumable(storageRef, selectedFile);

        finalImageUrl = await new Promise((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(Math.round(progress));
            },
            (error) => {
              console.error("Upload error:", error);
              reject(error);
            },
            async () => {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadURL);
            }
          );

          // Timeout after 30 seconds
          setTimeout(() => {
            uploadTask.cancel();
            reject(new Error("Timeout during upload"));
          }, 30000);
        }) as string;

      } catch (error: any) {
        console.error("Upload failed:", error);
        if (error.message === "Timeout during upload") {
          alert("تأخر رفع الصورة كثيراً. يرجى التحقق من اتصالك بالإنترنت أو محاولة تصغير حجم الصورة.");
        } else {
          alert("فشل رفع الصورة. تأكدي من تفعيل Storage في Firebase ومن صلاحيات الوصول.");
        }
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    onSubmit({ ...formData, imageUrl: finalImageUrl });
    setFormData({ analystName: "", storyTitle: "", event: "", analysisText: "", imageUrl: "" });
    setSelectedFile(null);
    setUploadProgress(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="premium-card spicy-glow border-primary/30 p-8 md:p-16 bg-black/60 backdrop-blur-2xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-primary/50 to-transparent" />
        <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-primary/50 to-transparent" />

        <CardHeader className="px-0 pt-0 pb-12 text-center">
          <div className="inline-flex items-center gap-4 mb-4 px-6 py-2 rounded-full bg-primary/10 border border-primary/20">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-black tracking-[0.3em] uppercase text-primary">نظام تدوين التحليلات</span>
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          </div>
          <CardTitle className="text-5xl md:text-7xl font-black tracking-tighter text-white mb-4">
            تفريغ الحبر
          </CardTitle>
          <CardDescription className="text-xl text-muted-foreground font-light max-w-xl mx-auto leading-relaxed">
            أدخلي بيانات التحليل في الأرشيف السري. كل كلمة هنا لها وزنها في ميزان النقد.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0 pb-0">
          <form onSubmit={handleSubmit} className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-4">
                <label className="text-sm font-black flex items-center gap-3 text-primary/80 uppercase tracking-widest">
                  <User className="w-4 h-4" /> 01. هوية المحللة
                </label>
                <Input
                  placeholder="ادخلي اسمك المستعار"
                  value={formData.analystName}
                  onChange={(e) => setFormData({ ...formData, analystName: e.target.value })}
                  className="bg-white/5 border-white/10 focus:border-primary/50 h-16 rounded-xl text-xl font-bold px-6 transition-all placeholder:text-white/10"
                  required
                />
              </div>
              <div className="space-y-4">
                <label className="text-sm font-black flex items-center gap-3 text-primary/80 uppercase tracking-widest">
                  <Book className="w-4 h-4" /> 02. مرجع القصة
                </label>
                <Input
                  placeholder="عنوان العمل الأدبي"
                  value={formData.storyTitle}
                  onChange={(e) => setFormData({ ...formData, storyTitle: e.target.value })}
                  className="bg-white/5 border-white/10 focus:border-primary/50 h-16 rounded-xl text-xl font-bold px-6 transition-all placeholder:text-white/10"
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-sm font-black flex items-center gap-3 text-primary/80 uppercase tracking-widest">
                <ImageIcon className="w-4 h-4" /> 03. غلاف القصة (من جهازك)
              </label>
              
              <div className="grid grid-cols-1 gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="hidden"
                />
                
                {!formData.imageUrl ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-32 border-dashed border-white/10 bg-white/5 hover:bg-primary/10 hover:border-primary/50 rounded-2xl flex flex-col gap-3 transition-all group"
                  >
                    <Upload className="w-8 h-8 text-primary/40 group-hover:text-primary group-hover:scale-110 transition-all" />
                    <span className="text-muted-foreground group-hover:text-primary font-bold">انقري لرفع صورة من هاتفك</span>
                  </Button>
                ) : (
                  <div className="relative h-64 w-full rounded-2xl overflow-hidden border border-primary/30 shadow-2xl shadow-primary/10">
                    <img 
                      src={formData.imageUrl} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={removeImage}
                        className="rounded-full w-12 h-12 p-0"
                      >
                        <X className="w-6 h-6" />
                      </Button>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground/60 px-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                  <span>يمكنك أيضاً وضع رابط صورة مباشر بدلاً من الرفع:</span>
                </div>
                
                <Input
                  placeholder="أو الصقي رابط الصورة هنا..."
                  value={formData.imageUrl.startsWith('data:') ? '' : formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="bg-white/5 border-white/10 focus:border-primary/50 h-14 rounded-xl text-lg font-bold px-6 transition-all placeholder:text-white/10"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-sm font-black flex items-center gap-3 text-primary/80 uppercase tracking-widest">
                <MessageCircle className="w-4 h-4" /> 04. إحداثيات المشهد
              </label>
              <Input
                placeholder="حددي اللحظة أو الحدث الذي تحللينه"
                value={formData.event}
                onChange={(e) => setFormData({ ...formData, event: e.target.value })}
                className="bg-white/5 border-white/10 focus:border-primary/50 h-16 rounded-xl text-xl font-bold px-6 transition-all placeholder:text-white/10"
                required
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-black flex items-center gap-3 text-primary/80 uppercase tracking-widest">
                  <FileText className="w-4 h-4" /> 05. متن المخطوطة
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleAiRefine}
                  disabled={!formData.analysisText || isAiRefining}
                  className="text-primary hover:text-primary/80 hover:bg-primary/10 gap-2 font-bold transition-all px-4 rounded-xl"
                >
                  <Sparkles className={`w-4 h-4 ${isAiRefining ? 'animate-spin' : ''}`} />
                  {isAiRefining ? "جاري التصفية..." : "تحسين أدبي بالذكاء"}
                </Button>
              </div>
              <div className="relative">
                <Textarea
                  placeholder="اسكبي رؤيتك النقدية هنا..."
                  value={formData.analysisText}
                  onChange={(e) => setFormData({ ...formData, analysisText: e.target.value })}
                  className="bg-white/5 border-white/10 focus:border-primary/50 min-h-[400px] rounded-2xl text-xl font-light px-8 py-8 resize-none transition-all leading-relaxed placeholder:text-white/10 border-dashed"
                  required
                />
                <div className="absolute bottom-4 left-4 text-[10px] font-mono text-white/20 uppercase tracking-widest">
                  End of Input Section
                </div>
              </div>
            </div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="pt-8"
            >
              <Button 
                type="submit" 
                className="w-full h-24 text-3xl font-black rounded-2xl shadow-[0_0_50px_-10px_rgba(255,0,0,0.4)] hover:shadow-[0_0_80px_-10px_rgba(255,0,0,0.6)] transition-all bg-primary hover:bg-primary/90 text-white relative group overflow-hidden"
                disabled={isSubmitting}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                {isSubmitting || isUploading ? (
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-6 h-6 animate-spin text-white" />
                    {isUploading ? `جاري الرفع... ${uploadProgress}%` : "جاري تشفير البيانات..."}
                  </div>
                ) : (initialData ? "تحديث المخطوطة" : "ختم ونشر التحليل")}
                <Send className="mr-4 w-8 h-8 rotate-180" />
              </Button>
            </motion.div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
