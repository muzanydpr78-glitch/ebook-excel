// Tailwind Configuration (harus dimuat tepat setelah cdn.tailwindcss.com)
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace']
      }
    }
  }
};

// Terapkan tema tersimpan lebih awal agar tidak terjadi flash (FOUC)
(function initThemeEarly() {
  try {
    const saved = localStorage.getItem('ebook-excel-theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    }
  } catch (err) {
    // Abaikan jika localStorage tidak tersedia
  }
})();

// Global helper untuk tombol "Salin" pada kotak rumus
let toastTimer = null;

function showToast(message = 'Rumus berhasil disalin ke clipboard!') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  const textEl = toast.querySelector('span');
  if (textEl) textEl.textContent = message;

  toast.classList.remove('translate-y-20', 'opacity-0', 'pointer-events-none');
  toast.classList.add('translate-y-0', 'opacity-100');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0', 'pointer-events-none');
    toast.classList.remove('translate-y-0', 'opacity-100');
  }, 2200);
}

function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

window.copyFormula = function (btn) {
  if (!btn) return;
  const formula = btn.getAttribute('data-formula') || '';
  if (!formula) return;

  const onSuccess = () => {
    const original = btn.textContent;
    btn.textContent = 'Tersalin!';
    btn.classList.add('bg-emerald-500', 'hover:bg-emerald-500');
    btn.classList.remove('bg-white/10');
    showToast('Rumus berhasil disalin ke clipboard!');

    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove('bg-emerald-500', 'hover:bg-emerald-500');
      btn.classList.add('bg-white/10');
    }, 1500);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(formula).then(onSuccess).catch(() => {
      if (fallbackCopy(formula)) onSuccess();
    });
  } else {
    if (fallbackCopy(formula)) onSuccess();
  }
};

// Inisialisasi UI setelah DOM siap
document.addEventListener('DOMContentLoaded', () => {
  // 1. Toggle Dark / Light Mode
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      try {
        localStorage.setItem('ebook-excel-theme', isDark ? 'dark' : 'light');
      } catch (err) {
        // Abaikan jika localStorage diblokir
      }
    });
  }

  // 2. Reading Progress Bar
  const progressBar = document.getElementById('progressBar');
  if (progressBar) {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, scrolled))}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }
});
