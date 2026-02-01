
import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Camera, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  RefreshCcw, 
  Save, 
  X,
  Zap,
  FileCode
} from 'lucide-react';
import { extractPassportData } from '../services/geminiService';
import { PassportData } from '../types';

interface ScannerProps {
  onDataSaved: (data: PassportData) => void;
}

const Scanner: React.FC<ScannerProps> = ({ onDataSaved }) => {
  const [step, setStep] = useState<'upload' | 'extracting' | 'review'>('upload');
  const [fileData, setFileData] = useState<{ base64: string; mimeType: string } | null>(null);
  const [extractedData, setExtractedData] = useState<Partial<PassportData> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError("Please upload an image (JPG/PNG) or a PDF file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setFileData({ base64, mimeType: file.type });
      setStep('extracting');
      setError(null);
      
      try {
        const data = await extractPassportData(base64, file.type);
        setExtractedData(data);
        setStep('review');
      } catch (err: any) {
        setError(err.message || "Could not extract data. Try a clearer document.");
        setStep('upload');
      }
    };
    reader.readAsDataURL(file);
  };

  const saveRecord = () => {
    if (!extractedData || !fileData) return;
    
    const newRecord: PassportData = {
      id: Math.random().toString(36).substr(2, 9),
      firstName: extractedData.firstName || '',
      lastName: extractedData.lastName || '',
      passportNumber: extractedData.passportNumber || '',
      dateOfBirth: extractedData.dateOfBirth || '',
      expiryDate: extractedData.expiryDate || '',
      nationality: extractedData.nationality || 'Unknown',
      sex: extractedData.sex || 'N/A',
      mrz: extractedData.mrz || '',
      uploadDate: new Date().toISOString().split('T')[0],
      imageUrl: fileData.mimeType.startsWith('image/') ? fileData.base64 : undefined,
      status: 'verified'
    };

    onDataSaved(newRecord);
    reset();
  };

  const reset = () => {
    setStep('upload');
    setFileData(null);
    setExtractedData(null);
    setError(null);
  };

  const isPdf = fileData?.mimeType === 'application/pdf';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in slide-in-from-bottom-4 duration-300">
      {step === 'upload' && (
        <div className="bg-white rounded-[32px] border-2 border-dashed border-slate-200 p-8 sm:p-16 text-center transition-all hover:border-blue-400 hover:bg-blue-50/20 group">
          <div className="mx-auto w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
            <Zap className="w-10 h-10 fill-blue-600" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2">Turbo Scan</h2>
          <p className="text-sm sm:text-base text-slate-500 mb-10 max-w-sm mx-auto">
            Upload a passport image or PDF for instant AI extraction. Professional high-speed engine.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
            >
              <FileText className="w-5 h-5" /> Image / PDF
            </button>
            <button className="flex items-center justify-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95">
              <Camera className="w-5 h-5" /> Live Camera
            </button>
          </div>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*,application/pdf" 
          />
          
          {error && (
            <div className="mt-8 flex items-center justify-center gap-2 text-rose-600 font-bold bg-rose-50 p-4 rounded-2xl">
              <AlertCircle className="w-5 h-5 shrink-0" /> <span className="text-sm">{error}</span>
            </div>
          )}
        </div>
      )}

      {step === 'extracting' && (
        <div className="bg-white rounded-[32px] border border-slate-200 p-8 sm:p-20 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
             <div className="w-full h-1 bg-blue-500 absolute top-0 animate-scanner-beam shadow-[0_0_15px_rgba(59,130,246,0.8)] z-10" />
          </div>

          <div className="relative mx-auto w-full max-w-[300px] aspect-[3/2] bg-slate-100 rounded-3xl overflow-hidden mb-8 border-4 border-white shadow-lg flex items-center justify-center">
            {fileData && fileData.mimeType.startsWith('image/') ? (
              <img src={fileData.base64} className="w-full h-full object-cover grayscale opacity-40 blur-[1px]" />
            ) : (
              <div className="flex flex-col items-center gap-4 text-slate-400">
                <FileCode className="w-16 h-16 animate-pulse" />
                <span className="font-bold text-xs uppercase tracking-widest">Processing PDF</span>
              </div>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-2">Analyzing Document...</h2>
          <p className="text-slate-500 font-medium">Decoding complex document structure in real-time</p>
          
          <style>{`
            @keyframes scanner-beam {
              0% { top: 0; opacity: 0; }
              10% { opacity: 1; }
              90% { opacity: 1; }
              100% { top: 100%; opacity: 0; }
            }
            .animate-scanner-beam {
              animation: scanner-beam 1.5s linear infinite;
            }
          `}</style>
        </div>
      )}

      {step === 'review' && extractedData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8 animate-in zoom-in-95 duration-300">
          {/* Document Preview */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800 px-2 text-lg flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Document Verified
            </h3>
            <div className="bg-white p-4 rounded-[32px] border border-slate-200 shadow-xl overflow-hidden">
              <div className="aspect-[3/2] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 relative group flex items-center justify-center">
                {isPdf ? (
                  <div className="flex flex-col items-center gap-4 text-white">
                    <FileCode className="w-20 h-20 text-blue-400" />
                    <span className="text-xs font-bold bg-white/10 px-4 py-2 rounded-full border border-white/20">PDF Document Source</span>
                  </div>
                ) : (
                  <img src={fileData?.base64} className="w-full h-full object-contain" />
                )}
              </div>
              <div className="mt-4 p-4 bg-slate-900 rounded-2xl border border-slate-800 font-mono text-[10px] text-blue-400 break-all leading-relaxed max-h-24 overflow-y-auto shadow-inner">
                {extractedData.mrz || 'NO MRZ DETECTED - RAW EXTRACTION ACTIVE'}
              </div>
            </div>
          </div>

          {/* Data Review Form */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="font-bold text-slate-800 text-lg">Identity Profile</h3>
              <button onClick={reset} className="p-2 text-slate-400 hover:text-rose-500 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-slate-200 shadow-xl space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">First Name</label>
                  <input 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-bold text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                    value={extractedData.firstName || ''}
                    onChange={(e) => setExtractedData({...extractedData, firstName: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
                  <input 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-bold text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                    value={extractedData.lastName || ''}
                    onChange={(e) => setExtractedData({...extractedData, lastName: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Passport Number</label>
                <input 
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-bold text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  value={extractedData.passportNumber || ''}
                  onChange={(e) => setExtractedData({...extractedData, passportNumber: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date of Birth</label>
                  <input 
                    type="date"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-bold text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                    value={extractedData.dateOfBirth || ''}
                    onChange={(e) => setExtractedData({...extractedData, dateOfBirth: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Expiry Date</label>
                  <input 
                    type="date"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-bold text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                    value={extractedData.expiryDate || ''}
                    onChange={(e) => setExtractedData({...extractedData, expiryDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-6 flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={reset}
                  className="flex-1 flex items-center justify-center gap-2 py-4 border-2 border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all active:scale-[0.98] order-2 sm:order-1"
                >
                  <RefreshCcw className="w-5 h-5" /> Retake
                </button>
                <button 
                  onClick={saveRecord}
                  className="flex-1 flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 active:scale-[0.98] order-1 sm:order-2"
                >
                  <Save className="w-5 h-5" /> Commit to Database
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scanner;
