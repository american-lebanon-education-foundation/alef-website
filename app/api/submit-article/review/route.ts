import { revalidatePath, revalidateTag } from 'next/cache';
import { publishedBlogPaths, publishedBlogTags } from '@/lib/blogCache';
import { reviewGet, reviewPost } from '@/lib/articleReview';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function revalidatePublishedArticle(slug: string) {
    for (const path of publishedBlogPaths(slug)) revalidatePath(path);
    for (const tag of publishedBlogTags(slug)) revalidateTag(tag, { expire: 0 });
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
