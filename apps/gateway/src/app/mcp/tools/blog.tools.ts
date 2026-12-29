import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../../blog/categories/dtos/index.js';
import type { CategoryGateway } from '../../blog/categories/category.gateway.js';
import {
  CreateCommentDto,
  ListCommentsByStatusQueryDto,
  ModerateCommentDto,
  UpdateCommentDto,
} from '../../blog/comments/dtos/index.js';
import type { CommentGateway } from '../../blog/comments/comment.gateway.js';
import {
  ListMediaQueryDto,
  UpdateMediaAltTextDto,
} from '../../blog/media/dtos/index.js';
import type { MediaGateway } from '../../blog/media/media.gateway.js';
import {
  CreatePostDto,
  ListPostsQueryDto,
  PublishPostDto,
  SlugParamDto,
  UpdatePostDto,
} from '../../blog/posts/dtos/index.js';
import { updatePostRequest } from '../../blog/posts/functions/index.js';
import type { PostGateway } from '../../blog/posts/post.gateway.js';
import type { TagGateway } from '../../blog/tags/tag.gateway.js';
import { IdParamDto } from '../../common/dtos/index.js';
import {
  MCP_ANNOTATIONS,
  MCP_ENTITIES,
  MCP_TOOL_ACTIONS,
} from '../constants/index.js';
import {
  registerChangeParentTool,
  registerDeleteRestoreTools,
  registerGetTool,
  registerListTool,
  registerTitledTools,
  toolNameOf,
  toolResultOf,
} from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';
import { McpWithDeletedSchema } from '../schemas/index.js';

const { BLOG_POST, BLOG_CATEGORY, BLOG_TAG, BLOG_COMMENT, BLOG_MEDIA } =
  MCP_ENTITIES;

export class BlogTools implements McpTools {
  constructor(
    private readonly posts: PostGateway,
    private readonly comments: CommentGateway,
    private readonly categories: CategoryGateway,
    private readonly tags: TagGateway,
    private readonly media: MediaGateway,
  ) {}

  register(server: McpServer): void {
    this.registerPosts(server);
    this.registerCategories(server);
    registerTitledTools(server, BLOG_TAG, this.tags);
    this.registerComments(server);
    this.registerMedia(server);
  }

