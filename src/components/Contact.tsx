import React, { useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CONTACT } from '@/data/portfolio';
import { humanPass } from '@/lib/turnstile';

const contactInfo = [
  {
    label: 'Email',
    value: 'mail.serajansari@gmail.com',
    href: 'mailto:mail.serajansari@gmail.com',
    copy: 'email',
  },
  {
    label: 'Phone',
    value: '+91- 9628104350',
    href: 'tel:+919628104350',
    copy: 'phone number',
  },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/ansariserajmd',
    href: 'https://www.linkedin.com/in/ansariserajmd/',
  },
  {
    label: 'GitHub',
    value: 'github.com/mohammadserajansari',
    href: 'https://github.com/mohammadserajansari',
  },
  {
    label: 'Based in',
    value: 'Varanasi, Uttar Pradesh, India',
  },
];

const ROBOT = 'The spam check could not finish, so your message was not sent. Please try again, or email me directly.';
const FAILED: Record<string, string> = {
  robot: ROBOT,
  limit: 'Many messages have arrived in a short time, so yours was not sent. Please try again in an hour, or email me directly.',
  invalid: 'Your message was not accepted. Please check your name, email address and message, then try again.',
};
const NOT_SENT = 'Your message could not be sent. Nothing you wrote is lost: please try again, or email me directly.';

export function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [copied, setCopied] = useState('');
  const [isSending, setIsSending] = useState(false);
  const checkBox = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string }>();

  const handleCopy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // no permission: the icon stays as it is, and the text can still be selected
    }
    setCopied(what);
    setTimeout(() => setCopied(''), 2000);
  };

  const getEncodedData = () => {
    const subject = formData.subject || `Inquiry from ${formData.name || 'Portfolio Visitor'}`;
    const body = `Hi Seraj,\n\nName: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}\n\n---\nSent via Portfolio Contact System`;
    return {
      encodedSubject: encodeURIComponent(subject),
      encodedBody: encodeURIComponent(body),
      rawSubject: subject,
      rawBody: body,
    };
  };

  // Open in Google Gmail
  const openGmail = () => {
    const { encodedSubject, encodedBody } = getEncodedData();
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=mail.serajansari@gmail.com&su=${encodedSubject}&body=${encodedBody}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  // Open in Microsoft Outlook / Office 365
  const openOutlook = () => {
    const { encodedSubject, encodedBody } = getEncodedData();
    const outlookUrl = `https://outlook.office.com/mail/deeplink/compose?to=mail.serajansari@gmail.com&subject=${encodedSubject}&body=${encodedBody}`;
    window.open(outlookUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSending) return;
    const website = new FormData(e.currentTarget).get('website');
    setIsSending(true);
    setNotice(undefined);
    let failure = ROBOT;
    try {
      const token = await humanPass(checkBox.current!);
      failure = NOT_SENT;
      // Sent as plain text: Apps Script cannot answer the permission request a browser makes before sending JSON.
      const response = await fetch(CONTACT.endpoint, {
        method: 'POST',
        body: JSON.stringify({ ...formData, website, token, elapsed: Math.round(performance.now()) }),
        signal: AbortSignal.timeout(30_000),
      });
      const result = await response.json();
      if (result.ok === true) {
        setNotice({ ok: true, text: 'Transmission received. Thank you for reaching out. I\'ll get back to you as soon as possible.' });
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setNotice({ ok: false, text: FAILED[result.error] ?? NOT_SENT });
      }
    } catch {
      setNotice({ ok: false, text: failure });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className="contact">
      <div className="contact-grid">
        <div className="contact-intro">
          <h2>{CONTACT.title}</h2>
          <p>{CONTACT.text}</p>
          <dl>
            {contactInfo.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    >
                      {item.value}
                    </a>
                  ) : (
                    item.value
                  )}
                  {item.copy && (
                    <button
                      type="button"
                      className="copy"
                      aria-label={copied === item.copy ? 'Copied' : `Copy ${item.copy}`}
                      onClick={() => handleCopy(item.value, item.copy)}
                    >
                      {copied === item.copy ? <Check aria-hidden /> : <Copy aria-hidden />}
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="sr-only" role="status">{copied && `Copied ${copied}`}</p>
        </div>

        <form onSubmit={handleSubmit} aria-busy={isSending}>
          {/* Left empty by people, filled in by simple bots. */}
          <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <label>
            Name
            <input
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </label>
          <label>
            Subject (optional)
            <input
              name="subject"
              maxLength={150}
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            />
          </label>
          <label>
            Message
            <textarea
              name="message"
              required
              rows={5}
              maxLength={5000}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
          </label>
          <div className="human-check" ref={checkBox} />
          <button className="button" type="submit" disabled={isSending}>
            {isSending && <span className="spin" aria-hidden />}
            {isSending ? 'Sending' : 'Send Transmission'}
          </button>
          <p className={`form-note ${notice?.ok ? 'sent' : 'failed'}`} role="status">
            {notice?.text}
          </p>
          <p className="form-alt">
            Prefer your own mail?{' '}
            <button type="button" onClick={openGmail}>
              Open Gmail
            </button>{' '}
            or{' '}
            <button type="button" onClick={openOutlook}>
              Outlook
            </button>
          </p>
        </form>
      </div>
      <footer>
        <p>Mohammad Seraj<br />Agentic AI • LLM Systems • Production Engineering</p>
        <p>© 2026 Mohammad Seraj. Deployed on GitHub Pages.</p>
        <a href="#home">Back to top</a>
      </footer>
    </section>
  );
}
