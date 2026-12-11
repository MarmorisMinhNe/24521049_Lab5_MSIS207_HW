// Input cleaning for text that comes from an AI agent (untrusted)
export function sanitizeText(value, maxLength = 2000) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '') // control characters
    .replace(/<[^>]*>/g, '')                            // HTML tags
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

// Plain-language summary of a zod error for the agent
export function formatZodError(error) {
  return error.issues.map(i => `${i.path.join('.') || 'input'}: ${i.message}`).join('; ');
}
