import { lazy, Suspense } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { motion } from "framer-motion";
import { ArrowLeft, Moon, Sun, Instagram, Facebook, Code2, Heart, Sparkles } from "lucide-react";

const GeminiSphere = lazy(() => import("@/components/GeminiSphere"));

const About = () => {
  const { user, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="flex h-[100dvh] flex-col bg-background overflow-hidden relative">
      <div className="mesh-gradient" />

      <header className="flex items-center justify-between px-4 py-3 glass-card border-b border-border/30 relative z-10">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/chat")} className="rounded-2xl glass p-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </motion.button>
          <h1 className="text-lg font-heading font-bold text-iridescent">About</h1>
        </div>
        <motion.button whileTap={{ scale: 0.9 }} onClick={toggleTheme} className="rounded-2xl glass p-2 text-muted-foreground hover:text-foreground transition-colors">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.button>
      </header>

      <div className="flex-1 overflow-y-auto relative">
        {/* Background 3D sphere */}
        <Suspense fallback={null}>
          <GeminiSphere className="absolute inset-0 opacity-20" />
        </Suspense>

        <div className="max-w-md mx-auto space-y-6 p-4 relative z-10">
          {/* Creator Card */}
          <motion.div
            initial={{ opacity: 0, y: 30, rotateX: 8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card rounded-3xl p-8 text-center"
            style={{ perspective: "1000px", transformStyle: "preserve-3d" }}
          >
            <motion.div
              className="w-28 h-28 mx-auto mb-5 rounded-full overflow-hidden glass border-2 border-primary/30 relative"
              style={{ transform: "translateZ(25px)" }}
              whileHover={{ scale: 1.1, rotateY: 15 }}
            >
              <div className="absolute -inset-2 rounded-full bg-primary/20 blur-xl animate-sphere-pulse" />
              <img src="/logo.png" alt="Youcef" className="relative w-full h-full object-cover" />
            </motion.div>
            <motion.div style={{ transform: "translateZ(15px)" }}>
              <h2 className="text-xl font-heading font-bold text-iridescent mb-1">Youcef Mohamed Boukhalfa</h2>
              <p className="text-sm text-muted-foreground mb-5 flex items-center justify-center gap-1">
                <Sparkles className="h-3.5 w-3.5" /> Full-Stack Developer & AI Enthusiast
              </p>
            </motion.div>

            <div className="flex justify-center gap-3" style={{ transform: "translateZ(10px)" }}>
              <motion.a
                whileHover={{ scale: 1.08, y: -3 }}
                whileTap={{ scale: 0.95 }}
                href="https://www.instagram.com/youcefboukh.alfa/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-2xl glass px-4 py-2.5 text-sm font-medium text-foreground hover:shadow-lg hover:shadow-pink-500/10 transition-all"
              >
                <Instagram className="h-4 w-4" /> Instagram
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.08, y: -3 }}
                whileTap={{ scale: 0.95 }}
                href="https://www.facebook.com/rackez4/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-2xl glass px-4 py-2.5 text-sm font-medium text-foreground hover:shadow-lg hover:shadow-blue-500/10 transition-all"
              >
                <Facebook className="h-4 w-4" /> Facebook
              </motion.a>
            </div>
          </motion.div>

          {/* App Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass-card rounded-3xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <div className="absolute -inset-1 rounded-xl bg-primary/20 blur-md" />
                <img src="/logo.png" alt="App" className="relative h-10 w-10 rounded-xl" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-foreground">Youcef AI</h3>
                <p className="text-xs text-muted-foreground">v2.0 — AI Platform</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A comprehensive AI platform featuring multi-model chat, specialized AI tools (Replit, DeepSeek, Nano Banana, Grok, Torry, Arena, Lyrc Studio), image generation & editing, web preview, and more.
            </p>
          </motion.div>

          {/* Tech Stack */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass-card rounded-3xl p-6"
          >
            <h3 className="font-heading font-bold text-foreground mb-3 flex items-center gap-2">
              <Code2 className="h-4 w-4 text-primary" /> Built With
            </h3>
            <div className="flex flex-wrap gap-2">
              {["React", "TypeScript", "Tailwind CSS", "Three.js", "Framer Motion", "Supabase", "OpenAI"].map((tech) => (
                <motion.span
                  key={tech}
                  whileHover={{ scale: 1.08, y: -2 }}
                  className="rounded-xl glass px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-default"
                >
                  {tech}
                </motion.span>
              ))}
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1 pb-4"
          >
            Made with <Heart className="h-3 w-3 text-red-400 fill-red-400" /> by Youcef
          </motion.p>
        </div>
      </div>
    </div>
  );
};

export default About;
