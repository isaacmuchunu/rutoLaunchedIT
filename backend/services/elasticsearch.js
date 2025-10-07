const { Client } = require('@elastic/elasticsearch');

class ElasticsearchService {
  constructor() {
    this.client = new Client({
      node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
      auth: {
        username: process.env.ELASTICSEARCH_USERNAME || 'elastic',
        password: process.env.ELASTICSEARCH_PASSWORD || 'changeme'
      }
    });

    this.indexes = {
      promises: 'promises',
      comments: 'comments',
      users: 'users'
    };
  }

  // Initialize indexes with mappings
  async initializeIndexes() {
    try {
      // Create promises index
      await this.client.indices.create({
        index: this.indexes.promises,
        body: {
          mappings: {
            properties: {
              title: { type: 'text', analyzer: 'standard' },
              description: { type: 'text', analyzer: 'standard' },
              category: { type: 'keyword' },
              status: { type: 'keyword' },
              priority: { type: 'keyword' },
              tags: { type: 'keyword' },
              verificationStatus: { type: 'keyword' },
              verificationScore: { type: 'float' },
              createdBy: { type: 'keyword' },
              createdAt: { type: 'date' },
              dateMade: { type: 'date' },
              deadline: { type: 'date' },
              viewCount: { type: 'integer' },
              votes: {
                properties: {
                  fulfilled: { type: 'integer' },
                  broken: { type: 'integer' },
                  uncertain: { type: 'integer' }
                }
              }
            }
          }
        }
      }, { ignore: [400] }); // Ignore if index already exists

      // Create comments index
      await this.client.indices.create({
        index: this.indexes.comments,
        body: {
          mappings: {
            properties: {
              content: { type: 'text', analyzer: 'standard' },
              promise: { type: 'keyword' },
              author: { type: 'keyword' },
              parentComment: { type: 'keyword' },
              createdAt: { type: 'date' },
              votes: {
                properties: {
                  up: { type: 'integer' },
                  down: { type: 'integer' }
                }
              },
              moderationStatus: { type: 'keyword' }
            }
          }
        }
      }, { ignore: [400] });

      console.log('Elasticsearch indexes initialized');
    } catch (error) {
      console.error('Error initializing Elasticsearch indexes:', error);
    }
  }

  // Index a promise
  async indexPromise(promise) {
    try {
      await this.client.index({
        index: this.indexes.promises,
        id: promise._id.toString(),
        body: {
          title: promise.title,
          description: promise.description,
          category: promise.category,
          status: promise.status,
          priority: promise.priority,
          tags: promise.tags,
          verificationStatus: promise.verificationStatus,
          verificationScore: promise.verificationScore,
          createdBy: promise.createdBy.toString(),
          createdAt: promise.createdAt,
          dateMade: promise.dateMade,
          deadline: promise.deadline,
          viewCount: promise.viewCount,
          votes: promise.votes
        }
      });
    } catch (error) {
      console.error('Error indexing promise:', error);
    }
  }

  // Index a comment
  async indexComment(comment) {
    try {
      await this.client.index({
        index: this.indexes.comments,
        id: comment._id.toString(),
        body: {
          content: comment.content,
          promise: comment.promise.toString(),
          author: comment.author.toString(),
          parentComment: comment.parentComment?.toString(),
          createdAt: comment.createdAt,
          votes: comment.votes,
          moderationStatus: comment.moderationStatus
        }
      });
    } catch (error) {
      console.error('Error indexing comment:', error);
    }
  }

  // Search promises with advanced filters
  async searchPromises(query, filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20 } = pagination;
      const from = (page - 1) * limit;

      const must = [];
      const filter = [];

      // Text search
      if (query) {
        must.push({
          multi_match: {
            query: query,
            fields: ['title^3', 'description^2', 'tags'],
            fuzziness: 'AUTO'
          }
        });
      }

      // Filters
      if (filters.category) {
        filter.push({ term: { category: filters.category } });
      }

      if (filters.status) {
        filter.push({ term: { status: filters.status } });
      }

