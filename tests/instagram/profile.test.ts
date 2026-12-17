import { afterEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/custom-mirror/profile/route";

vi.mock("@/lib/instagram/workerClient", () => ({
  resolveInstagramWithWorker: vi.fn(async () => ({username:"flora_and_feast", caption:"New drop", comments:[{text:"Love it!"}], repost_count:0, share_count:2500}))
}));
afterEach(() => { vi.unstubAllGlobals(); });

async function lookup(url:string) {
  return POST(new Request("https://example.org/api/custom-mirror/profile",{method:"POST",body:JSON.stringify({url})}));
}

it("combines public post metrics and profile artwork without using the post image", async () => {
  vi.stubGlobal("fetch", vi.fn(async (url:string) => {
    if (url.endsWith("/p/ABC123/")) return new Response('<meta property="og:description" content="12.4K likes, 348 comments"><meta property="og:image" content="https://a.cdninstagram.com/post">');
    if (url.endsWith("/flora_and_feast/")) return new Response('<meta property="og:title" content="Flora (@flora_and_feast)"><meta property="og:image" content="https://a.cdninstagram.com/logo">');
    if (url.endsWith("/logo")) return new Response(new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0,0,0,0,0]));
    throw Error();
  }));
  const response = await lookup("https://www.instagram.com/p/ABC123/");
  const data = await response.json();
  for (const key of ["caption","comment","audio"]) expect(data).not.toHaveProperty(key);
  expect(data).toMatchObject({username:"flora_and_feast",name:"Flora",logo:expect.stringContaining("data:image/png"),counts:{Likes:"12.4K",Comments:"348",Reposts:"0",Shares:"2500"}});
});

it("keeps unavailable profile details blank", async () => {
  vi.stubGlobal("fetch", async () => new Response("",{status:403}));
  expect(await (await lookup("https://instagram.com/flora/")).json()).toMatchObject({username:"flora",logo:"",counts:{}});
});

it("rejects unrelated links", async () => {
  expect((await lookup("https://example.org/flora/")).status).toBe(422);
});

it("checks the public embed owner when there is no profile metadata", async()=>{
  const context = {username:"studio",profile_pic_url:"https://a.cdninstagram.com/avatar"};
  vi.stubGlobal("fetch",async (url:string)=>{
    if (url.endsWith("/embed/")) return new Response(JSON.stringify({contextJSON:JSON.stringify({context})}));
    if (url.endsWith("/avatar")) return new Response(new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0,0,0,0,0]));
    return new Response("",{status:403});
  });
  expect((await (await lookup("@studio")).json()).logo).toMatch(/^data:image/);
  expect((await (await lookup("@different")).json()).logo).toBe("");
});

it("reads the author and formatted counts when the worker is unavailable", async () => {
  const {resolveInstagramWithWorker} = await import("@/lib/instagram/workerClient");
  vi.mocked(resolveInstagramWithWorker).mockRejectedValueOnce(Error("Unavailable"));
  vi.stubGlobal("fetch", async () => new Response('<meta property="og:description" content="1,234 likes, 2 comments - studio.art on May 2, 2026">'));
  expect(await (await lookup("https://www.instagram.com/reel/ABC123/")).json()).toMatchObject({
    username:"studio.art",counts:{Likes:"1234",Comments:"2"}
  });
});
