(function () {
  'use strict';

  const queue = document.querySelector('.queue');
  if (!queue) return;
  const find = selector => queue.querySelector(selector);
  const payment = find('#payment');
  const stale = find('#stale');
  const verdict = find('.verdict');
  const eligible = find('[value="eligible"]');
  const disputed = find('[value="disputed"]');
  const paid = find('[value="paid"]');

  // Fictional snapshots only. No generated text is an input to authorization.
  const staged = {
    due: 480, overdue: true, status: 'unpaid', current: true,
    verified: true, emailPermitted: true, consent: true, preferred: 'email',
    belowCap: true, withinHours: true, dispute: false, hardship: false,
    reservationAvailable: true
  };

  function authorize(now) {
    if (!now.current || now.status == null || now.due == null)
      return ['hold', 'Balance unverified. Wait for a fresh ledger check before any contact.'];
    if (now.status === 'paid' || now.due === 0)
      return ['suppress', 'Paid in full. Keep the draft for audit only. No reminder can leave the queue.'];
    if (now.dispute || now.hardship)
      return ['hold', 'Pause contact. Route LF-204 and the customer’s reply to a billing reviewer.'];
    if (now.consent === false || now.reservationAvailable === false)
      return ['suppress', 'Contact is blocked or this reminder is already reserved.'];
    if (now.status !== 'unpaid' || !now.overdue || now.due !== staged.due ||
        !now.verified || !now.emailPermitted || !now.consent || now.preferred !== 'email' ||
        !now.belowCap || !now.withinHours || now.dispute !== false ||
        now.hardship !== false || !now.reservationAvailable)
      return ['hold', 'Eligibility changed or is incomplete. Review before retrying.'];
    return ['send', 'All checks pass. Reserve the first reminder for LF-204 across all inboxes.'];
  }

  const replay = find('.replay');
  const checkTitle = find('#check').previousElementSibling;
  let timer;

  function showDecision(action, label, reason) {
    verdict.dataset.action = action;
    find('.quick-decision').dataset.action = action;
    find('.verdict strong').textContent = label;
    find('.quick-decision').textContent = label;
    find('.verdict p').textContent = reason;
  }

  // Replay the selected inputs without authorizing anything before the final check.
  function render(step = 2) {
    clearTimeout(timer);
    const stagedOnly = step === 0;
    const checking = step === 1;
    const hasPayment = !stagedOnly && payment.checked;
    const hasDispute = !stagedOnly && disputed.checked;
    const now = { ...staged, current: stagedOnly || !stale.checked, dispute: hasDispute };
    if (hasPayment) {
      now.due = 0;
      now.status = 'paid';
    }
    if (!now.current) {
      now.due = null;
      now.status = null;
    }
    find('#balance').textContent = checking ? 'Checking…' : now.current ? '$' + now.due : 'Unknown';
    find('#invoice-state').textContent = checking ? 'Awaiting ledger' : !now.current ? 'Balance unverified' :
      hasDispute ? 'Disputed' : hasPayment ? 'Paid in full' : '7 days overdue';
    find('#event').textContent = stagedOnly ? 'Waiting for updates' : hasDispute ? 'Customer disputes a charge' :
      hasPayment ? 'Payment received' : 'No change reported';
    find('#detail').textContent = hasDispute ? 'Reply flags a duplicate line item.' :
      hasPayment ? '$480 received while queued.' : 'Reminder waits in the queue.';

    if (step < 2) {
      checkTitle.textContent = checking ? 'Rechecking eligibility…' : 'Eligibility check pending';
      find('#check').textContent = 'Last verified 09:00 · $480 unpaid';
      if (stagedOnly) {
        showDecision('pending', 'Draft staged', '09:00 · The draft is ready. Delivery still needs a fresh check.');
      } else {
        showDecision('pending', 'Checking eligibility', '09:04 · ' + find('#event').textContent + '. Checking the ledger and contact rules.');
      }
      timer = setTimeout(() => render(step + 1), 1300);
      return;
    }

    const [action, reason] = authorize(now);
    checkTitle.textContent = 'Eligibility rechecked';
    find('#check').textContent = !now.current ? 'Last verified 09:00 · Refresh failed' :
      'Ledger checked 09:05 · ' + (hasPayment ? '$0 due · Paid' : '$480 unpaid');
    showDecision(action, {send:'Would send', hold:'Hold', suppress:'Suppressed'}[action], reason);
  }

  queue.addEventListener('change', event => {
    if (event.target.name === 'scenario') {
      payment.checked = paid.checked;
    } else if (event.target === payment) {
      (payment.checked ? paid : eligible).checked = true;
    }
    render();
  });
  replay.addEventListener('click', () => render(0));
  render();
  find('.static-decisions').hidden = true;
  find('.scenarios').hidden = find('.switches').hidden = false;
})();
