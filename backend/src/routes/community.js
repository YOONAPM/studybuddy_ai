const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// 모든 라우트에 인증 적용
router.use(auth);

/**
 * @route   POST /api/v1/community/posts
 * @desc    게시글 생성
 * @access  Private
 */
router.post('/posts', async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const userId = req.user._id;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: '제목과 내용은 필수입니다.'
      });
    }

    const post = new Post({
      author: userId,
      title,
      content,
      category: category || 'general'
    });

    await post.save();
    await post.populate('author', 'name email');

    res.status(201).json({
      success: true,
      post: post.toJSON()
    });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({
      success: false,
      message: '게시글 생성에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/community/posts
 * @desc    게시글 목록 조회 (필터링 지원)
 * @access  Private
 */
router.get('/posts', async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const posts = await Post.find(filter)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Post.countDocuments(filter);

    res.status(200).json({
      success: true,
      posts: posts.map(p => ({
        ...p,
        id: p._id,
        _id: undefined,
        __v: undefined
      })),
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({
      success: false,
      message: '게시글 조회에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/community/posts/:id
 * @desc    게시글 상세 조회
 * @access  Private
 */
router.get('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id)
      .populate('author', 'name email');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: '게시글을 찾을 수 없습니다.'
      });
    }

    // 조회수 증가
    post.views += 1;
    await post.save();

    res.status(200).json({
      success: true,
      post: post.toJSON()
    });
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({
      success: false,
      message: '게시글 조회에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/v1/community/posts/:id
 * @desc    게시글 수정
 * @access  Private
 */
router.put('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updates = req.body;

    const post = await Post.findOne({ _id: id, author: userId });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: '게시글을 찾을 수 없거나 수정 권한이 없습니다.'
      });
    }

    // 수정 가능한 필드만 업데이트
    const allowedUpdates = ['title', 'content', 'category'];
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        post[field] = updates[field];
      }
    });

    await post.save();
    await post.populate('author', 'name email');

    res.status(200).json({
      success: true,
      post: post.toJSON()
    });
  } catch (error) {
    console.error('Error updating post:', error);
    res.status(500).json({
      success: false,
      message: '게시글 수정에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/v1/community/posts/:id
 * @desc    게시글 삭제
 * @access  Private
 */
router.delete('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const post = await Post.findOne({ _id: id, author: userId });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: '게시글을 찾을 수 없거나 삭제 권한이 없습니다.'
      });
    }

    // 관련 댓글도 삭제
    await Comment.deleteMany({ postId: id });

    await Post.deleteOne({ _id: id });

    res.status(200).json({
      success: true,
      message: '게시글이 삭제되었습니다.'
    });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({
      success: false,
      message: '게시글 삭제에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/v1/community/posts/:id/like
 * @desc    게시글 좋아요 토글
 * @access  Private
 */
router.post('/posts/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: '게시글을 찾을 수 없습니다.'
      });
    }

    const likeIndex = post.likes.indexOf(userId);

    if (likeIndex > -1) {
      // 이미 좋아요한 경우 -> 취소
      post.likes.splice(likeIndex, 1);
    } else {
      // 좋아요 추가
      post.likes.push(userId);
    }

    await post.save();

    res.status(200).json({
      success: true,
      likes: post.likes.length,
      isLiked: likeIndex === -1
    });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({
      success: false,
      message: '좋아요 처리에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/v1/community/posts/:id/comments
 * @desc    댓글 생성
 * @access  Private
 */
router.post('/posts/:id/comments', async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user._id;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: '댓글 내용은 필수입니다.'
      });
    }

    // 게시글 존재 확인
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: '게시글을 찾을 수 없습니다.'
      });
    }

    const comment = new Comment({
      postId: id,
      author: userId,
      content
    });

    await comment.save();
    await comment.populate('author', 'name email');

    // 게시글의 댓글 수 증가
    post.commentCount += 1;
    await post.save();

    res.status(201).json({
      success: true,
      comment: comment.toJSON()
    });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({
      success: false,
      message: '댓글 생성에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/community/posts/:id/comments
 * @desc    댓글 목록 조회
 * @access  Private
 */
router.get('/posts/:id/comments', async (req, res) => {
  try {
    const { id } = req.params;

    const comments = await Comment.find({ postId: id })
      .populate('author', 'name email')
      .sort({ createdAt: 1 })
      .lean();

    res.status(200).json({
      success: true,
      comments: comments.map(c => ({
        ...c,
        id: c._id,
        _id: undefined,
        __v: undefined
      }))
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({
      success: false,
      message: '댓글 조회에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/v1/community/comments/:id
 * @desc    댓글 삭제
 * @access  Private
 */
router.delete('/comments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const comment = await Comment.findOne({ _id: id, author: userId });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: '댓글을 찾을 수 없거나 삭제 권한이 없습니다.'
      });
    }

    const postId = comment.postId;

    await Comment.deleteOne({ _id: id });

    // 게시글의 댓글 수 감소
    await Post.findByIdAndUpdate(postId, {
      $inc: { commentCount: -1 }
    });

    res.status(200).json({
      success: true,
      message: '댓글이 삭제되었습니다.'
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({
      success: false,
      message: '댓글 삭제에 실패했습니다.',
      error: error.message
    });
  }
});

module.exports = router;
