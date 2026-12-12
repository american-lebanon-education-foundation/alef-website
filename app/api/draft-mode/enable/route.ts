import { draftMode } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { articlePath, draftPreviewConfigured, isSafeSlug, parseDraftLocale, secretsMatch } from '@/lib/draftPreview';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const previewSecret = process.env.DRAFT_PREVIEW_SECRET?.trim() ?? '';
    const readToken = process.env.SANITY_API_READ_TOKEN;
    if (!draftPreviewConfigured(previewSecret, readToken)) {
        return NextResponse.json({ error: 'Draft preview is not configured' }, { status: 503 });
    }

    const providedSecret = request.nextUrl.searchParams.get('secret') ?? '';
    if (!secretsMatch(providedSecret, previewSecret)) {
        return NextResponse.json({ error: 'Invalid preview secret' }, { status: 401 });
    }

    const slug = request.nextUrl.searchParams.get('slug') ?? '';
    if (!isSafeSlug(slug)) {
        return NextResponse.json({ error: 'Invalid slug' }, { status: 400 });
    }

    const locale = parseDraftLocale(request.nextUrl.searchParams.get('locale'));
    if (!locale) {
        return NextResponse.json({ error: 'Invalid locale' }, { status: 400 });
    }

    const draft = await draftMode();
    draft.enable();

    const destination = new URL(articlePath(locale, slug), request.url);
    const response = NextResponse.redirect(destination);
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
}
