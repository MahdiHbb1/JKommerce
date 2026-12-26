import { describe, expect, it } from 'vitest';
import {
  DUITKU_PAYMENT_CODES,
  computeDuitkuCallbackSignature,
  computeDuitkuInquirySignature,
  getDuitkuBaseUrl,
  md5Hex,
  timingSafeEqualHex,
} from '../duitku';

describe('duitku shared helpers', () => {
  it('matches RFC 1321 MD5 test vectors', () => {
    expect(md5Hex('')).toBe('d41d8cd98f00b204e9800998ecf8427e');
    expect(md5Hex('abc')).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(md5Hex('message digest')).toBe('f96b697d7cb7938d525a2f31aaf161d0');
  });

  it('resolves sandbox vs production URLs safely', () => {
    expect(getDuitkuBaseUrl('sandbox')).toBe('https://sandbox.duitku.com');
    expect(getDuitkuBaseUrl(undefined)).toBe('https://sandbox.duitku.com');
    expect(getDuitkuBaseUrl('production')).toBe('https://passport.duitku.com');
    expect(DUITKU_PAYMENT_CODES.QRIS).toBe('SP');
    expect(DUITKU_PAYMENT_CODES.BCA_VA).toBe('BC');
  });

  it('computes SHA-256 inquiry and MD5 callback signatures and compares constant-time', async () => {
    const inquirySig = await computeDuitkuInquirySignature({
      merchantCode: 'DS0001',
      merchantOrderId: 'JK-20261226-0001',
      paymentAmount: 5868000,
      apiKey: 'secret-key',
    });
    expect(inquirySig).toMatch(/^[a-f0-9]{64}$/);

    const callbackSig = computeDuitkuCallbackSignature({
      merchantCode: 'DS0001',
      amount: '5868000',
      merchantOrderId: 'JK-20261226-0001',
      apiKey: 'secret-key',
    });
    expect(callbackSig).toMatch(/^[a-f0-9]{32}$/);
    expect(timingSafeEqualHex(callbackSig, callbackSig.toUpperCase())).toBe(true);
    expect(timingSafeEqualHex(callbackSig, '0'.repeat(32))).toBe(false);
    expect(timingSafeEqualHex(callbackSig, '')).toBe(false);
  });
});
