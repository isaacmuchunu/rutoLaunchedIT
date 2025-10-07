const PDFDocument = require('pdfkit');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const fs = require('fs');
const path = require('path');

class ExportService {
  constructor() {
    this.tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  // Export promises to CSV
  async exportPromisesToCSV(promises, filename = 'promises.csv') {
    const filePath = path.join(this.tempDir, filename);

    const csvWriter = createCsvWriter({
      path: filePath,
      header: [
        { id: 'title', title: 'Title' },
        { id: 'description', title: 'Description' },
        { id: 'category', title: 'Category' },
        { id: 'status', title: 'Status' },
        { id: 'priority', title: 'Priority' },
        { id: 'dateMade', title: 'Date Made' },
        { id: 'deadline', title: 'Deadline' },
        { id: 'verificationStatus', title: 'Verification Status' },
        { id: 'verificationScore', title: 'Verification Score' },
        { id: 'votesFulfilled', title: 'Votes Fulfilled' },
        { id: 'votesBroken', title: 'Votes Broken' },
        { id: 'votesUncertain', title: 'Votes Uncertain' },
        { id: 'viewCount', title: 'View Count' },
        { id: 'createdBy', title: 'Created By' },
        { id: 'createdAt', title: 'Created At' }
      ]
    });

    const records = promises.map(promise => ({
      title: promise.title,
      description: promise.description,
      category: promise.category,
      status: promise.status,
      priority: promise.priority,
      dateMade: promise.dateMade ? new Date(promise.dateMade).toISOString().split('T')[0] : '',
      deadline: promise.deadline ? new Date(promise.deadline).toISOString().split('T')[0] : '',
      verificationStatus: promise.verificationStatus,
      verificationScore: promise.verificationScore,
      votesFulfilled: promise.votes?.fulfilled || 0,
      votesBroken: promise.votes?.broken || 0,
      votesUncertain: promise.votes?.uncertain || 0,
      viewCount: promise.viewCount,
      createdBy: promise.createdBy?.username || '',
      createdAt: new Date(promise.createdAt).toISOString().split('T')[0]
    }));

    await csvWriter.writeRecords(records);
    return filePath;
  }

  // Export promises to PDF
  async exportPromisesToPDF(promises, filename = 'promises.pdf') {
    const filePath = path.join(this.tempDir, filename);
    const doc = new PDFDocument();

    doc.pipe(fs.createWriteStream(filePath));

    // Add title
    doc.fontSize(20).text('Ruto Launched IT - Promise Report', { align: 'center' });
    doc.moveDown();

    // Add generation date
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'right' });
    doc.moveDown(2);

    promises.forEach((promise, index) => {
      // Promise header
      doc.fontSize(14).text(`${index + 1}. ${promise.title}`);
      doc.moveDown(0.5);

      // Basic info
      doc.fontSize(10);
      doc.text(`Category: ${promise.category}`);
      doc.text(`Status: ${promise.status}`);
      doc.text(`Priority: ${promise.priority}`);
      doc.text(`Date Made: ${promise.dateMade ? new Date(promise.dateMade).toLocaleDateString() : 'N/A'}`);
      if (promise.deadline) {
        doc.text(`Deadline: ${new Date(promise.deadline).toLocaleDateString()}`);
      }
      doc.moveDown(0.5);

      // Description
      doc.text('Description:');
      doc.fontSize(9).text(promise.description, { indent: 20 });
      doc.moveDown();

      // Verification info
      doc.fontSize(10);
      doc.text(`Verification: ${promise.verificationStatus} (${promise.verificationScore}%)`);
      doc.text(`Votes - Fulfilled: ${promise.votes?.fulfilled || 0}, Broken: ${promise.votes?.broken || 0}, Uncertain: ${promise.votes?.uncertain || 0}`);
      doc.moveDown();

      // Sources
      if (promise.sources && promise.sources.length > 0) {
        doc.text('Sources:');
        promise.sources.forEach(source => {
          doc.fontSize(9).text(`- ${source.title || source.url}`, { indent: 20 });
        });
        doc.moveDown();
      }

      // Add page break if not the last promise
      if (index < promises.length - 1) {
        doc.addPage();
      }
    });

    doc.end();

