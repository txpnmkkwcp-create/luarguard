"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Shield,
  Zap,
  Upload,
  Lock,
  Activity,
  ArrowRight,
  Check,
  Menu,
  X,
  Copy,
  Loader2,
  LogOut,
  ShieldAlert,
  KeyRound,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  loginWithKey,
  fetchMe,
  fetchBuyerMe,
  saveBuyerPanelScript,
  fetchBuyerLogs,
  logout,
  getToken,
  setToken,
  clearToken,
  listAdminKeys,
  createAdminKey,
  revokeAdminKey,
  listAdminPanels,
  createAdminPanel,
  updateAdminPanelScript,
  listAdminLicenseKeys,
  createAdminLicenseKeys,
  revokeAdminLicenseKey,
  listBotGuilds,
  leaveBotGuild,
  type BuyerMeResponse,
  type Panel,
  type LicenseKey,
  type DashboardKey,
  type BotGuild,
} from "@/lib/api";

const DISCORD_INVITE_URL = "https://discord.gg/rd5zccyBKm";
const LOGO_URL = "/luarguard-logo.png";

type View = "landing" | "dashboard" | "admin";

export default function Page() {
  const [view, setView] = useState<View>("landing");

  useEffect(() => {
    const t = getToken();
    if (!t) return;
    fetchMe(t)
      .then((data) => {
        if (data.role === "admin") setView("admin");
        else setView("dashboard");
      })
      .catch(() => clearToken());
  }, []);

  const navigateTo = (v: View) => setView(v);

  switch (view) {
    case "landing":
      return <LandingPage onNavigate={navigateTo} />;
    case "dashboard":
      return <DashboardPage onNavigate={navigateTo} />;
    case "admin":
      return <AdminPage onNavigate={navigateTo} />;
  }
}

// ─── Landing Page ───────────────────────────────────────────────────────────

function LandingPage({ onNavigate }: { onNavigate: (v: View) => void }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} onNavigate={onNavigate} />
      <main>
        <HeroSection onNavigate={onNavigate} />
        <StabilitySection />
        <FeaturesSection />
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}

function Navbar({ mobileOpen, setMobileOpen, onNavigate }: { mobileOpen: boolean; setMobileOpen: (v: boolean) => void; onNavigate: (v: View) => void }) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button onClick={() => onNavigate("landing")} className="flex items-center gap-3">
          <img src={LOGO_URL} alt="LuarGuard" className="h-10 w-auto logo-glow-sm" />
          <span className="text-lg font-bold tracking-tight text-foreground">LuarGuard</span>
        </button>
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground">Features</a>
          <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground">Pricing</a>
          <a href={DISCORD_INVITE_URL} className="text-sm font-medium text-muted-foreground hover:text-foreground">Discord</a>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <button onClick={() => onNavigate("dashboard")}><Button variant="ghost" size="sm">Log in</Button></button>
          <button onClick={() => onNavigate("dashboard")}><Button size="sm" className="bg-gradient-to-r from-primary to-steel-glow text-primary-foreground hover:opacity-90">Get started</Button></button>
        </div>
        <button className="inline-flex items-center justify-center rounded-md p-2 md:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {mobileOpen && (
        <div className="border-t border-border/50 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-4">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground">Features</a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground">Pricing</a>
            <a href={DISCORD_INVITE_URL} className="text-sm font-medium text-muted-foreground hover:text-foreground">Discord</a>
            <div className="flex flex-col gap-2 pt-2">
              <button onClick={() => onNavigate("dashboard")} className="w-full"><Button variant="outline" className="w-full">Log in</Button></button>
              <button onClick={() => onNavigate("dashboard")} className="w-full"><Button className="w-full bg-gradient-to-r from-primary to-steel-glow text-primary-foreground hover:opacity-90">Get started</Button></button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function HeroSection({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <section className="relative overflow-hidden px-4 pb-24 pt-16 sm:px-6 sm:pt-24 lg:px-8">
      <div className="absolute inset-0 bg-gradient-radial" />
      <div className="mx-auto max-w-5xl text-center">
        <div className="relative mx-auto mb-10 flex justify-center">
          <img src={LOGO_URL} alt="LuarGuard logo" className="h-40 w-auto logo-glow sm:h-56" />
        </div>
        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Protect & Monetize your code with <span className="text-gradient-steel">LuarGuard</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          The standard and go-to solution for protecting, monetizing, and managing your scripts easily.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button onClick={() => onNavigate("dashboard")}>
            <Button size="lg" className="bg-gradient-to-r from-primary to-steel-glow px-8 text-primary-foreground hover:opacity-90">
              Get started <ArrowRight className="h-4 w-4" />
            </Button>
          </button>
          <a href="#pricing">
            <Button size="lg" variant="outline" className="border-glow px-8 hover:bg-primary/10">View pricing</Button>
          </a>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /><span>99.9% uptime</span></div>
          <div className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /><span>HWID Lock</span></div>
          <div className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /><span>Automatic obfuscation</span></div>
        </div>
      </div>
    </section>
  );
}

