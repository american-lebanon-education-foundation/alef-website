import { NextResponse } from 'next/server';
import { Resend, type Attachment } from 'resend';
import { render } from '@react-email/render';
import { ArticleSubmissionTemplate } from '@/app/components/ArticleSubmissionTemplate';
import {
    FEATURED_IMAGE_CONTENT_ID,
    buildArticleSubmissionText,
    buildSubmissionImageAttachment,
    singleLine,
} from '@/lib/articleSubmissionFormat';
import * as React from 'react';

const resend = new Resend(process.env.RESEND_API_KEY);

function formString(value: FormDataEntryValue | null): string {
    return typeof value === 'string' ? value : '';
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

        if (image instanceof File && image.size > 0) {
            const bytes = Buffer.from(await image.arrayBuffer());
            const attachment = buildSubmissionImageAttachment({
                name: image.name,
                type: image.type,
                bytes,
            });
            if (attachment) {
                attachments.push(attachment);
                if (attachment.contentId) {
                    featuredImageCid = attachment.contentId;
                }
            }
        }

        const emailHtml = await render(
            React.createElement(ArticleSubmissionTemplate, {
                name,
                email,
                title,
                excerpt,
                content,
                showAuthorName,
                featuredImageCid,
            })
        );

        const text = buildArticleSubmissionText({
            name,
            email,
            title,
            excerpt,
            content,
            showAuthorName,
            hasFeaturedImage: featuredImageCid === FEATURED_IMAGE_CONTENT_ID,
        });

        const recipients = clientEmail.split(',').map(e => e.trim()).filter(Boolean);
        const replyTo = singleLine(email);

        const data = await resend.emails.send({
            from: fromEmail,
            to: recipients,
            subject: `New Article Submission: ${singleLine(title)}`,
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
