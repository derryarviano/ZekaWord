export function createQuestionReportsPanel(api, escape) {
  const categories = {audio: 'Audio', image: 'Gambar', answer: 'Soal atau jawaban', controls: 'Tombol atau cara bermain', other: 'Lainnya'};
  const states = {open: 'Baru', reviewing: 'Ditinjau', fixed: 'Diperbaiki'};
  let page = 1;
  let entries = [];
  let hasMore = false;
  let busy = false;
  let message = '';

  async function load(nextPage, render) {
    if (busy) return;
    busy = true;
    message = 'Memuat laporan…';
    render();
    try {
      const result = await api('admin/question-reports?page=' + nextPage);
      entries = result.reports;
      hasMore = result.hasMore;
      page = nextPage;
      message = '';
    } catch {
      message = 'Laporan gagal dimuat. Coba muat ulang.';
    } finally {
      busy = false;
      render();
    }
  }

  document.addEventListener('submit', async event => {
    const form = event.target.closest('.question-report-review');
    if (!form) return;
    event.preventDefault();
    const fields = new FormData(form);
    const review = {id: form.dataset.id, status: fields.get('status'), note: fields.get('note').trim()};
    const button = form.querySelector('[type="submit"]');
    const status = form.querySelector('[role="status"]');
    button.disabled = true;
    try {
      await api('admin/question-reports/review', review);
      Object.assign(entries.find(entry => entry.id === review.id) ?? {}, review);
      form.closest('details').querySelector('[data-review-status]').textContent = states[review.status];
      status.textContent = 'Tindak lanjut tersimpan.';
    } catch {
      status.textContent = 'Gagal menyimpan. Coba lagi.';
    } finally {
      button.disabled = false;
    }
  });

  function markup() {
    return `<section aria-label="Kotak masuk laporan soal">
      <p>Setiap laporan memuat kode soal, modul, bahasa, versi materi, dan jenis masalah.</p>
      <button type="button" class="secondary" data-reports-page="${page}" ${busy?'disabled':''}>Muat ulang</button>
      <p role="status">${escape(message)}</p>
      ${!entries.length&&!message?'<p>Belum ada laporan.</p>':''}
      ${entries.map(entry => `<details class="editor">
        <summary><strong>${escape(categories[entry.category])} · ${escape(entry.activity)}</strong> · <span data-review-status>${escape(states[entry.status])}</span>
          <small> · ${escape(new Date(entry.created*1000).toLocaleString('id-ID'))}</small>
        </summary>
        <p>Kode soal <code>${escape(entry.question)}</code> · ${escape(entry.language.toUpperCase())} · materi v${escape(entry.content_version)}</p>
        <form class="question-report-review" data-id="${escape(entry.id)}">
          <label>Status<select name="status">${Object.entries(states).map(([id,label]) => `<option value="${id}" ${entry.status===id?'selected':''}>${label}</option>`).join('')}</select></label>
          <label>Catatan internal<textarea name="note" rows="3" maxlength="1000" placeholder="Langkah cek atau perbaikan, tanpa data pribadi.">${escape(entry.note)}</textarea></label>
          <button type="submit" class="primary">Simpan tindak lanjut</button>
          <p role="status"></p>
        </form>
      </details>`).join('')}
      <nav aria-label="Halaman laporan">
        <button class="secondary" data-reports-page="${page-1}" ${page<=1||busy?'disabled':''}>Sebelumnya</button>
        <span>Halaman ${page}</span>
        <button class="secondary" data-reports-page="${page+1}" ${!hasMore||busy?'disabled':''}>Berikutnya</button>
      </nav>
    </section>`;
  }

  return {load, markup};
}
