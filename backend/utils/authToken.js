import jwt from "jsonwebtoken";

/**
 * Generates a signed JWT for an authenticated user.
 *
 * @param {string} userId MongoDB user ID.
 * @returns {string} Signed JSON Web Token.
 */
export const generateToken = (userId) => {
  return jwt.sign(
    {
      userId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    },
  );
};

/**
 * Stores the JWT in an HTTP-only browser cookie.
 *
 * @param {object} res Express response object.
 * @param {string} token Signed JWT.
 */
export const setTokenCookie = (res, token) => {
  const expiryDays = Number(process.env.COOKIE_EXPIRES_DAYS) || 7;

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

/**
 * Removes the authentication cookie.
 *
 * @param {object} res Express response object.
 */
export const clearTokenCookie = (res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
};
