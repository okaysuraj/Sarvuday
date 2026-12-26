// Request formatting and error-message helpers used by the web Axios client.
export function createApi(transport) {
  function method(verb) {
    return async function request(route, options = {}) {
      const url = route.replace(/\{([^}]+)\}/g, (_, name) => {
        const value = options.path?.[name];
        if (value == null) throw new Error(`Missing API path parameter: ${name}`);
        return encodeURIComponent(String(value));
      });
      const response = await transport.request({
        method: verb,
        url,
        data: options.body,
        params: options.query,
        signal: options.signal,
        silent: options.silent,
      });
      return response.data;
    };
  }
  return {
    get: method('get'),
    post: method('post'),
    patch: method('patch'),
    delete: method('delete'),
  };
}

export function apiErrorMessage(error) {
  const failure = error || {};
  const detail = failure.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg)
      .filter(Boolean)
      .join('. ');
  }
  if (typeof failure.response?.data?.message === 'string') return failure.response.data.message;
  if (failure.userMessage) return failure.userMessage;
  return failure.response
    ? 'The request could not be completed.'
    : 'Unable to reach the server. Please try again.';
}
