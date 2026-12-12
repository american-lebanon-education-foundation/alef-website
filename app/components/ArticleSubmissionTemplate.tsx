import * as React from 'react';
import {
    ArticleBlock,
    parseArticleBlocks,
} from '@/lib/articleSubmissionFormat';

interface DraftPreviewLink {
    label: string;
    url: string;
}

interface ReviewActionLinks {
    previewUrl?: string;
    approveUrl?: string;
    rejectUrl?: string;
    note?: string;
}

interface ArticleSubmissionTemplateProps {
    name: string;
    email: string;
    title: string;
    excerpt: string;
    content: string;
    showAuthorName?: boolean;
    featuredImageCid?: string;
    translationNotice?: string;
    excerptNotice?: string;
    draftNotice?: string;
    draftPreviewLinks?: DraftPreviewLink[];
    reviewActions?: ReviewActionLinks;
}

function escapeEmailHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function ActionButton({ href, label, bgcolor }: { href: string; label: string; bgcolor: string }) {
    if (!isHttpUrl(href)) return null;
    const safeHref = escapeEmailHtml(href);
    const safeLabel = escapeEmailHtml(label);
    const outlookButton = `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${safeHref}" style="height:44px;v-text-anchor:middle;width:260px;" arcsize="8%" strokecolor="${bgcolor}" fillcolor="${bgcolor}"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${safeLabel}</center></v:roundrect><![endif]--><!--[if !mso]><!--><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${bgcolor}" style="background-color:${bgcolor};border-radius:4px;padding:12px 18px;"><a href="${safeHref}" style="color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:20px;font-weight:bold;text-decoration:none;">${safeLabel}</a></td></tr></table><!--<![endif]-->`;
    return (
        <tr>
            <td style={{ padding: '0 0 12px 0' }} dangerouslySetInnerHTML={{ __html: outlookButton }} />
        </tr>
    );
}

function isHttpUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
        return false;
    }
}

const font = 'Arial, Helvetica, sans-serif';

const labelCell = {
    padding: '0 0 8px 0',
    fontFamily: font,
    fontSize: '16px',
    lineHeight: '24px',
    color: '#333333',
    fontWeight: 'bold' as const,
};

function textCell(color: string, fontStyle: 'normal' | 'italic' = 'normal') {
    return {
        padding: '0 0 16px 0',
        fontFamily: font,
        fontSize: '16px',
        lineHeight: '24px',
        color,
        fontStyle,
    };
}

function Lines({ lines }: { lines: string[] }) {
    return lines.map((line, index) => (
        <React.Fragment key={index}>
            {index > 0 ? <br /> : null}
            {line}
        </React.Fragment>
    ));
}

function ArticleBlocks({
    blocks,
    color,
    fontStyle = 'normal',
}: {
    blocks: ArticleBlock[];
    color: string;
    fontStyle?: 'normal' | 'italic';
}) {
    return blocks.map((block, index) => {
        if (block.type === 'heading') {
            const Tag = block.level === 1 ? 'h1' : block.level === 2 ? 'h2' : 'h3';
            const fontSize = block.level === 1 ? '24px' : block.level === 2 ? '20px' : '18px';
            const lineHeight = block.level === 1 ? '32px' : block.level === 2 ? '28px' : '26px';
            return (
                <tr key={index}>
                    <td style={textCell('#111111')}>
                        <Tag style={{ margin: '0', padding: '0', fontFamily: font, fontSize, lineHeight, fontWeight: 'bold', color: '#111111' }}>
                            {block.text}
                        </Tag>
                    </td>
                </tr>
            );
        }

        if (block.type === 'list') {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
                <tr key={index}>
                    <td style={textCell(color, fontStyle)}>
                        <ListTag style={{ margin: '0', padding: '0 0 0 20px' }}>
                            {block.items.map((item, itemIndex) => (
                                <li key={itemIndex} style={{ margin: '0 0 8px 0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color }}>
                                    {item}
                                </li>
                            ))}
                        </ListTag>
                    </td>
                </tr>
            );
        }

        return (
            <tr key={index}>
                <td style={textCell(color, fontStyle)}>
                    <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color, fontStyle }}>
                        <Lines lines={block.lines} />
                    </p>
                </td>
            </tr>
        );
    });
}

