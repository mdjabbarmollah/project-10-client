export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistration(input: { name?: string; email?: string; password?: string; confirm?: string }) {
  if (!input.name?.trim()) return "Please enter your name.";
  if (!input.email?.trim() || !emailPattern.test(input.email)) return "Please enter a valid email address.";
  if (!input.password || input.password.length < 6) return "Password must be at least 6 characters.";
  if (input.password !== input.confirm) return "Passwords do not match.";
  return null;
}

export function validateRequest(input: Record<string, string | undefined>) {
  const required = ["recipientName", "patientImage", "recipientDistrict", "recipientUpazila", "hospitalName", "fullAddress", "bloodGroup", "donationDate", "donationTime", "requestMessage"];
  const missing = required.filter((key) => !input[key]?.trim());
  if (missing.length) return `Missing: ${missing.join(", ")}`;
  return null;
}
