import { useState, useEffect } from "react";
import WelcomeScreen from "./components/WelcomeScreen";
import Navbar from "./components/Navbar";
import AnalysisCard from "./components/AnalysisCard";
import AnalysisForm from "./components/AnalysisForm";
import AnalysisDetail from "./components/AnalysisDetail";
import SearchOverlay from "./components/SearchOverlay";
import Footer from "./components/Footer";
import ErrorBoundary from "./components/ErrorBoundary";
import { Analysis } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutGrid, PlusCircle, TrendingUp, BookOpen } from "lucide-react";
import { subscribeToAnalyses, addAnalysis, likeAnalysis, deleteAnalysis, viewAnalysis } from "./services/analysisService";
import { subscribeToAuth, loginWithGoogle, logout } from "./services/authService";

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState("library");
  const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deviceId, setDeviceId] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingAnalysis, setEditingAnalysis] = useState<Analysis | null>(null);

  // Initialize device ID
  useEffect(() => {
    let id = localStorage.getItem("story_library_device_id");
    if (!id) {
      id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem("story_library_device_id", id);
    }
    setDeviceId(id);
  }, []);

  // Subscribe to analyses
  useEffect(() => {
    const unsubscribe = subscribeToAnalyses(setAnalyses);
    return () => unsubscribe();
  }, []);

  // Subscribe to auth
  useEffect(() => {
    const unsubscribe = subscribeToAuth(setUser);
    return () => unsubscribe();
  }, []);

  const handleAddAnalysis = async (data: any) => {
    if (!isAdmin) {
      alert("عذراً، لا تملك صلاحية الإضافة.");
      return;
    }
    setIsSubmitting(true);
    try {
      if (editingAnalysis?.id) {
        // @ts-ignore
        const { updateAnalysis } = await import("./services/analysisService");
        await updateAnalysis(editingAnalysis.id, data);
      } else {
        await addAnalysis({ ...data, deviceId });
      }
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      setActiveTab("library");
      setEditingAnalysis(null);
    } catch (error) {
      console.error("Failed to save analysis:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (id: string) => {
    const analysis = analyses.find(a => a.id === id);
    if (!analysis || !deviceId) return;
    
    const isLiked = analysis.likedBy?.includes(deviceId);
    try {
      await likeAnalysis(id, deviceId, !!isLiked);
    } catch (error) {
      console.error("Failed to like analysis:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) {
      alert("عذراً، لا تملك صلاحية الحذف.");
      return;
    }

    try {
      await deleteAnalysis(id);
      if (selectedAnalysis?.id === id) {
        setSelectedAnalysis(null);
      }
    } catch (error) {
      console.error("Failed to delete analysis:", error);
    }
  };

  const handleView = async (id: string) => {
    try {
      await viewAnalysis(id);
    } catch (error) {
      console.error("Failed to view analysis:", error);
    }
  };

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const filteredAnalyses = analyses.filter(a => 
    a.storyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.analystName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.event.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (activeTab !== "library") {
      setActiveTab("library");
    }
  };

  const handleAnalysisClick = (analysis: Analysis) => {
    setSelectedAnalysis(analysis);
    setIsSearchOpen(false); // Close search when clicking a result
    if (analysis.id) {
      handleView(analysis.id);
    }
  };

  if (showWelcome) {
    return <WelcomeScreen onStart={(admin) => {
      setIsAdmin(admin);
      setShowWelcome(false);
    }} />;
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col">
          <Navbar 
            onAddClick={isAdmin ? () => setActiveTab("add") : undefined}
            onSearchClick={() => setIsSearchOpen(true)}
            onLoginClick={handleLogin}
            user={user}
          />

        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 20 }}
              exit={{ opacity: 0, y: -50 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold flex items-center gap-3"
            >
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                ✓
              </div>
              تمت إضافة التحليل بنجاح!
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1 container mx-auto px-4 py-12">
          <AnimatePresence mode="wait">
            {selectedAnalysis ? (
              <AnalysisDetail 
                analysis={selectedAnalysis}
                onBack={() => setSelectedAnalysis(null)}
                onLike={() => handleLike(selectedAnalysis.id!)}
                isLiked={selectedAnalysis.likedBy?.includes(deviceId)}
                onDelete={isAdmin ? () => handleDelete(selectedAnalysis.id!) : undefined}
                onEdit={isAdmin ? () => {
                  setEditingAnalysis(selectedAnalysis);
                  setSelectedAnalysis(null);
                  setActiveTab("add");
                } : undefined}
                isAdmin={isAdmin}
              />
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
                    <div className="space-y-2 text-center md:text-right">
                      <h2 className="text-5xl font-black tracking-tighter drop-shadow-[0_0_15px_rgba(255,0,0,0.3)]">استكشف التحليلات</h2>
                      <p className="text-muted-foreground text-lg">تصفح أحدث ما كتبه المحللون في مكتبتنا الرقمية.</p>
                    </div>
                    <TabsList className="bg-white/5 border border-white/10 p-1.5 h-16 rounded-3xl shadow-xl">
                      <TabsTrigger value="library" className="rounded-2xl px-10 h-full data-[state=active]:bg-primary data-[state=active]:shadow-[0_0_20px_-5px_rgba(255,0,0,0.5)] font-bold transition-all">
                        <LayoutGrid className="ml-2 w-5 h-5" />
                        المكتبة
                      </TabsTrigger>
                      <TabsTrigger value="trending" className="rounded-2xl px-10 h-full data-[state=active]:bg-primary data-[state=active]:shadow-[0_0_20px_-5px_rgba(255,0,0,0.5)] font-bold transition-all">
                        <TrendingUp className="ml-2 w-5 h-5" />
                        الأشهر
                      </TabsTrigger>
                      {isAdmin && (
                        <TabsTrigger value="add" className="rounded-2xl px-10 h-full data-[state=active]:bg-primary data-[state=active]:shadow-[0_0_20px_-5px_rgba(255,0,0,0.5)] font-bold transition-all">
                          <PlusCircle className="ml-2 w-5 h-5" />
                          إضافة
                        </TabsTrigger>
                      )}
                    </TabsList>
                  </div>

                  <TabsContent value="library" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {filteredAnalyses.map((analysis) => (
                        <AnalysisCard 
                          key={analysis.id} 
                          analysis={analysis} 
                          onClick={() => handleAnalysisClick(analysis)}
                          onDelete={isAdmin ? () => handleDelete(analysis.id!) : undefined}
                          onLike={() => handleLike(analysis.id!)}
                          isAdmin={isAdmin}
                        />
                      ))}
                    </div>
                    {filteredAnalyses.length === 0 && (
                      <div className="text-center py-32 premium-card spicy-glow border-dashed border-white/10 flex flex-col items-center gap-8">
                        <motion.div
                          animate={{ 
                            scale: [1, 1.1, 1],
                            opacity: [0.3, 0.6, 0.3]
                          }}
                          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                          className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20"
                        >
                          <BookOpen className="w-12 h-12 text-primary/40" />
                        </motion.div>
                        <p className="text-2xl text-muted-foreground font-light max-w-md leading-relaxed italic">
                          "الأرشيف ينتظر أولى ضربات الحبر.. لا توجد تحليلات بعد."
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="trending" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {[...filteredAnalyses].sort((a, b) => b.likes - a.likes).map((analysis) => (
                        <AnalysisCard 
                          key={analysis.id} 
                          analysis={analysis} 
                          onClick={() => handleAnalysisClick(analysis)}
                          onDelete={isAdmin ? () => handleDelete(analysis.id!) : undefined}
                          onLike={() => handleLike(analysis.id!)}
                          isAdmin={isAdmin}
                        />
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="add" className="mt-0 max-w-3xl mx-auto">
                    <AnalysisForm 
                      key={editingAnalysis?.id || 'new'}
                      onSubmit={handleAddAnalysis}
                      isSubmitting={isSubmitting}
                      initialData={editingAnalysis || undefined}
                    />
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer />

        <SearchOverlay 
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onSearch={handleSearch}
          results={filteredAnalyses}
          onResultClick={handleAnalysisClick}
        />
      </div>
    </ErrorBoundary>
  );
}
