/* @ mentions in the composer: files, folders and helpers, opened at the caret. Built on CH.autocomplete
   from the slash menu, so the keys and the placement are the same. */
CH.init('[data-ch-mention]', (ta) => {
  const list = document.getElementById(ta.dataset.chMention);
  if (!list || !CH.autocomplete) return;
  CH.autocomplete(ta, list, { trigger: '@', insert: (opt) => `@${opt.dataset.value} ` });
});
