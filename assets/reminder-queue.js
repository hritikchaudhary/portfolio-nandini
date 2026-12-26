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

  function render() {
    const now = { ...staged, current: !stale.checked, dispute: disputed.checked };
    if (payment.checked) {
      now.due = 0;
      now.status = 'paid';
    }
    if (!now.current) {
      now.due = null;
      now.status = null;
    }
    const [action, reason] = authorize(now);
    find('#balance').textContent = now.current ? '$' + now.due : 'Unknown';
    find('#invoice-state').textContent = !now.current ? 'Balance unverified' :
      now.dispute ? 'Disputed' : payment.checked ? 'Paid in full' : '7 days overdue';
    find('#event').textContent = now.dispute ? 'Customer disputes a charge' :
      payment.checked ? 'Payment received' : 'No change reported';
    find('#detail').textContent = now.dispute ? 'Reply flags a duplicate line item.' :
      payment.checked ? '$480 received while queued.' : 'Reminder waits in the queue.';
    find('#check').textContent = !now.current ? 'Last verified 09:00 · Refresh failed' :
      'Ledger checked 09:05 · ' + (payment.checked ? '$0 due · Paid' : '$480 unpaid');
    verdict.dataset.action = action;
    find('.quick-decision').dataset.action = action;
    find('.verdict strong').textContent = {send:'Would send', hold:'Hold', suppress:'Suppressed'}[action];
    find('.quick-decision').textContent = find('.verdict strong').textContent;
    find('.verdict p').textContent = reason;
  }

  queue.addEventListener('change', event => {
    if (event.target.name === 'scenario') {
      payment.checked = paid.checked;
    } else if (event.target === payment) {
      (payment.checked ? paid : eligible).checked = true;
    }
    render();
  });
  function reset() {
    eligible.checked = true;
    payment.checked = stale.checked = false;
    render();
  }
  find('.replay').addEventListener('click', reset);
  reset();
  find('.static-decisions').hidden = true;
  find('.scenarios').hidden = find('.switches').hidden = false;
})();
