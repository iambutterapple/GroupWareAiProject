const toast = document.getElementById('toast');
let toastTimer;
let isProgramAdmin = false;
let roleOnlyView = false;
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
    isProgramAdmin = member.manager === '03';
    document.getElementById('profileInitial').textContent = member.name?.charAt(0) || '·';
    document.getElementById('profileName').textContent = member.name || '회원';
    document.getElementById('profileDetails').textContent = [departmentName(member.buseo), jobName(member.job)].filter(Boolean).join(' · ');
    document.getElementById('welcomeName').textContent = member.name ? `안녕하세요, ${member.name}님` : '안녕하세요';
    // 메뉴 표시는 화면 편의 기능입니다. 실제 API 권한은 서버에서 검사해야 합니다.
    document.getElementById('adminMenu').hidden = !['02', '03'].includes(member.manager);
    document.getElementById('adminCaption').hidden = !['02', '03'].includes(member.manager);
    document.querySelector('.admin-only').hidden = member.manager !== '03';
  } catch (error) {
    document.getElementById('profileDetails').textContent = '정보 조회 실패';
    showToast('회원 정보를 불러오지 못했습니다.');
  }
}
loadMyProfile();
const adminPages = {
  members: ['직원 관리', '직원 등록, 수정, 퇴사 처리를 연결할 화면입니다.'],
  approval: ['전자결재 설정', '결재 관련 관리 기능을 연결할 화면입니다.'],
  schedule: ['일정 관리', '공용 일정 관리 기능을 연결할 화면입니다.'],
  board: ['공지 관리', '공지 등록과 수정 기능을 연결할 화면입니다.'],
  system: ['시스템·권한 관리', '프로그램 설정과 권한 관리 기능을 연결할 화면입니다.']
};
async function loadMembers() {
  const body = document.getElementById('memberListBody');
  const message = document.getElementById('memberListMessage');
  body.replaceChildren();
  message.textContent = '직원 목록을 불러오는 중입니다.';
  try {
    const response = await fetch('/api/members');
    if (!response.ok || response.redirected || !response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('직원 목록 조회 실패');
    }
    const members = await response.json();
    for (const member of members) {
      const row = document.createElement('tr');
      for (const value of [member.sabun, member.name, departmentName(member.buseo), jobName(member.job)]) {
        const cell = document.createElement('td');
        cell.textContent = value || '—';
        row.appendChild(cell);
      }
      const roleCell = document.createElement('td');
      const roleBadge = document.createElement('span');
      roleBadge.className = 'role-badge';
      roleBadge.textContent = roleName(member.manager);
      roleCell.appendChild(roleBadge);
      row.appendChild(roleCell);
      const actionCell = document.createElement('td');
      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'member-secondary member-edit-button';
      editButton.textContent = '수정';
      editButton.addEventListener('click', () => openEditMember(member));
      if (!roleOnlyView) actionCell.appendChild(editButton);
      if (isProgramAdmin && member.manager !== '03') {
        const roleButton = document.createElement('button');
        roleButton.type = 'button';
        roleButton.className = 'member-secondary member-edit-button';
        roleButton.textContent = '권한 변경';
        roleButton.addEventListener('click', () => openRoleDialog(member));
        actionCell.appendChild(roleButton);
      }
      row.appendChild(actionCell);
      body.appendChild(row);
    }
    message.textContent = members.length ? '' : '등록된 직원이 없습니다.';
  } catch (error) {
    message.textContent = '직원 목록을 불러오지 못했습니다.';
  }
}

