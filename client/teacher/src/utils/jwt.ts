/**
 * JWT Token Utility Functions
 * Helper functions to decode and validate JWT tokens
 */

/**
 * Decode a JWT token without verification
 * Note: This only decodes the token, it doesn't verify the signature
 * For production, token verification should be done on the backend
 */
export const decodeJWT = (token: string): any => {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) {
      return null;
    }
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
};

/**
 * Check if a JWT token is expired
 * @param token - JWT token string
 * @returns true if token is expired or invalid, false otherwise
 */
export const isTokenExpired = (token: string | null): boolean => {
  if (!token) {
    return true;
  }

  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) {
      return true;
    }

    // exp is in seconds, Date.now() is in milliseconds
    const expirationTime = decoded.exp * 1000;
    const currentTime = Date.now();

    // Add a 5 minute buffer to account for clock skew
    const bufferTime = 5 * 60 * 1000; // 5 minutes in milliseconds

    return currentTime >= expirationTime - bufferTime;
  } catch (error) {
    console.error("Error checking token expiry:", error);
    return true;
  }
};

/**
 * Get the expiration time of a JWT token
 * @param token - JWT token string
 * @returns Expiration timestamp in milliseconds, or null if invalid
 */
export const getTokenExpiration = (token: string | null): number | null => {
  if (!token) {
    return null;
  }

  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) {
      return null;
    }

    return decoded.exp * 1000; // Convert to milliseconds
  } catch (error) {
    console.error("Error getting token expiration:", error);
    return null;
  }
};

/**
 * Get the time remaining until token expiration
 * @param token - JWT token string
 * @returns Time remaining in milliseconds, or 0 if expired/invalid
 */
export const getTokenTimeRemaining = (token: string | null): number => {
  const expiration = getTokenExpiration(token);
  if (!expiration) {
    return 0;
  }

  const remaining = expiration - Date.now();
  return Math.max(0, remaining);
};



