const feedback = document.querySelector('#copy-feedback');

for (const button of document.querySelectorAll('[data-copy]')) {
  const code = document.getElementById(button.dataset.copy);
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    feedback.textContent = '';
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
      feedback.textContent = `${button.getAttribute('aria-label').replace('Copy ', '')} copied.`;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected';
      feedback.textContent = 'Text selected. Use your keyboard or device menu to copy it.';
    }
    reset = setTimeout(() => { button.textContent = 'Copy'; }, 2200);
  });
}
