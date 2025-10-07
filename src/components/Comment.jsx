import { useState } from 'react';
import { FaThumbsUp, FaThumbsDown, FaReply, FaFlag, FaEdit, FaTrash } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';

const Comment = ({ comment, currentUser, onVote, onReply, onEdit, onDelete, onReport, depth = 0 }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVote = async (voteType) => {
    try {
      await onVote(comment._id, voteType);
    } catch (error) {
      console.error('Error voting on comment:', error);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    setIsSubmitting(true);
    try {
      await onReply(comment._id, replyContent);
      setReplyContent('');
      setShowReplyForm(false);
    } catch (error) {
      console.error('Error replying to comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;

    setIsSubmitting(true);
    try {
      await onEdit(comment._id, editContent);
      setIsEditing(false);
    } catch (error) {
      console.error('Error editing comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await onDelete(comment._id);
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  const canEdit = currentUser && (currentUser._id === comment.author._id || currentUser.role === 'admin');
  const canDelete = currentUser && (currentUser._id === comment.author._id || currentUser.role === 'admin');
  const canReply = currentUser && currentUser.role !== 'visitor'; // Visitors can only view

  return (
    <div className={`comment ${depth > 0 ? 'ml-8 border-l-2 border-gray-200 pl-4' : ''}`}>
      <div className="bg-white rounded-lg shadow-sm border p-4">
        {/* Comment Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-gray-900">
              {comment.author?.username || 'Anonymous'}
            </span>
            <span className="text-sm text-gray-500">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
            {comment.isEdited && (
              <span className="text-xs text-gray-400">(edited)</span>
            )}
          </div>
          {comment.moderationStatus === 'rejected' && (
            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
              Rejected
            </span>
          )}
        </div>

        {/* Comment Content */}
        <div className="mb-3">
          {isEditing ? (
            <form onSubmit={handleEdit}>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-2 border rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                maxLength={1000}
                required
              />
              <div className="flex justify-end space-x-2 mt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
          )}
        </div>

        {/* Comment Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Voting */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleVote('up')}
                className={`flex items-center space-x-1 px-2 py-1 rounded ${
                  comment.userVote === 'up'
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                disabled={!currentUser}
              >
                <FaThumbsUp size={12} />
                <span className="text-sm">{comment.votes?.up || 0}</span>
              </button>
              <button
                onClick={() => handleVote('down')}
                className={`flex items-center space-x-1 px-2 py-1 rounded ${
                  comment.userVote === 'down'
                    ? 'bg-red-100 text-red-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                disabled={!currentUser}
              >
                <FaThumbsDown size={12} />
                <span className="text-sm">{comment.votes?.down || 0}</span>
              </button>
            </div>

            {/* Reply */}
            {canReply && depth < 3 && (
              <button
                onClick={() => setShowReplyForm(!showReplyForm)}
                className="flex items-center space-x-1 text-gray-600 hover:text-gray-800"
              >
                <FaReply size={12} />
                <span className="text-sm">Reply</span>
              </button>
            )}

            {/* Report */}
            {currentUser && currentUser._id !== comment.author._id && (
              <button
                onClick={() => onReport(comment._id)}
                className="flex items-center space-x-1 text-gray-600 hover:text-red-600"
              >
                <FaFlag size={12} />
                <span className="text-sm">Report</span>
              </button>
            )}
          </div>

          {/* Edit/Delete */}
          <div className="flex items-center space-x-2">
            {canEdit && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-gray-600 hover:text-blue-600"
              >
                <FaEdit size={12} />
              </button>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                className="text-gray-600 hover:text-red-600"
              >
                <FaTrash size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Reply Form */}
        {showReplyForm && (
          <div className="mt-4 border-t pt-4">
            <form onSubmit={handleReply}>
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="w-full p-2 border rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                maxLength={1000}
                required
              />
              <div className="flex justify-end space-x-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowReplyForm(false)}
                  className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Posting...' : 'Reply'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 space-y-4">
            {comment.replies.map((reply) => (
              <Comment
                key={reply._id}
                comment={reply}
                currentUser={currentUser}
                onVote={onVote}
                onReply={onReply}
                onEdit={onEdit}
                onDelete={onDelete}
                onReport={onReport}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Comment;