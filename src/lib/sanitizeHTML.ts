import DOMPurify from 'isomorphic-dompurify';

const SANITIZE_CONFIG = {
  ALLOWED_TAGS: ['p', 'br', 'div', 'span', 'b', 'strong', 'i', 'em', 'u', 'mark',
                 'ul', 'ol', 'li', 'a', 'h1', 'h2', 'h3', 'blockquote', 'img'],
  ALLOWED_ATTR: ['href', 'target', 'rel', 'style', 'class', 'src', 'alt'],
  ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|#)/i,
};

export const sanitizeHTML = (html: string): string => {
  return DOMPurify.sanitize(html ?? '', SANITIZE_CONFIG) as string;
};
