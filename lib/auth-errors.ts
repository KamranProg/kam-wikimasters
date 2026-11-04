type AuthError = { message?: string; code?: string; status?: number } | null | undefined;

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email or password.",
  INVALID_PASSWORD: "Incorrect email or password.",
  USER_NOT_FOUND: "Incorrect email or password.",
  EMAIL_NOT_VERIFIED: "Please verify your email address before signing in.",
  USER_ALREADY_EXISTS: "An account with this email already exists. Try signing in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Try signing in instead.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
  PASSWORD_TOO_LONG: "Password must be at most 128 characters.",
  INVALID_TOKEN: "This reset link is invalid or has expired. Request a new one.",
  TOO_MANY_REQUESTS: "Too many attempts. Please wait a moment and try again.",
};

/** Turn a Neon Auth / Better Auth client error into a user-facing message. */
export function getAuthErrorMessage(error: AuthError): string {
  if (error?.code && MESSAGES[error.code]) return MESSAGES[error.code];
  if (error?.status === 429) return MESSAGES.TOO_MANY_REQUESTS;
  if (error?.status === 403)
    return "The request was blocked (403). Check your auth origin / network settings.";
  if (error?.message) return error.message;
  return "Something went wrong. Please try again.";
}
