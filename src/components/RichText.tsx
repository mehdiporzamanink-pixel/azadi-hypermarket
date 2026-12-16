import type { ReactNode } from 'react';

const inline = (s: string): ReactNode[] =>
  s.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https?:\/\/|\/)[^)\s]+\))/g).map((x, i) => {
    if (x.startsWith('**')) return <strong key={i}>{x.slice(2, -2)}</strong>;
    const l = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x);
    return l ? <a key={i} href={l[2]}>{l[1]}</a> : x;
  });

type Block = { kind: 'h' | 'ul' | 'p'; lines: string[] };
/** هر خط خودش می‌گوید تیتر است یا لیست؛ لازم نیست دور لیست خط خالی باشد */
function blocks(text: string): Block[] {
  const out: Block[] = [];
  let open: Block | null = null;
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const l = raw.trim();
    if (!l) { open = null; continue; }
    const li = /^[-•*] +(.*)/.exec(l);
    const h = /^#{1,3} +(.*)/.exec(l);
    const kind = h ? 'h' : li ? 'ul' : 'p';
    if (!open || open.kind !== kind || kind === 'h') { open = { kind, lines: [] }; out.push(open); }
    open.lines.push(h?.[1] ?? li?.[1] ?? l);
  }
  return out;
}

/** متن ساده‌ی پنل: خط خالی یعنی پاراگراف، ‎##‎ تیتر، ‎-‎ لیست، ‎**پررنگ**‎ و ‎[متن](لینک)‎ */
export function RichText({ text }: { text: string }) {
  return (
    <div className="prose">
      {blocks(text).map(({ kind, lines }, i) =>
        kind === 'h' ? <h2 key={i}>{lines[0]}</h2>
        : kind === 'ul' ? <ul key={i}>{lines.map((l, k) => <li key={k}>{inline(l)}</li>)}</ul>
        : <p key={i}>{inline(lines.join('\n'))}</p>)}
    </div>
  );
}
