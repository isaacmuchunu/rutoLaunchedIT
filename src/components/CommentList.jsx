import { useState, useEffect } from 'react';
import axios from 'axios';
import Comment from './Comment';
import { FaSpinner, FaPlus } from 'react-icons/fa';

const CommentList = ({ promiseId, currentUser }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchComments();
  }, [promiseId, pagination.page]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/comments`, {
        params: {
          promise: promiseId,
          page: pagination.page,
          limit: pagination.limit,
          sortBy: 'createdAt',
          sortOrder: 'desc'
        }
      });

      if (pagination.page === 1) {
        setComments(response.data.data);
      } else {
        setComments(prev => [...prev, ...response.data.data]);
      }

      setPagination(prev => ({
        ...prev,
        total: response.data.pagination.total,
        pages: response.data.pagination.pages
      }));
    } catch (error) {
      console.error('Error fetching comments:', error);
      setError('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/comments', {
        content: newComment,
        promise: promiseId
      });

      setComments(prev => [response.data.data, ...prev]);
      setNewComment('');
      setShowAddForm(false);
      setPagination(prev => ({ ...prev, total: prev.total + 1 }));
    } catch (error) {
      console.error('Error adding comment:', error);
      setError('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVote = async (commentId, voteType) => {
    try {
      const response = await axios.post(`/api/votes/comments/${commentId}`, {
        voteType
      });

      setComments(prev => prev.map(comment =>
        comment._id === commentId
          ? { ...comment, votes: response.data.data.votes, totalVotes: response.data.data.totalVotes }
          : comment
      ));
    } catch (error) {
      console.error('Error voting on comment:', error);
      throw error;
    }
  };

  const handleReply = async (parentId, content) => {
    try {
      const response = await axios.post('/api/comments', {
        content,
        promise: promiseId,
        parentComment: parentId
      });

      // Update the parent comment with the new reply
      setComments(prev => prev.map(comment =>
        comment._id === parentId
          ? { ...comment, replies: [...(comment.replies || []), response.data.data] }
          : comment
      ));
    } catch (error) {
      console.error('Error replying to comment:', error);
      throw error;
    }
  };

  const handleEdit = async (commentId, content) => {
    try {
      const response = await axios.put(`/api/comments/${commentId}`, {
        content
      });

      setComments(prev => prev.map(comment =>
        comment._id === commentId ? response.data.data : comment
      ));
    } catch (error) {
      console.error('Error editing comment:', error);
      throw error;
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await axios.delete(`/api/comments/${commentId}`);
      setComments(prev => prev.filter(comment => comment._id !== commentId));
      setPagination(prev => ({ ...prev, total: prev.total - 1 }));
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  };

  const handleReport = async (commentId) => {
    // In a real app, this would open a report modal or send a report
    alert('Comment reported. Thank you for helping keep our community safe.');
  };

  const loadMore = () => {
    if (pagination.page < pagination.pages) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const canComment = currentUser && currentUser.role !== 'visitor';

  return (
    <div className="comment-section">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Comments ({pagination.total})
        </h3>
        {canComment && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <FaPlus size={14} />
            <span>Add Comment</span>
          </button>
        )}
      </div>

      {/* Add Comment Form */}
      {showAddForm && (
        <div className="mb-6 bg-gray-50 rounded-lg p-4">
          <form onSubmit={handleAddComment}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              className="w-full p-3 border rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              maxLength={1000}
              required
            />
            <div className="flex justify-end space-x-2 mt-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Comments List */}
      {loading && comments.length === 0 ? (
        <div className="flex justify-center py-8">
          <FaSpinner className="animate-spin text-gray-400" size={24} />
        </div>
      ) : error ? (
        <div className="text-center py-8 text-red-600">
          {error}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No comments yet. Be the first to share your thoughts!
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <Comment
              key={comment._id}
              comment={comment}
              currentUser={currentUser}
              onVote={handleVote}
              onReply={handleReply}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onReport={handleReport}
            />
          ))}
        </div>
      )}

      {/* Load More */}
      {pagination.page < pagination.pages && (
        <div className="text-center mt-6">
          <button
            onClick={loadMore}
            disabled={loading}
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Load More Comments'}
          </button>
        </div>
      )}
    </div>
  );
};

export default CommentList;