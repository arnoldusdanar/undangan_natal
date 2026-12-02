/**
 * SCRIPT UNDANGAN NATAL GBI KARANG MULYA
 * - Dynamic URL Guest Name Parser (?to=Nama+Tamu)
 * - Canvas Falling Snow Animation
 * - Christmas Carol Synthesizer & Audio Player (Web Audio API fallback)
 * - Real-time Countdown Timer (1 Desember 2026, 17:00 WIB)
 * - Lightbox Image Modal
 * - Interactive RSVP & Guestbook (LocalStorage + API PHP)
 * - Committee WhatsApp Broadcast Generator
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================
  // 1. GUEST NAME PARSER FROM URL
  // ==========================================================
  const urlParams = new URLSearchParams(window.location.search);
  const rawGuestName = urlParams.get('to') || urlParams.get('nama') || urlParams.get('yth') || '';
  
  let formattedGuestName = 'Saudara/i yang Terkasih';
  if (rawGuestName.trim() !== '') {
    // Capitalize words nicely
    formattedGuestName = decodeURIComponent(rawGuestName)
      .replace(/\+/g, ' ')
      .trim();
  }

  const guestNameCover = document.getElementById('guestNameCover');
  const rsvpNameInput = document.getElementById('rsvpName');
  const inputGuestWA = document.getElementById('inputGuestWA');
  const inputBaseUrl = document.getElementById('inputBaseUrl');

  if (guestNameCover) guestNameCover.textContent = formattedGuestName;
  if (rsvpNameInput && rawGuestName) rsvpNameInput.value = formattedGuestName;
  if (inputGuestWA && rawGuestName) inputGuestWA.value = formattedGuestName;

  // Set default current base URL for sharing
  if (inputBaseUrl) {
    let currentUrl = window.location.href.split('?')[0];
    if (currentUrl.startsWith('file:///')) {
      currentUrl = 'http://localhost/undanganNatal';
    }
    inputBaseUrl.value = currentUrl;
  }

  // ==========================================================
  // 2. GOOGLE CALENDAR LINK
  // ==========================================================
  const btnCalendar = document.getElementById('btnCalendar');
  if (btnCalendar) {
    const title = encodeURIComponent("Ibadah Perayaan Natal GBI Karang Mulya");
    const details = encodeURIComponent("Ibadah Perayaan Natal GBI Karang Mulya\nTema: 'Terang di Tengah Kegelapan' (Yohanes 1:5)\nPembicara: Isno Pandowo, S.H., M.H., CGCAE");
    const location = encodeURIComponent("Gedung Gereja GBI Karang Mulya");
    // 1 Des 2026 17:00 WIB = 1 Des 2026 10:00 UTC
    const dates = "20261201T100000Z/20261201T140000Z";
    btnCalendar.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
  }

  // ==========================================================
  // 3. SNOW PARTICLES CANVAS
  // ==========================================================
  const canvas = document.getElementById('snowCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const flakes = [];
    const numFlakes = Math.min(width > 600 ? 55 : 30, 60);

    for (let i = 0; i < numFlakes; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.8 + 1,
        d: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.7 + 0.3,
        sway: Math.random() * 0.02
      });
    }

    let angle = 0;
    function renderSnow() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      angle += 0.01;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();

        f.y += f.d;
        f.x += Math.sin(angle + f.r) * 0.6;

        if (f.y > height) {
          f.y = -5;
          f.x = Math.random() * width;
        }
      }
      requestAnimationFrame(renderSnow);
    }
    renderSnow();
  }

  // ==========================================================
  // 4. CHRISTMAS CAROL MUSIC (Web Audio API Synth & File Player)
  // ==========================================================
  class ChristmasMusicPlayer {
    constructor() {
      this.isPlaying = false;
      this.audio = new Audio('assets/audio/natal.mp3');
      this.audio.loop = true;
      this.synthContext = null;
      this.synthActive = false;
      this.currentTimeout = null;

      // Melody: "Silent Night" (Malam Kudus) notes and durations
      // [Frequency in Hz, Duration in ms]
      this.melody = [
        [392.00, 750], [440.00, 250], [392.00, 500], // Sol La Sol
        [329.63, 1500],                               // Mi
        [392.00, 750], [440.00, 250], [392.00, 500], // Sol La Sol
        [329.63, 1500],                               // Mi
        [587.33, 1000], [587.33, 500],               // Re' Re'
        [493.88, 1500],                               // Si
        [523.25, 1000], [523.25, 500],               // Do' Do'
        [392.00, 1500],                               // Sol

        [440.00, 1000], [440.00, 500],               // La La
        [523.25, 750], [493.88, 250], [440.00, 500], // Do' Si La
        [392.00, 750], [440.00, 250], [392.00, 500], // Sol La Sol
        [329.63, 1500],                               // Mi

        [440.00, 1000], [440.00, 500],               // La La
        [523.25, 750], [493.88, 250], [440.00, 500], // Do' Si La
        [392.00, 750], [440.00, 250], [392.00, 500], // Sol La Sol
        [329.63, 1500],                               // Mi

        [587.33, 1000], [587.33, 500],               // Re' Re'
        [698.46, 750], [587.33, 250], [493.88, 500], // Fa' Re' Si
        [523.25, 1500],                               // Do'
        [659.25, 1500],                               // Mi'
        [523.25, 750], [392.00, 250], [329.63, 500], // Do' Sol Mi
        [392.00, 750], [349.23, 250], [293.66, 500], // Sol Fa Re
        [261.63, 2000]                                // Do
      ];
    }

    startMusic() {
      if (this.isPlaying) return;
      this.isPlaying = true;

      // Try playing mp3 first
      const playPromise = this.audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.updateUi(true);
          })
          .catch(() => {
            // If local mp3 not found or blocked, fall back to Web Audio API Music Box Synth!
            this.startSynth();
          });
      } else {
        this.startSynth();
      }
    }

    pauseMusic() {
      this.isPlaying = false;
      this.audio.pause();
      if (this.synthActive) {
        this.stopSynth();
      }
      this.updateUi(false);
    }

    toggle() {
      if (this.isPlaying) {
        this.pauseMusic();
      } else {
        this.startMusic();
      }
    }

    updateUi(playing) {
      const disc = document.getElementById('musicDisc');
      if (disc) {
        if (playing) {
          disc.classList.add('rotating');
        } else {
          disc.classList.remove('rotating');
        }
      }
    }

    startSynth() {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        if (!this.synthContext) {
          this.synthContext = new AudioContext();
        }
        if (this.synthContext.state === 'suspended') {
          this.synthContext.resume();
        }
        this.synthActive = true;
        this.playMelodyStep(0);
        this.updateUi(true);
      } catch (e) {
        console.warn('Synth playback failed:', e);
      }
    }

    stopSynth() {
      this.synthActive = false;
      if (this.currentTimeout) {
        clearTimeout(this.currentTimeout);
        this.currentTimeout = null;
      }
    }

    playMelodyStep(index) {
      if (!this.synthActive || !this.isPlaying) return;
      if (index >= this.melody.length) index = 0;

      const [freq, duration] = this.melody[index];
      this.playChime(freq, duration / 1000);

      this.currentTimeout = setTimeout(() => {
        this.playMelodyStep(index + 1);
      }, duration);
    }

    playChime(freq, dur) {
      if (!this.synthContext) return;
      const t = this.synthContext.currentTime;

      // Gentle celesta chime / bell sound
      const osc = this.synthContext.createOscillator();
      const gain = this.synthContext.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      // Warm overtone
      const osc2 = this.synthContext.createOscillator();
      const gain2 = this.synthContext.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, t);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      gain2.gain.setValueAtTime(0, t);
      gain2.gain.linearRampToValueAtTime(0.05, t + 0.02);
      gain2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.7);

      osc.connect(gain);
      osc2.connect(gain2);
      gain.connect(this.synthContext.destination);
      gain2.connect(this.synthContext.destination);

      osc.start(t);
      osc2.start(t);
      osc.stop(t + dur);
      osc2.stop(t + dur);
    }
  }

  const musicPlayer = new ChristmasMusicPlayer();

  // Floating Audio Toggle
  const audioControl = document.getElementById('audioControl');
  if (audioControl) {
    audioControl.addEventListener('click', () => {
      musicPlayer.toggle();
    });
  }

  // ==========================================================
  // 5. "BUKA UNDANGAN" COVER INTERACTION
  // ==========================================================
  const btnOpen = document.getElementById('btnOpenInvitation');
  const coverOverlay = document.getElementById('welcomeCover');

  if (btnOpen && coverOverlay) {
    btnOpen.addEventListener('click', () => {
      coverOverlay.classList.add('hide-cover');
      musicPlayer.startMusic();
      
      // Smooth scroll slightly to top of main content
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ==========================================================
  // 6. COUNTDOWN TIMER TO 1 DESEMBER 2026, 17:00:00 WIB
  // ==========================================================
  const targetDate = new Date('2026-12-01T17:00:00+07:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const diff = targetDate - now;

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (!daysEl) return;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  setInterval(updateCountdown, 1000);
  updateCountdown();

  // ==========================================================
  // 7. LIGHTBOX MODAL (Image Zoom)
  // ==========================================================
  window.openLightbox = function(src, caption) {
    const modal = document.getElementById('lightboxModal');
    const img = document.getElementById('lightboxImg');
    const cap = document.getElementById('lightboxCaption');
    if (modal && img) {
      img.src = src;
      if (cap) cap.textContent = caption || '';
      modal.classList.add('active');
    }
  };

  window.closeLightbox = function() {
    const modal = document.getElementById('lightboxModal');
    if (modal) modal.classList.remove('active');
  };

  const posterFrame = document.querySelector('.poster-frame');
  if (posterFrame) {
    posterFrame.addEventListener('click', () => {
      window.openLightbox('assets/images/poster.jpg', 'Undangan Ibadah Perayaan Natal GBI Karang Mulya 2026');
    });
  }

  // ==========================================================
  // 8. RSVP & GUESTBOOK (Local Storage + Backend Sync)
  // ==========================================================
  const rsvpForm = document.getElementById('rsvpForm');
  const messagesContainer = document.getElementById('messagesContainer');
  const rsvpCountEl = document.getElementById('rsvpCount');

  // Initial heartwarming Christmas wishes
  const initialMessages = [
    {
      name: "Pdt. Junjun & Keluarga",
      status: "Hadir",
      message: "Selamat menyambut Natal 2026 bagi seluruh jemaat dan sahabat terkasih. Kiranya Terang Kristus senantiasa memimpin setiap langkah hidup kita.",
      time: "24 Nov 2026, 09:15"
    },
    {
      name: "Panitia Natal GBI Karang Mulya",
      status: "Hadir",
      message: "Puji Tuhan, persiapan ibadah perayaan Natal berjalan dengan sukacita. Kami rindu bersekutu bersama Bapak/Ibu/Sdr/i sekalian dalam hadirat Tuhan.",
      time: "24 Nov 2026, 10:40"
    },
    {
      name: "Bpk. Chentauri S & Keluarga",
      status: "Hadir",
      message: "Mari kita bersama merayakan kelahiran Sang Terang Dunia. Tuhan Yesus memberkati kita semua melimpah-limpah!",
      time: "24 Nov 2026, 11:20"
    }
  ];

  function getStoredMessages() {
    const local = localStorage.getItem('gbi_natal_ucapan');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        return initialMessages;
      }
    }
    return initialMessages;
  }

  function saveStoredMessages(msgs) {
    localStorage.setItem('gbi_natal_ucapan', JSON.stringify(msgs));
  }

  function renderMessages(msgs) {
    if (!messagesContainer) return;
    messagesContainer.innerHTML = '';
    if (rsvpCountEl) rsvpCountEl.textContent = msgs.length;

    msgs.forEach(item => {
      const card = document.createElement('div');
      card.className = 'message-card';

      let statusBadge = '';
      if (item.status === 'Hadir') {
        statusBadge = '<span class="badge-status badge-hadir">Hadir</span>';
      } else if (item.status === 'Masih Diusahakan') {
        statusBadge = '<span class="badge-status badge-ragu">Diusahakan</span>';
      } else {
        statusBadge = '<span class="badge-status badge-tidak">Berhalangan</span>';
      }

      card.innerHTML = `
        <div class="msg-header">
          <span class="msg-name">${escapeHtml(item.name)}</span>
          ${statusBadge}
        </div>
        <p class="msg-text">${escapeHtml(item.message)}</p>
        <span class="msg-time"><i class="fa-regular fa-clock"></i> ${escapeHtml(item.time)}</span>
      `;
      messagesContainer.appendChild(card);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Load and render
  let messages = getStoredMessages();
  renderMessages(messages);

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('rsvpName').value.trim();
      const status = document.getElementById('rsvpStatus').value;
      const message = document.getElementById('rsvpMessage').value.trim();

      if (!name || !message) return;

      const dateNow = new Date();
      const timeStr = dateNow.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }) + ', ' + String(dateNow.getHours()).padStart(2, '0') + ':' + String(dateNow.getMinutes()).padStart(2, '0');

      const newMessage = {
        name: name,
        status: status,
        message: message,
        time: timeStr
      };

      messages.unshift(newMessage);
      saveStoredMessages(messages);
      renderMessages(messages);

      // If on server, try sending to PHP api
      fetch('api_ucapan.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMessage)
      }).catch(() => {
        // Safe to ignore on static file
      });

      // Clear input message
      document.getElementById('rsvpMessage').value = '';
      alert('Terima kasih atas konfirmasi kehadiran dan doa berkat yang telah disampaikan!');
    });
  }

  // ==========================================================
  // 9. WHATSAPP BROADCAST GENERATOR (Tool for Committee)
  // ==========================================================
  const btnCopyBroadcast = document.getElementById('btnCopyBroadcast');
  const btnShareWA = document.getElementById('btnShareWA');
  const copyAlert = document.getElementById('copyAlert');

  function generateBroadcastText() {
    const guestInput = document.getElementById('inputGuestWA').value.trim() || 'Bapak/Ibu/Saudara/i';
    let base = document.getElementById('inputBaseUrl').value.trim();
    if (!base) base = 'http://localhost/undanganNatal';

    // Encode guest name for URL
    const guestParam = encodeURIComponent(guestInput);
    const linkWithParam = `${base}?to=${guestParam}`;

    // Elegant, festive, official WhatsApp Broadcast format
    const broadcastMsg = 
`🕊️ *SHALOM - UNDANGAN PERAYAAN NATAL 2026* 🎄
*GBI KARANG MULYA*

Kepada Yth.
*${guestInput}*
di Tempat

Salam sejahtera dalam kasih Tuhan kita Yesus Kristus,

Dengan penuh sukacita dan ucapan syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir bersekutu bersama dalam:

🌟 *IBADAH & PERAYAAN NATAL GBI KARANG MULYA* 🌟

📖 *Tema:*
_"Terang di Tengah Kegelapan"_ (Yohanes 1:5)

🎙️ *Pembicara:*
*Isno Pandowo, S.H., M.H., CGCAE*

🗓️ *Hari/Tanggal:*
Selasa, 1 Desember 2026

⏰ *Pukul:*
17.00 WIB s/d Selesai

📍 *Tempat:*
*Gedung Gereja GBI Karang Mulya*

━━━━━━━━━━━━━━━━━━━
✉️ *Buka Undangan Digital & Informasi Lengkap di Link Berikut:*
👉 ${linkWithParam}
━━━━━━━━━━━━━━━━━━━

Suatu kehormatan dan sukacita besar bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir bersama kami merayakan kelahiran Sang Juru Selamat.

Tuhan Yesus memberkati senantiasa.

*Salam & Hormat Kami,*
• *Pdt. Junjun* (Gembala Sidang)
• *Bpk. Chentauri S* (Ketua Panitia)
• *Bpk. Jaryanto* (Sekretaris Panitia)
_Keluarga Besar GBI Karang Mulya_`;

    return { text: broadcastMsg, link: linkWithParam };
  }

  if (btnCopyBroadcast) {
    btnCopyBroadcast.addEventListener('click', () => {
      const data = generateBroadcastText();
      navigator.clipboard.writeText(data.text).then(() => {
        if (copyAlert) {
          copyAlert.style.display = 'block';
          setTimeout(() => {
            copyAlert.style.display = 'none';
          }, 4500);
        }
      }).catch(err => {
        // Fallback copy
        const temp = document.createElement('textarea');
        temp.value = data.text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        if (copyAlert) {
          copyAlert.style.display = 'block';
          setTimeout(() => {
            copyAlert.style.display = 'none';
          }, 4500);
        }
      });
    });
  }

  if (btnShareWA) {
    btnShareWA.addEventListener('click', () => {
      const data = generateBroadcastText();
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(data.text)}`;
      window.open(waUrl, '_blank');
    });
  }

});
