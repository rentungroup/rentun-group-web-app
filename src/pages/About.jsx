import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useConfig } from '../context/ConfigContext';
import { waLink } from '../utils/db';
import { SITE } from '../config/site';
import { updatePageSeo } from '../utils/seo';
import Navbar from '../components/Navbar';
import {
  ShieldCheck, Star, Target, Eye, HeartHandshake, Building2,
  TrendingUp, KeyRound, Wifi, ChevronDown, ChevronUp, ArrowRight, CheckCircle2
} from 'lucide-react';

const DEFAULT_FAQS_ES = [
  {
    q: '¿Qué incluyen los apartamentos amoblados de Rentun Group en Bogotá?',
    a: 'Todos nuestros apartamentos incluyen WiFi fibra óptica de alta velocidad, cocina integral equipada (nevera, microondas, cafetera y menaje), lencería hotelera, toallas, Smart TV, agua caliente continua, check-in autónomo 24/7 y atención personalizada por WhatsApp.'
  },
  {
    q: '¿En qué zonas de Bogotá están ubicadas las propiedades?',
    a: 'Nuestras propiedades se encuentran en las zonas más exclusivas, seguras y caminables del norte de Bogotá: La Cabrera (Av. Calle 85), Zona T / Zona Rosa, Centro Comercial Andino, El Retiro y Chapinero Norte (Edificio Muttuo Calle 77).'
  },
  {
    q: '¿Se puede alquilar por días, semanas o meses con tarifa todo incluido?',
    a: 'Sí. Ofrecemos estadías flexibles por noches, semanas o meses con tarifa todo incluido (servicios públicos, administración, WiFi y mantenimiento), sin fiadores ni contratos tradicionales complejos.'
  },
  {
    q: '¿Rentun Group es una empresa legalmente constituida con RNT?',
    a: 'Sí. Operamos formalmente como RENTUN GROUP SAS, con Registro Nacional de Turismo (RNT 305919 y 305927) vigente, calificación ★5.0 Superhost en Airbnb y cumplimiento estricto de las normas de copropiedad y turismo en Colombia.'
  },
  {
    q: '¿Cómo funciona el servicio de administración para propietarios e inversionistas?',
    a: 'Nos encargamos del 100% de la operación de tu inmueble: optimización de perfil y fotografía profesional, publicación simultánea en Airbnb, Booking.com, Vrbo y venta directa, pricing dinámico, atención 24/7 al huésped, limpieza y reportes mensuales transparentes.'
  },
  {
    q: '¿Cómo reservo directamente sin comisiones de intermediarios?',
    a: 'Puedes escribirnos directamente por WhatsApp al +57 313 490 0223 o seleccionar el apartamento en nuestra sección de Propiedades para verificar disponibilidad inmediata y obtener tarifa preferencial directa.'
  }
];

const DEFAULT_FAQS_EN = [
  {
    q: 'What is included in Rentun Group furnished apartments in Bogota?',
    a: 'Every apartment includes high-speed fiber WiFi, a fully equipped kitchen, hotel-grade linens and towels, Smart TV, continuous hot water, 24/7 self check-in, and dedicated WhatsApp concierge support.'
  },
  {
    q: 'Which neighborhoods in Bogota are your properties located in?',
    a: 'Our apartments are located in Bogota’s safest and most exclusive areas: La Cabrera (85th St), Zona T, Andino Shopping District, El Retiro, and Chapinero Norte (Calle 77).'
  },
  {
    q: 'Can I book by nights, weeks, or full months all-inclusive?',
    a: 'Yes. We offer flexible short and mid-term stays with all-inclusive rates (utilities, HOA, WiFi), without local guarantors or complex paperwork.'
  },
  {
    q: 'Is Rentun Group officially registered with RNT?',
    a: 'Yes. We operate as RENTUN GROUP SAS with active Colombian National Tourism Registry (RNT 305919 & 305927) and a ★5.0 Superhost rating on Airbnb.'
  },
  {
    q: 'How does property management work for owners and investors?',
    a: 'We manage the entire operation: listing optimization on Airbnb, Booking.com, Vrbo and direct channels, dynamic pricing, 24/7 guest support, housekeeping, maintenance and monthly financial reports.'
  }
];

