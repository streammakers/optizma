// Keep links visible without JavaScript and collapse them on small screens when enhanced.
function setupMobileMenu(nav) {
  const toggle = nav.querySelector('[data-nav-toggle]');
  const links = document.getElementById(toggle.getAttribute('aria-controls'));
  const desktop = window.matchMedia('(min-width: 65rem)'); // Matches the navbar breakpoint in style.css.

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
    links.hidden = !desktop.matches && !expanded;
  }

  function resetMenu() {
    toggle.hidden = desktop.matches;
    if (!desktop.matches && links.contains(document.activeElement)) toggle.focus();
    setExpanded(false);
  }

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'false';
    setExpanded(expanded);
    if (expanded) toggle.focus();
  });
  links.addEventListener('click', (event) => {
    if (!desktop.matches && event.target.closest('a')) setExpanded(false);
  });
  nav.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    setExpanded(false);
    toggle.focus();
  });
  desktop.addEventListener('change', resetMenu);
  resetMenu();
}

document.querySelectorAll('[data-mobile-nav]').forEach(setupMobileMenu);

// Keep the practice links below the header, including when the mobile menu expands.
const practiceRail = document.querySelector('[data-practice-rail]');
const wideMotion = window.matchMedia('(min-width: 64rem) and (min-height: 47rem) and (prefers-reduced-motion: no-preference)');
if (practiceRail) {
  const home = document.body;
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('[data-atlas-hero]');
  const networkScene = document.querySelector('[data-decision-map]');
  const nextSteps = document.querySelector('.atlas-next-steps-lead');
  const marker = practiceRail.previousElementSibling;
  const reel = document.querySelector('[data-model-reel]');
  const stage = reel.querySelector('[data-reel-stage]');
  const reelWindow = reel.querySelector('[data-reel-window]');
  const track = reelWindow.firstElementChild;
  const reelPanels = Array.from(track.children);
  const modelViewports = reelPanels.map((panel) => panel.querySelector('[data-model-viewport]'));
  const lastReelPanel = reelPanels.length - 1;
  const reelSteps = reelPanels.length * 2 - 1;
  let headerHeight = 0;
  let reelTravel = 0;
  let reelDistance = 0;
  let reelPadding = 0;
  let reelTop = 0;
  let currentReelPanel = 0;
  let pending = false;

  function updateScrollScenes() {
    pending = false;
    const distanceToDock = marker.getBoundingClientRect().bottom - headerHeight;
    practiceRail.toggleAttribute('data-docked', distanceToDock <= 1);
    const network = networkScene.getBoundingClientRect();
    const readingLine = headerHeight + practiceRail.offsetHeight;
    const phase = network.top <= readingLine && network.bottom > readingLine
      ? 'network'
      : nextSteps.getBoundingClientRect().top <= readingLine ? 'next-steps' : '';
    if (practiceRail.dataset.railPhase !== phase) practiceRail.dataset.railPhase = phase;
    if (!wideMotion.matches) return;

    practiceRail.style.setProperty('--rail-progress', Math.max(0, Math.min(1, 1 - distanceToDock / 300)));
    const heroOffset = Math.max(0, Math.min(64, (headerHeight - hero.getBoundingClientRect().top) * 0.12));
    hero.style.setProperty('--mosaic-offset', `${heroOffset}px`);
    const passed = reelTop - reel.getBoundingClientRect().top - reelPadding;
    reel.toggleAttribute('data-reel-in-view', passed >= -window.innerHeight * 0.34 && passed <= reelDistance + window.innerHeight * 0.2);
    const progress = Math.max(0, Math.min(1, passed / reelDistance));
    const scene = progress * reelSteps;
    const step = Math.min(reelSteps - 1, Math.floor(scene));
    const panelIndex = Math.floor(step / 2);
    const movement = scene - step;
    // Scroll the notebook contents at each stop, then move the full reel sideways.
    const sliding = step % 2 === 1;
    const transition = sliding ? movement * movement * (3 - 2 * movement) : 0;
    const position = panelIndex + transition;
    reel.style.setProperty('--reel-offset', `${-reelTravel * position / lastReelPanel}px`);
    reel.style.setProperty('--reel-progress', progress);
    modelViewports.forEach((viewport, index) => {
      const inside = index < panelIndex || (index === panelIndex && sliding) ? 1 : index === panelIndex ? movement : 0;
      viewport.scrollTop = inside * (viewport.scrollHeight - viewport.clientHeight);
    });

    const nextPanel = Math.round(position);
    if (nextPanel !== currentReelPanel) {
      reelPanels[currentReelPanel].removeAttribute('data-reel-current');
      reelPanels[nextPanel].setAttribute('data-reel-current', '');
      currentReelPanel = nextPanel;
    }
  }

  function requestScrollUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateScrollScenes);
  }

  function measureScrollScenes() {
    headerHeight = header.getBoundingClientRect().height;
    home.style.setProperty('--atlas-header-height', `${headerHeight}px`);
    home.style.setProperty('--atlas-rail-height', `${practiceRail.getBoundingClientRect().height}px`);

    reel.toggleAttribute('data-scroll-reel', wideMotion.matches);
    if (wideMotion.matches) {
      reelTravel = Math.max(0, track.getBoundingClientRect().width - reelWindow.clientWidth);
      reelDistance = Math.max(window.innerHeight * 2.1, reelTravel * 1.55);
      reelPadding = parseFloat(getComputedStyle(reel).paddingTop);
      reelTop = parseFloat(getComputedStyle(stage).top);
      reel.style.setProperty('--reel-distance', `${reelDistance}px`);
    } else {
      practiceRail.style.removeProperty('--rail-progress');
      hero.style.removeProperty('--mosaic-offset');
      reel.style.removeProperty('--reel-distance');
      reel.style.removeProperty('--reel-offset');
      reel.style.removeProperty('--reel-progress');
      reel.removeAttribute('data-reel-in-view');
      modelViewports.forEach((viewport) => { viewport.scrollTop = 0; });
    }
    requestScrollUpdate();
  }

  const layoutObserver = new ResizeObserver(measureScrollScenes);
  [header, practiceRail, reelWindow, track].forEach((element) => layoutObserver.observe(element));
  wideMotion.addEventListener('change', measureScrollScenes);
  window.addEventListener('resize', measureScrollScenes);
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  measureScrollScenes();
}

