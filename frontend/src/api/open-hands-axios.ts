import axios, { AxiosError, AxiosResponse } from "axios";

export const openHands = axios.create({
  baseURL: `${window.location.protocol}//${import.meta.env.VITE_BACKEND_BASE_URL || window?.location.host}`,
});

// Helper function to check if a response contains a specific error
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const checkForErrorType = (data: any, errorType: string): boolean => {
  if (typeof data === "string") {
    return data.includes(errorType);
  }

  if (typeof data === "object" && data !== null) {
    if ("message" in data) {
      const { message } = data;
      if (typeof message === "string") {
        return message.includes(errorType);
      }
      if (Array.isArray(message)) {
        return message.some(
          (msg) => typeof msg === "string" && msg.includes(errorType),
        );
      }
    }

    // Check 'error' field (used by middleware responses)
    if ("error" in data) {
      const { error } = data;
      if (typeof error === "string") {
        return error.includes(errorType);
      }
    }

    // Search any values in object in case message key is different
    return Object.values(data).some(
      (value) =>
        (typeof value === "string" && value.includes(errorType)) ||
        (Array.isArray(value) &&
          value.some((v) => typeof v === "string" && v.includes(errorType))),
    );
  }

  return false;
};

// Set up the global interceptor
openHands.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    // Check if it's a 403 error
    if (error.response?.status === 403) {
      // Check for email verification error
      if (checkForErrorType(error.response?.data, "EmailNotVerifiedError")) {
        if (window.location.pathname !== "/settings/user") {
          window.location.reload();
        }
      }

      // Check for onboarding not completed error
      if (
        checkForErrorType(error.response?.data, "OnboardingNotCompletedError")
      ) {
        if (window.location.pathname !== "/onboarding") {
          window.location.href = "/onboarding";
        }
      }
    }

    // Continue with the error for other error handlers
    return Promise.reject(error);
  },
);
