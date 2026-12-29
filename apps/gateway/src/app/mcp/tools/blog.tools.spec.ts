import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { of } from 'rxjs';
import type { CategoryGateway } from '../../blog/categories/category.gateway.js';
import type { CommentGateway } from '../../blog/comments/comment.gateway.js';
import type { MediaGateway } from '../../blog/media/media.gateway.js';
import type { PostGateway } from '../../blog/posts/post.gateway.js';
import type { TagGateway } from '../../blog/tags/tag.gateway.js';
import { MCP_ENTITIES, MCP_TOOL_ACTIONS } from '../constants/index.js';
import { toolNameOf } from '../functions/index.js';
import { BlogTools } from './blog.tools.js';

type Handler = (input: Record<string, unknown>) => Promise<CallToolResult>;

const ID = '0192f3a0-0000-7000-8000-000000000b01';

describe('BlogTools', () => {
  const handlers = new Map<string, Handler>();
  const server = {
    registerTool: (name: string, _config: unknown, handler: Handler) => {
      handlers.set(name, handler);
    },
  } as unknown as McpServer;
  const posts = {
    update: jest.fn().mockReturnValue(of({ post: { id: ID } })),
  };
  const comments = {
    create: jest.fn().mockReturnValue(of({ comment: { id: 'c-1' } })),
  };

  new BlogTools(
    posts as unknown as PostGateway,
    comments as unknown as CommentGateway,
    {} as CategoryGateway,
    {} as TagGateway,
    {} as MediaGateway,
  ).register(server);

  const call = (name: string, input: Record<string, unknown>) => {
    return (handlers.get(name) as Handler)(input);
  };

  it('registers every blog endpoint except the upload as a tool', () => {
    expect(handlers.size).toBe(37);
  });

  it('updates only the fields given in changes', async () => {
    await call(toolNameOf(MCP_ENTITIES.BLOG_POST, MCP_TOOL_ACTIONS.UPDATE), {
      id: ID,
      changes: { title: 'Neuer Titel' },
    });

    expect(posts.update).toHaveBeenCalledWith(
      expect.objectContaining({
        id: ID,
        title: 'Neuer Titel',
        update_mask: ['title'],
      }),
    );
  });

  it('writes a comment on the post given as id', async () => {
    await call(toolNameOf(MCP_ENTITIES.BLOG_COMMENT, MCP_TOOL_ACTIONS.CREATE), {
      id: ID,
      content: 'Schöner Beitrag!',
    });

    expect(comments.create).toHaveBeenCalledWith({
      post_id: ID,
      content: 'Schöner Beitrag!',
    });
  });
});
