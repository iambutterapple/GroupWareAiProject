const toast = document.getElementById('toast');
let toastTimer;
// 대시보드의 짧은 안내를 표시합니다. 새 안내가 오면 이전 숨김 타이머를 취소합니다.
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}
// 로그인한 회원 정보를 받아 대시보드 상단에 표시합니다.
async function loadMyProfile() {
  try {
    const response = await fetch('/api/me');
    // 세션이 만료되어 로그인 화면으로 이동된 경우에도 다시 로그인하게 합니다.
    if (response.redirected || response.status === 401) {
      window.location.href = '/';
      return;
    }
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('회원 정보 조회 실패');
    }
    const member = await response.json();
    document.getElementById('profileInitial').textContent = member.name?.charAt(0) || '·';
    document.getElementById('profileName').textContent = member.name || '회원';
    document.getElementById('profileDetails').textContent = [member.buseo, member.job].filter(Boolean).join(' · ');
    document.getElementById('welcomeName').textContent = member.name ? `안녕하세요, ${member.name}님` : '안녕하세요';
  } catch (error) {
    document.getElementById('profileDetails').textContent = '정보 조회 실패';
    showToast('회원 정보를 불러오지 못했습니다.');
  }
}
loadMyProfile();
// 브라우저의 현재 날짜를 대시보드 상단에 표시합니다.
const today = new Date();
document.getElementById('todayLabel').textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(today).toUpperCase();
// 메뉴 선택 상태를 바꾸고 해당 화면 영역으로 스크롤합니다.
document.querySelectorAll('.nav-item').forEach(item => item.addEventListener('click', () => {
  document.querySelectorAll('.nav-item').forEach(link => link.classList.remove('active'));
  item.classList.add('active');
  if (window.innerWidth <= 800) closeMenu();
  const target = document.getElementById(item.dataset.section);
  if (target && item.dataset.section !== 'dashboard') target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));
document.getElementById('createButton').addEventListener('click', () => showToast('새 문서 작성 기능을 연결할 수 있어요.'));
document.getElementById('askAi').addEventListener('click', () => showToast('AI 챗봇 기능을 여기에 연결할 수 있어요.'));
// 모바일에서는 메뉴와 배경을 함께 열고 닫습니다.
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
function closeMenu() { sidebar.classList.remove('open'); overlay.classList.remove('show'); }
document.getElementById('menuToggle').addEventListener('click', () => { sidebar.classList.toggle('open'); overlay.classList.toggle('show'); });
overlay.addEventListener('click', closeMenu);
document.querySelector('.search-button').addEventListener('click', () => showToast('검색 기능을 다음 단계에서 연결해 보세요.'));
document.querySelector('.notification-button').addEventListener('click', () => showToast('새 알림이 없습니다.'));
const logoutButton = document.createElement('button');
// 대시보드 상단에 로그아웃 버튼을 추가하고 서버의 세션 종료 요청을 보냅니다.
logoutButton.type = 'button';
logoutButton.className = 'search-label';
logoutButton.textContent = '로그아웃';
logoutButton.addEventListener('click', async () => {
  try {
    // 로그아웃도 상태를 변경하는 POST이므로 최신 CSRF 토큰을 받습니다.
    const tokenResponse = await fetch('/api/csrf');
    if (!tokenResponse.ok) throw new Error('csrf');
    const csrf = await tokenResponse.json();
    const response = await fetch('/api/logout', { method: 'POST', headers: { [csrf.headerName]: csrf.token } });
    if (!response.ok) throw new Error('logout');
    window.location.href = '/'; // 서버가 세션을 종료하면 로그인 화면으로 돌아갑니다.
  } catch (error) {
    showToast('로그아웃하지 못했습니다. 다시 시도해 주세요.');
  }
});
document.querySelector('.top-actions')?.appendChild(logoutButton);
