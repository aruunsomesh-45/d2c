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

it("uses a verified public profile image from structured data and coalesces simultaneous requests",async()=>{
  const page = (name:string)=>JSON.stringify({"@type":"ProfilePage",mainEntity:{
    "@type":"Person",url:"https://www.instagram.com/"+name+"/",image:{url:"https://a.cdninstagram.com/"+name}
  }});
  const read = vi.fn(async (url:string)=>{
    if (url.endsWith("/author/")) return new Response([page("suggestion"),page("author")].map(json=>
      '<script type="application/ld+json">'+json+'</script>').join(""));
    if (url.endsWith("/author")) return new Response(new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0,0,0,0,0]));
    throw Error();
  });
  vi.stubGlobal("fetch",read);
  const results = await Promise.all([lookup("https://instagram.com/author/"),lookup("https://instagram.com/AUTHOR/")]);
  for (const result of results) expect((await result.json()).logo).toMatch(/^data:image/);
  expect(read).toHaveBeenCalledTimes(2);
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
  expect((await (await lookup("https://instagram.com/studio/")).json()).logo).toMatch(/^data:image/);
  expect((await (await lookup("https://instagram.com/different/")).json()).logo).toBe("");
});

it("requires a link before fetching anything",async()=>{
  const fetcher = vi.fn();
  vi.stubGlobal("fetch",fetcher);
  for (const value of ["@studio","studio","https://instagram.com.evil.example/studio/"])
    expect((await lookup(value)).status).toBe(422);
  expect(fetcher).not.toHaveBeenCalled();
});

it("recovers from a temporary failure using the canonical profile and approved photo redirects",async()=>{
  let reads=0;
  vi.stubGlobal("fetch",async (url:string)=>{
    if (url==="https://www.instagram.com/room.studio/" && ++reads===2)
      return new Response('<meta property="og:url" content="https://instagram.com/room.studio/"><meta property="og:image" content="https://a.cdninstagram.com/avatar">');
    if (url.endsWith("/avatar")) return Response.redirect("https://b.fbcdn.net/photo");
    if (url.endsWith("/photo")) return new Response(new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0,0,0,0,0]));
    return new Response("",{status:503});
  });
  const result = await (await lookup("instagram.com/_u/Room.Studio/?igsh=token")).json();
  expect(result).toMatchObject({username:"room.studio",url:"https://www.instagram.com/room.studio/",logo:expect.stringContaining("data:image/png")});
});

it("reads the author and formatted counts when the worker is unavailable", async () => {
  const {resolveInstagramWithWorker} = await import("@/lib/instagram/workerClient");
  vi.mocked(resolveInstagramWithWorker).mockRejectedValueOnce(Error("Unavailable"));
  vi.stubGlobal("fetch", async () => new Response('<meta property="og:description" content="1,234 likes, 2 comments - studio.art on May 2, 2026">'));
  expect(await (await lookup("https://www.instagram.com/reel/ABC123/")).json()).toMatchObject({
    username:"studio.art",counts:{Likes:"1234",Comments:"2"}
  });
});