function roleName(code) {
  return { '01': '일반 사용자', '02': '경영팀 담당자', '03': '프로그램 관리자' }[code] || '미지정';
}
const roleDialog = document.getElementById('roleDialog');
const roleForm = document.getElementById('roleForm');
let roleTarget = null;
function openRoleDialog(member) {
  if (!isProgramAdmin || member.manager === '03') return;
  roleTarget = member;
  document.getElementById('roleMemberName').textContent = `${member.name} · ${member.sabun}`;
  document.getElementById('roleSelect').value = member.manager || '';
  document.getElementById('roleError').hidden = true;
  roleDialog.showModal();
}
document.getElementById('closeRoleDialog').addEventListener('click', () => roleDialog.close());
document.getElementById('cancelRole').addEventListener('click', () => roleDialog.close());
roleDialog.addEventListener('close', () => { roleTarget = null; });
roleForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!roleTarget) return;
  const targetId = roleTarget.sabun;
  const manager = document.getElementById('roleSelect').value;
  const errorBox = document.getElementById('roleError');
  const save = document.getElementById('saveRole');
  errorBox.hidden = true;
  save.disabled = true;
  try {
    const tokenResponse = await fetch('/api/csrf');
    if (!tokenResponse.ok || tokenResponse.redirected) throw new Error('로그인 상태를 확인해 주세요.');
    const csrf = await tokenResponse.json();
    const response = await fetch('/api/members/' + encodeURIComponent(targetId) + '/role', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', [csrf.headerName]: csrf.token },
      body: JSON.stringify({ manager })
    });
    if (response.redirected || response.status === 401) throw new Error('로그인이 만료되었습니다.');
    if (response.status === 403) throw new Error('프로그램 관리자만 권한을 변경할 수 있습니다.');
    if (!response.ok) throw new Error(`권한 변경에 실패했습니다. (HTTP ${response.status})`);
    roleDialog.close();
    showToast('시스템 권한이 변경되었습니다.');
    await loadMembers();
  } catch (error) {
    errorBox.textContent = error instanceof TypeError ? '서버에 연결하지 못했습니다.' : error.message;
    errorBox.hidden = false;
  } finally {
    save.disabled = false;
  }
});

