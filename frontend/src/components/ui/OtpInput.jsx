import { useRef } from 'react';

// Auth Redesign Batch F0 (02-universal-design-system.md §8 — "OTP input").
// 6 separate boxes, numeric keypad, auto-advances per digit, auto-submits
// on the 6th digit, supports pasting a full code. Kept as its own component
// rather than an Input.jsx variant since its interaction model (per-box
// refs, keyboard nav, paste-splitting) doesn't fit the single-field shell
// the rest of Input.jsx shares.
export default function OtpInput({ length = 6, value = '', onChange, onComplete, error, disabled }) {
  const refs = useRef([]);
  const digits = value.split('').concat(Array(length).fill('')).slice(0, length);

  const setDigit = (index, digit) => {
    const next = [...digits];
    next[index] = digit;
    const joined = next.join('');
    onChange?.(joined);
    if (digit && index < length - 1) refs.current[index + 1]?.focus();
    if (joined.length === length && !joined.includes('')) onComplete?.(joined);
  };

  const handleChange = (index, e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) return setDigit(index, '');
    // A paste into one box can carry the whole code — split it across boxes.
    if (raw.length > 1) {
      const pasted = raw.slice(0, length).split('');
      const joined = pasted.join('').padEnd(length, '');
      onChange?.(joined);
      const lastIndex = Math.min(pasted.length, length) - 1;
      refs.current[lastIndex]?.focus();
      if (pasted.length === length) onComplete?.(pasted.join(''));
      return;
    }
    setDigit(index, raw.slice(-1));
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between gap-2" role="group" aria-label="One-time passcode">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (refs.current[index] = el)}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={length}
            value={digit}
            disabled={disabled}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            aria-label={`Digit ${index + 1}`}
            className={`h-[var(--h-control-lg)] w-full max-w-[48px] rounded-[var(--radius-default)] bg-[var(--surface-3)]
              text-center text-lg font-medium text-[var(--text-primary)] [box-shadow:var(--shadow-field)]
              transition-shadow duration-[var(--duration-fast)] focus:outline-none focus:[box-shadow:var(--shadow-focus)]
              disabled:opacity-50 ${error ? '[box-shadow:var(--shadow-field-invalid)]' : ''}`}
          />
        ))}
      </div>
      {error && <p className="mt-1 text-xs text-[var(--red-450)]">{error}</p>}
    </div>
  );
}
