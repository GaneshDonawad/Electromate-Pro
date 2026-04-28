// ============================================
// ELECTROMATE AI — Image Gallery Component
// Display generated images in left sidebar
// ============================================

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Trash2, ChevronDown, ChevronUp, Image } from 'lucide-react';
import { GeneratedImage } from '../types';

interface Props {
  images: GeneratedImage[];
  onDeleteImage: (id: string) => void;
  onDownloadImage: (image: GeneratedImage) => void;
}

export const ImageGallery = ({ images, onDeleteImage, onDownloadImage }: Props) => {
  const [isExpanded, setIsExpanded] = React.useState(true);

  const downloadImage = (image: GeneratedImage) => {
    // Create download link
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `electromate-${image.id.slice(0, 8)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Also call the parent handler
    onDownloadImage(image);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-em-card border border-em-border rounded-xl overflow-hidden flex flex-col"
    >
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between p-4 hover:bg-em-dark/50 transition-colors border-b border-em-border"
      >
        <div className="flex items-center gap-2">
          <Image size={16} className="text-em-cyan" />
          <span className="font-orbitron text-sm text-em-cyan tracking-wide">
            IMAGES ({images.length})
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp size={16} className="text-gray-400" />
        ) : (
          <ChevronDown size={16} className="text-gray-400" />
        )}
      </button>

      {/* Gallery Grid */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-3 space-y-2 max-h-96 overflow-y-auto">
              {images.length === 0 ? (
                <div className="text-center py-8">
                  <Image size={24} className="mx-auto text-gray-600 mb-2" />
                  <p className="text-xs text-gray-500">No images generated yet</p>
                </div>
              ) : (
                images.map((image) => (
                  <motion.div
                    key={image.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="group relative bg-em-dark rounded-lg overflow-hidden border border-em-border/50 hover:border-em-cyan/50 transition-all"
                  >
                    {/* Image */}
                    <img
                      src={image.url}
                      alt={image.prompt}
                      className="w-full h-32 object-cover"
                    />

                    {/* Hover Overlay */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      className="absolute inset-0 bg-black/70 flex items-center justify-center gap-2 transition-opacity"
                    >
                      <button
                        onClick={() => downloadImage(image)}
                        className="p-2 rounded-lg bg-em-cyan text-em-black hover:bg-em-cyan/80 transition-colors"
                        title="Download image"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        onClick={() => onDeleteImage(image.id)}
                        className="p-2 rounded-lg bg-em-red text-white hover:bg-red-600 transition-colors"
                        title="Delete image"
                      >
                        <Trash2 size={14} />
                      </button>
                    </motion.div>

                    {/* Caption */}
                    <div className="p-2 bg-em-dark border-t border-em-border/50">
                      <p className="text-xs text-gray-400 line-clamp-2">
                        {image.prompt}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {new Date(image.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

