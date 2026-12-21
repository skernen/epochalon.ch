'use strict';
(() => {
  const token = new URLSearchParams(location.hash.slice(1)).get('token');
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    document.getElementById('confirmation').value = token;
    history.replaceState(null, '', location.pathname);
  }
})();
