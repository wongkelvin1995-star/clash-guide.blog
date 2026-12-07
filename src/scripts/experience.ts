// 全站交互增强（无第三方依赖）。所有正文都在 HTML 里，本脚本只做渐进增强：关掉 JS 内容与功能链接照常可用。
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

/* 滚动渐进展示：只处理首屏以下的模块，首屏内容从不隐藏（不影响 LCP / CLS） */
function reveal() {
  if (reduce.matches || !('IntersectionObserver' in window)) return;
  const main = document.getElementById('main');
  if (!main) return;
  const targets = $$(':scope > section:not(.hero):not(.grid), :scope > .note, :scope > .section-head, :scope > .card:not(.prose), :scope > .table-wrap, :scope > .grid > *, :scope > details', main);
  const limit = innerHeight * 0.95;
  const below = targets.filter((el) => el.getBoundingClientRect().top > limit);
  if (!below.length) return;
  const done = (el: Element) => setTimeout(() => el.classList.remove('rv', 'rv-in'), 700);
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      el.style.setProperty('--rv-delay', `${Math.min(i++, 3) * 50}ms`);
      el.classList.add('rv-in');
      io.unobserve(el);
      done(el);
    }
    // 观察区域向上无限外扩：被快速滚动或锚点跳转越过的模块也算进入，避免永远停在隐藏态
  }, { rootMargin: '1000000px 0px -4% 0px' });
  below.forEach((el) => { el.classList.add('rv'); io.observe(el); });
}

/* 导航、阅读进度、回到顶部：共用一个 rAF 节流的滚动监听，无定时轮询 */
function scrollUi() {
  const header = document.querySelector<HTMLElement>('.header');
  const nav = document.getElementById('nav');
  const reading = document.querySelector<HTMLElement>('[data-reading]');
  let bar: HTMLElement | null = null;
  if (reading) {
    bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.append(bar);
  }
  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'to-top';
  top.setAttribute('aria-label', '回到顶部');
  top.textContent = '↑';
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' }));
  document.body.append(top);

  const compact = matchMedia('(max-width: 1180px)');
  let last = scrollY, queued = false;
  const update = () => {
    queued = false;
    const y = scrollY, down = y > last + 4, up = y < last - 4;
    header?.classList.toggle('scrolled', y > 8);
    if (header) {
      const keep = !compact.matches || y < 160 || nav?.classList.contains('open') || header.contains(document.activeElement);
      if (keep || up) header.classList.remove('tucked');
      else if (down) header.classList.add('tucked');
    }
    if (reading && bar) {
      const r = reading.getBoundingClientRect();
      const span = r.height - innerHeight * 0.6;
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -r.top / Math.max(1, span)))})`;
    }
    if (y < 900 || down) top.classList.remove('show');
    else if (up) top.classList.add('show');
    if (down || up) last = y;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* 目录高亮 */
function tocSpy() {
  const links = $$<HTMLAnchorElement>('.toc a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map<Element, HTMLAnchorElement>();
  links.forEach((a) => {
    const t = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (t) map.set(t, a);
  });
  const heads = [...map.keys()];
  const mark = () => {
    let current = heads[0];
    for (const h of heads) if (h.getBoundingClientRect().top < 140) current = h;
    links.forEach((a) => a.removeAttribute('aria-current'));
    map.get(current)?.setAttribute('aria-current', 'true');
  };
  const io = new IntersectionObserver(mark, { rootMargin: '-90px 0px -60% 0px', threshold: [0, 1] });
  heads.forEach((h) => io.observe(h));
  mark();
}

/* 复制：优惠码与代码块 */
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.append(t); t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  }
}
function copyButtons() {
  for (const pre of $$('.prose pre')) {
    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.before(wrap);
    wrap.append(pre);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'copy code-copy'; b.textContent = '复制代码';
    b.dataset.copy = pre.textContent ?? '';
    b.setAttribute('data-pagefind-ignore', '');
    wrap.append(b);
  }
  document.addEventListener('click', async (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-copy]');
    if (!b) return;
    const label = b.dataset.label ?? (b.dataset.label = b.textContent ?? '复制');
    b.textContent = (await copy(b.dataset.copy!)) ? '已复制' : '请手动复制';
    b.classList.add('done');
    setTimeout(() => { b.textContent = label; b.classList.remove('done'); }, 1600);
  });
}

/* 键盘：“/” 打开搜索，Esc 收起下拉菜单 */
function keys() {
  addEventListener('keydown', (e) => {
    const el = document.activeElement as HTMLElement | null;
    if (e.key === 'Escape' && el?.closest('.nav')) el.blur();
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || el?.matches('input:not([type=radio]):not([type=checkbox]),textarea,select,[contenteditable]')) return;
    e.preventDefault();
    const q = document.getElementById('q') as HTMLInputElement | null;
    if (q && location.pathname === '/search/') q.focus();
    else location.href = '/search/';
  });
}

reveal();
scrollUi();
tocSpy();
copyButtons();
keys();
