import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Button, Card, ProgressBar, Input, SelectionTile, SingleFieldBody, PaywallSection } from '../ui';

// Bug-fix pass (see NOTES.md "Onboarding bug-fix pass") — sentinel Skip
// destination meaning "there is nothing left to collect, finish the flow,"
// distinct from `undefined skipTo` (old default behavior: just advance one
// step) and from a real step id (jump straight to that step).
export const SKIP_TO_FINISH = '__finish__';

// Auth Redesign Batch F4 — the single most important reusable piece in the
// whole roadmap: a config-driven "one question per screen" runner, built
// once against ID-01..03 (frontend/src/pages/auth/identity/), then reused
// unmodified by F6/F7/F8 for three unrelated data shapes (Customer address,
// Farmer farm/verification/bank, Delivery vehicle/bank).
//
// step shape:
//   {
//     id: string
//     section: string                    // REQUIRED, real per-step label —
//                                         // "Personalize", "Delivery address",
//                                         // "Payment" — not a static "Onboarding"
//                                         // placeholder. See note below.
//     heading, subtext?: string
//     bodyType: 'field' | 'selection' | 'checkbox' | 'custom'
//     field?: { name, variant, label, icon?, options?, placeholder?, clears? }
//       - options may be a plain array OR `(values) => [{value,label}]` for
//         a field whose choices depend on an earlier answer (province ->
//         district cascading select).
//       - clears?: string[] — field names to blank out in `values` whenever
//         THIS field's value changes (province changing clears the
//         already-picked district, so a stale district can't silently ride
//         along with a new province).
//     options?: [{ value, label, icon }]
//     checkbox?: { name, label }
//     render?: (value, setValue, values) => ReactNode
//     icon?: LucideIcon                  // drives the decorative card background
//     continueLabel?: string
//     skippable?: boolean
//     skipLabel?: string
//     skipTo?: string                    // step id to jump to on Skip, or
//                                         // the SKIP_TO_FINISH sentinel to
//                                         // finish the whole flow. Omitted
//                                         // = old behavior (advance one
//                                         // step). This is what makes a
//                                         // gate card's Skip actually skip
//                                         // its *whole* section instead of
//                                         // just landing on its first field.
//     showIf?: (values) => boolean       // step is invisible (never landed
//                                         // on, by Continue/Skip/Back alike)
//                                         // when this returns false — for a
//                                         // conditional sub-form that only
//                                         // applies given an earlier answer
//                                         // (e.g. bank-transfer reference
//                                         // details only when that payment
//                                         // method was chosen).
//     validate?: (value, values) => string | null
//   }
//
// Props:
//   steps, initialValues, onStepComplete, onFinish, onExit — unchanged.
//
// --- What changed here vs. the original F0 draft, and why ---
//
// 1. Eyebrow tag: the pill used to hardcode `eyebrow = 'Onboarding'` for
//    every single screen across every role. That's not information — it's
//    the same six letters on 20+ different cards. Each step now carries its
//    own `section` (e.g. "Address", "Payment"), so the pill always names
//    what THIS card is actually collecting. `eyebrow` prop still exists as a
//    flow-level fallback for steps that don't set `section`, but nothing
//    defaults to the word "Onboarding" anymore.
//
// 2. Skip/Continue position: previously the "I'll add this later" link only
//    rendered when `step.skippable` was true, which meant the Continue
//    button physically moved up or down depending on which step you were
//    on — CUS-05 (not skippable) sits at a different height than CUS-04
//    (skippable). The footer is now a fixed two-row block: the skip row
//    always reserves its height via `invisible` (not `hidden`) when a step
//    isn't skippable, so Continue is pixel-identical across every screen in
//    every stack (ID-*/CUS-*/FRM-*/DEL-*).
//
// 3. Card background: each card now renders a soft, theme-tinted blob with
//    the step's icon in the top-right corner, echoing the reference
//    screenshot's illustration treatment — sized down and per-section
//    (not per-flow) so a customer moving from "Personalize" to "Address" to
//    "Payment" gets a visibly different, real icon each time, not one
//    static graphic reused for 11 screens. Subtle float animation, respects
//    prefers-reduced-motion.
//
// --- Bug-fix pass ---
//
// 4. `skipTo` (new): every gate card in the app ("Add a delivery address",
//    "Tell us about your farm", "Get paid for your harvest"...) was
//    `skippable: true` with a comment claiming "Skip jumps past this whole
//    section" — but Skip only ever advanced the index by exactly one, which
//    for a gate card means landing on the FIRST field of the very section
//    it claimed to skip. Reported symptom: tapping "Skip for now" on "Add a
//    delivery address" still walked straight into the address questions.
//    `skipTo` makes that jump real; every gate card in the app now sets it.
//
// 5. `showIf` + function-valued `field.options` (new): supports a field
//    whose relevance or choices depend on an earlier answer — a District
//    select that only offers districts inside the Province just chosen, or
//    a "bank transfer reference" mini-form that only appears at all when
//    Cash on Delivery wasn't chosen. Both Continue and Skip (and Back) walk
//    past any step whose `showIf` returns false for the current answers, so
//    conditional steps never leave a blank gap in the sequence.
//
// 6. Gate cards no longer render an empty tinted box. `render: () => null`
//    used to leave literally nothing in the card body between the heading
//    and the buttons; every gate card now uses `<GateList items={[...]} />`
//    (exported below) to preview what it's about to ask for, so the card
//    reads as content instead of dead space.
export function GateList({ items }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
          <span
            aria-hidden="true"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--main-tint)] text-[var(--main)]"
          >
            <Check className="h-3 w-3" strokeWidth={2.5} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}
