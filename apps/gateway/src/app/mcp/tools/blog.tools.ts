import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CategoryGateway } from '../../blog/categories/category.gateway.js';
import {
  ListCommentsByStatusQueryDto,
  ModerateCommentDto,
} from '../../blog/comments/dtos/index.js';
import type { CommentGateway } from '../../blog/comments/comment.gateway.js';
import {
  CreatePostDto,
  ListPostsQueryDto,
  PublishPostDto,
  UpdatePostDto,
} from '../../blog/posts/dtos/index.js';
import { updatePostRequest } from '../../blog/posts/functions/index.js';
import type { PostGateway } from '../../blog/posts/post.gateway.js';
import type { TagGateway } from '../../blog/tags/tag.gateway.js';
import { IdParamDto, PagingSchema } from '../../common/dtos/index.js';
import { MCP_TOOL_NAMES } from '../constants/index.js';
import { toolResultOf } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

export class BlogTools implements McpTools {
  constructor(
    private readonly posts: PostGateway,
    private readonly comments: CommentGateway,
    private readonly categories: CategoryGateway,
    private readonly tags: TagGateway,
  ) {}

  register(server: McpServer): void {
    this.registerPostReads(server);
    this.registerPostWrites(server);
    this.registerTaxonomy(server);
    this.registerComments(server);
  }

  private registerPostReads(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.BLOG_LIST_POSTS,
      {
        title: 'List blog posts',
        description:
          'Lists blog posts, optionally filtered by status (draft, published, archived), category or tag.',
        inputSchema: ListPostsQueryDto.schema,
        annotations: { readOnlyHint: true },
      },
      async (input) => {
        return toolResultOf(this.posts.list(input));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.BLOG_GET_POST,
      {
        title: 'Get a blog post',
        description: 'Gets one blog post with its full content.',
        inputSchema: IdParamDto.schema,
        annotations: { readOnlyHint: true },
      },
      async ({ id }) => {
        return toolResultOf(this.posts.get({ id, with_deleted: false }));
      },
    );
  }

  private registerPostWrites(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.BLOG_CREATE_POST,
      {
        title: 'Create a draft',
        description:
          'Creates a new blog post as a draft. Content is Markdown. Use the category and tag tools to find their ids.',
        inputSchema: CreatePostDto.schema,
      },
      async (input) => {
        return toolResultOf(this.posts.create(input));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.BLOG_UPDATE_POST,
      {
        title: 'Update a blog post',
        description:
          'Changes a blog post. Only the fields given in changes are updated; null clears excerpt or images.',
        inputSchema: IdParamDto.schema.extend({
          changes: UpdatePostDto.schema,
        }),
      },
      async ({ id, changes }) => {
        return toolResultOf(this.posts.update(updatePostRequest(id, changes)));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.BLOG_PUBLISH_POST,
      {
        title: 'Publish a blog post',
        description:
          'Publishes a draft, now or at published_at (ISO 8601 date-time).',
        inputSchema: IdParamDto.schema.extend(PublishPostDto.schema.shape),
      },
      async (input) => {
        return toolResultOf(this.posts.publish(input));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.BLOG_ARCHIVE_POST,
      {
        title: 'Archive a blog post',
        description: 'Takes a published post offline into the archive.',
        inputSchema: IdParamDto.schema,
        annotations: { idempotentHint: true },
      },
      async ({ id }) => {
        return toolResultOf(this.posts.archive(id));
      },
    );
  }

  private registerTaxonomy(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.BLOG_LIST_CATEGORIES,
      {
        title: 'List blog categories',
        description: 'Lists the blog categories as a tree (parent_id).',
        inputSchema: PagingSchema,
        annotations: { readOnlyHint: true },
      },
      async ({ limit, offset }) => {
        return toolResultOf(
          this.categories.list({ limit, offset, with_deleted: false }),
        );
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.BLOG_LIST_TAGS,
      {
        title: 'List blog tags',
        description: 'Lists the blog tags with their slugs.',
        inputSchema: PagingSchema,
        annotations: { readOnlyHint: true },
      },
      async ({ limit, offset }) => {
        return toolResultOf(
          this.tags.list({ limit, offset, with_deleted: false }),
        );
      },
    );
  }

  private registerComments(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.BLOG_LIST_COMMENTS,
      {
        title: 'List comments by status',
        description:
          'Lists blog comments with one status, e.g. COMMENT_STATUS_PENDING for the moderation queue.',
        inputSchema: ListCommentsByStatusQueryDto.schema,
        annotations: { readOnlyHint: true },
      },
      async (input) => {
        return toolResultOf(this.comments.listByStatus(input));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.BLOG_MODERATE_COMMENT,
      {
        title: 'Moderate a comment',
        description:
          'Approves a comment or marks it as spam or hate, with an optional note.',
        inputSchema: IdParamDto.schema.extend(ModerateCommentDto.schema.shape),
      },
      async (input) => {
        return toolResultOf(this.comments.moderate(input));
      },
    );
  }
}
