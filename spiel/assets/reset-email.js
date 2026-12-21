'use strict';
(() => {
  const token = new URLSearchParams(location.hash.slice(1)).get('token');
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    document.getElementById('reset-code').value = token;
    document.getElementById('reset-method').value = 'email';
    document.getElementById('reset-name-field').hidden = true;
    history.replaceState(null, '', location.pathname);
  }
})();
