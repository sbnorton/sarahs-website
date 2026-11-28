import { Mailbox, createMimeMessage } from 'mimetext';

export const MAX_MESSAGE_LENGTH = 2000;

export interface ContactInput {
	name: string;
	email: string;
	message: string;
	website: string;
	turnstileToken: string;
}

export type ContactValidation = { valid: true; value: ContactInput } | { valid: false; error: string };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseContactInput(body: unknown): ContactValidation {
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return { valid: false, error: 'Request must contain a JSON object' };
	}

	const input = body as Record<string, unknown>;
	const fields = ['name', 'email', 'message', 'website', 'turnstileToken'] as const;
	if (fields.some((field) => typeof input[field] !== 'string')) {
		return { valid: false, error: 'Name, email, message, and spam protection are required' };
	}

	const strings = input as Record<(typeof fields)[number], string>;
	const value: ContactInput = {
		name: strings.name.trim(),
		email: strings.email.trim(),
		message: strings.message.trim(),
		website: strings.website.trim(),
		turnstileToken: strings.turnstileToken.trim(),
	};

	if (value.website) return { valid: true, value };
	if (!value.name || !value.email || !value.message || !value.turnstileToken) {
		return { valid: false, error: 'Name, email, message, and spam protection are required' };
	}
	if (!emailPattern.test(value.email) || value.email.length > 254) {
		return { valid: false, error: 'Please provide a valid email address' };
	}
	if (value.name.length > 100) return { valid: false, error: 'Name must be 100 characters or fewer' };
	if (value.message.length > MAX_MESSAGE_LENGTH) {
		return { valid: false, error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer` };
	}

	return { valid: true, value };
}

/** Builds the raw email sent to the site owner. Replying to it goes straight to the visitor. */
export function buildContactEmail(input: ContactInput, from: string, to: string): string {
	const message = createMimeMessage();
	message.setSender(from);
	message.setRecipient(to);
	message.setSubject(`Portfolio contact form: ${input.name}`);
	try {
		// mimetext only accepts a Mailbox object here; a plain string throws MIMETEXT_INVALID_HEADER_VALUE.
		message.setHeader('Reply-To', new Mailbox(input.email));
	} catch {
		// An address mimetext can't parse still reaches the email body below; just skip Reply-To.
	}
	message.addMessage({
		contentType: 'text/plain',
		data: `Name: ${input.name}\nEmail: ${input.email}\n\n${input.message}`,
	});
	return message.asRaw();
}
