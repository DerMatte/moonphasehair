import { NextResponse } from "next/server";
import { resolveSafeOrigin } from "@/lib/security/origin";
import { sanitizeLocalRedirect } from "@/lib/security/redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const origin = resolveSafeOrigin(request);
	const code = searchParams.get("code");
	// if "next" is in param, use it as the redirect URL
	const next = sanitizeLocalRedirect(searchParams.get("next"));

	if (code) {
		const supabase = await createClient();
		const { error } = await supabase.auth.exchangeCodeForSession(code);
		if (!error) {
			return NextResponse.redirect(new URL(next, origin));
		}
	}

	// return the user to an error page with instructions
	return NextResponse.redirect(new URL("/auth/auth-code-error", origin));
}
