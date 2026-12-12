import { revalidatePath } from 'next/cache';
import { reviewGet, reviewPost } from '@/lib/articleReview';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const LOCALES = ['en', 'ar', 'es', 'fr'] as const;

function revalidatePublishedArticle(slug: string) {
    for (const locale of LOCALES) {
        const prefix = locale === 'en' ? '' : `/${locale}`;
        revalidatePath(`${prefix}/blogs-and-articles`);
        revalidatePath(`${prefix}/blogs-and-articles/${slug}`);
    }
}

export async function GET(request: Request) {
    return reviewGet(request, {
        env: process.env,
        revalidate: revalidatePublishedArticle,
    });
}

export async function POST(request: Request) {
    return reviewPost(request, {
        env: process.env,
        revalidate: revalidatePublishedArticle,
    });
}
