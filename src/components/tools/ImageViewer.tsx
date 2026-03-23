import { motion } from "framer-motion";
import { Download, Copy, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

interface ImageViewerProps {
  images: Array<{ image_url: { url: string } }>;
  text: string;
  onClear: () => void;
}

const ImageViewer = ({ images, text, onClear }: ImageViewerProps) => {
  const [zoom, setZoom] = useState(1);

  const downloadImage = (url: string, index: number) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `nano-banana-${Date.now()}-${index}.png`;
    a.click();
    toast.success("Downloading...");
  };

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-muted-foreground">{text || "Generated images"}</p>
        <div className="flex gap-1">
          <button onClick={() => setZoom(z => Math.max(0.5, z - 0.25))} className="rounded-lg glass px-2 py-1 text-muted-foreground hover:text-foreground">
            <ZoomOut className="h-3 w-3" />
          </button>
          <button onClick={() => setZoom(z => Math.min(2, z + 0.25))} className="rounded-lg glass px-2 py-1 text-muted-foreground hover:text-foreground">
            <ZoomIn className="h-3 w-3" />
          </button>
          <button onClick={onClear} className="rounded-lg glass px-2 py-1 text-muted-foreground hover:text-foreground">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
      <div className="space-y-4 max-w-2xl mx-auto">
        {images.map((img, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl overflow-hidden"
          >
            <div className="overflow-auto">
              <img
                src={img.image_url.url}
                alt={`Generated ${i + 1}`}
                className="w-full transition-transform duration-300"
                style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
              />
            </div>
            <div className="flex gap-2 p-3 border-t border-border/30">
              <button
                onClick={() => downloadImage(img.image_url.url, i)}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl glass py-2 text-xs font-medium text-foreground hover:bg-primary/10 transition-colors"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(img.image_url.url); toast.success("URL Copied!"); }}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl glass py-2 text-xs font-medium text-foreground hover:bg-primary/10 transition-colors"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ImageViewer;
