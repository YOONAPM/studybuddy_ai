const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: [true, '게시글 ID는 필수입니다.'],
      index: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '작성자는 필수입니다.'],
      index: true
    },
    content: {
      type: String,
      required: [true, '내용은 필수입니다.'],
      maxlength: [1000, '댓글은 1000자를 초과할 수 없습니다.']
    }
  },
  {
    timestamps: true
  }
);

// 복합 인덱스
commentSchema.index({ postId: 1, createdAt: -1 });
commentSchema.index({ author: 1, createdAt: -1 });

// toJSON 변환
commentSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj.__v;
  return obj;
};

const Comment = mongoose.model('Comment', commentSchema);

module.exports = Comment;