export default function About() {
  const { config: cfg } = useConfig();
  const [lang, setLang] = useState(localStorage.getItem('app_lang') || 'ES');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const handleConfigChange = () => {
      setLang(localStorage.getItem('app_lang') || 'ES');
    };
    window.addEventListener('config_changed', handleConfigChange);
    return () => window.removeEventListener('config_changed', handleConfigChange);
  }, []);

  useEffect(() => {
    updatePageSeo({
      title: lang === 'EN'
        ? 'About Us | Mission, Vision & FAQs | Rentun Group'
        : 'Nosotros | Quiénes Somos, Misión, Visión y FAQs | Rentun Group',
      description: lang === 'EN'
        ? 'Meet Rentun Group: short-stay hospitality, RNT verified properties in Bogota (Zona T, La Cabrera) and full real estate management.'
        : 'Conoce a Rentun Group: hospitalidad premium en Bogotá (Zona T, La Cabrera), RNT verificado, gestión integral de rentas cortas y preguntas frecuentes.',
      path: '/nosotros',
    });
  }, [lang]);

  const faqs = lang === 'EN' ? DEFAULT_FAQS_EN : DEFAULT_FAQS_ES;
  const hostName = cfg?.hostName || SITE.hostName;
  const hostImage = cfg?.hostImage || SITE.hostImage;
  const rnt = cfg?.rntNumber || SITE.rntNumber;

  return (
    <div style={{ background: '#F9F7F4', minHeight: '100vh', display: 'flex', flexDirection: 'column', overflowX: 'hidden', fontFamily: 'var(--font-body, "Inter", sans-serif)' }}>
      <Navbar />

      {/* ── Hero Corporativo ── */}
      <header style={{
        background: 'linear-gradient(135deg, #07192E 0%, #0F4C81 100%)',
        padding: '7.5rem clamp(1.25rem, 4vw, 3rem) 4rem',
        color: 'white',
        borderBottom: '4px solid var(--orange)',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <span style={{
            display: 'inline-block',
            background: 'rgba(245, 124, 0, 0.16)',
            border: '1px solid rgba(245, 124, 0, 0.45)',
            color: '#FBBF24',
            padding: '0.35rem 1rem',
            borderRadius: 50,
            fontSize: '0.75rem',
            fontWeight: 800,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: '1.2rem'
          }}>
            {lang === 'EN' ? 'RENTAS · MANAGEMENT · INVESTMENT' : 'RENTAS · GESTIÓN · INVERSIÓN'}
          </span>
          <h1 style={{
            fontSize: 'clamp(2rem, 4.5vw, 3.2rem)',
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
            margin: '0 0 1.2rem',
            fontFamily: 'var(--font-header, "Outfit", sans-serif)'
          }}>
            {lang === 'EN'
              ? 'Hospitality & Real Estate Management with 5.0 Standard'
              : 'Hospitalidad y Gestión Inmobiliaria con Estándar ★5.0'}
          </h1>
          <p style={{
            fontSize: 'clamp(0.95rem, 2vw, 1.12rem)',
            color: 'rgba(255,255,255,0.82)',
            lineHeight: 1.65,
            maxWidth: 740,
            margin: '0 auto 2rem'
          }}>
            {lang === 'EN'
              ? 'At Rentun Group SAS we transform stays in Bogota into memorable experiences and turn real estate assets into high-yield, hassle-free investments.'
              : 'En Rentun Group SAS transformamos cada estadía en Bogotá en una experiencia hotelera de primer nivel, y convertimos propiedades en activos rentables con administración 100% transparente.'}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
            <span style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: 50, fontSize: '0.8rem', fontWeight: 700 }}>
              ⭐ 5.0 Superhost Airbnb
            </span>
            <span style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: 50, fontSize: '0.8rem', fontWeight: 700 }}>
              🏛️ RNT {rnt}
            </span>
            <span style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: 50, fontSize: '0.8rem', fontWeight: 700 }}>
              📍 La Cabrera · Zona T · Chapinero
            </span>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: 1180, width: '100%', margin: '0 auto', padding: 'clamp(2rem, 5vw, 4rem) clamp(1rem, 4vw, 2.5rem) 5rem', boxSizing: 'border-box' }}>

        {/* ── Quiénes Somos + Anfitrión ── */}
        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '2.5rem',
          alignItems: 'center',
          background: 'white',
          borderRadius: 24,
          padding: 'clamp(1.5rem, 4vw, 3rem)',
          border: '1px solid #E5E7EB',
          boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
          marginBottom: '3rem'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              background: 'linear-gradient(135deg, #0B2035, #153A60)',
              borderRadius: 22,
              padding: '2.2rem 1.5rem',
              color: 'white'
            }}>
              <img
                src={hostImage}
                alt={hostName}
                width="132"
                height="132"
                style={{ width: 132, height: 132, borderRadius: '50%', objectFit: 'cover', border: '4px solid #F57C00', margin: '0 auto 1rem' }}
              />
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.3rem', color: 'white' }}>{hostName}</h2>
              <p style={{ fontSize: '0.78rem', fontWeight: 800, color: '#FBBF24', letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>
                {lang === 'EN' ? 'FOUNDER & SUPERHOST' : 'FUNDADOR & ANFITRIÓN SUPERHOST'}
              </p>
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#F57C00', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {lang === 'EN' ? 'WHO WE ARE' : 'QUIÉNES SOMOS'}
            </span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', fontWeight: 900, color: '#0B2035', margin: '0.4rem 0 1rem', lineHeight: 1.2 }}>
              {lang === 'EN' ? 'Your trusted partner in Bogota short-term rentals' : 'Tu aliado de confianza en alojamiento y gestión inmobiliaria'}
            </h2>
            <p style={{ fontSize: '0.95rem', color: '#4B5563', lineHeight: 1.7, marginBottom: '1rem' }}>
              {lang === 'EN'
                ? 'Rentun Group is a Colombian hospitality and real estate management company operating in Bogota’s highest-demand neighborhoods. Every property in our portfolio meets strict standards in location, high-speed connectivity, security and hotel-level cleanliness.'
                : 'Rentun Group es una compañía especializada en rentas cortas, alojamiento corporativo y administración integral de apartamentos en las zonas de mayor valorización y seguridad de Bogotá (La Cabrera, Zona T, Andino y Chapinero Norte).'}
            </p>
            <p style={{ fontSize: '0.95rem', color: '#4B5563', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              {lang === 'EN'
                ? 'Whether you are visiting Bogota for business, remote work or tourism, or you own a property and want to maximize its monthly return, we take care of every detail.'
                : 'Ya sea que viajes a Bogotá por negocios, trabajo remoto o turismo, o que seas propietario buscando maximizar la rentabilidad de tu apartamento sin preocuparte por la operación diaria, nos encargamos de cada detalle.'}
            </p>
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
              <Link to="/propiedades" style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                background: 'linear-gradient(135deg, #0A3560, #0F4C81)', color: 'white',
                padding: '0.8rem 1.5rem', borderRadius: 50, fontWeight: 800, fontSize: '0.88rem', textDecoration: 'none'
              }}>
                {lang === 'EN' ? 'Explore Apartments' : 'Ver Apartamentos'} <ArrowRight size={16} />
              </Link>
              <a href={waLink('¡Hola Rentun Group! Quisiera información sobre alojamiento o gestión de propiedad.')} target="_blank" rel="noopener noreferrer" style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                background: '#25D366', color: 'white',
                padding: '0.8rem 1.5rem', borderRadius: 50, fontWeight: 800, fontSize: '0.88rem', textDecoration: 'none'
              }}>
                WhatsApp Directo
              </a>
            </div>
          </div>
        </section>

        {/* ── Misión y Visión ── */}
        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.8rem',
          marginBottom: '3rem'
        }}>
          <div style={{ background: 'white', borderRadius: 22, padding: '2rem', border: '1px solid #E5E7EB', borderTop: '4px solid #0F4C81' }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: '#EFF6FF', color: '#0F4C81', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Target size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0B2035', margin: '0 0 0.7rem' }}>
              {lang === 'EN' ? 'Our Mission' : 'Nuestra Misión'}
            </h3>
            <p style={{ fontSize: '0.92rem', color: '#4B5563', lineHeight: 1.7, margin: 0 }}>
              {lang === 'EN'
                ? 'Deliver safe, stylish and fully equipped short-stay accommodations with warm 24/7 attention, while generating superior and transparent returns for property owners.'
                : 'Brindar experiencias de alojamiento impecables, seguras y totalmente equipadas en Bogotá, con atención cercana 24/7 para nuestros huéspedes, mientras maximizamos de forma transparente la rentabilidad de cada propietario.'}
            </p>
          </div>

          <div style={{ background: 'white', borderRadius: 22, padding: '2rem', border: '1px solid #E5E7EB', borderTop: '4px solid #F57C00' }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: '#FFF7ED', color: '#F57C00', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Eye size={24} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0B2035', margin: '0 0 0.7rem' }}>
              {lang === 'EN' ? 'Our Vision' : 'Nuestra Visión'}
            </h3>
            <p style={{ fontSize: '0.92rem', color: '#4B5563', lineHeight: 1.7, margin: 0 }}>
              {lang === 'EN'
                ? 'Consolidate Rentun Group as Colombia’s leading boutique operator of short-stay apartments and real estate asset management, recognized for technology, trust and ★5.0 hospitality.'
                : 'Consolidarnos como la marca referente en Colombia en operación boutique de rentas cortas e inversión inmobiliaria, reconocidos por nuestra tecnología, cumplimiento legal (RNT) y hospitalidad constante de 5 estrellas.'}
            </p>
          </div>
        </section>

        {/* ── Pilares y Valores ── */}
        <section style={{ marginBottom: '3.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#F57C00', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {lang === 'EN' ? 'WHY RENTUN GROUP' : 'NUESTROS PILARES'}
            </span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 900, color: '#0B2035', margin: '0.35rem 0 0' }}>
              {lang === 'EN' ? 'What sets us apart' : 'Lo que nos hace diferentes'}
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '1.4rem' }}>
            {[
              { icon: ShieldCheck, title: lang === 'EN' ? 'Legal & Verified RNT' : 'Legalidad & RNT Vigente', desc: lang === 'EN' ? 'Registered under Colombian tourism regulations (RNT 305919 · 305927) and strict HOA compliance.' : 'Operación formal bajo Rentun Group SAS con RNT vigente y cumplimiento de propiedad horizontal.' },
              { icon: KeyRound, title: lang === 'EN' ? '24/7 Smart Check-in' : 'Check-in Autónomo 24/7', desc: lang === 'EN' ? 'Arrive at any hour without friction with digital access codes and 24/7 concierge support.' : 'Llega a la hora que necesites con ingreso ágil, cerraduras inteligentes y soporte continuo.' },
              { icon: Wifi, title: lang === 'EN' ? 'Work-Ready Spaces' : 'Listos para Trabajar', desc: lang === 'EN' ? 'High-speed fiber WiFi and dedicated coworking desks designed for executives and nomads.' : 'Internet de alta velocidad y zonas de coworking pensadas para ejecutivos y nómadas digitales.' },
              { icon: TrendingUp, title: lang === 'EN' ? 'Owner ROI Management' : 'Gestión Integral 360°', desc: lang === 'EN' ? 'Multi-channel distribution (Airbnb, Booking, Vrbo) with dynamic rates and monthly closing reports.' : 'Publicación multicanal (Airbnb, Booking, Vrbo), tarifas dinámicas y cierre mensual transparente.' }
            ].map((item, i) => (
              <div key={i} style={{ background: 'white', borderRadius: 20, padding: '1.6rem', border: '1px solid #E5E7EB' }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: '#F1F5F9', color: '#0F4C81', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.9rem' }}>
                  <item.icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0B2035', margin: '0 0 0.5rem' }}>{item.title}</h3>
                <p style={{ fontSize: '0.86rem', color: '#4B5563', lineHeight: 1.6, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Preguntas Frecuentes (FAQs) ── */}
        <section id="faqs" style={{
          background: 'white',
          borderRadius: 24,
          padding: 'clamp(1.5rem, 4vw, 3rem)',
          border: '1px solid #E5E7EB',
          boxShadow: '0 8px 30px rgba(0,0,0,0.03)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#F57C00', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              FAQ
            </span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', fontWeight: 900, color: '#0B2035', margin: '0.35rem 0 0.5rem' }}>
              {lang === 'EN' ? 'Frequently Asked Questions' : 'Preguntas Frecuentes'}
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#64748B', margin: 0 }}>
              {lang === 'EN' ? 'Everything you need to know before booking or listing your property with us.' : 'Todo lo que necesitas saber antes de reservar tu estadía o confiar tu inmueble con nosotros.'}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxWidth: 880, margin: '0 auto' }}>
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} style={{
                  border: isOpen ? '1.5px solid #0F4C81' : '1px solid #E2E8F0',
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: isOpen ? '#F8FAFC' : 'white',
                  transition: 'all 0.2s'
                }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      padding: '1.1rem 1.3rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      background: 'transparent',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontFamily: 'inherit'
                    }}
                  >
                    <span style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0B2035', lineHeight: 1.35 }}>
                      {item.q}
                    </span>
                    {isOpen ? <ChevronUp size={20} color="#0F4C81" /> : <ChevronDown size={20} color="#64748B" />}
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 1.3rem 1.2rem', fontSize: '0.9rem', color: '#475569', lineHeight: 1.7 }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

      </main>

      {/* ── Footer ── */}
      <footer style={{ background: '#04111f', padding: '3rem clamp(1.25rem, 4vw, 4rem) 2.5rem', color: 'rgba(255,255,255,0.65)', borderTop: '4px solid var(--orange)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.2rem', fontSize: '0.8rem' }}>
          <div>&copy; {new Date().getFullYear()} Rentun Group SAS · RNT {rnt}</div>
          <div>
            Desarrollado por <a href="https://www.jymtechsolutions.online/es" target="_blank" rel="noopener noreferrer" style={{ color: 'white', textDecoration: 'underline' }}>J&amp;M Tech Solutions</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
