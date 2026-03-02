import { describe, it, expect } from 'vitest';
import { isDisposableEmail, isTrustedProvider } from '../emailValidation';

// ---------------------------------------------------------------------------
// isDisposableEmail
// ---------------------------------------------------------------------------
describe('isDisposableEmail', () => {
  describe('detects known disposable domains', () => {
    const disposableDomains = [
      'mailinator.com',
      'guerrillamail.com',
      'yopmail.com',
      'tempmail.com',
      '10minutemail.com',
      'throwaway.email',
      'trashmail.com',
      'sharklasers.com',
      'maildrop.cc',
      'discard.email',
    ];

    it.each(disposableDomains)('flags user@%s as disposable', (domain) => {
      expect(isDisposableEmail(`user@${domain}`)).toBe(true);
    });
  });

  describe('allows legitimate domains', () => {
    const legitimateDomains = [
      'gmail.com',
      'outlook.com',
      'yahoo.com',
      'company.com',
      'university.edu',
      'protonmail.com',
      'icloud.com',
      'fastmail.com',
    ];

    it.each(legitimateDomains)('does NOT flag user@%s as disposable', (domain) => {
      expect(isDisposableEmail(`user@${domain}`)).toBe(false);
    });
  });

  describe('detects suspicious patterns', () => {
    it('flags domains starting with "temp"', () => {
      expect(isDisposableEmail('user@tempdomain.xyz')).toBe(true);
    });

    it('flags domains matching "mail.*temp" pattern', () => {
      expect(isDisposableEmail('user@mailtemporary.com')).toBe(true);
    });

    it('flags domains starting with "fake"', () => {
      expect(isDisposableEmail('user@fakeinbox.org')).toBe(true);
    });

    it('flags domains starting with "fake"', () => {
      expect(isDisposableEmail('user@fakereceipt.org')).toBe(true);
    });

    it('flags domains starting with "trash"', () => {
      expect(isDisposableEmail('user@trashbox.org')).toBe(true);
    });

    it('flags domains starting with "spam"', () => {
      expect(isDisposableEmail('user@spamcatcher.net')).toBe(true);
    });

    it('flags domains starting with "junk"', () => {
      expect(isDisposableEmail('user@junkyard.net')).toBe(true);
    });

    it('flags domains starting with "throwaway"', () => {
      expect(isDisposableEmail('user@throwawaybox.net')).toBe(true);
    });

    it('flags domains starting with "burner"', () => {
      expect(isDisposableEmail('user@burnermail.net')).toBe(true);
    });

    it('flags domains starting with "10min"', () => {
      expect(isDisposableEmail('user@10minbox.net')).toBe(true);
    });

    it('flags domains matching "minute.*mail"', () => {
      expect(isDisposableEmail('user@minuteboxmail.net')).toBe(true);
    });

    it('flags domains matching "guerrilla"', () => {
      expect(isDisposableEmail('user@guerrillabox.net')).toBe(true);
    });

    it('flags domains matching "mailinator"', () => {
      expect(isDisposableEmail('user@mailinator2.net')).toBe(true);
    });
  });

  it('returns false when there is no @ sign (no domain)', () => {
    expect(isDisposableEmail('nodomain')).toBe(false);
  });

  it('handles case-insensitive domain matching', () => {
    // The domain is lowercased in the function
    expect(isDisposableEmail('user@MAILINATOR.COM')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// isTrustedProvider
// ---------------------------------------------------------------------------
describe('isTrustedProvider', () => {
  describe('detects trusted providers', () => {
    const trusted = [
      'gmail.com',
      'googlemail.com',
      'outlook.com',
      'hotmail.com',
      'live.com',
      'yahoo.com',
      'icloud.com',
      'protonmail.com',
      'proton.me',
      'zoho.com',
      'fastmail.com',
      'tutanota.com',
      'gmx.com',
      'gmx.net',
      'yandex.com',
    ];

    it.each(trusted)('identifies user@%s as trusted', (domain) => {
      expect(isTrustedProvider(`user@${domain}`)).toBe(true);
    });
  });

  describe('rejects unknown domains', () => {
    const unknown = [
      'randomcompany.com',
      'unknown-provider.net',
      'myserver.org',
      'sketchy.xyz',
      'startup.io',
    ];

    it.each(unknown)('does NOT identify user@%s as trusted', (domain) => {
      expect(isTrustedProvider(`user@${domain}`)).toBe(false);
    });
  });

  it('returns false when there is no @ sign', () => {
    expect(isTrustedProvider('nodomain')).toBe(false);
  });

  it('handles case-insensitive domain matching', () => {
    expect(isTrustedProvider('user@GMAIL.COM')).toBe(true);
    expect(isTrustedProvider('user@Outlook.Com')).toBe(true);
  });
});
