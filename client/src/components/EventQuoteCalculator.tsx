import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Wine, ChevronDown, ChevronUp, ArrowRight, Check } from "lucide-react";
import { submitForm, formValues } from "@/lib/formspree";
import { trackQuoteSubmit } from "@/lib/analytics";
import { toast } from "sonner";
import { useToday } from "@/hooks/useToday";
import {
  TIERS,
  WINE_PAIRINGS as WINE_PAIRING_DATA,
  ADDITIONS,
  HORS_DOEUVRES as HORS_DOEUVRE_DATA,
  type MenuTier,
} from "@/data/eventMenus";

// Keys, labels and prices come from the shared event-menus data. The labels and
// keys are FROZEN there: they are the Formspree payload values and the GA
// quote_submit event_label, so this form reads them and never rewrites them.
const MENU_TIERS = TIERS.map((t) => ({ key: t.key, label: t.calcLabel, price: t.price, desc: t.calcDesc }));

const WINE_PAIRINGS = WINE_PAIRING_DATA.map((w) => ({ key: w.key as string, label: w.label, price: w.price, desc: w.desc }));

const ENHANCEMENTS = ADDITIONS.map((a) => ({ key: a.key, label: a.label, price: a.price, includedIn120: a.includedIn120 }));

const HORS_DOEUVRES = HORS_DOEUVRE_DATA.map((h) => ({ key: h.key, label: h.label, price: h.price }));

