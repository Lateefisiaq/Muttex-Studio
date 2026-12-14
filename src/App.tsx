import { Suspense, lazy, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Film,
  Image as ImageIcon,
  Inbox,
  Layers,
  Menu,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CATALOG_SECTIONS,
  CO_FOUNDER_PROFILE,
  FOUNDER_PROFILE,
  STUDIO_EMAIL,
  STUDIO_LOGO_URL,
  STUDIO_MANIFEST,
  STUDIO_PROJECTS,
  type ProjectCategory,
  type StudioProject,
} from './data/studioData';
import type { StudioRoute } from './components/AboutStudioPage';
import { CadBlueprintPreview } from './components/CadBlueprintPreview';
import { InteractiveClayCompare } from './components/InteractiveClayCompare';
import { ResilientImage } from './components/ResilientImage';
import { ScrollInquiryPrompt } from './components/ScrollInquiryPrompt';
import { getOptimizedThumbUrl } from './utils/media';

const AboutStudioPage = lazy(() =>
  import('./components/AboutStudioPage').then((m) => ({ default: m.AboutStudioPage }))
);
const ContactInquiryPage = lazy(() =>
  import('./components/ContactInquiryPage').then((m) => ({ default: m.ContactInquiryPage }))
);
const LeadershipProfilePage = lazy(() =>
  import('./components/LeadershipProfilePage').then((m) => ({
    default: m.LeadershipProfilePage,
  }))
);
const ProjectInspectorModal = lazy(() =>
  import('./components/ProjectInspectorModal').then((m) => ({
    default: m.ProjectInspectorModal,
  }))
);
const StudioInboxPage = lazy(() =>
  import('./components/StudioInboxPage').then((m) => ({ default: m.StudioInboxPage }))
);

const INITIAL_SECTION_ITEMS = 9;
const LOAD_MORE_STEP = 18;

const CATEGORIES: ProjectCategory[] = [
  'All Sections',
  'Animation',
  '3D Printed',
  '3D Model',
  'Sculpt',
  'Other',
];

type HeroShowcaseItem =
  | {
      id: string;
      label: string;
      kind: 'video';
      src: string;
      caption: string;
      spec: string;
    }
  | {
      id: string;
      label: string;
      kind: 'image';
      src: string;
      caption: string;
      spec: string;
    }
  | {
      id: string;
      label: string;
      kind: '3d';
      frontSrc: string;
      bottomSrc: string;
      frontLabel: string;
      bottomLabel: string;
      caption: string;
      spec: string;
    };

const HERO_SHOWCASE: HeroShowcaseItem[] = [
  {
    id: 'lamborghini-reel',
    label: 'Lamborghini Reel',
    kind: 'video',
    src: '/assets/aistudio/lamborghini_427f66d2.mp4',
    caption: 'Lamborghini Revuelto Studio Showcase',
    spec: '174,000 tris · 4K Clearcoat',
  },
  {
    id: 'suv-reel',
    label: 'Concept SUV Reel',
    kind: 'video',
    src: '/assets/aistudio/3d_car_modeling_for_game_ready_unity_unreal_engine_vehicle_fe85684b.mp4',
    caption: 'Concept Off-Road SUV Turntable',
    spec: '132,000 tris · UE5 & Unity',
  },
  {
    id: 'coupe-interior',
    label: 'Sports Coupe',
    kind: 'image',
    src: '/assets/aistudio/realistic_3d_car_modeling_for_game_ready_unity_unreal_engine_vehicle_387e078a.png',
    caption: 'Sports Coupe & Carbon Interior',
    spec: '165,000 tris · 4K PBR',
  },
  {
    id: 'm60-reel',
    label: 'M60 LMG Reel',
    kind: 'video',
    src: '/assets/aistudio/0001-0250_c960ee6f.mp4',
    caption: 'M60 Light Machine Gun Studio Sweep',
    spec: '44,800 tris · Hard Surface',
  },
  {
    id: 'live-3d',
    label: 'Interactive 3D',
    kind: '3d',
    frontSrc: '/assets/aistudio/544917560_122101353837005862_5094560112239719664_n_2f0f677c.jpg',
    bottomSrc: '/assets/aistudio/545842530_122101353939005862_5437650192361772089_n_75b276d4.jpg',
    frontLabel: 'Front 3/4 Clay',
    bottomLabel: 'Undercarriage Axles',
    caption: 'Lifted 4x4 Pickup Chassis Comparison',
    spec: 'Drag Split · Side-by-Side',
  },
];

