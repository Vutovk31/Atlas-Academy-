'use strict';
(() => {
 const routes={road5000:'unified-keep-going',projects:'unified-prompt',tree:'unified-core'};
 function load(){const id=routes[location.hash.slice(1)];const frame=id&&document.getElementById(id);if(frame&&!frame.hasAttribute('src'))frame.src=frame.dataset.src}
 addEventListener('hashchange',load);addEventListener('DOMContentLoaded',load);load();
})();
