import { useCallback, useEffect, useState } from "react";
import { api, getStoredAdminToken, setStoredAdminToken } from "../lib/api";
import ImageField from "../components/ImageField";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 border-amber-300",
  contacted: "bg-sky-100 text-sky-800 border-sky-300",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-300",
  cancelled: "bg-rose-100 text-rose-800 border-rose-300",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-300",
  rejected: "bg-rose-100 text-rose-800 border-rose-300",
};

const IMAGE_PRESETS = [
  { label: "Royal Wedding", url: "/images/hero/royal-weddings.jpg" },
  { label: "Pool Oasis", url: "/images/hero/pool-oasis.jpg" },
  { label: "Royal Courtyard", url: "/images/hero/royal-courtyard.jpg" },
  { label: "Royal Dining", url: "/images/hero/royal-dining.jpg" },
  { label: "Heritage Suites", url: "/images/hero/heritage-suites.jpg" },
  { label: "Sangeet Night", url: "/images/events/sangeet-night.jpg" },
  { label: "Haldi Courtyard", url: "/images/events/haldi-courtyard.jpg" },
  { label: "Mehendi Garden", url: "/images/events/mehendi-garden.jpg" },
  { label: "Royal Reception", url: "/images/events/royal-reception.jpg" },
  { label: "Twilight Pool", url: "/images/events/twilight-pool-party.jpg" },
  { label: "Corporate Gala", url: "/images/events/corporate-gala.jpg" },
  { label: "Seminar Hall", url: "/images/services/seminar-hall.jpg" },
  { label: "Study Library", url: "/images/services/study-library.jpg" },
  { label: "Safety Training", url: "/images/services/safety-training.jpg" },
  { label: "Bridal Parlour", url: "/images/services/bridal-parlour.jpg" },
];

const EVENT_CAT_OPTIONS = [
  "Royal Weddings",
  "Pool Parties",
  "Receptions & Galas",
  "Corporate & Cultural",
  "Education & Training",
];

