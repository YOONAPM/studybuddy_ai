// 프로토타입용: 필요한 함수들을 직접 구현
function checkAuth() {
  const token = localStorage.getItem('authToken');
  return !!token;
}

function logout() {
  if (confirm('로그아웃 하시겠습니까?')) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    window.location.href = 'login.html';
  }
}

// 전역 변수
let currentCategory = '';
let currentPage = 1;
let totalPages = 1;
let currentPostId = null;

// 카테고리 한글 매핑
const categoryNames = {
  study: '📖 학습',
  motivation: '💪 동기부여',
  group: '👥 스터디 그룹',
  question: '❓ 질문',
  general: '💬 자유'
};

// 더미 게시글 데이터 (프로토타입용)
const dummyPosts = [
  {
    id: '1',
    category: 'study',
    title: '영어 단어 암기법 공유합니다!',
    content: '저는 매일 아침 30분씩 영단어를 공부하는데요, 연상법을 사용하니까 정말 효과가 좋더라고요. 예를 들어 embarrass(당황하다)는 "엠바라스"를 "엠바고래가 쓰러져서 당황"으로 외웠어요. 여러분도 자신만의 연상법을 만들어보세요!',
    author: { name: '영어왕김민수', _id: 'user1' },
    views: 234,
    likes: ['u1', 'u2', 'u3', 'u4', 'u5'],
    commentCount: 12,
    createdAt: new Date('2025-01-10T09:30:00').toISOString()
  },
  {
    id: '2',
    category: 'motivation',
    title: '수능 D-100 모두 파이팅!',
    content: '100일 남았습니다! 지금부터가 진짜 시작이에요. 힘들 때마다 대학 캠퍼스를 걷는 나를 상상하며 버텼어요. 우리 모두 꿈을 이뤄요! 💪',
    author: { name: '파이팅맨', _id: 'user2' },
    views: 456,
    likes: ['u1', 'u2', 'u3'],
    commentCount: 28,
    createdAt: new Date('2025-01-11T14:20:00').toISOString()
  },
  {
    id: '3',
    category: 'group',
    title: '[모집] 수학 스터디원 구합니다 (오프라인)',
    content: '안녕하세요! 서울 강남역 근처에서 주 3회 수학 스터디를 진행하려고 합니다. 현재 3명이고 2명 더 모집해요. 미적분 같이 공부하실 분 댓글 주세요!',
    author: { name: '스터디장', _id: 'user3' },
    views: 189,
    likes: ['u1', 'u2'],
    commentCount: 15,
    createdAt: new Date('2025-01-11T10:15:00').toISOString()
  },
  {
    id: '4',
    category: 'question',
    title: '수학 확률 문제 질문이요',
    content: '주머니에 빨간 공 3개, 파란 공 2개가 있을 때, 2개를 동시에 꺼낼 때 같은 색일 확률을 구하는 문제인데요. 답은 4/10인데 과정을 모르겠어요 ㅠㅠ 설명 부탁드립니다!',
    author: { name: '수포자탈출', _id: 'user4' },
    views: 312,
    likes: ['u1'],
    commentCount: 8,
    createdAt: new Date('2025-01-11T16:45:00').toISOString()
  },
  {
    id: '5',
    category: 'general',
    title: '오늘 공부 6시간 했다!',
    content: '아침 9시부터 저녁 6시까지 쉬는 시간 빼고 순수 공부시간 6시간! 뿌듯하네요. 내일도 화이팅!',
    author: { name: '열공러', _id: 'user5' },
    views: 145,
    likes: ['u1', 'u2', 'u3', 'u4'],
    commentCount: 5,
    createdAt: new Date('2025-01-11T18:30:00').toISOString()
  },
  {
    id: '6',
    category: 'study',
    title: '국어 비문학 독해 팁',
    content: '비문학은 첫 문장과 마지막 문장이 정말 중요해요! 각 문단의 핵심을 찾는 연습을 하면 속도도 빨라지고 정확도도 올라갑니다. 처음엔 시간이 걸려도 꾸준히 연습하세요!',
    author: { name: '국어고수', _id: 'user6' },
    views: 567,
    likes: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7'],
    commentCount: 19,
    createdAt: new Date('2025-01-10T11:20:00').toISOString()
  },
  {
    id: '7',
    category: 'motivation',
    title: '포기하고 싶을 때 읽어보세요',
    content: '저도 작년에 재수했어요. 정말 힘들었지만 포기하지 않아서 원하는 대학 갔습니다. 지금 힘든 시기가 나중에는 가장 값진 경험이 될 거예요. 절대 포기하지 마세요!',
    author: { name: '재수성공', _id: 'user7' },
    views: 892,
    likes: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10'],
    commentCount: 34,
    createdAt: new Date('2025-01-09T20:10:00').toISOString()
  },
  {
    id: '8',
    category: 'group',
    title: '[온라인] 영어 회화 스터디원 모집',
    content: '매주 화/목 저녁 8시 줌으로 영어 회화 스터디 합니다. 원어민 친구랑 함께해요. 초급~중급 레벨 환영합니다!',
    author: { name: '영스타', _id: 'user8' },
    views: 278,
    likes: ['u1', 'u2', 'u3'],
    commentCount: 11,
    createdAt: new Date('2025-01-11T13:00:00').toISOString()
  },
  {
    id: '9',
    category: 'question',
    title: '플래너 추천해주세요!',
    content: '종이 플래너 쓰시는 분들, 어떤 제품 쓰시나요? 저는 디지털보다 손으로 쓰는 게 더 잘 맞는 것 같아서요. 추천 부탁드려요!',
    author: { name: '플래너러버', _id: 'user9' },
    views: 201,
    likes: ['u1', 'u2'],
    commentCount: 16,
    createdAt: new Date('2025-01-11T15:30:00').toISOString()
  },
  {
    id: '10',
    category: 'general',
    title: '카페 vs 집 vs 도서관',
    content: '여러분은 어디서 공부하는 게 제일 잘되나요? 저는 집에서는 집중이 안 되고, 카페는 돈이 많이 들고, 도서관이 제일 나은 것 같아요.',
    author: { name: '장소고민중', _id: 'user10' },
    views: 423,
    likes: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6'],
    commentCount: 27,
    createdAt: new Date('2025-01-11T12:00:00').toISOString()
  },
  {
    id: '11',
    category: 'study',
    title: '한국사 연표 정리법',
    content: '한국사는 흐름이 중요해요! 시대별로 큰 사건을 먼저 외우고, 그 사이사이 작은 사건들을 채워나가는 방식으로 공부하면 훨씬 이해가 잘 됩니다.',
    author: { name: '역사덕후', _id: 'user11' },
    views: 334,
    likes: ['u1', 'u2', 'u3', 'u4'],
    commentCount: 9,
    createdAt: new Date('2025-01-10T15:40:00').toISOString()
  },
  {
    id: '12',
    category: 'motivation',
    title: '오늘 하루도 수고했어요',
    content: '얼마나 했든, 무엇을 했든, 오늘 하루 공부한 자신에게 칭찬해주세요. 내일은 오늘보다 조금만 더 나아지면 됩니다. 화이팅!',
    author: { name: '응원단장', _id: 'user12' },
    views: 678,
    likes: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8'],
    commentCount: 22,
    createdAt: new Date('2025-01-11T22:00:00').toISOString()
  }
];

