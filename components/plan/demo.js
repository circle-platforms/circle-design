/* Demo: walk the current step down the plan, then the line that says it is done. */
CH.init('[data-g-plan-live]', (plan) => {
  let timer;
  const run = () => {
    clearInterval(timer);
    let i = 1;
    CH.planStep(plan, i);
    timer = setInterval(() => {
      i += 1;
      CH.planStep(plan, i);
      if (i >= 5) { clearInterval(timer); plan.classList.remove('is-running'); }
    }, 1500);
    plan.classList.add('is-running');
  };
  plan.addEventListener('ch:replay', run);
});
