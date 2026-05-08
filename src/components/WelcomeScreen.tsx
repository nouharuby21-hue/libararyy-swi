import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Flame, Shield } from "lucide-react";

interface WelcomeScreenProps {
  onStart: (isAdmin: boolean) => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [accessCode, setAccessCode] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ADMIN_CODE = "SWI2026";

  const handleStart = () => {
    if (showCodeInput) {
      if (!accessCode) {
        setError("يرجى إدخال رمز العبور أو الدخول كزائر.");
        return;
      }
      if (accessCode === ADMIN_CODE) {
        onStart(true);
      } else {
        setError("رمز العبور غير صحيح. تم رفض الولوج.");
      }
    } else {
      onStart(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background overflow-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(20,0,0,0.8)_100%)] z-0" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse delay-700" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 text-center px-6"
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
          className="inline-flex items-center justify-center w-28 h-28 rounded-[2rem] bg-primary/20 border border-primary/40 mb-10 relative"
        >
          <Flame className="w-14 h-14 text-primary animate-pulse drop-shadow-[0_0_20px_rgba(255,0,0,0.8)]" />
          <motion.div 
            animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 bg-primary/30 rounded-[2rem] blur-2xl"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-2"
        >
          <span className="text-primary font-mono tracking-[0.3em] text-sm md:text-base uppercase font-bold drop-shadow-[0_0_10px_rgba(255,0,0,0.5)]">
            The Spicy Swi Elite
          </span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-6xl md:text-9xl font-black mb-8 tracking-tighter text-white drop-shadow-[0_0_40px_rgba(255,0,0,0.5)]"
        >
          مكتبة المحللات
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-2xl md:text-4xl text-primary font-black mb-12 max-w-5xl mx-auto leading-tight drop-shadow-[0_0_15px_rgba(255,0,0,0.4)] px-4 whitespace-pre-line"
        >
          حيث تُكشف النوايا، وتُسفك دماء الحبر ..{"\n"}
          حصرياً لنخبة محللات Spicy Swi
        </motion.p>

        <div className="space-y-6">
          <AnimatePresence>
            {showCodeInput && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="relative max-w-xs mx-auto mb-6">
                  <Shield className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/60" />
                  <Input 
                    type="password"
                    placeholder="رمز العبور..."
                    value={accessCode}
                    onChange={(e) => {
                      setAccessCode(e.target.value);
                      setError(null);
                    }}
                    className="h-14 pr-12 text-center text-xl font-bold bg-white/5 border-white/10 focus:border-primary/50 rounded-2xl"
                  />
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-sm mt-4 font-bold"
                    >
                      {error}
                    </motion.p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-4 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full"
            >
              <Button 
                onClick={handleStart}
                size="lg" 
                className="h-24 px-20 w-full text-3xl rounded-3xl font-black shadow-[0_0_60px_-10px_rgba(255,0,0,0.7)] hover:shadow-[0_0_80px_-10px_rgba(255,0,0,0.9)] transition-all bg-primary hover:bg-primary/90 border-t border-white/20"
              >
                ولوج الحصن
              </Button>
            </motion.div>

            {!showCodeInput && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                whileHover={{ opacity: 1 }}
                onClick={() => setShowCodeInput(true)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                لديك رمز عبور؟
              </motion.button>
            )}
          </div>
        </div>

      </motion.div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}
