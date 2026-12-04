import React from 'react';
import { MessageCircle, MessageSquareText } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';
import { callHref, isExternalHref, messageHref } from '../lib/contact';

/** Background and text classes for the page's message channel (WhatsApp or text). */
export const MESSAGE_BUTTON_CLASS =
  BUSINESS_CONFIG.channel === 'whatsapp'
    ? 'bg-whatsapp hover:bg-whatsapp-dark text-navy-ink'
    : 'bg-aqua hover:bg-aqua-soft text-navy-ink';

export const CHANNEL_TEXT = CONTENT.channel[BUSINESS_CONFIG.channel];

export const ChannelIcon: React.FC<{ className?: string }> = ({ className }) =>
  BUSINESS_CONFIG.channel === 'whatsapp' ? (
    <MessageCircle className={className} aria-hidden="true" />
  ) : (
    <MessageSquareText className={className} aria-hidden="true" />
  );

interface LinkProps {
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}

/** Opens WhatsApp (when the listing shows it) or a text message, prefilled with `text`. */
export const MessageLink: React.FC<LinkProps & { text?: string }> = ({ text, className, children, ariaLabel }) => {
  const href = messageHref(BUSINESS_CONFIG, text ?? t(CONTENT.channel.defaultMessage));
  const external = isExternalHref(href);
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
};

export const CallLink: React.FC<LinkProps> = ({ className, children, ariaLabel }) => (
  <a href={callHref(BUSINESS_CONFIG)} className={className} aria-label={ariaLabel}>
    {children}
  </a>
);
