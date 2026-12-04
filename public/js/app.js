document.addEventListener('DOMContentLoaded', () => {
  const rabForm = document.getElementById('rab-form');
  const banner = document.getElementById('form-success-banner');
  const submitBtn = document.getElementById('submit-btn');

  if (!rabForm || !banner || !submitBtn) return;

  rabForm.noValidate = true;

  rabForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(rabForm);
    const payload = {
      name: String(formData.get('name') || '').trim(),
      whatsapp: String(formData.get('whatsapp') || '').trim(),
      projectType: formData.get('projectType') || '',
      notes: String(formData.get('notes') || '').trim(),
    };
    const projectTypeField = rabForm.elements.namedItem('projectType');
    const projectType = projectTypeField && projectTypeField.selectedOptions.length
      ? projectTypeField.selectedOptions[0].textContent.trim()
      : String(payload.projectType).trim();

    if (!payload.name || !payload.whatsapp || !projectType) {
      window.alert('Mohon isi Nama Lengkap, Nomor WhatsApp, dan Jenis Kebutuhan.');
      return;
    }

    const message = [
      '*Permintaan Informasi & Estimasi Biaya*',
      '━━━━━━━━━━━━━━━━━━',
      `*Nama:* ${payload.name}`,
      `*WA Klien:* ${payload.whatsapp}`,
      `*Jenis:* ${projectType}`,
      `*Catatan:* ${payload.notes || '-'}`,
      '━━━━━━━━━━━━━━━━━━',
    ].join('\n');
    const destinationNumber = '62895377124889'; // Nomor WhatsApp tujuan, format 62 tanpa + atau spasi.
    const whatsappUrl = `https://wa.me/${destinationNumber}?text=${encodeURIComponent(message)}`;
    const whatsappWindow = window.open(whatsappUrl, '_blank');

    if (!whatsappWindow) {
      window.alert('WhatsApp tidak dapat dibuka. Izinkan pop-up lalu kirim formulir kembali.');
      return;
    }

    const originalText = submitBtn.innerHTML;

    banner.classList.add('hidden');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.status !== 201 || result.success !== true) {
        throw new Error(result.message || 'Permintaan gagal dikirim.');
      }

      banner.classList.remove('bg-red-100', 'text-red-700', 'border-red-300');
      banner.classList.add('bg-green-50', 'text-green-800', 'border-green-200');
      banner.textContent = 'WhatsApp terbuka dengan pesan terisi. Tekan Kirim di WhatsApp untuk mengirim permintaan.';
      rabForm.reset();
    } catch (error) {
      banner.classList.remove('bg-green-50', 'text-green-800', 'border-green-200');
      banner.classList.add('bg-red-100', 'text-red-700', 'border-red-300');
      banner.textContent = `WhatsApp sudah terbuka, tetapi permintaan tidak tersimpan di situs. ${error instanceof TypeError || error instanceof SyntaxError
        ? 'Periksa koneksi atau hubungi kami.'
        : error.message}`;
      console.error(error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
      banner.classList.remove('hidden');
    }
  });
});
