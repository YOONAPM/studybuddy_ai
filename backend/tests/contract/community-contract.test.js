const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/middleware/auth');

describe('Community API Contract Tests', () => {
  let authToken;
  let userId;
  let postId;

  beforeEach(async () => {
    // 테스트용 사용자 생성
    const user = new User({
      email: 'community-test@example.com',
      password: 'password123',
      name: '커뮤니티테스트'
    });
    await user.save();
    userId = user._id;
    authToken = generateToken(userId);
  });

  describe('POST /api/v1/community/posts', () => {
    it('should return 201 with created post', async () => {
      const response = await request(app)
        .post('/api/v1/community/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '수능 D-100 응원합니다!',
          content: '같이 힘내요 여러분!',
          category: 'motivation'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('post');
      expect(response.body.post).toHaveProperty('_id');
      expect(response.body.post).toHaveProperty('title', '수능 D-100 응원합니다!');
      expect(response.body.post).toHaveProperty('category', 'motivation');
      expect(response.body.post).toHaveProperty('author');

      postId = response.body.post._id;
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/community/posts')
        .send({
          title: 'Test',
          content: 'Test content'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/api/v1/community/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test'
          // content 누락
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/community/posts', () => {
    beforeEach(async () => {
      const Post = require('../../src/models/Post');

      const posts = [
        {
          author: userId,
          title: '수능 공부법',
          content: '수능 공부는 이렇게',
          category: 'study'
        },
        {
          author: userId,
          title: '같이 공부해요',
          content: '스터디 그룹 모집',
          category: 'group'
        },
        {
          author: userId,
          title: '오늘 하루도 힘내요',
          content: '응원 메시지',
          category: 'motivation'
        }
      ];

      await Post.insertMany(posts);
    });

    it('should return 200 with list of posts', async () => {
      const response = await request(app)
        .get('/api/v1/community/posts')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('posts');
      expect(Array.isArray(response.body.posts)).toBe(true);
      expect(response.body.posts.length).toBeGreaterThan(0);
    });

    it('should filter by category', async () => {
      const response = await request(app)
        .get('/api/v1/community/posts?category=study')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.posts.every(p => p.category === 'study')).toBe(true);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/v1/community/posts');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/community/posts/:id', () => {
    beforeEach(async () => {
      const Post = require('../../src/models/Post');

      const post = new Post({
        author: userId,
        title: '테스트 게시글',
        content: '테스트 내용',
        category: 'study'
      });

      await post.save();
      postId = post._id;
    });

    it('should return 200 with post details', async () => {
      const response = await request(app)
        .get(`/api/v1/community/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('post');
      expect(response.body.post).toHaveProperty('title', '테스트 게시글');
    });

    it('should return 404 when post does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/v1/community/posts/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('PUT /api/v1/community/posts/:id', () => {
    beforeEach(async () => {
      const Post = require('../../src/models/Post');

      const post = new Post({
        author: userId,
        title: '원본 제목',
        content: '원본 내용',
        category: 'study'
      });

      await post.save();
      postId = post._id;
    });

    it('should return 200 with updated post', async () => {
      const response = await request(app)
        .put(`/api/v1/community/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '수정된 제목',
          content: '수정된 내용'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('post');
      expect(response.body.post).toHaveProperty('title', '수정된 제목');
    });

    it('should return 404 when post does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .put(`/api/v1/community/posts/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('DELETE /api/v1/community/posts/:id', () => {
    beforeEach(async () => {
      const Post = require('../../src/models/Post');

      const post = new Post({
        author: userId,
        title: '삭제할 게시글',
        content: '삭제할 내용',
        category: 'study'
      });

      await post.save();
      postId = post._id;
    });

    it('should return 200 when post is deleted', async () => {
      const response = await request(app)
        .delete(`/api/v1/community/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('should return 404 when post does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .delete(`/api/v1/community/posts/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('POST /api/v1/community/posts/:id/like', () => {
    beforeEach(async () => {
      const Post = require('../../src/models/Post');

      const post = new Post({
        author: userId,
        title: '좋아요 테스트',
        content: '좋아요 내용',
        category: 'study'
      });

      await post.save();
      postId = post._id;
    });

    it('should return 200 when like is added', async () => {
      const response = await request(app)
        .post(`/api/v1/community/posts/${postId}/like`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('likes');
      expect(response.body.likes).toBeGreaterThan(0);
    });

    it('should return 404 when post does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .post(`/api/v1/community/posts/${fakeId}/like`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('POST /api/v1/community/posts/:id/comments', () => {
    beforeEach(async () => {
      const Post = require('../../src/models/Post');

      const post = new Post({
        author: userId,
        title: '댓글 테스트',
        content: '댓글 내용',
        category: 'study'
      });

      await post.save();
      postId = post._id;
    });

    it('should return 201 with created comment', async () => {
      const response = await request(app)
        .post(`/api/v1/community/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: '좋은 글 감사합니다!'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('comment');
      expect(response.body.comment).toHaveProperty('content', '좋은 글 감사합니다!');
    });

    it('should return 400 when content is missing', async () => {
      const response = await request(app)
        .post(`/api/v1/community/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/community/posts/:id/comments', () => {
    beforeEach(async () => {
      const Post = require('../../src/models/Post');
      const Comment = require('../../src/models/Comment');

      const post = new Post({
        author: userId,
        title: '댓글 조회 테스트',
        content: '댓글 조회 내용',
        category: 'study'
      });

      await post.save();
      postId = post._id;

      const comments = [
        { postId, author: userId, content: '첫 번째 댓글' },
        { postId, author: userId, content: '두 번째 댓글' },
        { postId, author: userId, content: '세 번째 댓글' }
      ];

      await Comment.insertMany(comments);
    });

    it('should return 200 with list of comments', async () => {
      const response = await request(app)
        .get(`/api/v1/community/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('comments');
      expect(Array.isArray(response.body.comments)).toBe(true);
      expect(response.body.comments.length).toBe(3);
    });
  });

  describe('DELETE /api/v1/community/comments/:id', () => {
    let commentId;

    beforeEach(async () => {
      const Post = require('../../src/models/Post');
      const Comment = require('../../src/models/Comment');

      const post = new Post({
        author: userId,
        title: '댓글 삭제 테스트',
        content: '댓글 삭제 내용',
        category: 'study'
      });

      await post.save();
      postId = post._id;

      const comment = new Comment({
        postId,
        author: userId,
        content: '삭제할 댓글'
      });

      await comment.save();
      commentId = comment._id;
    });

    it('should return 200 when comment is deleted', async () => {
      const response = await request(app)
        .delete(`/api/v1/community/comments/${commentId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('should return 404 when comment does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .delete(`/api/v1/community/comments/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });
});
