import { createMcpHttpHandler } from '../src/transports/httpHandler.mjs';

export default createMcpHttpHandler({
  serverName: 'joycemeyer-de-mcp',
  version: '1.0.0',
  stateless: true,
});
