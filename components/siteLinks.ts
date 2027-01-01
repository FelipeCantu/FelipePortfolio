import { FaGithub, FaLinkedin, FaInstagram, FaFacebook } from 'react-icons/fa'

/**
 * Links shared by the top bar, the phone menu and the footer.
 * `also`: detail routes that live outside the section's own path but belong to it.
 */
export const NAV_LINKS: Array<{ href: string; label: string; also?: string }> = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/portfolio', label: 'Portfolio', also: '/project' },
  { href: '/blog', label: 'Blog', also: '/post' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export const PORTAL_LINK = { href: '/portal', label: 'Client Portal' }

export const SOCIAL = [
  { href: 'https://github.com/FelipeCantu', label: 'GitHub', Icon: FaGithub },
  { href: 'https://www.linkedin.com/in/felipe-cantu-jr-308bab457/', label: 'LinkedIn', Icon: FaLinkedin },
  { href: 'https://www.instagram.com/felipecantujr/', label: 'Instagram', Icon: FaInstagram },
  { href: 'https://www.facebook.com/profile.php?id=100064306140476', label: 'Facebook', Icon: FaFacebook },
]
