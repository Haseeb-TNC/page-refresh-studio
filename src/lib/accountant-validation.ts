// An invitation needs the accountant's name and an email address we can send to.
export function validAccountantInvite({ name, email }: { name: string; email: string }) {
  return name.trim().length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
