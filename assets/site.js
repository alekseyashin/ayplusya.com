'use strict';
(() => {
  const get = s => document.querySelector(s);
  const projects = JSON.parse(get('#catalog').textContent);
  const cards = [...document.querySelectorAll('.project')];
  const viewer = get('#viewer');
  const artwork = get('#art');
  const loading = get('.loading');
  let visible = [], cursor = 0, press = null, opener = null;

  function filter(kind) {
    visible = [];
    cards.forEach((card, index) => {
      card.hidden = kind !== 'All' && card.dataset.kind !== kind;
      if (!card.hidden) {
        projects[index].pieces.forEach((piece, number) => {
          visible.push({index, number, piece});
        });
      }
    });
    get('#status').textContent = cards.filter(c => !c.hidden).length + ' projects';
  }
  function controls(selector, action) {
    const buttons = [...document.querySelectorAll(selector+' button')];
    for (const button of buttons) {
      button.addEventListener('click', () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        action(button);
      });
    }
  }
  controls('.filters', button => {
    filter(button.dataset.filter);
    const scroller = button.parentElement;
    if (scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = button.offsetLeft - (scroller.clientWidth - button.offsetWidth)/2;
    }
  });
  controls('.views', button => {get('.grid').dataset.layout = button.dataset.layout;});
  filter('All');
  get('.toolbar').hidden = false;
  function show(pos) {
    cursor = (pos + visible.length) % visible.length;
    const {index, number, piece} = visible[cursor];
    const project = projects[index];
    get('#project-name').textContent = project.name;
    get('#category').textContent = project.kind;
    get('.position').textContent = (cursor+1) + ' / ' + visible.length;
    artwork.alt = project.alt + (project.pieces.length > 1 ? ', ' + (number+1) + ' of ' + project.pieces.length : '');
    loading.textContent = 'Loading…';
    loading.hidden = false;
    artwork.hidden = true;
    artwork.src = 'work/' + piece.id + '.webp';
  }
  artwork.addEventListener('load', () => {
    artwork.hidden = false;
    loading.hidden = true;
  });
  artwork.addEventListener('error', () => {loading.textContent = 'Image unavailable. Try again later.';});
  cards.forEach(card => card.addEventListener('click', event => {
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = card;
    viewer.showModal();
    show(visible.findIndex(v => v.index === Number(card.dataset.id)));
  }));
  viewer.addEventListener('close', () => {
    artwork.removeAttribute('src');
    press = null;
    if(opener) opener.focus({preventScroll:true});
  });
  get('.close').addEventListener('click', () => viewer.close());
  get('.prev').addEventListener('click', () => show(cursor-1));
  get('.next').addEventListener('click', () => show(cursor+1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(cursor+1);
    if (event.key === 'ArrowLeft') show(cursor-1);
  });
  const stage = get('.stage');
  stage.addEventListener('touchstart', e => {press = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
  stage.addEventListener('touchcancel', () => {press = null;});
  stage.addEventListener('touchend', e => {
    if(!press || window.visualViewport?.scale > 1.01) return;
    const dx = e.changedTouches[0].clientX - press.clientX;
    const dy = e.changedTouches[0].clientY - press.clientY;
    if(Math.abs(dx) > 48 && Math.abs(dx) > 1.5*Math.abs(dy)) show(cursor + (dx < 0 ? 1 : -1));
    press = null;
  }, {passive:true});
})();
