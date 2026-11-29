/** Shared browser API client. Private operations receive the current Firebase ID token. */
export async function api(path, token, data, localReviewKey, responseType = 'json') {
  const headers = {
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
    ...(data ? { 'Content-Type': 'application/json' } : {}),
    ...(path.startsWith('/powershell/') || data?.mode === 'powershell'
      ? { 'X-Branch-PowerShell': '1' }
      : {}),
    ...(localReviewKey ? { 'X-Local-Review-Key': localReviewKey } : {}),
  };
  let response;
  try {
    response = await fetch('/api/v1' + path, {
      headers,
      signal: AbortSignal.timeout(30_000),
      ...(data ? { method: 'POST', body: JSON.stringify(data) } : {}),
    });
  } catch (failure) {
    throw new Error(
      failure.name === 'TimeoutError'
        ? 'Server belum merespons. Coba lagi sebentar.'
        : 'Koneksi terputus. Periksa koneksi lalu coba lagi.',
    );
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Permintaan belum berhasil. Coba lagi.');
  }
  return responseType === 'blob' ? response.blob() : response.json();
}
