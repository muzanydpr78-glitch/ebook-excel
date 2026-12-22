// Konfigurasi Tailwind
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          DEFAULT: '#15ACF7',
          light: '#4AC0FF',
          dark: '#0C8AD1',
          soft: '#EBF8FF',
        }
      }
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // Reading progress bar on scroll
  const progressBar = document.getElementById('progressBar');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const maxScroll = Math.max(1, h.scrollHeight - h.clientHeight);
      const pct = (h.scrollTop / maxScroll) * 100;
      progressBar.style.width = pct + '%';
    });
  }

  // Dark / Light Mode toggle with safe localStorage
  const themeToggle = document.getElementById('themeToggle');
  const htmlEl = document.documentElement;

  try {
    const savedTheme = localStorage.getItem('ebookExcelTheme');
    if (savedTheme === 'dark') {
      htmlEl.classList.add('dark');
    } else if (savedTheme === 'light') {
      htmlEl.classList.remove('dark');
    }
  } catch (e) {
    // Ignore storage restrictions
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      htmlEl.classList.toggle('dark');
      try {
        localStorage.setItem('ebookExcelTheme', htmlEl.classList.contains('dark') ? 'dark' : 'light');
      } catch (e) {
        // Ignore storage restrictions
      }
    });
  }
});

// Copy formula helper
let toastTimer = null;
function showToast() {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.classList.remove('translate-y-20', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
    toast.classList.remove('translate-y-0', 'opacity-100');
  }, 2000);
}

function copyFormula(button) {
  const formula = button.getAttribute('data-formula');
  if (!formula) return;

  const tempInput = document.createElement('textarea');
  tempInput.value = formula;
  tempInput.style.position = 'fixed';
  tempInput.style.left = '-9999px';
  tempInput.style.top = '0';
  document.body.appendChild(tempInput);
  tempInput.focus();
  tempInput.select();

  try {
    document.execCommand('copy');
    const originalText = button.textContent;
    button.textContent = 'Tersalin!';
    button.classList.add('bg-emerald-600');
    showToast();
    setTimeout(() => {
      button.textContent = originalText;
      button.classList.remove('bg-emerald-600');
    }, 1400);
  } catch (err) {
    console.error('Gagal menyalin rumus:', err);
  } finally {
    document.body.removeChild(tempInput);
  }
}