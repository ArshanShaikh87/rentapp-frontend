export const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

export const formatDate = (value) =>
  value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";

export const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });