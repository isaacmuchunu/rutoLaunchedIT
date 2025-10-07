import { useState } from 'react';
import { FaCheckCircle, FaTimesCircle, FaQuestionCircle, FaSpinner } from 'react-icons/fa';

const VotingWidget = ({ promise, currentUser, onVote }) => {
  const [isVoting, setIsVoting] = useState(false);
  const [userVote, setUserVote] = useState(promise.userVote || null);

  const handleVote = async (voteType) => {
    if (!currentUser) {
      alert('Please log in to vote');
      return;
    }

    if (currentUser.role === 'visitor') {
      alert('Visitors can only view content. Please upgrade your account to vote.');
      return;
    }

    setIsVoting(true);
    try {
      const response = await onVote(promise._id, voteType);
      setUserVote(voteType);
    } catch (error) {
      console.error('Error voting:', error);
      alert('Failed to cast vote. Please try again.');
    } finally {
      setIsVoting(false);
    }
  };

  const getVoteStats = () => {
    const total = promise.totalVotes || 0;
    if (total === 0) return { fulfilled: 0, broken: 0, uncertain: 0 };

    return {
      fulfilled: Math.round((promise.votes?.fulfilled || 0) / total * 100),
      broken: Math.round((promise.votes?.broken || 0) / total * 100),
      uncertain: Math.round((promise.votes?.uncertain || 0) / total * 100)
    };
  };

  const stats = getVoteStats();

  return (
    <div className="voting-widget bg-white rounded-lg shadow-sm border p-4">
      <h4 className="text-lg font-semibold text-gray-900 mb-4">
        Community Vote ({promise.totalVotes || 0} votes)
      </h4>

      {/* Vote Buttons */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <button
          onClick={() => handleVote('fulfilled')}
          disabled={isVoting || !currentUser}
          className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
            userVote === 'fulfilled'
              ? 'border-green-500 bg-green-50 text-green-700'
              : 'border-gray-200 hover:border-green-300 text-gray-700 hover:bg-green-50'
          } ${!currentUser ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isVoting && userVote === 'fulfilled' ? (
            <FaSpinner className="animate-spin mb-2" size={20} />
          ) : (
            <FaCheckCircle className="mb-2" size={20} />
          )}
          <span className="text-sm font-medium">Fulfilled</span>
          <span className="text-xs text-gray-500">
            {promise.votes?.fulfilled || 0} votes
          </span>
        </button>

        <button
          onClick={() => handleVote('broken')}
          disabled={isVoting || !currentUser}
          className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
            userVote === 'broken'
              ? 'border-red-500 bg-red-50 text-red-700'
              : 'border-gray-200 hover:border-red-300 text-gray-700 hover:bg-red-50'
          } ${!currentUser ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isVoting && userVote === 'broken' ? (
            <FaSpinner className="animate-spin mb-2" size={20} />
          ) : (
            <FaTimesCircle className="mb-2" size={20} />
          )}
          <span className="text-sm font-medium">Broken</span>
          <span className="text-xs text-gray-500">
            {promise.votes?.broken || 0} votes
          </span>
        </button>

        <button
          onClick={() => handleVote('uncertain')}
          disabled={isVoting || !currentUser}
          className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
            userVote === 'uncertain'
              ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
              : 'border-gray-200 hover:border-yellow-300 text-gray-700 hover:bg-yellow-50'
          } ${!currentUser ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isVoting && userVote === 'uncertain' ? (
            <FaSpinner className="animate-spin mb-2" size={20} />
          ) : (
            <FaQuestionCircle className="mb-2" size={20} />
          )}
          <span className="text-sm font-medium">Uncertain</span>
          <span className="text-xs text-gray-500">
            {promise.votes?.uncertain || 0} votes
          </span>
        </button>
      </div>

      {/* Vote Distribution */}
      {promise.totalVotes > 0 && (
        <div className="space-y-2">
          <h5 className="text-sm font-medium text-gray-700">Vote Distribution</h5>

          {/* Fulfilled */}
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${stats.fulfilled}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-600 w-8">{stats.fulfilled}%</span>
          </div>

          {/* Broken */}
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className="bg-red-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${stats.broken}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-600 w-8">{stats.broken}%</span>
          </div>

          {/* Uncertain */}
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${stats.uncertain}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-600 w-8">{stats.uncertain}%</span>
          </div>
        </div>
      )}

      {/* Login Prompt */}
      {!currentUser && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <a href="/login" className="font-medium underline">
              Log in
            </a>{' '}
            to cast your vote and help track promise fulfillment.
          </p>
        </div>
      )}

      {/* Visitor Message */}
      {currentUser && currentUser.role === 'visitor' && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            Visitors can only view content. Upgrade your account to participate in voting.
          </p>
        </div>
      )}
    </div>
  );
};

export default VotingWidget;