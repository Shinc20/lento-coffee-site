import { useEffect, useState, useRef } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { Coffee, Clock, MapPin, Phone, Mail, ArrowRight, ArrowUpRight, X, ChevronDown, Leaf, Flame, Sparkles, Waves } from 'lucide-react'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { FALLBACK_MENU, FALLBACK_BEANS } from './data/fallback'

export type MenuItem = {
  id: number
  name: string
  description: string
  price: string
  category: string
  image_url: string
  badge?: string
}
export type Bean = {
  id: number
  name: string
  origin: string
  tasting_notes: string
  roast_level: string
  roast_value: number
  price: string
  process: string
  altitude: string
  image_url: string
  featured?: boolean
}

const journeySteps = [
  {
    num: "01",
    title: "Carefully Selected",
    subtitle: "Origins",
    desc: "We travel to high-altitude farms in Ethiopia, Colombia and Guatemala, cupping hundreds of lots to find beans with singular character. Direct relationships, seasonal picks, zero compromise.",
    image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=1200&auto=format&fit=crop",
    icon: Leaf
  },
  {
    num: "02",
    title: "Slow Roasted",
    subtitle: "Fire & Patience",
    desc: "Small-batch roasting in our timber-clad atelier. Low and slow curves that coax caramel sweetness without scorching — each profile tuned over 12-14 minutes, rested 10 days before brew.",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=1200&auto=format&fit=crop",
    icon: Flame
  },
  {
    num: "03",
    title: "Precision Ground",
    subtitle: "Grind",
    desc: "Particle-perfect burr geometry. We grind to the micron — 400 for filter clarity, 200 for espresso intensity. Every service dialed in at dawn, tasted, adjusted.",
    image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?q=80&w=1200&auto=format&fit=crop",
    icon: Sparkles
  },
  {
    num: "04",
    title: "Thoughtful Brewing",
    subtitle: "Water & Time",
    desc: "93°C water, TDS 120, hand-poured in concentric circles. For espresso: 18g in, 36g out in 28 seconds. For pour-over: 4 pours, 3:30 total. No shortcuts, no automation.",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop",
    icon: Waves
  },
  {
    num: "05",
    title: "The Final Cup",
    subtitle: "Arrival",
    desc: "Silk-like crema, aroma of toasted hazelnut and dried apricot. Served in hand-thrown ceramic that holds heat exactly 6 minutes — the perfect window to slow down.",
    image: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?q=80&w=1200&auto=format&fit=crop",
    icon: Coffee
  },
]

