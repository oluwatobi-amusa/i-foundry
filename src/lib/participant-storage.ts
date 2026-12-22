export const PENDING_EMAIL_KEY = "if-pending-email";
export const CONFIRMED_EMAIL_KEY = "if-confirmed-email";
export const APPLICANT_ACCOUNT_KEY = "innovators-foundry-applicant";
export const PARTICIPANT_SIGN_OUT_KEY = "if-participant-sign-out";

export function clearParticipantStorage() {
  if (typeof window === "undefined") return;

  window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
  window.sessionStorage.removeItem(CONFIRMED_EMAIL_KEY);
  window.sessionStorage.removeItem(APPLICANT_ACCOUNT_KEY);
}