export const ArticleSubmissionTemplate: React.FC<Readonly<ArticleSubmissionTemplateProps>> = ({
    name,
    email,
    title,
    excerpt,
    content,
    showAuthorName = true,
    featuredImageCid,
    translationNotice,
    excerptNotice,
    draftNotice,
    draftPreviewLinks = [],
    reviewActions,
}) => {
    const excerptBlocks = parseArticleBlocks(excerpt);
    const contentBlocks = parseArticleBlocks(content);
    const imageAlt = title.replace(/[\r\n]+/g, ' ').trim() || 'Featured image';
    const previewLinks = draftPreviewLinks.filter((link) => isHttpUrl(link.url));
    const previewButtonUrl = reviewActions?.previewUrl && isHttpUrl(reviewActions.previewUrl)
        ? reviewActions.previewUrl
        : previewLinks[0]?.url;

    return (
        <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
                <tr>
                    <td align="center">
                        <table role="presentation" width="600" cellPadding={0} cellSpacing={0} border={0} style={{ width: '100%', maxWidth: '600px', borderCollapse: 'collapse' }}>
                            <tbody>
                                <tr>
                                    <td style={{ padding: '0 0 16px 0', fontFamily: font }}>
                                        <h1 style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '28px', lineHeight: '34px', color: '#d32f2f' }}>
                                            New Article Submission
                                        </h1>
                                    </td>
                                </tr>
                                <tr>
                                    <td style={textCell('#333333')}>
                                        <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
                                            <strong>From:</strong> {name} ({email})
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style={textCell('#333333')}>
                                        <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
                                            <strong>Author Attribution:</strong> {showAuthorName ? 'Show name on website' : 'Anonymous / Hide name'}
                                        </p>
                                    </td>
                                </tr>
                                {translationNotice ? (
                                    <tr>
                                        <td
                                            {...({
                                                bgcolor: '#fff8e1',
                                                style: { padding: '12px 16px', backgroundColor: '#fff8e1', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' },
                                            } as React.TdHTMLAttributes<HTMLTableDataCellElement>)}
                                        >
                                            <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
                                                {translationNotice}
                                            </p>
                                        </td>
                                    </tr>
                                ) : null}
                                {excerptNotice ? (
                                    <tr>
                                        <td style={textCell('#333333')}>
                                            <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
                                                {excerptNotice}
                                            </p>
                                        </td>
                                    </tr>
                                ) : null}
                                {draftNotice ? (
                                    <tr>
                                        <td style={textCell('#333333')}>
                                            <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
                                                {draftNotice}
                                            </p>
                                        </td>
                                    </tr>
                                ) : null}
                                {reviewActions?.note ? (
                                    <tr>
                                        <td style={textCell('#333333')}>
                                            <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
                                                {reviewActions.note}
                                            </p>
                                        </td>
                                    </tr>
                                ) : null}
                                {previewButtonUrl || reviewActions?.approveUrl || reviewActions?.rejectUrl ? (
                                    <tr>
                                        <td style={{ padding: '0 0 4px 0' }}>
                                            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0}>
                                                <tbody>
                                                    {previewButtonUrl ? <ActionButton href={previewButtonUrl} label="Preview Draft" bgcolor="#333333" /> : null}
                                                    {reviewActions?.approveUrl ? <ActionButton href={reviewActions.approveUrl} label="Approve & Publish" bgcolor="#1b5e20" /> : null}
                                                    {reviewActions?.rejectUrl ? <ActionButton href={reviewActions.rejectUrl} label="Reject Submission" bgcolor="#d32f2f" /> : null}
                                                </tbody>
                                            </table>
                                        </td>
                                    </tr>
                                ) : null}
                                {previewLinks.length > 0 ? (
                                    <tr>
                                        <td style={textCell('#333333')}>
                                            <p style={{ margin: '0 0 8px 0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
                                                Open the unpublished draft:
                                            </p>
                                            {previewLinks.map((link) => (
                                                <p key={link.label} style={{ margin: '0 0 8px 0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px' }}>
                                                    <a href={link.url} style={{ color: '#d32f2f', fontFamily: font, fontSize: '16px', lineHeight: '24px', textDecoration: 'underline' }}>
                                                        {link.label}
                                                    </a>
                                                </p>
                                            ))}
                                        </td>
                                    </tr>
                                ) : null}
                                <tr>
                                    <td style={{ padding: '0 0 16px 0', borderTop: '1px solid #dddddd', fontSize: '0', lineHeight: '0' }}>
                                        &nbsp;
                                    </td>
                                </tr>
                                <tr>
                                    <td style={{ padding: '0 0 16px 0' }}>
                                        <h2 style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '22px', lineHeight: '28px', color: '#111111' }}>
                                            {title}
                                        </h2>
                                    </td>
                                </tr>
                                {featuredImageCid ? (
                                    <tr>
                                        <td style={{ padding: '0 0 16px 0' }}>
                                            {/* Email clients load this through a cid attachment, so next/image does not apply. */}
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                {...({
                                                    src: `cid:${featuredImageCid}`,
                                                    width: 600,
                                                    border: 0,
                                                    style: { display: 'block', width: '100%', maxWidth: '600px', height: 'auto', border: '0', outline: 'none', textDecoration: 'none' },
                                                } as React.ImgHTMLAttributes<HTMLImageElement>)}
                                                alt={imageAlt}
                                            />
                                        </td>
                                    </tr>
                                ) : null}
                                <tr>
                                    <td style={labelCell}>
                                        <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333', fontWeight: 'bold' }}>
                                            Excerpt:
                                        </p>
                                    </td>
                                </tr>
                                <ArticleBlocks blocks={excerptBlocks} color="#666666" fontStyle="italic" />
                                <tr>
                                    <td style={labelCell}>
                                        <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333', fontWeight: 'bold' }}>
                                            Content:
                                        </p>
                                    </td>
                                </tr>
                                <ArticleBlocks blocks={contentBlocks} color="#333333" />
                            </tbody>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>
    );
};
