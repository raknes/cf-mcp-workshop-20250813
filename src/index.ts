import OAuthProvider from "@cloudflare/workers-oauth-provider";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { McpAgent } from "agents/mcp";
import { GoogleHandler } from "./google-handler.js";
import { registerAllTools } from "./tools";
import { Props } from "./utils";

export class MyMCP extends McpAgent<Env, Record<string, never>, Props> {
  server = new McpServer({
    name: "Travel Planner MCP",
    version: "1.0.0",
  });

  async init() {
    // Register all tools using the tools directory
    const props = this.props as Props;
    registerAllTools(this.server, props);
  }
}

// export default new OAuthProvider({
//   apiHandler: MyMCP.mount("/mcp") as any,
//   apiRoute: "/mcp",
//   authorizeEndpoint: "/authorize",
//   clientRegistrationEndpoint: "/register",
//   defaultHandler: GoogleHandler as any,
//   tokenEndpoint: "/token",
// });
export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);

    if (url.pathname === "/sse" || url.pathname === "/sse/message") {
      return MyMCP.serveSSE("/sse").fetch(request, env, ctx);
    }

    if (url.pathname === "/mcp") {
      return MyMCP.serve("/mcp").fetch(request, env, ctx);
    }

    return new Response("Not found", { status: 404 });
  },
};