// The minimum of x² + y² under x + y ≥ demand occurs at the equal split.
const allocationModel = document.querySelector('[data-allocation-model]');
if (allocationModel) {
  const control = allocationModel.querySelector('[data-allocation-control]');
  const demandInput = control.querySelector('[data-allocation-demand]');
  const demandLabel = control.querySelector('[data-allocation-demand-value]');
  const viewport = allocationModel.querySelector('[data-allocation-viewport]');
  const feasible = viewport.querySelector('[data-allocation-feasible]');
  const boundary = viewport.querySelector('[data-allocation-limit]');
  const contour = viewport.querySelector('[data-allocation-cost]');
  const guide = viewport.querySelector('[data-allocation-guide]');
  const point = allocationModel.querySelector('[data-allocation-point]');
  const result = allocationModel.querySelector('output');

  function updateAllocation() {
    const demand = demandInput.valueAsNumber;
    const unitsPerSite = demand / 2;
    const score = 2 * unitsPerSite ** 2;
    const pointY = 100 - unitsPerSite;
    const limitY = 100 - demand;
    const { x, y, width, height } = viewport;

    feasible.setAttribute('points', `0,0 100,0 100,100 ${demand},100 0,${limitY}`);
    boundary.setAttribute('d', `M0 ${limitY}L${demand} 100`);
    contour.setAttribute('r', Math.sqrt(score));
    guide.setAttribute('d', `M0 ${pointY}H${unitsPerSite}V100`);
    point.setAttribute('cx', x.baseVal.value + width.baseVal.value * unitsPerSite / 100);
    point.setAttribute('cy', y.baseVal.value + height.baseVal.value * pointY / 100);
    demandLabel.textContent = `${demand} units`;
    demandInput.setAttribute('aria-valuetext', `${demand} units`);
    result.value = `${demand} units → ${unitsPerSite} at each site · Cost score ${score.toLocaleString('en-US')}`;
  }

  demandInput.addEventListener('input', updateAllocation);
  window.addEventListener('pageshow', updateAllocation);
  updateAllocation();
  control.hidden = false;
}

