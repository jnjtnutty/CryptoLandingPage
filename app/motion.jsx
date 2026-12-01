"use client";
import { useEffect } from "react";
import { track } from "./signup";

export function Enhance() {
  useEffect(() => {
    const root = document.documentElement,
      tour = document.querySelector(".tour"),
      device = tour.querySelector(".device");
    const chapters = [...tour.querySelectorAll("article")],
      played = new Set(),
      timers = new Set();
    const desktop = matchMedia("(min-width:1024px)"),
      reduce = matchMedia("(prefers-reduced-motion:reduce)");
    let frame = 0,
      active = -1;
    function later(fn, delay) {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, delay);
      timers.add(id);
    }
    function activate(i, phone) {
      const screen = phone.querySelector('[data-step="' + i + '"]');
      if (played.has(i)) return;
      played.add(i);
      track("tour_step_view", "hero", { step: i + 1 });
      if (reduce.matches) return;
      screen.classList.add("playing");
      chapters[i].classList.add("entered");
      if (i === 0) {
        const balance = screen.querySelector("[data-balance]");
        const duration = desktop.matches ? 900 : 600;
        for (let n = 0; n <= 16; n++)
          later(
            () => {
              balance.textContent = (
                4400 +
                412.4 * (1 - (1 - n / 16) ** 2)
              ).toLocaleString("en-US", { style: "currency", currency: "USD" });
            },
            (n * duration) / 16,
          );
      }
      if (i === 1) {
        const address = phone.querySelector("[data-address]"),
          value = address.textContent;
        const spacing = desktop.matches ? 60 : 40;
        for (let n = 0; n <= 18; n++)
          later(
            () => {
              if (
                phone.classList.contains("pinned-phone") &&
                device.dataset.active !== "1"
              ) {
                address.textContent = value;
                return;
              }
              let index = 0;
              address.textContent =
                value.slice(0, 2) +
                [...value.slice(2)]
                  .map((char) =>
                    char === "…"
                      ? char
                      : index++ < n / 2
                        ? char
                        : "0123456789abcdef"[Math.floor(Math.random() * 16)],
                  )
                  .join("");
            },
            250 + (n * spacing) / 2,
          );
      }
      if (i === 2) device.classList.add("travel");
    }
    const preloader = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          for (const name of ["review", "sent"]) {
            const image = new Image();
            image.src = "/images/screen-" + name + "-shell.webp";
          }
          preloader.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    preloader.observe(tour);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (e.target.matches(".closing,.connector"))
            e.target.classList.add("entered");
          else if (!desktop.matches)
            activate(chapters.indexOf(e.target.closest("article")), e.target);
        }
      },
      { threshold: 0.4 },
    );
    chapters.forEach((el) => io.observe(el.querySelector(".phone")));
    document
      .querySelectorAll(".connector,.closing")
      .forEach((el) => io.observe(el));
    function render() {
      frame = 0;
      root.classList.toggle("scrolled", scrollY > 80);
      if (!desktop.matches) return;
      const bounds = tour.getBoundingClientRect(),
        height = innerHeight;
      const i = Math.max(
        0,
        Math.min(2, Math.floor((-bounds.top + height * 0.5) / height)),
      );
      if (active !== i) {
        active = i;
        device.dataset.active = i;
        chapters.forEach((el, j) => el.classList.toggle("active", j === i));
        device
          .querySelectorAll(".screen")
          .forEach((el, j) => el.setAttribute("aria-hidden", j !== i));
        device
          .querySelector(".phone")
          .setAttribute(
            "aria-label",
            chapters[i].querySelector(".phone").getAttribute("aria-label"),
          );
      }
      const progress = reduce.matches
        ? i / 2
        : Math.max(0, Math.min(1, -bounds.top / (bounds.height - height)));
      device.style.setProperty("--progress", progress);
      if (!reduce.matches && scrollY < height * 2)
        document.querySelector(".stage .grid").style.transform =
          "translateY(" + -scrollY * 0.08 + "px)";
      if (bounds.top <= height * 0.5 && bounds.bottom > height * 0.5)
        activate(i, device.querySelector(".phone"));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    root.classList.add("enhanced");
    window.velaReady = true;
    render();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      preloader.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      root.classList.remove("enhanced");
      window.velaReady = false;
    };
  }, []);
  return null;
}
