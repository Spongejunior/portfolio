const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

const shortMonthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatMonth = (iso: string) => monthYear.format(new Date(iso));

export const formatRange = (start: string, end: string | null) =>
  `${shortMonthYear.format(new Date(start))} – ${end ? shortMonthYear.format(new Date(end)) : 'Present'}`;

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;
/** Opens a WhatsApp chat with the owner, with an optional message already typed for the visitor. */
export const whatsappHref = (phone: string, message?: string) =>
  `https://wa.me/${phone.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName;

/** Where "Contact me" leads: a WhatsApp chat when a number is set, otherwise the contact section. */
export const contactHref = (profile: { whatsapp: string | null; fullName: string }) =>
  profile.whatsapp
    ? whatsappHref(profile.whatsapp, `Hello ${firstName(profile.fullName)}, I saw your portfolio and would like to talk.`)
    : '/#contact';
