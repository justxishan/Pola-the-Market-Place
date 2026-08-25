import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

// Bug-fix pass (see NOTES.md). The F7/F8 roadmap's own "Done when" criteria
// call for exactly this: a farmer/delivery partner who skips a section
// during onboarding should still reach their dashboard, see which sections
// are still open, and be able to jump back in and finish just that one —
// without ever being blocked. Nothing implementing that ever got built;
// instead FarmerLayout.jsx had a full-screen gate that gets removed as
// part of this same fix. This component is the missing piece: informational,
// dismissible-by-nature (it simply stops rendering once every section is
// done), never blocking.
//
// Styled to match the dark, glass-card idiom the two dashboards already use
// (see FarmVerificationBanner.jsx) rather than the [data-theme] CSS-var
// system the onboarding/auth screens use — this sits inside a dashboard
// that already has its own established look, not the pre-dashboard flow.
const ACCENTS = {
  emerald: {
    ring: 'border-emerald-500/30',
    iconBg: 'bg-emerald-500/10',
    iconText: 'text-emerald-400',
    dotDone: 'bg-emerald-400',
    button: 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950',
  },
  blue: {
    ring: 'border-blue-500/30',
    iconBg: 'bg-blue-500/10',
    iconText: 'text-blue-400',
    dotDone: 'bg-blue-400',
    button: 'bg-blue-500 hover:bg-blue-400 text-blue-950',
  },
};

// sections: [{ label, complete }]
// onboardingPath: where "Finish setup" sends the person back to
export default function ProfileCompletionBanner({ accent = 'emerald', title, sections, onboardingPath }) {
  const navigate = useNavigate();
  const palette = ACCENTS[accent] || ACCENTS.emerald;
  const incomplete = sections.filter((s) => !s.complete);

  if (incomplete.length === 0) return null;

  return (
    <div className={`bg-slate-900/80 border ${palette.ring} rounded-2xl p-5 backdrop-blur-md`}>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className={`p-3 ${palette.iconBg} ${palette.iconText} rounded-xl mt-1 md:mt-0`}>
            <Check className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">{title}</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              {incomplete.length === sections.length
                ? "You skipped this during setup — it only takes a minute to add."
                : `Still missing: ${incomplete.map((s) => s.label).join(', ')}.`}
            </p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
              {sections.map((s) => (
                <li key={s.label} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className={`w-1.5 h-1.5 rounded-full ${s.complete ? palette.dotDone : 'bg-slate-600'}`} />
                  {s.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(onboardingPath)}
          className={`shrink-0 inline-flex items-center gap-1.5 ${palette.button} text-xs font-semibold px-4 py-2 rounded-lg transition`}
        >
          Finish setup <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
