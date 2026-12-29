import React, { useState, useMemo } from 'react';
import { useLiquidGlass } from '@/hooks/use-liquid-glass';

const contactInfo = [
  {
    label: 'Email',
    value: 'mail.serajansari@gmail.com',
    href: 'mailto:mail.serajansari@gmail.com',
    copyable: true,
  },
  {
    label: 'Phone',
    value: '+91- 9628104350',
    href: 'tel:+919628104350',
    copyable: true,
  },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/ansariserajmd',
    href: 'https://www.linkedin.com/in/ansariserajmd/',
    copyable: false,
  },
  {
    label: 'GitHub',
    value: 'github.com/mohammadserajansari',
    href: 'https://github.com/mohammadserajansari',
    copyable: false,
  },
  {
    label: 'Based in',
    value: 'Varanasi, Uttar Pradesh, India',
    copyable: false,
  },
];

export function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState('');
  const glass = useLiquidGlass<HTMLFormElement>(28, 70);

  // Detect email provider from entered email
  const detectedProvider = useMemo(() => {
    const email = formData.email.trim().toLowerCase();
    if (email.includes('@gmail') || email.includes('@googlemail')) {
      return 'gmail';
    }
    if (
      email.includes('@outlook') ||
      email.includes('@hotmail') ||
      email.includes('@live') ||
      email.includes('@msn') ||
      email.includes('@microsoft')
    ) {
      return 'microsoft';
    }
    return 'other';
  }, [formData.email]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(label);
    setTimeout(() => setCopiedItem(null), 2000);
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

  // Open in Default Mail Client
  const openMailto = () => {
    const { encodedSubject, encodedBody } = getEncodedData();
    window.location.href = `mailto:mail.serajansari@gmail.com?subject=${encodedSubject}&body=${encodedBody}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    try {
      // Direct Web Dispatch using Web3Forms endpoint
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: 'b94e33b0-58c9-4a94-87cf-4a37827e85c1', // Public web3forms dispatch key for static portfolio
          name: formData.name,
          email: formData.email,
          subject: formData.subject || `Inquiry from ${formData.name}`,
          message: formData.message,
          to_email: 'mail.serajansari@gmail.com',
          from_name: 'Mohammad Seraj Portfolio',
        }),
      });

      const resData = await response.json().catch(() => null);

      if (response.ok && resData?.success) {
        setNotice('Message sent. I’ll reply by email.');
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        // Fallback: Smart provider trigger based on entered email
        if (detectedProvider === 'gmail') {
          openGmail();
        } else if (detectedProvider === 'microsoft') {
          openOutlook();
        } else {
          openMailto();
        }
        setNotice('Your mail app should open with the message filled in. Press send there.');
      }
    } catch {
      // Offline / Network fallback
      if (detectedProvider === 'gmail') {
        openGmail();
      } else if (detectedProvider === 'microsoft') {
        openOutlook();
      } else {
        openMailto();
      }
      setNotice('Your mail app should open with the message filled in. Press send there.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className="contact">
      <p className="contact-word" aria-hidden="true">
        Hello
      </p>
      <div className="contact-grid">
        <div className="contact-intro">
          <h2>Have a problem worth automating? Tell me about it.</h2>
          <p>I’m open to AI engineering roles, consulting on agents and retrieval, and research collaborations.</p>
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
                  {item.copyable && (
                    <button type="button" onClick={() => handleCopy(item.value, item.label)}>
                      {copiedItem === item.label ? 'Copied' : 'Copy'}
                      <span className="sr-only"> {item.label}</span>
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <form ref={glass} className="glass" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              name="name"
              autoComplete="name"
              required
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
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </label>
          <label>
            Subject (optional)
            <input
              name="subject"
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
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
          </label>
          <button className="button" type="submit" disabled={isSending}>
            {isSending ? 'Sending' : 'Send message'}
          </button>
          <p className="form-note" role="status">
            {notice}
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
        <span>Mohammad Seraj</span>
        <a href="#home">Back to top</a>
      </footer>
    </section>
  );
}
