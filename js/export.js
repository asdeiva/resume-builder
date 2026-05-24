function printResume(state) {
  const styleId = 'print-page-style';
  let styleEl = document.getElementById(styleId);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  const isLetter = state.meta.pageSize === 'letter';
  styleEl.textContent = `@media print { @page { size: ${isLetter ? 'letter' : 'A4'}; margin: ${isLetter ? '0.5in' : '12mm'}; } }`;
  window.print();
}

async function downloadPdf(state) {
  const element = document.getElementById('resume-preview');
  if (!element) return;

  if (typeof html2pdf === 'undefined') {
    alert('PDF library is still loading. Please try again in a moment.');
    return;
  }

  const name = state.personal.name?.trim() || 'resume';
  const filename = `${name.replace(/\s+/g, '_')}.pdf`;
  const isLetter = state.meta.pageSize === 'letter';

  const opt = {
    margin: [12, 12, 12, 12],
    filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      letterRendering: true,
    },
    jsPDF: {
      unit: 'mm',
      format: isLetter ? 'letter' : 'a4',
      orientation: 'portrait',
    },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  };

  const btn = document.getElementById('btn-download-pdf');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Generating…';
  }

  try {
    await html2pdf().set(opt).from(element).save();
  } catch (e) {
    console.error('PDF export failed:', e);
    alert('PDF export failed. Try using Print to PDF instead.');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Download PDF';
    }
  }
}
