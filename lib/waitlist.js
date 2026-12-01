export const validEmail = (value) =>
  typeof value === "string" &&
  value.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export const messages = {
  invalid: "Enter a valid email, like maya@example.com.",
  failed:
    "Something went wrong, so you're not on the list yet. Please try again.",
  subscribed:
    "You're on the list. We'll email you when your beta spot is ready.",
  pending: "Almost there. Check your inbox to confirm your spot.",
};
