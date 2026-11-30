/**
 * Helpers for list endpoints that support filtering, title search, and
 * sorting. Column names in ORDER BY always come from a whitelist map, never
 * from the request.
 *
 * Validators reject unknown `sort_by`/`sort_dir` values, but under Express 5
 * their sanitizers do not persist to `req.query`, so these helpers also treat
 * every input as an untrusted string.
 */

/** @typedef {'asc'|'desc'} SortDir */

/**
 * Builds an ORDER BY clause from a whitelist of sortable columns.
 *
 * @param {{ sort_by?: unknown, sort_dir?: unknown }} query
 * @param {Record<string, string>} columns - Public sort key -> SQL expression
 * @param {{ by: string, dir: SortDir, tiebreaker: string }} defaults - `tiebreaker`
 *   is a unique column (usually the id) that keeps paging stable across equal values
 * @returns {string} e.g. "ORDER BY m.title ASC, m.id ASC"
 */
function buildOrderBy(query, columns, defaults) {
  const requested = typeof query.sort_by === 'string' ? query.sort_by : '';
  const by = Object.prototype.hasOwnProperty.call(columns, requested) ? requested : defaults.by;
  const rawDir = typeof query.sort_dir === 'string' ? query.sort_dir.toLowerCase() : '';
  const dir = (rawDir === 'asc' || rawDir === 'desc' ? rawDir : defaults.dir).toUpperCase();
  return `ORDER BY ${columns[by]} ${dir}, ${defaults.tiebreaker} ${dir}`;
}

/**
 * Turns a search term into a LIKE pattern that matches it anywhere. `%`, `_`
 * and `\` in the term are escaped so they match literally.
 *
 * @param {unknown} term
 * @returns {string|null} null when the term is empty after trimming
 */
function toLikePattern(term) {
  if (typeof term !== 'string') return null;
  const trimmed = term.trim();
  if (!trimmed) return null;
  return `%${trimmed.replace(/[\\%_]/g, '\\$&')}%`;
}

/**
 * @param {string[]} conditions
 * @returns {string} "WHERE a AND b" or an empty string
 */
function toWhere(conditions) {
  return conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
}

module.exports = { buildOrderBy, toLikePattern, toWhere };
