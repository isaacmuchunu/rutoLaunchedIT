import { useState } from 'react';
import axios from 'axios';
import { FaDownload, FaFileCsv, FaFilePdf, FaFileCode, FaSpinner, FaCheck } from 'react-icons/fa';

const DataExport = ({ currentUser }) => {
  const [exporting, setExporting] = useState({});
  const [completed, setCompleted] = useState({});

  const exportOptions = [
    {
      id: 'promises-csv',
      title: 'Promises (CSV)',
      description: 'Export all promises with details',
      endpoint: '/api/exports/promises/csv',
      icon: <FaFileCsv className="text-green-500" />,
      adminOnly: false
    },
    {
      id: 'promises-pdf',
      title: 'Promises (PDF)',
      description: 'Generate detailed promise report',
      endpoint: '/api/exports/promises/pdf',
      icon: <FaFilePdf className="text-red-500" />,
      adminOnly: false
    },
    {
      id: 'comments-csv',
      title: 'Comments (CSV)',
      description: 'Export all comments and discussions',
      endpoint: '/api/exports/comments/csv',
      icon: <FaFileCsv className="text-blue-500" />,
      adminOnly: true
    },
    {
      id: 'users-csv',
      title: 'User Statistics (CSV)',
      description: 'Export user activity and statistics',
      endpoint: '/api/exports/users/csv',
      icon: <FaFileCsv className="text-purple-500" />,
      adminOnly: true
    },
    {
      id: 'stats-pdf',
      title: 'Statistics Report (PDF)',
      description: 'Generate comprehensive statistics report',
      endpoint: '/api/exports/stats/pdf',
      icon: <FaFilePdf className="text-orange-500" />,
      adminOnly: true
    },
    {
      id: 'search-json',
      title: 'Search Results (JSON)',
      description: 'Export current search results',
      endpoint: '/api/exports/search/json',
      icon: <FaFileCode className="text-gray-500" />,
      adminOnly: false
    }
  ];

  const handleExport = async (option) => {
    if (exporting[option.id]) return;

    setExporting(prev => ({ ...prev, [option.id]: true }));
    setCompleted(prev => ({ ...prev, [option.id]: false }));

    try {
      const response = await axios.get(option.endpoint, {
        responseType: 'blob',
        timeout: 30000 // 30 second timeout
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;

      // Set filename from response headers or generate one
      const contentDisposition = response.headers['content-disposition'];
      let filename = `${option.id}-${new Date().toISOString().split('T')[0]}`;
      if (contentDisposition) {
        const matches = contentDisposition.match(/filename="(.+)"/);
        if (matches) filename = matches[1];
      } else {
        // Add appropriate extension
        if (option.endpoint.includes('csv')) filename += '.csv';
        else if (option.endpoint.includes('pdf')) filename += '.pdf';
        else if (option.endpoint.includes('json')) filename += '.json';
      }

      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setCompleted(prev => ({ ...prev, [option.id]: true }));
    } catch (error) {
      console.error('Export error:', error);
      alert(`Failed to export ${option.title}. Please try again.`);
    } finally {
      setExporting(prev => ({ ...prev, [option.id]: false }));
    }
  };

  const isAdmin = currentUser?.role === 'admin';
  const availableOptions = exportOptions.filter(option => !option.adminOnly || isAdmin);

  return (
    <div className="data-export">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Data Export</h2>
        <p className="text-gray-600">
          Download data in various formats for analysis, reporting, or backup purposes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {availableOptions.map((option) => (
          <div
            key={option.id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="text-2xl">
                {option.icon}
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{option.title}</h3>
                <p className="text-sm text-gray-600">{option.description}</p>
              </div>
            </div>

            <button
              onClick={() => handleExport(option)}
              disabled={exporting[option.id]}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {exporting[option.id] ? (
                <>
                  <FaSpinner className="animate-spin" size={14} />
                  <span>Exporting...</span>
                </>
              ) : completed[option.id] ? (
                <>
                  <FaCheck size={14} />
                  <span>Downloaded</span>
                </>
              ) : (
                <>
                  <FaDownload size={14} />
                  <span>Export</span>
                </>
              )}
            </button>

            {option.adminOnly && (
              <div className="mt-2 text-xs text-orange-600 flex items-center">
                <span>Admin only</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Export Guidelines */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-blue-900 mb-2">Export Guidelines</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• CSV files can be opened in Excel, Google Sheets, or any spreadsheet application</li>
          <li>• PDF reports include formatted statistics and charts</li>
          <li>• JSON exports contain structured data for programmatic use</li>
          <li>• Large exports may take several minutes to process</li>
          <li>• Admin users have access to additional user and system data exports</li>
          <li>• All exports respect your privacy and access permissions</li>
        </ul>
      </div>

      {/* Recent Exports */}
      <div className="mt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Recent Exports</h3>
        <div className="text-sm text-gray-600">
          {Object.keys(completed).filter(key => completed[key]).length === 0 ? (
            <p>No recent exports</p>
          ) : (
            <div className="space-y-1">
              {Object.keys(completed)
                .filter(key => completed[key])
                .map(key => {
                  const option = exportOptions.find(opt => opt.id === key);
                  return (
                    <div key={key} className="flex items-center space-x-2 text-green-600">
                      <FaCheck size={12} />
                      <span>{option?.title} - Downloaded successfully</span>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataExport;