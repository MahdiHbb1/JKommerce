/**
 * Shared Duitku Sandbox & Production helpers.
 * Zero external dependencies so it runs identically inside Deno Edge Functions
 * and Vitest/Node unit tests.
 */

export const DUITKU_PAYMENT_CODES = {
  QRIS: 'SP',       // ShopeePay / QRIS (universal QRIS on Duitku)
  BCA_VA: 'BC',     // BCA Virtual Account
  MANDIRI_VA: 'M2', // Mandiri Virtual Account
  BNI_VA: 'I1',     // BNI Virtual Account
  BRI_VA: 'BR',     // BRI Virtual Account
} as const;

export type DuitkuPaymentCode =
  (typeof DUITKU_PAYMENT_CODES)[keyof typeof DUITKU_PAYMENT_CODES];

export function getDuitkuBaseUrl(env?: string | null): string {
  return String(env ?? '').trim().toLowerCase() === 'production'
    ? 'https://passport.duitku.com'
    : 'https://sandbox.duitku.com';
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const left = String(a ?? '').trim().toLowerCase();
  const right = String(b ?? '').trim().toLowerCase();
  if (!left || left.length !== right.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) {
    diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return diff === 0;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Pure RFC 1321 MD5 hex digest for verifying Duitku callback signatures.
 */
export function md5Hex(input: string): string {
  const utf8 = new TextEncoder().encode(input);
  const origLen = utf8.length;
  const paddedLen = (((origLen + 8) >> 6) + 1) << 6;
  const bytes = new Uint8Array(paddedLen);
  bytes.set(utf8);
  bytes[origLen] = 0x80;

  const bitLen = origLen * 8;
  const view = new DataView(bytes.buffer);
  view.setUint32(paddedLen - 8, bitLen >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const k = new Uint32Array(64);
  for (let i = 0; i < 64; i += 1) {
    k[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;

  const rotl = (x: number, n: number) => (x << n) | (x >>> (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;

    for (let i = 0; i < 64; i += 1) {
      let f: number;
      let g: number;
      if (i < 16) {
        f = (b & c) | (~b & d);
        g = i;
      } else if (i < 32) {
        f = (d & b) | (~d & c);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = b ^ c ^ d;
        g = (3 * i + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        g = (7 * i) % 16;
      }

      const word = view.getUint32(offset + g * 4, true);
      const temp = d;
      d = c;
      c = b;
      const sum = (a + f + k[i] + word) >>> 0;
      b = (b + rotl(sum, s[i])) >>> 0;
      a = temp;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
  }

  const out = new Uint8Array(16);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, true);
  outView.setUint32(4, h1, true);
  outView.setUint32(8, h2, true);
  outView.setUint32(12, h3, true);

  return Array.from(out)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Duitku v2 Inquiry signature: SHA256(merchantCode + merchantOrderId + paymentAmount + apiKey)
 * (for POP / API v2 MD5 variant, Duitku v2 merchant inquiry uses MD5 or SHA256;
 *  Duitku v2 POP uses SHA256 while classic v2 inquiry uses MD5).
 */
export async function computeDuitkuInquirySignature({
  merchantCode,
  merchantOrderId,
  paymentAmount,
  apiKey,
}: {
  merchantCode: string;
  merchantOrderId: string;
  paymentAmount: number;
  apiKey: string;
}): Promise<string> {
  return sha256Hex(`${merchantCode}${merchantOrderId}${paymentAmount}${apiKey}`);
}

/**
 * Duitku callback signature: MD5(merchantCode + amount + merchantOrderId + apiKey)
 */
export function computeDuitkuCallbackSignature({
  merchantCode,
  amount,
  merchantOrderId,
  apiKey,
}: {
  merchantCode: string;
  amount: string | number;
  merchantOrderId: string;
  apiKey: string;
}): string {
  return md5Hex(`${merchantCode}${amount}${merchantOrderId}${apiKey}`);
}
