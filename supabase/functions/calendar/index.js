// Daybook calendar feed.
// Serves the reminders you planned on the Day Planner (the ones with a date and a time) as an
// iCalendar feed that Apple Calendar, Google Calendar or Outlook can subscribe to.
// The link carries a long secret token instead of a login, because calendar apps can't sign in.
import { createClient } from 'npm:@supabase/supabase-js@2';

type Task = { id: string; title?: string; notes?: string; listId?: string; due?: string | null;
              time?: string | null; duration?: number | null; done?: boolean };
type List = { id: string; name?: string };

const pad = (n: number) => String(n).padStart(2, '0');
const escText = (s: unknown) => String(s ?? '')
  .replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// "Floating" local time (no time zone): 9:00 in Daybook shows as 9:00 in your calendar wherever you are.
const floating = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`;

// Lines longer than 75 bytes must be folded (RFC 5545 §3.1).
function fold(line: string): string {
  const enc = new TextEncoder(), out: string[] = [];
  let cur = '', bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > 75) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; }
    else { cur += ch; bytes += b; }
  }
  out.push(cur);
  return out.join('\r\n');
}

export function buildICS(tasks: Task[], lists: List[], now = new Date()): string {
  const listName: Record<string, string> = {};
  for (const l of lists) listName[l.id] = l.name || '';
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const oldest = new Date(now.getTime() - 60 * 864e5).toISOString().slice(0, 10);   // last 60 days onward
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daybook//Day Planner//EN', 'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH', 'X-WR-CALNAME:Daybook', 'REFRESH-INTERVAL;VALUE=DURATION:PT15M', 'X-PUBLISHED-TTL:PT15M'];
  for (const t of tasks) {
    if (!t.due || !t.time || !/^\d{4}-\d{2}-\d{2}$/.test(t.due) || !/^\d{2}:\d{2}$/.test(t.time) || t.due < oldest) continue;
    const [y, mo, d] = t.due.split('-').map(Number), [h, mi] = t.time.split(':').map(Number);
    const start = new Date(Date.UTC(y, mo - 1, d, h, mi));
    const end = new Date(start.getTime() + (Number(t.duration) || 30) * 60000);
    const list = t.listId ? listName[t.listId] : '';
    lines.push('BEGIN:VEVENT', `UID:${t.id}@daybook`, `DTSTAMP:${stamp}`,
      `DTSTART:${floating(start)}`, `DTEND:${floating(end)}`,
      `SUMMARY:${escText((t.done ? '✓ ' : '') + (t.title || 'Untitled'))}`);
    const desc = [list && `List: ${list}`, t.notes].filter(Boolean).join('\n');
    if (desc) lines.push(`DESCRIPTION:${escText(desc)}`);
    if (list) lines.push(`CATEGORIES:${escText(list)}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

Deno.serve(async (req: Request) => {
  const token = new URL(req.url).searchParams.get('token') ?? '';
  if (!/^[A-Za-z0-9]{32,128}$/.test(token)) return new Response('Not found', { status: 404 });

  // The service key is provided to Edge Functions automatically; it never leaves Supabase.
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } });

  const { data: feed, error: feedErr } = await db.from('feeds').select('user_id').eq('token', token).maybeSingle();
  if (feedErr) return new Response('Error', { status: 500 });
  if (!feed) return new Response('Not found', { status: 404 });

  const rows: { kind: string; data: Task & List }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('items').select('kind,data')
      .eq('user_id', feed.user_id).eq('deleted', false).in('kind', ['task', 'list'])
      .order('id').range(from, from + 999);
    if (error) return new Response('Error', { status: 500 });
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const ics = buildICS(rows.filter(r => r.kind === 'task').map(r => r.data),
                       rows.filter(r => r.kind === 'list').map(r => r.data));
  return new Response(ics, {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-cache',
               'Content-Disposition': 'inline; filename="daybook.ics"' },
  });
});
