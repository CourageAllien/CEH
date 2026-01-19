'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { STYLE_OPTIONS } from '@/constants/styles';

interface EmailVariant {
  clean: string;
  raw: string;
}

interface EmailData {
  step1: Record<string, EmailVariant>;
  step2: Record<string, EmailVariant>;
  variables: string[];
  metadata: {
    style: string;
    styleNumber: number;
    generatedAt: string;
  };
}

export default function SuccessPage() {
  const router = useRouter();
  const [emailData, setEmailData] = useState<EmailData | null>(null);
  const [formData, setFormData] = useState<Record<string, string | number> | null>(null);
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<number>(1);
  const [activeFormat, setActiveFormat] = useState<'clean' | 'raw'>('clean');

  useEffect(() => {
    const storedEmails = localStorage.getItem('ceh_emails');
    const storedFormData = localStorage.getItem('ceh_formData');
    
    if (storedEmails) {
      const data = JSON.parse(storedEmails);
      setEmailData(data);
      setSelectedStyle(data.metadata?.styleNumber || 1);
    } else {
      router.push('/');
    }
    
    if (storedFormData) {
      setFormData(JSON.parse(storedFormData));
    }
  }, [router]);

  const handleCopyAll = async () => {
    if (!emailData) return;
    
    let allContent = `=== ${activeFormat.toUpperCase()} FORMAT ===\n\n`;
    
    // Step 1
    allContent += '=== STEP 1 - Initial Outreach ===\n\n';
    Object.entries(emailData.step1).forEach(([variant, email]) => {
      allContent += `--- Step 1 Variant ${variant} ---\n${email[activeFormat]}\n\n`;
    });
    
    // Step 2
    allContent += '\n=== STEP 2 - Follow-ups ===\n\n';
    Object.entries(emailData.step2).forEach(([variant, email]) => {
      allContent += `--- Step 2 Variant ${variant} ---\n${email[activeFormat]}\n\n`;
    });
    
    // Variables (only for raw format)
    if (activeFormat === 'raw') {
      allContent += '\n=== VARIABLES ===\n\n';
      emailData.variables.forEach(v => {
        allContent += `{{${v}}}\n`;
      });
    }

    await navigator.clipboard.writeText(allContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = async () => {
    if (!formData) return;
    
    setRegenerating(true);
    try {
      const response = await fetch('/api/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, emailStyle: selectedStyle }),
      });

      if (!response.ok) {
        throw new Error('Failed to regenerate');
      }

      const data = await response.json();
      setEmailData(data);
      localStorage.setItem('ceh_emails', JSON.stringify(data));
    } catch (error) {
      console.error('Regeneration error:', error);
    } finally {
      setRegenerating(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!emailData) return;
    
    let content = `CEH - Generated Emails\nStyle: ${emailData.metadata.style}\nGenerated: ${new Date(emailData.metadata.generatedAt).toLocaleString()}\n\n`;
    
    // Clean Format
    content += '═══════════════════════════════════════\n';
    content += 'CLEAN FORMAT\n';
    content += '═══════════════════════════════════════\n\n';
    
    Object.entries(emailData.step1).forEach(([variant, email]) => {
      content += `Step 1 Variant ${variant}\n${email.clean}\n\n`;
    });
    
    Object.entries(emailData.step2).forEach(([variant, email]) => {
      content += `Step 2 Variant ${variant}\n${email.clean}\n\n`;
    });
    
    // Raw Format
    content += '\n═══════════════════════════════════════\n';
    content += 'RAW FORMAT\n';
    content += '═══════════════════════════════════════\n\n';
    
    Object.entries(emailData.step1).forEach(([variant, email]) => {
      content += `Step 1 Variant ${variant}\n${email.raw}\n\n`;
    });
    
    Object.entries(emailData.step2).forEach(([variant, email]) => {
      content += `Step 2 Variant ${variant}\n${email.raw}\n\n`;
    });
    
    // Variables
    content += '\n═══════════════════════════════════════\n';
    content += 'VARIABLES\n';
    content += '═══════════════════════════════════════\n\n';
    emailData.variables.forEach(v => {
      content += `{{${v}}}\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ceh-emails.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleNext = () => {
    router.push('/prompts');
  };

  if (!emailData) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full"></div>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Generated Emails</h1>
                <p className="text-xs text-slate-500">Style: {emailData.metadata.style}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <nav className="flex items-center gap-4 mr-4">
                <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Generate
                </Link>
                <Link href="/edit" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Edit
                </Link>
              </nav>
              <button
                onClick={handleCopyAll}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium transition-colors"
              >
                {copied ? 'Copied!' : 'Copy All'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Format Toggle */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveFormat('clean')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              activeFormat === 'clean'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Clean Format
          </button>
          <button
            onClick={() => setActiveFormat('raw')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              activeFormat === 'raw'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Raw Format
          </button>
        </div>
      </div>

      {/* Email Content */}
      <div className="max-w-5xl mx-auto px-4 pb-8">
        {/* Step 1 */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center text-sm">1</span>
            Step 1 - Initial Outreach
          </h2>
          <div className="space-y-4">
            {Object.entries(emailData.step1).map(([variant, email]) => (
              <div key={variant} className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-violet-400">Step 1 Variant {variant}</h3>
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(email[activeFormat]);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1000);
                    }}
                    className="text-xs text-slate-500 hover:text-white transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <pre className="text-slate-300 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {email[activeFormat]}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* Step 2 */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm">2</span>
            Step 2 - Follow-ups
          </h2>
          <div className="space-y-4">
            {Object.entries(emailData.step2).map(([variant, email]) => (
              <div key={variant} className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-indigo-400">Step 2 Variant {variant}</h3>
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(email[activeFormat]);
                    }}
                    className="text-xs text-slate-500 hover:text-white transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <pre className="text-slate-300 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {email[activeFormat]}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* Variables Section (only show in raw format) */}
        {activeFormat === 'raw' && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-white mb-4">Variables</h2>
            <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
              <div className="flex flex-wrap gap-2">
                {emailData.variables.map((variable) => (
                  <code key={variable} className="px-3 py-1.5 bg-slate-900 text-violet-400 rounded-lg text-sm font-mono">
                    {`{{${variable}}}`}
                  </code>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-slate-700">
          <div className="flex items-center gap-2">
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(parseInt(e.target.value))}
              className="px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {STYLE_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <button
              onClick={handleRegenerate}
              disabled={regenerating}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {regenerating ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Regenerating...
                </>
              ) : (
                'Regenerate'
              )}
            </button>
          </div>

          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
          >
            Download
          </button>

          <button
            onClick={handleNext}
            className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-colors ml-auto"
          >
            Next →
          </button>
        </div>
      </div>
    </main>
  );
}
