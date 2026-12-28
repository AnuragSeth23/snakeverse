/* icons.js
   Line icons as SVG paths, so they take the colour of the text around them.
   icon('play') returns the HTML for one. */
const icon = (() => {
  const paths = {
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>', back: '<path d="M15 5l-7 7 7 7"/>',
    snake: '<path d="M4 19h8a3 3 0 000-6H9a3.5 3.5 0 010-7h7"/><path d="M16 3.5h2a2.5 2.5 0 010 5h-2z" fill="currentColor"/>',
    modes: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 100 17c1.6 0 2-1 1.6-2.2-.5-1.5.3-2.8 2-2.8h2.2a2.7 2.7 0 002.7-2.7C20.500 7.400 16.700 3.500 12 3.500z"/><circle cx="8" cy="10" r="1" fill="currentColor"/><circle cx="12" cy="7.500" r="1" fill="currentColor"/><circle cx="16" cy="10" r="1" fill="currentColor"/>',
    gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
    medal: '<circle cx="12" cy="14.500" r="5.500"/><path d="M8.500 10L6 3.500h4l2 4 2-4h4L15.500 10"/>', trophy: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 4.500 3.500 5M17 6h3c0 3-1 4.500-3.500 5M12 14v4M8 20h8"/>',
    chart: '<path d="M4 20h16M7 16v-5M12 16V5M17 16V9" stroke-width="2.600"/>', help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.500a2.400 2.400 0 114 2c-1 .8-1.700 1.200-1.700 2.300M12 16.800v.1"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.500v.1"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="#ffcf33" stroke="#9a6400"/><path d="M12 7l1.500 3.300 3.500.4-2.600 2.400.7 3.500-3.100-1.800-3.100 1.800.7-3.500L7 10.700l3.500-.4z" fill="#9a6400" stroke="none"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.500"/><path d="M4 13h16M12 9v11M12 9C8 9 7 4 9.500 4S12 9 12 9s0-5 2.500-5S16 9 12 9z"/>', list: '<path d="M4 6.500l1.500 1.500L8 5M4 13l1.500 1.500L8 11.500M11 7h9M11 13.500h9M11 19.500h9M5 19.500h1.500"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500" stroke-width="2.800"/>', expand: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    phone: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M9.500 6h5v5h-5zM10 14.500v.1M14 14.500v.1M10 17.500v.1M14 17.500v.1"/>', infinity: '<path d="M12 12c-2-3-3.500-4-5.300-4a4 4 0 000 8c1.800 0 3.300-1 5.300-4s3.500-4 5.300-4a4 4 0 010 8c-1.800 0-3.300-1-5.300-4z"/>',
    clock: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>', flame: '<path d="M12 3c1 4 5.500 5.500 5.500 11a5.500 5.500 0 01-11 0c0-2.500 1.500-3.500 2-5.500 1.500 1 2 2 2 3 1.500-2 2-5 1.500-8.500z"/>', bolt: '<path d="M13 3L5 13.500h6L10 21l9-11h-6.500z"/>',
    wall: '<path d="M4 6h16v12H4zM4 12h16M12 6v6M8 12v6M16 12v6"/>', maze: '<path d="M4 4h16v16H8M4 8v12M8 8h8v8h-4M8 12v4M12 12v.1"/>', loop: '<path d="M4 12h12M12.500 8l4 4-4 4M4 5v3M4 16v3M20 5v14"/>',
    leaf: '<path d="M5 19C4 10 9 4.500 20 4.500c0 10-5 15-13 13M5 20c1.500-5 4-7.500 8-9.500"/>', target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    heart: '<path d="M12 20C5 15 3.500 12 3.500 9a4.300 4.300 0 018.500-1.500A4.300 4.300 0 0120.500 9c0 3-1.500 6-8.500 11z" fill="currentColor"/>', home: '<path d="M4 11.500L12 4.500l8 7M6.500 10v9.500h11V10"/>', retry: '<path d="M19 12a7 7 0 11-2.200-5.100M19 4v4.500h-4.500"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M8.500 8.500v.1M15.500 8.500v.1M12 12v.1M8.500 15.500v.1M15.500 15.500v.1" stroke-width="2.600"/>', trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13M10.500 11v5.500M13.500 11v5.500"/>', sound: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>', music: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>', save: '<path d="M12 4v10M8 10.500l4 4 4-4M5 19.500h14"/>', star: '<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17l-5.300 3 1.100-6-4.400-4.200 6-.8z" fill="currentColor"/>',
    shield: '<path d="M12 3l7.500 2.500V11c0 5-3 8-7.500 10-4.500-2-7.500-5-7.500-10V5.500z"/>', magnet: '<path d="M5 4h4.500v8a2.500 2.500 0 005 0V4H19v8a7 7 0 01-14 0zM5 8h4.500M14.500 8H19"/>',
    ghost: '<path d="M5 20V11a7 7 0 0114 0v9l-2.500-2-2.200 2-2.300-2-2.300 2-2.200-2z"/><path d="M9.500 10.500v.1M14.500 10.500v.1" stroke-width="2.800"/>', double: '<path d="M4 8l6 8M10 8l-6 8M14 10.500a2.500 2.500 0 115 0c0 2-5 3-5 5.500h5"/>',
    skull: '<path d="M12 3a8 8 0 00-5 14.200V20h10v-2.800A8 8 0 0012 3zM10.500 20v-2M13.500 20v-2"/><path d="M9 11.500v.1M15 11.500v.1" stroke-width="3.600"/>',
    users: '<circle cx="8.500" cy="8.500" r="3.500"/><path d="M2.500 19.500c.7-3.500 3-5 6-5s5.300 1.500 6 5M15.500 5.300a3.500 3.500 0 010 6.400M17.500 15c2 .6 3.500 2 4 4.500"/>',
    book: '<path d="M12 6C9.500 4.300 6.500 4 3.500 4.500v14c3-.5 6-.2 8.500 1.500 2.500-1.700 5.500-2 8.500-1.500v-14C17.500 4 14.500 4.300 12 6zM12 6v14"/>', brush: '<path d="M14 4.500l5.500 5.500-7.500 7-4.500-4.500zM7.500 12.500C5 13 4.500 16 4.500 19.500c3.500 0 6.500-.5 7.500-3"/>',
    bag: '<path d="M5 8.500h14l1 12H4zM8.500 11V7a3.500 3.500 0 017 0v4"/>', rise: '<path d="M4 17l5.500-6 4 4L20 7M14.500 7H20v5.500"/>', download: '<path d="M12 3.500v11M7.500 10.500l4.500 4.500 4.500-4.500M4.500 16v4h15v-4"/>', mail: '<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  };
  return (name, extra = '') => `<svg class="icon ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
})();
