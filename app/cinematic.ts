import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function runStory(
  home: HTMLElement,
  render: (progress: number) => void,
) {
  gsap.registerPlugin(ScrollTrigger);
  const hero = home.querySelector<HTMLElement>("#hero")!;
  const layout = hero.querySelector<HTMLElement>(".hero-layout")!;
  const seat = hero.querySelector<HTMLElement>(".knot-seat")!;
  const knot = seat.querySelector<HTMLElement>(".dna-knot")!;
  const about = home.nextElementSibling as HTMLElement;
  const dock = about.querySelector<HTMLElement>(".eyebrow")!;
  const echo = hero.querySelector<HTMLElement>(".echo")!;
  const smooth = gsap.parseEase("power2.inOut");
  let overflow = 0,
    originX = 0,
    originY = 0,
    centerX = 0,
    centerY = 0,
    endX = 0,
    endY = 0,
    peak = 1,
    small = 1;

  // All measurements are taken on stationary parents, never the animated mesh.
  function measure() {
    const h = echo.offsetHeight;
    overflow = Math.max(0, hero.offsetHeight - h);
    home.style.setProperty("--hold", -overflow + "px");
    const box = hero.getBoundingClientRect(),
      from = seat.getBoundingClientRect();
    const to = dock.getBoundingClientRect();
    const bar = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--bar"),
    );
    originX = from.left - box.left + from.width * 0.55;
    originY = from.top - box.top + from.height * 0.4;
    centerX = box.width / 2;
    centerY = overflow + (h + bar) / 2 - h * 0.035;
    endX = to.right - box.left - to.height * 0.75;
    endY =
      overflow +
      bar +
      to.top -
      about.getBoundingClientRect().top +
      to.height / 2;
    peak = Math.min(box.width * 0.94, h * 0.71, 800) / knot.offsetWidth;
    small = (to.height * 1.45) / knot.offsetWidth;
  }
  measure();
  const ctx = gsap.context(() => {
    const tl = gsap
      .timeline({ paused: true, defaults: { ease: "power2.inOut" } })
      .to({}, { duration: 1 }, 0)
      .to(".hero-foot", { y: 35, autoAlpha: 0, duration: 0.12 }, 0)
      .to(
        ".headline .eyebrow,.hero-copy,.hero-actions",
        { xPercent: -24, autoAlpha: 0, duration: 0.22, stagger: 0.025 },
        0.03,
      )
      .to(
        ".wordmark",
        {
          xPercent: -94,
          rotationY: 55,
          transformPerspective: 950,
          scale: 1.28,
          autoAlpha: 0,
          stagger: 0.04,
          duration: 0.34,
        },
        0.02,
      )
      .to(
        ".arcade",
        {
          xPercent: 88,
          yPercent: -16,
          rotationY: -45,
          rotationZ: 10,
          rotationX: 12,
          transformPerspective: 1200,
          scale: 0.58,
          autoAlpha: 0,
          duration: 0.36,
        },
        0.04,
      )
      .to(".orbit-field", { autoAlpha: 0, duration: 0.23 }, 0.16)
      .fromTo(
        ".iris",
        { clipPath: "circle(0% at 50% 52%)" },
        {
          clipPath: "circle(78% at 50% 52%)",
          duration: 0.33,
          ease: "power2.in",
        },
        0.16,
      )
      .fromTo(
        ".echo",
        { opacity: 0, scale: 0.42, rotation: -12 },
        { opacity: 1, scale: 1, rotation: 0, duration: 0.24 },
        0.28,
      )
      .to(".echo", { scale: 1.34, opacity: 0, duration: 0.22 }, 0.56)
      .fromTo(
        ".scene-title",
        { opacity: 0, yPercent: 40 },
        { opacity: 1, yPercent: 0, duration: 0.12 },
        0.37,
      )
      .to(".scene-title", { opacity: 0, yPercent: -40, duration: 0.09 }, 0.56)
      .fromTo(
        ".iris .threads",
        { yPercent: 32, skewY: 18, scaleY: 0.52 },
        {
          yPercent: -12,
          skewY: -10,
          scaleY: 1.23,
          duration: 0.68,
          ease: "none",
        },
        0.32,
      )
      .from(
        about.querySelectorAll(".section-copy h2,.section-copy p"),
        { y: 72, opacity: 0, duration: 0.24, stagger: 0.05 },
        0.65,
      );
    const cards = about.querySelectorAll(".profile-row");
    if (cards.length)
      tl.from(
        cards,
        {
          xPercent: 18,
          rotationY: -32,
          transformPerspective: 850,
          opacity: 0,
          stagger: { amount: 0.12 },
          duration: 0.22,
        },
        0.66,
      );
    function position(p: number) {
      const rise = smooth(gsap.utils.clamp(0, 1, (p - 0.03) / 0.43));
      const settle = smooth(gsap.utils.clamp(0, 1, (p - 0.56) / 0.43));
      const morph = smooth(gsap.utils.clamp(0, 1, (p - 0.23) / 0.33));
      const x = (centerX - originX) * rise + (endX - centerX) * settle;
      const y = (centerY - originY) * rise + (endY - centerY) * settle;
      const scale = 1 + (peak - 1) * rise + (small - peak) * settle;
      knot.style.transform =
        "translate3d(" + x + "px," + y + "px,0) scale(" + scale + ")";
      home.style.setProperty("--travel", p.toFixed(4));
      knot.style.setProperty("--morph", morph.toFixed(4));
      knot.toggleAttribute("data-morphing", p > 0.08);
      const covered = p > 0.26;
      if (layout.inert !== covered) layout.inert = covered;
      render(p);
    }
    ScrollTrigger.create({
      trigger: home,
      start: () => "top+=" + overflow + " top",
      end: "bottom bottom",
      animation: tl,
      scrub: true,
      onRefreshInit: measure,
      onRefresh: (self) => position(self.progress),
      onUpdate: (self) => position(self.progress),
    });
  }, home);
  // Font loading, wrapped headings and dynamic arcade controls can move both anchors.
  const sizing = new ResizeObserver(() => ScrollTrigger.refresh(true));
  sizing.observe(layout);
  sizing.observe(about);
  return () => {
    sizing.disconnect();
    ctx.revert();
    layout.inert = false;
    home.style.removeProperty("--hold");
    home.style.removeProperty("--travel");
    knot.style.removeProperty("transform");
    knot.style.removeProperty("--morph");
    knot.removeAttribute("data-morphing");
    render(0);
  };
}

export { gsap, ScrollTrigger };
