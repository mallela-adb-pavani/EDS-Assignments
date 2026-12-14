/**
 * Converts a placeholder key (e.g., "next-page") into camelCase ("nextPage").
 * @param {string} key
 * @returns {string}
 */
function toCamelCase(key) {
  return key
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
}

/**
 * Fetches placeholders from /placeholders.json (or /<prefix>/placeholders.json)
 * and caches the result on window.placeholders.
 * @param {string} [prefix='']
 * @returns {Promise<Record<string, string>>}
 */
export default async function fetchPlaceholders(prefix = '') {
  window.placeholders = window.placeholders || {};
  const cacheKey = prefix || 'default';

  if (!window.placeholders[cacheKey]) {
    window.placeholders[cacheKey] = new Promise((resolve) => {
      const path = prefix ? `/${prefix}/placeholders.json` : '/placeholders.json';
      fetch(path)
        .then((resp) => (resp.ok ? resp.json() : {}))
        .then((json) => {
          const placeholders = {};
          (json.data || []).forEach((row) => {
            if (row.Key) {
              placeholders[toCamelCase(row.Key)] = row.Text;
            }
          });
          resolve(placeholders);
        })
        .catch(() => {
          resolve({});
        });
    });
  }

  return window.placeholders[cacheKey];
}