const VALID_ROUTES: StudioRoute[] = [
  '/',
  '/work',
  '/about',
  '/founder',
  '/co-founder',
  '/contact',
  '/inbox',
];

function parseRoute(pathname: string): StudioRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as StudioRoute) ? (clean as StudioRoute) : '/';
}

export default function App() {
  const [route, setRoute] = useState<StudioRoute>(() => parseRoute(window.location.pathname));

  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All Sections');
  const [projectSearch, setProjectSearch] = useState('');
  const [inspectedProject, setInspectedProject] = useState<StudioProject | null>(null);

  // Hero 3D showcase active tab
  const [heroPresetIdx, setHeroPresetIdx] = useState(0);

  // Mobile nav drawer
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Progressive section display counts (prevents connection bursts on large sections)
  const [sectionVisibleCounts, setSectionVisibleCounts] = useState<Record<string, number>>({});

  // Pre-filled brief parameters when coming from "Request Similar Asset"
  const [inquiryInitialService, setInquiryInitialService] = useState<string | undefined>(undefined);
  const [inquiryInitialNotes, setInquiryInitialNotes] = useState<string | undefined>(undefined);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (nextRoute: StudioRoute, categoryFilter?: ProjectCategory) => {
    if (categoryFilter) {
      setSelectedCategory(categoryFilter);
    }
    if (nextRoute !== route) {
      window.history.pushState(null, '', nextRoute);
      setRoute(nextRoute);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const query = projectSearch.trim().toLowerCase();

  const matchesSearch = (project: StudioProject) =>
    !query ||
    project.title.toLowerCase().includes(query) ||
    project.subtitle.toLowerCase().includes(query) ||
    project.category.toLowerCase().includes(query) ||
    project.software.some((s) => s.toLowerCase().includes(query));

  const visibleSections = CATALOG_SECTIONS.filter(
    (section) => selectedCategory === 'All Sections' || section.id === selectedCategory
  )
    .map((section) => ({
      ...section,
      items: STUDIO_PROJECTS.filter((p) => p.category === section.id && matchesSearch(p)),
    }))
    .filter((section) => section.items.length > 0);

  const activeHeroItem = HERO_SHOWCASE[heroPresetIdx] || HERO_SHOWCASE[0];

  const handleRequestSimilar = (project: StudioProject) => {
    setInspectedProject(null);
    setInquiryInitialService(
      project.category === '3D Printed'
        ? '3D Print Engineering & Articulated Collectibles'
        : project.category === 'Animation'
          ? '3D Animation, Environments & Product Visualization'
          : 'Hard-Surface & Vehicle Production'
    );
    setInquiryInitialNotes(
      `Interested in a production scope similar to "${project.title}" (${project.deliverables}).`
    );
    navigateTo('/contact');
  };

  const renderProjectCard = (project: StudioProject) => {
    const showImage = project.mediaType === 'image' && Boolean(project.mediaSrc);
    const showVideo = project.mediaType === 'video' && Boolean(project.mediaSrc);
    const videoPoster =
      getOptimizedThumbUrl(project.posterSrc || project.mediaSrc) || project.posterSrc;

    return (
      <article
        key={project.id}
        className="group rounded-2xl border border-[#E2DDD2] bg-white hover:border-[#D96214]/70 hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col shadow-xs"
      >
        <div className="relative aspect-video w-full border-b border-[#ECE8DF] bg-[#F3EFE6] overflow-hidden">
          {showVideo ? (
            <video
              src={project.mediaSrc}
              poster={videoPoster}
              controls
              muted
              loop
              playsInline
              preload="none"
              aria-label={project.title}
              className="w-full h-full object-cover bg-[#191816]"
            />
          ) : showImage ? (
            <button
              type="button"
              onClick={() => setInspectedProject(project)}
              className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96214]"
              aria-label={`Inspect ${project.title}`}
            >
              <ResilientImage
                src={project.mediaSrc}
                alt={project.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setInspectedProject(project)}
              className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96214]"
              aria-label={`Inspect 3D topology of ${project.title}`}
            >
              <CadBlueprintPreview preset={project.meshPreset} title={project.title} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setInspectedProject(project)}
          className="text-left p-6 flex-1 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96214]"
        >
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6E6B62]">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.polycount}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
            </div>

            <h4 className="mt-2.5 text-lg font-semibold text-[#1C1B18] group-hover:text-[#D96214] transition-colors">
              {project.title}
            </h4>
            <p className="mt-2 text-sm text-[#57554E] leading-relaxed">{project.subtitle}</p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#ECE8DF] flex items-center justify-between gap-4 text-xs">
            <span className="text-[#757168] truncate">{project.software.join(' · ')}</span>
            <span className="inline-flex items-center gap-1.5 text-[#1C1B18] group-hover:text-[#D96214] font-medium whitespace-nowrap shrink-0">
              {showVideo ? (
                <>
                  <span>Expand Reel</span>
                  <Film className="w-3.5 h-3.5" />
                </>
              ) : showImage ? (
                <>
                  <span>Inspect Render</span>
                  <ImageIcon className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Inspect 3D</span>
                  <Layers className="w-3.5 h-3.5" />
                </>
              )}
            </span>
          </div>
        </button>
      </article>
    );
  };

  const navItems: Array<{ label: string; route: StudioRoute }> = [
    { label: 'Home', route: '/' },
    { label: 'Catalog', route: '/work' },
    { label: 'About Studio', route: '/about' },
    { label: 'Founder', route: '/founder' },
    { label: 'Co-Founder', route: '/co-founder' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FAF7F0] text-[#1C1B18] flex flex-col">
        {/* Clean Light Butter-Cream 3-Zone Header */}
        <header className="sticky top-0 z-40 border-b border-[#E2DDD2] bg-[#FAF7F0]/90 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="text-lg font-bold tracking-tight text-[#1C1B18] hover:text-[#D96214] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              MUTTEX STUDIO
            </button>

            {/* Zone 2: 5 concise single-line nav links */}
            <nav
              className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57554E]"
              aria-label="Primary navigation"
            >
              {navItems.map((item) => {
                const isActive = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => navigateTo(item.route)}
                    className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive ? 'text-[#1C1B18] font-semibold' : 'hover:text-[#1C1B18]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-[#D96214]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Primary Action + Direct Owner Inbox Shortcut */}
            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href="/inbox"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/inbox');
                }}
                title="Owner Inbox (/inbox)"
                aria-label="Open Owner Inbox"
                className={`hidden sm:inline-flex items-center justify-center p-2 rounded-lg border transition-colors cursor-pointer ${
                  route === '/inbox'
                    ? 'border-[#D96214] bg-[#D96214]/10 text-[#D96214]'
                    : 'border-[#DFDAD0] bg-white hover:border-[#D96214] text-[#363430] hover:text-[#D96214]'
                }`}
              >
                <Inbox className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => navigateTo('/contact')}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#1C1B18] hover:bg-[#D96214] text-[#FAF7F0] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Business Inquiry
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="md:hidden p-2 rounded-lg border border-[#DFDAD0] text-[#363430] hover:text-[#1C1B18] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden border-t border-[#E2DDD2] bg-[#F2EFE8] px-6 py-4 flex flex-col gap-3 text-sm">
              {[
                ...navItems,
                { label: 'Business Inquiry', route: '/contact' as StudioRoute },
                { label: 'Owner Inbox', route: '/inbox' as StudioRoute },
              ].map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigateTo(item.route)}
                  className={`text-left py-1.5 cursor-pointer ${
                    route === item.route ? 'text-[#D96214] font-semibold' : 'text-[#363430]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* Page-by-Page Router Viewport */}
        <main className="flex-1">
          <Suspense
            fallback={
              <div className="max-w-6xl mx-auto px-6 py-16 text-sm text-[#57554E]">
                Loading MUTTEX STUDIO view...
              </div>
            }
          >
            {route === '/' && (
              <div>
                {/* Split Hero Section with Dimmed 3D Studio Backdrop */}
                <section className="relative overflow-hidden border-b border-[#E2DDD2] bg-[#FAF7F0]">
                  {/* Dimmed Studio Architectural 3D Render Backdrop */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    <ResilientImage
                      src="/assets/aistudio/brainstorm-studio-5_7029b9b5.jpg"
                      alt=""
                      fetchPriority="high"
                      showRetryOnFailure={false}
                      className="w-full h-full object-cover object-center opacity-35 saturate-[0.75]"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(100deg, rgba(250, 247, 240, 0.92) 0%, rgba(250, 247, 240, 0.80) 48%, rgba(250, 247, 240, 0.62) 100%)',
                      }}
                    />
                  </div>

                  <div className="relative z-10 max-w-6xl mx-auto px-6 py-14 sm:py-20">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                      {/* Left Editorial Typographic Column */}
                      <motion.div
                        initial={{ opacity: 0, x: -18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.45 }}
                        className="lg:col-span-6 flex flex-col justify-between gap-8"
                      >
                        <div>
                          <div className="flex items-center gap-4">
                            <ResilientImage
                              src={STUDIO_LOGO_URL}
                              alt="MUTTEX STUDIO official emblem"
                              fetchPriority="high"
                              className="w-16 h-16 rounded-full object-cover border border-[#D8D2C5] shrink-0 animate-ambient-float shadow-xs"
                              fallback={
                                <div className="w-16 h-16 rounded-full border border-[#D96214]/60 bg-[#F2EFE8] flex items-center justify-center font-serif text-2xl text-[#D96214] shrink-0">
                                  M
                                </div>
                              }
                            />
                            <div>
                              <p className="text-xs font-mono text-[#D96214] tracking-wider uppercase">
                                Independent Creative Production Studio
                              </p>
                              <p className="text-sm text-[#57554E]">
                                3D Artistry · Digital Craftsmanship · Production Assets
                              </p>
                            </div>
                          </div>

                          <h1 className="mt-7 text-4xl sm:text-5xl lg:text-6xl font-normal text-[#1C1B18] tracking-tight leading-[1.06] text-balance max-w-xl">
                            Turning Creative Ideas Into{' '}
                            <span className="italic text-[#D96214]">Digital Experiences.</span>
                          </h1>

                          <p className="mt-5 text-base text-[#4A4740] leading-relaxed max-w-lg">
                            MUTTEX STUDIO is built around imagination, technical precision, and
                            digital craftsmanship. From hard-surface modeling and character sculpts
                            to animation reels and 3D printing deliverables, every asset bridges
                            visual beauty and real-time performance.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <button
                            type="button"
                            onClick={() => navigateTo('/work')}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1C1B18] hover:bg-[#D96214] text-[#FAF7F0] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                          >
                            <span>Explore 3D Catalog</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateTo('/about')}
                            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-[#1C1B18] text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-white/70"
                          >
                            <span>About MUTTEX STUDIO</span>
                          </button>
                        </div>
                      </motion.div>

                      {/* Right Flagship 3D Showreel & Interactive Viewport Stage */}
                      <motion.div
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.45, delay: 0.08 }}
                        className="lg:col-span-6 relative min-h-[380px] lg:min-h-[460px] rounded-2xl border border-[#DFDAD0] bg-white overflow-hidden flex flex-col shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#E2DDD2] bg-[#F7F4ED]">
                          <div className="flex items-center gap-1 overflow-x-auto">
                            {HERO_SHOWCASE.map((item, idx) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setHeroPresetIdx(idx)}
                                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                                  heroPresetIdx === idx
                                    ? 'bg-[#1C1B18] text-[#FAF7F0]'
                                    : 'text-[#57554E] hover:text-[#1C1B18]'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>

                          <span className="hidden sm:inline text-[11px] font-mono text-[#6E6B62] tabular-nums shrink-0">
                            {activeHeroItem.spec}
                          </span>
                        </div>

                        <div className="relative flex-1 min-h-[320px] bg-[#191816]">
                          {activeHeroItem.kind === 'video' ? (
                            <video
                              key={activeHeroItem.src}
                              src={activeHeroItem.src}
                              poster={getOptimizedThumbUrl(activeHeroItem.src)}
                              autoPlay
                              muted
                              loop
                              playsInline
                              controls
                              preload="metadata"
                              aria-label={activeHeroItem.caption}
                              className="w-full h-full object-cover"
                            />
                          ) : activeHeroItem.kind === 'image' ? (
                            <ResilientImage
                              src={activeHeroItem.src}
                              alt={activeHeroItem.caption}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <InteractiveClayCompare
                              frontSrc={
                                getOptimizedThumbUrl(activeHeroItem.frontSrc) ||
                                activeHeroItem.frontSrc
                              }
                              bottomSrc={
                                getOptimizedThumbUrl(activeHeroItem.bottomSrc) ||
                                activeHeroItem.bottomSrc
                              }
                              frontLabel={activeHeroItem.frontLabel}
                              bottomLabel={activeHeroItem.bottomLabel}
                              title={activeHeroItem.caption}
                            />
                          )}
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </section>

                {/* Animated Studio Disciplines Strip */}
                <div className="border-b border-[#E2DDD2] bg-[#F2EFE8] overflow-hidden py-3">
                  <div className="flex w-max animate-marquee text-xs font-mono text-[#6E6B62] tracking-wide">
                    <span className="px-6 whitespace-nowrap">
                      3d modeling · character creation · hard-surface modeling · digital sculpting
                      · retopology &amp; uv mapping · pbr texturing · animation reels · 3d printing
                    </span>
                    <span className="px-6 whitespace-nowrap" aria-hidden="true">
                      3d modeling · character creation · hard-surface modeling · digital sculpting
                      · retopology &amp; uv mapping · pbr texturing · animation reels · 3d printing
                    </span>
                  </div>
                </div>

                {/* Page Directory Overview */}
                <section className="py-16 sm:py-20">
                  <div className="max-w-6xl mx-auto px-6 space-y-14">
                    {/* Quick Catalog Section Launchpad */}
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                          <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                            Catalog Disciplines
                          </p>
                          <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#1C1B18]">
                            Explore Work Section by Section
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateTo('/work', 'All Sections')}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D96214] hover:text-[#B84F0C] cursor-pointer"
                        >
                          <span>Open Full Catalog ({STUDIO_PROJECTS.length} items)</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {CATALOG_SECTIONS.map((sec, idx) => {
                          const count = STUDIO_PROJECTS.filter((p) => p.category === sec.id).length;
                          return (
                            <motion.button
                              key={sec.id}
                              type="button"
                              initial={{ opacity: 0, y: 14 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: idx * 0.05 }}
                              whileHover={{ y: -3 }}
                              onClick={() => navigateTo('/work', sec.id)}
                              className="text-left rounded-xl border border-[#E2DDD2] bg-white hover:border-[#D96214] p-5 transition-colors cursor-pointer flex flex-col justify-between gap-4 shadow-xs"
                            >
                              <div>
                                <div className="flex items-center justify-between text-xs font-mono text-[#D96214]">
                                  <span>{sec.code}</span>
                                  <span className="text-[#6E6B62]">{count} items</span>
                                </div>
                                <h3 className="mt-2 text-base font-semibold text-[#1C1B18]">
                                  {sec.title}
                                </h3>
                                <p className="mt-1.5 text-xs text-[#57554E] line-clamp-3">
                                  {sec.description}
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#363430]">
                                <span>Browse</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dedicated Pages for Leadership & Inquiries */}
                    <div className="pt-12 border-t border-[#E2DDD2]">
                      <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                        Studio Pages
                      </p>
                      <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#1C1B18]">
                        Leadership &amp; Studio Inquiries
                      </h2>

                      <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <button
                          type="button"
                          onClick={() => navigateTo('/founder')}
                          className="group text-left rounded-2xl border border-[#E2DDD2] bg-white hover:border-[#D96214] p-6 transition-all cursor-pointer shadow-xs"
                        >
                          <div className="flex items-center justify-between text-xs font-mono text-[#D96214]">
                            <span className="inline-flex items-center gap-1.5">
                              <Compass className="w-3.5 h-3.5" />
                              <span>Founder Page</span>
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[#757168] group-hover:text-[#D96214]" />
                          </div>
                          <div className="mt-3 flex items-center gap-3">
                            {FOUNDER_PROFILE.avatarUrl && (
                              <ResilientImage
                                src={FOUNDER_PROFILE.avatarUrl}
                                alt={FOUNDER_PROFILE.name}
                                loading="lazy"
                                className={`w-10 h-10 rounded-full object-cover ${FOUNDER_PROFILE.avatarObjectClass || 'object-top'} border border-[#D96214]/40 shrink-0`}
                              />
                            )}
                            <div>
                              <h3 className="text-xl font-semibold text-[#1C1B18]">
                                {FOUNDER_PROFILE.brandName} ({FOUNDER_PROFILE.name})
                              </h3>
                              <p className="mt-0.5 text-xs text-[#57554E]">
                                {FOUNDER_PROFILE.headline}
                              </p>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateTo('/co-founder')}
                          className="group text-left rounded-2xl border border-[#E2DDD2] bg-white hover:border-[#D96214] p-6 transition-all cursor-pointer shadow-xs"
                        >
                          <div className="flex items-center justify-between text-xs font-mono text-[#D96214]">
                            <span className="inline-flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Co-Founder Page</span>
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[#757168] group-hover:text-[#D96214]" />
                          </div>
                          <div className="mt-3 flex items-center gap-3">
                            {CO_FOUNDER_PROFILE.avatarUrl && (
                              <ResilientImage
                                src={CO_FOUNDER_PROFILE.avatarUrl}
                                alt={CO_FOUNDER_PROFILE.name}
                                loading="lazy"
                                className="w-10 h-10 rounded-full object-cover object-top border border-[#D96214]/40 shrink-0"
                              />
                            )}
                            <div>
                              <h3 className="text-xl font-semibold text-[#1C1B18]">
                                {CO_FOUNDER_PROFILE.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#57554E]">
                                {CO_FOUNDER_PROFILE.headline}
                              </p>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateTo('/contact')}
                          className="group text-left rounded-2xl border border-[#DFDAD0] bg-[#F2EFE8] hover:border-[#D96214] p-6 transition-all cursor-pointer shadow-xs"
                        >
                          <div className="flex items-center justify-between text-xs font-mono text-[#D96214]">
                            <span>Business Inquiries</span>
                            <ArrowUpRight className="w-4 h-4 text-[#D96214]" />
                          </div>
                          <h3 className="mt-3 text-xl font-semibold text-[#1C1B18]">
                            Start a Production Brief
                          </h3>
                          <p className="mt-1 text-xs text-[#57554E]">
                            Commission custom 3D assets, animation reels, or print models
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {route === '/work' && (
              <section className="py-14 sm:py-20">
                <div className="max-w-6xl mx-auto px-6">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div>
                      <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                        MUTTEX STUDIO Catalog · {CATALOG_SECTIONS.length} Disciplines ·{' '}
                        {STUDIO_PROJECTS.length} Items
                      </p>
                      <h1 className="mt-2 text-4xl sm:text-5xl font-normal text-[#1C1B18] tracking-tight">
                        Section-by-Section 3D Catalog
                      </h1>
                      <p className="mt-2 text-sm text-[#57554E] max-w-2xl">
                        Browse deliverables organized cleanly by discipline: video turntable reels,
                        slicer-verified 3D prints, game-ready vehicles, architectural complexes,
                        ZBrush sculpts, and environment studies.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#757168] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={projectSearch}
                          onChange={(e) => setProjectSearch(e.target.value)}
                          placeholder="Filter by title or tool..."
                          aria-label="Filter projects by title or tool"
                          className="w-full sm:w-52 pl-8 pr-3 py-1.5 rounded-lg bg-white border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-xs text-[#1C1B18] placeholder:text-[#969186]"
                        />
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F2EFE8] border border-[#E2DDD2]"
                        role="tablist"
                        aria-label="Filter catalog sections"
                      >
                        {CATEGORIES.map((category) => (
                          <button
                            key={category}
                            type="button"
                            role="tab"
                            aria-selected={selectedCategory === category}
                            onClick={() => setSelectedCategory(category)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                              selectedCategory === category
                                ? 'bg-[#1C1B18] text-[#FAF7F0]'
                                : 'text-[#57554E] hover:text-[#1C1B18]'
                            }`}
                          >
                            {category}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Catalog Sections Stacked Cleanly with Progressive Loading */}
                  <div className="mt-14 space-y-16">
                    {visibleSections.length === 0 ? (
                      <div className="rounded-2xl border border-[#E2DDD2] bg-white p-12 text-center shadow-xs">
                        <p className="text-sm text-[#57554E]">
                          No catalog items match &ldquo;{projectSearch}&rdquo;.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setProjectSearch('');
                            setSelectedCategory('All Sections');
                          }}
                          className="mt-4 px-4 py-2 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-xs font-medium text-[#1C1B18] cursor-pointer"
                        >
                          Reset Catalog Filter
                        </button>
                      </div>
                    ) : (
                      visibleSections.map((section) => {
                        const visibleLimit = query
                          ? section.items.length
                          : sectionVisibleCounts[section.id] || INITIAL_SECTION_ITEMS;
                        const itemsToShow = section.items.slice(0, visibleLimit);
                        const remaining = Math.max(0, section.items.length - itemsToShow.length);
                        const nextBatch = Math.min(LOAD_MORE_STEP, remaining);

                        return (
                          <div key={section.id} className="pt-8 border-t border-[#E2DDD2]">
                            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
                              <div>
                                <h2 className="text-2xl font-semibold text-[#1C1B18] tracking-tight">
                                  <span className="font-mono text-[#D96214] mr-2.5">
                                    {section.code}.
                                  </span>
                                  {section.title}
                                </h2>
                                <p className="mt-1.5 text-sm text-[#57554E]">{section.description}</p>
                              </div>
                              <span className="text-xs font-mono text-[#6E6B62] tabular-nums shrink-0">
                                {section.items.length}{' '}
                                {section.items.length === 1 ? 'Item' : 'Items'}
                              </span>
                            </div>

                            <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                              {itemsToShow.map((item) => renderProjectCard(item))}
                            </div>

                            {remaining > 0 && (
                              <div className="mt-7 flex flex-wrap justify-center gap-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSectionVisibleCounts((prev) => ({
                                      ...prev,
                                      [section.id]: visibleLimit + LOAD_MORE_STEP,
                                    }))
                                  }
                                  className="px-5 py-2.5 rounded-lg border border-[#D4CFC3] hover:border-[#D96214] bg-white text-xs font-semibold text-[#1C1B18] hover:text-[#D96214] transition-colors cursor-pointer"
                                >
                                  Load {nextBatch} More ({remaining} left)
                                </button>
                                {remaining > LOAD_MORE_STEP && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSectionVisibleCounts((prev) => ({
                                        ...prev,
                                        [section.id]: section.items.length,
                                      }))
                                    }
                                    className="px-4 py-2.5 rounded-lg border border-[#E2DDD2] hover:border-[#1C1B18] bg-[#F2EFE8] text-xs font-medium text-[#57554E] hover:text-[#1C1B18] transition-colors cursor-pointer"
                                  >
                                    Show All {section.items.length}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </section>
            )}

            {route === '/about' && <AboutStudioPage onNavigate={navigateTo} />}

            {route === '/founder' && (
              <LeadershipProfilePage profile={FOUNDER_PROFILE} onNavigate={navigateTo} />
            )}

            {route === '/co-founder' && (
              <LeadershipProfilePage profile={CO_FOUNDER_PROFILE} onNavigate={navigateTo} />
            )}

            {route === '/contact' && (
              <ContactInquiryPage
                initialService={inquiryInitialService}
                initialNotes={inquiryInitialNotes}
                onNavigate={navigateTo}
              />
            )}

            {route === '/inbox' && <StudioInboxPage onNavigate={navigateTo} />}
          </Suspense>
        </main>

        {/* Quiet Butter-Grey Footer with Multi-Page Links */}
        <footer className="border-t border-[#E2DDD2] py-8 bg-[#F2EFE8]">
          <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57554E]">
            <p>© {new Date().getFullYear()} MUTTEX STUDIO · Mutiu Isiaq &amp; John Peter</p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => navigateTo('/work')}
                className="hover:text-[#1C1B18] transition-colors cursor-pointer"
              >
                Catalog
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/about')}
                className="hover:text-[#1C1B18] transition-colors cursor-pointer"
              >
                About Studio
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/founder')}
                className="hover:text-[#1C1B18] transition-colors cursor-pointer"
              >
                Founder
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/co-founder')}
                className="hover:text-[#1C1B18] transition-colors cursor-pointer"
              >
                Co-Founder
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/contact')}
                className="hover:text-[#1C1B18] transition-colors cursor-pointer"
              >
                Inquire
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/inbox')}
                className="hover:text-[#D96214] transition-colors cursor-pointer"
              >
                Owner Inbox
              </button>
              <a
                href="https://x.com/Muttex_Andros"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D96214] transition-colors"
              >
                @Muttex_Andros
              </a>
              <a href={`mailto:${STUDIO_EMAIL}`} className="hover:text-[#1C1B18] transition-colors">
                {STUDIO_EMAIL}
              </a>
            </div>
          </div>
        </footer>

        {inspectedProject && (
          <Suspense fallback={null}>
            <ProjectInspectorModal
              project={inspectedProject}
              onClose={() => setInspectedProject(null)}
              onRequestSimilar={handleRequestSimilar}
            />
          </Suspense>
        )}

        <ScrollInquiryPrompt
          currentRoute={route}
          isModalOpen={Boolean(inspectedProject)}
          onContactNow={() => navigateTo('/contact')}
        />
      </div>
    </MotionConfig>
  );
}
