import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Clock3, Globe2, Menu, MessageCircle, ShieldCheck, Sparkles, X } from 'lucide-react';
import { apiRequest } from './api.js';

const fallbackServices = [
  { _id: 's1', title: 'Digital Presence Setup', description: 'Organise your business information, services and contact details across your online profiles.', category: 'Online presence', icon: '✦', priceLabel: 'Contact for details' },
  { _id: 's2', title: 'WhatsApp Business Setup', description: 'Set up a clear business profile, service catalogue and useful quick replies.', category: 'Customer communication', icon: '◉', priceLabel: 'Contact for details' },
  { _id: 's3', title: 'Enquiry Management', description: 'Keep customer enquiries organised and make pending follow-ups easier to track.', category: 'Business operations', icon: '▤', priceLabel: 'Contact for details' },
  { _id: 's4', title: 'Simple Business Website', description: 'A clear, mobile-friendly website that helps customers understand your services and contact you.', category: 'Website', icon: '⌘', priceLabel: 'Contact for details' }
];
const defaultSettings = {
  brandName: 'Local Business Growth System', tagline: 'Simple digital systems for growing local businesses.',
  heroTitle: 'Make every customer enquiry count.', heroSubtitle: 'A clearer online presence and an easier way to manage customer enquiries.',
  aboutText: 'We help local service businesses organise their online information and customer enquiries with practical digital tools.',
  heroBadge: 'Digital support for local businesses', phone: '', whatsapp: '', email: '', address: ''
};