// Preview a single topic at a time while keeping the service link reachable.
const decisionMap = document.querySelector('[data-decision-map]');
if (decisionMap) {
  const rail = document.querySelector('[data-practice-rail]');
  const field = decisionMap.querySelector('.decision-map-field');
  let active = null;

  function closePreview() {
    if (!active) return;
    active.preview.hidden = true;
    active.node.removeAttribute('data-preview-open');
    active.trigger.setAttribute('aria-expanded', 'false');
    active.pinned = false;
    active = null;
  }

  function positionPreview() {
    if (!active) return;
    const { node, preview } = active;
    node.removeAttribute('data-preview-below');
    node.style.removeProperty('--preview-offset');
    const bounds = preview.getBoundingClientRect();
    const nodeBottom = node.getBoundingClientRect().bottom;
    const availableWidth = document.documentElement.clientWidth;
    const fieldBounds = field.getBoundingClientRect();
    const topEdge = Math.max(fieldBounds.top, rail.getBoundingClientRect().bottom, 0) + 8;
    const bottomEdge = Math.min(fieldBounds.bottom, window.innerHeight) - 8;
    if (bounds.top < topEdge && nodeBottom + bounds.height <= bottomEdge) {
      node.setAttribute('data-preview-below', '');
    }
    const offset = Math.max(0, 12 - bounds.left) - Math.max(0, bounds.right - availableWidth + 12);
    node.style.setProperty('--preview-offset', `${offset}px`);
  }

  function openPreview(topic) {
    if (active === topic) return;
    closePreview();
    active = topic;
    topic.preview.hidden = false;
    topic.node.setAttribute('data-preview-open', '');
    topic.trigger.setAttribute('aria-expanded', 'true');
    positionPreview();
  }

  decisionMap.querySelectorAll('[data-map-node]').forEach((node) => {
    const trigger = node.querySelector('[data-map-trigger]');
    const preview = node.querySelector('[data-map-preview]');
    const topic = { node, trigger, preview, pinned: false };

    node.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && !active?.pinned) openPreview(topic);
    });
    node.addEventListener('pointerleave', () => {
      if (active === topic && !topic.pinned && !node.matches(':focus-within')) closePreview();
    });
    node.addEventListener('focusin', () => {
      if (trigger.matches(':focus-visible')) openPreview(topic);
    });
    node.addEventListener('focusout', (event) => {
      if (active === topic && !node.contains(event.relatedTarget)) closePreview();
    });
    trigger.addEventListener('click', () => {
      if (active === topic && topic.pinned) {
        closePreview();
      } else {
        openPreview(topic);
        topic.pinned = true;
      }
    });

    node.querySelector('[data-map-fallback]').hidden = true;
    trigger.hidden = false;
  });

  document.addEventListener('pointerdown', (event) => {
    if (active && !active.node.contains(event.target)) closePreview();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !active) return;
    if (active.node.contains(document.activeElement)) active.trigger.focus();
    closePreview();
  });
  decisionMap.querySelector('[data-map-hint]').hidden = false;
  window.addEventListener('resize', positionPreview);
}

// Keep old homepage bookmarks usable after moving the detail sections.
if (document.body.classList.contains('editorial-home')) {
  const destinations = {
    '#methodologies': '/services',
    '#operations-research': '/services#operations-research',
    '#optimization-theory': '/services#optimization-theory',
    '#statistics': '/services#statistics',
    '#actuarial-science': '/services#actuarial-science',
    '#about': '/about',
    '#expertise': '/about',
    '#process': '/work#process',
    '#case-studies': '/work#case-studies',
    '#industries': '/work#industries',
    '#faq': '/contact#faq',
    '#contact': '/contact',
  };
  function followMovedSection() {
    const { hash } = window.location;
    if (Object.hasOwn(destinations, hash)) {
      window.location.replace(destinations[hash]);
    } else if (hash.startsWith('#industry-')) {
      window.location.replace('/work' + hash);
    }
  }

  window.addEventListener('hashchange', followMovedSection);
  followMovedSection();
}

