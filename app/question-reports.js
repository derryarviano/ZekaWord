(() => {
  let config = {};
  const copy = {
    id: {
      title: 'Lapor soal', label: 'Apa masalahnya?', choose: 'Pilih masalah',
      categories: ['Audio', 'Gambar', 'Soal atau jawaban', 'Tombol atau cara bermain', 'Lainnya'],
      cancel: 'Batal', send: 'Kirim laporan', sending: 'Mengirim…',
      done: 'Laporan diterima. Terima kasih!', close: 'Kembali ke soal',
      error: 'Laporan belum terkirim. Coba lagi.'
    },
    en: {
      title: 'Report question', label: 'What went wrong?', choose: 'Choose an issue',
      categories: ['Audio', 'Image', 'Question or answer', 'Buttons or controls', 'Other'],
      cancel: 'Cancel', send: 'Send report', sending: 'Sending…',
      done: 'Report received. Thank you!', close: 'Back to the question',
      error: 'The report was not sent. Try again.'
    }
  };
  const categories = ['audio', 'image', 'answer', 'controls', 'other'];
  const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0"/><path d="M5 5v10c5-4 9 4 14 0V5c-5 4-9-4-14 0" fill="currentColor" stroke="none" opacity=".18"/></svg>';

  function button(activity, question, language) {
    if (!config.enabled || !/^[a-z0-9-]{1,40}$/.test(activity) || typeof question !== 'string') return '';
    const code = question.replace(/[^A-Za-z0-9_:-]/gu, character => '_' + character.codePointAt(0).toString(16) + '_');
    if (!code || code.length > 140) return '';
    const lang = language === 'id' ? 'id' : 'en';
    return `<button type="button" class="question-report-button" data-report-activity="${activity}" data-report-question="${code}" data-report-language="${lang}" aria-label="${copy[lang].title}" title="${copy[lang].title}">${icon}</button>`;
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest?.('.question-report-button');
    if (!trigger || !config.enabled || document.querySelector('.question-report-dialog[open]')) return;
    event.stopPropagation();
    const {reportActivity: activity, reportQuestion: question, reportLanguage: language} = trigger.dataset;
    const {version, send} = config;
    const words = copy[language];
    const dialog = document.createElement('dialog');
    dialog.className = 'question-report-dialog';
    dialog.setAttribute('aria-label', words.title);
    dialog.innerHTML = `<form>
      <h2>${words.title}</h2>
      <label>${words.label}<select required>
        <option value="">${words.choose}</option>
        ${categories.map((category, i) => `<option value="${category}">${words.categories[i]}</option>`).join('')}
      </select></label>
      <p role="status" aria-live="polite"></p>
      <div class="question-report-actions">
        <button type="button" data-report-close>${words.cancel}</button>
        <button type="submit">${words.send}</button>
      </div>
    </form>`;
    const form = dialog.querySelector('form');
    const select = dialog.querySelector('select');
    const submit = dialog.querySelector('[type="submit"]');
    const close = dialog.querySelector('[data-report-close]');
    const status = dialog.querySelector('[role="status"]');
    let request;
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      dialog.remove();
      if (trigger.isConnected) trigger.focus({preventScroll: true});
    }, {once: true});
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled || !select.value) return;
      const category = select.value;
      submit.disabled = select.disabled = true;
      status.textContent = words.sending;
      try {
        if (request?.category !== category) {
          request = {id: crypto.randomUUID(), activity, question, language, category, version};
        }
        await send(request);
        status.textContent = words.done;
        submit.hidden = select.parentElement.hidden = true;
        close.textContent = words.close;
        close.focus();
      } catch {
        status.textContent = words.error;
        submit.disabled = select.disabled = false;
      }
    });
    document.body.append(dialog);
    dialog.showModal();
    select.focus();
  }, true);

  window.WophQuestionReports = {button, configure(options) { config = options; }};
})();
