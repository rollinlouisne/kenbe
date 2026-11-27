import Link from"next/link";
import {
 Heart,
 Shield,
 Zap,
 Globe,
 ArrowRight,
 CheckCircle2,
 Star,
 Users,
 TrendingUp,
 MapPin,
} from"lucide-react";
import { CARE_CATEGORIES } from"@/lib/constants";
import { CategoryIcon } from"@/components/ui/category-icon";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function Home() {
 return (
 <div className="min-h-screen bg-black text-white transition-colors duration-200">
 {/* ─── Navigation ──────────────────────────────────── */}
 <nav className="sticky top-0 z-50 border-b border-[#1F1F1F] bg-black/95 backdrop-blur-md transition-colors duration-200">
 <div className="mx-auto flex h-[76px] max-w-kenbe items-center justify-between px-6 sm:px-10">
 <Logo />

 <div className="hidden items-center gap-8 md:flex">
 <a href="#how-it-works"className="text-base font-normal text-kenbe-dark dark:text-zinc-300 transition-colors hover:text-kenbe-accent dark:hover:text-kenbe-accent">
 How It Works
 </a>
 <a href="#categories"className="text-base font-normal text-kenbe-dark dark:text-zinc-300 transition-colors hover:text-kenbe-accent dark:hover:text-kenbe-accent">
 Categories
 </a>
 <a href="#trust"className="text-base font-normal text-kenbe-dark dark:text-zinc-300 transition-colors hover:text-kenbe-accent dark:hover:text-kenbe-accent">
 Why Kenbe
 </a>
 </div>

 <div className="flex items-center gap-4">
 <ThemeToggle />
 <Link
 key="signin"
 href="/sign-in"
 className="hidden text-base font-semibold text-kenbe-dark dark:text-zinc-300 underline decoration-kenbe-dark dark:decoration-zinc-300 decoration-2 transition-all hover:decoration-[3px] sm:inline-flex"
 >
 Sign In
 </Link>
 <Link
 key="signup"
 href="/sign-up"
 className="kenbe-btn-primary-sm"
 >
 Get Started
 <ArrowRight className="h-4 w-4"/>
 </Link>
 </div>
 </div>
 </nav>

 {/* ─── Hero ────────────────────────────────────────── */}
 <section className="relative overflow-hidden bg-[linear-gradient(rgb(76,138,204),rgb(57,145,216))]">
 {/* Background decorations */}
 <div className="pointer-events-none absolute inset-0">
 <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-kenbe-accent/5 blur-3xl"/>
 <div className="absolute -right-40 top-20 h-[400px] w-[400px] rounded-full bg-kenbe-yellow/5 blur-3xl"/>
 </div>

 <div className="relative mx-auto max-w-kenbe px-6 sm:px-10 pb-24 pt-20 sm:pb-32 sm:pt-28">
 <div className="mx-auto max-w-3xl text-center">
 {/* Badge */}
 <div className="mb-8 inline-flex items-center gap-2 kenbe-badge">
 <Globe className="h-3.5 w-3.5"/>
 Serving families across Haiti
 </div>

 {/* Headline */}
 <h1 className="text-display-1 text-white">
 Send care,{""}
 <span className="text-kenbe-accent">
 not just money
 </span>
 </h1>

 <p className="mx-auto mt-6 max-w-2xl text-body-kenbe text-white/70">
 Kenbe connects you with verified local partners in Haiti to deliver
 tuition payments, groceries, medical care, and more — directly to
 your loved ones.
 </p>

 {/* CTA buttons */}
 <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
 <Link
 href="/dashboard"
 className="kenbe-btn-primary"
 >
 Start Sending
 <ArrowRight className="h-5 w-5"/>
 </Link>
 <Link
 href="/sign-up"
 className="inline-flex items-center gap-2.5 rounded-pill border border-white/20 bg-transparent px-6 py-[19px] text-lg font-semibold text-white transition-all hover:bg-white/10"
 >
 Become a Partner
 <MapPin className="h-5 w-5"/>
 </Link>
 </div>

 {/* Social proof */}
 <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-white/60">
 <div className="flex items-center gap-2">
 <div className="flex -space-x-2">
 {["🇭🇹","🇺🇸","🇨🇦","🇫🇷"].map((flag, i) => (
 <div
 key={i}
 className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-kenbe-dark bg-kenbe-forest text-sm"
 >
 {flag}
 </div>
 ))}
 </div>
 <span className="font-semibold text-white/80">2,400+ families served</span>
 </div>
 <div className="flex items-center gap-1.5">
 <div className="flex">
 {[...Array(5)].map((_, i) => (
 <Star
 key={i}
 className="h-4 w-4 fill-kenbe-yellow text-kenbe-yellow"
 />
 ))}
 </div>
 <span className="font-semibold text-white/80">4.8/5 rating</span>
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* ─── How It Works ────────────────────────────────── */}
 <section id="how-it-works" className="bg-black transition-colors duration-200">
   <div className="mx-auto max-w-kenbe px-6 sm:px-10 py-24 sm:py-32">
     <div className="mx-auto max-w-2xl text-center">
       <h2 className="text-display-2 text-kenbe-dark dark:text-white transition-colors duration-200">
         Three simple steps
       </h2>
       <p className="mt-4 text-body-kenbe text-kenbe-charcoal dark:text-zinc-400">
         From your phone to their hands — in as little as 24 hours.
       </p>
     </div>

 <div className="mx-auto mt-16 grid max-w-5xl gap-6 sm:grid-cols-3">
 {[
 {
 step:"01",
 title:"Choose a category",
 description:
"Select what your loved one needs — tuition, groceries, medical care, mobile credit, or a care bundle.",
 icon: Heart,
 bgColor:"bg-kenbe-accent",
 iconColor:"text-kenbe-dark",
 },
 {
 step:"02",
 title:"Pick a partner",
 description:
"Browse verified local businesses near your recipient. See ratings, reviews, and completed deliveries.",
 icon: Shield,
 bgColor:"bg-kenbe-yellow",
 iconColor:"text-kenbe-dark",
 },
 {
 step:"03",
 title:"Pay & track",
 description:
"Pay securely via Stripe. Funds are held in escrow until your recipient confirms delivery.",
 icon: Zap,
 bgColor:"bg-kenbe-teal",
 iconColor:"text-kenbe-trust",
 },
 ].map((item) => (
 <div key={item.step} className="group relative">
 <div className="kenbe-card flex h-full flex-col p-8">
 <div className="mb-5 flex items-center gap-4">
 <div
 className={`flex h-12 w-12 items-center justify-center rounded-card ${item.bgColor}`}
 >
 <item.icon className={`h-6 w-6 ${item.iconColor}`} />
 </div>
 <span className="text-form-label uppercase tracking-widest text-kenbe-charcoal dark:text-zinc-400">
 Step {item.step}
 </span>
 </div>
 <h3 className="text-heading-5 text-kenbe-dark dark:text-zinc-100">{item.title}</h3>
 <p className="mt-2 flex-1 text-base leading-relaxed text-kenbe-charcoal dark:text-zinc-400">
 {item.description}
 </p>
 </div>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* ─── Categories ──────────────────────────────────── */}
 <section id="categories" className="border-t border-[#1F1F1F] bg-[#191C1F] transition-colors duration-200">
   <div className="mx-auto max-w-kenbe px-6 sm:px-10 py-24 sm:py-32">
     <div className="mx-auto max-w-2xl text-center">
       <h2 className="text-display-2 text-kenbe-dark dark:text-white transition-colors duration-200">
         Everything they need
       </h2>
       <p className="mt-4 text-body-kenbe text-kenbe-charcoal dark:text-zinc-400">
         Six categories of care, delivered by trusted local partners.
       </p>
     </div>

 <div className="mx-auto mt-14 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {CARE_CATEGORIES.map((cat) => (
 <Link
 key={cat.id}
 href={`/send?category=${cat.id}`}
 className="kenbe-card group flex flex-col gap-4 p-6 transition-all hover:shadow-card"
 >
 <div className="flex items-start gap-4">
 <div
 className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-card text-2xl ${cat.bgClass}`}
 >
 <CategoryIcon category={cat.id} />
 </div>
 <div className="min-w-0">
 <h3 className="text-heading-5 text-kenbe-dark dark:text-zinc-100">{cat.label}</h3>
 <p className="mt-1 text-sm text-kenbe-charcoal dark:text-zinc-400">
 {cat.description}
 </p>
 </div>
 </div>

 {cat.subcategories && cat.subcategories.length > 0 && (
 <div className="mt-2 flex flex-wrap gap-2">
 {cat.subcategories.slice(0, 3).map((sub, idx) => (
 <span key={idx} className="kenbe-badge-neutral inline-flex items-center rounded-badge px-2.5 py-1 text-xs font-semibold">
 {sub}
 </span>
 ))}
 {cat.subcategories.length > 3 && (
 <span className="kenbe-badge-neutral inline-flex items-center rounded-badge px-2.5 py-1 text-xs font-semibold">
 +{cat.subcategories.length - 3} more
 </span>
 )}
 </div>
 )}
 </Link>
 ))}
 </div>
 </div>
 </section>

 {/* ─── Trust / Stats ───────────────────────────────── */}
 <section id="trust" className="border-t border-[#1F1F1F] bg-black transition-colors duration-200">
   <div className="mx-auto max-w-kenbe px-6 sm:px-10 py-24 sm:py-32">
     <div className="mx-auto max-w-2xl text-center">
       <h2 className="text-display-2 text-kenbe-dark dark:text-white transition-colors duration-200">
         Built on trust
       </h2>
       <p className="mt-4 text-body-kenbe text-kenbe-charcoal dark:text-zinc-400">
         Every transaction is protected by escrow, every partner is
         verified, every delivery is confirmed.
       </p>
     </div>

 {/* Stats grid */}
 <div className="mx-auto mt-14 grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
 {[
 { value:"12+", label:"Partner Businesses", icon: Users },
 { value:"6", label:"Care Categories", icon: Heart },
 { value:"100%", label:"Escrow Protected", icon: Shield },
 { value:"24h", label:"Avg. Delivery Time", icon: TrendingUp },
 ].map((stat) => (
 <div
 key={stat.label}
 className="kenbe-card flex flex-col items-center p-6 text-center"
 >
 <stat.icon className="mb-3 h-6 w-6 text-kenbe-accent"/>
 <div className="text-body-emphasis text-kenbe-dark">
 {stat.value}
 </div>
 <div className="mt-1 text-sm font-semibold text-kenbe-charcoal">
 {stat.label}
 </div>
 </div>
 ))}
 </div>

 {/* Trust features */}
 <div className="mx-auto mt-16 grid max-w-4xl gap-6 sm:grid-cols-3">
 {[
 {
 title:"Escrow protection",
 description:
"Your payment is held securely until your loved one confirms they received their goods or services.",
 },
 {
 title:"Verified partners",
 description:
"Every local business is vetted and approved by the Kenbe team before serving your family.",
 },
 {
 title:"Real-time tracking",
 description:
"Follow every step — from payment to pickup — with delivery proof and thank-you messages.",
 },
 ].map((feature) => (
 <div key={feature.title} className="flex gap-3">
 <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-kenbe-accent"/>
 <div>
 <h3 className="text-heading-5 text-kenbe-dark">{feature.title}</h3>
 <p className="mt-1 text-sm leading-relaxed text-kenbe-charcoal">
 {feature.description}
 </p>
 </div>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* ─── CTA Banner ──────────────────────────────────── */}
 <section className="border-t border-[#1F1F1F] bg-black">
 <div className="mx-auto max-w-kenbe px-6 sm:px-10 py-24 sm:py-32">
 <div className="relative overflow-hidden rounded-[22.5px] bg-[linear-gradient(rgb(76,138,204),rgb(57,145,216))] p-12 text-center sm:p-16">
 {/* Decorative shapes */}
 <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-kenbe-accent/5"/>
 <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-kenbe-accent/5"/>

 <div className="relative">
 <h2 className="text-display-2 text-white">
 Ready to send care home?
 </h2>
 <p className="mx-auto mt-4 max-w-xl text-body-kenbe text-white/70">
 Join thousands of families using Kenbe to support their loved
 ones in Haiti. Your first transaction takes less than 5 minutes.
 </p>
 <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
 <Link
 href="/dashboard"
 className="inline-flex items-center gap-2.5 rounded-pill bg-kenbe-accent px-8 py-[19px] text-lg font-semibold text-kenbe-dark transition-all hover:brightness-110 hover:shadow-card"
 >
 Send Now
 <ArrowRight className="h-5 w-5"/>
 </Link>
 <Link
 href="/sign-up"
 className="inline-flex items-center gap-2.5 rounded-pill border border-white/20 bg-transparent px-8 py-[19px] text-lg font-semibold text-white transition-all hover:bg-white/10"
 >
 Create Account
 </Link>
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* ─── Footer ──────────────────────────────────────── */}
 <footer className="border-t border-[#1F1F1F] bg-[#191C1F]">
 <div className="mx-auto max-w-kenbe px-6 sm:px-10 py-12">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <Logo textClassName="text-kenbe-accent dark:text-kenbe-accent" />

 <div className="flex items-center gap-6 text-sm text-white/60">
 <a href="#how-it-works"className="font-semibold transition-colors hover:text-kenbe-accent">
 How It Works
 </a>
 <a href="#categories"className="font-semibold transition-colors hover:text-kenbe-accent">
 Categories
 </a>
 <a href="#trust"className="font-semibold transition-colors hover:text-kenbe-accent">
 Trust & Safety
 </a>
 </div>

 <p className="text-sm text-white/40">
 © {new Date().getFullYear()} Kenbe. Made with 💚 for Haiti.
 </p>
 </div>
 </div>
 </footer>
 </div>
 );
}
