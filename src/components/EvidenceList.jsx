import { FaFile, FaImage, FaVideo, FaExternalLinkAlt, FaDownload, FaEye } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';

const EvidenceList = ({ evidence, onAddEvidence, canAdd = false }) => {
  const getEvidenceIcon = (type) => {
    switch (type) {
      case 'image':
        return <FaImage className="text-green-500" />;
      case 'video':
        return <FaVideo className="text-blue-500" />;
      case 'document':
        return <FaFile className="text-red-500" />;
      case 'link':
        return <FaExternalLinkAlt className="text-purple-500" />;
      default:
        return <FaFile className="text-gray-500" />;
    }
  };

  const handleView = (evidenceItem) => {
    if (evidenceItem.type === 'link') {
      window.open(evidenceItem.url, '_blank');
    } else {
      window.open(`/api/uploads/files/${evidenceItem.url.split('/').pop()}`, '_blank');
    }
  };

  const handleDownload = (evidenceItem) => {
    if (evidenceItem.type === 'link') {
      // For links, just open in new tab
      window.open(evidenceItem.url, '_blank');
    } else {
      // Create a download link
      const link = document.createElement('a');
      link.href = `/api/uploads/files/${evidenceItem.url.split('/').pop()}`;
      link.download = evidenceItem.url.split('/').pop();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="evidence-list">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Evidence ({evidence.length})
        </h3>
        {canAdd && (
          <button
            onClick={onAddEvidence}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            Add Evidence
          </button>
        )}
      </div>

      {evidence.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <FaFile className="mx-auto mb-2 text-gray-300" size={32} />
          <p>No evidence uploaded yet.</p>
          {canAdd && (
            <p className="text-sm mt-1">
              Click "Add Evidence" to upload supporting documents, images, or links.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {evidence.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
            >
              <div className="flex items-center space-x-3 flex-1">
                {getEvidenceIcon(item.type)}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {item.description || `${item.type.charAt(0).toUpperCase() + item.type.slice(1)} Evidence`}
                  </h4>
                  <p className="text-xs text-gray-500">
                    Added {formatDistanceToNow(new Date(item.date), { addSuffix: true })}
                  </p>
                  {item.type === 'link' && (
                    <p className="text-xs text-blue-600 truncate max-w-md">
                      {item.url}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {item.verified && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Verified
                  </span>
                )}

                <div className="flex space-x-1">
                  <button
                    onClick={() => handleView(item)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="View"
                  >
                    <FaEye size={14} />
                  </button>
                  <button
                    onClick={() => handleDownload(item)}
                    className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                    title="Download/Open"
                  >
                    <FaDownload size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Evidence Guidelines */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">
          Evidence Guidelines
        </h4>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>• Upload documents, images, videos, or links that support the promise status</li>
          <li>• Provide clear descriptions for each piece of evidence</li>
          <li>• Evidence will be reviewed by administrators before being marked as verified</li>
          <li>• All uploads are moderated to ensure quality and relevance</li>
        </ul>
      </div>
    </div>
  );
};

export default EvidenceList;