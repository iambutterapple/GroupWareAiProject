const toast = document.getElementById('toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}
const today = new Date();
document.getElementById('todayLabel').textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(today).toUpperCase();
document.querySelectorAll('.nav-item').forEach(item => item.addEventListener('click', () => {
  document.querySelectorAll('.nav-item').forEach(link => link.classList.remove('active'));
  item.classList.add('active');
  if (window.innerWidth <= 800) closeMenu();
  const target = document.getElementById(item.dataset.section);
  if (target && item.dataset.section !== 'dashboard') target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));
document.getElementById('createButton').addEventListener('click', () => showToast('새 문서 작성 기능을 연결할 수 있어요.'));
document.getElementById('askAi').addEventListener('click', () => showToast('AI 챗봇 기능을 여기에 연결할 수 있어요.'));
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
function closeMenu() { sidebar.classList.remove('open'); overlay.classList.remove('show'); }
document.getElementById('menuToggle').addEventListener('click', () => { sidebar.classList.toggle('open'); overlay.classList.toggle('show'); });
overlay.addEventListener('click', closeMenu);
document.querySelector('.search-button').addEventListener('click', () => showToast('검색 기능을 다음 단계에서 연결해 보세요.'));
document.querySelector('.notification-button').addEventListener('click', () => showToast('새 알림이 없습니다.'));
