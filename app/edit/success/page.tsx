'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface EditedEmail {
  original: string;
  edited: string;
  changes: string[];
}

interface EditData {
  editedEmails: EditedEmail[];
  metadata: {
    style: string;
    styleNumber: number;
    totalEmails: number;
    editedAt: string;
  };
}

export default function EditSuccessPage() {
  const router = useRouter();
  const [editData, setEditData] = useState<EditData | null>(null);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'comparison' | 'edited'>('comparison');

  useEffect(() => {
    const storedData = localStorage.getItem('ceh_edited_emails');
    
    if (!storedData) {
      router.push('/edit');
      return;
    }
    
    setEditData(JSON.parse(storedData));
  }, [router]);

  const handleCopyAll = async () => {
    if (!editData) return;
    
    let content = '=== EDITED EMAILS ===\n\n';
    
    editData.editedEmails.forEach((email, index) => {
      content += `--- Email ${index + 1} ---\n${email.edited}\n\n`;
    });

    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!editData) return;
    
    let content = 'CEH - Edited Emails\n';
    content += `Style: ${editData.metadata.style}\n`;
    content += `Edited: ${new Date(editData.metadata.editedAt).toLocaleString()}\n\n`;
    
    editData.editedEmails.forEach((email, index) => {
      content += `${'═'.repeat(60)}\n`;
      content += `EMAIL ${index + 1}\n`;
      content += `${'═'.repeat(60)}\n\n`;
      
      content += `ORIGINAL:\n${email.original}\n\n`;
      content += `EDITED:\n${email.edited}\n\n`;
      content += `CHANGES MADE:\n`;
      email.changes.forEach(change => {
        content += `• ${change}\n`;
      });
      content += '\n\n';
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ceh-edited-emails.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEditMore = () => {
    localStorage.removeItem('ceh_edited_emails');
    localStorage.removeItem('ceh_edit_formData');
    router.push('/edit');
  };

  if (!editData) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-400">Loading edited emails...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Edited Emails</h1>
                <p className="text-xs text-slate-500">
                  {editData.metadata.totalEmails} email{editData.metadata.totalEmails !== 1 ? 's' : ''} edited • Style: {editData.metadata.style}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <nav className="flex items-center gap-4 mr-4">
                <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Generate
                </Link>
                <Link href="/edit" className="text-sm text-violet-400 font-medium">
                  Edit
                </Link>
              </nav>
              <button
                onClick={handleCopyAll}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium transition-colors"
              >
                {copied ? 'Copied!' : 'Copy All Edited'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* View Mode Toggle */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-1 w-fit">
          <button
            onClick={() => setViewMode('comparison')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'comparison'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Comparison View
          </button>
          <button
            onClick={() => setViewMode('edited')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'edited'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Edited Only
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 pb-8">
        <div className="space-y-6">
          {editData.editedEmails.map((email, index) => (
            <div key={index} className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
              <div className="px-6 py-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
                <h3 className="font-semibold text-white">Email {index + 1}</h3>
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(email.edited);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1000);
                  }}
                  className="text-xs text-slate-500 hover:text-white transition-colors"
                >
                  Copy Edited
                </button>
              </div>
              
              {viewMode === 'comparison' ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-700">
                  {/* Original */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-medium text-red-400 bg-red-500/20 px-2 py-1 rounded">ORIGINAL</span>
                    </div>
                    <pre className="text-slate-400 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                      {email.original}
                    </pre>
                  </div>
                  
                  {/* Edited */}
                  <div className="p-6 bg-slate-800/30">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-medium text-green-400 bg-green-500/20 px-2 py-1 rounded">EDITED</span>
                    </div>
                    <pre className="text-slate-200 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                      {email.edited}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <pre className="text-slate-200 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                    {email.edited}
                  </pre>
                </div>
              )}
              
              {/* Changes Made */}
              {viewMode === 'comparison' && email.changes.length > 0 && (
                <div className="px-6 py-4 bg-slate-900/50 border-t border-slate-700">
                  <h4 className="text-xs font-medium text-slate-500 uppercase mb-2">Changes Made</h4>
                  <ul className="space-y-1">
                    {email.changes.map((change, i) => (
                      <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                        <span className="text-violet-400 mt-0.5">•</span>
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-8 border-t border-slate-700 mt-8">
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
          >
            Download
          </button>

          <button
            onClick={handleEditMore}
            className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-colors ml-auto"
          >
            Edit More Emails
          </button>
        </div>
      </div>
    </main>
  );
}
