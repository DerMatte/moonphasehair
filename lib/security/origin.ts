const HOST_HEADER_RE =
	/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*(?::\d{1,5})?$/i;

function getAllowedHosts(requestUrl: URL): Set<string> {
	const allowed = new Set<string>([requestUrl.host.toLowerCase()]);

	const envCandidates = [
		process.env.NEXT_PUBLIC_SITE_URL,
		process.env.VERCEL_PROJECT_PRODUCTION_URL
			? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
			: undefined,
		process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
	];

	for (const candidate of envCandidates) {
		if (!candidate) continue;
		try {
			allowed.add(new URL(candidate).host.toLowerCase());
		} catch {
			// Ignore malformed environment values
		}
	}

	return allowed;
}

export function resolveSafeOrigin(request: Request): string {
	const url = new URL(request.url);
	if (process.env.NODE_ENV === "development") {
		return url.origin;
	}

	const forwardedHost = request.headers.get("x-forwarded-host")?.trim();
	if (!forwardedHost || !HOST_HEADER_RE.test(forwardedHost)) {
		return url.origin;
	}

	const allowedHosts = getAllowedHosts(url);
	if (!allowedHosts.has(forwardedHost.toLowerCase())) {
		return url.origin;
	}

	const rawProto = request.headers.get("x-forwarded-proto")?.trim();
	const protocol =
		rawProto === "http" || rawProto === "https"
			? rawProto
			: url.protocol.replace(":", "");

	return `${protocol}://${forwardedHost}`;
}
