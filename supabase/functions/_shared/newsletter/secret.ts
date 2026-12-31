async function hash(text: string): Promise<Uint8Array> {
	const bytes = new TextEncoder().encode(text)
	return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))
}

/** Compares in constant time, so response times reveal nothing. */
export async function isSameSecret(
	given: string,
	expected: string,
): Promise<boolean> {
	if (!expected) return false
	const [a, b] = await Promise.all([hash(given), hash(expected)])
	return a.reduce((difference, byte, i) => difference | (byte ^ b[i]), 0) === 0
}