// 더미 댓글 데이터
const dummyComments = {
  '1': [
    {
      id: 'c1',
      content: '와 정말 좋은 방법이네요! 저도 따라해봐야겠어요',
      author: { name: '학습자A', _id: 'commenter1' },
      createdAt: new Date('2025-01-10T10:00:00').toISOString()
    },
    {
      id: 'c2',
      content: '연상법 정말 효과적이죠! 저는 이 방법으로 영단어 1000개 외웠어요',
      author: { name: '영어마스터', _id: 'commenter2' },
      createdAt: new Date('2025-01-10T11:30:00').toISOString()
    }
  ],
  '2': [
    {
      id: 'c3',
      content: '저도 D-100입니다! 같이 파이팅해요!!',
      author: { name: '수험생', _id: 'commenter3' },
      createdAt: new Date('2025-01-11T15:00:00').toISOString()
    },
    {
      id: 'c4',
      content: '응원합니다! 꼭 좋은 결과 있으실 거에요',
      author: { name: '응원러', _id: 'commenter4' },
      createdAt: new Date('2025-01-11T16:00:00').toISOString()
    }
  ],
  '3': [
    {
      id: 'c5',
      content: '저도 참여하고 싶어요! 연락 어떻게 드리면 될까요?',
      author: { name: '스터디희망자', _id: 'commenter5' },
      createdAt: new Date('2025-01-11T11:00:00').toISOString()
    }
  ],
  '4': [
    {
      id: 'c6',
      content: '빨간 공 2개 뽑을 확률: 3C2/5C2 = 3/10\n파란 공 2개 뽑을 확률: 2C2/5C2 = 1/10\n합하면 4/10입니다!',
      author: { name: '수학선생님', _id: 'commenter6' },
      createdAt: new Date('2025-01-11T17:00:00').toISOString()
    },
    {
      id: 'c7',
      content: '아 이해했어요! 감사합니다!!',
      author: { name: '수포자탈출', _id: 'user4' },
      createdAt: new Date('2025-01-11T17:30:00').toISOString()
    }
  ]
};

