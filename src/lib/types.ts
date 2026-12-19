export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export type Role = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  role: Role;
  status: UserStatus;
  password?: string;
}

export interface DonationRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  patientImage?: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: RequestStatus;
  donorId?: string;
  donorName?: string;
  donorEmail?: string;
  createdAt: string;
}

export interface Funding {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  currency?: "bdt" | "usd";
  amountBdt?: number;
  date: string;
  method: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export const STATUS_LABEL: Record<RequestStatus, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Canceled",
};
