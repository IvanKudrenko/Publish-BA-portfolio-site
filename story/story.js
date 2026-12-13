(() => {
  const scene = document.querySelector(".story-experience");
  if (!scene || !CSS.supports("position", "sticky") || !CSS.supports("overflow", "clip") ||
      !("inert" in HTMLElement.prototype)) return;

  const hero = scene.querySelector(".hero");
  const story = scene.querySelector(".story-narrative");
  const start = scene.querySelector(".story-start");
  const wheel = scene.querySelector(".story-wheel");
  const dialFace = wheel.querySelector(".story-wheel-disc");
  const yearDisplay = wheel.querySelector(".story-wheel-year");
  const readingMode = scene.querySelector(".story-reading-mode");
  const chapters = [...scene.querySelectorAll(".story-chapter")];
  const chapterIds = chapters.map(chapter => chapter.id);
  const projects = document.getElementById("projects");
  const photos = chapters.map(chapter => [...chapter.querySelectorAll("img")]);
  const header = document.querySelector(".site-header");
  const mode = matchMedia("(min-width: 1051px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)");
  const navigation = performance.getEntriesByType("navigation")[0];
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => {
    const progress = clamp(value);
    return progress * progress * (3 - 2 * progress);
  };

  const periods = chapters.map(chapter => chapter.querySelector(".story-period").textContent.trim());
  const detentAngle = 24;
  const last = chapters.length - 1;
  const svgNS = "http://www.w3.org/2000/svg";
  const ticks = document.createElementNS(svgNS, "g");

  function makeDisc() {
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 400 400");
    for (let i = 0; i < 60; i++) {
      const tick = document.createElementNS(svgNS, "path");
      tick.setAttribute("d", i % 4 === 0 ? "M 384 200 H 398" : "M 392 200 H 398");
      tick.setAttribute("transform", "rotate(" + i * 6 + " 200 200)");
      tick.setAttribute("stroke", "currentColor");
      tick.setAttribute("stroke-opacity", i % 4 === 0 ? ".9" : ".42");
      tick.setAttribute("vector-effect", "non-scaling-stroke");
      ticks.append(tick);
    }
    svg.append(ticks);
    dialFace.append(svg);
  }

  makeDisc();

  const yearValue = document.createElement("span");
  yearValue.className = "story-wheel-value";
  yearDisplay.append(yearValue);
  let digitPair = "";
  let digitSlots = [];
  let numericLayout;

  function paintYear(position) {
    const from = Math.floor(position);
    const to = Math.min(last, from + 1);
    const mix = ease((position - from - .28) / .44);
    const a = mix >= 1 ? to : from;
    const b = mix <= 0 || mix >= 1 ? a : to;
    const first = periods[a];
    const second = periods[b];
    const numeric = /^\d{4}(?:–\d{2})?$/.test(first) && /^\d{4}(?:–\d{2})?$/.test(second);
    const key = a + ":" + b;

    if (digitPair !== key) {
      digitPair = key;
      if (numericLayout !== numeric) {
        numericLayout = numeric;
        digitSlots = Array.from({ length: numeric ? 7 : 1 }, (_, i) => {
          const slot = document.createElement("span");
          slot.className = numeric ? "story-wheel-slot" : "story-wheel-label";
          if (numeric && i === 4) slot.classList.add("is-dash");
          return slot;
        });
        yearValue.replaceChildren(...digitSlots);
      }
      yearValue.style.setProperty("--label-length", Math.max(first.length, second.length));
      digitSlots.forEach((slot, i) => {
        const front = numeric ? first[i] || "" : first;
        const back = numeric ? second[i] || "" : second;
        const glyphs = [...slot.children];
        function glyph(value) {
          const element = glyphs.find(node => node.textContent === value) || document.createElement("span");
          element.textContent = value;
          element.removeAttribute("style");
          return element;
        }

        slot.replaceChildren(...(front === back ? [glyph(front)] : [glyph(front), glyph(back)]));
      });
    }

    for (const slot of digitSlots) {
      if (slot.childElementCount === 1) continue;
      const [outgoing, incoming] = slot.children;
      outgoing.style.transform = "translateY(" + (-105 * mix) + "%)";
      outgoing.style.opacity = 1 - mix;
      incoming.style.transform = "translateY(" + (105 * (1 - mix)) + "%)";
      incoming.style.opacity = mix;
    }
  }

  let markers = [];
  let rendered = [];
  let active = -1;
  let intro = 0;
  let step = 0;
  let frame = 0;
  let enabled = false;
  let reading = false;

  let idleTimer = 0;
  let snapFrame = 0;
  let authoredScroll = null;
  let gesture = null;
  let settledChapter = null;
  let pointerHeld = false;
  let nativeSnap = false;
  const idleDelay = 110;
  const gestureGap = 180;
  const startDistance = () => Math.max(24, step * .075);
  const detent = chapter => chapter < 0 ? 0 : intro + chapter * step;
  const distanceIntoStory = () => -scene.getBoundingClientRect().top;
  const nearestChapter = distance => Math.max(0, Math.min(last, Math.round((distance - intro) / step)));

  function clearIdle() {
    window.clearTimeout(idleTimer);
    idleTimer = 0;
  }

  function stopSnap() {
    window.cancelAnimationFrame(snapFrame);
    snapFrame = 0;
  }

  function releaseInput() {
    clearIdle();
    stopSnap();
    gesture = null;
    settledChapter = null;
    authoredScroll = null;
    nativeSnap = false;
  }

  function scrollStoryTo(distance) {
    authoredScroll = Math.round(window.scrollY + distance - distanceIntoStory());
    window.scrollTo({ top: authoredScroll, behavior: "instant" });
    schedule();
  }

  function snapTo(chapter) {
    stopSnap();
    const from = distanceIntoStory();
    const target = detent(chapter);
    const gap = target - from;
    const finish = () => {
      snapFrame = 0;
      settledChapter = chapter;
      syncChapterHash(chapter < 0 ? "home" : chapterIds[chapter], true);
    };
    if (Math.abs(gap) <= 1) {
      if (gap) scrollStoryTo(target);
      finish();
      return;
    }
    const duration = Math.min(360, 180 + Math.abs(gap) * .46);
    const startTime = performance.now();
    function move(time) {
      const progress = clamp((time - startTime) / duration);
      scrollStoryTo(from + gap * (1 - (1 - progress) ** 3));
      if (progress < 1) snapFrame = requestAnimationFrame(move);
      else finish();
    }
    snapFrame = requestAnimationFrame(move);
  }

  function finishGesture() {
    clearIdle();
    if (!gesture || gesture.finishing) return;
    gesture.finishing = true;
    snapTo(gesture.target ?? gesture.origin);
  }

  function settleNative() {
    idleTimer = 0;
    if (pointerHeld) return;
    if (!enabled) {
      syncReadingHash();
      return;
    }
    const distance = distanceIntoStory();
    const chapter = nearestChapter(distance);
    const fragment = location.hash.slice(1);
    const shouldSnap = nativeSnap;
    nativeSnap = false;

    if (distance <= 1) {
      if (!fragment || fragment === "home" || fragment === "story" || fragment === "projects" || chapterIds.includes(fragment)) {
        syncChapterHash("home");
      }
    } else if (projects.getBoundingClientRect().top <= headerOffset() + 24) {
      syncChapterHash("projects");
    } else if (distance >= detent(last) - 1) {
      // The last chapter can stay pinned for part of the exit.
      syncChapterHash(chapterIds[last]);
    } else if (shouldSnap) {
      snapTo(distance < intro * .22 ? -1 : chapter);
    } else if (distance >= intro * .5) {
      syncChapterHash(chapter === 0 && fragment === "story" ? "story" : chapterIds[chapter]);
    }
  }

  function onScroll() {
    schedule();
    if (enabled && authoredScroll !== null && Math.abs(authoredScroll - window.scrollY) < 2) return;
    authoredScroll = null;
    if (enabled && (gesture || snapFrame)) {
      // A native movement can come from the scrollbar, keyboard or a link.
      stopSnap();
      gesture = null;
    }
    settledChapter = null;
    clearIdle();
    if (!pointerHeld) idleTimer = window.setTimeout(settleNative, idleDelay);
  }

  function wheelPixels(event) {
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return 0;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    return event.deltaY * unit;
  }

  function onWheel(event) {
    if (!enabled || pointerHeld || event.defaultPrevented || !event.cancelable) return;
    const delta = wheelPixels(event);
    if (!delta) return;

    const distance = distanceIntoStory();
    const direction = Math.sign(delta);
    const size = Math.abs(delta);
    const now = performance.now();
    const previous = gesture;
    const gap = previous ? now - previous.time : Infinity;
    const momentum = event.momentum === true;
    const reverse = previous && direction !== previous.direction;
    const resumed = event.momentum === false && previous?.momentum;
    const rising = previous && !reverse && previous.decaying && size > previous.size
      ? previous.rising + 1 : 0;
    // Wheel events do not reliably expose platform momentum. A renewed
    // acceleration after the decaying tail is evidence of a fresh swipe.
    const fresh = !previous || (!momentum && (resumed || gap >= gestureGap ||
      (gap >= idleDelay && size >= startDistance()) ||
      (reverse && size >= 8) || (rising >= 3 && size >= Math.max(12, previous.peak * .25))));

    if (fresh) {
      const crossing = previous?.target ?? null;
      let origin = settledChapter ?? nearestChapter(distance);
      if (crossing !== null && previous.finishing) origin = crossing;
      else if (crossing !== null && Math.abs(distance - detent(crossing)) < step * .33) origin = crossing;
      else if (previous && reverse) origin = crossing ?? previous.origin;

      const outsideDetents = distance < intro - 1 || distance > detent(last) + 1;
      const leaving = origin === last && direction > 0 && distance >= detent(last) - 1;
      if ((!previous && outsideDetents) || leaving || origin < 0) {
        releaseInput();
        // Preserve native entry, exit and momentum outside the detents.
        nativeSnap = distance < intro && direction > 0;
        return;
      }
      clearIdle();
      stopSnap();
      gesture = {
        origin, direction, movement: 0, position: distance, target: null,
        finishing: false, peak: size, size, time: now, decaying: false, rising: 0, momentum
      };
    }

    event.preventDefault();
    const current = gesture;
    current.time = now;
    current.momentum = momentum;
    current.rising = fresh ? 0 : rising;
    current.peak = Math.max(current.peak, size);
    current.decaying ||= size < current.peak * .65;
    current.size = size;
    if (current.finishing) return;

    // A small opposite sample is often hand jitter. Keep the accepted target
    // until there is a deliberate reversal or a fresh gesture.
    if (direction === current.direction) {
      current.movement += size;
      if (current.movement >= startDistance()) current.target = current.origin + direction;
      const limit = detent(current.origin + direction);
      const overshoot = Math.min(40, step * .085);
      current.position = direction > 0
        ? Math.min(current.position + delta, limit + overshoot)
        : Math.max(current.position + delta, Math.max(0, limit - overshoot));
      scrollStoryTo(current.position);
    }

    clearIdle();
    if (current.target !== null && (momentum || (current.decaying && size <= Math.min(8, current.peak * .22)))) {
      finishGesture();
    } else {
      idleTimer = window.setTimeout(finishGesture, idleDelay);
    }
  }

  function setActive(current) {
    if (active === current) return;
    active = current;
    chapters.forEach((chapter, i) => { chapter.inert = i !== current; });
  }

  function syncChapterHash(id, settled = false) {
    const fragment = location.hash.slice(1);
    const storyFragment = fragment === "" || fragment === "home" ||
      fragment === "story" || fragment === "projects" || chapterIds.includes(fragment);
    if ((settled || storyFragment) && id !== fragment) {
      history.replaceState(history.state, "", "#" + id);
    }
  }

  function syncReadingHash() {
    const fragment = location.hash.slice(1);
    if (fragment !== "projects" && !chapterIds.includes(fragment)) return;
    const line = Math.max(headerOffset() + 24, innerHeight * .25);
    const chapter = [...chapters].reverse().find(item => item.getBoundingClientRect().top <= line);
    if (chapter && story.getBoundingClientRect().bottom > line) syncChapterHash(chapter.id);
    else if (projects.getBoundingClientRect().top <= line) syncChapterHash("projects");
    else if (!chapter) syncChapterHash(story.getBoundingClientRect().top <= line ? "story" : "home");
  }

  function paintChapter(i, opacity, position, copyOpacity) {
    const chapter = chapters[i];
    chapter.style.setProperty("--chapter-visibility", "visible");
    chapter.style.setProperty("--chapter-copy", copyOpacity);
    chapter.style.setProperty("--chapter-photo", opacity);
    chapter.style.setProperty("--chapter-x", position * 24 + "px");
    chapter.style.setProperty("--chapter-y", position * 12 + "px");
    chapter.style.setProperty("--chapter-scale", 1 - Math.max(0, position) * .045);
  }

  function ready(i) {
    return photos[i].every(img => img.complete && img.naturalWidth > 0);
  }

  function paint() {
    frame = 0;
    if (!enabled) return;
    const distance = -scene.getBoundingClientRect().top;
    const position = Math.max(0, Math.min(chapters.length - 1, (distance - intro) / step));
    const current = Math.round(position);
    const handoff = clamp(distance / intro);
    const dial = ease((handoff - .28) / .70);
    const photoReady = ready(0);
    const photoExit = photoReady ? ease((handoff - .28) / .64) : ease((handoff - .66) / .34);
    scene.style.setProperty("--hero-copy-exit", ease(handoff / .63));
    scene.style.setProperty("--hero-photo-exit", photoExit);
    scene.style.setProperty("--dial-in", dial);
    // Scroll positions are rounded, but a resting dial needs an exact angle.
    const dialPosition = Math.abs(distance - detent(current)) <= 1 ? current : position;
    const angle = -dialPosition * detentAngle + (1 - dial) * 12;
    scene.style.setProperty("--dial-angle", angle + "deg");
    ticks.setAttribute("transform", "rotate(" + angle + " 200 200)");
    paintYear(position);

    hero.inert = handoff >= .67 && !hero.contains(document.activeElement);
    readingMode.inert = dial < .52 && document.activeElement !== readingMode;
    setActive(handoff < .5 ? -1 : current);

    const before = Math.floor(position);
    const after = Math.min(chapters.length - 1, before + 1);
    // Display one complete composition at a time.
    const mix = ease((position - before - .28) / .44);
    const next = [current];
    for (const i of rendered) {
      if (!next.includes(i)) chapters[i].style.removeProperty("--chapter-visibility");
    }
    rendered = next;
    if (handoff < 1) {
      paintChapter(0, photoReady ? ease((handoff - .33) / .59) : 0, 1 - handoff, ease((handoff - .5) / .4));
    } else {
      // One coherent scene at a time. The phone/object stays near the same
      // image axis while the outgoing plate gives way to the next one.
      const crossing = before !== after && mix > 0 && mix < 1;
      const offset = crossing ? (current === before ? -mix : 1 - mix) : 0;
      const strength = Math.abs(offset) * 2;
      const isArtifactHandoff = before === 1 && after === 2;
      paintChapter(current, 1 - strength * (isArtifactHandoff ? .52 : .70), offset, 1 - strength * .42);
    }
  }

  function schedule() {
    if (enabled && !frame) frame = requestAnimationFrame(paint);
  }

  function headerOffset() {
    const height = header?.getBoundingClientRect().height;
    // The fixed header is 66px on phones and 72px elsewhere. A transient
    // unstyled measurement during a direct fragment load can be much larger.
    return height > 0 && height < 128 ? height : (innerWidth <= 820 ? 66 : 72);
  }

  function measure() {
    const headerHeight = headerOffset();
    scene.style.setProperty("--story-header", headerHeight + "px");
    const viewport = window.innerHeight;
    const stageHeight = viewport - headerHeight;
    intro = Math.round(Math.min(480, stageHeight * .57));
    step = Math.round(Math.min(430, stageHeight * .56));
    scene.style.setProperty("--hero-height", hero.offsetHeight + "px");
    scene.style.setProperty("--stage-height", stageHeight + "px");
    scene.style.setProperty("--story-begin", headerHeight + 8 + intro + "px");
    scene.style.setProperty("--story-length", viewport + intro + step * (chapters.length - .45) + "px");
    markers.forEach((marker, i) => {
      marker.style.setProperty("--marker-offset", headerHeight + 8 + intro + step * i + "px");
    });
    schedule();
  }

  function configure() {
    releaseInput();
    const oldYear = active;
    const wasEnabled = enabled;
    const sceneBounds = scene.getBoundingClientRect();
    const inStory = sceneBounds.top < -160 && sceneBounds.bottom > window.innerHeight * .6;
    const chapterHash = chapterIds.includes(location.hash.slice(1));
    const anchor = document.getElementById(window.location.hash.slice(1));
    const staticAnchor = !wasEnabled && inStory
      ? [...chapters].reverse().find(chapter => chapter.getBoundingClientRect().top <= window.innerHeight * .42)
      : null;

    enabled = mode.matches && !reading;
    readingMode.hidden = !mode.matches;
    wheel.hidden = !enabled;
    if (enabled && !wasEnabled) {
      markers = chapters.map(chapter => {
        const marker = document.createElement("span");
        marker.id = chapter.id;
        marker.className = "story-marker";
        marker.setAttribute("aria-hidden", "true");
        chapter.removeAttribute("id");
        start.after(marker);
        return marker;
      });
      scene.classList.add("story-motion");
      // Derivatives are small enough to load before any direct anchor jump.
      photos.flat().forEach(img => { img.loading = "eager"; });
    } else if (!enabled && wasEnabled) {
      scene.classList.remove("story-motion");
      markers.forEach((marker, i) => {
        chapters[i].id = marker.id;
        marker.remove();
        chapters[i].removeAttribute("style");
        chapters[i].inert = false;
      });
      markers = [];
      rendered = [];
      active = -1;
      hero.inert = false;
      readingMode.inert = false;
    }

    if (enabled) measure();
    else scene.style.removeProperty("--story-header");
    if (wasEnabled && !enabled && oldYear >= 0 && inStory && !reading) {
      chapters[oldYear].scrollIntoView();
    } else if (!wasEnabled && enabled && staticAnchor) {
      markers[chapters.indexOf(staticAnchor)].scrollIntoView();
    } else if (wasEnabled && enabled && oldYear >= 0 && inStory) {
      markers[oldYear].scrollIntoView();
    } else if (enabled && !wasEnabled && navigation?.type !== "back_forward" &&
               (chapterHash || anchor === start)) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }

  readingMode.addEventListener("click", () => {
    reading = !reading;
    readingMode.textContent = reading ? "Show Time Wheel" : "Read all chapters";
    const currentId = chapterIds[active];
    const requestedId = location.hash.slice(1);
    configure();
    if (reading && currentId) {
      const chapter = document.getElementById(currentId);
      const title = chapter.querySelector("h3");
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
      chapter.scrollIntoView();
    } else {
      const target = chapterIds.includes(requestedId) ? document.getElementById(requestedId) : start;
      target.scrollIntoView();
      readingMode.focus({ preventScroll: true });
    }
  });

  let restoringHistory = false;
  window.addEventListener("popstate", () => {
    restoringHistory = true;
    requestAnimationFrame(() => { restoringHistory = false; });
  });
  window.addEventListener("hashchange", () => {
    releaseInput();
    const chapter = chapterIds.indexOf(location.hash.slice(1));
    if (enabled && chapter >= 0) {
      settledChapter = chapter;
      // History can save an in-flight scroll position just before a link click.
      // A chapter entry restores its detent even if the saved pixels differ.
      if (restoringHistory) scrollStoryTo(detent(chapter));
    }
    restoringHistory = false;
    schedule();
  });
  scene.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("pointerdown", () => {
    pointerHeld = true;
    releaseInput();
  }, { passive: true });
  for (const event of ["pointerup", "pointercancel", "blur"]) {
    window.addEventListener(event, () => {
      if (!pointerHeld) return;
      pointerHeld = false;
      idleTimer = window.setTimeout(settleNative, idleDelay);
    }, { passive: true });
  }
  window.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === "Escape" && snapFrame) {
      releaseInput();
      idleTimer = window.setTimeout(settleNative, idleDelay);
    }
    if (!/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(event.key) ||
        event.target.closest("button, summary, select, input, textarea, [contenteditable]")) return;
    releaseInput();
    nativeSnap = enabled && event.key !== "Home" && event.key !== "End";
  });

  scene.addEventListener("focusout", schedule);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", configure);
  mode.addEventListener("change", configure);
  photos.flat().forEach(img => img.addEventListener("load", schedule));
  const initialHash = location.hash;
  let initialNavigationInterrupted = false;
  window.addEventListener("pointerdown", () => { initialNavigationInterrupted = true; }, { once: true });
  window.addEventListener("wheel", () => { initialNavigationInterrupted = true; }, { once: true, passive: true });
  window.addEventListener("keydown", () => { initialNavigationInterrupted = true; }, { once: true });
  configure();
  // A fragment can be positioned before deferred scripts establish sticky geometry.
  // Reapply a direct chapter/section destination once all intrinsic layout is known.
  function positionInitialFragment() {
    if (navigation?.type === "back_forward" || initialNavigationInterrupted || location.hash !== initialHash) return;
    const target = document.getElementById(initialHash.slice(1));
    if (!target || target === scene) return;
    const top = target.getBoundingClientRect().top;
    const offset = headerOffset();
    if (top < offset - 1 || top > offset + 24) target.scrollIntoView();
    schedule();
  }
  window.addEventListener("load", () => {
    requestAnimationFrame(() => {
      if (enabled) measure();
      requestAnimationFrame(positionInitialFragment);
    });
  }, { once: true });
})();
