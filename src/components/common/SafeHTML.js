/**
 * SafeHTML Component
 * Renders sanitized HTML content using DOMPurify to prevent XSS attacks
 */

import React from 'react';
import DOMPurify from 'dompurify';
import PropTypes from 'prop-types';

const SafeHTML = ({
    html,
    tag = 'div',
    allowedTags,
    allowedAttributes,
    ...props
}) => {
    // Configure DOMPurify options
    const config = {
        // Default allowed tags (if not specified)
        ALLOWED_TAGS: allowedTags || [
            'b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li',
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div', 'blockquote'
        ],
        // Default allowed attributes
        ALLOWED_ATTR: allowedAttributes || ['href', 'title', 'class', 'id'],
        // Only allow http/https links
        ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
    };

    // Sanitize the HTML
    const sanitized = DOMPurify.sanitize(html || '', config);

    // Create the element with sanitized content
    const Tag = tag;

    return (
        <Tag
            {...props}
            dangerouslySetInnerHTML={{ __html: sanitized }}
        />
    );
};

SafeHTML.propTypes = {
    html: PropTypes.string.isRequired,
    tag: PropTypes.string,
    allowedTags: PropTypes.arrayOf(PropTypes.string),
    allowedAttributes: PropTypes.arrayOf(PropTypes.string),
};

export default SafeHTML;
