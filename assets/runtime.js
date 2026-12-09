(() => {
  const traceStages = ['edge', 'service', 'store'];
  const operations = {
    read: [
      'The AWS load balancer routes a stock lookup to the inventory service on EC2.',
      'Spring Boot handles the lookup and requests the inventory record from PostgreSQL.',
      'PostgreSQL returns the stored stock record. The service sends it back to the caller.'
    ],
    write: [
      'A stock reconciliation request enters through the load balancer and reaches an EC2 instance.',
      'The Java service handles the stock adjustment and passes the inventory update to storage.',
      'PostgreSQL persists the reconciled stock quantity for subsequent inventory reads.'
    ],
    auth: [
      'The load balancer forwards a sign-in request to the inventory backend on EC2.',
      'Spring Boot handles the authentication request and looks up the account.',
      'The service reads the account record from PostgreSQL to complete the authentication check.'
    ]
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointerMotion = window.matchMedia('(hover: hover) and (pointer: fine)');
  const motionEnabled = () => !reducedMotion.matches && document.documentElement.dataset.motion !== 'off';
  for (const device of document.querySelectorAll('[data-runtime]')) {
    const selector = device.querySelector('[data-rt-operation]');
    const run = device.querySelector('[data-rt-run]');
    const runLabel = run.lastElementChild;
    const stages = Array.from(device.querySelectorAll('[data-rt-step]'));
    const status = device.querySelector('[data-rt-status]');
    const scene = device.querySelector('.rt-scene');
    let timer;
    function stop() {
      clearTimeout(timer);
      timer = undefined;
      runLabel.textContent = 'Run trace';
    }
    function inspect(index) {
      device.dataset.stage = traceStages[index];
      for (const [i, stage] of stages.entries()) stage.setAttribute('aria-pressed', String(i === index));
      status.textContent = operations[selector.value][index];
    }
    function play(index) {
      inspect(index);
      if (index === traceStages.length - 1) { stop(); return; }
      timer = setTimeout(() => play(index + 1), motionEnabled() ? 1450 : 2200);
    }
    run.addEventListener('click', () => {
      if (timer !== undefined) { stop(); return; }
      runLabel.textContent = 'Stop trace';
      play(0);
    });
    selector.addEventListener('change', () => { stop(); inspect(0); });
    stages.forEach((stage, index) => {
      stage.addEventListener('click', () => { stop(); inspect(index); });
      stage.addEventListener('keydown', event => {
        const next = event.key === 'ArrowRight' ? (index + 1) % stages.length :
                     event.key === 'ArrowLeft' ? (index + stages.length - 1) % stages.length : -1;
        if (next < 0) return;
        event.preventDefault(); stop(); stages[next].focus(); inspect(next);
      });
    });
    const spacing = device.querySelector('[data-rt-spacing]');
    const offsets = {edge: 55, service: 27, store: 0};
    const incoming = device.querySelector('.rt-flow-edge');
    const links = [
      {node: device.querySelector('.rt-flow-service'), from: 'edge', to: 'service', y: 106, span: 44},
      {node: device.querySelector('.rt-flow-store'), from: 'service', to: 'store', y: 164, span: 39}
    ];
    stages.forEach((button, index) => {
      const tier = device.querySelector('.rt-tier-' + traceStages[index]);
      tier.addEventListener('click', () => { stop(); inspect(index); });
    });
    spacing.addEventListener('input', () => {
      const closed = 1 - spacing.valueAsNumber / 100;
      for (const stage of traceStages) {
        const dy = closed * offsets[stage];
        device.querySelector('.rt-tier-' + stage).style.setProperty('--rt-dy', dy + 'px');
        device.querySelector('.rt-label-' + stage).setAttribute('transform', 'translate(0 ' + dy + ')');
      }
      // Keep both ends of each packet path attached as the stack closes.
      const entryScale = (87 - closed * offsets.edge) / 87;
      incoming.setAttribute('transform', 'translate(0 187) scale(1 ' + entryScale + ') translate(0 -187)');
      for (const link of links) {
        const top = closed * offsets[link.from];
        const bottom = closed * offsets[link.to];
        const scale = (link.span + bottom - top) / link.span;
        link.node.setAttribute('transform', 'translate(0 ' + (link.y + top) + ') scale(1 ' + scale + ') translate(0 ' + (-link.y) + ')');
      }
    });
    let frame;
    scene.addEventListener('pointermove', event => {
      if (!pointerMotion.matches || !motionEnabled()) return;
      const bounds = scene.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        device.style.setProperty('--rt-tilt-x', (-y * 8).toFixed(2) + 'deg');
        device.style.setProperty('--rt-tilt-y', (x * 10).toFixed(2) + 'deg');
      });
    });
    scene.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      device.style.removeProperty('--rt-tilt-x');
      device.style.removeProperty('--rt-tilt-y');
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        const visible = entries[0].isIntersecting;
        device.classList.toggle('is-visible', visible);
        if (!visible) stop();
      }).observe(device);
    } else device.classList.add('is-visible');
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  }
})();
