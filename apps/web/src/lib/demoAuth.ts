const KEY = "demo-account";
const DEFAULT = {
  name: "Admin HIMATIF",
  bio: "",
  email: "admin@himatif.test",
  password: "himatif123",
};

export type Account = typeof DEFAULT;

export function getAccount(): Account {
  return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
}

export function saveAccount(account: Account) {
  localStorage.setItem(KEY, JSON.stringify(account));
}