function exportCsv(filename, rows, columns) {
  const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const header = columns.map((c) => escape(c.label)).join(",");
  const body = rows.map((row) => columns.map((c) => escape(c.value(row))).join(",")).join("\n");
  const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const EMPTY_EVENT_FORM = {
  id: null,
  title: "",
  category: "Royal Weddings",
  date: "December 2026",
  venue: "Grand Heritage Lawn",
  guests: "350+ Guests",
  story: "",
  highlightsText: "Floral Decor, Live Music",
  coverImage: "/images/hero/royal-weddings.jpg",
  snap1Image: "/images/events/haldi-courtyard.jpg",
  snap1Caption: "Ceremony Moment",
  snap2Image: "/images/events/royal-reception.jpg",
  snap2Caption: "Evening Lights",
  sendToHero: false,
};

const THEME_ICON_OPTIONS = [
  { id: "weddings", label: "Wedding Rings" },
  { id: "social", label: "Celebration Glass" },
  { id: "corporate", label: "Conference Screen" },
  { id: "private", label: "Family / Guests" },
  { id: "infrastructure", label: "Safety Shield" },
  { id: "education", label: "Education Cap" },
];

const EMPTY_THEME_FORM = {
  id: null,
  title: "",
  tagline: "",
  iconKey: "weddings",
  image: "/images/hero/royal-weddings.jpg",
  active: true,
};

const EMPTY_SERVICE_FORM = {
  id: null,
  themeId: "weddings",
  groupType: "major",
  icon: "💍",
  title: "",
  detail: "",
  highlightsText: "Sprawling Lawns, Floral Setup",
  capacity: "Up to 500 Guests",
  category: "weddings",
  image: "/images/hero/royal-weddings.jpg",
  active: true,
};

const EMPTY_SPACE_FORM = {
  id: null,
  label: "",
  eyebrow: "Inside Kalash Vatika Resort",
  title: "",
  description: "",
  image: "/images/hero/royal-weddings.jpg",
  stat1Label: "Capacity",
  stat1Value: "500+ Guests",
  stat2Label: "Setting",
  stat2Value: "Indoor & Open-Air",
  stat3Label: "Backup",
  stat3Value: "24×7 Generator",
  perksText: "Floral Decor, AC Comfort, Ample Parking, 24×7 Backup",
  ctaLabel: "Book This Space",
  active: true,
};

const EMPTY_PACKAGE_FORM = {
  id: null,
  badge: "Signature",
  featured: false,
  icon: "✨",
  name: "",
  subtitle: "",
  idealFor: "100 – 400 Guests • Full Day",
  highlightsText: "Wedding Lawn & AC Hall\nPremium Catering & Food\nAmple Parking & 24×7 Backup",
  active: true,
};

function buildGuestWhatsAppUrl(kind, item) {
  const digits = String(item.phone || "").replace(/\D/g, "");
  const intl = digits.length === 10 ? `91${digits}` : digits;
  if (!intl) return "#";

  const lines = [
    `Namaste ${item.name}! 🙏`,
    `Greetings from Kalash Vatika Resort, Gorakhpur.`,
    ``,
    `We are reaching out regarding your ${
      kind === "quote"
        ? "quotation request"
        : kind === "inquiry"
        ? "inquiry"
        : "booking request"
    }:`,
    `• Reference ID: ${item.reference}`,
  ];

  if (kind === "booking") {
    lines.push(`• Occasion: ${item.eventType}`);
    lines.push(`• Date: ${item.startDate || "Flexible"} (${item.days} ${item.days === 1 ? "Day" : "Days"})`);
    lines.push(`• Guests: ${item.guests}`);
    if (item.notes) lines.push(`• Notes: ${item.notes}`);
  } else if (kind === "quote") {
    lines.push(`• Occasion: ${item.eventType}`);
    lines.push(`• Date: ${item.startDate || "Flexible"} (${item.days} ${item.days === 1 ? "Day" : "Days"})`);
    lines.push(`• Expected Guests: ${item.guestCount}`);
    if (item.addons?.length) lines.push(`• Selected Facilities: ${item.addons.join(", ")}`);
  } else {
    lines.push(`• Service Theme: ${item.serviceTheme || item.serviceTitle}`);
    if (item.guests) lines.push(`• Guests: ${item.guests}`);
    if (item.message) lines.push(`• Description: ${item.message}`);
  }

  lines.push(``);
  lines.push(`Please let us know a convenient time to discuss the details and finalize arrangements. ✨`);

  return `https://wa.me/${intl}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function buildEmailDraft(kind, item) {
  const lines = [["Reference ID", item.reference]];
  let subject = `Regarding Your Request ${item.reference} — Kalash Vatika Resort`;
  let detailLabel = "request";

  if (kind === "booking") {
    subject = `Regarding Your Booking (${item.reference}) — Kalash Vatika Resort`;
    detailLabel = "booking request";
    lines.push(["Occasion", item.eventType]);
    lines.push(["Start Date", item.startDate || "Flexible"]);
    lines.push(["Duration", `${item.days} ${item.days === 1 ? "Day" : "Days"}`]);
    lines.push(["Guests", item.guests]);
  } else if (kind === "quote") {
    subject = `Your Customized Quotation (${item.reference}) — Kalash Vatika Resort`;
    detailLabel = "quotation request";
    lines.push(["Occasion", item.eventType]);
    lines.push(["Preferred Date", item.startDate || "Flexible"]);
    lines.push(["Expected Guests", String(item.guestCount)]);
    lines.push(["Duration", `${item.days} ${item.days === 1 ? "Day" : "Days"}`]);
    if (item.addons?.length) lines.push(["Selected Facilities", item.addons.join(", ")]);
  } else {
    subject = `Response to Your Inquiry (${item.reference}) — Kalash Vatika Resort`;
    detailLabel = "inquiry";
    lines.push(["Service Theme", item.serviceTheme || item.serviceTitle]);
    if (item.guests) lines.push(["Number of Guests", item.guests]);
    if (item.message) lines.push(["Your Message", item.message]);
  }

  const message = `Dear ${item.name},\n\nThank you for connecting with Kalash Vatika Resort, Gorakhpur regarding your ${detailLabel} (Ref: ${item.reference}).\n\nWe have reviewed your details and would be delighted to host you. Please reply to this email or call/WhatsApp us on +91 72358 30554 to finalize pricing and arrangements.\n\nWarm regards,\nEr. Swatantra Prakash Singh\nManaging Director, Kalash Vatika Resort`;

  return {
    kind,
    recordId: item.id,
    reference: item.reference,
    to: item.email || "",
    toName: item.name || "",
    subject,
    message,
    lines,
    markContacted: item.status === "pending",
  };
}

const EMPTY_HERO_FORM = {
  id: null,
  badgeLabel: "Featured",
  badgeText: "Kalash Vatika Resort",
  headline: "",
  description: "",
  ctaLabel: "Explore Services",
  ctaHref: "#services",
  title: "",
  subtitle: "",
  image: "/images/hero/royal-weddings.jpg",
  active: true,
};

export default function Admin({ onNavigate }) {
  const [authenticated, setAuthenticated] = useState(Boolean(getStoredAdminToken()));
  const [authMode, setAuthMode] = useState("login"); // "login" | "register"
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regSecretKey, setRegSecretKey] = useState("");
  const [showAuthPass, setShowAuthPass] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState(null);

  // Security Tab state
  const [securityInfo, setSecurityInfo] = useState(null);
  const [secCurrentPass, setSecCurrentPass] = useState("");
  const [secNewKey, setSecNewKey] = useState("");
  const [secNewPass, setSecNewPass] = useState("");
  const [secConfirmPass, setSecConfirmPass] = useState("");
  const [secSaving, setSecSaving] = useState(false);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [tab, setTab] = useState("events");

  // Event Editor Modal
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT_FORM);
  const [savingEvent, setSavingEvent] = useState(false);

  // Hero Editor Modal
  const [heroModalOpen, setHeroModalOpen] = useState(false);
  const [heroForm, setHeroForm] = useState(EMPTY_HERO_FORM);
  const [savingHero, setSavingHero] = useState(false);

  // Themes & Services CMS state
  const [selectedThemeId, setSelectedThemeId] = useState("weddings");
  const [serviceGroupFilter, setServiceGroupFilter] = useState("all"); // all | major | additional
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [themeForm, setThemeForm] = useState(EMPTY_THEME_FORM);
  const [savingTheme, setSavingTheme] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE_FORM);
  const [savingService, setSavingService] = useState(false);

  // Spaces Inside Resort CMS state
  const [spaceModalOpen, setSpaceModalOpen] = useState(false);
  const [spaceForm, setSpaceForm] = useState(EMPTY_SPACE_FORM);
  const [savingSpace, setSavingSpace] = useState(false);

  // Packages CMS state
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [packageForm, setPackageForm] = useState(EMPTY_PACKAGE_FORM);
  const [savingPackage, setSavingPackage] = useState(false);

  // Direct Email Composer state
  const [emailDraft, setEmailDraft] = useState(null);
  const [sendingEmail, setSendingEmail] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const loadSecurity = useCallback(async () => {
    try {
      const sec = await api.adminGetSecurity();
      setSecurityInfo(sec);
      if (sec.currentAdmin) setCurrentAdmin(sec.currentAdmin);
    } catch {
      // ignore
    }
  }, []);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await api.adminOverview();
      setData(res);
      setAuthenticated(true);
      loadSecurity();
    } catch (err) {
      if (err.status === 401) {
        setStoredAdminToken("");
        setAuthenticated(false);
      } else {
        setErrorMsg(err.message || "Could not load dashboard data.");
      }
    } finally {
      setLoading(false);
    }
  }, [loadSecurity]);

  useEffect(() => {
    if (!getStoredAdminToken()) return undefined;
    let cancelled = false;
    api
      .adminOverview()
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setAuthenticated(true);
          loadSecurity();
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) {
          setStoredAdminToken("");
          setAuthenticated(false);
        } else {
          setErrorMsg(err.message || "Could not load dashboard data.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [loadSecurity]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await api.adminLogin(loginEmail, loginPassword);
      setStoredAdminToken(res.token);
      setCurrentAdmin(res.admin || { email: loginEmail });
      setLoginPassword("");
      setAuthenticated(true);
      await loadOverview();
    } catch (err) {
      setLoginError(err.message || "Login failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await api.adminRegister({
        name: regName,
        email: regEmail,
        password: regPassword,
        secretKey: regSecretKey,
      });
      setStoredAdminToken(res.token);
      setCurrentAdmin(res.admin || { email: regEmail, name: regName });
      setRegPassword("");
      setRegSecretKey("");
      setAuthenticated(true);
      showToast("Admin account created and signed in with JWT!");
      await loadOverview();
    } catch (err) {
      setLoginError(err.message || "Registration failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleUpdateSecretKey = async (e) => {
    e.preventDefault();
    setSecSaving(true);
    setErrorMsg("");
    try {
      const res = await api.adminUpdateSecretKey(secCurrentPass, secNewKey);
      showToast(res.message || "Registration Secret Key updated!");
      setSecCurrentPass("");
      setSecNewKey("");
      await loadSecurity();
    } catch (err) {
      setErrorMsg(err.message || "Could not update Secret Key.");
    } finally {
      setSecSaving(false);
    }
  };

  const handleChangeOwnPassword = async (e) => {
    e.preventDefault();
    if (secNewPass !== secConfirmPass) {
      setErrorMsg("New password and confirm password do not match.");
      return;
    }
    setSecSaving(true);
    setErrorMsg("");
    try {
      const res = await api.adminChangePassword(secCurrentPass, secNewPass);
      showToast(res.message || "Password updated!");
      setSecCurrentPass("");
      setSecNewPass("");
      setSecConfirmPass("");
    } catch (err) {
      setErrorMsg(err.message || "Could not update password.");
    } finally {
      setSecSaving(false);
    }
  };

  const handleDeleteAdminUser = async (adm) => {
    if (!window.confirm(`Remove admin account “${adm.email}”?`)) return;
    try {
      await api.adminDeleteAdmin(adm.id);
      showToast("Admin account removed.");
      await loadSecurity();
    } catch (err) {
      setErrorMsg(err.message || "Could not remove admin.");
    }
  };

  const handleLogout = async () => {
    await api.adminLogout().catch(() => {});
    setStoredAdminToken("");
    setAuthenticated(false);
    setCurrentAdmin(null);
    setData(null);
  };

  // --- Booking / Quote / Inquiry / Review actions ---
  const handleStatusChange = async (kind, id, status) => {
    try {
      await api.adminUpdateRecord({ kind, id, status });
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Update failed.");
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm("Delete this booking inquiry permanently?")) return;
    try {
      await api.adminDeleteBooking(id);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Delete failed.");
    }
  };

  const handleReviewStatus = async (id, status) => {
    try {
      await api.adminUpdateReview(id, status);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Review update failed.");
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      await api.adminDeleteReview(id);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Delete failed.");
    }
  };

  // --- Past Events CMS Actions ---
  const openAddEvent = () => {
    setEventForm(EMPTY_EVENT_FORM);
    setEventModalOpen(true);
  };

  const openEditEvent = (ev) => {
    setEventForm({
      id: ev.id,
      title: ev.title || "",
      category: ev.category || "Royal Weddings",
      date: ev.date || "",
      venue: ev.venue || "",
      guests: ev.guests || "",
      story: ev.story || "",
      highlightsText: (ev.highlights || []).join(", "),
      coverImage: ev.coverImage || "/images/hero/royal-weddings.jpg",
      snap1Image: ev.snapshots?.[0]?.image || "",
      snap1Caption: ev.snapshots?.[0]?.caption || "",
      snap2Image: ev.snapshots?.[1]?.image || "",
      snap2Caption: ev.snapshots?.[1]?.caption || "",
      sendToHero: Boolean(ev.inHero),
    });
    setEventModalOpen(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setSavingEvent(true);
    setErrorMsg("");
    try {
      const snapshots = [];
      if (eventForm.snap1Image.trim()) {
        snapshots.push({
          image: eventForm.snap1Image.trim(),
          caption: eventForm.snap1Caption.trim() || "Moment 1",
        });
      }
      if (eventForm.snap2Image.trim()) {
        snapshots.push({
          image: eventForm.snap2Image.trim(),
          caption: eventForm.snap2Caption.trim() || "Moment 2",
        });
      }

      const payload = {
        id: eventForm.id || undefined,
        title: eventForm.title,
        category: eventForm.category,
        date: eventForm.date,
        venue: eventForm.venue,
        guests: eventForm.guests,
        story: eventForm.story,
        highlights: eventForm.highlightsText,
        coverImage: eventForm.coverImage,
        snapshots,
        sendToHero: eventForm.sendToHero,
      };

      if (eventForm.id) {
        await api.adminUpdateEvent(payload);
        showToast("Past event updated successfully!");
      } else {
        await api.adminCreateEvent(payload);
        showToast(
          eventForm.sendToHero
            ? "Event created and featured in the Hero section!"
            : "Past event added!"
        );
      }

      setEventModalOpen(false);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not save event.");
    } finally {
      setSavingEvent(false);
    }
  };

  const handleToggleEventHero = async (ev) => {
    setErrorMsg("");
    try {
      if (ev.inHero) {
        await api.adminRemoveEventFromHero(ev.id);
        showToast(`Removed “${ev.title}” from the Hero section.`);
      } else {
        await api.adminPromoteEventToHero(ev.id);
        showToast(`★ “${ev.title}” is now LIVE in the Hero section!`);
      }
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not update Hero status.");
    }
  };

  const handleDeleteEvent = async (ev) => {
    if (!window.confirm(`Delete past event “${ev.title}”? If featured in Hero, it will also be removed.`)) {
      return;
    }
    try {
      await api.adminDeleteEvent(ev.id);
      showToast("Past event deleted.");
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not delete event.");
    }
  };

  // --- Hero Slides CMS Actions ---
  const openAddHero = () => {
    setHeroForm(EMPTY_HERO_FORM);
    setHeroModalOpen(true);
  };

  const openEditHero = (slide) => {
    setHeroForm({
      id: slide.id,
      badgeLabel: slide.badgeLabel || "",
      badgeText: slide.badgeText || "",
      headline: slide.headline || "",
      description: slide.description || "",
      ctaLabel: slide.ctaLabel || "",
      ctaHref: slide.ctaHref || "#services",
      title: slide.title || "",
      subtitle: slide.subtitle || "",
      image: slide.image || "",
      active: slide.active !== false,
    });
    setHeroModalOpen(true);
  };

  const handleSaveHero = async (e) => {
    e.preventDefault();
    setSavingHero(true);
    setErrorMsg("");
    try {
      if (heroForm.id) {
        await api.adminUpdateHeroSlide(heroForm);
        showToast("Hero slide updated!");
      } else {
        await api.adminCreateHeroSlide(heroForm);
        showToast("New Hero slide added!");
      }
      setHeroModalOpen(false);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not save hero slide.");
    } finally {
      setSavingHero(false);
    }
  };

  const handleMoveHero = async (index, delta) => {
    const slides = data?.heroSlides || [];
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const nextOrder = [...slides];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIdx, 0, moved);
    try {
      await api.adminReorderHeroSlides(nextOrder.map((s) => s.id));
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not reorder slides.");
    }
  };

  const handleToggleHeroActive = async (slide) => {
    try {
      await api.adminUpdateHeroSlide({ id: slide.id, active: !slide.active });
      showToast(slide.active ? "Hero slide hidden." : "Hero slide is now live!");
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not update slide visibility.");
    }
  };

  const handleDeleteHero = async (slide) => {
    if (!window.confirm(`Delete hero slide “${slide.headline}”?`)) return;
    try {
      await api.adminDeleteHeroSlide(slide.id);
      showToast("Hero slide deleted.");
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not delete hero slide.");
    }
  };

  // --- Service Themes & Services CMS Actions ---
  const openAddTheme = () => {
    setThemeForm(EMPTY_THEME_FORM);
    setThemeModalOpen(true);
  };

  const openEditTheme = (theme) => {
    setThemeForm({
      id: theme.id,
      title: theme.title || "",
      tagline: theme.tagline || "",
      iconKey: theme.iconKey || "weddings",
      image: theme.image || "/images/hero/royal-weddings.jpg",
      active: theme.active !== false,
    });
    setThemeModalOpen(true);
  };

  const handleSaveTheme = async (e) => {
    e.preventDefault();
    setSavingTheme(true);
    setErrorMsg("");
    try {
      if (themeForm.id) {
        await api.adminUpdateTheme(themeForm);
        showToast("Theme updated!");
      } else {
        const res = await api.adminCreateTheme(themeForm);
        if (res.theme?.id) setSelectedThemeId(res.theme.id);
        showToast("New Theme created! Now add Major or Additional services under it.");
      }
      setThemeModalOpen(false);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not save theme.");
    } finally {
      setSavingTheme(false);
    }
  };

  const handleDeleteTheme = async (theme) => {
    if (
      !window.confirm(
        `Delete theme “${theme.title}” and all services nested inside it?`
      )
    ) {
      return;
    }
    try {
      await api.adminDeleteTheme(theme.id);
      showToast("Theme deleted.");
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not delete theme.");
    }
  };

  const openAddService = (groupType = "major", themeId = selectedThemeId) => {
    setServiceForm({
      ...EMPTY_SERVICE_FORM,
      themeId: themeId || data?.serviceThemes?.[0]?.id || "weddings",
      groupType,
      icon: groupType === "additional" ? "🎓" : "✨",
      capacity: groupType === "additional" ? "Training / Study" : "Available On-Site",
      category: groupType === "additional" ? "Training" : themeId || "weddings",
    });
    setServiceModalOpen(true);
  };

  const openEditService = (svc) => {
    setServiceForm({
      id: svc.id,
      themeId: svc.themeId || svc.categoryId || "weddings",
      groupType: svc.groupType === "additional" ? "additional" : "major",
      icon: svc.icon || "✨",
      title: svc.title || "",
      detail: svc.detail || "",
      highlightsText: (svc.highlights || svc.features || []).join(", "),
      capacity: svc.capacity || "",
      category: svc.category || svc.themeId || "weddings",
      image: svc.image || "/images/hero/royal-weddings.jpg",
      active: svc.active !== false,
    });
    setServiceModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setSavingService(true);
    setErrorMsg("");
    try {
      const payload = {
        ...serviceForm,
        highlights: serviceForm.highlightsText,
      };
      if (serviceForm.id) {
        await api.adminUpdateService(payload);
        showToast("Service updated!");
      } else {
        await api.adminCreateService(payload);
        setSelectedThemeId(serviceForm.themeId);
        showToast(
          `Added new ${serviceForm.groupType === "additional" ? "Additional" : "Major"} service!`
        );
      }
      setServiceModalOpen(false);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not save service.");
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async (svc) => {
    if (!window.confirm(`Delete service “${svc.title}”?`)) return;
    try {
      await api.adminDeleteService(svc.id);
      showToast("Service deleted.");
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not delete service.");
    }
  };

  // --- Spaces Inside Resort CMS Actions ---
  const openAddSpace = () => {
    setSpaceForm(EMPTY_SPACE_FORM);
    setSpaceModalOpen(true);
  };

  const openEditSpace = (sp) => {
    setSpaceForm({
      id: sp.id,
      label: sp.label || "",
      eyebrow: sp.eyebrow || "Inside Kalash Vatika Resort",
      title: sp.title || "",
      description: sp.description || "",
      image: sp.image || "/images/hero/royal-weddings.jpg",
      stat1Label: sp.stats?.[0]?.label || "Capacity",
      stat1Value: sp.stats?.[0]?.value || "",
      stat2Label: sp.stats?.[1]?.label || "Setting",
      stat2Value: sp.stats?.[1]?.value || "",
      stat3Label: sp.stats?.[2]?.label || "Backup",
      stat3Value: sp.stats?.[2]?.value || "",
      perksText: (sp.perks || []).join(", "),
      ctaLabel: sp.ctaLabel || "Book This Space",
      active: sp.active !== false,
    });
    setSpaceModalOpen(true);
  };

  const handleSaveSpace = async (e) => {
    e.preventDefault();
    setSavingSpace(true);
    setErrorMsg("");
    try {
      const stats = [
        { label: spaceForm.stat1Label, value: spaceForm.stat1Value },
        { label: spaceForm.stat2Label, value: spaceForm.stat2Value },
        { label: spaceForm.stat3Label, value: spaceForm.stat3Value },
      ].filter((s) => s.label.trim() && s.value.trim());

      const payload = {
        id: spaceForm.id || undefined,
        label: spaceForm.label,
        eyebrow: spaceForm.eyebrow,
        title: spaceForm.title,
        description: spaceForm.description,
        image: spaceForm.image,
        stats,
        perks: spaceForm.perksText,
        ctaLabel: spaceForm.ctaLabel,
        active: spaceForm.active,
      };

      if (spaceForm.id) {
        await api.adminUpdateSpace(payload);
        showToast("Space updated!");
      } else {
        await api.adminCreateSpace(payload);
        showToast("New space added live to the website!");
      }
      setSpaceModalOpen(false);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not save space.");
    } finally {
      setSavingSpace(false);
    }
  };

  const handleMoveSpace = async (index, delta) => {
    const list = data?.spaces || [];
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const nextOrder = [...list];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIdx, 0, moved);
    try {
      await api.adminReorderSpaces(nextOrder.map((s) => s.id));
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not reorder spaces.");
    }
  };

  const handleDeleteSpace = async (sp) => {
    if (!window.confirm(`Delete space “${sp.title}”?`)) return;
    try {
      await api.adminDeleteSpace(sp.id);
      showToast("Space deleted.");
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not delete space.");
    }
  };

  // --- Packages CMS Actions ---
  const openAddPackage = () => {
    setPackageForm(EMPTY_PACKAGE_FORM);
    setPackageModalOpen(true);
  };

  const openEditPackage = (pkg) => {
    setPackageForm({
      id: pkg.id,
      badge: pkg.badge || "Signature",
      featured: Boolean(pkg.featured),
      icon: pkg.icon || "✨",
      name: pkg.name || "",
      subtitle: pkg.subtitle || "",
      idealFor: pkg.idealFor || "",
      highlightsText: (pkg.highlights || []).join("\n"),
      active: pkg.active !== false,
    });
    setPackageModalOpen(true);
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    setSavingPackage(true);
    setErrorMsg("");
    try {
      const payload = {
        id: packageForm.id || undefined,
        badge: packageForm.badge,
        featured: packageForm.featured,
        icon: packageForm.icon,
        name: packageForm.name,
        subtitle: packageForm.subtitle,
        idealFor: packageForm.idealFor,
        highlights: packageForm.highlightsText,
        active: packageForm.active,
      };
      if (packageForm.id) {
        await api.adminUpdatePackage(payload);
        showToast("Package updated!");
      } else {
        await api.adminCreatePackage(payload);
        showToast("New package added live to the website!");
      }
      setPackageModalOpen(false);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not save package.");
    } finally {
      setSavingPackage(false);
    }
  };

  const handleMovePackage = async (index, delta) => {
    const list = data?.packages || [];
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const nextOrder = [...list];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIdx, 0, moved);
    try {
      await api.adminReorderPackages(nextOrder.map((p) => p.id));
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not reorder packages.");
    }
  };

  const handleDeletePackage = async (pkg) => {
    if (!window.confirm(`Delete package “${pkg.name}”?`)) return;
    try {
      await api.adminDeletePackage(pkg.id);
      showToast("Package deleted.");
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not delete package.");
    }
  };

  // --- Direct Email Reply Action ---
  const openEmailComposer = (kind, item) => {
    setErrorMsg("");
    setEmailDraft(buildEmailDraft(kind, item));
  };

  const handleSendAdminEmail = async (e) => {
    e.preventDefault();
    if (!emailDraft) return;
    setSendingEmail(true);
    setErrorMsg("");
    try {
      const res = await api.adminSendEmail(emailDraft);
      showToast(res.message || `Email sent to ${emailDraft.to}!`);
      setEmailDraft(null);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message || "Could not send email.");
    } finally {
      setSendingEmail(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#1a080b] via-[#340a10] to-[#140608] px-4 py-28 text-white">
        <div className="w-full max-w-md rounded-3xl border border-[#d9b25f]/40 bg-white/[0.06] p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#d9b25f] bg-[#58111A] text-xl text-[#f3d89b]">
              🔐
            </span>
            <p className="mt-3 font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f3d89b]">
              JWT Secured • Kalash Vatika Management
            </p>
            <h1 className="mt-1 font-['Cormorant_SC',serif] text-3xl font-bold tracking-wide text-white">
              {authMode === "login" ? "Admin Sign In" : "Register Admin"}
            </h1>
            <p className="mt-2 font-['Montserrat',sans-serif] text-xs text-white/70">
              {authMode === "login"
                ? "Sign in with your email and password to access the Admin Portal."
                : "Create a new admin account using the Registration Secret Key."}
            </p>
          </div>

          {/* Segmented Mode Switch */}
          <div className="mt-6 grid grid-cols-2 rounded-full border border-[#d9b25f]/35 bg-black/30 p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setLoginError("");
              }}
              className={`cursor-pointer rounded-full py-2 font-['Montserrat',sans-serif] text-xs font-semibold transition-all ${
                authMode === "login"
                  ? "bg-gradient-to-r from-[#e6c478] to-[#b8893f] text-[#240a0e] shadow"
                  : "text-white/75 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setLoginError("");
              }}
              className={`cursor-pointer rounded-full py-2 font-['Montserrat',sans-serif] text-xs font-semibold transition-all ${
                authMode === "register"
                  ? "bg-gradient-to-r from-[#e6c478] to-[#b8893f] text-[#240a0e] shadow"
                  : "text-white/75 hover:text-white"
              }`}
            >
              Register
            </button>
          </div>

          {authMode === "login" ? (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@kalashvatika.com"
                  className="mt-1.5 w-full rounded-xl border border-white/25 bg-black/30 px-4 py-3 font-['Montserrat',sans-serif] text-sm text-white outline-none focus:border-[#f3d89b]"
                />
              </div>

              <div>
                <label className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showAuthPass ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-white/25 bg-black/30 px-4 py-3 pr-16 font-['Montserrat',sans-serif] text-sm text-white outline-none focus:border-[#f3d89b]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer font-['Montserrat',sans-serif] text-[10.5px] font-semibold text-[#f3d89b]"
                  >
                    {showAuthPass ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="rounded-xl border border-red-400/40 bg-red-950/60 px-3.5 py-2 font-['Montserrat',sans-serif] text-xs text-red-200">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="btn-royal-gold w-full cursor-pointer rounded-full py-3 font-['Montserrat',sans-serif] text-xs font-semibold tracking-wider text-white disabled:opacity-60"
              >
                {loggingIn ? "Signing In..." : "Sign In Securely →"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
              <div>
                <label className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Er. Swatantra Prakash Singh"
                  className="mt-1 w-full rounded-xl border border-white/25 bg-black/30 px-4 py-2.5 font-['Montserrat',sans-serif] text-sm text-white outline-none focus:border-[#f3d89b]"
                />
              </div>

              <div>
                <label className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="owner@kalashvatika.com"
                  className="mt-1 w-full rounded-xl border border-white/25 bg-black/30 px-4 py-2.5 font-['Montserrat',sans-serif] text-sm text-white outline-none focus:border-[#f3d89b]"
                />
              </div>

              <div>
                <label className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b]">
                  Password * <span className="font-normal text-white/55">(min 8 chars)</span>
                </label>
                <div className="relative mt-1">
                  <input
                    type={showAuthPass ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full rounded-xl border border-white/25 bg-black/30 px-4 py-2.5 pr-16 font-['Montserrat',sans-serif] text-sm text-white outline-none focus:border-[#f3d89b]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer font-['Montserrat',sans-serif] text-[10.5px] font-semibold text-[#f3d89b]"
                  >
                    {showAuthPass ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b]">
                  Registration Secret Key *
                </label>
                <input
                  type="password"
                  required
                  value={regSecretKey}
                  onChange={(e) => setRegSecretKey(e.target.value)}
                  placeholder="Enter owner secret key"
                  className="mt-1 w-full rounded-xl border border-[#d9b25f]/50 bg-black/35 px-4 py-2.5 font-['Montserrat',sans-serif] text-sm text-white outline-none focus:border-[#f3d89b]"
                />
                {/* <p className="mt-1 font-['Montserrat',sans-serif] text-[10px] text-white/55">
                  Initial key matches your server&apos;s <code className="text-[#f3d89b]">ADMIN_PASSWORD</code> and can be changed anytime inside Admin → Security.
                </p> */}
              </div>

              {loginError && (
                <p className="rounded-xl border border-red-400/40 bg-red-950/60 px-3.5 py-2 font-['Montserrat',sans-serif] text-xs text-red-200">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="btn-royal-gold w-full cursor-pointer rounded-full py-3 font-['Montserrat',sans-serif] text-xs font-semibold tracking-wider text-white disabled:opacity-60"
              >
                {loggingIn ? "Creating Account..." : "Register Admin Account →"}
              </button>
            </form>
          )}

          <div className="mt-5 text-center">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.("home", "#home");
              }}
              className="font-['Montserrat',sans-serif] text-xs text-white/75 underline hover:text-[#f3d89b]"
            >
              ← Back to Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const bookings = data?.bookings || [];
  const quotes = data?.quotes || [];
  const inquiries = data?.inquiries || [];
  const reviews = data?.testimonials || [];
  const heroSlides = data?.heroSlides || [];
  const pastEvents = data?.pastEvents || [];
  const serviceThemes = data?.serviceThemes || [];
  const allServices = data?.services || [];
  const resortSpaces = data?.spaces || [];
  const resortPackages = data?.packages || [];
  const activeTheme =
    serviceThemes.find((t) => t.id === selectedThemeId) || serviceThemes[0];
  const themeServices = activeTheme
    ? allServices.filter((s) => {
        const matchesTheme = (s.themeId || s.categoryId) === activeTheme.id;
        if (!matchesTheme) return false;
        if (serviceGroupFilter === "all") return true;
        return s.groupType === serviceGroupFilter;
      })
    : [];
  const storage = data?.storage;

  return (
    <div className="min-h-screen bg-[#f8f2e7] px-[4vw] pb-20 pt-28 text-[#2c1518]">
      <div className="mx-auto max-w-7xl">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#e2d2b5] pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-['Montserrat',sans-serif] text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8a6530]">
              Kalash Vatika Resort • Management Portal
            </p>
            <h1 className="mt-1 font-['Cormorant_SC',serif] text-3xl font-bold text-[#58111A] sm:text-4xl">
              Content &amp; Bookings Dashboard
            </h1>
            {storage && (
              <p className="mt-1 inline-flex flex-wrap items-center gap-x-3 gap-y-1 font-['Montserrat',sans-serif] text-[11px] font-medium text-[#6c5255]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      storage.persistent ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  Storage: <strong>{storage.label}</strong>
                </span>
                {currentAdmin?.email && (
                  <span className="rounded-full border border-[#d9b25f]/50 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#58111A]">
                    🔐 JWT: {currentAdmin.email}
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.("home", "#home");
              }}
              className="rounded-full border border-[#c9a45c] bg-white px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-[#7a541d] hover:bg-[#faf2e4]"
            >
              ↗ View Live Site
            </a>
            <button
              type="button"
              onClick={loadOverview}
              disabled={loading}
              className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-full bg-[#58111A] px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b] hover:bg-[#6e1722] transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Alerts & Toast */}
        {toastMsg && (
          <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 font-['Montserrat',sans-serif] text-xs font-semibold text-emerald-800 shadow-sm">
            ✓ {toastMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 font-['Montserrat',sans-serif] text-xs text-red-800">
            {errorMsg}
          </div>
        )}

        {/* KPI Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Hero Slides", value: stats.activeHeroSlides ?? 0, sub: `${stats.totalHeroSlides ?? 0} total slides` },
            { label: "Past Events", value: stats.totalPastEvents ?? 0, sub: `${stats.eventsInHero ?? 0} featured in Hero` },
            { label: "Bookings", value: stats.totalBookings ?? 0, sub: `${stats.pendingBookings ?? 0} pending` },
            { label: "Confirmed", value: stats.confirmedBookings ?? 0, sub: "Date locked" },
            { label: "Quotes", value: stats.totalQuotes ?? 0, sub: "Custom checklists" },
            { label: "Reviews", value: stats.approvedReviews ?? 0, sub: `${stats.pendingReviews ?? 0} pending` },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#e2d2b5] bg-white p-4 shadow-sm"
            >
              <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-wider text-[#8a6530]">
                {kpi.label}
              </p>
              <p className="mt-1 font-['Cormorant_SC',serif] text-3xl font-bold text-[#58111A]">
                {kpi.value}
              </p>
              <p className="mt-0.5 font-['Montserrat',sans-serif] text-[10.5px] text-[#6d5457]">
                {kpi.sub}
              </p>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#e2d2b5] bg-white p-1.5 sm:rounded-full">
            {[
              { id: "events", label: `Past Events (${pastEvents.length})` },
              { id: "hero", label: `Hero Slides (${heroSlides.length})` },
              { id: "services", label: `Services & Themes (${allServices.length})` },
              { id: "spaces", label: `Spaces (${resortSpaces.length})` },
              { id: "packages", label: `Packages (${resortPackages.length})` },
              { id: "bookings", label: `Bookings (${bookings.length})` },
              { id: "quotes", label: `Quotes (${quotes.length})` },
              { id: "inquiries", label: `Inquiries (${inquiries.length})` },
              { id: "reviews", label: `Reviews (${reviews.length})` },
              { id: "security", label: "🔐 Security" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`cursor-pointer rounded-full px-4 py-1.5 font-['Montserrat',sans-serif] text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? "bg-[#58111A] text-[#f3d89b]"
                    : "text-[#58111A] hover:bg-[#faf2e4]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "events" && (
            <button
              type="button"
              onClick={openAddEvent}
              className="btn-royal-gold cursor-pointer rounded-full px-5 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
            >
              + Add Past Event
            </button>
          )}

          {tab === "hero" && (
            <button
              type="button"
              onClick={openAddHero}
              className="btn-royal-gold cursor-pointer rounded-full px-5 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
            >
              + Add Hero Slide
            </button>
          )}

          {tab === "services" && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openAddTheme}
                className="cursor-pointer rounded-full border border-[#58111A]/25 bg-white px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
              >
                + Add Theme
              </button>
              <button
                type="button"
                onClick={() => openAddService("major", activeTheme?.id)}
                className="btn-royal-gold cursor-pointer rounded-full px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
              >
                + Add Major Service
              </button>
              <button
                type="button"
                onClick={() => openAddService("additional", activeTheme?.id)}
                className="cursor-pointer rounded-full bg-[#58111A] px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-[#f3d89b] hover:bg-[#6e1722] transition-colors"
              >
                + Add Additional Service
              </button>
            </div>
          )}

          {tab === "spaces" && (
            <button
              type="button"
              onClick={openAddSpace}
              className="btn-royal-gold cursor-pointer rounded-full px-5 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
            >
              + Add Space
            </button>
          )}

          {tab === "packages" && (
            <button
              type="button"
              onClick={openAddPackage}
              className="btn-royal-gold cursor-pointer rounded-full px-5 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-white"
            >
              + Add Package
            </button>
          )}

          {tab === "bookings" && bookings.length > 0 && (
            <button
              type="button"
              onClick={() =>
                exportCsv("kalash-vatika-bookings.csv", bookings, [
                  { label: "Reference", value: (r) => r.reference },
                  { label: "Name", value: (r) => r.name },
                  { label: "Phone", value: (r) => r.phone },
                  { label: "Occasion", value: (r) => r.eventType },
                  { label: "Start Date", value: (r) => r.startDate },
                  { label: "Days", value: (r) => r.days },
                  { label: "Guests", value: (r) => r.guests },
                  { label: "Status", value: (r) => r.status },
                ])
              }
              className="cursor-pointer rounded-full border border-[#c9a45c] bg-white px-4 py-2 font-['Montserrat',sans-serif] text-xs font-semibold text-[#7a541d] hover:bg-[#faf2e4]"
            >
              ↓ Export CSV
            </button>
          )}
        </div>

        {/* ============ TAB: PAST EVENTS CMS (with Send to Hero!) ============ */}
        {tab === "events" && (
          <div className="mt-5">
            <div className="mb-4 rounded-2xl border border-[#d9b25f]/40 bg-[#fffaf0] px-5 py-3.5 font-['Montserrat',sans-serif] text-xs text-[#5b3f1a]">
              <strong>Tip:</strong> Click <strong>“★ Send to Hero”</strong> on any past event
              below to immediately feature it at the top of the homepage Hero carousel! Click{" "}
              <strong>“✓ In Hero — Remove”</strong> anytime to take it off.
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {pastEvents.map((ev) => (
                <article
                  key={ev.id}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all ${
                    ev.inHero
                      ? "border-[#c9a45c] ring-2 ring-[#d9b25f]/35"
                      : "border-[#e2d2b5]"
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1a080b]">
                    <img
                      src={ev.coverImage}
                      alt={ev.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-semibold text-[#f3d89b] backdrop-blur-sm">
                      {ev.category}
                    </span>
                    {ev.inHero && (
                      <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#f7df9d] to-[#d4a54d] px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-bold text-[#2c1518] shadow">
                        ★ Featured in Hero
                      </span>
                    )}
                    <p className="absolute bottom-2.5 left-3 font-['Montserrat',sans-serif] text-[10.5px] font-medium text-white/90">
                      {ev.date} • {ev.guests}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-['Cormorant_SC',serif] text-xl font-bold leading-tight text-[#58111A]">
                        {ev.title}
                      </h3>
                      <p className="mt-0.5 font-['Montserrat',sans-serif] text-[10.5px] font-semibold text-[#8a6530]">
                        {ev.venue}
                      </p>
                      <p className="mt-2 line-clamp-2 font-['Montserrat',sans-serif] text-xs leading-relaxed text-[#5c4245]">
                        {ev.story}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#f0e5d1] pt-3">
                      <button
                        type="button"
                        onClick={() => handleToggleEventHero(ev)}
                        className={`w-full cursor-pointer rounded-full py-2 font-['Montserrat',sans-serif] text-xs font-semibold transition-all ${
                          ev.inHero
                            ? "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300"
                            : "btn-royal-gold text-white shadow-sm"
                        }`}
                      >
                        {ev.inHero ? "✓ In Hero — Remove" : "★ Send to Hero"}
                      </button>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openEditEvent(ev)}
                          className="flex-1 cursor-pointer rounded-full border border-[#58111A]/20 bg-[#fdfaf3] py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev)}
                          className="flex-1 cursor-pointer rounded-full border border-rose-200 bg-rose-50/70 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ============ TAB: HERO SLIDES CMS ============ */}
        {tab === "hero" && (
          <div className="mt-5 space-y-3.5">
            {heroSlides.length === 0 ? (
              <div className="rounded-2xl border border-[#e2d2b5] bg-white p-10 text-center font-['Montserrat',sans-serif] text-sm text-[#7a6164]">
                No hero slides found. Click “+ Add Hero Slide” or promote a Past Event!
              </div>
            ) : (
              heroSlides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className={`flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center ${
                    slide.active ? "border-[#e2d2b5]" : "border-dashed border-neutral-300 opacity-70"
                  }`}
                >
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-[#1a080b] sm:h-24 sm:w-40">
                    <img
                      src={slide.image}
                      alt={slide.headline}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-black/65 px-2 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-bold text-[#f3d89b]">
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#f5ebda] px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-bold uppercase tracking-wider text-[#8a6530]">
                        {slide.badgeLabel}
                      </span>
                      {slide.sourceEventId && (
                        <span className="rounded-full bg-gradient-to-r from-[#f7df9d] to-[#d9b25f] px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-bold text-[#2c1518]">
                          ★ From Past Event
                        </span>
                      )}
                      {!slide.active && (
                        <span className="rounded-full bg-neutral-200 px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-semibold text-neutral-700">
                          Hidden
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-['Cormorant_SC',serif] text-xl font-bold text-[#58111A]">
                      {slide.headline}
                    </h3>
                    <p className="font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#7a615f]">
                      Orbital Label: <span className="text-[#2c1518]">{slide.title}</span>
                      {slide.subtitle ? ` — ${slide.subtitle}` : ""} • CTA: “{slide.ctaLabel}”
                    </p>
                    <p className="mt-1 line-clamp-1 font-['Montserrat',sans-serif] text-xs text-[#5c4245]">
                      {slide.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveHero(idx, -1)}
                      title="Move up"
                      className="cursor-pointer rounded-lg border border-[#decba7] bg-[#fdfaf3] px-2.5 py-1.5 text-xs font-bold text-[#58111A] disabled:opacity-35 hover:bg-[#faf0dd]"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === heroSlides.length - 1}
                      onClick={() => handleMoveHero(idx, 1)}
                      title="Move down"
                      className="cursor-pointer rounded-lg border border-[#decba7] bg-[#fdfaf3] px-2.5 py-1.5 text-xs font-bold text-[#58111A] disabled:opacity-35 hover:bg-[#faf0dd]"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleHeroActive(slide)}
                      className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-3 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#58111A] hover:bg-[#faf2e4]"
                    >
                      {slide.active ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditHero(slide)}
                      className="cursor-pointer rounded-full border border-[#58111A]/20 bg-[#fdfaf3] px-3 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHero(slide)}
                      className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ============ TAB: SERVICES & THEMES CMS ============ */}
        {tab === "services" && (
          <div className="mt-5 space-y-6">
            <div className="rounded-2xl border border-[#d9b25f]/40 bg-[#fffaf0] px-5 py-3.5 font-['Montserrat',sans-serif] text-xs text-[#5b3f1a]">
              <strong>How it works:</strong> First create or select a <strong>Theme</strong> (like{" "}
              <em>WEDDINGS &amp; RITUALS</em>). Then add <strong>Major Services</strong> or{" "}
              <strong>Additional Services</strong> under it — every <strong>Additional Service</strong>{" "}
              (including its filter pill like <em>Academic</em>, <em>Safety</em>, <em>Training</em>,
              or a custom pill!) automatically appears in both the Services directory and the dark{" "}
              <strong>Education &amp; Training</strong> section live from MongoDB.
            </div>

            {/* Theme Selector Grid */}
            <div>
              <h2 className="mb-3 font-['Cormorant_SC',serif] text-xl font-bold text-[#58111A]">
                1. Resort Themes / Categories ({serviceThemes.length})
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {serviceThemes.map((t) => {
                  const selected = activeTheme?.id === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setSelectedThemeId(t.id)}
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all ${
                        selected
                          ? "border-[#c9a45c] ring-2 ring-[#d9b25f]/45"
                          : "border-[#e2d2b5] hover:border-[#c9a45c]"
                      }`}
                    >
                      <div className="relative h-32 w-full overflow-hidden bg-[#1a080b]">
                        <img
                          src={t.image}
                          alt={t.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-black/60 px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-semibold text-[#f3d89b]">
                          {t.badge || `${t.count ?? 0} Services`}
                        </span>
                        <h3 className="absolute bottom-2.5 left-3 right-3 font-['Cormorant_SC',serif] text-xl font-bold text-white">
                          {t.title}
                        </h3>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <p className="line-clamp-2 font-['Montserrat',sans-serif] text-[11px] text-[#5c4245]">
                          {t.tagline}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#f0e5d1] pt-2.5">
                          <span className="font-['Montserrat',sans-serif] text-[10px] font-bold uppercase tracking-wider text-[#8a6530]">
                            {selected ? "✓ Selected" : "Manage →"}
                          </span>
                          <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => openEditTheme(t)}
                              className="cursor-pointer rounded-full border border-[#58111A]/20 bg-[#fdfaf3] px-2.5 py-1 font-['Montserrat',sans-serif] text-[10px] font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTheme(t)}
                              className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 font-['Montserrat',sans-serif] text-[10px] font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Services under Selected Theme */}
            {activeTheme && (
              <div className="rounded-2xl border border-[#e2d2b5] bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-[#efe3cd] pb-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6530]">
                      2. Services Inside This Theme
                    </p>
                    <h3 className="mt-0.5 font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                      {activeTheme.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-full border border-[#e2d2b5] bg-[#faf4ea] p-1">
                      {[
                        { id: "all", label: "All" },
                        { id: "major", label: "Major" },
                        { id: "additional", label: "Additional" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setServiceGroupFilter(f.id)}
                          className={`cursor-pointer rounded-full px-3 py-1 font-['Montserrat',sans-serif] text-[10.5px] font-semibold ${
                            serviceGroupFilter === f.id
                              ? "bg-[#58111A] text-[#f3d89b]"
                              : "text-[#58111A]"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {themeServices.length === 0 ? (
                  <p className="py-10 text-center font-['Montserrat',sans-serif] text-xs text-[#7a6164]">
                    No services in this view yet. Click “+ Add Major Service” or “+ Add Additional Service” above!
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {themeServices.map((svc) => (
                      <div
                        key={svc.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-[#e6d6b8] bg-[#fdfaf3]"
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1a080b]">
                          <img
                            src={svc.image}
                            alt={svc.title}
                            className="h-full w-full object-cover"
                          />
                          <span
                            className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[9.5px] font-bold uppercase tracking-wider ${
                              svc.groupType === "additional"
                                ? "bg-[#58111A] text-[#f3d89b]"
                                : "bg-[#f3d89b] text-[#2c1518]"
                            }`}
                          >
                            {svc.groupType === "additional" ? "Additional" : "Major"}
                          </span>
                          <span className="absolute right-2.5 top-2.5 rounded-full bg-black/55 px-2 py-0.5 text-sm">
                            {svc.icon}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <h4 className="font-['Cormorant_SC',serif] text-lg font-bold leading-snug text-[#58111A]">
                              {svc.title}
                            </h4>
                            <p className="mt-1 line-clamp-2 font-['Montserrat',sans-serif] text-[11px] text-[#5c4245]">
                              {svc.detail}
                            </p>
                          </div>

                          <div className="mt-3 flex gap-2 border-t border-[#efe3cd] pt-2.5">
                            <button
                              type="button"
                              onClick={() => openEditService(svc)}
                              className="flex-1 cursor-pointer rounded-full border border-[#58111A]/20 bg-white py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteService(svc)}
                              className="flex-1 cursor-pointer rounded-full border border-rose-200 bg-rose-50 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============ TAB: SPACES INSIDE RESORT CMS ============ */}
        {tab === "spaces" && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#d9b25f]/40 bg-[#fffaf0] px-5 py-3.5 font-['Montserrat',sans-serif] text-xs text-[#5b3f1a]">
              <strong>Spaces Inside Kalash Vatika:</strong> Add, edit, reorder, or upload
              ImageKit photos for every tab in the homepage <em>Spaces Inside Kalash Vatika</em>{" "}
              showcase (Wedding Lawns, Swimming Pool, AC &amp; VVIP Halls, etc.).
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {resortSpaces.map((sp, idx) => (
                <article
                  key={sp.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#e2d2b5] bg-white shadow-sm"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1a080b]">
                    <img
                      src={sp.image}
                      alt={sp.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-bold text-[#f3d89b]">
                      #{idx + 1} • {sp.label}
                    </span>
                    <h3 className="absolute bottom-2.5 left-3 right-3 font-['Cormorant_SC',serif] text-xl font-bold leading-tight text-white">
                      {sp.title}
                    </h3>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="line-clamp-2 font-['Montserrat',sans-serif] text-xs text-[#5c4245]">
                        {sp.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(sp.stats || []).map((st) => (
                          <span
                            key={st.label}
                            className="rounded-md bg-[#f5ebda] px-2 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-medium text-[#6f4c1c]"
                          >
                            {st.label}: {st.value}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-1.5 border-t border-[#f0e5d1] pt-3">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveSpace(idx, -1)}
                          className="cursor-pointer rounded-lg border border-[#decba7] bg-[#fdfaf3] px-2.5 py-1 text-xs font-bold text-[#58111A] disabled:opacity-35"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === resortSpaces.length - 1}
                          onClick={() => handleMoveSpace(idx, 1)}
                          className="cursor-pointer rounded-lg border border-[#decba7] bg-[#fdfaf3] px-2.5 py-1 text-xs font-bold text-[#58111A] disabled:opacity-35"
                        >
                          ↓
                        </button>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditSpace(sp)}
                          className="cursor-pointer rounded-full border border-[#58111A]/20 bg-[#fdfaf3] px-3 py-1 font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-white"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSpace(sp)}
                          className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-['Montserrat',sans-serif] text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ============ TAB: PACKAGES CMS ============ */}
        {tab === "packages" && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#d9b25f]/40 bg-[#fffaf0] px-5 py-3.5 font-['Montserrat',sans-serif] text-xs text-[#5b3f1a]">
              <strong>Resort Packages:</strong> All packages display in clean <strong>white</strong>{" "}
              by default. Click any package card to select &amp; highlight it in{" "}
              <strong>Royal Maroon</strong>. Changes reflect immediately on Home and the Packages
              page.
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {resortPackages.map((pkg, idx) => {
                const isSelected = selectedPackageId === pkg.id;
                return (
                  <article
                    key={pkg.id}
                    onClick={() =>
                      setSelectedPackageId((prev) => (prev === pkg.id ? null : pkg.id))
                    }
                    className={`flex cursor-pointer flex-col justify-between rounded-3xl p-6 shadow-sm transition-all duration-250 ${
                      isSelected
                        ? "border-2 border-[#d9b25f] bg-gradient-to-b from-[#58111A] to-[#2e070c] text-white shadow-[0_18px_45px_rgba(88,17,26,0.3)] ring-2 ring-[#d9b25f]/40"
                        : "border border-[#e2d2b5] bg-white text-[#2c1518] hover:border-[#c9a45c]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-3 py-1 font-['Montserrat',sans-serif] text-[10px] font-bold uppercase tracking-wider ${
                            isSelected
                              ? "bg-[#f3d89b] text-[#2c1518]"
                              : "bg-[#f5ebda] text-[#8a6530]"
                          }`}
                        >
                          {isSelected ? `✓ Selected • #${idx + 1}` : `#${idx + 1} • ${pkg.badge}`}
                        </span>
                        <span className="text-2xl">{pkg.icon}</span>
                      </div>

                      <h3
                        className={`mt-4 font-['Cormorant_SC',serif] text-2xl font-bold leading-snug ${
                          isSelected ? "text-[#ffe8b3]" : "text-[#58111A]"
                        }`}
                      >
                        {pkg.name}
                      </h3>
                      <p
                        className={`mt-1.5 font-['Montserrat',sans-serif] text-xs ${
                          isSelected ? "text-white/80" : "text-[#5c4245]"
                        }`}
                      >
                        {pkg.subtitle}
                      </p>
                      <p
                        className={`mt-3 font-['Montserrat',sans-serif] text-[11px] font-semibold ${
                          isSelected ? "text-[#f3d89b]" : "text-[#8a6530]"
                        }`}
                      >
                        👥 {pkg.idealFor}
                      </p>

                      <ul className="mt-4 space-y-1.5 font-['Montserrat',sans-serif] text-[11px]">
                        {(pkg.highlights || []).map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className={isSelected ? "text-[#f3d89b]" : "text-[#58111A]"}>
                              ✓
                            </span>
                            <span className={isSelected ? "text-white/90" : "text-[#402629]"}>
                              {h}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      onClick={(e) => e.stopPropagation()}
                      className={`mt-5 flex items-center justify-between gap-2 border-t pt-3.5 ${
                        isSelected ? "border-white/15" : "border-[#f0e5d1]"
                      }`}
                    >
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMovePackage(idx, -1)}
                          className="cursor-pointer rounded-lg border border-[#decba7] bg-[#fdfaf3] px-2.5 py-1 text-xs font-bold text-[#58111A] disabled:opacity-35"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === resortPackages.length - 1}
                          onClick={() => handleMovePackage(idx, 1)}
                          className="cursor-pointer rounded-lg border border-[#decba7] bg-[#fdfaf3] px-2.5 py-1 text-xs font-bold text-[#58111A] disabled:opacity-35"
                        >
                          ↓
                        </button>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditPackage(pkg)}
                          className="cursor-pointer rounded-full border border-[#c9a45c] bg-white px-3.5 py-1 font-['Montserrat',sans-serif] text-[11px] font-semibold text-[#58111A] hover:bg-[#faf2e4]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePackage(pkg)}
                          className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-['Montserrat',sans-serif] text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ============ TAB: SECURITY & SECRET KEY ============ */}
        {tab === "security" && (
          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Change Registration Secret Key */}
            <div className="rounded-2xl border border-[#e2d2b5] bg-white p-6 shadow-sm">
              <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6530]">
                Admin Registration Gate
              </p>
              <h2 className="mt-1 font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                Change Registration Secret Key
              </h2>
              <p className="mt-1.5 font-['Montserrat',sans-serif] text-xs text-[#5c4245]">
                Only people who know this secret key can create a new Admin account from the
                Register tab. Changing it immediately invalidates the old key.
              </p>

              <div className="mt-3 rounded-xl border border-[#efe2cb] bg-[#fdfaf3] px-3.5 py-2.5 font-['Montserrat',sans-serif] text-xs">
                Current key status:{" "}
                <strong className="text-[#58111A]">
                  {securityInfo?.registrationSecret?.configuredInDb
                    ? `Custom key set (${securityInfo.registrationSecret.hint})`
                    : "Using initial .env default"}
                </strong>
                {securityInfo?.registrationSecret?.updatedBy && (
                  <span className="block text-[10.5px] text-[#7a615f]">
                    Updated by {securityInfo.registrationSecret.updatedBy}
                  </span>
                )}
              </div>

              <form onSubmit={handleUpdateSecretKey} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
                <div>
                  <label className="font-semibold">Your Current Password *</label>
                  <input
                    type="password"
                    required
                    value={secCurrentPass}
                    onChange={(e) => setSecCurrentPass(e.target.value)}
                    placeholder="Confirm identity with your password"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-[#fdfaf3] px-3.5 py-2.5 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <div>
                  <label className="font-semibold">New Registration Secret Key * (min 6 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={secNewKey}
                    onChange={(e) => setSecNewKey(e.target.value)}
                    placeholder="Enter new secret key"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-[#fdfaf3] px-3.5 py-2.5 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={secSaving}
                  className="btn-royal-gold cursor-pointer rounded-full px-6 py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {secSaving ? "Updating..." : "Update Secret Key"}
                </button>
              </form>
            </div>

            {/* Change Own Password */}
            <div className="rounded-2xl border border-[#e2d2b5] bg-white p-6 shadow-sm">
              <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6530]">
                Account Credentials
              </p>
              <h2 className="mt-1 font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                Change Your Password
              </h2>
              <p className="mt-1.5 font-['Montserrat',sans-serif] text-xs text-[#5c4245]">
                Signed in as <strong>{currentAdmin?.email}</strong>. Passwords are stored hashed
                with salted <code>scrypt</code> inside MongoDB.
              </p>

              <form onSubmit={handleChangeOwnPassword} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
                <div>
                  <label className="font-semibold">Current Password *</label>
                  <input
                    type="password"
                    required
                    value={secCurrentPass}
                    onChange={(e) => setSecCurrentPass(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-[#fdfaf3] px-3.5 py-2.5 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <div>
                  <label className="font-semibold">New Password * (min 8 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={secNewPass}
                    onChange={(e) => setSecNewPass(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-[#fdfaf3] px-3.5 py-2.5 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <div>
                  <label className="font-semibold">Confirm New Password *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={secConfirmPass}
                    onChange={(e) => setSecConfirmPass(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-[#fdfaf3] px-3.5 py-2.5 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={secSaving}
                  className="cursor-pointer rounded-full bg-[#58111A] px-6 py-2.5 font-semibold text-[#f3d89b] hover:bg-[#6e1722] disabled:opacity-60"
                >
                  {secSaving ? "Updating..." : "Update Password"}
                </button>
              </form>
            </div>

            {/* Registered Admin Accounts */}
            <div className="rounded-2xl border border-[#e2d2b5] bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                Registered Admin Accounts ({securityInfo?.admins?.length || 0})
              </h2>
              <div className="mt-4 divide-y divide-[#f2e7d4]">
                {(securityInfo?.admins || []).map((adm) => {
                  const isYou = adm.id === currentAdmin?.id;
                  return (
                    <div
                      key={adm.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 font-['Montserrat',sans-serif] text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#2c1518]">
                          {adm.name || "Admin"}{" "}
                          {isYou && (
                            <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#8a6530]">{adm.email}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10.5px] text-[#7a615f]">
                          Last login:{" "}
                          {adm.lastLoginAt
                            ? new Date(adm.lastLoginAt).toLocaleString("en-IN")
                            : "—"}
                        </span>
                        {!isYou && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAdminUser(adm)}
                            className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============ EXISTING TABS: BOOKINGS / QUOTES / INQUIRIES / REVIEWS ============ */}
        {(tab === "bookings" || tab === "quotes" || tab === "inquiries" || tab === "reviews") && (
          <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e2d2b5] bg-white shadow-sm">
            {tab === "bookings" &&
              (bookings.length === 0 ? (
                <p className="p-10 text-center font-['Montserrat',sans-serif] text-sm text-[#7a6164]">
                  No booking inquiries yet. Submit a test request on the Book Now page!
                </p>
              ) : (
                <table className="w-full min-w-[760px] text-left font-['Montserrat',sans-serif] text-xs">
                  <thead className="border-b border-[#efe3cd] bg-[#fdf8ef] text-[10.5px] uppercase tracking-wider text-[#8a6530]">
                    <tr>
                      <th className="px-4 py-3">Ref</th>
                      <th className="px-4 py-3">Guest</th>
                      <th className="px-4 py-3">Occasion</th>
                      <th className="px-4 py-3">Date / Days</th>
                      <th className="px-4 py-3">Guests</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2e7d4]">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#fffaf2]">
                        <td className="px-4 py-3 font-bold text-[#58111A]">{b.reference}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#2c1518]">{b.name}</div>
                          <a href={`tel:${b.phone}`} className="text-[11px] text-[#8a6530] hover:underline">
                            {b.phone}
                          </a>
                          {b.email && (
                            <div className="text-[10.5px] text-[#6d5457]">{b.email}</div>
                          )}
                        </td>
                        <td className="px-4 py-3">{b.eventType}</td>
                        <td className="px-4 py-3">
                          <div>{b.startDate || "Flexible"}</div>
                          <div className="text-[10.5px] text-[#7c615f]">
                            {b.days} {b.days === 1 ? "Day" : "Days"}
                          </div>
                        </td>
                        <td className="px-4 py-3">{b.guests}</td>
                        <td className="px-4 py-3">
                          <select
                            value={b.status}
                            onChange={(e) => handleStatusChange("booking", b.id, e.target.value)}
                            className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-semibold outline-none ${
                              STATUS_STYLES[b.status] || ""
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEmailComposer("booking", b)}
                              title="Send email via Brevo"
                              className="cursor-pointer rounded-full border border-[#c9a45c] bg-[#fdf7ea] px-2.5 py-1 text-[10.5px] font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-[#f3d89b] transition-colors"
                            >
                              ✉ Email
                            </button>
                            <a
                              href={buildGuestWhatsAppUrl("booking", b)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open WhatsApp with reference & details"
                              className="rounded-full bg-[#25D366]/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#127a3d] hover:bg-[#25D366] hover:text-white transition-colors"
                            >
                              WhatsApp ↗
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteBooking(b.id)}
                              className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}

            {tab === "quotes" &&
              (quotes.length === 0 ? (
                <p className="p-10 text-center font-['Montserrat',sans-serif] text-sm text-[#7a6164]">
                  No custom quote requests yet.
                </p>
              ) : (
                <table className="w-full min-w-[760px] text-left font-['Montserrat',sans-serif] text-xs">
                  <thead className="border-b border-[#efe3cd] bg-[#fdf8ef] text-[10.5px] uppercase tracking-wider text-[#8a6530]">
                    <tr>
                      <th className="px-4 py-3">Ref</th>
                      <th className="px-4 py-3">Guest</th>
                      <th className="px-4 py-3">Occasion</th>
                      <th className="px-4 py-3">Details</th>
                      <th className="px-4 py-3">Selected Facilities</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2e7d4]">
                    {quotes.map((q) => (
                      <tr key={q.id} className="hover:bg-[#fffaf2]">
                        <td className="px-4 py-3 font-bold text-[#58111A]">{q.reference}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">{q.name}</div>
                          <div className="text-[11px] text-[#8a6530]">{q.phone}</div>
                          {q.email && (
                            <div className="text-[10.5px] text-[#6d5457]">{q.email}</div>
                          )}
                        </td>
                        <td className="px-4 py-3">{q.eventType}</td>
                        <td className="px-4 py-3">
                          {q.guestCount} guests • {q.days}D • {q.startDate || "Flexible"}
                        </td>
                        <td className="max-w-xs px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {(q.addons || []).map((a) => (
                              <span
                                key={a}
                                className="rounded-md bg-[#f5ebda] px-2 py-0.5 text-[10px] font-medium text-[#6f4c1c]"
                              >
                                {a}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={q.status}
                            onChange={(e) => handleStatusChange("quote", q.id, e.target.value)}
                            className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-semibold outline-none ${
                              STATUS_STYLES[q.status] || ""
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEmailComposer("quote", q)}
                              className="cursor-pointer rounded-full border border-[#c9a45c] bg-[#fdf7ea] px-2.5 py-1 text-[10.5px] font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-[#f3d89b] transition-colors"
                            >
                              ✉ Email
                            </button>
                            <a
                              href={buildGuestWhatsAppUrl("quote", q)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full bg-[#25D366]/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#127a3d] hover:bg-[#25D366] hover:text-white transition-colors"
                            >
                              WhatsApp ↗
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}

            {tab === "inquiries" &&
              (inquiries.length === 0 ? (
                <p className="p-10 text-center font-['Montserrat',sans-serif] text-sm text-[#7a6164]">
                  No general service inquiries yet.
                </p>
              ) : (
                <table className="w-full min-w-[760px] text-left font-['Montserrat',sans-serif] text-xs">
                  <thead className="border-b border-[#efe3cd] bg-[#fdf8ef] text-[10.5px] uppercase tracking-wider text-[#8a6530]">
                    <tr>
                      <th className="px-4 py-3">Ref</th>
                      <th className="px-4 py-3">Contact Details</th>
                      <th className="px-4 py-3">Service Theme</th>
                      <th className="px-4 py-3">Guests</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2e7d4]">
                    {inquiries.map((inq) => (
                      <tr key={inq.id} className="hover:bg-[#fffaf2]">
                        <td className="px-4 py-3 font-bold text-[#58111A]">{inq.reference}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#2c1518]">{inq.name}</div>
                          <div className="text-[11px] text-[#8a6530]">{inq.phone}</div>
                          {inq.email && (
                            <div className="text-[10.5px] text-[#6d5457]">{inq.email}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {inq.serviceTheme || inq.serviceTitle}
                        </td>
                        <td className="px-4 py-3">{inq.guests || "—"}</td>
                        <td className="max-w-xs px-4 py-3 text-[#5c4245]">
                          {inq.message || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={inq.status}
                            onChange={(e) => handleStatusChange("inquiry", inq.id, e.target.value)}
                            className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-semibold outline-none ${
                              STATUS_STYLES[inq.status] || ""
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEmailComposer("inquiry", inq)}
                              className="cursor-pointer rounded-full border border-[#c9a45c] bg-[#fdf7ea] px-2.5 py-1 text-[10.5px] font-semibold text-[#58111A] hover:bg-[#58111A] hover:text-[#f3d89b] transition-colors"
                            >
                              ✉ Email
                            </button>
                            <a
                              href={buildGuestWhatsAppUrl("inquiry", inq)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full bg-[#25D366]/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#127a3d] hover:bg-[#25D366] hover:text-white transition-colors"
                            >
                              WhatsApp ↗
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}

            {tab === "reviews" && (
              <div className="divide-y divide-[#f2e7d4]">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-['Montserrat',sans-serif] text-sm font-bold text-[#2c1518]">
                          {r.name}
                        </span>
                        <span className="font-['Montserrat',sans-serif] text-xs text-[#8a6530]">
                          • {r.occasion}
                        </span>
                        <span className="text-xs text-[#d4a13c]">{"★".repeat(r.rating)}</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-['Montserrat',sans-serif] text-[10px] font-semibold capitalize ${
                            STATUS_STYLES[r.status] || ""
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <p className="mt-1.5 font-['Montserrat',sans-serif] text-xs text-[#594144]">
                        “{r.quote}”
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {r.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => handleReviewStatus(r.id, "approved")}
                          className="cursor-pointer rounded-full bg-emerald-600 px-3.5 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                      )}
                      {r.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => handleReviewStatus(r.id, "rejected")}
                          className="cursor-pointer rounded-full border border-amber-400 bg-amber-50 px-3.5 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          Hide
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(r.id)}
                        className="cursor-pointer rounded-full border border-rose-300 px-3 py-1.5 font-['Montserrat',sans-serif] text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============ DIRECT EMAIL COMPOSER MODAL ============ */}
      {emailDraft && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setEmailDraft(null)}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#d9b25f]/55 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#efe2cb] pb-3">
              <div>
                <p className="font-['Montserrat',sans-serif] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6530]">
                  Brevo Email Reply • Ref {emailDraft.reference}
                </p>
                <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                  Send Email to Guest
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEmailDraft(null)}
                className="cursor-pointer rounded-full border border-[#58111A]/20 px-2.5 py-1 text-xs font-bold text-[#58111A]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendAdminEmail} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
              <div>
                <label className="font-semibold">Recipient Email *</label>
                <input
                  type="email"
                  required
                  value={emailDraft.to}
                  onChange={(e) => setEmailDraft({ ...emailDraft, to: e.target.value })}
                  placeholder="guest@example.com"
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">Subject *</label>
                <input
                  required
                  value={emailDraft.subject}
                  onChange={(e) => setEmailDraft({ ...emailDraft, subject: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              {/* Quick Templates */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    label: "Confirm Date",
                    text: `Dear ${emailDraft.toName},\n\nGreat news! Your requested dates for Ref ${emailDraft.reference} are available at Kalash Vatika Resort, Gorakhpur. Please call or WhatsApp us on +91 72358 30554 to confirm your booking and visit the venue.\n\nWarm regards,\nKalash Vatika Resort`,
                  },
                  {
                    label: "Quotation Ready",
                    text: `Dear ${emailDraft.toName},\n\nYour customized quotation for Ref ${emailDraft.reference} is ready! Please reply or call us on +91 72358 30554 so we can walk you through the menu, decoration, and package pricing.\n\nWarm regards,\nKalash Vatika Resort`,
                  },
                  {
                    label: "Schedule Visit",
                    text: `Dear ${emailDraft.toName},\n\nThank you for your interest (Ref ${emailDraft.reference}). We invite you and your family to visit Kalash Vatika Resort on Hata-Pipraich Road, Gorakhpur to tour the lawns, AC halls, and pool area in person.\n\nWarm regards,\nKalash Vatika Resort`,
                  },
                ].map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => setEmailDraft({ ...emailDraft, message: tpl.text })}
                    className="cursor-pointer rounded-full border border-[#d9b25f]/60 bg-[#fdf3de] px-3 py-1 text-[10.5px] font-semibold text-[#6f4c1c] hover:bg-[#58111A] hover:text-[#f3d89b] transition-colors"
                  >
                    + {tpl.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="font-semibold">Message Body *</label>
                <textarea
                  rows={6}
                  required
                  value={emailDraft.message}
                  onChange={(e) => setEmailDraft({ ...emailDraft, message: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2.5 leading-relaxed outline-none focus:border-[#c9a45c]"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#58111A]">
                <input
                  type="checkbox"
                  checked={emailDraft.markContacted}
                  onChange={(e) =>
                    setEmailDraft({ ...emailDraft, markContacted: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#58111A]"
                />
                <span>Automatically update status to “Contacted”</span>
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={sendingEmail}
                  className="btn-royal-gold flex-1 cursor-pointer rounded-full py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {sendingEmail ? "Sending via Brevo..." : "Send Email Now ↗"}
                </button>
                <button
                  type="button"
                  onClick={() => setEmailDraft(null)}
                  className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-5 py-2.5 font-semibold text-[#58111A]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============ ADD / EDIT PACKAGE MODAL ============ */}
      {packageModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPackageModalOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#d9b25f]/50 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#efe2cb] pb-3">
              <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                {packageForm.id ? "Edit Package" : "Add New Package"}
              </h2>
              <button
                type="button"
                onClick={() => setPackageModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#58111A]/20 px-2.5 py-1 text-xs font-bold text-[#58111A]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
              <div className="grid grid-cols-[1fr_80px] gap-3">
                <div>
                  <label className="font-semibold">Badge Label *</label>
                  <input
                    required
                    value={packageForm.badge}
                    onChange={(e) => setPackageForm({ ...packageForm, badge: e.target.value })}
                    placeholder="e.g. Most Booked, Celebrations"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <div>
                  <label className="font-semibold">Icon</label>
                  <input
                    value={packageForm.icon}
                    onChange={(e) => setPackageForm({ ...packageForm, icon: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 text-center text-base outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold">Package Name *</label>
                <input
                  required
                  value={packageForm.name}
                  onChange={(e) => setPackageForm({ ...packageForm, name: e.target.value })}
                  placeholder="e.g. Full Resort — Wedding & Reception"
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">Short Subtitle</label>
                <textarea
                  rows={2}
                  value={packageForm.subtitle}
                  onChange={(e) => setPackageForm({ ...packageForm, subtitle: e.target.value })}
                  placeholder="Reserve the entire resort with all hospitality arranged for you."
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">Ideal For / Guest Range</label>
                <input
                  value={packageForm.idealFor}
                  onChange={(e) => setPackageForm({ ...packageForm, idealFor: e.target.value })}
                  placeholder="Up to 800+ Guests • 1–3 Days"
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">Included Highlights (one per line) *</label>
                <textarea
                  rows={5}
                  required
                  value={packageForm.highlightsText}
                  onChange={(e) => setPackageForm({ ...packageForm, highlightsText: e.target.value })}
                  placeholder={"Wedding Ceremonies & Reception Venue\nTheme Decoration & Floral Mandap\nCatering & Premium Food"}
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#d9b25f]/60 bg-[#fdf3de] px-3.5 py-2.5 font-semibold text-[#58111A]">
                <input
                  type="checkbox"
                  checked={packageForm.featured}
                  onChange={(e) => setPackageForm({ ...packageForm, featured: e.target.checked })}
                  className="h-4 w-4 accent-[#58111A]"
                />
                <span>👑 Highlight as Featured (Royal Maroon Card)</span>
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={savingPackage}
                  className="btn-royal-gold flex-1 cursor-pointer rounded-full py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {savingPackage
                    ? "Saving..."
                    : packageForm.id
                    ? "Save Changes"
                    : "Create Package"}
                </button>
                <button
                  type="button"
                  onClick={() => setPackageModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-5 py-2.5 font-semibold text-[#58111A]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============ ADD / EDIT SPACE MODAL ============ */}
      {spaceModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSpaceModalOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#d9b25f]/50 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#efe2cb] pb-3">
              <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                {spaceForm.id ? "Edit Resort Space" : "Add New Resort Space"}
              </h2>
              <button
                type="button"
                onClick={() => setSpaceModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#58111A]/20 px-2.5 py-1 text-xs font-bold text-[#58111A]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSpace} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Tab Pill Label *</label>
                  <input
                    required
                    value={spaceForm.label}
                    onChange={(e) => setSpaceForm({ ...spaceForm, label: e.target.value })}
                    placeholder="e.g. Rooftop Lounge"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <div>
                  <label className="font-semibold">Eyebrow Text</label>
                  <input
                    value={spaceForm.eyebrow}
                    onChange={(e) => setSpaceForm({ ...spaceForm, eyebrow: e.target.value })}
                    placeholder="Inside Kalash Vatika Resort"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold">Full Space Title *</label>
                <input
                  required
                  value={spaceForm.title}
                  onChange={(e) => setSpaceForm({ ...spaceForm, title: e.target.value })}
                  placeholder="e.g. Grand Heritage Wedding Lawn & Mandap"
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={spaceForm.description}
                  onChange={(e) => setSpaceForm({ ...spaceForm, description: e.target.value })}
                  placeholder="Describe what makes this space special..."
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">3 Overlay Stats (shown at bottom of photo)</label>
                <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div className="space-y-1 rounded-xl border border-[#ece0cb] bg-[#fdfaf3] p-2">
                    <input
                      value={spaceForm.stat1Label}
                      onChange={(e) => setSpaceForm({ ...spaceForm, stat1Label: e.target.value })}
                      placeholder="Label"
                      className="w-full rounded-lg border border-[#decba7] bg-white px-2 py-1 text-[11px] outline-none"
                    />
                    <input
                      value={spaceForm.stat1Value}
                      onChange={(e) => setSpaceForm({ ...spaceForm, stat1Value: e.target.value })}
                      placeholder="Value"
                      className="w-full rounded-lg border border-[#decba7] bg-white px-2 py-1 text-[11px] font-semibold outline-none"
                    />
                  </div>
                  <div className="space-y-1 rounded-xl border border-[#ece0cb] bg-[#fdfaf3] p-2">
                    <input
                      value={spaceForm.stat2Label}
                      onChange={(e) => setSpaceForm({ ...spaceForm, stat2Label: e.target.value })}
                      placeholder="Label"
                      className="w-full rounded-lg border border-[#decba7] bg-white px-2 py-1 text-[11px] outline-none"
                    />
                    <input
                      value={spaceForm.stat2Value}
                      onChange={(e) => setSpaceForm({ ...spaceForm, stat2Value: e.target.value })}
                      placeholder="Value"
                      className="w-full rounded-lg border border-[#decba7] bg-white px-2 py-1 text-[11px] font-semibold outline-none"
                    />
                  </div>
                  <div className="space-y-1 rounded-xl border border-[#ece0cb] bg-[#fdfaf3] p-2">
                    <input
                      value={spaceForm.stat3Label}
                      onChange={(e) => setSpaceForm({ ...spaceForm, stat3Label: e.target.value })}
                      placeholder="Label"
                      className="w-full rounded-lg border border-[#decba7] bg-white px-2 py-1 text-[11px] outline-none"
                    />
                    <input
                      value={spaceForm.stat3Value}
                      onChange={(e) => setSpaceForm({ ...spaceForm, stat3Value: e.target.value })}
                      placeholder="Value"
                      className="w-full rounded-lg border border-[#decba7] bg-white px-2 py-1 text-[11px] font-semibold outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Included Perks (comma separated)</label>
                  <input
                    value={spaceForm.perksText}
                    onChange={(e) => setSpaceForm({ ...spaceForm, perksText: e.target.value })}
                    placeholder="AC Comfort, Floral Setup, Parking"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold">Button Label</label>
                  <input
                    value={spaceForm.ctaLabel}
                    onChange={(e) => setSpaceForm({ ...spaceForm, ctaLabel: e.target.value })}
                    placeholder="Book This Space"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <ImageField
                label="Space Photo"
                required
                value={spaceForm.image}
                onChange={(url) => setSpaceForm({ ...spaceForm, image: url })}
                folder="/kalash-vatika/spaces"
                presets={IMAGE_PRESETS.slice(0, 10)}
              />

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={savingSpace}
                  className="btn-royal-gold flex-1 cursor-pointer rounded-full py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {savingSpace ? "Saving..." : spaceForm.id ? "Save Changes" : "Add Space"}
                </button>
                <button
                  type="button"
                  onClick={() => setSpaceModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-5 py-2.5 font-semibold text-[#58111A]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============ ADD / EDIT THEME MODAL ============ */}
      {themeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setThemeModalOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#d9b25f]/50 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#efe2cb] pb-3">
              <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                {themeForm.id ? "Edit Theme / Category" : "Add New Theme / Category"}
              </h2>
              <button
                type="button"
                onClick={() => setThemeModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#58111A]/20 px-2.5 py-1 text-xs font-bold text-[#58111A]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTheme} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
              <div>
                <label className="font-semibold">Theme Title *</label>
                <input
                  required
                  value={themeForm.title}
                  onChange={(e) => setThemeForm({ ...themeForm, title: e.target.value })}
                  placeholder="e.g. WEDDINGS & RITUALS"
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">Short Tagline</label>
                <textarea
                  rows={2}
                  value={themeForm.tagline}
                  onChange={(e) => setThemeForm({ ...themeForm, tagline: e.target.value })}
                  placeholder="Describe this category..."
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">Medallion Icon Style</label>
                <select
                  value={themeForm.iconKey}
                  onChange={(e) => setThemeForm({ ...themeForm, iconKey: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none"
                >
                  {THEME_ICON_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <ImageField
                label="Arched Cover Image"
                required
                value={themeForm.image}
                onChange={(url) => setThemeForm({ ...themeForm, image: url })}
                folder="/kalash-vatika/services"
                presets={IMAGE_PRESETS.slice(0, 10)}
              />

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={savingTheme}
                  className="btn-royal-gold flex-1 cursor-pointer rounded-full py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {savingTheme ? "Saving..." : themeForm.id ? "Save Changes" : "Create Theme"}
                </button>
                <button
                  type="button"
                  onClick={() => setThemeModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-5 py-2.5 font-semibold text-[#58111A]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============ ADD / EDIT SERVICE (MAJOR OR ADDITIONAL) MODAL ============ */}
      {serviceModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setServiceModalOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#d9b25f]/50 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#efe2cb] pb-3">
              <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                {serviceForm.id
                  ? "Edit Service"
                  : serviceForm.groupType === "additional"
                  ? "Add Additional Service"
                  : "Add Major Service"}
              </h2>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#58111A]/20 px-2.5 py-1 text-xs font-bold text-[#58111A]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveService} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Under Theme *</label>
                  <select
                    required
                    value={serviceForm.themeId}
                    onChange={(e) => setServiceForm({ ...serviceForm, themeId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  >
                    {serviceThemes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold">Service Type *</label>
                  <select
                    value={serviceForm.groupType}
                    onChange={(e) => setServiceForm({ ...serviceForm, groupType: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  >
                    <option value="major">Major Service</option>
                    <option value="additional">Additional Service</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-[80px_1fr] gap-3">
                <div>
                  <label className="font-semibold">Icon</label>
                  <input
                    value={serviceForm.icon}
                    onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 text-center text-base outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold">Service Title *</label>
                  <input
                    required
                    value={serviceForm.title}
                    onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                    placeholder="e.g. Royal Wedding Mandap"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={serviceForm.detail}
                  onChange={(e) => setServiceForm({ ...serviceForm, detail: e.target.value })}
                  placeholder="Explain what guests get with this service..."
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Capacity / Label</label>
                  <input
                    value={serviceForm.capacity}
                    onChange={(e) => setServiceForm({ ...serviceForm, capacity: e.target.value })}
                    placeholder="Up to 500 Guests"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold">Highlights (comma separated)</label>
                  <input
                    value={serviceForm.highlightsText}
                    onChange={(e) => setServiceForm({ ...serviceForm, highlightsText: e.target.value })}
                    placeholder="Floral Setup, Lighting, AC Hall"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
              </div>

              {serviceForm.groupType === "additional" && (
                <div className="rounded-xl border border-[#e0cea8] bg-[#fdf8ee] p-3">
                  <label className="font-semibold text-[#58111A]">
                    Filter Pill / Sub-Category (Education &amp; Training Section)
                  </label>
                  <input
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    placeholder="e.g. Academic, Safety, Training, Technical, Halls, or type a new pill"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none focus:border-[#c9a45c]"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["Academic", "Safety", "Training", "Technical", "Halls"].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setServiceForm({ ...serviceForm, category: cat })}
                        className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                          serviceForm.category === cat
                            ? "border-[#58111A] bg-[#58111A] text-[#f3d89b]"
                            : "border-[#decba7] bg-white text-[#58111A] hover:border-[#c9a45c]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <ImageField
                label="Service Photo"
                required
                value={serviceForm.image}
                onChange={(url) => setServiceForm({ ...serviceForm, image: url })}
                folder="/kalash-vatika/services"
                presets={IMAGE_PRESETS.slice(0, 10)}
              />

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={savingService}
                  className="btn-royal-gold flex-1 cursor-pointer rounded-full py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {savingService
                    ? "Saving..."
                    : serviceForm.id
                    ? "Save Changes"
                    : "Create Service"}
                </button>
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-5 py-2.5 font-semibold text-[#58111A]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============ ADD / EDIT PAST EVENT MODAL ============ */}
      {eventModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setEventModalOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#d9b25f]/50 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#efe2cb] pb-3">
              <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                {eventForm.id ? "Edit Past Event" : "Add New Past Event"}
              </h2>
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#58111A]/20 px-2.5 py-1 text-xs font-bold text-[#58111A]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
              <div>
                <label className="font-semibold">Event Title *</label>
                <input
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="e.g. Rohan & Ananya's Grand Wedding"
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="font-semibold">Category</label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none focus:border-[#c9a45c]"
                  >
                    {EVENT_CAT_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold">Month / Year</label>
                  <input
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    placeholder="December 2026"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <div>
                  <label className="font-semibold">Guests</label>
                  <input
                    value={eventForm.guests}
                    onChange={(e) => setEventForm({ ...eventForm, guests: e.target.value })}
                    placeholder="450+ Guests"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none focus:border-[#c9a45c]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Area / Venue Inside Resort</label>
                  <input
                    value={eventForm.venue}
                    onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                    placeholder="Grand Heritage Lawn"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none focus:border-[#c9a45c]"
                  />
                </div>
                <div>
                  <label className="font-semibold">Highlights (comma separated)</label>
                  <input
                    value={eventForm.highlightsText}
                    onChange={(e) => setEventForm({ ...eventForm, highlightsText: e.target.value })}
                    placeholder="Floral Mandap, Live Shehnai"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none focus:border-[#c9a45c]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold">Story / Description *</label>
                <textarea
                  rows={2}
                  required
                  value={eventForm.story}
                  onChange={(e) => setEventForm({ ...eventForm, story: e.target.value })}
                  placeholder="Describe the celebration highlights..."
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <ImageField
                label="Cover Image"
                required
                value={eventForm.coverImage}
                onChange={(url) => setEventForm({ ...eventForm, coverImage: url })}
                folder="/kalash-vatika/events"
                presets={IMAGE_PRESETS.slice(0, 10)}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 rounded-xl border border-[#ece0cb] bg-[#fdfaf3] p-3">
                  <ImageField
                    compact
                    label="Snapshot 1"
                    value={eventForm.snap1Image}
                    onChange={(url) => setEventForm({ ...eventForm, snap1Image: url })}
                    folder="/kalash-vatika/events"
                    placeholder="/images/events/haldi-courtyard.jpg"
                  />
                  <input
                    value={eventForm.snap1Caption}
                    onChange={(e) => setEventForm({ ...eventForm, snap1Caption: e.target.value })}
                    placeholder="Caption"
                    className="w-full rounded-xl border border-[#decba7] bg-white px-3 py-1.5 outline-none"
                  />
                </div>
                <div className="space-y-1.5 rounded-xl border border-[#ece0cb] bg-[#fdfaf3] p-3">
                  <ImageField
                    compact
                    label="Snapshot 2"
                    value={eventForm.snap2Image}
                    onChange={(url) => setEventForm({ ...eventForm, snap2Image: url })}
                    folder="/kalash-vatika/events"
                    placeholder="/images/events/royal-reception.jpg"
                  />
                  <input
                    value={eventForm.snap2Caption}
                    onChange={(e) => setEventForm({ ...eventForm, snap2Caption: e.target.value })}
                    placeholder="Caption"
                    className="w-full rounded-xl border border-[#decba7] bg-white px-3 py-1.5 outline-none"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#d9b25f]/60 bg-[#fdf3de] px-3.5 py-2.5 font-semibold text-[#58111A]">
                <input
                  type="checkbox"
                  checked={eventForm.sendToHero}
                  onChange={(e) => setEventForm({ ...eventForm, sendToHero: e.target.checked })}
                  className="h-4 w-4 accent-[#58111A]"
                />
                <span>★ Also feature this event in the Hero section immediately</span>
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={savingEvent}
                  className="btn-royal-gold flex-1 cursor-pointer rounded-full py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {savingEvent ? "Saving..." : eventForm.id ? "Save Changes" : "Create Past Event"}
                </button>
                <button
                  type="button"
                  onClick={() => setEventModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-5 py-2.5 font-semibold text-[#58111A]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============ ADD / EDIT HERO SLIDE MODAL ============ */}
      {heroModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setHeroModalOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-rise max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#d9b25f]/50 bg-[#fffaf1] p-6 text-[#2c1518] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#efe2cb] pb-3">
              <h2 className="font-['Cormorant_SC',serif] text-2xl font-bold text-[#58111A]">
                {heroForm.id ? "Edit Hero Slide" : "Add New Hero Slide"}
              </h2>
              <button
                type="button"
                onClick={() => setHeroModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#58111A]/20 px-2.5 py-1 text-xs font-bold text-[#58111A]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveHero} className="mt-4 space-y-3 font-['Montserrat',sans-serif] text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Badge Label</label>
                  <input
                    value={heroForm.badgeLabel}
                    onChange={(e) => setHeroForm({ ...heroForm, badgeLabel: e.target.value })}
                    placeholder="Featured / Service 01"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold">Badge Text</label>
                  <input
                    value={heroForm.badgeText}
                    onChange={(e) => setHeroForm({ ...heroForm, badgeText: e.target.value })}
                    placeholder="Royal Weddings & Events"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold">Main Headline *</label>
                <input
                  required
                  value={heroForm.headline}
                  onChange={(e) => setHeroForm({ ...heroForm, headline: e.target.value })}
                  placeholder="Grand Royal Weddings"
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div>
                <label className="font-semibold">Description</label>
                <textarea
                  rows={2}
                  value={heroForm.description}
                  onChange={(e) => setHeroForm({ ...heroForm, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 outline-none focus:border-[#c9a45c]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Orbital Label (Right Arc) *</label>
                  <input
                    required
                    value={heroForm.title}
                    onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                    placeholder="Royal Weddings"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold">Orbital Subtitle</label>
                  <input
                    value={heroForm.subtitle}
                    onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                    placeholder="Mandap, Reception & Farewell"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold">Button Label</label>
                  <input
                    value={heroForm.ctaLabel}
                    onChange={(e) => setHeroForm({ ...heroForm, ctaLabel: e.target.value })}
                    placeholder="View Event Album"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold">Button Link</label>
                  <input
                    value={heroForm.ctaHref}
                    onChange={(e) => setHeroForm({ ...heroForm, ctaHref: e.target.value })}
                    placeholder="#past-events or #services"
                    className="mt-1 w-full rounded-xl border border-[#decba7] bg-white px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <ImageField
                label="Hero Image"
                required
                value={heroForm.image}
                onChange={(url) => setHeroForm({ ...heroForm, image: url })}
                folder="/kalash-vatika/hero"
                presets={IMAGE_PRESETS.slice(0, 10)}
              />

              <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#58111A]">
                <input
                  type="checkbox"
                  checked={heroForm.active}
                  onChange={(e) => setHeroForm({ ...heroForm, active: e.target.checked })}
                  className="h-4 w-4 accent-[#58111A]"
                />
                <span>Visible on live Hero section</span>
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={savingHero}
                  className="btn-royal-gold flex-1 cursor-pointer rounded-full py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {savingHero ? "Saving..." : heroForm.id ? "Save Changes" : "Add Hero Slide"}
                </button>
                <button
                  type="button"
                  onClick={() => setHeroModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#58111A]/20 bg-white px-5 py-2.5 font-semibold text-[#58111A]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
