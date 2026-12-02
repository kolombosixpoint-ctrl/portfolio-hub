const voucherForm = document.querySelector('#voucher-form');
const voucherInput = document.querySelector('#voucher-code');
const voucherHelp = document.querySelector('#voucher-help');

voucherInput.addEventListener('input', () => {
  voucherHelp.textContent = voucherInput.value.trim()
    ? 'Voucher entered. Select Connect to request network access.'
    : 'Use the code exactly as it appears on your voucher.';
  voucherHelp.classList.remove('error-message');
});

voucherForm.addEventListener('submit', (event) => {
  voucherInput.value = voucherInput.value.trim();
  if (!voucherInput.value) {
    event.preventDefault();
    voucherHelp.textContent = 'Enter your voucher code to continue.';
    voucherHelp.classList.add('error-message');
    voucherInput.focus();
  }
});
