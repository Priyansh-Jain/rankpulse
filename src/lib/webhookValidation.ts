/**
 * Validate that a webhook URL uses HTTPS.
 * Returns an error message if invalid, or null if valid.
 */
export function validateWebhookUrl(url: string): string | null {
  if (!url) return null; // Empty is allowed (no webhook configured)

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== 'https:') {
      return 'Webhook URL must use HTTPS for security';
    }

    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return 'Webhook URL cannot point to localhost';
    }

    if (!parsed.hostname.includes('.')) {
      return 'Webhook URL must have a valid hostname';
    }

    return null;
  } catch {
    return 'Invalid webhook URL format';
  }
}

/**
 * Sign a webhook payload using HMAC-SHA256.
 * Used by the backend to sign outgoing webhooks so recipients can verify authenticity.
 */
export async function signWebhookPayload(
  payload: string,
  secret: string,
): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const hashArray = Array.from(new Uint8Array(signature));
  return `sha256=${hashArray.map(b => b.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Verify a webhook signature against a payload and secret.
 */
export async function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string,
): Promise<boolean> {
  const expected = await signWebhookPayload(payload, secret);
  // Constant-time comparison to prevent timing attacks
  if (expected.length !== signature.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i++) {
    mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return mismatch === 0;
}