// 게시글 목록 로드
async function loadPosts() {
  try {
    // 프로토타입용: 더미 데이터 사용
    let filteredPosts = dummyPosts;

    // 카테고리 필터링
    if (currentCategory) {
      filteredPosts = dummyPosts.filter(post => post.category === currentCategory);
    }

    // 최신순 정렬
    filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // 페이지네이션
    const limit = 10;
    const startIndex = (currentPage - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

    totalPages = Math.ceil(filteredPosts.length / limit);

    displayPosts(paginatedPosts);
    updatePagination();

  } catch (error) {
    console.error('Load posts error:', error);
    document.getElementById('postsList').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">😞</div>
        <p>게시글을 불러오는데 실패했습니다.</p>
      </div>
    `;
  }
}

// 게시글 표시
function displayPosts(posts) {
  const container = document.getElementById('postsList');

  if (posts.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <p>아직 게시글이 없습니다.</p>
        <p>첫 번째 글을 작성해보세요!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = posts.map(post => {
    const date = new Date(post.createdAt).toLocaleDateString('ko-KR');
    const time = new Date(post.createdAt).toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    return `
      <div class="post-card" data-id="${post._id || post.id}">
        <div class="post-header">
          <div>
            <span class="post-category-badge ${post.category}">${categoryNames[post.category]}</span>
          </div>
        </div>
        <div class="post-title">${escapeHtml(post.title)}</div>
        <div class="post-content-preview">${escapeHtml(post.content)}</div>
        <div class="post-meta">
          <span class="post-author">${escapeHtml(post.author?.name || '익명')}</span>
          <span class="post-meta-item">
            <span>👁️</span>
            <span>${post.views || 0}</span>
          </span>
          <span class="post-meta-item">
            <span>❤️</span>
            <span>${post.likes?.length || 0}</span>
          </span>
          <span class="post-meta-item">
            <span>💬</span>
            <span>${post.commentCount || 0}</span>
          </span>
          <span>${date} ${time}</span>
        </div>
      </div>
    `;
  }).join('');

  // 클릭 이벤트 추가
  container.querySelectorAll('.post-card').forEach(card => {
    card.addEventListener('click', () => {
      const postId = card.dataset.id;
      viewPostDetail(postId);
    });
  });
}

// 페이지네이션 업데이트
function updatePagination() {
  const pagination = document.getElementById('pagination');
  const pageInfo = document.getElementById('pageInfo');
  const prevBtn = document.getElementById('prevPageBtn');
  const nextBtn = document.getElementById('nextPageBtn');

  if (totalPages <= 1) {
    pagination.style.display = 'none';
    return;
  }

  pagination.style.display = 'block';
  pageInfo.textContent = `${currentPage} / ${totalPages}`;

  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
}

// 게시글 상세 보기
async function viewPostDetail(postId) {
  try {
    // 프로토타입용: 더미 데이터에서 게시글 찾기
    const post = dummyPosts.find(p => p.id === postId);

    if (post) {
      currentPostId = post.id;

      // 더미 댓글 가져오기
      const comments = dummyComments[postId] || [];

      displayPostDetail(post, comments);

      // 모달 표시
      document.getElementById('postDetailModal').style.display = 'flex';
    }
  } catch (error) {
    console.error('View post detail error:', error);
    console.log('프로토타입 모드: 게시글 상세보기는 제한된 기능입니다.');
  }
}

// 게시글 상세 표시
function displayPostDetail(post, comments) {
  const container = document.getElementById('postDetailContent');
  const currentUserId = localStorage.getItem('userId'); // 현재 사용자 ID
  const isAuthor = post.author._id === currentUserId || post.author.id === currentUserId;

  const date = new Date(post.createdAt).toLocaleDateString('ko-KR');
  const time = new Date(post.createdAt).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  container.innerHTML = `
    <div class="post-detail-header">
      <span class="post-category-badge ${post.category}">${categoryNames[post.category]}</span>
      <h2 class="post-detail-title">${escapeHtml(post.title)}</h2>
      <div class="post-detail-info">
        <span>${escapeHtml(post.author.name)}</span>
        <span>👁️ ${post.views || 0}</span>
        <span>${date} ${time}</span>
      </div>
    </div>

    <div class="post-detail-content">${escapeHtml(post.content)}</div>

    <div class="post-actions">
      <button class="like-btn" id="likeBtn">
        <span>❤️</span>
        <span id="likeCount">${post.likes?.length || 0}</span>
      </button>
      ${isAuthor ? `
        <button class="btn btn-secondary btn-small" id="editPostBtn">수정</button>
        <button class="btn btn-small" id="deletePostBtn" style="background: #f44336; color: white;">삭제</button>
      ` : ''}
    </div>

    <div class="comments-section">
      <div class="comments-header">💬 댓글 ${comments.length}개</div>

      <div class="comment-form">
        <textarea id="commentInput" placeholder="댓글을 입력하세요..." maxlength="1000"></textarea>
        <button class="btn btn-primary" id="submitCommentBtn" style="margin-top: 10px;">댓글 작성</button>
      </div>

      <div id="commentsList" style="margin-top: 30px;">
        ${comments.map(comment => {
          const commentDate = new Date(comment.createdAt).toLocaleDateString('ko-KR');
          const commentTime = new Date(comment.createdAt).toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit'
          });
          const isCommentAuthor = comment.author._id === currentUserId || comment.author.id === currentUserId;

          return `
            <div class="comment-item">
              <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div style="flex: 1;">
                  <div class="comment-author">${escapeHtml(comment.author.name)}</div>
                  <div class="comment-content">${escapeHtml(comment.content)}</div>
                  <div class="comment-date">${commentDate} ${commentTime}</div>
                </div>
                ${isCommentAuthor ? `
                  <button class="btn-small" style="background: #f44336; color: white;" onclick="window.deleteComment('${comment._id || comment.id}')">삭제</button>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // 좋아요 버튼
  document.getElementById('likeBtn').addEventListener('click', () => toggleLike(post._id || post.id));

  // 댓글 작성
  document.getElementById('submitCommentBtn').addEventListener('click', () => submitComment(post._id || post.id));

  // 수정/삭제 버튼
  if (isAuthor) {
    document.getElementById('editPostBtn')?.addEventListener('click', () => editPost(post));
    document.getElementById('deletePostBtn')?.addEventListener('click', () => deletePost(post._id || post.id));
  }
}

// 좋아요 토글
async function toggleLike(postId) {
  try {
    // 프로토타입용: 시각적 피드백만 제공
    const likeBtn = document.getElementById('likeBtn');
    const likeCount = document.getElementById('likeCount');
    const currentCount = parseInt(likeCount.textContent);

    if (likeBtn.classList.contains('liked')) {
      likeBtn.classList.remove('liked');
      likeCount.textContent = currentCount - 1;
    } else {
      likeBtn.classList.add('liked');
      likeCount.textContent = currentCount + 1;
    }

    console.log('프로토타입 모드: 좋아요 기능');
  } catch (error) {
    console.error('Toggle like error:', error);
  }
}

// 댓글 작성
async function submitComment(postId) {
  const content = document.getElementById('commentInput').value.trim();

  if (!content) {
    alert('댓글 내용을 입력하세요.');
    return;
  }

  // 프로토타입용: 실제 저장하지 않고 메시지만 표시
  alert('프로토타입 버전입니다. 댓글 작성 기능은 실제 앱에서 사용 가능합니다.');
  document.getElementById('commentInput').value = '';
  console.log('프로토타입 모드: 댓글 작성');
}

// 댓글 삭제
async function deleteComment(commentId) {
  // 프로토타입용: 기능 비활성화
  alert('프로토타입 버전입니다. 댓글 삭제 기능은 실제 앱에서 사용 가능합니다.');
  console.log('프로토타입 모드: 댓글 삭제');
}

// 게시글 작성/수정
async function submitPost(e) {
  e.preventDefault();

  const title = document.getElementById('postTitle').value.trim();
  const content = document.getElementById('postContent').value.trim();

  if (!title || !content) {
    alert('제목과 내용을 입력하세요.');
    return;
  }

  // 프로토타입용: 기능 비활성화
  alert('프로토타입 버전입니다. 게시글 작성 기능은 실제 앱에서 사용 가능합니다.');
  closePostModal();
  console.log('프로토타입 모드: 게시글 작성');
}

// 게시글 수정
function editPost(post) {
  document.getElementById('modalTitle').textContent = '글 수정';
  document.getElementById('editPostId').value = post._id || post.id;
  document.getElementById('postCategory').value = post.category;
  document.getElementById('postTitle').value = post.title;
  document.getElementById('postContent').value = post.content;

  document.getElementById('postDetailModal').style.display = 'none';
  document.getElementById('postModal').style.display = 'flex';
}

// 게시글 삭제
async function deletePost(postId) {
  // 프로토타입용: 기능 비활성화
  alert('프로토타입 버전입니다. 게시글 삭제 기능은 실제 앱에서 사용 가능합니다.');
  console.log('프로토타입 모드: 게시글 삭제');
}

// 모달 열기/닫기
function openPostModal() {
  document.getElementById('modalTitle').textContent = '새 글 작성';
  document.getElementById('postForm').reset();
  document.getElementById('editPostId').value = '';
  document.getElementById('postModal').style.display = 'flex';
}

function closePostModal() {
  document.getElementById('postModal').style.display = 'none';
}

// HTML 이스케이프
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 카테고리 필터 초기화
function initCategoryFilter() {
  const tabs = document.querySelectorAll('.category-tab');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      currentCategory = tab.dataset.category;
      currentPage = 1;

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      loadPosts();
    });
  });
}

// 페이지 초기화
async function init() {
  // 프로토타입용: 인증 체크 비활성화
  // if (!checkAuth()) {
  //   window.location.href = 'login.html';
  //   return;
  // }

  // 프로필 버튼 (로그아웃)
  const profileBtn = document.getElementById('profileBtn');
  if (profileBtn) {
    profileBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }

  // 새 글쓰기 버튼
  document.getElementById('newPostBtn').addEventListener('click', openPostModal);

  // 모달 닫기
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.target.closest('.modal').style.display = 'none';
    });
  });

  document.getElementById('cancelPostBtn').addEventListener('click', closePostModal);

  // 모달 외부 클릭 시 닫기
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.style.display = 'none';
    }
  });

  // 폼 제출
  document.getElementById('postForm').addEventListener('submit', submitPost);

  // 페이지네이션
  document.getElementById('prevPageBtn').addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      loadPosts();
    }
  });

  document.getElementById('nextPageBtn').addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      loadPosts();
    }
  });

  // 카테고리 필터 초기화
  initCategoryFilter();

  // 전역 함수로 등록
  window.deleteComment = deleteComment;

  // 게시글 로드
  await loadPosts();
}

// DOM 로드 완료 후 초기화
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
