import { useMemo } from 'react';

type QrFormat = 'stellar' | 'gcash' | 'maya' | 'unknown';

export type QrParseResult = {
  format: QrFormat;
  extractedAddress?: string;
  extractedAmount?: number;
  raw: string;
};

export function parseQrString(rawString: string): QrParseResult {
  const raw = rawString.trim();
  if (!raw) {
    return { format: 'unknown', raw };
  }

  const stellarMatch = raw.match(/destination=([^&]+)(?:&amount=([0-9.]+))?/i);
  if (stellarMatch) {
    return {
      format: 'stellar',
      extractedAddress: decodeURIComponent(stellarMatch[1]),
      extractedAmount: stellarMatch[2] ? Number(stellarMatch[2]) : undefined,
      raw,
    };
  }

  if (/^(G|g)[A-Z0-9]{55}$/.test(raw)) {
    return { format: 'stellar', extractedAddress: raw, raw };
  }

  if (/^(09|\+63)\d{9}$/.test(raw) || raw.toLowerCase().includes('gcash')) {
    const digits = raw.match(/(09|\+63)\d{9}/);
    return {
      format: 'gcash',
      extractedAddress: digits ? digits[0] : raw,
      raw,
    };
  }

  if (/maya/i.test(raw) || raw.toLowerCase().includes('maya')) {
    return { format: 'maya', extractedAddress: raw, raw };
  }

  return { format: 'unknown', raw };
}

export function useQRFormat(rawString: string): QrParseResult {
  return useMemo(() => parseQrString(rawString), [rawString]);
}
