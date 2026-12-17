import { afterEach, expect, it, vi } from "vitest";
import { generationRow, recordGeneration } from "@/lib/instagram/records";
import { saveArtwork, loadArtwork } from "@/lib/instagram/designStorage";
import { adminGraphql } from "@/lib/shopify/admin";

vi.mock("@/lib/shopify/admin",()=>({adminGraphql:vi.fn()}));
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetAllMocks()});

it("records generated handles and clean URLs without granting DM permission", async()=>{
  const id = "des_"+"1".repeat(32);
  const metadata = {handle:"@test_creator",instagramUrl:"https://www.instagram.com/p/ABC123/?igsh=private"};
  expect(JSON.stringify(generationRow(id,metadata))).not.toMatch(/test_creator|ABC123|private/);
  const row = generationRow(id,{...metadata,generated:true});
  expect(row).toMatchObject({status:"generated",designId:id,instagramHandle:"test_creator",
    instagramUrl:"https://www.instagram.com/p/ABC123/",followUp:false});
  vi.stubEnv("GOOGLE_MIRRORS_WEBHOOK_URL","https://example.org");
  vi.stubEnv("GOOGLE_ORDERS_SECRET","test");
  const send = vi.fn().mockResolvedValueOnce(Response.json({ok:true})).mockResolvedValueOnce(Response.json({ok:false}));
  vi.stubGlobal("fetch",send);
  expect(await recordGeneration(id,{...metadata,generated:true})).toBe(true);
  expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({secret:"test",designId:id,followUp:false,instagramHandle:"test_creator"});
  expect(await recordGeneration(id,metadata)).toBe(false);
});

it("round trips multiple Shopify chunks without a worker and rejects incomplete artwork",async()=>{
  vi.stubEnv("INSTAFIX_WORKER_URL",undefined);
  vi.stubEnv("MIRROR_STORAGE",undefined);
  const bytes = Buffer.alloc(120000,17);
  Buffer.from("89504e470d0a1a0a","hex").copy(bytes);
  const admin = vi.mocked(adminGraphql);
  admin.mockResolvedValueOnce({currentAppInstallation:{id:"fixture"}})
    .mockResolvedValueOnce({metafieldsSet:{metafields:[{},{},{}],userErrors:[]}});
  const {designId} = await saveArtwork({fileBytes:bytes,contentType:"image/png",fileName:"test.png",metadata:{}});
  const fields = admin.mock.calls[1][1].fields as {value:string}[];
  expect(fields).toHaveLength(3);
  admin.mockResolvedValueOnce({currentAppInstallation:{part0:fields[0],part1:fields[1],part2:fields[2]}});
  expect((await loadArtwork(designId)).bytes).toEqual(bytes);
  admin.mockResolvedValueOnce({currentAppInstallation:{part0:fields[0]}});
  await expect(loadArtwork(designId)).rejects.toThrow("not found");
});
