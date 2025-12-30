
import React, { useState, useRef } from 'react';
import { extractBankData } from '../services/geminiService.ts';
import { ExtractionResult } from '../types.ts';

interface ScannerProps {
  onScanComplete: (data: ExtractionResult, image: string) => void;
}

const Scanner: React.FC<ScannerProps> = ({ onScanComplete }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Invalid format. PNG or JPG required.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setPreview(base64);
      setIsScanning(true);
      
      try {
        const result = await extractBankData(base64);
        onScanComplete(result, base64);
      } catch (error: any) {
        console.error("Scanning failed:", error);
        alert(error.message || "Forensic verification failed.");
        setPreview(null);
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] p-4">
      <div 
        role="button"
        tabIndex={0}
        className={`relative w-full max-w-3xl h-96 glass rounded-3xl flex flex-col items-center justify-center transition-all duration-500 cursor-pointer overflow-hidden group ${
          isDragging ? 'border-blue-500 ring-4 ring-blue-500/20 bg-blue-500/5' : 'border-white/10 hover:border-white/20'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
        }}
        onClick={() => !isScanning && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          hidden 
          ref={fileInputRef} 
          accept="image/*" 
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} 
        />

        {preview ? (
          <div className="absolute inset-0 w-full h-full flex items-center justify-center">
            <img src={preview} className={`w-full h-full object-contain transition-all duration-700 ${isScanning ? 'opacity-30 blur-sm scale-110' : 'opacity-100'}`} alt="Scan preview" />
            
            {isScanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-blue-400 shadow-[0_0_20px_rgba(96,165,250,1)] animate-scan"></div>
                <div className="bg-slate-900/80 backdrop-blur-md px-6 py-4 rounded-xl border border-white/10 flex flex-col items-center animate-pulse">
                  <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                  <p className="text-blue-100 font-bold text-[10px] uppercase tracking-[0.3em]">Neural Verification</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center text-center p-8 space-y-4">
            <div className="w-20 h-20 bg-blue-600/10 rounded-full flex items-center justify-center border border-blue-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white tracking-tight">Initiate Forensic Scan</h3>
              <p className="text-slate-400 text-sm mt-2 max-w-xs">Upload institutional bank records for verification.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Scanner;
