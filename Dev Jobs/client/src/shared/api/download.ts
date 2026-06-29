import { api } from './client';

/** Fetches a protected file (JWT attached by the interceptor) and triggers a
 *  browser download, preferring the server's filename when provided. */
export async function downloadFile(url: string, fallbackName = 'download'): Promise<void> {
  const res = await api.get(url, { responseType: 'blob' });

  const disposition = res.headers['content-disposition'] as string | undefined;
  const match = disposition?.match(/filename="?([^"]+)"?/);
  const filename = match?.[1] || fallbackName;

  const href = URL.createObjectURL(res.data as Blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
}
