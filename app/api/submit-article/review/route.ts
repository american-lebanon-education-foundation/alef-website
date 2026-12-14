import { revalidatePath, revalidateTag } from 'next/cache';
import { blogTagRevalidateProfile, publishedBlogPaths, publishedBlogTags } from '@/lib/blogCache';
import { reviewGet, reviewPost } from '@/lib/articleReview';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function revalidatePublishedArticle(slug: string) {
    for (const path of publishedBlogPaths(slug)) {
        revalidatePath(path);
        revalidatePath(path, 'page');
    }
    for (const tag of publishedBlogTags(slug)) {
        revalidateTag(tag, blogTagRevalidateProfile() as unknown as string);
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
