
import React, { useState, useRef } from 'react';
import { extractBankData } from '../services/geminiService.js';

const Scanner = ({ onScanComplete }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file.type.startsWith('image/')) return alert("PNG/JPG only.");
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target.result;
      setPreview(base64);
      setIsScanning(true);
      try {
        const result = await extractBankData(base64);
        onScanComplete(result, base64);
      } catch (err) {
        alert(err.message);
        setPreview(null);
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return React.createElement('div', { className: "flex flex-col items-center" },
    React.createElement('div', {
      className: "relative w-full max-w-3xl h-80 glass rounded-3xl flex flex-col items-center justify-center cursor-pointer overflow-hidden",
      onClick: () => !isScanning && fileInputRef.current.click()
    },
      React.createElement('input', { type: "file", hidden: true, ref: fileInputRef, onChange: (e) => handleFile(e.target.files[0]) }),
      preview ? React.createElement('img', { src: preview, className: "w-full h-full object-contain opacity-50" }) : "Drop Institutional Records Here",
      isScanning && React.createElement('div', { className: "absolute top-0 left-0 w-full h-1 bg-blue-500 animate-scan shadow-[0_0_15px_blue]" })
    )
  );
};

export default Scanner;
