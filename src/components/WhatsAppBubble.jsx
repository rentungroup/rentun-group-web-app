import { useConfig } from '../context/ConfigContext';
import { waLink } from '../utils/db';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppBubble() {
  const { config: cfg } = useConfig();
  const rawPhone = cfg?.whatsapp || '573134900223';
  const cleanPhone = String(rawPhone).replace(/[^0-9]/g, '') || '573134900223';
  const href = waLink(cleanPhone, '¡Hola Rentun Group! Me interesa consultar disponibilidad de apartamentos en Bogotá.');

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp a Rentun Group"
      title="Chatear por WhatsApp"
      className="no-print"
      style={{
        position: 'fixed',
        bottom: '1.5rem',
        left: '1.5rem',
        width: 58,
        height: 58,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 24px rgba(37, 211, 102, 0.42)',
        zIndex: 9990,
        textDecoration: 'none',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        border: '2px solid rgba(255,255,255,0.85)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.08)';
        e.currentTarget.style.boxShadow = '0 12px 30px rgba(37, 211, 102, 0.55)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(37, 211, 102, 0.42)';
      }}
    >
      <MessageCircle size={29} strokeWidth={2.3} fill="rgba(255,255,255,0.18)" />
    </a>
  );
}
