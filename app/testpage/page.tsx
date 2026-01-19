'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { STYLE_OPTIONS } from '@/constants/styles';

interface UploadedDoc {
  name: string;
  content: string;
}

export default function TestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);

  const [formData, setFormData] = useState({
    targetProspectWebsite: '',
    yourWebsite: '',
    emailStyle: 1,
    whatYouDo: '',
    whatYouPitch: '',
    whoFor: '',
    howYouDoIt: '',
    problemsYouSolve: '',
    proofResults: '',
    benefit: '',
  });

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newDocs: UploadedDoc[] = [];
    const filesToProcess = Array.from(files).slice(0, 2 - uploadedDocs.length);

    for (const file of filesToProcess) {
      const content = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve(event.target?.result as string);
        };
        reader.readAsText(file);
      });
      newDocs.push({ name: file.name, content });
    }

    setUploadedDocs(prev => [...prev, ...newDocs].slice(0, 2));
    e.target.value = '';
  };

  const removeDoc = (index: number) => {
    setUploadedDocs(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.targetProspectWebsite || !formData.yourWebsite || !formData.whatYouDo || !formData.whatYouPitch) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const combinedDocs = uploadedDocs.length > 0
        ? uploadedDocs.map((doc, i) => `--- Document ${i + 1}: ${doc.name} ---\n${doc.content}`).join('\n\n')
        : undefined;

      const response = await fetch('/api/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          attachedDocContent: combinedDocs,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate emails');
      }

      const data = await response.json();
      
      // Store data in localStorage for the success page
      localStorage.setItem('ceh_emails', JSON.stringify(data));
      localStorage.setItem('ceh_formData', JSON.stringify(formData));
      
      router.push('/success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">CEH</h1>
                <p className="text-xs text-slate-500">Cold Email Hub - Test Page</p>
              </div>
            </div>
            <a href="/" className="text-sm text-slate-400 hover:text-white transition-colors">
              ← Back to Home
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-3">Generate Cold Emails (Full Form)</h2>
          <p className="text-slate-400">Fill in all 6 questions manually for maximum control</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info Section */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Target Prospect Website <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="https://prospect.com"
                  value={formData.targetProspectWebsite}
                  onChange={(e) => handleChange('targetProspectWebsite', e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Your Website <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="https://yourcompany.com"
                  value={formData.yourWebsite}
                  onChange={(e) => handleChange('yourWebsite', e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Email Style
              </label>
              <select
                value={formData.emailStyle}
                onChange={(e) => handleChange('emailStyle', parseInt(e.target.value))}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                {STYLE_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* The 6 Questions Framework */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-2">The 6 Questions Framework</h3>
            <p className="text-sm text-slate-400 mb-4">Answer these to create compelling emails</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  1. What Do You Do? <span className="text-red-400">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-2">Specific outcome, not service category. "We [action] that [measurable outcome]"</p>
                <textarea
                  placeholder="We build cold email systems that book 15-30 qualified calls per month"
                  value={formData.whatYouDo}
                  onChange={(e) => handleChange('whatYouDo', e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  2. Who Do You Do It For?
                </label>
                <p className="text-xs text-slate-500 mb-2">"We work with [specific type] who [specific situation/pain]"</p>
                <textarea
                  placeholder="Marketing agencies doing 50-200K/month who want to add outbound as a channel"
                  value={formData.whoFor}
                  onChange={(e) => handleChange('whoFor', e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  3. How Do You Do It?
                </label>
                <p className="text-xs text-slate-500 mb-2">Your mechanism/process in steps</p>
                <textarea
                  placeholder="Custom targeting + personalized sequences + done-for-you management"
                  value={formData.howYouDoIt}
                  onChange={(e) => handleChange('howYouDoIt', e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  4. What Problems Do You Solve?
                </label>
                <p className="text-xs text-slate-500 mb-2">What keeps them up at night (their words)</p>
                <textarea
                  placeholder="Pipeline inconsistency, relying on referrals, tried outbound before and failed"
                  value={formData.problemsYouSolve}
                  onChange={(e) => handleChange('problemsYouSolve', e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  5. Who Else Have You Helped? (Proof)
                </label>
                <p className="text-xs text-slate-500 mb-2">Specific results for similar clients</p>
                <textarea
                  placeholder="Helped a marketing agency go from 0 to 30 calls/month in 60 days"
                  value={formData.proofResults}
                  onChange={(e) => handleChange('proofResults', e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  6. What's the Benefit/ROI?
                </label>
                <p className="text-xs text-slate-500 mb-2">Make it obvious what they get</p>
                <textarea
                  placeholder="You won't have to rely on just inbound or referrals again"
                  value={formData.benefit}
                  onChange={(e) => handleChange('benefit', e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* What You're Pitching */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-4">Your Pitch</h3>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                What Are You Pitching? <span className="text-red-400">*</span>
              </label>
              <textarea
                placeholder="A done-for-you outbound system that generates consistent qualified leads..."
                value={formData.whatYouPitch}
                onChange={(e) => handleChange('whatYouPitch', e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              />
            </div>
          </div>

          {/* Document Upload */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-4">Attach Documents (Optional)</h3>
            
            {uploadedDocs.length > 0 && (
              <div className="mb-4 space-y-2">
                {uploadedDocs.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-sm text-slate-300">{doc.name}</span>
                    </div>
                    <button type="button" onClick={() => removeDoc(index)} className="text-slate-500 hover:text-red-400">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {uploadedDocs.length < 2 && (
              <input
                type="file"
                accept=".txt,.pdf,.doc,.docx,.md"
                onChange={handleFileUpload}
                multiple
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-violet-600 file:text-white hover:file:bg-violet-700 cursor-pointer"
              />
            )}
            <p className="mt-2 text-sm text-slate-500">{uploadedDocs.length}/2 documents uploaded</p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Generating Emails...
              </>
            ) : (
              'Generate Emails'
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
