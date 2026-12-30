const MAX_ENDPOINT_LENGTH = 2048;

const DISALLOWED_HOST_SUFFIXES = [
	".localhost",
	".local",
	".internal",
	".arpa",
	".lan",
	".corp",
	".intranet",
];

const IPV4_LITERAL_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const NUMERIC_HOST_RE = /^(?:0x[0-9a-f]+|\d+)$/i;

export function isValidPushEndpoint(endpoint: unknown): endpoint is string {
	if (
		typeof endpoint !== "string" ||
		endpoint.length === 0 ||
		endpoint.length > MAX_ENDPOINT_LENGTH
	) {
		return false;
	}

	let parsed: URL;
	try {
		parsed = new URL(endpoint);
	} catch {
		return false;
	}

	if (parsed.protocol !== "https:") {
		return false;
	}

	if (parsed.username || parsed.password || parsed.port !== "") {
		return false;
	}

	const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
	if (
		!hostname?.includes(".") ||
		hostname.includes(":") ||
		hostname.includes("[") ||
		IPV4_LITERAL_RE.test(hostname) ||
		NUMERIC_HOST_RE.test(hostname)
	) {
		return false;
	}

	if (DISALLOWED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) {
		return false;
	}

	return true;
}
