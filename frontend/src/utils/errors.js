/**
 * Standardized error handling utilities
 */

/**
 * Get error message from API error response
 * @param {Error} error - Axios error object
 * @returns {string} Error message
 */
export const getErrorMessage = (error) => {
  if (!error) return 'An unexpected error occurred';

  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.message) {
    return error.message;
  }

  return 'An unexpected error occurred';
};

/**
 * Get HTTP status code from error
 * @param {Error} error - Axios error object
 * @returns {number|null} Status code
 */
export const getErrorStatus = (error) => {
  return error.response?.status || null;
};

/**
 * Check if error is authentication error (401)
 * @param {Error} error - Axios error object
 * @returns {boolean}
 */
export const isAuthError = (error) => {
  return getErrorStatus(error) === 401;
};

/**
 * Check if error is server error (5xx)
 * @param {Error} error - Axios error object
 * @returns {boolean}
 */
export const isServerError = (error) => {
  const status = getErrorStatus(error);
  return status && status >= 500 && status < 600;
};

/**
 * Check if error is validation error (4xx)
 * @param {Error} error - Axios error object
 * @returns {boolean}
 */
export const isValidationError = (error) => {
  const status = getErrorStatus(error);
  return status && status >= 400 && status < 500 && status !== 401;
};
