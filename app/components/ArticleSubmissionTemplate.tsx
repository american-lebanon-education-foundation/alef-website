import * as React from 'react';

interface ArticleSubmissionTemplateProps {
    name: string;
    email: string;
    title: string;
    excerpt: string;
    content: string;
    showAuthorName?: boolean;
    hasFeaturedImage?: boolean;
}

function renderLinesWithBreaks(text: string): React.ReactNode[] {
    const lines = text.split(/\r?\n/);
    const nodes: React.ReactNode[] = [];
    lines.forEach((line, idx) => {
        if (idx > 0) {
            nodes.push(<br key={`br-${idx}`} />);
        }
        nodes.push(line);
    });
    return nodes;
}

function formatArticleContent(content: string): React.ReactNode[] {
    const blocks = content
        .trim()
        .split(/\r?\n\s*\r?\n/)
        .filter((block) => block.trim().length > 0);

    return blocks.map((block, index) => {
        const trimmed = block.trim();
        const lines = trimmed.split(/\r?\n/);

        // Bullet list block
        if (lines.every((line) => /^\s*[-*•]\s+/.test(line))) {
            return (
                <ul key={index} style={{ margin: '0 0 16px 0', paddingLeft: '24px' }}>
                    {lines.map((line, liIdx) => (
                        <li key={liIdx} style={{ marginBottom: '6px' }}>
                            {line.replace(/^\s*[-*•]\s+/, '')}
                        </li>
                    ))}
                </ul>
            );
        }

        // Heading block
        if (lines.length === 1 && /^#{1,3}\s+/.test(trimmed)) {
            const headingText = trimmed.replace(/^#{1,3}\s+/, '');
            return (
                <h3 key={index} style={{ margin: '20px 0 10px 0', color: '#141414', fontSize: '18px' }}>
                    {headingText}
                </h3>
            );
        }

        // Standard paragraph with single-newline <br />
        return (
            <p key={index} style={{ margin: '0 0 16px 0', lineHeight: '1.6' }}>
                {renderLinesWithBreaks(trimmed)}
            </p>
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
    hasFeaturedImage = false,
}) => (
    <div style={{ fontFamily: 'sans-serif', lineHeight: '1.6', color: '#333', maxWidth: '680px' }}>
        <h1 style={{ color: '#d32f2f' }}>New Article Submission</h1>
        <p><strong>From:</strong> {name} ({email})</p>
        <p><strong>Author Attribution:</strong> {showAuthorName ? 'Show name on website' : 'Anonymous / Hide name'}</p>
        <hr />
        <h2>{title}</h2>
        {hasFeaturedImage && (
            <div style={{ margin: '16px 0' }}>
                <img
                    src="cid:featured-image"
                    alt="Featured Image"
                    style={{ maxWidth: '100%', height: 'auto', borderRadius: '6px', display: 'block' }}
                />
            </div>
        )}
        <p><strong>Excerpt:</strong></p>
        <p style={{ fontStyle: 'italic', color: '#666' }}>{excerpt}</p>
        <p><strong>Content:</strong></p>
        <div>{formatArticleContent(content)}</div>
    </div>
);
