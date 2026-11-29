import { AppState } from '../types';

export function generateUserId(name: string): string {
  const slug = (name || 'user')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 18) || 'user';
  const rand = Math.random().toString(36).slice(2, 6);
  return `${slug}-${rand}`;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function encodeWorkspaceToToken(state: AppState): Promise<string> {
  // Keep only personalized user data and trim excess chat history to keep URLs compact
  const payload: AppState = {
    ...state,
    showLanding: false,
    mentorMessages: state.mentorMessages.slice(-12),
  };
  const json = JSON.stringify(payload);
  const utf8 = new TextEncoder().encode(json);

  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(utf8);
      writer.close();
      const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      return `g.${bytesToBase64Url(compressed)}`;
    } catch {
      // Fallback to raw base64url below
    }
  }

  return `r.${bytesToBase64Url(utf8)}`;
}

export async function decodeWorkspaceFromToken(token: string): Promise<Partial<AppState> | null> {
  if (!token || typeof token !== 'string') return null;

  try {
    if (token.startsWith('g.') && typeof DecompressionStream !== 'undefined') {
      const compressed = base64UrlToBytes(token.slice(2));
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      writer.write(new Uint8Array(compressed));
      writer.close();
      const decompressed = await new Response(ds.readable).text();
      return JSON.parse(decompressed) as Partial<AppState>;
    }

    const rawPart = token.startsWith('r.') ? token.slice(2) : token;
    const bytes = base64UrlToBytes(rawPart);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as Partial<AppState>;
  } catch {
    return null;
  }
}
