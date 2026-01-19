'use client';

import { useState } from 'react';
import { EmailForm } from './EmailForm';
import { EmailOutput } from './EmailOutput';

interface Email {
  type: string;
  subject: string;
  body: string;
  wordCount: number;
  styles?: string[];
}

interface EmailData {
  step1: Record<string, Email>;
  step2: Record<string, Email>;
  metadata: {
    style: string;
    styleNumber: number;
    generatedAt: string;
  };
}

interface EmailGeneratorProps {
  onSendToVariables?: (email: string) => void;
}

export function EmailGenerator({ onSendToVariables }: EmailGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailData, setEmailData] = useState<EmailData | null>(null);

  const handleSubmit = async (formData: {
    targetProspectWebsite: string;
    yourWebsite: string;
    emailStyle: number;
    whatYouDo: string;
    whatYouPitch: string;
    attachedDocContent?: string;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate emails');
      }

      const data = await response.json();
      setEmailData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <EmailForm onSubmit={handleSubmit} loading={loading} />
        {error && (
          <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400">
            {error}
          </div>
        )}
      </div>
      <div>
        {emailData ? (
          <EmailOutput data={emailData} onSendToVariables={onSendToVariables} />
        ) : (
          <div className="h-full flex items-center justify-center bg-slate-800/30 rounded-xl border border-slate-700 border-dashed p-12">
            <div className="text-center">
              <svg
                className="mx-auto h-16 w-16 text-slate-600 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <h3 className="text-lg font-medium text-slate-400 mb-2">
                No emails generated yet
              </h3>
              <p className="text-sm text-slate-500">
                Fill out the form and click "Generate Emails" to create<br />
                8 email variants based on your chosen style
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export { EmailForm } from './EmailForm';
export { EmailOutput } from './EmailOutput';
