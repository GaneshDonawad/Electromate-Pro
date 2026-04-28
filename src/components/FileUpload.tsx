// ============================================
// ELECTROMATE AI — File Upload Component
// ============================================

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  FileText,
  Image,
  Code,
  Table,
  File,
  X,
  Upload,
} from 'lucide-react';
import { AttachedFile, FileType } from '../types';
import {
  processFile,
  formatFileSize,
  getFileIcon,
  ACCEPTED_FILE_TYPES,
} from '../services/fileReader';

interface Props {
  onFilesProcessed: (files: AttachedFile[]) => void;
  attachedFiles: AttachedFile[];
  onRemoveFile: (id: string) => void;
}

const FILE_TYPE_OPTIONS = [
  { label: 'PDF / Document', icon: FileText, accept: '.pdf,.doc,.docx', color: 'text-em-red' },
  { label: 'Image / Diagram', icon: Image, accept: '.jpg,.jpeg,.png,.gif,.webp', color: 'text-em-green' },
  { label: 'Code File', icon: Code, accept: '.py,.js,.ts,.cpp,.c,.ino,.java,.html,.json', color: 'text-em-cyan' },
  { label: 'Spreadsheet', icon: Table, accept: '.csv,.xlsx,.xls', color: 'text-em-yellow' },
  { label: 'Any File', icon: File, accept: ACCEPTED_FILE_TYPES, color: 'text-em-purple' },
];

export const FileUpload = ({ onFilesProcessed, attachedFiles, onRemoveFile }: Props) => {
  const [showMenu, setShowMenu] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentAccept, setCurrentAccept] = useState(ACCEPTED_FILE_TYPES);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setProcessing(true);
    setShowMenu(false);

    try {
      const processed = await Promise.all(
        Array.from(files).map(f => processFile(f))
      );
      onFilesProcessed(processed);
    } catch (err) {
      console.error('File processing error:', err);
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const openFilePicker = (accept: string) => {
    setCurrentAccept(accept);
    setShowMenu(false);
    setTimeout(() => fileInputRef.current?.click(), 100);
  };

  return (
    <div className="relative">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={currentAccept}
        onChange={e => handleFileSelect(e.target.files)}
        className="hidden"
        aria-label="Select files to upload"
      />

      {/* + Button */}
      <motion.button
        onClick={() => setShowMenu(!showMenu)}
        whileTap={{ scale: 0.9 }}
        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
          showMenu
            ? 'bg-em-cyan text-em-black'
            : 'bg-em-dark border border-em-border text-gray-400 hover:border-em-cyan hover:text-em-cyan'
        }`}
      >
        <motion.div
          animate={{ rotate: showMenu ? 45 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <Plus size={16} />
        </motion.div>
      </motion.button>

      {/* File type menu */}
      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute bottom-full left-0 mb-2 w-52 rounded-xl overflow-hidden z-50"
            style={{
              background: 'rgba(26, 26, 46, 0.95)',
              border: '1px solid rgba(0, 212, 255, 0.2)',
              backdropFilter: 'blur(20px)',
            }}
          >
            <div className="p-1">
              {FILE_TYPE_OPTIONS.map(opt => (
                <button
                  key={opt.label}
                  onClick={() => openFilePicker(opt.accept)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-em-dark transition-colors text-left"
                >
                  <opt.icon size={14} className={opt.color} />
                  <span className="text-xs font-rajdhani text-gray-200">
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Drag drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`mx-2 mb-2 border-2 border-dashed rounded-lg p-3 text-center transition-all ${
                dragOver
                  ? 'border-em-cyan bg-em-cyan/10'
                  : 'border-em-border'
              }`}
            >
              <Upload size={14} className="text-gray-500 mx-auto mb-1" />
              <p className="text-xs text-gray-500 font-rajdhani">
                Drop file here
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Processing indicator */}
      {processing && (
        <div className="absolute bottom-full left-0 mb-2 bg-em-dark border border-em-cyan/30 rounded-lg px-3 py-2 text-xs text-em-cyan font-rajdhani whitespace-nowrap">
          ⚡ Processing file...
        </div>
      )}

      {/* Attached files preview */}
      {attachedFiles.length > 0 && (
        <div className="absolute bottom-full left-10 mb-2 flex flex-wrap gap-1.5 max-w-xs">
          {attachedFiles.map(file => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 bg-em-dark border border-em-border rounded-lg px-2 py-1 text-xs"
            >
              <span>{getFileIcon(file.type as FileType)}</span>
              <span className="text-gray-300 font-rajdhani max-w-[100px] truncate">
                {file.name}
              </span>
              <span className="text-gray-500">
                {formatFileSize(file.size)}
              </span>
              <button
                title="Remove file"
                onClick={() => onRemoveFile(file.id)}
                className="text-gray-500 hover:text-em-red transition-colors"
              >
                <X size={10} />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};