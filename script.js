const input = document.getElementById('photoInput');
const processBtn = document.getElementById('processBtn');
const statusEl = document.getElementById('status');
const originalPreview = document.getElementById('originalPreview');
const finalPreview = document.getElementById('finalPreview');
const downloadBtn = document.getElementById('downloadBtn');

let selectedFile = null;

// Vercel backend URL. Same domain deploy par '/api/remove-bg' chalega.
// GitHub Pages frontend use karte time yahan apna Vercel URL daalo:
// Example: const API_URL = 'https://your-project.vercel.app/api/remove-bg';
const API_URL = '/api/remove-bg';

input.addEventListener('change', () => {
  selectedFile = input.files[0];
  if (!selectedFile) return;

  originalPreview.src = URL.createObjectURL(selectedFile);
  originalPreview.style.display = 'block';
  finalPreview.style.display = 'none';
  downloadBtn.style.display = 'none';
  processBtn.disabled = false;
  statusEl.textContent = 'Photo ready hai. Button dabao.';
});

processBtn.addEventListener('click', async () => {
  if (!selectedFile) return;

  processBtn.disabled = true;
  statusEl.textContent = 'Processing... background remove ho raha hai.';

  try {
    const formData = new FormData();
    formData.append('image', selectedFile);

    const res = await fetch(API_URL, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Processing failed');
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    finalPreview.src = url;
    finalPreview.style.display = 'block';
    downloadBtn.href = url;
    downloadBtn.download = 'photo-400x400.jpg';
    downloadBtn.style.display = 'inline-block';
    statusEl.textContent = `Done. Final size: ${(blob.size / 1024).toFixed(1)} KB`;
  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
  } finally {
    processBtn.disabled = false;
  }
});
