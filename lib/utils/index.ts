import { EMAIL_RULES } from '@/constants/rules';

export function countWords(text: string): number {
  return text
    .replace(/\{\{[^}]+\}\}/g, 'VARIABLE') // Count variables as 1 word
    .split(/\s+/)
    .filter(word => word.length > 0)
    .length;
}

export function countSentences(text: string): number {
  return text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
}

export function countParagraphs(text: string): number {
  return text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
}

export function validateEmail(email: { subject: string; body: string }): {
  valid: boolean;
  errors: string[];
  warnings: string[];
  metrics: {
    totalWords: number;
    firstLineWords: number;
    subjectWords: number;
    sentences: number;
    paragraphs: number;
  };
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  const totalWords = countWords(email.body);
  const firstLine = email.body.split('\n').find(line => line.trim().length > 0) || '';
  const firstLineWords = countWords(firstLine);
  const subjectWords = countWords(email.subject);
  const sentences = countSentences(email.body);
  const paragraphs = countParagraphs(email.body);

  // Check rules
  if (totalWords > EMAIL_RULES.totalWords.max) {
    errors.push(`Total words (${totalWords}) exceeds maximum (${EMAIL_RULES.totalWords.max})`);
  }

  if (firstLineWords > EMAIL_RULES.firstLine.maxWords) {
    warnings.push(`First line (${firstLineWords} words) exceeds recommended maximum (${EMAIL_RULES.firstLine.maxWords})`);
  }

  if (subjectWords > EMAIL_RULES.subjectLine.maxWords + 1) { // +1 for {{companyname}}
    warnings.push(`Subject line (${subjectWords} words) exceeds recommended maximum (${EMAIL_RULES.subjectLine.maxWords})`);
  }

  if (sentences > EMAIL_RULES.body.maxSentences) {
    warnings.push(`Sentences (${sentences}) exceeds recommended maximum (${EMAIL_RULES.body.maxSentences})`);
  }

  if (paragraphs > EMAIL_RULES.body.maxParagraphs) {
    warnings.push(`Paragraphs (${paragraphs}) exceeds recommended maximum (${EMAIL_RULES.body.maxParagraphs})`);
  }

  // Check for forbidden patterns
  const forbiddenPatterns = [
    /I hope this (email )?finds you well/i,
    /\b(leverage|synergy|optimize|streamline|cutting-edge|revolutionary)\b/i,
  ];

  forbiddenPatterns.forEach(pattern => {
    if (pattern.test(email.body)) {
      warnings.push('Email contains potentially generic or forbidden phrasing');
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    metrics: {
      totalWords,
      firstLineWords,
      subjectWords,
      sentences,
      paragraphs
    }
  };
}

export function extractVariables(template: string): string[] {
  const matches = template.match(/\{\{([^}]+)\}\}/g);
  if (!matches) return [];
  
  return [...new Set(matches.map(m => m.replace(/\{\{|\}\}/g, '').trim()))];
}

export function generateCSVHeaders(variables: string[]): string {
  return ['firstname', 'lastname', 'email', 'companyname', ...variables].join(',');
}

export function downloadAsFile(content: string, filename: string, type: string = 'text/plain'): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function parseJSON<T>(text: string): T | null {
  try {
    // Try to extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(text);
  } catch {
    console.error('Failed to parse JSON:', text);
    return null;
  }
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .slice(0, 10000); // Limit length
}

export function formatEmailForDisplay(email: { subject: string; body: string }): string {
  return `Subject: ${email.subject}\n\n${email.body}`;
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