function StabilitySection() {
  return (
    <section className="border-y border-border/50 bg-secondary/30 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
          <Shield className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">A stability-first approach to whitelist security.</h2>
        <p className="mt-4 text-lg text-muted-foreground">Built with security and stability in mind. LuarGuard keeps your scripts safe without compromising performance or user experience.</p>
        <a href="#features" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80">
          See how it exactly works <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    { icon: Zap, title: "Super Fast", description: "LuarGuard is extremely fast and stable because of its multi-server structure and optimized design that ensures 0% error rate during authentication." },
    { icon: Upload, title: "Easy to Integrate", description: "All you have to do is upload your script to the dashboard and that's it. LuarGuard will embed the whitelist inside your script and obfuscate it securely." },
    { icon: Lock, title: "Top Security", description: "LuarGuard utilizes commercial methods to keep your script secure. We write the code that re-writes your code in a secure way." },
    { icon: Activity, title: "Reliable", description: "Our systems operate with 99.9%+ uptime, including script stability. With LuarGuard, your users will never have whitelist related errors." },
  ];

  return (
    <section id="features" className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Powerful Features You&apos;ll Love</h2>
          <p className="mt-4 text-lg text-muted-foreground">Everything you need to manage your scripts and users automatically.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Card key={f.title} className="group border-border/60 bg-card/50 transition-all hover:border-glow hover:bg-card">
              <CardHeader>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20 transition-transform group-hover:scale-105">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg">{f.title}</CardTitle>
              </CardHeader>
              <CardContent><CardDescription className="text-sm leading-relaxed">{f.description}</CardDescription></CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  const plans = [
    { name: "Free Trial", tag: "FREE TRIAL", description: "Bot einladen, /free ausführen, 50 Keys testen.", price: "$0", period: "/ trial", features: ["50 Keys inklusive", "HWID Lock", "1 Panel", "Discord Bot Zugriff", "Kein Zahlungsmittel nötig"], cta: "Free testen", highlighted: false },
    { name: "Basic", tag: null, description: "If you just started developing scripts, this plan is ideal for you.", price: "$7.50", period: "/month", features: ["300 Keys", "HWID Lock", "3 Hosting regions to choose from", "FFA (Keyless Mode)", "2 Panels at once", "Webhook logs"], cta: "Get Basic", highlighted: false },
    { name: "LuarGuard Plus +", tag: "MOST POPULAR", description: "More keys, more panels, more flexibility.", price: "$13.50", period: "/month", features: ["750 Keys", "HWID Lock", "Webhook Logs", "5 Panels at once", "FFA (Keyless Mode)", "Priority support"], cta: "Get LuarGuard Plus +", highlighted: true },
    { name: "LuarGuard Pro", tag: null, description: "Everything unlocked. Ship at scale.", price: "$22.50", period: "/month", features: ["1500 Keys", "Unlimited Panels", "HWID Lock", "Webhook Logs", "FFA (Keyless Mode)", "And more…!"], cta: "Get LuarGuard Pro", highlighted: false },
  ];

  return (
    <section id="pricing" className="border-t border-border/50 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Choose the plan that&apos;s right for you</h2>
          <p className="mt-4 text-lg text-muted-foreground">Simple pricing. Upgrade anytime as your community grows.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <Card key={plan.name} className={`relative flex flex-col border ${plan.highlighted ? "border-primary/50 bg-primary/5 shadow-lg shadow-primary/10" : "border-border/60 bg-card/50"}`}>
              {plan.tag && <Badge className={`absolute -top-3 left-1/2 -translate-x-1/2 ${plan.highlighted ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{plan.tag}</Badge>}
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription className="text-sm">{plan.description}</CardDescription>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <div className="p-6 pt-0">
                <a href={DISCORD_INVITE_URL} className="block w-full">
                  <Button className={`w-full ${plan.highlighted ? "bg-gradient-to-r from-primary to-steel-glow text-primary-foreground hover:opacity-90" : "hover:bg-primary/10"}`} variant={plan.highlighted ? "default" : "outline"}>
                    {plan.cta}
                  </Button>
                </a>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <a href="/" className="flex items-center gap-3">
            <img src={LOGO_URL} alt="LuarGuard" className="h-8 w-auto logo-glow-sm" />
            <span className="font-bold text-foreground">LuarGuard</span>
          </a>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} LuarGuard. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Dashboard Page (Login + Buyer) ─────────────────────────────────────────

function DashboardPage({ onNavigate }: { onNavigate: (v: View) => void }) {
  const [token, setLocalToken] = useState<string | null>(null);
  const [key, setKey] = useState("");
  const [role, setRole] = useState<"admin" | "buyer" | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    const t = getToken();
    if (!t) { setLoading(false); return; }
    setLocalToken(t);
    fetchMe(t)
      .then((data) => {
        setRole(data.role);
        if (data.role === "admin") onNavigate("admin");
      })
      .catch((err) => {
        clearToken();
        setLocalToken(null);
        setSessionExpired(true);
        toast.error("Session expired", { description: err?.message });
      })
      .finally(() => setLoading(false));
  }, [onNavigate]);

  const handleLogin = useCallback(async () => {
    if (!key.trim()) return;
    setLoginLoading(true);
    try {
      const data = await loginWithKey(key.trim());
      setToken(data.token);
      setLocalToken(data.token);
      setRole(data.role);
      toast.success("Signed in", { description: `Role: ${data.role}` });
      if (data.role === "admin") onNavigate("admin");
      else setKey("");
    } catch (err: any) {
      toast.error("Login failed", { description: err?.message });
    } finally {
      setLoginLoading(false);
    }
  }, [key, onNavigate]);

  const handleSignOut = () => {
    if (token) logout(token).catch(() => {});
    clearToken();
    setLocalToken(null);
    setRole(null);
    toast("Signed out");
  };

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!token || !role) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-primary" />
              {sessionExpired ? "Session expired" : "Dashboard Login"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {sessionExpired ? "Your session expired. Please log in again." : "Enter your dashboard key to continue."}
            </p>
            <div className="flex gap-2">
              <Input placeholder="Dashboard key" value={key} onChange={(e) => setKey(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleLogin()} className="font-mono" />
              <Button disabled={!key.trim() || loginLoading} onClick={handleLogin}>
                {loginLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enter"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (role === "admin") return null;

  return <BuyerDashboard token={token} onSignOut={handleSignOut} />;
}

function BuyerDashboard({ token, onSignOut }: { token: string; onSignOut: () => void }) {
  const [profile, setProfile] = useState<BuyerMeResponse | null>(null);
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logs, setLogs] = useState<{ id: number; event: string; description: string; created_at: string }[]>([]);

  const load = useCallback(async () => {
    try {
      const data = await fetchBuyerMe(token);
      setProfile(data);
      setScript(data.panel?.lua_script ?? "");
    } catch (err: any) {
      toast.error("Failed to load profile", { description: err?.message });
    }
  }, [token]);

  const loadLogs = useCallback(async () => {
    if (!profile?.panel?.id) return;
    try {
      const data = await fetchBuyerLogs(token);
      setLogs(data.logs ?? []);
    } catch (err: any) {
      toast.error("Failed to load logs", { description: err?.message });
    }
  }, [token, profile?.panel?.id]);

  useEffect(() => { setLoading(true); load().finally(() => setLoading(false)); }, [load]);
  useEffect(() => { loadLogs(); }, [loadLogs]);

  const saveScript = async () => {
    if (!profile?.panel) return;
    setSaving(true);
    try {
      await saveBuyerPanelScript(token, script);
      toast.success("Script saved", { description: profile.panel.name });
    } catch (err: any) {
      toast.error("Save failed", { description: err?.message });
    } finally {
      setSaving(false);
    }
  };

  const panel = profile?.panel;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border/60 bg-card/40 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="LuarGuard" className="h-8 w-8 logo-glow-sm" />
            <div>
              <div className="text-sm font-semibold">LuarGuard Dashboard</div>
              <div className="text-[11px] text-muted-foreground">{profile?.plan ? `Plan: ${profile.plan}` : "Authenticated"}</div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onSignOut}><LogOut className="h-4 w-4 mr-2" /> Sign out</Button>
        </div>
      </header>
      <div className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <>
            {profile?.key && (
              <Card>
                <CardHeader><CardTitle className="text-base">Your access</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2 text-sm">
                    <Badge variant={profile.key.status === "active" ? "default" : "secondary"}>{profile.key.status}</Badge>
                    <Badge variant="outline">Plan: {profile.plan}</Badge>
                    <span className="text-muted-foreground">Expires {profile.key.expires_at ? new Date(profile.key.expires_at).toLocaleString() : "never"}</span>
                  </div>
                </CardContent>
              </Card>
            )}
            {panel ? (
              <Card>
                <CardHeader><CardTitle className="text-base">Your panel: {panel.name}</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <textarea value={script} onChange={(e) => setScript(e.target.value)} className="w-full h-64 rounded-md border border-input bg-muted px-3 py-2 font-mono text-xs text-foreground" placeholder="-- raw Lua code for your panel" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">ID #{panel.id} · Status <Badge variant="outline">{panel.status}</Badge></span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => {
                        const loader = `script_key = "YOUR_LICENSE_KEY_HERE" loadstring(game:HttpGet("https://luarguard.xyz/api/loader/script/${panel.id}"))()`;
                        navigator.clipboard.writeText(loader);
                        toast.success("Loader copied to clipboard", { description: `Panel: ${panel.name} (ID #${panel.id})` });
                      }}>
                        <Copy className="h-4 w-4 mr-2" /> Get Script
                      </Button>
                      <Button size="sm" onClick={saveScript} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : "Save script"}</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card><CardContent className="py-8"><p className="text-sm text-muted-foreground">No panel is assigned to your key yet.</p></CardContent></Card>
            )}
            <Card>
              <CardHeader><CardTitle className="text-base">Panel logs</CardTitle></CardHeader>
              <CardContent>
                {logs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No logs yet.</p>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-auto">
                    {logs.map((l) => (
                      <div key={l.id} className="text-sm border-b border-border/50 pb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{l.event}</Badge>
                          <span className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-muted-foreground mt-1">{l.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Admin Page ─────────────────────────────────────────────────────────────

const PLAN_OPTIONS = [
  { value: "free", label: "Free (50 keys)" },
  { value: "basic", label: "Basic (300 keys)" },
  { value: "pro", label: "Pro (700 keys)" },
  { value: "premium", label: "Premium (1250 keys)" },
  { value: "enterprise", label: "Enterprise (unlimited)" },
];

function AdminPage({ onNavigate }: { onNavigate: (v: View) => void }) {
  const token = getToken();
  const [role, setRole] = useState<"admin" | "buyer" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = getToken();
    if (!t) { onNavigate("dashboard"); return; }
    fetchMe(t)
      .then((data) => { setRole(data.role); if (data.role !== "admin") onNavigate("dashboard"); })
      .catch(() => { clearToken(); onNavigate("dashboard"); })
      .finally(() => setLoading(false));
  }, [onNavigate]);

  const handleSignOut = () => {
    if (token) logout(token).catch(() => {});
    clearToken();
    onNavigate("dashboard");
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (role !== "admin") return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 bg-card/40 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="LuarGuard" className="h-8 w-8 logo-glow-sm" />
            <div className="font-semibold text-sm">LuarGuard Dashboard</div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleSignOut}><LogOut className="h-4 w-4 mr-2" /> Lock</Button>
        </div>
      </header>
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        <PanelsPanel token={token!} />
        <KeysPanel token={token!} />
        <LicenseKeysPanel token={token!} />
        <GuildsPanel token={token!} />
      </div>
    </div>
  );
}

function PanelsPanel({ token }: { token: string }) {
  const [panels, setPanels] = useState<Panel[]>([]);
  const [guilds, setGuilds] = useState<BotGuild[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [creating, setCreating] = useState(false);
  const [newPanelName, setNewPanelName] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, g] = await Promise.all([listAdminPanels(token), listBotGuilds(token)]);
      setPanels(p.panels ?? []);
      setGuilds(g.guilds ?? []);
    } catch (err: any) { toast.error("Failed to load panels", { description: err?.message }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const guildName = (guildId: string | null) => {
    if (!guildId) return "No server";
    const g = guilds.find((x) => x.id === guildId);
    return g?.name ?? guildId;
  };

  const save = async (panel: Panel) => {
    const s = edits[panel.id];
    if (s === undefined) return;
    setSavingId(panel.id);
    try {
      await updateAdminPanelScript(token, panel.id, s);
      setPanels((prev) => prev.map((p) => (p.id === panel.id ? { ...p, lua_script: s } : p)));
      toast.success("Panel script saved", { description: panel.name });
    } catch (err: any) { toast.error("Save failed", { description: err?.message }); }
    finally { setSavingId(null); }
  };

  const createPanel = async () => {
    if (!newPanelName.trim()) return;
    setCreating(true);
    try {
      const res = await createAdminPanel(token, newPanelName.trim());
      setPanels((prev) => [...prev, res.panel]);
      setNewPanelName("");
      toast.success("Panel created", { description: res.panel.name });
    } catch (err: any) { toast.error("Create failed", { description: err?.message }); }
    finally { setCreating(false); }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Panels ({panels.length})</CardTitle>
        <div className="flex gap-2">
          <Button size="sm" onClick={load} disabled={loading}><RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Create panel form */}
        <div className="flex gap-2">
          <Input placeholder="New panel name..." value={newPanelName} onChange={(e) => setNewPanelName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && createPanel()} className="max-w-xs" />
          <Button size="sm" onClick={createPanel} disabled={creating || !newPanelName.trim()}>
            {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />} Create Panel
          </Button>
        </div>

        {panels.length === 0 ? (
          <p className="text-sm text-muted-foreground">{loading ? "Loading…" : "No panels yet. Create one above."}</p>
        ) : (
          <div className="space-y-4">
            {panels.map((panel) => (
              <div key={panel.id} className="rounded-md border border-border p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{panel.name}</div>
                    <div className="text-xs text-muted-foreground">ID #{panel.id} · Status <Badge variant="outline">{panel.status}</Badge></div>
                  </div>
                  <Badge variant="outline" className="text-xs">{panel.guild_id ? guildName(panel.guild_id) : "No server"}</Badge>
                </div>
                <textarea value={edits[panel.id] ?? panel.lua_script ?? ""} onChange={(e) => setEdits((prev) => ({ ...prev, [panel.id]: e.target.value }))} className="w-full h-48 rounded-md border border-input bg-muted px-3 py-2 font-mono text-xs text-foreground" placeholder="-- raw Lua code for this panel" />
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="outline" onClick={() => {
                    const loader = `script_key = "YOUR_LICENSE_KEY_HERE" loadstring(game:HttpGet("https://luarguard.xyz/api/loader/script/${panel.id}"))()`;
                    navigator.clipboard.writeText(loader);
                    toast.success("Loader copied to clipboard", { description: `Panel: ${panel.name} (ID #${panel.id})` });
                  }}>
                    <Copy className="h-4 w-4 mr-2" /> Get Script
                  </Button>
                  <Button size="sm" onClick={() => save(panel)} disabled={savingId === panel.id || edits[panel.id] === undefined}>
                    {savingId === panel.id ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : "Save script"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function KeysPanel({ token }: { token: string }) {
  const [keys, setKeys] = useState<DashboardKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [plan, setPlan] = useState("free");

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await listAdminKeys(token); setKeys(res.keys ?? []); }
    catch (err: any) { toast.error("Failed to load keys", { description: err?.message }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const create = async () => {
    setCreating(true);
    try {
      const res = await createAdminKey(token, null, plan);
      toast.success("Key created", { description: `${res.key.key} (${res.plan.label})` });
      setKeys((k) => [res.key, ...k]);
    } catch (err: any) { toast.error("Create failed", { description: err?.message }); }
    finally { setCreating(false); }
  };

  const remove = async (id: number) => {
    try { await revokeAdminKey(token, id); setKeys((k) => k.filter((x) => x.id !== id)); toast("Key revoked"); }
    catch (err: any) { toast.error("Revoke failed", { description: err?.message }); }
  };

  const copy = (v: string) => { navigator.clipboard.writeText(v); toast("Copied"); };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><KeyRound className="h-4 w-4" /> Generate dashboard key</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-[280px_auto]">
          <div>
            <Label className="text-xs">Plan</Label>
            <Select value={plan} onValueChange={setPlan}>
              <SelectTrigger><SelectValue placeholder="Select plan" /></SelectTrigger>
              <SelectContent>{PLAN_OPTIONS.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button onClick={create} disabled={creating} className="w-full md:w-auto">
              {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />} Generate
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Existing keys ({keys.length})</CardTitle>
          <Button size="sm" variant="outline" onClick={load} disabled={loading}><RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh</Button>
        </CardHeader>
        <CardContent>
          {keys.length === 0 ? (
            <p className="text-sm text-muted-foreground">{loading ? "Loading…" : "No dashboard keys yet. Generate one above."}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Key</TableHead><TableHead>Role</TableHead><TableHead>Plan</TableHead><TableHead>Status</TableHead><TableHead>Used</TableHead><TableHead>Created</TableHead><TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((k) => (
                  <TableRow key={k.id}>
                    <TableCell className="font-mono text-xs">
                      <button onClick={() => copy(k.key)} className="inline-flex items-center gap-1 hover:text-foreground">
                        <Copy className="h-3 w-3" />{k.key.slice(0, 8)}…{k.key.slice(-4)}
                      </button>
                    </TableCell>
                    <TableCell><Badge variant={k.role === "admin" ? "default" : "secondary"}>{k.role}</Badge></TableCell>
                    <TableCell><Badge variant="outline">{k.plan}</Badge></TableCell>
                    <TableCell><Badge variant={k.status === "active" ? "default" : "outline"}>{k.status}</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {k.used_at ? <span className="text-destructive" title={k.used_by_guild_id ?? undefined}>{new Date(k.used_at).toLocaleString()}</span> : <span className="text-emerald-400">unused</span>}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{k.created_at ? new Date(k.created_at).toLocaleString() : "—"}</TableCell>
                    <TableCell><Button size="icon" variant="ghost" onClick={() => remove(k.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LicenseKeysPanel({ token }: { token: string }) {
  const [licenseKeys, setLicenseKeys] = useState<LicenseKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genPanelId, setGenPanelId] = useState("");
  const [genCount, setGenCount] = useState("1");

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await listAdminLicenseKeys(token); setLicenseKeys(res.license_keys ?? []); }
    catch (err: any) { toast.error("Failed to load license keys", { description: err?.message }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const generate = async () => {
    const pid = parseInt(genPanelId, 10);
    if (isNaN(pid)) { toast.error("Enter a valid panel ID"); return; }
    setGenerating(true);
    try {
      const count = Math.min(Math.max(parseInt(genCount, 10) || 1, 1), 500);
      const res = await createAdminLicenseKeys(token, pid, count);
      toast.success(`Generated ${res.count} license key(s)`, { description: `Panel ID #${pid}` });
      setLicenseKeys((prev) => [...res.license_keys, ...prev]);
    } catch (err: any) { toast.error("Generate failed", { description: err?.message }); }
    finally { setGenerating(false); }
  };

  const revoke = async (id: number) => {
    try { await revokeAdminLicenseKey(token, id); setLicenseKeys((k) => k.filter((x) => x.id !== id)); toast("License key revoked"); }
    catch (err: any) { toast.error("Revoke failed", { description: err?.message }); }
  };

  const copy = (v: string) => { navigator.clipboard.writeText(v); toast("Copied"); };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base"><KeyRound className="h-4 w-4" /> License Keys ({licenseKeys.length})</CardTitle>
        <Button size="sm" variant="outline" onClick={load} disabled={loading}><RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh</Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2 items-end">
          <div>
            <Label className="text-xs">Panel ID</Label>
            <Input placeholder="1" value={genPanelId} onChange={(e) => setGenPanelId(e.target.value)} className="w-32" />
          </div>
          <div>
            <Label className="text-xs">Count</Label>
            <Input type="number" min="1" max="500" value={genCount} onChange={(e) => setGenCount(e.target.value)} className="w-24" />
          </div>
          <Button onClick={generate} disabled={generating || !genPanelId}>
            {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />} Generate
          </Button>
        </div>
        {licenseKeys.length === 0 ? (
          <p className="text-sm text-muted-foreground">{loading ? "Loading..." : "No license keys yet. Generate some above."}</p>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Key</TableHead><TableHead>Panel</TableHead><TableHead>Status</TableHead><TableHead>HWID</TableHead><TableHead>Last Used</TableHead><TableHead className="w-16" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {licenseKeys.slice(0, 100).map((k) => (
                  <TableRow key={k.id}>
                    <TableCell className="font-mono text-xs">
                      <button onClick={() => copy(k.key)} className="inline-flex items-center gap-1 hover:text-foreground">
                        <Copy className="h-3 w-3" />{k.key.slice(0, 8)}...{k.key.slice(-4)}
                      </button>
                    </TableCell>
                    <TableCell className="text-xs">#{k.panel_id}</TableCell>
                    <TableCell><Badge variant={k.status === "active" ? "default" : "outline"}>{k.status}</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{k.hwid ? `${k.hwid.slice(0, 8)}...` : "none"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "never"}</TableCell>
                    <TableCell><Button size="icon" variant="ghost" onClick={() => revoke(k.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {licenseKeys.length > 100 && <p className="text-xs text-muted-foreground mt-2">Showing 100 of {licenseKeys.length} keys</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function GuildsPanel({ token }: { token: string }) {
  const [guilds, setGuilds] = useState<BotGuild[]>([]);
  const [loading, setLoading] = useState(false);
  const [leaving, setLeaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await listBotGuilds(token); setGuilds(res.guilds ?? []); }
    catch (err: any) { toast.error("Failed to load guilds", { description: err?.message }); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const leave = async (guildId: string) => {
    setLeaving(guildId);
    try { await leaveBotGuild(token, guildId); toast.success("Bot left server"); setGuilds((g) => g.filter((x) => x.id !== guildId)); }
    catch (err: any) { toast.error("Leave failed", { description: err?.message }); }
    finally { setLeaving(null); }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Bot servers ({guilds.length})</CardTitle>
        <Button size="sm" variant="outline" onClick={load} disabled={loading}><RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh</Button>
      </CardHeader>
      <CardContent>
        {guilds.length === 0 ? (
          <p className="text-sm text-muted-foreground">{loading ? "Loading…" : "Bot is not in any Discord servers yet."}</p>
        ) : (
          <div className="space-y-3">
            {guilds.map((g) => (
              <div key={g.id} className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
                <div className="flex items-center gap-3 min-w-0">
                  {g.icon_url ? <img src={g.icon_url} alt="" className="h-10 w-10 rounded-full" /> : <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{g.name.slice(0, 2).toUpperCase()}</div>}
                  <div className="min-w-0">
                    <div className="font-medium truncate">{g.name}</div>
                    <div className="text-xs text-muted-foreground">{g.member_count.toLocaleString()} members · ID {g.id}</div>
                    <div className="text-xs text-muted-foreground">Joined {g.joined_at ? new Date(g.joined_at).toLocaleString() : "—"}{g.last_valid_login_at ? ` · Last login ${new Date(g.last_valid_login_at).toLocaleString()}` : " · No valid login yet"}</div>
                  </div>
                </div>
                <Button size="sm" variant="destructive" onClick={() => leave(g.id)} disabled={leaving === g.id}>{leaving === g.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Leave"}</Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}