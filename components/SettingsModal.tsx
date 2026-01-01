import React, { useState } from 'react';
import { X, Save, Database, Copy, Check, FileCode, ExternalLink } from 'lucide-react';
import { SheetsConfig } from '../types';

interface SettingsModalProps {
  onClose: () => void;
  onSave: (config: SheetsConfig) => void;
  initialConfig: SheetsConfig | null;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, onSave, initialConfig }) => {
  const [scriptUrl, setScriptUrl] = useState(initialConfig?.scriptUrl || '');
  const [activeTab, setActiveTab] = useState<'settings' | 'setup'>('settings');
  const [copied, setCopied] = useState(false);

  const handleSave = () => {
    onSave({ scriptUrl });
    onClose();
  };

  const copyCode = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    // Increased to z-[200]
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 dark:bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-scale-in flex flex-col max-h-[90vh] dark:border dark:border-white/10">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-[#1C1C1E] z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">
               <Database size={20} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Cloud Sync</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Connect to Google Sheets</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 dark:border-gray-800">
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'settings' ? 'border-apple-blue text-apple-blue' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
          >
            Configuration
          </button>
          <button 
            onClick={() => setActiveTab('setup')}
            className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'setup' ? 'border-apple-blue text-apple-blue' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
          >
            Setup Guide (Developer Mode)
          </button>
        </div>
        
        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 bg-gray-50/30 dark:bg-black/20">
          
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  By connecting a Google Sheet, all your learning history will be saved to your private cloud. 
                  Follow the "Setup Guide" tab to generate your unique URL.
                </p>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Google Apps Script Web App URL</label>
                <input 
                  type="text" 
                  value={scriptUrl}
                  onChange={(e) => setScriptUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/..."
                  className="w-full p-4 bg-white dark:bg-[#2C2C2E] text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all text-sm shadow-sm"
                />
                <p className="text-xs text-gray-400 dark:text-gray-500">Paste the URL generated from the deployment step here.</p>
              </div>
            </div>
          )}

          {activeTab === 'setup' && (
            <div className="space-y-6 animate-fade-in pb-10">
              <div className="space-y-4">
                 <Step number={1} title="Create a Sheet">
                    Go to <a href="https://sheets.new" target="_blank" className="text-apple-blue underline hover:text-blue-700 inline-flex items-center">sheets.new <ExternalLink size={10} className="ml-1"/></a>. Name it "Lingra DB".
                 </Step>
                 
                 <Step number={2} title="Open Script Editor">
                    Click <strong>Extensions</strong> &gt; <strong>Apps Script</strong> in the menu.
                 </Step>

                 <Step number={3} title="Paste Code">
                    Clear `myFunction` and paste this exact code:
                    <div className="relative mt-2 group">
                      <div className="absolute right-2 top-2">
                        <button onClick={copyCode} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors backdrop-blur-md border border-white/10">
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </div>
                      <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl text-xs overflow-x-auto font-mono leading-relaxed border border-gray-800 shadow-lg">
                        {APPS_SCRIPT_CODE}
                      </pre>
                    </div>
                 </Step>

                 <Step number={4} title="Deploy">
                    Click <strong>Deploy</strong> (blue button) &gt; <strong>New Deployment</strong>.
                    <ul className="list-disc pl-5 text-sm text-gray-600 dark:text-gray-400 mt-2 space-y-1">
                      <li>Select type: <strong>Web App</strong></li>
                      <li>Description: "Lingra Sync"</li>
                      <li>Execute as: <strong>Me</strong></li>
                      <li>Who has access: <strong>Anyone</strong> (Important!)</li>
                    </ul>
                 </Step>

                 <Step number={5} title="Copy URL">
                    Copy the <strong>Web App URL</strong> provided and paste it in the Configuration tab.
                 </Step>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#1C1C1E]">
           <button 
             onClick={handleSave}
             className="w-full bg-gray-900 dark:bg-white text-white dark:text-black py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-black dark:hover:bg-gray-200 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-gray-200 dark:shadow-none"
           >
             <Save size={18} /> {activeTab === 'setup' ? 'I have the URL, Save Config' : 'Save Configuration'}
           </button>
        </div>
      </div>
    </div>
  );
};

const Step: React.FC<{number: number, title: string, children: React.ReactNode}> = ({number, title, children}) => (
  <div className="flex gap-4">
    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 text-sm">
      {number}
    </div>
    <div className="flex-1">
      <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">{title}</h4>
      <div className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{children}</div>
    </div>
  </div>
);

const APPS_SCRIPT_CODE = `
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rawData = e.postData.contents;
  var jsonData = JSON.parse(rawData);
  
  if (jsonData.action === "add_row") {
    var d = jsonData.data;
    // Appending row: ID, Date, Input, Hindi, Hinglish, Tamil, Gloss, JSON, Starred
    sheet.appendRow([
      d.id, 
      d.created_at, 
      d.input_text, 
      d.hindi, 
      d.hinglish, 
      d.tamil, 
      d.english_gloss, 
      d.dissection, 
      d.is_starred
    ]);
    return ContentService.createTextOutput("Success");
  }
  
  return ContentService.createTextOutput("Unknown Action");
}
`;