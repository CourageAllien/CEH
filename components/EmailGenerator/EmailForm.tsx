'use client';

import { useState } from 'react';
import { Button, Input, Textarea, Select, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { STYLE_OPTIONS } from '@/constants/styles';

interface EmailFormData {
  targetProspectWebsite: string;
  yourWebsite: string;
  emailStyle: number;
  whatYouDo: string;
  whatYouPitch: string;
  attachedDocContent?: string;
}

interface UploadedDoc {
  name: string;
  content: string;
}

interface EmailFormProps {
  onSubmit: (data: EmailFormData) => void;
  loading: boolean;
}

export function EmailForm({ onSubmit, loading }: EmailFormProps) {
  const [formData, setFormData] = useState<EmailFormData>({
    targetProspectWebsite: '',
    yourWebsite: '',
    emailStyle: 1,
    whatYouDo: '',
    whatYouPitch: '',
  });

  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof EmailFormData, string>>>({});

  const handleChange = (field: keyof EmailFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof EmailFormData, string>> = {};

    if (!formData.targetProspectWebsite) {
      newErrors.targetProspectWebsite = 'Target prospect website is required';
    }
    if (!formData.yourWebsite) {
      newErrors.yourWebsite = 'Your website is required';
    }
    if (!formData.whatYouDo) {
      newErrors.whatYouDo = 'What you do is required';
    }
    if (!formData.whatYouPitch) {
      newErrors.whatYouPitch = 'What you are pitching is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      // Combine uploaded docs into attachedDocContent
      const combinedDocs = uploadedDocs.length > 0
        ? uploadedDocs.map((doc, i) => `--- Document ${i + 1}: ${doc.name} ---\n${doc.content}`).join('\n\n')
        : undefined;
      onSubmit({ ...formData, attachedDocContent: combinedDocs });
    }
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
    e.target.value = ''; // Reset input
  };

  const removeDoc = (index: number) => {
    setUploadedDocs(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Card variant="bordered">
      <CardHeader>
        <CardTitle>Email Generator</CardTitle>
        <p className="text-sm text-slate-400 mt-1">
          Generate 8 email variants (6 initial + 2 follow-ups) based on your chosen style
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Target Prospect Website"
            placeholder="https://example.com"
            value={formData.targetProspectWebsite}
            onChange={(e) => handleChange('targetProspectWebsite', e.target.value)}
            error={errors.targetProspectWebsite}
            helperText="The website of your target prospect"
          />

          <Input
            label="Your Website"
            placeholder="https://yourcompany.com"
            value={formData.yourWebsite}
            onChange={(e) => handleChange('yourWebsite', e.target.value)}
            error={errors.yourWebsite}
            helperText="Your company's website"
          />

          <Select
            label="Email Style"
            options={STYLE_OPTIONS.map(option => ({
              value: option.value,
              label: option.label,
              description: option.description
            }))}
            value={formData.emailStyle}
            onChange={(e) => handleChange('emailStyle', parseInt(e.target.value))}
            helperText="Choose from 24 proven cold email styles"
          />

          <Textarea
            label="What Do You Do"
            placeholder="We build cold email systems that book 15-30 qualified calls per month for B2B companies..."
            value={formData.whatYouDo}
            onChange={(e) => handleChange('whatYouDo', e.target.value)}
            error={errors.whatYouDo}
            rows={4}
            helperText="Describe the specific outcome you create (not just service category)"
          />

          <Textarea
            label="What Are You Pitching"
            placeholder="A done-for-you outbound system that generates consistent qualified leads without requiring your time..."
            value={formData.whatYouPitch}
            onChange={(e) => handleChange('whatYouPitch', e.target.value)}
            error={errors.whatYouPitch}
            rows={4}
            helperText="What specific offer or solution are you presenting"
          />

          <div className="w-full">
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Attach Documents (Optional - Max 2)
            </label>
            
            {/* Uploaded docs list */}
            {uploadedDocs.length > 0 && (
              <div className="mb-3 space-y-2">
                {uploadedDocs.map((doc, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-sm text-slate-300 truncate max-w-[200px]">{doc.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDoc(index)}
                      className="text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* File input - only show if less than 2 docs */}
            {uploadedDocs.length < 2 && (
              <div className="relative">
                <input
                  type="file"
                  accept=".txt,.pdf,.doc,.docx,.md"
                  onChange={handleFileUpload}
                  multiple
                  className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white
                    file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0
                    file:text-sm file:font-medium file:bg-violet-600 file:text-white
                    hover:file:bg-violet-700 cursor-pointer"
                />
              </div>
            )}
            <p className="mt-1.5 text-sm text-slate-500">
              Upload additional context (case studies, company info, etc.) - {uploadedDocs.length}/2 documents
            </p>
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Generate Emails
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
