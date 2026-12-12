import * as React from 'react';
import {
    ArticleBlock,
    parseArticleBlocks,
} from '@/lib/articleSubmissionFormat';

interface DraftPreviewLink {
    label: string;
    url: string;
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
    draftNotice?: string;
    draftPreviewLinks?: DraftPreviewLink[];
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
    draftNotice,
    draftPreviewLinks = [],
}) => {
    const excerptBlocks = parseArticleBlocks(excerpt);
    const contentBlocks = parseArticleBlocks(content);
    const imageAlt = title.replace(/[\r\n]+/g, ' ').trim() || 'Featured image';
    const previewLinks = draftPreviewLinks.filter((link) => isHttpUrl(link.url));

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
                                {draftNotice ? (
                                    <tr>
                                        <td style={textCell('#333333')}>
                                            <p style={{ margin: '0', padding: '0', fontFamily: font, fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
                                                {draftNotice}
                                            </p>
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
