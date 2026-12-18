(() => {
  const controls = document.getElementById('led-controls');
  const layout = document.getElementById('layout');
  const grid = document.querySelector('.led-grid');
  const fmt = value => value.toLocaleString('en-AU');
  const write = (id, value) => { document.getElementById(id).textContent = value };
  function update() {
    const [across, high] = layout.value.split(',').map(Number);
    const edge = Number(controls.querySelector('input:checked').value);
    const pitch = edge === 192 ? 'P2.604' : 'P3.91';
    const count = across * high;
    const area = count / 4;
    const moduleEdge = edge / 2;
    grid.style.aspectRatio = across + ' / ' + high;
    grid.style.backgroundSize = (100 / across) + '% ' + (100 / high) + '%';
    write('panel-maths', `Each ${pitch} module has ${moduleEdge} × ${moduleEdge} pixels. Two across and two down give each panel ${edge} × ${edge} pixels, or ${fmt(edge * edge)} in total.`);
    write('led-count', `${across / 2} × ${high / 2} m · ${fmt(count)} panels`);
    write('led-grid-label', `${across} across × ${high} high · ${area} m²`);
    write('led-resolution', `${fmt(across * edge)} × ${fmt(high * edge)} pixels`);
    write('led-total', `${fmt(count * edge * edge)} pixels at ${pitch}`);
    write('led-load', `${fmt(Math.round(count * 7.6))} kg of panels · ${fmt(area * 0.8)} kW maximum`);
  }
  controls.addEventListener('change', update);
  update();
  controls.hidden = false;
})();
