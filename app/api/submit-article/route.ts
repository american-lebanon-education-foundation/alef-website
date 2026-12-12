import { NextResponse } from 'next/server';
import { Resend, type Attachment } from 'resend';
import { render } from '@react-email/render';
import { ArticleSubmissionTemplate } from '@/app/components/ArticleSubmissionTemplate';
import {
    FEATURED_IMAGE_CONTENT_ID,
    buildArticleSubmissionText,
    buildSubmissionImageAttachment,
    normalizeNewlines,
    parseArticleBlocks,
    singleLine,
    type SubmissionImageInput,
} from '@/lib/articleSubmissionFormat';
import { approvalSecret } from '@/lib/articleApprovalToken';
import { buildReviewLinks } from '@/lib/articleReview';
import { describeDraftResult, saveArticleDraft } from '@/lib/articleSanityDraft';
import {
    excerptNotice,
    failedTranslationResult,
    prepareTranslatedArticle,
    TARGET_LOCALES,
    type ArticleTranslationResult,
    type ExcerptSource,
    type TargetLocale,
} from '@/lib/articleTranslation';
import {
    DRAFT_LOCALE_LABELS,
    type DraftLocale,
    buildDraftPreviewUrl,
    draftPreviewConfigured,
    resolveSiteBaseUrl,
} from '@/lib/draftPreview';
import * as React from 'react';

export const maxDuration = 60;

const resend = new Resend(process.env.RESEND_API_KEY);

function formString(value: FormDataEntryValue | null): string {
    return typeof value === 'string' ? value : '';
}

function previewLinks(slug: string, translated: readonly TargetLocale[]): { label: string; url: string }[] {
    const siteBaseUrl = resolveSiteBaseUrl(process.env);
    const secret = process.env.DRAFT_PREVIEW_SECRET ?? '';
    if (!siteBaseUrl || !draftPreviewConfigured(secret, process.env.SANITY_API_READ_TOKEN)) {
        return [];
    }
    const locales: DraftLocale[] = ['en', ...translated];
    return locales.flatMap((locale) => {
        const url = buildDraftPreviewUrl({ siteBaseUrl, secret, slug, locale });
        if (!url) return [];
        return [{ label: DRAFT_LOCALE_LABELS[locale], url }];
    });
}

export async function POST(req: Request) {
    try {
        const formData = await req.formData();

        const title = formString(formData.get('title'));
        const excerpt = formString(formData.get('excerpt'));
        const content = formString(formData.get('content'));
        const name = formString(formData.get('name'));
        const email = formString(formData.get('email'));
        const showAuthorName = formData.get('showAuthorName') === 'true';
        const image = formData.get('image');

        const clientEmail = process.env.CLIENT_EMAIL;
        const fromEmail = process.env.RESEND_FROM_EMAIL;

        if (!process.env.RESEND_API_KEY || !clientEmail || !fromEmail) {
            console.error('RESEND_API_KEY, CLIENT_EMAIL, or RESEND_FROM_EMAIL is not set');
            return NextResponse.json({ error: 'Email service not fully configured' }, { status: 500 });
        }

        const attachments: Attachment[] = [];
        let featuredImageCid: string | undefined;
        let imageFile: SubmissionImageInput | null = null;

        if (image instanceof File && image.size > 0) {
            const bytes = Buffer.from(await image.arrayBuffer());
            imageFile = { name: image.name, type: image.type, bytes };
            const attachment = buildSubmissionImageAttachment(imageFile);
            if (attachment) {
                attachments.push(attachment);
                if (attachment.contentId) {
                    featuredImageCid = attachment.contentId;
                }
            }
        }

        const titleLine = singleLine(title);
        const excerptText = normalizeNewlines(excerpt).trim();
        const blocks = parseArticleBlocks(content);

        let prepared: {
            excerpt: string;
            excerptSource: ExcerptSource;
            translation: ArticleTranslationResult;
        } = {
            excerpt: excerptText,
            excerptSource: 'submitted',
            translation: failedTranslationResult(),
        };
        try {
            prepared = await prepareTranslatedArticle({
                title: titleLine,
                excerpt: excerptText,
                blocks,
            });
        } catch (error) {
            console.error('Article translation failed:', error instanceof Error ? error.message : error);
        }
        const translation = prepared.translation;
        const summaryNotice = excerptNotice(prepared.excerptSource);

        const translatedLocales = TARGET_LOCALES.filter((locale) => translation.locales[locale]);
        let draftNotice = describeDraftResult({ created: false }, false);
        let links: { label: string; url: string }[] = [];
        let reviewActions: ReturnType<typeof buildReviewLinks> = null;
        try {
            const draft = await saveArticleDraft({
                title: titleLine,
                excerpt: prepared.excerpt,
                blocks,
                translations: translation.locales,
                showAuthorName,
                image: imageFile,
            });
            if (draft.created && draft.slug) {
                links = previewLinks(draft.slug, translatedLocales);
            }
            draftNotice = describeDraftResult(draft, links.length > 0);
            const secret = approvalSecret(process.env);
            const siteBaseUrl = resolveSiteBaseUrl(process.env);
            if (draft.created && draft.id && draft.slug && secret && siteBaseUrl && process.env.SANITY_API_WRITE_TOKEN?.trim()) {
                reviewActions = buildReviewLinks({
                    siteBaseUrl,
                    secret,
                    draftId: draft.id,
                    slug: draft.slug,
                    previewUrl: links.find((link) => link.label === 'English')?.url,
                });
            }
        } catch (error) {
            console.error('Article draft creation failed:', error instanceof Error ? error.message : error);
        }

        const emailHtml = await render(
            React.createElement(ArticleSubmissionTemplate, {
                name,
                email,
                title,
                excerpt: prepared.excerpt,
                content,
                showAuthorName,
                featuredImageCid,
                translationNotice: translation.notice,
                excerptNotice: summaryNotice,
                draftNotice,
                draftPreviewLinks: links,
                reviewActions: reviewActions ?? undefined,
            })
        );

        const text = buildArticleSubmissionText({
            name,
            email,
            title,
            excerpt: prepared.excerpt,
            content,
            showAuthorName,
            hasFeaturedImage: featuredImageCid === FEATURED_IMAGE_CONTENT_ID,
            translationNotice: translation.notice,
            excerptNotice: summaryNotice,
            draftNotice,
            draftPreviewLinks: links,
            reviewNote: reviewActions?.note,
            previewUrl: reviewActions?.previewUrl,
            approveUrl: reviewActions?.approveUrl,
            rejectUrl: reviewActions?.rejectUrl,
        });

        const recipients = clientEmail.split(',').map(e => e.trim()).filter(Boolean);
        const replyTo = singleLine(email);

        const data = await resend.emails.send({
            from: fromEmail,
            to: recipients,
            subject: `New Article Submission: ${titleLine}`,
            ...(replyTo ? { replyTo } : {}),
            html: emailHtml,
            text,
            attachments,
        });

        if (data.error) {
            console.error('Resend error:', data.error);
            return NextResponse.json({ error: data.error.message }, { status: 400 });
        }

        return NextResponse.json({ success: true, data });

    } catch (error: unknown) {
        console.error('Submission error:', error);
        const message = error instanceof Error ? error.message : 'Internal Server Error';
        return NextResponse.json({
            error: message,
        }, { status: 500 });
    }
}
