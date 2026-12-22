import { APPLICANT_ACCOUNT_KEY } from "./participant-storage";

export type ApplicantAccount = {
  fullName: string;
  email: string;
  phone: string;
};

export function saveApplicantAccount(account: ApplicantAccount) {
  window.sessionStorage.setItem(APPLICANT_ACCOUNT_KEY, JSON.stringify(account));
}

export function getApplicantAccount(): ApplicantAccount | null {
  const savedAccount = window.sessionStorage.getItem(APPLICANT_ACCOUNT_KEY);
  if (!savedAccount) return null;

  const parsed: unknown = JSON.parse(savedAccount);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("fullName" in parsed) ||
    typeof parsed.fullName !== "string" ||
    !("email" in parsed) ||
    typeof parsed.email !== "string" ||
    !("phone" in parsed) ||
    typeof parsed.phone !== "string"
  ) {
    return null;
  }

  return { fullName: parsed.fullName, email: parsed.email, phone: parsed.phone };
}
