import { DonationRequest } from "@/lib/types";

/**
 * Offline preview data for the public request pages.
 * Only used when the Express API cannot be reached, so the UI still
 * demonstrates the pending-request grid and the details/donate flow.
 */
const make = (
  id: string,
  recipientName: string,
  recipientUpazila: string,
  recipientDistrict: string,
  bloodGroup: DonationRequest["bloodGroup"],
  donationDate: string,
  donationTime: string,
  requesterName: string
): DonationRequest => ({
  id,
  requesterId: `demo-requester-${id}`,
  requesterName,
  requesterEmail: "requester@example.com",
  recipientName,
  recipientDistrict,
  recipientUpazila,
  hospitalName: "District Medical College Hospital",
  fullAddress: `${recipientUpazila}, ${recipientDistrict}`,
  bloodGroup,
  donationDate,
  donationTime,
  requestMessage: "Blood is urgently needed for a patient. Please help if you are a matching donor.",
  status: "pending",
  createdAt: "2026-12-20T08:30:00.000Z",
});

/** The nine cards shown on the first page of the reference design. */
const FEATURED: DonationRequest[] = [
  make("demo-1", "Rahim Uddin", "Ramna", "Dhaka", "O-", "2026-12-22", "10:30 AM", "Karim Uddin"),
  make("demo-2", "Sumaiya Akter", "Chawkbazar", "Chattogram", "B+", "2026-12-22", "02:00 PM", "Salma Begum"),
  make("demo-3", "Tanvir Hasan", "Boalia", "Rajshahi", "A+", "2026-12-23", "09:00 AM", "Habibur Rahman"),
  make("demo-4", "Farzana Islam", "Kotwali", "Sylhet", "AB+", "2026-12-23", "11:15 AM", "Nasir Ahmed"),
  make("demo-5", "Mahmudul Karim", "Sadar", "Khulna", "O+", "2026-12-24", "04:30 PM", "Jamal Hossain"),
  make("demo-6", "Nusrat Jahan", "Kotwali", "Cumilla", "A-", "2026-12-24", "08:00 AM", "Rashidul Islam"),
  make("demo-7", "Imran Hossain", "Sadar", "Rangpur", "B-", "2026-12-25", "12:00 PM", "Abdul Karim"),
  make("demo-8", "Shirin Sultana", "Sadar", "Barishal", "O+", "2026-12-26", "10:00 AM", "Mizanur Rahman"),
  make("demo-9", "Arif Chowdhury", "Sadar", "Mymensingh", "AB-", "2026-12-26", "03:45 PM", "Tariq Ahmed"),
];

/** Additional pending requests so the paginated view has four pages. */
const EXTRA: [string, string, string, DonationRequest["bloodGroup"], string, string][] = [
  ["Kamrul Hasan", "Mirpur", "Dhaka", "A+", "2026-12-27", "10:15 AM"],
  ["Sadia Afrin", "Uttara", "Dhaka", "B-", "2026-12-27", "11:45 AM"],
  ["Jamil Hossain", "Dhanmondi", "Dhaka", "O+", "2026-12-27", "01:30 PM"],
  ["Ayesha Rahman", "Kotwali", "Chattogram", "AB+", "2026-12-27", "03:10 PM"],
  ["Rakibul Hasan", "Boalia", "Rajshahi", "A-", "2026-12-28", "09:20 AM"],
  ["Marina Sultana", "Sadar", "Khulna", "B+", "2026-12-28", "10:40 AM"],
  ["Sabbir Hossain", "Sylhet Sadar", "Sylhet", "O-", "2026-12-28", "12:15 PM"],
  ["Nigar Sultana", "Sadar", "Barishal", "A+", "2026-12-28", "02:45 PM"],
  ["Tahsin Ahmed", "Sadar", "Cumilla", "O+", "2026-12-29", "08:30 AM"],
  ["Fahima Begum", "Ramna", "Dhaka", "AB-", "2026-12-29", "09:50 AM"],
  ["Nasir Uddin", "Kotwali", "Dhaka", "B+", "2026-12-29", "11:05 AM"],
  ["Sumaiya Akter", "Uttara", "Dhaka", "A-", "2026-12-29", "01:20 PM"],
  ["Rahim Khan", "Sadar", "Rangpur", "O+", "2026-12-30", "10:00 AM"],
  ["Jannatul Ferdous", "Sadar", "Mymensingh", "A+", "2026-12-30", "11:30 AM"],
  ["Arifur Rahman", "Kotwali", "Sylhet", "B-", "2026-12-30", "03:00 PM"],
  ["Shakil Ahmed", "Boalia", "Rajshahi", "AB+", "2026-12-31", "09:15 AM"],
  ["Rownak Jahan", "Sadar", "Khulna", "O-", "2026-12-31", "10:45 AM"],
  ["Mehedi Hasan", "Chawkbazar", "Chattogram", "A-", "2026-12-31", "12:30 PM"],
  ["Tasnim Ahmed", "Sadar", "Barishal", "B+", "2026-12-31", "02:15 PM"],
  ["Imran Khan", "Kotwali", "Cumilla", "O+", "2027-01-01", "08:45 AM"],
  ["Sultana Razia", "Mirpur", "Dhaka", "AB-", "2027-01-01", "10:20 AM"],
  ["Abdullah Al Mamun", "Sadar", "Rangpur", "A+", "2027-01-01", "11:50 AM"],
  ["Nusrat Jahan", "Sadar", "Mymensingh", "B-", "2027-01-02", "09:05 AM"],
  ["Farzana Akter", "Sylhet Sadar", "Sylhet", "O+", "2027-01-02", "10:35 AM"],
  ["Tanvir Rahman", "Sadar", "Khulna", "AB+", "2027-01-02", "01:40 PM"],
  ["Shirin Akter", "Kotwali", "Chattogram", "A-", "2027-01-03", "11:10 AM"],
  ["Mahmud Hasan", "Ramna", "Dhaka", "O-", "2027-01-03", "03:25 PM"],
];

export const DEMO_REQUESTS: DonationRequest[] = [
  ...FEATURED,
  ...EXTRA.map(([name, upazila, district, group, date, time], i) =>
    make(`demo-${i + 10}`, name, upazila, district, group, date, time, "Community member")
  ),
];

const DEMO_STORAGE_KEY = "bb_demo_donations";

type DemoPatch = Pick<DonationRequest, "status" | "donorId" | "donorName" | "donorEmail">;

function readDemoPatches(): Record<string, DemoPatch> {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(DEMO_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, DemoPatch>) : {};
  } catch {
    return {};
  }
}

export function getDemoRequest(id: string): DonationRequest | null {
  const base = DEMO_REQUESTS.find((r) => r.id === id);
  if (!base) return null;
  const patch = readDemoPatches()[id];
  return patch ? { ...base, ...patch } : base;
}

export function getDemoRequests(): DonationRequest[] {
  const patches = readDemoPatches();
  return DEMO_REQUESTS.map((r) => (patches[r.id] ? { ...r, ...patches[r.id] } : r));
}

export function saveDemoDonation(
  id: string,
  donor: { id: string; name: string; email: string }
): DonationRequest | null {
  const base = DEMO_REQUESTS.find((r) => r.id === id);
  if (!base) return null;
  const patches = readDemoPatches();
  patches[id] = {
    status: "inprogress",
    donorId: donor.id,
    donorName: donor.name,
    donorEmail: donor.email,
  };
  try {
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(patches));
  } catch {
    /* ignore storage quota errors */
  }
  return { ...base, ...patches[id] };
}