function App() {
  const [settings, setSettings] = useState(defaultSettings);
  const [services, setServices] = useState(fallbackServices);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', service: '', message: '' });
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  useEffect(() => {
    Promise.all([
      apiRequest('/public/settings').then(data => data.settings && setSettings(current => ({ ...current, ...data.settings }))).catch(() => {}),
      apiRequest('/public/services').then(data => setServices(Array.isArray(data.services) ? data.services : [])).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  const updateForm = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  async function submitEnquiry(event) {
    event.preventDefault();
    setSending(true); setNotice({ type: '', text: '' });
    try {
      const result = await apiRequest('/public/enquiries', { method: 'POST', body: JSON.stringify(form) });
      setNotice({ type: 'success', text: result.message || 'Your enquiry has been received. Thank you!' });
      setForm({ name: '', phone: '', email: '', city: '', service: '', message: '' });
    } catch (error) { setNotice({ type: 'error', text: error.message }); }
    finally { setSending(false); }
  }

  const closeMenu = () => setMobileOpen(false);
  return <div className="public-app">
    <header className="site-header">
      <a className="brand" href="#home" onClick={closeMenu}><span className="brand-mark"><Sparkles size={19} /></span><span>{settings.brandName}</span></a>
      <button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMobileOpen(value => !value)}>{mobileOpen ? <X /> : <Menu />}</button>
      <nav className={mobileOpen ? 'nav-links open' : 'nav-links'}>
        <a href="#services" onClick={closeMenu}>Services</a><a href="#about" onClick={closeMenu}>About</a><a href="#how-it-works" onClick={closeMenu}>How it works</a>
        <a className="nav-cta" href="#contact" onClick={closeMenu}>Get in touch <ArrowUpRight size={16} /></a>
      </nav>
    </header>

    <main>
      <section className="hero-section" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" />{settings.heroBadge}</div>
          <h1>{settings.heroTitle}</h1>
          <p className="hero-subtitle">{settings.heroSubtitle}</p>
          <div className="hero-actions"><a className="button button-primary" href="#contact">Tell us what you need <ArrowRight size={17} /></a><a className="text-link" href="#services">Explore services <ArrowUpRight size={16} /></a></div>
          <div className="hero-proof"><div className="proof-icon"><ShieldCheck size={17} /></div><span>Practical support. Clear communication. No complicated tools.</span></div>
        </div>
        <div className="hero-visual">
          <div className="visual-glow" />
          <div className="floating-label label-top"><span className="label-dot green" /> Simple enquiry tracking</div>
          <div className="dashboard-preview">
            <div className="preview-top"><div><span className="preview-kicker">YOUR BUSINESS OVERVIEW</span><strong>Everything in one place</strong></div><span className="preview-avatar">LB</span></div>
            <div className="preview-stats"><div><span>New enquiries</span><strong>12</strong><small>Ready to review</small></div><div><span>Follow-ups</span><strong>08</strong><small>Keep conversations moving</small></div></div>
            <div className="preview-divider" />
            <div className="preview-list-title">A simple daily workflow <span>● Live concept</span></div>
            {[['New customer enquiry','Just received','blue'],['Service follow-up','Needs a response','amber'],['Booking confirmed','Completed','green']].map(item => <div className="preview-row" key={item[0]}><span className={`preview-status ${item[2]}`} /> <div><strong>{item[0]}</strong><small>{item[1]}</small></div><Check size={16} className="preview-check" /></div>)}
          </div>
          <div className="floating-label label-bottom"><span className="label-spark"><Sparkles size={14} /></span> Built around your workflow</div>
        </div>
      </section>

      <section className="trust-strip"><span>MADE FOR PRACTICAL, EVERYDAY BUSINESS NEEDS</span><div><span><Globe2 size={17}/> Clear online presence</span><span><MessageCircle size={17}/> Easier enquiries</span><span><Clock3 size={17}/> Better follow-ups</span></div></section>

      <section className="section services-section" id="services">
        <div className="section-heading"><div><span className="section-kicker">WHAT WE CAN HELP WITH</span><h2>Simple tools. <span>More organised work.</span></h2></div><p>Choose practical digital support that makes it easier for customers to understand your business and contact you.</p></div>
        <div className="service-grid">{services.map((service, index) => <article className="service-card" key={service._id || service.title}><div className="service-card-top"><span className="service-icon">{service.icon || '✦'}</span><span className="service-number">0{index + 1}</span></div><span className="service-category">{service.category || 'Business support'}</span><h3>{service.title}</h3><p>{service.description}</p><a href="#contact" onClick={() => setForm(current => ({ ...current, service: service.title }))}>Ask about this service <ArrowUpRight size={16}/></a></article>)}</div>
        {loading && <p className="loading-note">Refreshing service information…</p>}
      </section>

      <section className="about-section" id="about"><div className="about-art"><div className="about-card large"><span className="about-card-icon"><Sparkles size={20}/></span><strong>Clarity first.</strong><p>Digital tools should make work simpler, not harder.</p></div><div className="about-card small"><span className="about-check"><Check size={15}/></span><strong>Easy to manage</strong><small>Designed for everyday use</small></div><div className="about-orbit orbit-one"/><div className="about-orbit orbit-two"/></div><div className="about-copy"><span className="section-kicker">A PRACTICAL APPROACH</span><h2>Technology should work <span>for your business.</span></h2><p>{settings.aboutText}</p><a className="text-link" href="#contact">Start a conversation <ArrowRight size={16}/></a></div></section>

      <section className="process-section" id="how-it-works"><div className="section-heading centered"><div><span className="section-kicker">HOW IT WORKS</span><h2>A clear process, <span>from day one.</span></h2></div><p>We start by understanding your business, then recommend only the tools that are useful for your needs.</p></div><div className="process-grid"><div className="process-step"><span>01</span><h3>Tell us about your business</h3><p>Share what you do and where you want a little more support.</p></div><div className="process-step"><span>02</span><h3>Choose a practical solution</h3><p>We discuss the right setup, scope and next steps with you.</p></div><div className="process-step"><span>03</span><h3>Get set up and supported</h3><p>We help organise the agreed tools and show you how to use them.</p></div></div></section>

      <section className="contact-section" id="contact"><div className="contact-copy"><span className="section-kicker light-kicker">LET'S TALK</span><h2>Ready to make your business easier to manage?</h2><p>Tell us a little about what you need. Our team will review your enquiry and get back to you.</p><div className="contact-details">{settings.phone && <a href={`tel:${settings.phone}`}><span className="contact-detail-icon"><MessageCircle size={17}/></span>{settings.phone}</a>}{settings.email && <a href={`mailto:${settings.email}`}><span className="contact-detail-icon">@</span>{settings.email}</a>}{settings.address && <span><span className="contact-detail-icon"><Globe2 size={17}/></span>{settings.address}</span>}</div></div>
        <form className="enquiry-form" onSubmit={submitEnquiry}><div className="form-heading"><span>CONTACT FORM</span><h3>Send an enquiry</h3><p>Fields marked with * are required.</p></div>
          {notice.text && <div className={`form-notice ${notice.type}`} role="status">{notice.text}</div>}
          <div className="form-row"><label>Your name *<input name="name" value={form.name} onChange={updateForm} placeholder="Enter your name" required maxLength="80" /></label><label>Phone number *<input name="phone" value={form.phone} onChange={updateForm} placeholder="10-digit mobile number" required inputMode="tel" maxLength="16" /></label></div>
          <div className="form-row"><label>Email address<input name="email" type="email" value={form.email} onChange={updateForm} placeholder="you@example.com" maxLength="120" /></label><label>City / area<input name="city" value={form.city} onChange={updateForm} placeholder="Your city or area" maxLength="80" /></label></div>
          <label>What do you need help with? *<select name="service" value={form.service} onChange={updateForm} required><option value="">Choose a service</option>{services.map(service => <option key={service._id || service.title} value={service.title}>{service.title}</option>)}<option value="Other enquiry">Other enquiry</option></select></label>
          <label>Tell us a little more *<textarea name="message" value={form.message} onChange={updateForm} rows="4" placeholder="Describe what you need help with…" required maxLength="1500" /></label>
          <button className="button button-primary form-submit" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Submit enquiry'} <ArrowRight size={17}/></button><small className="privacy-note">We use these details only to respond to your enquiry. Please do not include passwords or sensitive personal information.</small>
        </form>
      </section>
    </main>
    <footer className="site-footer"><a className="brand footer-brand" href="#home"><span className="brand-mark"><Sparkles size={17}/></span><span>{settings.brandName}</span></a><span>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</span><a href="#contact">Contact us <ArrowUpRight size={14}/></a></footer>
  </div>;
}

export default App;