export default function EventQuoteCalculator({
  tier: tierProp,
  onTierChange,
}: { tier?: MenuTier; onTierChange?: (t: MenuTier) => void } = {}) {
  const [guestCount, setGuestCount] = useState(20);
  // What is typed in the number box. Kept apart from guestCount so the box can be
  // empty mid-edit: forcing it to 1 turned a typed "45" into "145".
  const [guestText, setGuestText] = useState("20");
  // Controlled when a `tier` prop is passed, otherwise self-managed (as on /private-dining).
  const [internal, setInternal] = useState<MenuTier>("dinner65");
  const menuTier = tierProp ?? internal;
  const setMenuTier = (t: MenuTier) => {
    setInternal(t);
    onTierChange?.(t);
  };
  const [winePairing, setWinePairing] = useState("none");
  const [selectedEnhancements, setSelectedEnhancements] = useState<string[]>([]);
  const [selectedHors, setSelectedHors] = useState<string[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const [showInquiry, setShowInquiry] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", eventDate: "", eventTime: "", message: "" });
  const today = useToday();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inquiryRef = useRef<HTMLDivElement>(null);

  const tier = MENU_TIERS.find((t) => t.key === menuTier)!;
  const wine = WINE_PAIRINGS.find((w) => w.key === winePairing)!;
  const is120 = menuTier === "dinner120";

  // Calculate totals
  const menuTotal = tier.price * guestCount;
  const wineTotal = wine.price * guestCount;

  const enhancementTotal = selectedEnhancements.reduce((sum, key) => {
    const e = ENHANCEMENTS.find((x) => x.key === key);
    if (!e) return sum;
    if (is120 && e.includedIn120) return sum; // included free
    return sum + e.price * guestCount;
  }, 0);

  const horsTotal = selectedHors.reduce((sum, key) => {
    const h = HORS_DOEUVRES.find((x) => x.key === key);
    return h ? sum + h.price * guestCount : sum;
  }, 0);

  const grandTotal = menuTotal + wineTotal + enhancementTotal + horsTotal;
  const perPerson = guestCount > 0 ? grandTotal / guestCount : 0;
  // What the bill comes to: 20% gratuity and South San Francisco sales tax on top of the subtotal.
  // Kept out of `grandTotal`, which feeds the quote_submit conversion and the Formspree payload.
  const GRATUITY = 0.2;
  const SALES_TAX = 0.09875;
  const allInTotal = grandTotal * (1 + GRATUITY) * (1 + SALES_TAX);
  const allInPerPerson = guestCount > 0 ? allInTotal / guestCount : 0;

  const toggleEnhancement = (key: string) => {
    setSelectedEnhancements((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleHors = (key: string) => {
    setSelectedHors((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const filled = formValues(e.currentTarget);
    const quoteDetails = {
      ...formData,
      ...filled,
      _subject: `Event Quote — ${guestCount} guests, ${tier.label}`,
      source: "quote-calculator",
      guestCount: String(guestCount),
      eventTime: (filled.eventTime ?? formData.eventTime) || "Not specified",
      menuTier: tier.label,
      winePairing: wine.label,
      enhancements: selectedEnhancements.join(", "),
      horsDoeuves: selectedHors.join(", "),
      estimatedTotal: `$${grandTotal.toLocaleString()}`,
      perPerson: `$${perPerson.toFixed(0)}`,
    };
    const ok = await submitForm(quoteDetails);
    if (ok) {
      setSubmitted(true);
      trackQuoteSubmit({ guestCount, menuTier: tier.label, estimatedTotal: grandTotal });
      toast.success("Quote request sent! We'll follow up within 24 hours.");
    } else {
      toast.error("Something went wrong. Please call us at (650) 745-8811.");
    }
    setSubmitting(false);
  };

  return (
    <section className="section-dark" id="quote-calculator" data-no-print>
      <div className="max-w-4xl mx-auto px-6 py-24 md:py-32">
        <div className="text-center mb-14">
          <div className="divider-diamond mb-8 opacity-70"><i /></div>
          <p className="eyebrow !text-gold-light/70 mb-5">
            If it helps to see numbers
          </p>
          <h2 className="font-display text-3xl md:text-4xl text-cream mb-4">
            Estimate your event
          </h2>
          <p className="font-accent text-cream/70 text-base max-w-xl mx-auto leading-relaxed">
            Choose a menu and a few touches to get a sense of the figures. It&rsquo;s only a
            starting point. Nothing is fixed until we&rsquo;ve spoken.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Configuration */}
          <div className="lg:col-span-2 space-y-8">
            {/* Guest Count */}
            <div className="bg-cream/[0.04] border border-cream/10 p-6">
              <label className="flex items-center gap-2 font-body text-[11px] tracking-[0.2em] uppercase text-gold mb-4">
                <Users size={14} />
                Guest Count
              </label>
              <div className="flex items-center gap-4">
                <input
                  aria-label="Guest count" type="range"
                  min={10}
                  max={100}
                  step={1}
                  value={guestCount}
                  onChange={(e) => { setGuestCount(Number(e.target.value)); setGuestText(e.target.value); }}
                  className="flex-1 accent-gold h-1"
                />
                <div className="flex items-center gap-1">
                  <input
                    aria-label="Guest count, exact number" type="number"
                    min={10}
                    max={200}
                    inputMode="numeric"
                    value={guestText}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setGuestText(raw);
                      const n = Math.round(Number(raw));
                      if (raw !== "" && Number.isFinite(n) && n >= 1) setGuestCount(Math.min(200, n));
                    }}
                    onBlur={() => setGuestText(String(guestCount))}
                    className="w-16 bg-transparent border border-cream/20 text-cream text-center py-1.5 font-display text-lg focus:border-gold/50 focus:outline-none"
                  />
                  <span className="text-cream/60 text-sm font-accent">guests</span>
                </div>
              </div>
            </div>

            {/* Menu Tier */}
            <div className="bg-cream/[0.04] border border-cream/10 p-6">
              <label className="font-body text-[11px] tracking-[0.2em] uppercase text-gold mb-4 block">
                Menu Selection
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {MENU_TIERS.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setMenuTier(t.key)}
                    aria-pressed={menuTier === t.key}
                    className={`p-3 border text-center transition-all duration-300 ${
                      menuTier === t.key
                        ? "border-gold bg-gold/10 text-cream"
                        : "border-cream/10 text-cream/60 hover:border-cream/30"
                    }`}
                  >
                    <span className="font-display text-lg block">{t.label.split(" ")[0]}</span>
                    <span className="font-accent text-[11px] tracking-wider uppercase block mt-0.5 opacity-60">
                      {t.label.split(" ").slice(1).join(" ")}
                    </span>
                  </button>
                ))}
              </div>
              <p className="font-accent text-cream/60 text-xs mt-3 italic">{tier.desc}</p>
            </div>

            {/* Wine Pairing */}
            <div className="bg-cream/[0.04] border border-cream/10 p-6">
              <label className="flex items-center gap-2 font-body text-[11px] tracking-[0.2em] uppercase text-gold mb-4">
                <Wine size={14} />
                Wine Pairing
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {WINE_PAIRINGS.map((w) => (
                  <button
                    key={w.key}
                    onClick={() => setWinePairing(w.key)}
                    aria-pressed={winePairing === w.key}
                    className={`p-4 border text-left transition-all duration-300 ${
                      winePairing === w.key
                        ? "border-gold bg-gold/10 text-cream"
                        : "border-cream/10 text-cream/70 hover:border-cream/30"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-accent text-sm font-medium">{w.label}</span>
                      {w.price > 0 && (
                        <span className="font-display text-base text-gold">${w.price}<span className="text-xs text-gold/70">/pp</span></span>
                      )}
                    </div>
                    {w.desc && (
                      <span className="font-accent text-xs text-cream/55 leading-relaxed block">{w.desc}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Enhancements — collapsible */}
            <div className="bg-cream/[0.04] border border-cream/10 p-6">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="flex items-center justify-between w-full"
              >
                <span className="font-body text-[11px] tracking-[0.2em] uppercase text-gold">
                  Add-Ons & Hors d'Oeuvres
                </span>
                {showDetails ? (
                  <ChevronUp size={16} className="text-cream/60" />
                ) : (
                  <ChevronDown size={16} className="text-cream/60" />
                )}
              </button>

              <AnimatePresence>
                {showDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 space-y-2">
                      <p className="font-accent text-cream/60 text-[11px] tracking-wider uppercase mb-2">Enhancements</p>
                      {ENHANCEMENTS.map((e) => {
                        const included = is120 && e.includedIn120;
                        return (
                          <label
                            key={e.key}
                            className={`flex items-center justify-between p-2.5 border cursor-pointer transition-all duration-200 ${
                              selectedEnhancements.includes(e.key)
                                ? "border-gold/30 bg-gold/5"
                                : "border-cream/5 hover:border-cream/15"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={selectedEnhancements.includes(e.key)}
                                onChange={() => toggleEnhancement(e.key)}
                                className="accent-gold"
                              />
                              <span className="font-accent text-cream/70 text-sm">{e.label}</span>
                            </div>
                            <span className="font-accent text-xs text-gold/60">
                              {included ? "Included" : `$${e.price}/pp`}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="mt-6 space-y-2">
                      <p className="font-accent text-cream/60 text-[11px] tracking-wider uppercase mb-2">Hors d'Oeuvres</p>
                      {HORS_DOEUVRES.map((h) => (
                        <label
                          key={h.key}
                          className={`flex items-center justify-between p-2.5 border cursor-pointer transition-all duration-200 ${
                            selectedHors.includes(h.key)
                              ? "border-gold/30 bg-gold/5"
                              : "border-cream/5 hover:border-cream/15"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={selectedHors.includes(h.key)}
                              onChange={() => toggleHors(h.key)}
                              className="accent-gold"
                            />
                            <span className="font-accent text-cream/70 text-sm">{h.label}</span>
                          </div>
                          <span className="font-accent text-xs text-gold/60">${h.price}/pp</span>
                        </label>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Live Quote Summary */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="bg-cream/[0.06] border border-gold/20 p-6 md:p-8">
              <h3 className="font-display text-xl text-cream mb-6">Your Estimate</h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="font-accent text-cream/70">{tier.label} × {guestCount}</span>
                  <span className="font-accent text-cream font-medium">${menuTotal.toLocaleString()}</span>
                </div>
                {wineTotal > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="font-accent text-cream/70">{wine.label}</span>
                    <span className="font-accent text-cream font-medium">${wineTotal.toLocaleString()}</span>
                  </div>
                )}
                {enhancementTotal > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="font-accent text-cream/70">Enhancements</span>
                    <span className="font-accent text-cream font-medium">${enhancementTotal.toLocaleString()}</span>
                  </div>
                )}
                {horsTotal > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="font-accent text-cream/70">Hors d'Oeuvres</span>
                    <span className="font-accent text-cream font-medium">${horsTotal.toLocaleString()}</span>
                  </div>
                )}
                {is120 && selectedEnhancements.some((k) => ENHANCEMENTS.find((e) => e.key === k)?.includedIn120) && (
                  <div className="flex justify-between text-sm">
                    <span className="font-accent text-gold/50 italic">Included extras</span>
                    <span className="font-accent text-gold/50">$0</span>
                  </div>
                )}
              </div>

              <div className="border-t border-cream/15 pt-4 mb-2">
                <div className="flex justify-between items-baseline">
                  <span className="font-display text-lg text-cream">Subtotal</span>
                  <span className="font-display text-2xl text-gold">${grandTotal.toLocaleString()}</span>
                </div>
                <p className="font-accent text-cream/60 text-xs mt-1 text-right">
                  ${perPerson.toFixed(0)} per guest
                </p>
                <div className="flex justify-between items-baseline mt-4 pt-3 border-t border-cream/10">
                  <span className="font-display text-lg text-cream">With 20% gratuity and tax</span>
                  <span className="font-display text-2xl text-gold">${Math.round(allInTotal).toLocaleString()}</span>
                </div>
                <p className="font-accent text-cream/60 text-xs mt-1 text-right">
                  about ${allInPerPerson.toFixed(0)} per guest, all in
                </p>
              </div>

              <p className="font-accent text-cream/60 text-[11px] mt-4 leading-relaxed italic">
                Estimate only. No deposit to hold a date; final headcount is due 24 hours before. Final pricing confirmed by the events desk.
              </p>

              <button
                onClick={() => {
                  setShowInquiry(true);
                  setTimeout(() => inquiryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
                }}
                className="w-full mt-6 py-3.5 bg-gold text-charcoal font-body text-[12px] tracking-[0.2em] uppercase font-semibold hover:bg-gold-light transition-all duration-300 flex items-center justify-center gap-2"
              >
                Send This Quote
                <ArrowRight size={14} />
              </button>

              <a
                href="tel:+16507458811"
                className="block text-center font-accent text-cream/60 text-xs mt-3 hover:text-gold/70 transition-colors"
              >
                or call (650) 745-8811
              </a>
            </div>
          </div>
        </div>

        {/* Inquiry Form — slides in when "Send This Quote" is clicked */}
        <div ref={inquiryRef}>
        <AnimatePresence>
          {showInquiry && !submitted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-12 max-w-2xl mx-auto"
            >
              <div className="bg-cream/[0.04] border border-cream/10 p-8">
                <h3 className="font-display text-xl text-cream mb-2">Send Your Quote</h3>
                <p className="font-accent text-cream/60 text-sm mb-6">
                  We'll follow up within 24 hours with availability and a finalized proposal.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    <input
                      type="text"
                      required
                      name="name" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      aria-label="Your name" placeholder="Your name *"
                      className="w-full bg-transparent border border-cream/15 px-4 py-3 text-cream font-accent text-sm placeholder:text-cream/60 focus:border-gold/40 focus:outline-none transition-all"
                    />
                    <input
                      type="email"
                      required
                      name="email" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      aria-label="Email" placeholder="Email *"
                      className="w-full bg-transparent border border-cream/15 px-4 py-3 text-cream font-accent text-sm placeholder:text-cream/60 focus:border-gold/40 focus:outline-none transition-all"
                    />
                    <input
                      type="tel"
                      name="phone" value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      aria-label="Phone" placeholder="Phone"
                      className="w-full bg-transparent border border-cream/15 px-4 py-3 text-cream font-accent text-sm placeholder:text-cream/60 focus:border-gold/40 focus:outline-none transition-all"
                    />
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="eventDate" className="font-accent text-cream/60 text-[11px] tracking-[0.15em] uppercase">
                        Event date *
                      </label>
                      <input
                        id="eventDate"
                        type="date"
                        required
                        min={today}
                        name="eventDate" value={formData.eventDate}
                        onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                        className="w-full bg-transparent border border-cream/15 px-4 py-3 text-cream font-accent text-sm placeholder:text-cream/60 focus:border-gold/40 focus:outline-none transition-all [color-scheme:dark]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="eventTime" className="font-accent text-cream/60 text-[11px] tracking-[0.15em] uppercase">
                        Preferred start time
                      </label>
                      <select
                        id="eventTime"
                        name="eventTime" value={formData.eventTime}
                        onChange={(e) => setFormData({ ...formData, eventTime: e.target.value })}
                        className="w-full bg-charcoal border border-cream/15 px-4 py-3 text-cream font-accent text-sm focus:border-gold/40 focus:outline-none transition-all"
                      >
                        <option value="">Flexible / not sure yet</option>
                      <optgroup label="Lunch">
                        <option value="11:00 AM">11:00 AM</option>
                        <option value="11:30 AM">11:30 AM</option>
                        <option value="12:00 PM">12:00 PM</option>
                        <option value="12:30 PM">12:30 PM</option>
                        <option value="1:00 PM">1:00 PM</option>
                      </optgroup>
                      <optgroup label="Dinner">
                        <option value="5:00 PM">5:00 PM</option>
                        <option value="5:30 PM">5:30 PM</option>
                        <option value="6:00 PM">6:00 PM</option>
                        <option value="6:30 PM">6:30 PM</option>
                        <option value="7:00 PM">7:00 PM</option>
                        <option value="7:30 PM">7:30 PM</option>
                        <option value="8:00 PM">8:00 PM</option>
                      </optgroup>
                      </select>
                    </div>
                  </div>
                  <textarea
                    name="message" value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    aria-label="Anything else we should know (dietary needs, A/V, etc.)" placeholder="Anything else we should know? (dietary needs, A/V, etc.)"
                    rows={3}
                    className="w-full bg-transparent border border-cream/15 px-4 py-3 text-cream font-accent text-sm placeholder:text-cream/60 focus:border-gold/40 focus:outline-none transition-all resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-gold text-charcoal font-body text-[12px] tracking-[0.2em] uppercase font-semibold hover:bg-gold-light transition-all duration-300 disabled:opacity-50"
                  >
                    {submitting ? "Sending..." : "Submit Quote Request"}
                  </button>
                </form>
              </div>
            </motion.div>
          )}
          {submitted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 max-w-md mx-auto text-center bg-cream/[0.04] border border-gold/20 py-12 px-8"
            >
              <Check size={40} className="text-gold mx-auto mb-4 stroke-[1.5]" />
              <h3 className="font-display text-2xl text-cream mb-3">Quote Sent!</h3>
              <p className="font-accent text-cream/70">
                We'll be in touch within 24 hours with availability and a finalized proposal for your {guestCount}-guest event.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
