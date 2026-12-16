'use client';
import { useState } from 'react';
import { CATEGORIES, SUBS } from '../../lib/classify';
import { toLatinDigits, toman } from '../../lib/text';

/** عدد با رقم فارسی یا لاتین؛ سه‌رقم سه‌رقم جدا نشان داده می‌شود */
export function Num({ label, value, onChange, unit }: { label: string; value: number; onChange: (n: number) => void; unit?: string }) {
  return (
    <label>{label}
      <span className="adm-num">
        <input inputMode="numeric" value={toman(value)} onChange={(e) => onChange(Number(toLatinDigits(e.target.value).replace(/\D/g, '').slice(0, 12)) || 0)} />
        {unit && <i>{unit}</i>}
      </span>
    </label>
  );
}

export function SubSelect({ value, onChange, label = 'قفسه' }: { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <label>{label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {CATEGORIES.map((c) => (
          <optgroup key={c.id} label={c.name}>{SUBS.filter((s) => s.category === c.id).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>
        ))}
      </select>
    </label>
  );
}

/** لیست بلند، تکه‌تکه */
export function useMore(step: number) {
  const [n, setN] = useState(step);
  return { n, reset: () => setN(step), more: () => setN((x) => x + step) };
}