    return new Promise((resolve, reject) => {
      doc.on('finish', () => resolve(filePath));
      doc.on('error', reject);
    });
  }

  // Export user statistics to CSV
  async exportUserStatsToCSV(stats, filename = 'user-stats.csv') {
    const filePath = path.join(this.tempDir, filename);

    const csvWriter = createCsvWriter({
      path: filePath,
      header: [
        { id: 'username', title: 'Username' },
        { id: 'email', title: 'Email' },
        { id: 'role', title: 'Role' },
        { id: 'reputation', title: 'Reputation' },
        { id: 'verified', title: 'Verified' },
        { id: 'isActive', title: 'Active' },
        { id: 'lastLogin', title: 'Last Login' },
        { id: 'createdAt', title: 'Joined' },
        { id: 'promiseCount', title: 'Promises Created' },
        { id: 'commentCount', title: 'Comments Made' },
        { id: 'voteCount', title: 'Votes Cast' }
      ]
    });

    const records = stats.map(stat => ({
      username: stat.user.username,
      email: stat.user.email,
      role: stat.user.role,
      reputation: stat.user.reputation,
      verified: stat.user.verified,
      isActive: stat.user.isActive,
      lastLogin: stat.user.lastLogin ? new Date(stat.user.lastLogin).toISOString().split('T')[0] : '',
      createdAt: new Date(stat.user.createdAt).toISOString().split('T')[0],
      promiseCount: stat.promiseCount,
      commentCount: stat.commentCount,
      voteCount: stat.voteCount
    }));

    await csvWriter.writeRecords(records);
    return filePath;
  }

  // Export comments to CSV
  async exportCommentsToCSV(comments, filename = 'comments.csv') {
    const filePath = path.join(this.tempDir, filename);

    const csvWriter = createCsvWriter({
      path: filePath,
      header: [
        { id: 'content', title: 'Content' },
        { id: 'author', title: 'Author' },
        { id: 'promise', title: 'Promise' },
        { id: 'parentComment', title: 'Parent Comment' },
        { id: 'votesUp', title: 'Upvotes' },
        { id: 'votesDown', title: 'Downvotes' },
        { id: 'moderationStatus', title: 'Status' },
        { id: 'createdAt', title: 'Created At' }
      ]
    });

    const records = comments.map(comment => ({
      content: comment.content,
      author: comment.author?.username || '',
      promise: comment.promise?.title || '',
      parentComment: comment.parentComment ? 'Reply' : 'Original',
      votesUp: comment.votes?.up || 0,
      votesDown: comment.votes?.down || 0,
      moderationStatus: comment.moderationStatus,
      createdAt: new Date(comment.createdAt).toISOString()
    }));

    await csvWriter.writeRecords(records);
    return filePath;
  }

  // Generate statistics report PDF
  async generateStatsReport(stats, filename = 'statistics-report.pdf') {
    const filePath = path.join(this.tempDir, filename);
    const doc = new PDFDocument();

    doc.pipe(fs.createWriteStream(filePath));

    // Title
    doc.fontSize(20).text('Ruto Launched IT - Statistics Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'right' });
    doc.moveDown(2);

    // Summary statistics
    doc.fontSize(14).text('Summary Statistics');
    doc.moveDown();
    doc.fontSize(10);
    doc.text(`Total Promises: ${stats.totalPromises}`);
    doc.text(`Active Promises: ${stats.activePromises}`);
    doc.text(`Fulfilled Promises: ${stats.fulfilledPromises}`);
    doc.text(`Broken Promises: ${stats.brokenPromises}`);
    doc.text(`Total Users: ${stats.totalUsers}`);
    doc.text(`Active Users: ${stats.activeUsers}`);
    doc.text(`Total Comments: ${stats.totalComments}`);
    doc.text(`Total Votes: ${stats.totalVotes}`);
    doc.moveDown(2);

    // Category breakdown
    if (stats.categoryBreakdown && stats.categoryBreakdown.length > 0) {
      doc.fontSize(14).text('Promises by Category');
      doc.moveDown();
      doc.fontSize(10);
      stats.categoryBreakdown.forEach(cat => {
        doc.text(`${cat._id}: ${cat.count}`);
      });
      doc.moveDown(2);
    }

    // Status breakdown
    if (stats.statusBreakdown && stats.statusBreakdown.length > 0) {
      doc.fontSize(14).text('Promises by Status');
      doc.moveDown();
      doc.fontSize(10);
      stats.statusBreakdown.forEach(status => {
        doc.text(`${status._id}: ${status.count}`);
      });
      doc.moveDown(2);
    }

    // Recent activity
    if (stats.recentPromises && stats.recentPromises.length > 0) {
      doc.fontSize(14).text('Recent Promises');
      doc.moveDown();
      doc.fontSize(9);
      stats.recentPromises.slice(0, 10).forEach(promise => {
        doc.text(`• ${promise.title} (${new Date(promise.createdAt).toLocaleDateString()})`);
      });
    }

    doc.end();

    return new Promise((resolve, reject) => {
      doc.on('finish', () => resolve(filePath));
      doc.on('error', reject);
    });
  }

  // Clean up temporary files
  cleanupFile(filePath) {
    setTimeout(() => {
      fs.unlink(filePath, (err) => {
        if (err) console.error('Error deleting temp file:', err);
      });
    }, 3600000); // Delete after 1 hour
  }

  // Get file stream for download
  getFileStream(filePath) {
    return fs.createReadStream(filePath);
  }

  // Check if file exists
  fileExists(filePath) {
    return fs.existsSync(filePath);
  }
}

module.exports = new ExportService();