// 직원 등록 창에서 입력한 정보를 서버에 전달합니다.
const memberDialog = document.getElementById('memberDialog');
const memberForm = document.getElementById('memberForm');
// 저장된 부서 코드를 화면에 표시할 이름으로 바꿉니다. 기존 부서명도 그대로 표시합니다.
function departmentName(code) {
  const oldCodes = { '01': 'MGT', '02': 'MKT', '03': 'DEV', '04': 'SALES', '05': 'HR' };
  const currentCode = oldCodes[code] || code;
  const option = Array.from(document.getElementById('departmentSelect').options)
    .find(item => item.value === currentCode && item.value);
  return option ? option.textContent : code;
}
function jobName(code) {
  const option = Array.from(document.getElementById('jobSelect').options)
    .find(item => item.value === code && item.value);
  return option ? option.textContent : code;
}
const memberFormError = document.getElementById('memberFormError');
const submitMemberForm = document.getElementById('submitMemberForm');
let editingMember = null;
const jobRanks = { STAFF: 1, ASSOCIATE: 2, MANAGER: 3, DEPUTY_MANAGER: 4, GENERAL_MANAGER: 5 };
const jobSelect = document.getElementById('jobSelect');
function resetMemberMode() {
  editingMember = null;
  document.getElementById('memberDialogTitle').textContent = '새 직원 등록';
  document.getElementById('memberDialogDescription').textContent = '직원 정보를 입력하세요. 사번은 등록할 때 자동으로 발급됩니다.';
  document.querySelectorAll('.member-password').forEach(label => {
    label.hidden = false;
    label.querySelector('input').disabled = false;
  });
  document.querySelector('.member-note').textContent = '일반 사용자 권한으로 등록합니다.';
  submitMemberForm.textContent = '직원 등록';
  submitMemberForm.disabled = false;
  Array.from(jobSelect.options).forEach(option => { option.disabled = !option.value; });
}
function openEditMember(member) {
  if (member.email == null) {
    showToast('이메일 정보를 불러오지 못했습니다. 서버를 재시작하고 새로고침해 주세요.');
    return;
  }
  resetMemberMode();
  memberForm.reset();
  editingMember = member;
  memberForm.elements.name.value = member.name || '';
  memberForm.elements.email.value = member.email || '';
  const oldDepartments = { '01': 'MGT', '02': 'MKT', '03': 'DEV', '04': 'SALES', '05': 'HR' };
  memberForm.elements.buseo.value = oldDepartments[member.buseo] || member.buseo;
  jobSelect.value = member.job;
  const rank = jobRanks[member.job];
  Array.from(jobSelect.options).forEach(option => {
    option.disabled = !rank || !jobRanks[option.value] || jobRanks[option.value] < rank;
  });
  document.querySelectorAll('.member-password').forEach(label => {
    label.hidden = true;
    label.querySelector('input').disabled = true;
  });
  document.getElementById('memberDialogTitle').textContent = '직원 정보 수정';
  document.getElementById('memberDialogDescription').textContent = `사번 ${member.sabun} 직원의 정보를 수정합니다.`;
  document.querySelector('.member-note').textContent = rank
    ? '현재 직급과 같거나 높은 직급만 선택할 수 있습니다.'
    : '팀장·대표 직책은 현재 서버의 직급 비교 기준이 없어 수정할 수 없습니다.';
  submitMemberForm.textContent = '수정 저장';
  submitMemberForm.disabled = !rank;
  memberFormError.hidden = true;
  memberDialog.showModal();
}
function closeMemberDialog() { memberDialog.close(); }
document.getElementById('openMemberForm').addEventListener('click', () => {
  resetMemberMode();
  memberForm.reset();
  memberFormError.hidden = true;
  memberDialog.showModal();
});
document.getElementById('closeMemberForm').addEventListener('click', closeMemberDialog);
document.getElementById('cancelMemberForm').addEventListener('click', closeMemberDialog);
memberDialog.addEventListener('close', () => { memberForm.reset(); resetMemberMode(); });
memberForm.addEventListener('submit', async event => {
  event.preventDefault();
  const form = new FormData(memberForm);
  memberFormError.hidden = true;
  function showFormError(message) {
    memberFormError.textContent = message;
    memberFormError.hidden = false;
  }
  if (editingMember) {
    const changes = {
      name: form.get('name').trim(), email: form.get('email').trim(),
      buseo: form.get('buseo'), job: form.get('job')
    };
    if (!changes.name || !changes.email || !changes.buseo || !changes.job) {
      showFormError('이름, 이메일, 부서, 직급을 확인해 주세요.');
      return;
    }
    submitMemberForm.disabled = true;
    submitMemberForm.textContent = '저장 중…';
    try {
      const tokenResponse = await fetch('/api/csrf');
      if (!tokenResponse.ok || tokenResponse.redirected) throw new Error('로그인 상태를 확인해 주세요.');
      const csrf = await tokenResponse.json();
      const response = await fetch('/api/members/' + encodeURIComponent(editingMember.sabun), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', [csrf.headerName]: csrf.token },
        body: JSON.stringify(changes)
      });
      if (response.redirected || response.status === 401) throw new Error('로그인이 만료되었습니다.');
      if (response.status === 403) throw new Error('수정 권한이 없거나 요청이 만료되었습니다.');
      if (!response.ok) throw new Error(`수정하지 못했습니다. (HTTP ${response.status}) STS 콘솔을 확인해 주세요.`);
      closeMemberDialog();
      showToast('직원 정보가 수정되었습니다.');
      await loadMembers();
    } catch (error) {
      showFormError(error instanceof TypeError ? '서버에 연결하지 못했습니다.' : error.message);
    } finally {
      submitMemberForm.disabled = false;
      submitMemberForm.textContent = editingMember ? '수정 저장' : '직원 등록';
    }
    return;
  }
  if (form.get('password') !== form.get('confirmPassword')) {
    showFormError('비밀번호가 서로 일치하지 않습니다.');
    return;
  }
  if (new TextEncoder().encode(form.get('password')).length > 72) {
    showFormError('비밀번호는 UTF-8 기준 72바이트 이하여야 합니다.');
    return;
  }
  const member = {
    name: form.get('name').trim(), email: form.get('email').trim(),
    buseo: form.get('buseo').trim(), job: form.get('job').trim(),
    password: form.get('password'), manager: '01', status: 'ACTIVE'
  };
  if (!member.name || !member.buseo || !member.job) {
    showFormError('이름, 부서, 직책을 입력해 주세요.');
    return;
  }
  submitMemberForm.disabled = true;
  submitMemberForm.textContent = '등록 중…';
  try {
    const tokenResponse = await fetch('/api/csrf');
    if (!tokenResponse.ok || tokenResponse.redirected) throw new Error('로그인 상태를 확인해 주세요.');
    const csrf = await tokenResponse.json();
    const response = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', [csrf.headerName]: csrf.token },
      body: JSON.stringify(member)
    });
    if (response.redirected || response.status === 401) throw new Error('로그인이 만료되었습니다. 다시 로그인해 주세요.');
    if (response.status === 403) throw new Error('등록 권한이 없거나 요청이 만료되었습니다. 다시 로그인해 주세요.');
    if (response.status === 409) throw new Error('이미 등록된 이메일 또는 사번입니다. 정보를 확인해 주세요.');
    if (response.status === 400) throw new Error('입력 정보가 올바르지 않습니다. 부서, 직책, 비밀번호를 확인해 주세요.');
    if (!response.ok) throw new Error(`서버에서 등록하지 못했습니다. (HTTP ${response.status}) STS 콘솔의 오류를 확인해 주세요.`);
    closeMemberDialog();
    showToast('직원 등록이 완료되었습니다.');
    await loadMembers();
  } catch (error) {
    showFormError(error instanceof TypeError ? '서버에 연결하지 못했습니다. 다시 시도해 주세요.' : error.message);
  } finally {
    submitMemberForm.disabled = false;
    submitMemberForm.textContent = '직원 등록';
  }
});
document.querySelectorAll('[data-admin-page]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-admin-page]').forEach(item => item.classList.toggle('selected', item === button));
  document.getElementById('adminMenu').classList.add('current');
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  const page = adminPages[button.dataset.adminPage];
  document.getElementById('adminPageTitle').textContent = page[0];
  document.getElementById('adminPageDescription').textContent = page[1];
  document.getElementById('dashboardContent').hidden = true;
  document.getElementById('adminWorkspace').hidden = false;
  roleOnlyView = button.dataset.adminPage === 'system';
  document.getElementById('memberListArea').hidden = !['members', 'system'].includes(button.dataset.adminPage);
  document.getElementById('openMemberForm').hidden = roleOnlyView;
  document.querySelector('.members-toolbar h2').textContent = roleOnlyView ? '직원별 권한' : '직원 목록';
  document.querySelector('.members-toolbar p').textContent = roleOnlyView
    ? '직원의 현재 시스템 권한을 확인하고 변경하세요.' : '등록된 직원 정보를 확인하고 새 직원을 추가하세요.';
  if (['members', 'system'].includes(button.dataset.adminPage)) loadMembers();
  closeMenu();
  window.scrollTo(0, 0);
}));
function showDashboard() {
  document.getElementById('adminMenu').classList.remove('current');
  document.querySelectorAll('[data-admin-page]').forEach(item => item.classList.remove('selected'));
  document.getElementById('dashboardContent').hidden = false;
  document.getElementById('adminWorkspace').hidden = true;
}
document.getElementById('backToDashboard').addEventListener('click', showDashboard);
// 브라우저의 현재 날짜를 대시보드 상단에 표시합니다.
const today = new Date();
document.getElementById('todayLabel').textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(today).toUpperCase();
// 메뉴 선택 상태를 바꾸고 해당 화면 영역으로 스크롤합니다.
document.querySelectorAll('.nav-item').forEach(item => item.addEventListener('click', () => {
  showDashboard();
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
