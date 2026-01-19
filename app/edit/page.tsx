'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { STYLE_OPTIONS } from '@/constants/styles';

export default function EditPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    targetProspectWebsite: '',
    yourWebsite: '',
    emailStyle: 1,
    email1: '',
    email2: '',
    email3: '',
    email4: '',
    email5: '',
  });

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.targetProspectWebsite || !formData.yourWebsite || !formData.email1.trim() || !formData.email2.trim()) {
      setError('Please fill in all required fields (including Email 1 and Email 2)');
      return;
    }

    // Combine all non-empty emails
    const emailsToEdit = [
      formData.email1,
      formData.email2,
      formData.email3,
      formData.email4,
      formData.email5,
    ].filter(email => email.trim()).join('\n\n---\n\n');

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/edit-emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetProspectWebsite: formData.targetProspectWebsite,
          yourWebsite: formData.yourWebsite,
          emailStyle: formData.emailStyle,
          emailsToEdit,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to edit emails');
      }

      const data = await response.json();
      
      // Store data in localStorage for the edit-success page
      localStorage.setItem('ceh_edited_emails', JSON.stringify(data));
      localStorage.setItem('ceh_edit_formData', JSON.stringify(formData));
      
      router.push('/edit/success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">CEH</h1>
                <p className="text-xs text-slate-500">Cold Email Hub</p>
              </div>
            </div>
            <nav className="flex items-center gap-4">
              <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">
                Generate
              </Link>
              <Link href="/edit" className="text-sm text-violet-400 font-medium">
                Edit
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-3">Edit Cold Emails</h2>
          <p className="text-slate-400">Paste your existing emails and AI will edit them following our cold email rules</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Website Info Section */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-4">Context Information</h3>
            
            <div className="space-y-4">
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
                  <p className="text-xs text-slate-500 mt-1">Who you're emailing (the recipient)</p>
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
                  <p className="text-xs text-slate-500 mt-1">Your company (the sender)</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Email Style to Apply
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
          </div>

          {/* Email 1 - Required */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-2">
              Email to Edit 1 <span className="text-red-400">*</span>
            </h3>
            <textarea
              placeholder="Paste your first email here..."
              value={formData.email1}
              onChange={(e) => handleChange('email1', e.target.value)}
              rows={6}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none font-mono text-sm"
            />
          </div>

          {/* Email 2 - Required */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-2">
              Email to Edit 2 <span className="text-red-400">*</span>
            </h3>
            <textarea
              placeholder="Paste your second email here..."
              value={formData.email2}
              onChange={(e) => handleChange('email2', e.target.value)}
              rows={6}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none font-mono text-sm"
            />
          </div>

          {/* Email 3 - Optional */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-2">
              Email to Edit 3 <span className="text-slate-500 text-sm font-normal">(Optional)</span>
            </h3>
            <textarea
              placeholder="Paste your third email here (optional)..."
              value={formData.email3}
              onChange={(e) => handleChange('email3', e.target.value)}
              rows={6}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none font-mono text-sm"
            />
          </div>

          {/* Email 4 - Optional */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-2">
              Email to Edit 4 <span className="text-slate-500 text-sm font-normal">(Optional)</span>
            </h3>
            <textarea
              placeholder="Paste your fourth email here (optional)..."
              value={formData.email4}
              onChange={(e) => handleChange('email4', e.target.value)}
              rows={6}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none font-mono text-sm"
            />
          </div>

          {/* Email 5 - Optional */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-2">
              Email to Edit 5 <span className="text-slate-500 text-sm font-normal">(Optional)</span>
            </h3>
            <textarea
              placeholder="Paste your fifth email here (optional)..."
              value={formData.email5}
              onChange={(e) => handleChange('email5', e.target.value)}
              rows={6}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none font-mono text-sm"
            />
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
                Editing Emails...
              </>
            ) : (
              'Edit Emails'
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
