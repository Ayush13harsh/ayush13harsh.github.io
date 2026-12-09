(() => {
  const channels = {
    sensor: {
      label: 'CH 01 / SENSOR INGEST', value: '~14k', unit: 'readings/day', angle: -55,
      summary: 'Sensor ingest. About 14,000 readings per day. Illustrative waveform.'
    },
    index: {
      label: 'CH 02 / DASHBOARD QUERY', value: '1200 → 180', unit: 'ms', angle: 0,
      summary: 'Dashboard query time fell from 1,200 to 180 milliseconds. Illustrative waveform.',
      path: 'M72 211H114L123 215 131 209 142 212H181L188 218 195 210 201 214H224L232 221 238 219 246 227 251 225 259 237 266 231 272 245 279 240 285 251 293 246 304 254H331L340 250 347 254H374L381 252 394 255H443'
    },
    release: {
      label: 'CH 03 / DEPLOYMENT TIME', value: '25 → 6', unit: 'min', angle: 55,
      summary: 'Deployment time fell from 25 to 6 minutes. Illustrative waveform.',
      path: 'M72 253H92V210H114V253H158V211H180V253H221V211H242V253H270V232H280V253H297V231H307V253H325V231H335V253H353V232H363V253H380V232H390V253H408V232H419V253H442'
    }
  };
  document.querySelectorAll('[data-ah-scope]').forEach(scope => {
    const trace = scope.querySelector('[data-scope-trace]');
    const glow = scope.querySelector('[data-scope-glow]');
    const label = scope.querySelector('[data-scope-label]');
    const value = scope.querySelector('[data-scope-value]');
    const unit = value.querySelector('tspan');
    const pointer = scope.querySelector('[data-scope-pointer]');
    const caption = scope.querySelector('[data-scope-description]');
    const keys = Array.from(scope.querySelectorAll('[data-scope-key]'));
    const compactSelect = scope.querySelector('[data-scope-select]');
    const compactReadout = scope.querySelector('[data-scope-readout]');
    const sensorPath = trace.getAttribute('d');
    let active = 0;
    function select(index) {
      if (index === active) return;
      active = index;
      const channel = channels[keys[index].dataset.scopeKey];
      keys.forEach((key, at) => key.setAttribute('aria-pressed', String(at === index)));
      label.textContent = channel.label;
      value.firstChild.nodeValue = channel.value;
      unit.textContent = channel.unit;
      trace.setAttribute('d', channel.path || sensorPath);
      glow.setAttribute('d', channel.path || sensorPath);
      pointer.style.transform = 'rotate(' + channel.angle + 'deg)';
      caption.textContent = channel.summary;
      compactSelect.value = keys[index].dataset.scopeKey;
      compactReadout.textContent = channel.value + ' ' + channel.unit;
    }
    compactSelect.addEventListener('change', () => {
      select(keys.findIndex(key => key.dataset.scopeKey === compactSelect.value));
    });
    keys.forEach((key, index) => {
      key.addEventListener('click', () => select(index));
      key.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % keys.length;
        else if (event.key === 'ArrowLeft') next = (index + keys.length - 1) % keys.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = keys.length - 1;
        else return;
        event.preventDefault();
        keys[next].focus();
        select(next);
      });
    });
    scope.querySelector('[data-scope-dial]').addEventListener('click', () => select((active + 1) % keys.length));
  });
})();
