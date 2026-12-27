import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { of } from 'rxjs';
import type { CategoryGateway } from '../../blog/categories/category.gateway.js';
import type { CommentGateway } from '../../blog/comments/comment.gateway.js';
import type { PostGateway } from '../../blog/posts/post.gateway.js';
import type { TagGateway } from '../../blog/tags/tag.gateway.js';
import { MCP_TOOL_NAMES } from '../constants/index.js';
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

  new BlogTools(
    posts as unknown as PostGateway,
    {} as CommentGateway,
    {} as CategoryGateway,
    {} as TagGateway,
  ).register(server);

  it('updates only the fields given in changes', async () => {
    await (handlers.get(MCP_TOOL_NAMES.BLOG_UPDATE_POST) as Handler)({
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
});
