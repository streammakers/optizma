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