const spaceImages = [
  { src: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?q=80&w=1200&auto=format&fit=crop", cap: "Morning light — Communal table", wide: true },
  { src: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?q=80&w=800&auto=format&fit=crop", cap: "The brew bar at LENTO", wide: false },
  { src: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=800&auto=format&fit=crop", cap: "Roastery view", wide: false },
  { src: "https://images.unsplash.com/photo-1559925393-8be0ec47690c?q=80&w=1000&auto=format&fit=crop", cap: "Evening amber", wide: false },
  { src: "https://images.unsplash.com/photo-1493857671505-72967e2e2760?q=80&w=1200&auto=format&fit=crop", cap: "Ceramics by Aya Studio", wide: true },
  { src: "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?q=80&w=800&auto=format&fit=crop", cap: "Courtyard — hidden garden", wide: false },
]

export default function App() {
  const { scrollToEl } = useSmoothScroll()
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [beans, setBeans] = useState<Bean[]>([])
  const [loadingMenu, setLoadingMenu] = useState(true)
  const [loadingBeans, setLoadingBeans] = useState(true)
  const [activeCat, setActiveCat] = useState('All')
  const [selectedBean, setSelectedBean] = useState<Bean | null>(null)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeJourney, setActiveJourney] = useState(0)
  const [trayCount, setTrayCount] = useState(0)
  const [email, setEmail] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll()
  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -80])
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 1.08])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const fetchMenu = async () => {
    try {
      const r = await fetch('/api/menu')
      const d = await r.json()
      setMenu(Array.isArray(d) && d.length ? d : FALLBACK_MENU)
    } catch (e) { console.error(e); setMenu(FALLBACK_MENU) } finally { setLoadingMenu(false) }
  }
  const fetchBeans = async () => {
    try {
      const r = await fetch('/api/beans')
      const d = await r.json()
      setBeans(Array.isArray(d) && d.length ? d : FALLBACK_BEANS)
    } catch (e) { console.error(e); setBeans(FALLBACK_BEANS) } finally { setLoadingBeans(false) }
  }
  useEffect(() => { fetchMenu(); fetchBeans() }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  // journey observer
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const idx = Number((e.target as HTMLElement).dataset.idx)
          setActiveJourney(idx)
        }
      })
    }, { threshold: 0.55 })
    document.querySelectorAll('[data-idx]').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [loadingMenu])

  const cats = ['All', ...Array.from(new Set(menu.map(m => m.category)))]
  const filtered = activeCat === 'All' ? menu : menu.filter(m => m.category === activeCat)

  const scrollTo = (id: string) => {
    setMobileNav(false)
    const el = document.getElementById(id)
    if (el) scrollToEl(el)
  }

  return (
    <div className="min-h-screen bg-[#FFFBF2] text-[#1A0F0A] selection:bg-[#C9A27A]/30 selection:text-[#1A0F0A]">

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-[#1A0F0A] text-[#FFFBF2] px-6 py-3 rounded-full text-sm tracking-wide flex items-center gap-3 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-[#C9A27A] animate-pulse" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* NAV */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-700 ${scrolled ? 'bg-[#FFFBF2]/90 backdrop-blur-xl border-b border-[#1A0F0A]/[0.07] py-3' : 'bg-transparent py-6 border-b border-transparent'}`}>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 flex items-center justify-between">
          <button onClick={() => scrollToEl(document.body, 0)} className="flex items-center gap-3 group">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${scrolled ? 'border-[#1A0F0A] text-[#1A0F0A]' : 'border-white text-white group-hover:bg-white group-hover:text-[#1A0F0A]'}`}>
              <span className="font-serif text-[13px] tracking-[0.18em] font-semibold">L</span>
            </div>
            <div className="text-left">
              <div className={`font-serif text-[22px] leading-none tracking-[0.22em] font-light ${scrolled ? 'text-[#1A0F0A]' : 'text-white'}`}>LENTO</div>
              <div className={`text-[9px] tracking-[0.32em] uppercase font-medium -mt-[1px] ${scrolled ? 'text-[#8A7A6E]' : 'text-white/70'}`}>Coffee Atelier • Kyoto</div>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-8">
            {[
              { l: 'Our Coffee', id: 'coffee' },
              { l: 'Journey', id: 'journey' },
              { l: 'Menu', id: 'menu' },
              { l: 'Space', id: 'space' },
              { l: 'Story', id: 'story' },
              { l: 'Beans', id: 'beans' },
            ].map(link => (
              <button key={link.id} onClick={() => scrollTo(link.id)} className={`text-[11px] tracking-[0.18em] uppercase font-medium hover:opacity-60 transition-opacity relative group ${scrolled ? 'text-[#1A0F0A]' : 'text-white/85'}`}>
                {link.l}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-current group-hover:w-full transition-all duration-500" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => scrollTo('visit')} className={`hidden md:inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase font-medium px-6 py-[11px] rounded-full transition-all ${scrolled ? 'bg-[#1A0F0A] text-[#FFFBF2] hover:bg-[#2B1B12]' : 'bg-white text-[#1A0F0A] hover:bg-[#FFFBF2]'}`}>
              Reserve <ArrowUpRight size={14} />
            </button>
            <span className={`hidden md:inline-flex items-center justify-center w-8 h-8 rounded-full border text-[11px] font-medium ${scrolled ? 'border-[#1A0F0A]/20 text-[#1A0F0A]' : 'border-white/30 text-white'}`}>{trayCount}</span>
            <button onClick={() => setMobileNav(!mobileNav)} className={`lg:hidden w-10 h-10 rounded-full flex items-center justify-center border ${scrolled ? 'border-[#1A0F0A]/15 text-[#1A0F0A]' : 'border-white/30 text-white'}`}>
              <span className="space-y-1.5 block">
                <span className={`block w-4 h-px bg-current transition ${mobileNav ? 'rotate-45 translate-y-[4px]' : ''}`} />
                <span className={`block w-4 h-px bg-current transition ${mobileNav ? '-rotate-45 -translate-y-[2px]' : ''}`} />
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileNav && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="lg:hidden absolute inset-x-0 top-full bg-[#FFFBF2] border-b border-[#1A0F0A]/10 shadow-xl">
              <div className="px-6 py-8 grid gap-5">
                {['coffee', 'journey', 'menu', 'space', 'story', 'beans', 'visit'].map(id => (
                  <button key={id} onClick={() => scrollTo(id)} className="text-left font-serif text-2xl capitalize tracking-wide border-b border-[#1A0F0A]/5 pb-3">{id.replace('-', ' ')}</button>
                ))}
                <button onClick={() => scrollTo('visit')} className="mt-2 bg-[#1A0F0A] text-white rounded-full py-4 text-sm tracking-[0.18em] uppercase">Reserve a Table</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* HERO */}
      <div ref={heroRef} className="relative h-[100svh] min-h-[720px] overflow-hidden bg-[#0F0A07]">
        <motion.div style={{ y: heroY, scale: heroScale }} className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=2000&auto=format&fit=crop" alt="Cinematic coffee" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0A07]/90 via-[#0F0A07]/35 to-[#0F0A07]/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F0A07]/55 via-transparent to-transparent" />
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.4'/%3E%3C/svg%3E")` }} />
        </motion.div>

        {/* vertical side text */}
        <div className="hidden xl:flex absolute right-8 top-1/2 -translate-y-1/2 z-20 items-center gap-4 [writing-mode:vertical-lr] text-white/60 text-[10px] tracking-[0.42em] uppercase">
          <span>Kyoto — Melbourne — Lisbon</span>
          <span className="w-px h-16 bg-white/25" />
          <span>Est. 2016</span>
        </div>

        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 h-full max-w-[1440px] mx-auto px-6 lg:px-10 flex flex-col justify-end pb-14 lg:pb-16 pt-28">
          <div className="max-w-[760px]">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="inline-flex items-center gap-3 mb-6">
              <span className="w-8 h-px bg-[#C9A27A]" />
              <span className="text-[#C9A27A] text-[10px] tracking-[0.32em] uppercase font-medium">A destination, not a stop</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-white/55 text-[10px] tracking-[0.18em] uppercase ml-2"><span className="w-1 h-1 rounded-full bg-[#C9A27A] animate-pulse" /> Slow Bar • Open today 07:00–22:00</span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="font-serif font-[300] leading-[0.88] tracking-[-0.03em] text-white">
              <span className="block text-[52px] sm:text-[68px] lg:text-[92px] xl:text-[108px]">Coffee,</span>
              <span className="block text-[52px] sm:text-[68px] lg:text-[92px] xl:text-[108px] italic font-light ml-[0.08em] text-[#FFFBF2]">Crafted</span>
              <span className="block text-[52px] sm:text-[68px] lg:text-[92px] xl:text-[108px] font-light ml-[0.18em]">Slowly.</span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.8 }} className="mt-7 text-white/75 text-[15px] sm:text-[17px] leading-relaxed max-w-[520px] font-light">
              Exceptional beans. Thoughtful brewing. A place to slow down — <br className="hidden sm:block" /> where time is measured in blooms and pours, not minutes.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }} className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => scrollTo('menu')} className="group inline-flex items-center gap-3 bg-[#FFFBF2] text-[#1A0F0A] px-7 sm:px-8 py-4 rounded-full text-[11px] tracking-[0.18em] uppercase font-semibold hover:bg-white transition-colors">
                Explore Our Coffee <span className="w-7 h-7 rounded-full bg-[#1A0F0A] text-white grid place-items-center group-hover:rotate-45 transition-transform"><ArrowRight size={14} /></span>
              </button>
              <button onClick={() => scrollTo('visit')} className="inline-flex items-center gap-2 border border-white/30 text-white px-7 py-4 rounded-full text-[11px] tracking-[0.18em] uppercase font-medium backdrop-blur hover:bg-white/10 transition-colors">
                Visit Us <span className="w-1.5 h-1.5 rounded-full bg-white/80" /> Kyoto, Gion
              </button>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-10 lg:mt-12 grid grid-cols-3 gap-6 max-w-[520px] border-t border-white/15 pt-6">
              {[
                { k: '47', l: 'Single farms' },
                { k: '12 yrs', l: 'Slow roasting' },
                { k: '4.9★', l: '1,800+ reviews' },
              ].map(s => (
                <div key={s.k}>
                  <div className="font-serif text-white text-[22px] leading-none">{s.k}</div>
                  <div className="text-white/55 text-[10px] tracking-[0.16em] uppercase mt-1">{s.l}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* scroll indicator */}
        <button onClick={() => scrollTo('coffee')} className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 hidden md:flex flex-col items-center gap-3 text-white/60 hover:text-white transition-colors group">
          <span className="text-[9px] tracking-[0.32em] uppercase">Scroll</span>
          <span className="w-px h-10 bg-gradient-to-b from-white/60 to-transparent relative overflow-hidden">
            <motion.span animate={{ y: [-20, 20] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} className="absolute top-0 left-0 w-px h-6 bg-white" />
          </span>
        </button>

        {/* floating stats card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }} className="hidden lg:block absolute right-10 bottom-10 z-20 bg-[#FFFBF2]/92 backdrop-blur-xl rounded-2xl p-5 w-[300px] shadow-[0_20px_60px_rgba(0,0,0,0.35)] border border-white/50">
          <div className="flex items-center gap-3 mb-3">
            <img src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=200&auto=format&fit=crop" className="w-10 h-10 rounded-full object-cover" alt="" />
            <div>
              <div className="text-[11px] tracking-[0.16em] uppercase font-semibold text-[#1A0F0A]">Today's Pour</div>
              <div className="text-xs text-[#8A7A6E]">Ethiopia Guji • Washed • 92pts</div>
            </div>
            <span className="ml-auto w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="flex gap-1.5">
            {['apricot', 'jasmine', 'bergamot'].map(t => (
              <span key={t} className="text-[10px] tracking-wide bg-[#1A0F0A] text-[#FFFBF2] px-2.5 py-1 rounded-full capitalize">{t}</span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* OUR COFFEE */}
      <section id="coffee" className="bg-[#FFFBF2] relative">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 lg:mb-16">
            <div>
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="w-7 h-px bg-[#C9A27A]" />
                <span className="text-[10px] tracking-[0.32em] uppercase font-semibold text-[#C9A27A]">01 — Our Coffee</span>
              </div>
              <h2 className="font-serif text-[40px] lg:text-[56px] leading-[0.9] tracking-[-0.02em] font-light">
                Devotion in <br /><span className="italic font-normal text-[#8A5A2B]">every detail.</span>
              </h2>
            </div>
            <p className="max-w-[420px] text-[14px] leading-7 text-[#6B5A4F] font-light">
              We treat coffee as craftsmanship — from altitude and processing to water chemistry. Three obsessions guide everything we brew.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-7">
            {[
              {
                n: '01',
                title: 'Single Origin',
                desc: 'Micro-lots traced to a single ridge, single farmer. We pay 3× fairtrade and visit each harvest.',
                img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=900&auto=format&fit=crop',
                meta: 'Ethiopia • Colombia • Guatemala'
              },
              {
                n: '02',
                title: 'Slow Roast',
                desc: 'Our 5kg Probat whispers for 13 minutes. Light, deliberate — caramel without carbon, fruit without sourness.',
                img: 'https://images.unsplash.com/photo-1494314671902-399b18174975?q=80&w=900&auto=format&fit=crop',
                meta: '5kg Probat • 200°C curve'
              },
              {
                n: '03',
                title: 'Precise Brew',
                desc: 'TDS-monitored water, 93.0°C stability, timed pours. Espresso extracted to 20% — the sweet spot of science.',
                img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=900&auto=format&fit=crop',
                meta: '93°C • 120 TDS • 1:16 ratio'
              },
            ].map((c, i) => (
              <motion.div key={c.n} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.7 }} className="group bg-white rounded-[28px] overflow-hidden border border-[#1A0F0A]/[0.06] shadow-[0_12px_40px_rgba(26,15,10,0.06)] hover:shadow-[0_20px_50px_rgba(26,15,10,0.1)] transition-shadow">
                <div className="relative h-[300px] lg:h-[360px] overflow-hidden">
                  <img src={c.img} alt={c.title} className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 bg-white/92 backdrop-blur text-[#1A0F0A] text-[10px] tracking-[0.18em] uppercase font-semibold px-3 py-1.5 rounded-full">{c.meta}</div>
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                    <span className="font-serif text-white/90 text-[44px] leading-none font-light tracking-tight">{c.n}</span>
                    <span className="w-9 h-9 rounded-full bg-white text-[#1A0F0A] grid place-items-center group-hover:rotate-45 transition-transform"><ArrowUpRight size={16} /></span>
                  </div>
                </div>
                <div className="p-7 lg:p-8">
                  <h3 className="font-serif text-[22px] leading-none">{c.title}</h3>
                  <p className="mt-3 text-[13.5px] leading-6 text-[#6B5A4F] font-light">{c.desc}</p>
                  <div className="mt-5 flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase font-semibold text-[#C9A27A]">
                    <span className="w-6 h-px bg-[#C9A27A]" /> Learn the process
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* THE JOURNEY — sticky visual story */}
      <section id="journey" className="bg-[#1A0F0A] text-[#FFFBF2] relative overflow-clip">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <div className="flex items-center gap-4 mb-10 lg:mb-14">
            <span className="w-8 h-px bg-[#C9A27A]" />
            <span className="text-[10px] tracking-[0.32em] uppercase font-semibold text-[#C9A27A]">02 — The Journey</span>
            <span className="hidden sm:block h-px flex-1 bg-white/10 ml-2" />
            <span className="hidden md:block text-white/40 text-xs tracking-wide font-light">Scroll to follow the bean — from soil to cup</span>
          </div>

          <div className="grid lg:grid-cols-[440px_1fr] gap-10 lg:gap-16 items-start">
            {/* sticky left */}
            <div className="lg:sticky lg:top-28">
              <h2 className="font-serif text-[44px] lg:text-[56px] leading-[0.9] tracking-[-0.025em] font-light">
                A bean's <br /><span className="italic text-[#C9A27A]">quiet odyssey.</span>
              </h2>
              <p className="mt-5 text-white/60 text-[13.5px] leading-7 font-light max-w-[380px]">
                Five meditative steps. Each essential, each unhurried. Follow the transformation — linger, observe, breathe.
              </p>

              <div className="hidden lg:block mt-10 space-y-3">
                {journeySteps.map((s, idx) => (
                  <button key={s.num} onClick={() => { const el = document.querySelector(`[data-idx="${idx}"]`) as HTMLElement | null; if (el) scrollToEl(el, -120) }} className={`w-full text-left flex items-center gap-4 py-3 px-4 rounded-2xl border transition-all ${activeJourney === idx ? 'bg-white text-[#1A0F0A] border-white shadow-lg' : 'border-white/10 text-white/50 hover:border-white/20 hover:text-white/80'}`}>
                    <span className={`w-9 h-9 rounded-full grid place-items-center border text-xs font-medium ${activeJourney === idx ? 'bg-[#1A0F0A] text-white border-[#1A0F0A]' : 'border-white/15'}`}>{s.num}</span>
                    <span>
                      <span className={`block text-[13px] font-medium leading-none ${activeJourney === idx ? 'text-[#1A0F0A]' : 'text-white'}`}>{s.title}</span>
                      <span className={`text-[10px] tracking-[0.16em] uppercase ${activeJourney === idx ? 'text-[#8A7A6E]' : 'text-white/40'}`}>{s.subtitle}</span>
                    </span>
                    {activeJourney === idx && <span className="ml-auto w-2 h-2 rounded-full bg-[#C9A27A] animate-pulse" />}
                  </button>
                ))}
              </div>

              {/* progress */}
              <div className="hidden lg:flex mt-8 items-center gap-3">
                <div className="flex-1 h-px bg-white/15 relative overflow-hidden rounded-full">
                  <motion.div className="absolute left-0 top-0 bottom-0 bg-[#C9A27A]" style={{ width: `${((activeJourney + 1) / journeySteps.length) * 100}%` }} transition={{ duration: 0.5 }} />
                </div>
                <span className="text-[11px] tracking-[0.16em] uppercase text-white/40">0{activeJourney + 1} / 05</span>
              </div>
            </div>

            {/* right steps */}
            <div className="space-y-8 lg:space-y-10">
              {journeySteps.map((step, i) => {
                const Icon = step.icon
                return (
                  <motion.div key={step.num} data-idx={i} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.7 }} className={`group relative overflow-hidden rounded-[28px] bg-[#221510] border ${activeJourney === i ? 'border-[#C9A27A]/30 shadow-[0_20px_60px_rgba(0,0,0,0.5)]' : 'border-white/[0.06]'} transition-all`}>
                    <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-0">
                      <div className="relative h-[320px] md:h-[380px] overflow-hidden">
                        <img src={step.image} alt={step.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.1s]" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                        <div className="absolute top-4 left-4 flex items-center gap-2">
                          <span className="w-8 h-8 rounded-full bg-white text-[#1A0F0A] grid place-items-center"><Icon size={14} /></span>
                          <span className="bg-[#C9A27A] text-[#1A0F0A] text-[10px] tracking-[0.16em] uppercase font-bold px-2.5 py-1 rounded-full">{step.num}</span>
                        </div>
                        <div className="absolute bottom-4 left-4 right-4">
                          <div className="inline-flex items-center gap-2 text-white/70 text-[10px] tracking-[0.18em] uppercase bg-black/30 backdrop-blur px-2.5 py-1 rounded-full border border-white/10">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A27A] animate-pulse" /> {step.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="p-7 lg:p-8 flex flex-col justify-center">
                        <div className="font-serif text-[28px] leading-none">{step.title}</div>
                        <div className="mt-1 text-[#C9A27A] text-[10px] tracking-[0.22em] uppercase font-semibold">{step.subtitle}</div>
                        <p className="mt-4 text-white/65 text-[13.5px] leading-6 font-light">{step.desc}</p>
                        <div className="mt-6 flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase font-medium text-white/50 group-hover:text-white transition-colors">
                          <span className="w-7 h-px bg-white/20 group-hover:bg-white/40 transition-colors" /> Step 0{i + 1}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SIGNATURE MENU */}
      <section id="menu" className="bg-[#FFFBF2] relative">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="w-7 h-px bg-[#C9A27A]" />
                <span className="text-[10px] tracking-[0.32em] uppercase font-semibold text-[#C9A27A]">03 — Signature Menu</span>
              </div>
              <h2 className="font-serif text-[40px] lg:text-[56px] leading-[0.9] tracking-[-0.02em] font-light">
                Brewed with <br /><span className="italic text-[#8A5A2B]">intention.</span>
              </h2>
            </div>
            <p className="max-w-[420px] text-[14px] leading-7 text-[#6B5A4F] font-light">Each drink is a composition — ratio, temperature, time. Served in Aya ceramic, never paper, always to stay.</p>
          </div>

          <div className="flex flex-wrap gap-2 mb-8 p-1 bg-[#1A0F0A]/[0.04] rounded-full w-fit border border-[#1A0F0A]/5">
            {cats.map(c => (
              <button key={c} onClick={() => setActiveCat(c)} className={`px-5 py-2 rounded-full text-[11px] tracking-[0.14em] uppercase font-semibold transition-all ${activeCat === c ? 'bg-[#1A0F0A] text-[#FFFBF2] shadow' : 'text-[#6B5A4F] hover:text-[#1A0F0A]'}`}>{c}</button>
            ))}
          </div>

          {loadingMenu ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="animate-pulse bg-white rounded-[24px] overflow-hidden border border-[#1A0F0A]/5">
                  <div className="h-[240px] bg-[#EDE6DC]" />
                  <div className="p-6 space-y-3"><div className="h-4 bg-[#EDE6DC] rounded w-2/3" /><div className="h-3 bg-[#EDE6DC] rounded" /><div className="h-3 bg-[#EDE6DC] rounded w-5/6" /></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {filtered.map((item, idx) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.06 }} className="group bg-white rounded-[28px] overflow-hidden border border-[#1A0F0A]/[0.06] shadow-[0_10px_30px_rgba(26,15,10,0.06)] hover:shadow-[0_18px_40px_rgba(26,15,10,0.10)] hover:-translate-y-1 transition-all duration-500 flex flex-col">
                  <div className="relative h-[240px] overflow-hidden">
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="bg-white/95 backdrop-blur text-[#1A0F0A] text-[10px] tracking-[0.14em] uppercase font-bold px-2.5 py-1 rounded-full">{item.category}</span>
                      {item.badge && <span className="bg-[#C9A27A] text-[#1A0F0A] text-[10px] tracking-[0.14em] uppercase font-bold px-2.5 py-1 rounded-full">{item.badge}</span>}
                    </div>
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#1A0F0A]/80 backdrop-blur text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight size={14} />
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <span className="text-white font-serif text-[11px] tracking-[0.18em] uppercase bg-black/35 backdrop-blur px-2.5 py-1 rounded-full border border-white/15">Lento House</span>
                      <span className="bg-[#FFFBF2] text-[#1A0F0A] font-semibold text-sm px-3 py-1 rounded-full">{item.price}</span>
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-serif text-[20px] leading-none">{item.name}</h3>
                    <p className="mt-2 text-[13px] leading-6 text-[#6B5A4F] font-light line-clamp-2 flex-1">{item.description}</p>
                    <button onClick={() => { setTrayCount(c => c + 1); setToast(`${item.name} — added to your tray`) }} className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#1A0F0A] text-[#FFFBF2] rounded-full py-3 text-[11px] tracking-[0.16em] uppercase font-semibold hover:bg-[#2B1B12] transition-colors">
                      Add to Tray <span className="w-6 h-6 rounded-full bg-white text-[#1A0F0A] grid place-items-center text-[12px]">+</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap gap-3 justify-center">
            <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase font-medium text-[#8A7A6E] bg-white border border-[#1A0F0A]/10 px-4 py-2 rounded-full">Oat • Soy • Dairy — always fresh</span>
            <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase font-medium text-[#8A7A6E] bg-white border border-[#1A0F0A]/10 px-4 py-2 rounded-full">Single origin espresso +¥80</span>
          </div>
        </div>
      </section>

      {/* OUR SPACE — gallery */}
      <section id="space" className="bg-[#FDF6EC] border-y border-[#1A0F0A]/[0.06]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-16 items-start mb-10">
            <div>
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="w-7 h-px bg-[#C9A27A]" />
                <span className="text-[10px] tracking-[0.32em] uppercase font-semibold text-[#C9A27A]">04 — Our Space</span>
              </div>
              <h2 className="font-serif text-[40px] lg:text-[56px] leading-[0.88] tracking-[-0.02em] font-light">
                A room to <br /><span className="italic text-[#8A5A2B]">breathe, linger,</span> <br />belong.
              </h2>
            </div>
            <div className="lg:pt-10">
              <p className="text-[14px] leading-7 text-[#6B5A4F] font-light max-w-[460px]">
                Timber, linen, and soft amber light. No laptops after 11am, no takeaway cups. Vinyl only. A deliberate analogue pause in Gion's quiet lane.
              </p>
              <div className="mt-6 flex gap-6 text-[11px] tracking-[0.14em] uppercase font-semibold">
                <span className="flex items-center gap-2 text-[#1A0F0A]"><span className="w-1.5 h-1.5 rounded-full bg-[#C9A27A]" /> 28 Seats</span>
                <span className="flex items-center gap-2 text-[#1A0F0A]"><span className="w-1.5 h-1.5 rounded-full bg-[#C9A27A]" /> Courtyard</span>
                <span className="flex items-center gap-2 text-[#1A0F0A]"><span className="w-1.5 h-1.5 rounded-full bg-[#C9A27A]" /> Vinyl</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-3 lg:gap-4 auto-rows-[220px] lg:auto-rows-[300px]">
            {spaceImages.map((img, i) => (
              <motion.button key={i} onClick={() => setLightbox(img.src)} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className={`group relative overflow-hidden rounded-[20px] lg:rounded-[24px] ${i === 0 ? 'col-span-12 lg:col-span-8' : ''} ${i === 1 ? 'col-span-6 lg:col-span-4' : ''} ${i === 2 ? 'col-span-6 lg:col-span-4' : ''} ${i === 3 ? 'col-span-12 lg:col-span-4' : ''} ${i === 4 ? 'col-span-12 lg:col-span-4' : ''} ${i === 5 ? 'col-span-12 lg:col-span-8' : ''} text-left`}>
                <img src={img.src} alt={img.cap} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-4 lg:p-5 flex items-end justify-between">
                  <span className="text-white text-[12px] lg:text-[13px] tracking-wide font-light bg-black/30 backdrop-blur px-3 py-1.5 rounded-full border border-white/15">{img.cap}</span>
                  <span className="hidden sm:grid w-8 h-8 rounded-full bg-white text-[#1A0F0A] place-items-center opacity-0 group-hover:opacity-100 transition-opacity"><ArrowUpRight size={14} /></span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section id="story" className="bg-[#FFFBF2]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-16 items-center">
            <div className="relative">
              <div className="relative rounded-[28px] overflow-hidden aspect-[4/5] lg:aspect-[4/4.6] bg-[#EDE6DC]">
                <img src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1200&auto=format&fit=crop" alt="Our story" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 bg-[#FFFBF2]/95 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-4 border border-white/60 shadow-lg">
                  <img src="https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=200&auto=format&fit=crop" className="w-14 h-14 rounded-xl object-cover" alt="" />
                  <div>
                    <div className="text-[11px] tracking-[0.16em] uppercase font-bold">Haru & Mira — Founders</div>
                    <div className="text-xs text-[#8A7A6E] font-light">Kyoto → Melbourne → Gion</div>
                  </div>
                  <span className="ml-auto text-[10px] tracking-[0.16em] uppercase bg-[#1A0F0A] text-white px-3 py-1.5 rounded-full">Since 2016</span>
                </div>
              </div>
              <div className="hidden lg:block absolute -right-6 -bottom-6 bg-[#1A0F0A] text-[#FFFBF2] rounded-2xl p-6 w-[280px] shadow-2xl">
                <div className="text-[11px] tracking-[0.18em] uppercase text-[#C9A27A] font-semibold">In their words</div>
                <div className="font-serif text-[16px] leading-6 italic mt-2 font-light">“We wanted a café that feels like a favourite record — warm, a little imperfect, better the longer you stay.”</div>
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="w-7 h-px bg-[#C9A27A]" />
                <span className="text-[10px] tracking-[0.32em] uppercase font-semibold text-[#C9A27A]">05 — Our Story</span>
              </div>
              <h2 className="font-serif text-[38px] lg:text-[48px] leading-[0.92] tracking-[-0.02em] font-light">
                Craft, <span className="italic text-[#8A5A2B]">patience,</span> <br />and a little stubbornness.
              </h2>

              <div className="mt-6 space-y-4 text-[14px] leading-7 text-[#4A3A30] font-light">
                <p className="first-letter:font-serif first-letter:text-[56px] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:font-light">LENTO began as a one-group bar on a Kyoto alley, pulling shots for neighbours who had nowhere to sit and no reason to rush. For two years we served exactly two drinks: espresso and pour-over.</p>
                <p>That constraint taught us everything. When you only do two things, you learn to do them extraordinarily well — to chase the last 2% that separates good from unforgettable.</p>
                <p>Today we still roast in 5-kilo batches, still cup every lot blind, still close early on Thursdays to calibrate. Hospitality is our craft as much as coffee: remembering your name, your usual, the way you take your water.</p>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4">
                {[
                  { k: '47', l: 'Partner farms', sub: 'direct trade' },
                  { k: '1', l: 'Roast at a time', sub: '5kg Probat' },
                  { k: '0', l: 'Compromise', sub: 'since day one' },
                ].map(s => (
                  <div key={s.l} className="bg-white rounded-2xl p-4 border border-[#1A0F0A]/5 text-center">
                    <div className="font-serif text-[28px] leading-none">{s.k}</div>
                    <div className="text-[11px] tracking-[0.12em] uppercase font-semibold mt-1">{s.l}</div>
                    <div className="text-[10px] text-[#8A7A6E]">{s.sub}</div>
                  </div>
                ))}
              </div>

              <button onClick={() => setToast('Our full journal — coming soon')} className="mt-8 inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase font-semibold border border-[#1A0F0A] rounded-full px-6 py-3 hover:bg-[#1A0F0A] hover:text-white transition-colors">
                Read our journal <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED BEANS */}
      <section id="beans" className="bg-[#1A0F0A] text-[#FFFBF2]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="w-7 h-px bg-[#C9A27A]" />
                <span className="text-[10px] tracking-[0.32em] uppercase font-semibold text-[#C9A27A]">06 — Featured Beans</span>
              </div>
              <h2 className="font-serif text-[40px] lg:text-[56px] leading-[0.9] tracking-[-0.02em] font-light">Bags worth <span className="italic text-[#C9A27A]">lingering over.</span></h2>
            </div>
            <p className="max-w-[420px] text-white/60 text-[13.5px] leading-7 font-light">Seasonal, traceable, roasted to rest 10 days before it reaches you. Whole bean, 200g compostable pouches. Ships Kyoto-wide, or pick up and stay for a cup.</p>
          </div>

          {loadingBeans ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="animate-pulse bg-[#221510] rounded-[24px] h-[420px] border border-white/5" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {beans.map((b, idx) => (
                <motion.div key={b.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.06 }} onClick={() => setSelectedBean(b)} className="group cursor-pointer bg-[#221510] rounded-[28px] overflow-hidden border border-white/10 hover:border-[#C9A27A]/30 hover:bg-[#2A1B13] transition-all flex flex-col">
                  <div className="relative h-[240px] overflow-hidden">
                    <img src={b.image_url} alt={b.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="bg-[#FFFBF2] text-[#1A0F0A] text-[10px] tracking-[0.14em] uppercase font-bold px-2.5 py-1 rounded-full">{b.origin}</span>
                      {b.featured && <span className="bg-[#C9A27A] text-[#1A0F0A] text-[10px] tracking-[0.14em] uppercase font-bold px-2.5 py-1 rounded-full">Staff Pick</span>}
                    </div>
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white text-[#1A0F0A] grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity"><ArrowUpRight size={14} /></div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <span className="text-white/80 text-[11px] tracking-[0.16em] uppercase bg-black/30 backdrop-blur px-2.5 py-1 rounded-full border border-white/10">{b.process} • {b.altitude}</span>
                      <span className="bg-[#FFFBF2] text-[#1A0F0A] text-sm font-semibold px-3 py-1 rounded-full">{b.price}</span>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="font-serif text-[19px] leading-none">{b.name}</h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {b.tasting_notes.split(',').map(n => (
                        <span key={n.trim()} className="text-[10px] tracking-wide bg-white/10 text-white/80 border border-white/10 px-2.5 py-1 rounded-full capitalize">{n.trim()}</span>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <span className="text-[10px] tracking-[0.16em] uppercase text-white/40 font-semibold">{b.roast_level}</span>
                      <span className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <span className="block h-full bg-gradient-to-r from-[#C9A27A] to-[#8A5A2B] rounded-full" style={{ width: `${b.roast_value}%` }} />
                      </span>
                      <span className="text-[10px] text-white/40">{b.roast_value}%</span>
                    </div>
                    <button className="mt-5 w-full bg-[#FFFBF2] text-[#1A0F0A] rounded-full py-3 text-[11px] tracking-[0.16em] uppercase font-semibold group-hover:bg-white transition-colors">View Details</button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          <div className="mt-8 text-center">
            <button onClick={() => setToast('Full bean archive — opening winter 2026')} className="inline-flex items-center gap-2 border border-white/15 text-white/80 px-6 py-3 rounded-full text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-white hover:text-[#1A0F0A] transition-colors">View full collection <ArrowRight size={14} /></button>
          </div>
        </div>
      </section>

      {/* VISIT US */}
      <section id="visit" className="bg-[#FFFBF2]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-12 items-start">
            <div>
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="w-7 h-px bg-[#C9A27A]" />
                <span className="text-[10px] tracking-[0.32em] uppercase font-semibold text-[#C9A27A]">07 — Visit Us</span>
              </div>
              <h2 className="font-serif text-[40px] lg:text-[54px] leading-[0.9] tracking-[-0.02em] font-light">
                Find us <span className="italic text-[#8A5A2B]">down the quiet lane.</span>
              </h2>

              <div className="mt-8 grid sm:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-[#1A0F0A]/5">
                  <div className="w-9 h-9 rounded-full bg-[#1A0F0A] text-white grid place-items-center mb-4"><MapPin size={16} /></div>
                  <div className="text-[11px] tracking-[0.16em] uppercase font-bold">Address</div>
                  <div className="mt-2 text-[14px] leading-6 text-[#4A3A30] font-light">LENTO Coffee Atelier<br />42 Shijo-dori, Gion<br />Kyoto 605-0074 — 2F, timber door</div>
                  <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase font-semibold text-[#C9A27A] hover:text-[#8A5A2B]">Open in Maps <ArrowUpRight size={12} /></a>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-[#1A0F0A]/5">
                  <div className="w-9 h-9 rounded-full bg-[#1A0F0A] text-white grid place-items-center mb-4"><Clock size={16} /></div>
                  <div className="text-[11px] tracking-[0.16em] uppercase font-bold">Hours</div>
                  <div className="mt-2 space-y-1.5 text-sm">
                    {["Mon–Fri — 07:00–18:00", "Sat–Sun — 08:00–22:00", "Thu — 07:00–14:00 (calibration)"].map(l => (
                      <div key={l} className="flex justify-between text-[13px]"><span className="text-[#4A3A30] font-light">{l.split(" — ")[0]}</span><span className="text-[#1A0F0A] font-medium">{l.split(" — ")[1]}</span></div>
                    ))}
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Open now — slow bar</div>
                </div>
              </div>

              <div className="mt-6 bg-[#1A0F0A] text-[#FFFBF2] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <div className="text-[11px] tracking-[0.16em] uppercase font-semibold text-[#C9A27A]">Reservations & wholesale</div>
                  <div className="mt-2 flex flex-wrap gap-3 text-sm font-light">
                    <a href="tel:+81751234567" className="inline-flex items-center gap-2 hover:text-[#C9A27A] transition-colors"><Phone size={14} /> +81 75-123-4567</a>
                    <a href="mailto:hello@lento.coffee" className="inline-flex items-center gap-2 hover:text-[#C9A27A] transition-colors"><Mail size={14} /> hello@lento.coffee</a>
                  </div>
                </div>
                <button onClick={() => setToast('Reservation — our team will confirm shortly')} className="bg-[#FFFBF2] text-[#1A0F0A] px-6 py-3 rounded-full text-[11px] tracking-[0.16em] uppercase font-bold hover:bg-white transition-colors">Reserve</button>
              </div>

              <div className="mt-6 flex items-center gap-3 text-[11px] tracking-[0.14em] uppercase font-medium">
                <span className="text-[#8A7A6E]">Follow</span>
                <a href="#" className="border border-[#1A0F0A]/15 rounded-full px-3 py-1.5 hover:bg-[#1A0F0A] hover:text-white transition-colors">Instagram</a>
                <a href="#" className="border border-[#1A0F0A]/15 rounded-full px-3 py-1.5 hover:bg-[#1A0F0A] hover:text-white transition-colors">Journal</a>
              </div>
            </div>

            {/* map */}
            <div className="relative rounded-[28px] overflow-hidden bg-[#E8DDD0] border border-[#1A0F0A]/5 h-[520px] lg:h-[640px] shadow-[0_20px_50px_rgba(26,15,10,0.12)]">
              <div className="absolute inset-0 opacity-60" style={{ backgroundImage: `url("https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1200&auto=format&fit=crop")`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'grayscale(0.2) sepia(0.2) contrast(0.9)' }} />
              <div className="absolute inset-0 bg-[#FFFBF2]/40 backdrop-blur-[1px]" />
              {/* decorative map lines */}
              <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 600">
                <path d="M20 120 H380 M20 240 H380 M20 360 H380 M20 480 H380 M80 20 V580 M200 20 V580 M320 20 V580" stroke="#1A0F0A" strokeWidth="0.7" fill="none" />
                <circle cx="200" cy="300" r="90" stroke="#C9A27A" strokeWidth="1" fill="none" strokeDasharray="6 6" />
              </svg>
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} className="w-14 h-14 rounded-full bg-[#1A0F0A] text-white grid place-items-center shadow-xl border-4 border-white">
                  <Coffee size={18} />
                </motion.div>
                <div className="mt-3 bg-white rounded-2xl px-4 py-3 shadow-xl border border-[#1A0F0A]/5 text-center w-[220px]">
                  <div className="font-serif text-[14px] leading-none">LENTO — Gion</div>
                  <div className="text-[11px] text-[#8A7A6E] mt-1">Shijo-dori, timber door 2F</div>
                  <div className="mt-2 flex gap-2 justify-center">
                    <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-1 rounded-full"><span className="w-1 h-1 rounded-full bg-emerald-500" /> Open</span>
                    <span className="text-[10px] bg-[#1A0F0A] text-white px-2 py-1 rounded-full">2 min from Gion-Shijo</span>
                  </div>
                </div>
                <div className="w-px h-8 bg-[#1A0F0A]/20 -mt-1" />
              </div>
              <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur rounded-2xl p-3 flex items-center gap-3 border border-[#1A0F0A]/5">
                <img src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?q=80&w=200&auto=format&fit=crop" className="w-12 h-12 rounded-xl object-cover hidden sm:block" alt="" />
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-medium truncate">Get directions — we’ll keep a seat warm</div>
                  <div className="text-[11px] text-[#8A7A6E]">Look for the linen noren & cedar scent</div>
                </div>
                <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#1A0F0A] text-white grid place-items-center shrink-0"><ArrowUpRight size={16} /></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#1A0F0A]">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=2000&auto=format&fit=crop" alt="" className="w-full h-full object-cover opacity-[0.22]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A0F0A] via-[#1A0F0A]/70 to-[#1A0F0A]/40" />
        </div>
        <div className="relative max-w-[1440px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[#C9A27A] text-[10px] tracking-[0.32em] uppercase font-semibold mb-4">
              <span className="w-6 h-px bg-[#C9A27A]" /> Final Pour
            </div>
            <h2 className="font-serif text-[42px] lg:text-[64px] leading-[0.9] tracking-[-0.02em] font-light text-[#FFFBF2]">
              Your next <span className="italic text-[#C9A27A]">favorite cup</span> <br />is waiting.
            </h2>
            <p className="mt-5 text-white/60 text-[14px] leading-7 font-light max-w-[520px]">Walk in, slow down, let us pour. Or take a bag home and recreate the ritual — we’ll write the recipe on the pouch, by hand.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => scrollTo('visit')} className="inline-flex items-center gap-3 bg-[#FFFBF2] text-[#1A0F0A] px-8 py-4 rounded-full text-[11px] tracking-[0.18em] uppercase font-bold hover:bg-white transition-colors">Find Us <ArrowRight size={14} /></button>
              <button onClick={() => scrollTo('menu')} className="inline-flex items-center gap-2 border border-white/20 text-white px-8 py-4 rounded-full text-[11px] tracking-[0.18em] uppercase font-medium hover:bg-white/10 transition-colors backdrop-blur">Explore Menu</button>
            </div>
          </div>

          <div className="mt-12 lg:mt-16 grid sm:grid-cols-3 gap-4 max-w-3xl">
            {[
              { l: 'No reservations needed', d: 'Just wander in — we save seats for walk-ins' },
              { l: 'Beans to go', d: '200g pouches, hand-labelled, ground to order' },
              { l: 'Wholesale & events', d: 'We supply a handful of kitchens we love' },
            ].map(f => (
              <div key={f.l} className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-5">
                <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[#FFFBF2]">{f.l}</div>
                <div className="text-[12px] leading-5 text-white/60 mt-1.5 font-light">{f.d}</div>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col lg:flex-row gap-6 lg:items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white text-[#1A0F0A] grid place-items-center font-serif text-[13px] tracking-[0.18em] font-semibold">L</div>
              <div>
                <div className="text-white font-serif tracking-[0.18em] text-[13px]">LENTO</div>
                <div className="text-white/40 text-[10px] tracking-[0.2em] uppercase">Coffee Atelier — Kyoto Gion</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px] tracking-[0.14em] uppercase font-medium text-white/50">
              <span>© {new Date().getFullYear()} LENTO Atelier</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Journal</a>
              <a href="#" className="hover:text-white transition-colors">Wholesale</a>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER mini */}
      <div className="bg-[#FFFBF2] border-t border-[#1A0F0A]/5">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="text-[13px] text-[#4A3A30] font-light">Letters from the roastery — new lots, brew notes, quiet news. No spam, unsubscribe anytime.</div>
          <form onSubmit={(e) => { e.preventDefault(); if (!email.includes('@')) { setToast('Please enter a valid email'); return } setToast('Welcome to the LENTO letters — check your inbox'); setEmail('') }} className="flex items-center gap-2 w-full md:w-auto">
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" className="flex-1 md:w-[280px] bg-white border border-[#1A0F0A]/10 rounded-full px-5 py-3 text-sm outline-none focus:border-[#C9A27A] placeholder:text-[#8A7A6E]/60" />
            <button type="submit" className="bg-[#1A0F0A] text-white rounded-full px-6 py-3 text-[11px] tracking-[0.16em] uppercase font-semibold hover:bg-[#2B1B12] transition-colors">Join</button>
          </form>
        </div>
      </div>

      {/* Bean modal */}
      <AnimatePresence>
        {selectedBean && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-[#1A0F0A]/60 backdrop-blur-sm p-4 lg:p-8 grid place-items-center" onClick={() => setSelectedBean(null)}>
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onClick={e => e.stopPropagation()} className="bg-[#FFFBF2] rounded-[28px] overflow-hidden w-full max-w-[900px] max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="grid md:grid-cols-[1.05fr_0.95fr]">
                <div className="relative h-[360px] md:h-auto md:min-h-[500px]">
                  <img src={selectedBean.image_url} alt={selectedBean.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  <button onClick={() => setSelectedBean(null)} className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/90 backdrop-blur grid place-items-center hover:bg-white transition-colors"><X size={16} /></button>
                  <div className="absolute bottom-4 left-4 right-4 flex gap-2 flex-wrap">
                    <span className="bg-white text-[#1A0F0A] px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wide">{selectedBean.origin}</span>
                    <span className="bg-[#1A0F0A] text-white px-3 py-1.5 rounded-full text-[11px] tracking-wide">{selectedBean.process}</span>
                  </div>
                </div>
                <div className="p-7 lg:p-8">
                  <div className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#C9A27A]">{selectedBean.altitude} • {selectedBean.roast_level} Roast</div>
                  <h3 className="font-serif text-[32px] leading-none mt-2">{selectedBean.name}</h3>
                  <div className="mt-3 flex gap-1.5 flex-wrap">
                    {selectedBean.tasting_notes.split(',').map(n => (
                      <span key={n} className="text-xs bg-[#1A0F0A] text-[#FFFBF2] px-3 py-1 rounded-full capitalize">{n.trim()}</span>
                    ))}
                  </div>
                  <div className="mt-6 space-y-4 text-[13.5px] leading-6 text-[#4A3A30] font-light">
                    <p>This lot was fermented 36 hours washed, then dried on raised beds for 18 days under shade — lending its crystalline acidity and tea-like clarity. Best at 1:16, 93°C, 3:30 draw.</p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="bg-white rounded-2xl p-4 border border-[#1A0F0A]/5"><div className="text-[10px] tracking-[0.16em] uppercase font-bold text-[#8A7A6E]">Roast profile</div><div className="mt-2 h-2 bg-[#EDE6DC] rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-[#C9A27A] to-[#8A5A2B] rounded-full" style={{ width: `${selectedBean.roast_value}%` }} /></div><div className="mt-1 text-xs text-[#6B5A4F]">{selectedBean.roast_level} — {selectedBean.roast_value}% development</div></div>
                      <div className="bg-white rounded-2xl p-4 border border-[#1A0F0A]/5"><div className="text-[10px] tracking-[0.16em] uppercase font-bold text-[#8A7A6E]">Brew recipe</div><div className="text-sm font-medium mt-1">15g → 240g • 3:30</div><div className="text-xs text-[#6B5A4F]">V60 • 92-93°C</div></div>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-4">
                    <div><div className="text-[11px] tracking-[0.14em] uppercase text-[#8A7A6E] font-semibold">200g — whole bean</div><div className="font-serif text-[22px]">{selectedBean.price}</div></div>
                    <button onClick={() => { setTrayCount(c => c + 1); setToast(`${selectedBean.name} added to tray`); setSelectedBean(null) }} className="flex-1 max-w-[220px] bg-[#1A0F0A] text-white rounded-full py-3 text-[11px] tracking-[0.16em] uppercase font-bold hover:bg-[#2B1B12] transition-colors">Add to Tray</button>
                  </div>
                  <button onClick={() => setSelectedBean(null)} className="mt-3 w-full border border-[#1A0F0A]/10 rounded-full py-3 text-[11px] tracking-[0.16em] uppercase font-semibold hover:bg-[#1A0F0A] hover:text-white transition-colors">Close</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lightbox && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-[#0F0A07]/85 backdrop-blur p-4 lg:p-10 grid place-items-center" onClick={() => setLightbox(null)}>
            <motion.img initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }} src={lightbox} alt="Gallery" className="max-w-full max-h-[86vh] rounded-2xl object-contain shadow-2xl" />
            <button onClick={() => setLightbox(null)} className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white text-[#1A0F0A] grid place-items-center"><X size={18} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
