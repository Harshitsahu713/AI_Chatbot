/**
 * PDFUpload Component
 * ===================
 * Handles PDF file upload with:
 * - Drag-and-drop or click to upload
 * - Upload progress bar
 * - Success/error feedback
 */

import { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadPDF } from '../api/client';

export default function PDFUpload({ onClose }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading,  setUploading]  = useState(false);
  const [progress,   setProgress]   = useState(0);
  const [uploaded,   setUploaded]   = useState(null);  // Successful upload info
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith('.pdf')) {
      toast.error('Please select a PDF file');
      return;
    }

    setUploading(true);
    setProgress(0);
    setUploaded(null);

    try {
      const result = await uploadPDF(file, setProgress);
      setUploaded(result);
      toast.success(`✅ PDF processed! ${result.chunks_created} chunks created.`);
    } catch (err) {
      toast.error(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card w-full max-w-md p-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <FileText size={18} className="text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-white">Upload PDF</h2>
              <p className="text-xs text-slate-400">Chat with your documents</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1">
            <X size={20} />
          </button>
        </div>

        {/* Drop Zone */}
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all mb-4
            ${isDragging
              ? 'border-blue-400 bg-blue-500/10'
              : 'border-white/10 hover:border-white/30 hover:bg-white/5'}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
        >
          {uploading ? (
            <div className="space-y-3">
              <Loader2 size={32} className="text-blue-400 mx-auto animate-spin" />
              <p className="text-sm text-slate-300">Processing PDF...</p>
              {/* Progress bar */}
              <div className="bg-white/10 rounded-full h-1.5">
                <div
                  className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">{progress}%</p>
            </div>
          ) : uploaded ? (
            <div className="space-y-2">
              <CheckCircle size={32} className="text-emerald-400 mx-auto" />
              <p className="text-sm text-emerald-400 font-medium">Upload Complete!</p>
              <p className="text-xs text-slate-400">{uploaded.filename}</p>
              <p className="text-xs text-slate-500">{uploaded.chunks_created} chunks indexed</p>
            </div>
          ) : (
            <div className="space-y-3">
              <Upload size={32} className="text-slate-400 mx-auto" />
              <div>
                <p className="text-sm text-slate-300 font-medium">Drop PDF here or click to browse</p>
                <p className="text-xs text-slate-500 mt-1">Max 50MB · PDF only</p>
              </div>
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={e => handleFile(e.target.files[0])}
        />

        {/* Instructions */}
        {uploaded && (
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-xs text-blue-300">
            <p className="font-medium mb-1">✅ PDF Ready!</p>
            <p>Enable <strong>PDF Context</strong> in the sidebar, then ask questions about your document.</p>
          </div>
        )}

        <button
          onClick={onClose}
          className="btn-ghost w-full mt-4"
          disabled={uploading}
        >
          {uploaded ? 'Done' : 'Cancel'}
        </button>
      </div>
    </div>
  );
}
