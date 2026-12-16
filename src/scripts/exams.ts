/**
 * Exam dates are checked in the browser, so a static build never shows a stale
 * "next exam" or countdown. An exam stays listed until the end of its day.
 *
 *   [data-next-exam='[{title,date}]']  shows the first exam that is not over
 *   [data-exam="date"]                 hidden once that exam is over
 *   [data-countdown="date"]            live "in 12 days" text
 */

interface ExamRef {
  title: string;
  date: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = 86_400_000;

/** "2027-02-10" or "2027-02-10T10:00", read as the viewer's local time. */
function parse(date: string) {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  const [hh, mm] = date.length > 10 ? date.slice(11).split(':').map(Number) : [0, 0];
  const day = new Date(y, m - 1, d);
  return {
    day,
    start: new Date(y, m - 1, d, hh, mm),
    end: new Date(y, m - 1, d + 1),
    hasTime: date.length > 10,
  };
}

const isOver = (date: string, now = new Date()) => parse(date).end <= now;

function daysUntil(date: string, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((parse(date).day.getTime() - today.getTime()) / DAY);
}

/** Short relative text: "Today", "Tomorrow", "in 12 days", "in 3 h 20 min". */
function relative(date: string, now = new Date()): string {
  const days = daysUntil(date, now);
  const { start, hasTime } = parse(date);
  if (days === 0) {
    const minutes = Math.round((start.getTime() - now.getTime()) / 60_000);
    if (hasTime && minutes > 0) {
      const h = Math.floor(minutes / 60);
      return h ? `in ${h} h ${minutes % 60} min` : `in ${minutes} min`;
    }
    return 'Today';
  }
  if (days === 1) return 'Tomorrow';
  return `in ${days} days`;
}

function shortDate(date: string) {
  const { day } = parse(date);
  return `${day.getDate()} ${MONTHS[day.getMonth()]}`;
}

function update() {
  const now = new Date();

  document.querySelectorAll<HTMLElement>('[data-next-exam]').forEach((el) => {
    const exams: ExamRef[] = JSON.parse(el.dataset.nextExam || '[]');
    const next = exams.find((e) => !isOver(e.date, now));
    el.hidden = !next;
    if (!next) return;
    const title = el.querySelector('[data-title]');
    const when = el.querySelector('[data-when]');
    if (title) title.textContent = next.title;
    if (when) when.textContent = `${shortDate(next.date)} · ${relative(next.date, now)}`;
  });

  document.querySelectorAll<HTMLElement>('[data-exam]').forEach((el) => {
    el.hidden = isOver(el.dataset.exam!, now);
  });

  document.querySelectorAll<HTMLElement>('[data-exam-list]').forEach((list) => {
    const visible = list.querySelectorAll('[data-exam]:not([hidden])').length;
    const empty = list.parentElement?.querySelector<HTMLElement>('[data-exam-empty]');
    if (empty) empty.hidden = visible > 0;
  });

  document.querySelectorAll<HTMLElement>('[data-countdown]').forEach((el) => {
    const date = el.dataset.countdown!;
    const days = daysUntil(date, now);
    const big = el.querySelector('[data-big]');
    const small = el.querySelector('[data-small]');
    if (!big || !small) return;
    big.classList.toggle('word', days < 2);
    if (days >= 2) {
      big.textContent = String(days);
      small.textContent = 'days left';
    } else {
      big.textContent = days === 1 ? 'Tomorrow' : 'Today';
      small.textContent = days === 0 && parse(date).hasTime ? relative(date, now) : '';
    }
  });
}

let timer: number | undefined;

document.addEventListener('astro:page-load', () => {
  update();
  clearInterval(timer);
  timer = window.setInterval(update, 30_000);
});
document.addEventListener('astro:before-swap', () => clearInterval(timer));
