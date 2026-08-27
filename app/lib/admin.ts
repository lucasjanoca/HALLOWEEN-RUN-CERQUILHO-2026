import { env } from 'cloudflare:workers';
import { getChatGPTUser, requireChatGPTUser } from '../chatgpt-auth';

function getAllowedAdminEmails() {
  return [env.ADMIN_EMAIL, env.ADMIN_FALLBACK_EMAIL]
    .map((email) => (email ?? '').trim().toLowerCase())
    .filter(Boolean);
}

export async function requireAdmin(returnTo = '/admin') {
  const user = await requireChatGPTUser(returnTo);
  const adminEmails = getAllowedAdminEmails();
  return {
    user,
    configured: Boolean(adminEmails.length),
    authorized: adminEmails.includes(user.email.toLowerCase()),
  };
}

export async function getApiAdmin() {
  const user = await getChatGPTUser();
  const adminEmails = getAllowedAdminEmails();
  return {
    user,
    configured: Boolean(adminEmails.length),
    authorized: Boolean(user && adminEmails.includes(user.email.toLowerCase())),
  };
}
