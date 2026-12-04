document.addEventListener('DOMContentLoaded', () => {
  const rabForm = document.getElementById('rab-form');
  const successBanner = document.getElementById('form-success-banner');
  const submitBtn = document.getElementById('submit-btn');

  if (!rabForm || !successBanner) return;

  rabForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const originalText = submitBtn ? submitBtn.innerHTML : '';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="inline-block animate-spin mr-2">⟳</span> Mengirim...';
    }

    setTimeout(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }

      successBanner.classList.remove('hidden');
      rabForm.reset();

      setTimeout(() => {
        successBanner.classList.add('hidden');
      }, 5000);
    }, 900);
  });
});
