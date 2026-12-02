import { CONTACT_EMAIL, contactMailto } from '../../site-config'
import './site-footer.css'

export function SiteFooter({ home = false, language = 'th' }) {
  return <footer className={`mwa-site-footer${home ? ' mwa-site-footer-home' : ''}`}>
    <div className="mwa-site-footer-brand"><a href="/" aria-label="MeWithAI Home">MeWithAI</a>{home && <p>AI × Business × Automation</p>}</div>
    {home ? <div className="mwa-site-footer-contact"><span>{language === 'th' ? 'ติดต่อเรา' : 'Contact us'}</span><a href={contactMailto()}>{CONTACT_EMAIL}</a></div> : <p className="mwa-site-footer-tagline">AI × Business × Automation</p>}
    <p className="mwa-site-footer-copyright">© 2026 MeWithAI</p>
  </footer>
}
