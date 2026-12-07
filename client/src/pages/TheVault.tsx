import PageLayout from "@/components/PageLayout";
import { IMAGES, LINKS } from "@/lib/images";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "wouter";
import { usePageMeta } from "@/hooks/usePageMeta";
import { toast } from "sonner";
import { submitForm, formValues, NO_SCRIPT_POST } from "@/lib/formspree";
import { useAdoptFormValues, withFound } from "@/hooks/useAdoptFormValues";
import InquiryFormMeta from "@/components/InquiryFormMeta";
import { EVENT_INQUIRY_SENT, EVENT_INQUIRY_TOOL, replyToAgent } from "@/lib/agentTools";
import { trackContactSubmit, trackEventMenusClick } from "@/lib/analytics";
import EventMenuRates from "@/components/event-menus/EventMenuRates";
import { tierHref } from "@/data/eventMenus";
import TextLink from "@/components/TextLink";
import { useToday } from "@/hooks/useToday";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: "easeOut" },
  }),
};

export default function TheVault() {
  usePageMeta("/the-vault");

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", company: "",
    eventDate: "", guestCount: "", eventType: "", message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const today = useToday();
  const [submitting, setSubmitting] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  useAdoptFormValues(formRef, (found) => {
    setFormData((prev) => withFound(prev, found));
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const sending = submitForm({ ...formData, ...formValues(e.currentTarget), _subject: "The Vault Inquiry", source: "the-vault" });
    replyToAgent(e, sending, EVENT_INQUIRY_SENT);
    const ok = await sending;
    if (ok) {
      setSubmitted(true);
      trackContactSubmit("the-vault");
      toast.success("Inquiry submitted! We'll be in touch within 24 hours.");
    } else {
      toast.error("Something went wrong. Please call us at (650) 745-8811.");
    }
    setSubmitting(false);
  };

  return (
    <PageLayout>
      {/* Hero — full bleed vault image */}
      <section className="relative h-[70vh] min-h-[560px] lg:min-h-[640px] flex items-end justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={IMAGES.vault} alt="The Vault private dining room" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        </div>
        <div className="relative z-10 text-center max-w-3xl mx-auto px-6 pb-16">
          <p className="eyebrow !text-cream/60 mb-5">
            Private Dining
          </p>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl text-cream mb-5">The Vault</h1>
          <p className="font-accent italic text-cream/60 text-lg md:text-xl max-w-xl mx-auto leading-relaxed">
            A working bank vault until 2019. Now the only private dining room of its kind on the Peninsula.
          </p>
          <p className="mt-8">
            <a
              href="#inquiry"
              className="inline-flex items-center px-9 py-3.5 border border-cream/40 text-cream font-body text-[12px] tracking-[0.2em] uppercase hover:bg-cream hover:text-charcoal transition-all duration-500"
            >
              Ask about a date
            </a>
          </p>
          <p className="mt-6">
            <Link
              href="/banquet-catering"
              onClick={() => trackEventMenusClick("vault-hero")}
              className="link-line font-body text-[12px] tracking-[0.2em] uppercase text-cream/80 hover:text-cream"
            >
              Event menus &amp; pricing
            </Link>
          </p>
        </div>
      </section>

      {/* Editorial intro — warm cream section */}
      <section className="section-cream">
        <div className="max-w-5xl mx-auto px-6 py-24 md:py-32">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={0}
            className="text-center mb-20"
          >
            <div className="divider-diamond mb-8"><i /></div>
            <p className="eyebrow mb-5">
              Behind a two-ton steel door
            </p>
            <h2 className="font-display text-3xl md:text-5xl text-charcoal mb-8">
              History you can touch
            </h2>
            <p className="font-accent text-charcoal/65 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
              For nearly a century this room held the neighborhood&rsquo;s savings. Step through
              the original vault door and you&rsquo;ll find candlelight, white linen, and the
              warmth of an Italian table where the safe-deposit boxes used to be.
            </p>
          </motion.div>

          {/* The facts a planner needs, as ruled rows: the room, then the menu prices */}
          <div className="mb-24">
            <p className="flex flex-wrap items-baseline gap-x-7 gap-y-2 border-t border-charcoal/10 py-4">
              <span className="font-body text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/70">The room</span>
              <span className="font-accent text-lg md:text-xl text-charcoal">
                12 to 22 guests &middot; screen and sound &middot; private
              </span>
            </p>
            <EventMenuRates variant="line" source="vault-facts" />
          </div>

          {/* Two-column editorial with image */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0}
            >
              <p className="font-accent text-charcoal/60 text-lg leading-[1.8] mb-8">
                Red walls, low light and white tablecloths, in a room that closes behind its original steel door. It works for a client dinner, a milestone birthday, or an evening with your team.
              </p>
              <p className="font-accent text-charcoal/65 text-base leading-[1.8] mb-10">
                The owner coordinates every private event personally, and the chef can write a menu for your group.
              </p>
              <h3 className="font-body text-[11px] tracking-[0.2em] uppercase text-gold mb-5">Good for</h3>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                {[
                  "Corporate dinners", "Client entertainment",
                  "Team celebrations", "Birthday parties",
                  "Rehearsal dinners", "Holiday gatherings",
                  "Product launches", "Wine dinners",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 font-accent text-base text-charcoal/60">
                    <Check size={13} className="text-gold shrink-0 stroke-[1.5]" />
                    {item}
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={1}
              className="aspect-[4/5] overflow-hidden"
            >
              <img
                src={IMAGES.vaultAlt}
                alt="The Vault dining setup with red walls and historic Linden Avenue photographs"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Dining Options — dark section */}
      <section className="section-dark">
        <div className="max-w-4xl mx-auto px-6 py-24 md:py-32">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={0}
            className="text-center mb-16"
          >
            <div className="divider-diamond mb-8 opacity-70"><i /></div>
            <p className="eyebrow !text-gold-light/70 mb-5">
              No two events alike
            </p>
            <h2 className="font-display text-3xl md:text-4xl text-cream mb-6">Dining Options</h2>
            <p className="font-accent text-cream/60 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              Choose one of the prix-fixe event menus, or work with the chef on a menu written for your group.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={1}
            className="grid grid-cols-1 md:grid-cols-2 gap-px bg-cream/10"
          >
            {/* Banquet Prix Fixe */}
            <div className="bg-espresso p-10 md:p-14 text-center">
              <h3 className="font-display text-2xl text-gold-light mb-6">Banquet Prix Fixe</h3>
              <div className="flex items-center justify-center gap-8 mb-6">
                <Link href={tierHref("lunch35")} onClick={() => trackEventMenusClick("vault-options")} className="group">
                  <span className="font-display text-3xl text-cream group-hover:text-gold-light transition-colors duration-300">$35</span>
                  <span className="font-accent text-cream/60 text-base block mt-1">per guest, lunch</span>
                </Link>
                <div className="w-px h-12 bg-cream/10" />
                <Link href={tierHref("dinner65")} onClick={() => trackEventMenusClick("vault-options")} className="group">
                  <span className="font-display text-3xl text-cream group-hover:text-gold-light transition-colors duration-300">$65</span>
                  <span className="font-accent text-cream/60 text-base block mt-1">per guest, dinner</span>
                </Link>
              </div>
              <p className="font-accent text-cream/60 text-base mb-8 leading-relaxed">
                Multi-course menus with optional wine pairings from our cellar.
              </p>
              <Link
                href="/banquet-catering"
                onClick={() => trackEventMenusClick("vault-options")}
                className="inline-flex items-center px-8 py-3 border border-cream/20 text-cream font-body text-[12px] tracking-[0.2em] uppercase hover:bg-cream hover:text-charcoal transition-all duration-300"
              >
                All four event menus &amp; pricing
              </Link>
              <p className="mt-6">
                <a href="#inquiry" className="link-line font-body text-[11px] tracking-[0.2em] uppercase text-cream/70 hover:text-cream">
                  Ask about a date
                </a>
              </p>
            </div>

            {/* Custom Experience */}
            <div className="bg-espresso p-10 md:p-14 text-center">
              <h3 className="font-display text-2xl text-gold-light mb-6">A custom menu</h3>
              <div className="mb-6">
                <span className="font-display text-3xl text-cream">Written for you</span>
                <span className="font-accent text-cream/60 text-base block mt-1">by the chef, for your group</span>
              </div>
              <p className="font-accent text-cream/60 text-base mb-8 leading-relaxed">
                Work directly with the chef on the courses, the wines and the pacing of the evening.
              </p>
              <a
                href="#inquiry"
                className="inline-flex items-center px-8 py-3 bg-gold text-charcoal font-body text-[12px] tracking-[0.2em] uppercase hover:bg-gold-light transition-all duration-300"
              >
                Inquire Now
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Inquiry Form — warm section */}
      <section className="section-warm">
        <div className="max-w-2xl mx-auto px-6 py-24 md:py-32" id="inquiry">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={0}
            className="text-center mb-14"
          >
            <div className="divider-diamond mb-8"><i /></div>
            <p className="eyebrow mb-5">
              Book The Vault
            </p>
            <h2 className="font-display text-3xl md:text-4xl text-charcoal mb-4">Inquire about your event</h2>
            <p className="font-accent text-charcoal/65 text-base">
              Fill out the form below and our events team will respond within 24 hours.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={1}
          >
            {submitted ? (
              <div className="text-center py-20 bg-charcoal/5 border border-gold/10 px-8">
                <Check size={40} className="text-gold mx-auto mb-5 stroke-[1.5]" />
                <h3 className="font-display text-2xl text-charcoal mb-3">Thank You</h3>
                <p className="font-accent text-charcoal/65">
                  We've received your inquiry and will be in touch within 24 hours.
                </p>
              </div>
            ) : (
              <form ref={formRef} {...NO_SCRIPT_POST} {...EVENT_INQUIRY_TOOL} onSubmit={handleSubmit} className="space-y-6">
                <InquiryFormMeta subject={"The Vault Inquiry"} source={"the-vault"} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: "Name *", key: "name", type: "text", placeholder: "Your name", required: true },
                    { label: "Email *", key: "email", type: "email", placeholder: "your@email.com", required: true },
                    { label: "Phone", key: "phone", type: "tel", placeholder: "(555) 123-4567", required: false },
                    { label: "Company", key: "company", type: "text", placeholder: "Company name", required: false },
                    { label: "Preferred Date", key: "eventDate", type: "date", placeholder: "", required: false },
                    { label: "Guest Count", key: "guestCount", type: "number", placeholder: "12\u201322", required: false },
                  ].map((field) => (
                    <div key={field.key}>
                      <label htmlFor={`vault-${field.key}`} className="block font-body text-[11px] tracking-[0.2em] uppercase text-charcoal/65 mb-2.5">{field.label}</label>
                      <input
                        id={`vault-${field.key}`}
                        type={field.type}
                        required={field.required}
                        min={field.type === "date" ? today : field.type === "number" ? 1 : undefined}
                        name={field.key}
                        value={formData[field.key as keyof typeof formData]}
                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                        className="w-full bg-charcoal/[0.03] border border-charcoal/20 px-4 py-3.5 text-charcoal font-accent text-sm placeholder:text-charcoal/60 focus:border-gold/40 focus:bg-white focus:outline-none transition-all duration-300"
                        placeholder={field.placeholder}
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label htmlFor="vault-event-type" className="block font-body text-[11px] tracking-[0.2em] uppercase text-charcoal/65 mb-2.5">Event Type</label>
                  <select id="vault-event-type"
                    name="eventType" value={formData.eventType}
                    onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                    className="w-full bg-charcoal/[0.03] border border-charcoal/20 px-4 py-3.5 text-charcoal font-accent text-sm focus:border-gold/40 focus:bg-white focus:outline-none transition-all duration-300"
                  >
                    <option value="">Select event type</option>
                    <option value="corporate-dinner">Corporate Dinner</option>
                    <option value="client-entertainment">Client Entertainment</option>
                    <option value="team-celebration">Team Celebration</option>
                    <option value="birthday">Birthday / Anniversary</option>
                    <option value="rehearsal-dinner">Rehearsal Dinner</option>
                    <option value="wine-dinner">Wine Dinner</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="vault-additional-details" className="block font-body text-[11px] tracking-[0.2em] uppercase text-charcoal/65 mb-2.5">Additional Details</label>
                  <textarea id="vault-additional-details"
                    name="message" value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                    className="w-full bg-charcoal/[0.03] border border-charcoal/20 px-4 py-3.5 text-charcoal font-accent text-sm placeholder:text-charcoal/60 focus:border-gold/40 focus:bg-white focus:outline-none transition-all duration-300 resize-none"
                    placeholder="Tell us about your event..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-charcoal text-cream font-body text-[12px] tracking-[0.2em] uppercase hover:bg-espresso transition-all duration-300 disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Inquiry"}
                </button>
                <p className="text-center font-accent text-charcoal/60 text-xs">
                  Or call us directly at{" "}
                  <a href="tel:+16507458811" className="text-gold hover:text-gold-light transition-colors">
                    {LINKS.phone}
                  </a>
                  {" "}or{" "}
                  <TextLink location="the-vault" className="text-gold hover:text-gold-light transition-colors" label="text" />
                </p>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </PageLayout>
  );
}