export default function OnboardingCardFlow({
  steps,
  initialValues = {},
  onStepComplete,
  onFinish,
  onExit,
  eyebrow,
}) {
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const initialValuesKey = JSON.stringify(initialValues);
  useEffect(() => {
    setValues((prev) => ({ ...initialValues, ...prev }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValuesKey]);

  // Bug-fix pass — a step can now be conditionally irrelevant (`showIf`).
  // `isVisible` decides that for a given answer set; `stepAfter`/`stepBefore`
  // walk in one direction until they land on a visible step or run off the
  // end of the array (meaning "finish"/"exit"). Every place that used to do
  // `index + 1` / `index - 1` directly now goes through these, so a
  // conditional step never leaves a blank gap and never gets landed on when
  // it doesn't apply to the current answers.
  const isVisible = (s, vals) => (typeof s.showIf === 'function' ? !!s.showIf(vals) : true);

  const stepAfter = (fromIndex, vals) => {
    let i = fromIndex + 1;
    while (i < steps.length && !isVisible(steps[i], vals)) i += 1;
    return i; // steps.length means "nothing left — finish"
  };

  const stepBefore = (fromIndex, vals) => {
    let i = fromIndex - 1;
    while (i >= 0 && !isVisible(steps[i], vals)) i -= 1;
    return i; // -1 means "nothing before — exit"
  };

  // If the current step somehow isn't visible for the current values (e.g.
  // Back landed here before a value that made it conditional was set), skip
  // forward to the next real one rather than rendering a step that
  // shouldn't be reachable.
  useEffect(() => {
    if (!isVisible(steps[index], values)) {
      const next = stepAfter(index - 1, values);
      if (next < steps.length) setIndex(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, values]);

  const step = steps[index];

  const fieldName = step.bodyType === 'checkbox' ? step.checkbox.name : step.field?.name || step.id;
  const currentValue = values[fieldName];

  const setCurrentValue = (val) => {
    setValues((prev) => {
      const next = { ...prev, [fieldName]: val };
      // A field can declare other fields as dependent (province -> district):
      // once the controlling value changes, drop any stale downstream
      // answer rather than silently carrying it forward.
      (step.field?.clears || []).forEach((clearedName) => {
        delete next[clearedName];
      });
      return next;
    });
    if (error) setError('');
  };

  const goBack = () => {
    setError('');
    if (submitting) return;
    const prevIndex = stepBefore(index, values);
    if (prevIndex < 0) {
      onExit?.();
      return;
    }
    setIndex(prevIndex);
  };

  const commit = async (value) => {
    setError('');
    const validationError = step.validate?.(value, values);
    if (validationError) {
      setError(validationError);
      return;
    }

    const patch = { [fieldName]: value };
    const nextValues = { ...values, ...patch };
    setSubmitting(true);
    try {
      if (onStepComplete) await onStepComplete(patch, step, nextValues);
      setValues(nextValues);
      const nextIndex = stepAfter(index, nextValues);
      if (nextIndex >= steps.length) {
        await onFinish?.(nextValues);
      } else {
        setIndex(nextIndex);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinue = () => {
    if (step.bodyType === 'checkbox') commit(!!currentValue);
    else commit(currentValue ?? '');
  };

  const handleSkip = async () => {
    setError('');
    setSubmitting(true);
    try {
      if (step.skipTo) {
        if (step.skipTo === SKIP_TO_FINISH) {
          await onFinish?.(values);
        } else {
          const targetIndex = steps.findIndex((s) => s.id === step.skipTo);
          if (targetIndex === -1 || !isVisible(steps[targetIndex], values)) {
            // Named target missing or no longer applicable to current
            // answers — fall through to "finish" rather than getting stuck.
            const fallback = stepAfter(index, values);
            if (fallback >= steps.length) await onFinish?.(values);
            else setIndex(fallback);
          } else {
            setIndex(targetIndex);
          }
        }
      } else {
        const nextIndex = stepAfter(index, values);
        if (nextIndex >= steps.length) await onFinish?.(values);
        else setIndex(nextIndex);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const continueDisabled = useMemo(() => {
    if (submitting) return true;
    if (step.bodyType === 'checkbox') return !currentValue;
    if (step.bodyType === 'custom') return false;
    if (step.field?.required === false) return false;
    return !String(currentValue ?? '').trim();
  }, [submitting, step, currentValue]);

  const fieldOptions =
    step.bodyType === 'field' && typeof step.field.options === 'function'
      ? step.field.options(values)
      : step.field?.options;

  const sectionLabel = step.section || eyebrow;
  const StepIcon = step.icon;

  // Progress reflects only the steps that actually apply to this person's
  // answers — with a conditional step in the mix, `steps.length` (the raw
  // array length) would show e.g. "step 6 of 11" even for someone whose
  // path only ever has 9 stops on it.
  const visibleSteps = useMemo(() => steps.filter((s) => isVisible(s, values)), [steps, values]);
  const visiblePosition = Math.max(0, visibleSteps.findIndex((s) => s.id === step.id));

  return (
    <div className="mx-auto w-full max-w-[420px] px-4 py-8">
      <ProgressBar
        value={visiblePosition + 1}
        max={visibleSteps.length}
        label={`Step ${visiblePosition + 1} of ${visibleSteps.length}`}
      />

      <Card
        className="relative mt-6 overflow-hidden p-6"
        style={{ background: 'var(--surface-3)' }}
      >
        {/* Decorative background — soft tinted blob + this step's real icon,
            not a single reused illustration. Purely visual, aria-hidden. */}
        {StepIcon && (
          <div
            aria-hidden="true"
            className="onboarding-card-blob pointer-events-none absolute -right-8 -top-10 flex h-36 w-36 items-center justify-center rounded-full"
            style={{ background: 'var(--main-tint)' }}
          >
            <StepIcon
              className="h-12 w-12"
              style={{ color: 'var(--main)' }}
              strokeWidth={1.5}
            />
          </div>
        )}

        <div className="relative mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label="Back"
            disabled={submitting}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-default)] text-[var(--text-secondary)] hover:bg-[var(--main-tint)] disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          {sectionLabel && (
            <span className="rounded-[var(--radius-pill)] bg-[var(--main-tint)] px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-[var(--main)]">
              {sectionLabel}
            </span>
          )}
          <span className="h-8 w-8" aria-hidden="true" />
        </div>

        {step.heading && (
          <h2 className="relative text-center text-xl font-medium text-[var(--text-primary)]">
            {step.heading}
          </h2>
        )}
        {step.subtext && (
          <p className="relative mt-1 text-center text-sm text-[var(--text-secondary)]">
            {step.subtext}
          </p>
        )}

        <div className="relative my-6">
          {step.bodyType === 'selection' && (
            <div className="flex gap-3">
              {step.options.map((opt) => (
                <SelectionTile
                  key={opt.value}
                  label={opt.label}
                  icon={opt.icon}
                  selected={currentValue === opt.value}
                  onClick={() => setCurrentValue(opt.value)}
                />
              ))}
            </div>
          )}

          {step.bodyType === 'field' && (
            <SingleFieldBody icon={step.field.icon}>
              <Input
                label={step.field.label}
                variant={step.field.variant || 'text'}
                options={fieldOptions}
                value={currentValue ?? ''}
                onChange={(e) => setCurrentValue(e.target.value)}
                error={error}
                autoFocus
                disabled={submitting}
                placeholder={step.field.placeholder}
                max={step.field.max}
              />
            </SingleFieldBody>
          )}

          {step.bodyType === 'checkbox' && (
            <Input
              variant="checkbox"
              label={step.checkbox.label}
              value={!!currentValue}
              onChange={(e) => setCurrentValue(e.target.checked)}
              error={error}
              disabled={submitting}
            />
          )}

          {step.bodyType === 'custom' && (
            <PaywallSection>{step.render(currentValue, setCurrentValue, values)}</PaywallSection>
          )}

          {error && step.bodyType !== 'field' && step.bodyType !== 'checkbox' && (
            <p className="mt-2 text-center text-xs text-[var(--red-450)]">{error}</p>
          )}
        </div>

        {/* Fixed-position footer — this block's height never changes between
            steps. The skip row always occupies its slot; when a step isn't
            skippable it's `invisible` (keeps the space) rather than removed,
            so Continue sits at the exact same y on every card in every
            stack. */}
        <div className="relative mb-2 text-center" aria-hidden={!step.skippable}>
          <Button
            variant="skip"
            onClick={handleSkip}
            disabled={submitting}
            className={step.skippable ? '' : 'invisible'}
            tabIndex={step.skippable ? 0 : -1}
          >
            {step.skipLabel || 'Skip for now'}
          </Button>
        </div>

        <Button
          type="button"
          variant="primary"
          fullWidth
          loading={submitting}
          disabled={continueDisabled}
          onClick={handleContinue}
        >
          {step.continueLabel || 'Next'}
        </Button>
      </Card>

      <style>{`
        @keyframes onboarding-card-blob-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }
        .onboarding-card-blob {
          animation: onboarding-card-blob-float 5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .onboarding-card-blob { animation: none; }
        }
      `}</style>
    </div>
  );
}