// Enhance the industry links as tabs. Without JavaScript, each link jumps to its panel.
const industryExplorer = document.querySelector('[data-industry-explorer]');
if (industryExplorer) {
  const rail = industryExplorer.querySelector('.industry-choices');
  const choices = Array.from(rail.querySelectorAll('[data-industry-choice]'));
  const panels = choices.map((choice) => document.getElementById(choice.hash.slice(1)));
  const compact = window.matchMedia('(max-width: 53.999rem)');

  function selectIndustry(selected) {
    choices.forEach((choice, index) => {
      const active = index === selected;
      choice.setAttribute('aria-selected', String(active));
      choice.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
  }

  function updateOrientation() {
    rail.setAttribute('aria-orientation', compact.matches ? 'horizontal' : 'vertical');
  }

  rail.setAttribute('role', 'tablist');
  updateOrientation();
  compact.addEventListener('change', updateOrientation);

  choices.forEach((choice, index) => {
    const panel = panels[index];
    choice.setAttribute('role', 'tab');
    choice.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', choice.id);
    panel.tabIndex = 0;

    choice.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectIndustry(index);
    });

    choice.addEventListener('keydown', (event) => {
      const previousKey = compact.matches ? 'ArrowLeft' : 'ArrowUp';
      const nextKey = compact.matches ? 'ArrowRight' : 'ArrowDown';
      let nextIndex;

      switch (event.key) {
        case previousKey: nextIndex = (index - 1 + choices.length) % choices.length; break;
        case nextKey: nextIndex = (index + 1) % choices.length; break;
        case 'Home': nextIndex = 0; break;
        case 'End': nextIndex = choices.length - 1; break;
        case ' ': nextIndex = index; break;
        default: return;
      }

      event.preventDefault();
      selectIndustry(nextIndex);
      choices[nextIndex].focus();
    });
  });

  function selectLinkedIndustry() {
    const linkedIndex = choices.findIndex((choice) => choice.hash === window.location.hash);
    if (linkedIndex >= 0) selectIndustry(linkedIndex);
    return linkedIndex;
  }

  if (selectLinkedIndustry() < 0) selectIndustry(0);
  window.addEventListener('hashchange', () => {
    const linkedIndex = selectLinkedIndustry();
    if (linkedIndex >= 0) panels[linkedIndex].scrollIntoView();
  });
}

// Follow reading position along the process timeline.
const processTimeline = document.querySelector('[data-process-timeline]');
if (processTimeline) {
  const steps = Array.from(processTimeline.children);
  const nodes = steps.map((step) => step.querySelector('.process-node'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let framePending = false;

  function renderProgress() {
    framePending = false;
    if (reducedMotion.matches) return;

    const viewportHeight = window.innerHeight;
    const readingLine = viewportHeight * 0.66;
    const revealStart = viewportHeight * 0.94;
    const revealDistance = Math.max(1, viewportHeight * 0.36);
    const centers = nodes.map((node) => {
      const rect = node.getBoundingClientRect();
      return rect.top + rect.height / 2;
    });

    steps.forEach((step, index) => {
      const distance = readingLine - centers[index];
      const reveal = Math.min(1, Math.max(0, (revealStart - centers[index]) / revealDistance));
      const easedReveal = reveal * reveal * (3 - 2 * reveal);
      step.style.setProperty('--step-reveal', easedReveal.toFixed(3));
      step.toggleAttribute('data-reached', distance >= 0);
      if (index < steps.length - 1) {
        const length = Math.max(1, centers[index + 1] - centers[index]);
        step.style.setProperty('--step-progress', Math.min(1, Math.max(0, distance / length)));
      }
    });
  }

  function queueProgress() {
    if (framePending || reducedMotion.matches) return;
    framePending = true;
    requestAnimationFrame(renderProgress);
  }

  function syncMotion() {
    processTimeline.toggleAttribute('data-scroll-timeline', !reducedMotion.matches);
    queueProgress();
  }

  window.addEventListener('scroll', queueProgress, { passive: true });
  window.addEventListener('resize', queueProgress);
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();
}

// Keep all method examples readable when JavaScript is disabled.
const methodExplorer = document.querySelector('[data-method-explorer]');
if (methodExplorer) {
  const tabList = methodExplorer.querySelector('[data-method-tabs]');
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function selectMethod(selected) {
    tabs.forEach((tab, index) => {
      const active = index === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
  }

  tabs.forEach((tab, index) => {
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => selectMethod(index));
    tab.addEventListener('keydown', (event) => {
      let next;
      switch (event.key) {
        case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      selectMethod(next);
      tabs[next].focus();
    });
  });

  selectMethod(0);
  tabList.hidden = false;
}

// Switch the example plot, engine, and readouts together.
document.querySelectorAll('[data-model-workspace]').forEach((workspace) => {
  const controls = workspace.querySelector('[data-workspace-switch]');
  const buttons = Array.from(controls.querySelectorAll('[data-workspace-choice]'));
  const models = Array.from(workspace.querySelectorAll('[data-workspace-model]'));
  const engine = workspace.querySelector('[data-workspace-engine]');
  const status = workspace.querySelector('[data-workspace-status]');

  function selectModel(index) {
    buttons.forEach((button, position) => {
      button.setAttribute('aria-pressed', String(position === index));
      models[position].hidden = position !== index;
    });
    engine.textContent = models[index].dataset.engine;
    status.textContent = models[index].dataset.status;
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => selectModel(index));
  });
  controls.hidden = false;
});

// Keep one answer expanded while preserving native details/summary interaction.
document.querySelectorAll('[data-faq]').forEach((group) => {
  const items = Array.from(group.querySelectorAll('details'));
  items.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
});
