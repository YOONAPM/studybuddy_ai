const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '작성자는 필수입니다.'],
      index: true
    },
    title: {
      type: String,
      required: [true, '제목은 필수입니다.'],
      trim: true,
      maxlength: [200, '제목은 200자를 초과할 수 없습니다.']
    },
    content: {
      type: String,
      required: [true, '내용은 필수입니다.'],
      maxlength: [5000, '내용은 5000자를 초과할 수 없습니다.']
    },
    category: {
      type: String,
      enum: ['study', 'motivation', 'group', 'question', 'general'],
      default: 'general',
      index: true
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    views: {
      type: Number,
      default: 0
    },
    commentCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// 복합 인덱스
postSchema.index({ category: 1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });

// 가상 필드: 좋아요 수
postSchema.virtual('likeCount').get(function () {
  return this.likes ? this.likes.length : 0;
});

// toJSON 변환
postSchema.methods.toJSON = function () {
  const obj = this.toObject({ virtuals: true });
  obj.id = obj._id;
  delete obj.__v;
  return obj;
};

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