      if (filters.priority) {
        filter.push({ term: { priority: filters.priority } });
      }

      if (filters.verificationStatus) {
        filter.push({ term: { verificationStatus: filters.verificationStatus } });
      }

      if (filters.dateFrom || filters.dateTo) {
        const dateRange = {};
        if (filters.dateFrom) dateRange.gte = filters.dateFrom;
        if (filters.dateTo) dateRange.lte = filters.dateTo;
        filter.push({ range: { dateMade: dateRange } });
      }

      if (filters.deadlineFrom || filters.deadlineTo) {
        const deadlineRange = {};
        if (filters.deadlineFrom) deadlineRange.gte = filters.deadlineFrom;
        if (filters.deadlineTo) deadlineRange.lte = filters.deadlineTo;
        filter.push({ range: { deadline: deadlineRange } });
      }

      if (filters.minScore !== undefined) {
        filter.push({ range: { verificationScore: { gte: filters.minScore } } });
      }

      const body = {
        from,
        size: limit,
        query: {
          bool: {
            must,
            filter
          }
        },
        sort: this.buildSort(filters.sortBy, filters.sortOrder),
        highlight: {
          fields: {
            title: {},
            description: {}
          }
        }
      };

      const result = await this.client.search({
        index: this.indexes.promises,
        body
      });

      return {
        hits: result.hits.hits.map(hit => ({
          _id: hit._id,
          ...hit._source,
          highlight: hit.highlight
        })),
        total: result.hits.total.value,
        aggregations: result.aggregations
      };
    } catch (error) {
      console.error('Error searching promises:', error);
      throw error;
    }
  }

  // Build sort configuration
  buildSort(sortBy = 'createdAt', sortOrder = 'desc') {
    const sort = [];

    switch (sortBy) {
      case 'relevance':
        sort.push('_score');
        break;
      case 'dateMade':
        sort.push({ dateMade: { order: sortOrder } });
        break;
      case 'deadline':
        sort.push({ deadline: { order: sortOrder } });
        break;
      case 'verificationScore':
        sort.push({ verificationScore: { order: sortOrder } });
        break;
      case 'viewCount':
        sort.push({ viewCount: { order: sortOrder } });
        break;
      case 'createdAt':
      default:
        sort.push({ createdAt: { order: sortOrder } });
        break;
    }

    return sort;
  }

  // Get search suggestions
  async getSuggestions(query, field = 'title') {
    try {
      const result = await this.client.search({
        index: this.indexes.promises,
        body: {
          suggest: {
            text: query,
            [field]: {
              term: {
                field: field,
                suggest_mode: 'popular'
              }
            }
          }
        }
      });

      return result.suggest[field][0].options.map(option => option.text);
    } catch (error) {
      console.error('Error getting suggestions:', error);
      return [];
    }
  }

  // Delete document from index
  async deleteDocument(index, id) {
    try {
      await this.client.delete({
        index: this.indexes[index],
        id: id.toString()
      });
    } catch (error) {
      console.error('Error deleting document:', error);
    }
  }

  // Update document in index
  async updateDocument(index, id, doc) {
    try {
      await this.client.update({
        index: this.indexes[index],
        id: id.toString(),
        body: {
          doc
        }
      });
    } catch (error) {
      console.error('Error updating document:', error);
    }
  }

  // Get search aggregations for filters
  async getAggregations() {
    try {
      const result = await this.client.search({
        index: this.indexes.promises,
        body: {
          size: 0,
          aggs: {
            categories: {
              terms: { field: 'category' }
            },
            statuses: {
              terms: { field: 'status' }
            },
            priorities: {
              terms: { field: 'priority' }
            },
            verificationStatuses: {
              terms: { field: 'verificationStatus' }
            },
            avgVerificationScore: {
              avg: { field: 'verificationScore' }
            }
          }
        }
      });

      return result.aggregations;
    } catch (error) {
      console.error('Error getting aggregations:', error);
      return {};
    }
  }
}

module.exports = new ElasticsearchService();