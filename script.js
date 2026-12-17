// Christmas Wonderland — interactions, quiz, QR code and snowfall
const canvas = document.getElementById('snow');
const ctx = canvas.getContext('2d');
let flakes = [];
let width = 0, height = 0;
function resizeSnow() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth; height = window.innerHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  flakes = Array.from({length: Math.min(100, Math.floor(width / 10))}, () => ({
    x: Math.random() * width, y: Math.random() * height,
    r: Math.random() * 2.2 + .5, speed: Math.random() * 1 + .35,
    drift: Math.random() * .7 - .35, opacity: Math.random() * .55 + .2
  }));
}
function drawSnow() {
  ctx.clearRect(0, 0, width, height);
  for (const f of flakes) {
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,250,235,${f.opacity})`; ctx.fill();
    f.y += f.speed; f.x += f.drift + Math.sin(f.y * .01) * .18;
    if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
    if (f.x > width + 5) f.x = -5;
    if (f.x < -5) f.x = width + 5;
  }
  requestAnimationFrame(drawSnow);
}
window.addEventListener('resize', resizeSnow);
resizeSnow(); drawSnow();

// Mobile navigation
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false');
}));

// Reveal sections as they enter the viewport
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  });
}, {threshold: .12});
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Highlight current navigation item
const sections = [...document.querySelectorAll('main section[id]')];
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, {rootMargin: '-35% 0px -55% 0px'});
sections.forEach(section => navObserver.observe(section));

// Christmas quiz
const questions = [
  {q:'วันคริสต์มาสตรงกับวันที่เท่าไร?',a:['1 มกราคม','25 ธันวาคม','31 ธันวาคม','14 กุมภาพันธ์'],correct:1,why:'วันที่ 25 ธันวาคมเป็นวันคริสต์มาส'},
  {q:'ต้นไม้ชนิดใดนิยมใช้เป็นต้นคริสต์มาส?',a:['ต้นสน','ต้นมะพร้าว','ต้นไผ่','ต้นกระบองเพชร'],correct:0,why:'ต้นสนเป็นไม้เขียวชอุ่มที่นิยมใช้ตกแต่งในเทศกาลนี้'},
  {q:'ซานตาคลอสมีแรงบันดาลใจส่วนหนึ่งจากใคร?',a:['กษัตริย์อาเธอร์','นักบุญนิโคลัส','โรบินฮู้ด','นักสำรวจ'],correct:1,why:'นักบุญนิโคลัสมีชื่อเสียงด้านการให้และความเมตตา'},
  {q:'สีใดเป็นสีที่พบได้บ่อยในการตกแต่งคริสต์มาส?',a:['เขียวและแดง','ม่วงและส้ม','ฟ้าและชมพู','ดำและเทา'],correct:0,why:'สีเขียวและแดงเป็นคู่สีคลาสสิกของคริสต์มาส'},
  {q:'สิ่งใดมักประดับไว้บนยอดต้นคริสต์มาส?',a:['พระจันทร์','ระฆังใหญ่','ดาว','ลูกบอลหิมะ'],correct:2,why:'ดาวเป็นสัญลักษณ์ที่นิยมวางไว้บนยอดต้นคริสต์มาส'}
];
let current = 0, score = 0, answered = false;
const questionText = document.getElementById('questionText');
const answersBox = document.getElementById('answers');
const nextButton = document.getElementById('nextQuestion');
const feedback = document.getElementById('quizFeedback');
function renderQuestion() {
  answered = false;
  const item = questions[current];
  document.getElementById('questionCount').textContent = `QUESTION ${String(current + 1).padStart(2,'0')} / 05`;
  document.getElementById('scoreLabel').textContent = `SCORE ${score}`;
  document.getElementById('progressFill').style.width = `${(current + 1) / questions.length * 100}%`;
  questionText.textContent = item.q;
  feedback.textContent = '';
  nextButton.disabled = true;
  nextButton.innerHTML = current === questions.length - 1 ? 'ดูผลคะแนน <span>→</span>' : 'คำถามถัดไป <span>→</span>';
  answersBox.innerHTML = '';
  item.a.forEach((answer, index) => {
    const button = document.createElement('button');
    button.className = 'answer-btn'; button.type = 'button'; button.textContent = answer;
    button.addEventListener('click', () => chooseAnswer(index));
    answersBox.appendChild(button);
  });
}
function chooseAnswer(index) {
  if (answered) return;
  answered = true;
  const item = questions[current];
  [...answersBox.children].forEach((button, i) => {
    button.disabled = true;
    if (i === item.correct) button.classList.add('correct');
    else if (i === index) button.classList.add('wrong');
  });
  if (index === item.correct) { score++; feedback.textContent = '✓ ถูกต้อง! ' + item.why; }
  else feedback.textContent = 'ยังไม่ถูกนะ — ' + item.why;
  document.getElementById('scoreLabel').textContent = `SCORE ${score}`;
  nextButton.disabled = false;
}
nextButton.addEventListener('click', () => {
  if (!answered) return;
  if (current < questions.length - 1) { current++; renderQuestion(); }
  else {
    questionText.textContent = 'การเดินทางแห่งคริสต์มาสของคุณจบแล้ว';
    answersBox.innerHTML = '';
    feedback.textContent = '';
    document.getElementById('questionCount').textContent = 'YOUR RESULT';
    nextButton.hidden = true;
    const result = document.getElementById('quizResult');
    result.hidden = false;
    const message = score === 5 ? 'ยอดเยี่ยม! คุณคือ Christmas Expert ✨' : score >= 3 ? 'เก่งมาก! คุณรู้จักคริสต์มาสดีเลย 🎄' : 'ลองเรียนรู้เกร็ดคริสต์มาสแล้วกลับมาเล่นใหม่นะ ❄';
    result.textContent = `คุณได้ ${score} / 5 คะแนน — ${message}`;
    const restart = document.createElement('button');
    restart.className = 'outline-button'; restart.textContent = 'เล่นอีกครั้ง ↻';
    restart.addEventListener('click', () => {
      current = 0; score = 0; nextButton.hidden = false; result.hidden = true; renderQuestion();
    });
    result.appendChild(document.createElement('br')); result.appendChild(restart);
  }
});
renderQuestion();

// QR code points to the current published URL. On localhost, it points to the local address.
const currentUrl = window.location.href;
document.getElementById('siteUrl').textContent = currentUrl;
document.getElementById('qrImage').src = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data=${encodeURIComponent(currentUrl)}`;
document.getElementById('shareButton').addEventListener('click', async () => {
  const button = document.getElementById('shareButton');
  try {
    if (navigator.share) await navigator.share({title: 'Christmas Wonderland', text: 'มาสัมผัสมนตร์เสน่ห์แห่งคริสต์มาสด้วยกัน', url: currentUrl});
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(currentUrl);
      button.textContent = 'คัดลอกลิงก์แล้ว ✓';
      setTimeout(() => button.textContent = 'แชร์เว็บไซต์ ↗', 2200);
    } else window.prompt('คัดลอกลิงก์เว็บไซต์นี้', currentUrl);
  } catch (error) {
    if (error.name !== 'AbortError') window.prompt('คัดลอกลิงก์เว็บไซต์นี้', currentUrl);
  }
});
