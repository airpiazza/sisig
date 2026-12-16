import { render, route, prefix } from "rwsdk/router";
import { defineApp } from "rwsdk/worker";

import { RealtimeDocument } from "@/app/documents/realtimeDocument";
import { StaticDocument } from "@/app/documents/staticDocument";
import { setCommonHeaders } from "@/app/headers";
import Add from "./app/pages/add";
import DesignSystem from "./app/pages/designSystem";
import Edit from "./app/pages/edit";
import { addItem, editItem, deleteItem } from "./app/server/functions";
import Items from "./app/pages/items";
import Login from "./app/pages/login";

import { env } from "cloudflare:workers";
import {
  SyncedStateServer,
  syncedStateRoutes,
} from "rwsdk/use-synced-state/worker";

import { auth } from "./utils/auth";

export { SyncedStateServer };

export type AppContext = { 
  session?: typeof auth.$Infer.Session | null
};

export default defineApp([
  setCommonHeaders(),
  async function sessionMiddleware({ request, ctx }) {
    ctx.session = await auth.api.getSession({
      headers: request.headers
    });
  },
  render(RealtimeDocument, [route("/auth/login", Login)]),
  route("/api/auth/*", ({ request }) => auth.handler(request)),
  async function requireUser({ ctx }) {
    if (!ctx.session?.session.userId) {
      return new Response(null, {
        status: 302,
        headers: { Location: "/auth/login" },
      });
    }
  },
  render(StaticDocument, [route("/design-system", DesignSystem)]),
  route("/", () => new Response(null, { status: 302, headers: { Location: "/items" } })),
  render(RealtimeDocument, [route("/items", Items)]),
  render(StaticDocument, [
    prefix("/items", [
      route("/add", {
        get: () => <Add />,
        post: async ({ request }) => {
          const formData = await request.formData();
          await addItem(formData);
          return new Response(null, { status: 302, headers: { Location: "/items" } });
        },
      }),
      route("/:id/edit", {
        get: ({ params }) => <Edit id={params.id} />,
        post: async ({ request, params }) => {
          const formData = await request.formData();
          await editItem(params.id, formData);
          return new Response(null, { status: 302, headers: { Location: "/items" } });
        },
      }),
    ]),
  ]),
  route("/items/:id/delete", {
    post: async ({ params }) => {
      await deleteItem(params.id);
      return new Response(null, { status: 302, headers: { Location: "/items" } });
    },
  }),
  ...syncedStateRoutes(() => env.SYNCED_STATE_SERVER),
]);