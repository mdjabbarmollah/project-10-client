import { DEMO_FUNDINGS, DEMO_REQUESTS, DEMO_USERS } from "./demo-data";
import { DonationRequest, Funding, User } from "./types";

const KEYS = {
  users: "bb_users",
  requests: "bb_requests",
  fundings: "bb_fundings",
  session: "bb_session",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const store = {
  getUsers: () => read<User[]>(KEYS.users, DEMO_USERS),
  setUsers: (v: User[]) => write(KEYS.users, v),
  getRequests: () => read<DonationRequest[]>(KEYS.requests, DEMO_REQUESTS),
  setRequests: (v: DonationRequest[]) => write(KEYS.requests, v),
  getFundings: () => read<Funding[]>(KEYS.fundings, DEMO_FUNDINGS),
  setFundings: (v: Funding[]) => write(KEYS.fundings, v),
  getSession: () => read<string | null>(KEYS.session, null),
  setSession: (id: string | null) => write(KEYS.session, id),
  reset: () => {
    store.setUsers(DEMO_USERS);
    store.setRequests(DEMO_REQUESTS);
    store.setFundings(DEMO_FUNDINGS);
    store.setSession(null);
  },
};