  private registerPosts(server: McpServer): void {
    server.registerTool(
      toolNameOf(BLOG_POST, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'List blog posts',
        description:
          'Lists blog posts, optionally filtered by status (draft, published, archived), category or tag.',
        inputSchema: ListPostsQueryDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.posts.list(input));
      },
    );
    registerGetTool(server, BLOG_POST, this.posts);
    server.registerTool(
      toolNameOf(BLOG_POST, MCP_TOOL_ACTIONS.GET_BY_SLUG),
      {
        title: 'Get a published post by slug',
        description:
          'Gets a published blog post by its slug, as readers see it.',
        inputSchema: SlugParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ slug }) => {
        return toolResultOf(this.posts.getPublished(slug));
      },
    );
    server.registerTool(
      toolNameOf(BLOG_POST, MCP_TOOL_ACTIONS.CREATE),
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
      toolNameOf(BLOG_POST, MCP_TOOL_ACTIONS.UPDATE),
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
      toolNameOf(BLOG_POST, MCP_TOOL_ACTIONS.PUBLISH),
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
      toolNameOf(BLOG_POST, MCP_TOOL_ACTIONS.ARCHIVE),
      {
        title: 'Archive a blog post',
        description: 'Takes a published post offline into the archive.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id }) => {
        return toolResultOf(this.posts.archive(id));
      },
    );
    server.registerTool(
      toolNameOf(BLOG_POST, MCP_TOOL_ACTIONS.UNARCHIVE),
      {
        title: 'Unarchive a blog post',
        description: 'Brings an archived post back online.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id }) => {
        return toolResultOf(this.posts.unarchive(id));
      },
    );
    registerDeleteRestoreTools(server, BLOG_POST, this.posts);
  }

  private registerCategories(server: McpServer): void {
    registerListTool(server, BLOG_CATEGORY, this.categories);
    registerGetTool(server, BLOG_CATEGORY, this.categories);
    server.registerTool(
      toolNameOf(BLOG_CATEGORY, MCP_TOOL_ACTIONS.CREATE),
      {
        title: 'Create a blog category',
        description:
          'Creates a blog category with an optional description, optionally below a parent (parent_id).',
        inputSchema: CreateCategoryDto.schema,
      },
      async (input) => {
        return toolResultOf(this.categories.create(input));
      },
    );
    server.registerTool(
      toolNameOf(BLOG_CATEGORY, MCP_TOOL_ACTIONS.UPDATE),
      {
        title: 'Update a blog category',
        description: 'Changes title and description of a blog category.',
        inputSchema: IdParamDto.schema.extend(UpdateCategoryDto.schema.shape),
      },
      async (input) => {
        return toolResultOf(this.categories.update(input));
      },
    );
    registerChangeParentTool(server, BLOG_CATEGORY, this.categories);
    registerDeleteRestoreTools(server, BLOG_CATEGORY, this.categories);
  }

  private registerComments(server: McpServer): void {
    server.registerTool(
      toolNameOf(BLOG_COMMENT, MCP_TOOL_ACTIONS.LIST_FOR_POST),
      {
        title: 'Comments of a post',
        description: 'Lists the comments of one blog post (id = post id).',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ id }) => {
        return toolResultOf(this.comments.listForPost(id));
      },
    );
    server.registerTool(
      toolNameOf(BLOG_COMMENT, MCP_TOOL_ACTIONS.LIST_BY_STATUS),
      {
        title: 'Comments by status',
        description:
          'Lists blog comments with one status, e.g. COMMENT_STATUS_PENDING for the moderation queue.',
        inputSchema: ListCommentsByStatusQueryDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.comments.listByStatus(input));
      },
    );
    registerGetTool(server, BLOG_COMMENT, this.comments);
    server.registerTool(
      toolNameOf(BLOG_COMMENT, MCP_TOOL_ACTIONS.CREATE),
      {
        title: 'Write a comment',
        description:
          'Writes a comment on a blog post (id = post id) as the signed-in user, optionally as a reply (parent_id).',
        inputSchema: IdParamDto.schema.extend(CreateCommentDto.schema.shape),
      },
      async ({ id, ...body }) => {
        return toolResultOf(this.comments.create({ post_id: id, ...body }));
      },
    );
    server.registerTool(
      toolNameOf(BLOG_COMMENT, MCP_TOOL_ACTIONS.UPDATE),
      {
        title: 'Edit a comment',
        description: 'Changes the content of a comment.',
        inputSchema: IdParamDto.schema.extend(UpdateCommentDto.schema.shape),
      },
      async (input) => {
        return toolResultOf(this.comments.update(input));
      },
    );
    server.registerTool(
      toolNameOf(BLOG_COMMENT, MCP_TOOL_ACTIONS.MODERATE),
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
    registerDeleteRestoreTools(server, BLOG_COMMENT, this.comments);
  }

  /** ohne Upload: der läuft über die UI oder die API */
  private registerMedia(server: McpServer): void {
    server.registerTool(
      toolNameOf(BLOG_MEDIA, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'List blog images',
        description:
          'Lists uploaded blog images, optionally only pending or ready ones.',
        inputSchema: ListMediaQueryDto.schema.extend(
          McpWithDeletedSchema.shape,
        ),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.media.list(input));
      },
    );
    registerGetTool(server, BLOG_MEDIA, this.media);
    server.registerTool(
      toolNameOf(BLOG_MEDIA, MCP_TOOL_ACTIONS.GET_URL),
      {
        title: 'Blog image url',
        description: 'Gets the public url of a blog image.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ id }) => {
        return toolResultOf(this.media.getUrl(id));
      },
    );
    server.registerTool(
      toolNameOf(BLOG_MEDIA, MCP_TOOL_ACTIONS.UPDATE_ALT_TEXT),
      {
        title: 'Set alt text',
        description:
          'Sets the alt text of a blog image for screen readers; null removes it.',
        inputSchema: IdParamDto.schema.extend(
          UpdateMediaAltTextDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id, alt_text }) => {
        return toolResultOf(
          this.media.updateAltText({ id, alt_text: alt_text ?? undefined }),
        );
      },
    );
    registerDeleteRestoreTools(server, BLOG_MEDIA, this.media);
  }
}
