import { draftMode } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { safeRelativeRedirect } from '@/lib/draftPreview';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const draft = await draftMode();
    draft.disable();

    const destination = new URL(
        safeRelativeRedirect(request.nextUrl.searchParams.get('redirect')),
        request.url,
    );
    const response = NextResponse.redirect(destination);
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
}
