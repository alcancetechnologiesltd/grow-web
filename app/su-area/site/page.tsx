"use client";

import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { fetchSiteSettings, saveSiteSettings, type Banner, type Maintenance } from "../../../lib/ops-api";
import { Card, Loading, Notice, PageTitle, btnDanger, btnPrimary, field } from "../ui";

const TONE_PREVIEW = { info: "bg-gray-900 text-white", promo: "bg-[#D84315] text-white", warning: "bg-amber-100 text-amber-950" };
const toLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 60 * 60 * 1000).toISOString().slice(0, 16) : "");
const fromLocal = (v: string) => (v ? new Date(`${v}:00+01:00`).toISOString() : null);

/** The announcement banner across the site, and maintenance mode. */
export default function SiteSettingsPage() {
  const auth = useAuth();
  const token = auth?.token;
  const [banner, setBanner] = useState<Banner | null>(null);
  const [maint, setMaint] = useState<Maintenance | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    fetchSiteSettings(token)
      .then((s) => {
        setBanner(s.banner);
        setMaint(s.maintenance);
      })
      .catch((e) => setError((e as Error).message));
  }, [token]);

  const save = async (body: { banner?: Partial<Banner>; maintenance?: Partial<Maintenance> }, msg: string) => {
    setError(null);
    setNotice(null);
    try {
      const s = await saveSiteSettings(token, body);
      setBanner(s.banner);
      setMaint(s.maintenance);
      setNotice(msg);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (!banner || !maint) return error ? <Notice kind="error">{error}</Notice> : <Loading />;

  return (
    <div className="space-y-6">
      <PageTitle icon={Megaphone} title="Site banner and maintenance" subtitle="Changes show on the site within a minute." />
      {notice && <Notice kind="ok">{notice}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}

      <Card title="Announcement banner">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const { version: _v, ...fields } = banner;
            save({ banner: fields }, banner.active ? "Banner saved. It shows across the site." : "Banner saved (turned off).");
          }}
        >
          <label className="flex items-center gap-3 text-sm font-medium text-gray-900">
            <input type="checkbox" className="h-4 w-4 accent-[#D84315]" checked={banner.active} onChange={(e) => setBanner({ ...banner, active: e.target.checked })} />
            Show the banner
          </label>
          <label className="block text-sm">
            <span className="font-medium text-gray-900">Message</span>
            <input className={`${field} mt-1 w-full`} maxLength={200} value={banner.message} onChange={(e) => setBanner({ ...banner, message: e.target.value })} placeholder="New course: Digital Marketing with AI. 20% off this week with LAUNCH20." />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-gray-900">Link (optional)</span>
              <input className={`${field} mt-1 w-full`} value={banner.linkUrl ?? ""} onChange={(e) => setBanner({ ...banner, linkUrl: e.target.value })} placeholder="/courses/digital-marketing-with-ai" />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-gray-900">Link text</span>
              <input className={`${field} mt-1 w-full`} maxLength={40} value={banner.linkLabel ?? ""} onChange={(e) => setBanner({ ...banner, linkLabel: e.target.value })} placeholder="See the course" />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-gray-900">Style</span>
              <select className={`${field} mt-1 w-full`} value={banner.tone} onChange={(e) => setBanner({ ...banner, tone: e.target.value as Banner["tone"] })}>
                <option value="promo">Offer (orange)</option>
                <option value="info">News (dark)</option>
                <option value="warning">Notice (yellow)</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-gray-900">Start (optional)</span>
              <input type="datetime-local" className={`${field} mt-1 w-full`} value={toLocal(banner.startsAt)} onChange={(e) => setBanner({ ...banner, startsAt: fromLocal(e.target.value) })} />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-gray-900">End (optional)</span>
              <input type="datetime-local" className={`${field} mt-1 w-full`} value={toLocal(banner.endsAt)} onChange={(e) => setBanner({ ...banner, endsAt: fromLocal(e.target.value) })} />
            </label>
          </div>
          <p className="text-xs text-gray-500">Times are Lagos time. Visitors can close the banner; it comes back for them when you change it.</p>
          {banner.message && (
            <div>
              <p className="mb-1 text-xs font-medium text-gray-500">Preview</p>
              <div className={`rounded px-4 py-2.5 text-center text-sm ${TONE_PREVIEW[banner.tone]}`}>
                {banner.message}
                {banner.linkUrl && <span className="ml-2 font-semibold underline">{banner.linkLabel || "Learn more"}</span>}
              </div>
            </div>
          )}
          <button type="submit" className={btnPrimary}>Save banner</button>
        </form>
      </Card>

      <Card title="Maintenance mode">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Shows a maintenance page on grow.alcance.ng and the LMS to everyone except admins (you can still sign in here and use the site).
            Use it during database work or a risky deploy. Payments made just before still complete.
          </p>
          <label className="block text-sm">
            <span className="font-medium text-gray-900">Message for visitors</span>
            <input className={`${field} mt-1 w-full`} maxLength={300} value={maint.message} onChange={(e) => setMaint({ ...maint, message: e.target.value })} placeholder="We're upgrading Grow. Back within the hour; your progress is safe." />
          </label>
          <label className="block text-sm sm:w-1/2">
            <span className="font-medium text-gray-900">Expected back (optional)</span>
            <input type="datetime-local" className={`${field} mt-1 w-full`} value={toLocal(maint.endsAt)} onChange={(e) => setMaint({ ...maint, endsAt: fromLocal(e.target.value) })} />
          </label>
          {maint.active ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded bg-red-50 px-3 py-2 text-sm font-medium text-red-800">Maintenance mode is ON. Visitors see the maintenance page.</span>
              <button className={btnPrimary} onClick={() => save({ maintenance: { ...maint, active: false } }, "Maintenance mode is off. The site is open.")}>Turn off and reopen the site</button>
            </div>
          ) : (
            <button
              className={btnDanger}
              onClick={() => {
                if (window.confirm("Turn on maintenance mode? Learners and visitors will see the maintenance page until you turn it off.")) {
                  save({ maintenance: { ...maint, active: true } }, "Maintenance mode is ON.");
                }
              }}
            >
              Turn on maintenance mode
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}
