/** Chunked, resumable PDF uploads through the same-origin CMS proxy.
 *  Each request contains at most 10 MiB, keeping it below Cloudflare's
 *  per-request limits. The backend validates chunk hashes and assembles
 *  the document on persistent storage before the normal OCR workflow.
 */
export type PdfUploadDetails = {
  title: string;
  description: string;
  categories: string;
  year: string;
  ocrEnabled: boolean;
};

type UploadSession = {
  uploadId: string;
  chunkSize: number;
  totalChunks: number;
  received: number[];
};

const API = '/api/cms/documents/uploads';
const MAX_BYTES = 500 * 1024 * 1024;
const CHUNK_BYTES = 10 * 1024 * 1024;

async function responseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body: { error?: string } = await response.json().catch(() => ({}));
    throw new Error(body.error || `Upload request failed (HTTP ${response.status}).`);
  }
  return response.json() as Promise<T>;
}

function resumableKey(file: File): string {
  return `fcl-pdf-upload:${file.name}:${file.size}:${file.lastModified}`;
}

async function checksum(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function start(file: File, signal?: AbortSignal): Promise<UploadSession> {
  return responseJson<UploadSession>(await fetch(`${API}/start`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: file.name, size: file.size }),
    signal,
  }));
}

async function existing(file: File, signal?: AbortSignal): Promise<UploadSession> {
  const key = resumableKey(file);
  const previous = sessionStorage.getItem(key);
  if (previous && /^[0-9a-f-]{36}$/i.test(previous)) {
    try {
      const response = await fetch(`${API}/${previous}`, { signal, cache: 'no-store' });
      if (response.ok) {
        const session = await responseJson<UploadSession>(response);
        if (session.chunkSize === CHUNK_BYTES && session.totalChunks === Math.ceil(file.size / CHUNK_BYTES)) return session;
      } else if (![404, 410].includes(response.status)) {
        return responseJson<UploadSession>(response);
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      // An interrupted status request should not create a duplicate session.
      throw error;
    }
    sessionStorage.removeItem(key);
  }
  const session = await start(file, signal);
  sessionStorage.setItem(key, session.uploadId);
  return session;
}

async function putChunk(session: UploadSession, file: File, index: number, signal?: AbortSignal): Promise<void> {
  const offset = index * session.chunkSize;
  const blob = file.slice(offset, Math.min(file.size, offset + session.chunkSize));
  const sha = await checksum(blob);
  for (let attempt = 0; attempt < 3; attempt++) {
    if (signal?.aborted) throw new DOMException('Upload paused.', 'AbortError');
    try {
      await responseJson(await fetch(`${API}/${session.uploadId}/chunks/${index}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/octet-stream', 'x-chunk-sha256': sha },
        body: blob,
        signal,
      }));
      return;
    } catch (error) {
      if (signal?.aborted || attempt === 2) throw error;
      // Repeating a verified chunk is safe: the backend checks the hash.
      await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }
}

export async function uploadPdfInChunks(
  file: File,
  details: PdfUploadDetails,
  onProgress: (percentage: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  if (!file.name.toLowerCase().endsWith('.pdf') || file.size < 5 || file.size > MAX_BYTES) {
    throw new Error('Choose a PDF file no larger than 500 MB.');
  }
  if (!globalThis.crypto?.subtle) throw new Error('Secure browser context required for large uploads.');
  const session = await existing(file, signal);
  const received = new Set(session.received);
  const total = session.totalChunks;
  onProgress(Math.round(received.size / total * 95));

  // A small amount of concurrency keeps uploads responsive without
  // overloading the library server or buffering the whole PDF in memory.
  const pending = Array.from({ length: total }, (_, index) => index).filter(i => !received.has(i));
  let cursor = 0;
  async function worker() {
    while (cursor < pending.length) {
      if (signal?.aborted) throw new DOMException('Upload paused.', 'AbortError');
      const index = pending[cursor++];
      await putChunk(session, file, index, signal);
      received.add(index);
      onProgress(Math.round(received.size / total * 95));
    }
  }
  await Promise.all(Array.from({ length: Math.min(2, pending.length) }, () => worker()));
  onProgress(96);
  await responseJson(await fetch(`${API}/${session.uploadId}/complete`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(details),
    signal,
  }));
  sessionStorage.removeItem(resumableKey(file));
  onProgress(100);
}
