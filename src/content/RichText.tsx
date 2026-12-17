import DOMPurify from 'dompurify';

// The server already cleans rich text with an allow-list before storing it. This second pass,
// with the same allow-list, means a bug or bypass on the server still can't run script here.
const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'a', 'hr', 'img'];
const ALLOWED_ATTR = ['href', 'target', 'rel', 'src', 'alt', 'width', 'height'];
const ALLOWED_URI_REGEXP = /^(?:https:|mailto:|tel:|\/(?!\/))/i;

let hooked = false;
const ensureHooks = () => {
  if (hooked) return;
  hooked = true;
  // Links that open a new tab can't reach back into this page.
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer nofollow');
    }
  });
};

const cleanHtml = (html: string) => {
  ensureHooks();
  return DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR, ALLOWED_URI_REGEXP });
};

/** The only place the storefront renders HTML from the content manager. */
export function RichText({ html, className = '' }: { html: string; className?: string }) {
  return <div className={`rich-text ${className}`} dangerouslySetInnerHTML={{ __html: cleanHtml(html) }} />;
}
