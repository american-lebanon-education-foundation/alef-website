import { Resend } from 'resend';
import { handleArticleSubmission, type OutboundArticleEmail } from '@/lib/articleSubmitHandler';

export const maxDuration = 300;

async function sendEmail(message: OutboundArticleEmail): Promise<{ ok: boolean }> {
    const key = process.env.RESEND_API_KEY?.trim();
    if (!key) return { ok: false };
    const resend = new Resend(key);
    const result = await resend.emails.send({
        from: message.from,
        to: message.to,
        subject: message.subject,
        ...(message.replyTo ? { replyTo: message.replyTo } : {}),
        html: message.html,
        text: message.text,
        attachments: message.attachments,
    });
    if (result.error) {
        console.error('Resend error:', result.error.message);
        return { ok: false };
    }
    return { ok: true };
}

export async function POST(req: Request) {
    return handleArticleSubmission(req, {
        env: process.env,
        send: sendEmail,
    });
}
