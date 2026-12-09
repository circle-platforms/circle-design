/* @ files in the message box, on CH.autocomplete from the slash commands: the same list, place and keys.
   It opens when an @ at the start of the message or after a space begins the last word of the message;
   the files are the session workspace's whose path contains what follows the @ (case counts). Enter only fills in. */
CH.init('[data-ch-mention]', (ta) => {
  const list = document.getElementById(ta.dataset.chMention);
  if (!list || !CH.autocomplete) return;
  CH.autocomplete(ta, list, {
    token: (v) => { const m = v.match(/(?:^|\s)@([^\s]*)$/); return m ? { query: m[1] } : null; },
    matches: (o, q) => (o.dataset.value || '').includes(q),
    caseSensitive: true,
    replace: (v, o) => v.replace(/@[^\s]*$/, `@${o.dataset.value} `),
  });
});
