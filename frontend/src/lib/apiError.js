/** User-friendly message from axios errors (network vs API body). */
export function getApiErrorMessage(err, fallback = 'Something went wrong') {
  if (!err.response) {
    return 'Cannot reach the server. Start the backend: cd backend && npm run dev';
  }
  return err.response?.data?.message || fallback;
}
