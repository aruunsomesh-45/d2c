require("@next/env").loadEnvConfig(process.cwd(),true);
const {createHmac}=require("node:crypto");
const env=process.env;
async function main(){
  const site=new URL(process.argv[2]);
  if(site.protocol!=="https:" || site.username || site.password || site.pathname!=="/" || site.search || site.hash) throw new Error("Supply a public HTTPS origin");
  const shop=env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  if(!/^[a-z0-9-]+\.myshopify\.com$/i.test(shop) || !env.SHOPIFY_CLIENT_SECRET || !env.SHOPIFY_CLIENT_ID) throw new Error("Missing Shopify app settings");
  const callback=new URL("/api/webhooks/shopify/orders/paid",site).href;
  const body=JSON.stringify({test:true,id:Date.now()});
  const post=secret=>fetch(callback,{method:"POST",body,redirect:"error",headers:{
    "Content-Type":"application/json","X-Shopify-Topic":"orders/paid","X-Shopify-Shop-Domain":shop,
    "X-Shopify-Hmac-Sha256":createHmac("sha256",secret).update(body).digest("base64"),
  }});
  if((await post("invalid")).status!==401) throw new Error("Endpoint did not reject invalid signature");
  const check=await post(env.SHOPIFY_CLIENT_SECRET);
  if(!check.ok || (await check.json()).action!=="test_ignored") throw new Error("Deployment did not accept the app signature");
  console.log("Webhook signature checks passed");
  const base="https://"+shop+"/admin/";
  const auth=await fetch(base+"oauth/access_token",{method:"POST",redirect:"error",body:new URLSearchParams({
    grant_type:"client_credentials",client_id:env.SHOPIFY_CLIENT_ID,client_secret:env.SHOPIFY_CLIENT_SECRET,
  })});
  if(!auth.ok) throw new Error("Shopify authentication failed");
  const token=(await auth.json()).access_token;
  async function graphql(query,variables={}){
    const response=await fetch(base+"api/2026-07/graphql.json",{method:"POST",redirect:"error",headers:{
      "Content-Type":"application/json","X-Shopify-Access-Token":token,
    },body:JSON.stringify({query,variables})});
    const json=await response.json();
    if(!response.ok||json.errors) throw new Error("Shopify subscription request failed: "+(json.errors?.[0]?.message||response.status));
    return json.data;
  }
  const existing=(await graphql("{webhookSubscriptions(first:250){nodes{topic uri} pageInfo{hasNextPage}}}")).webhookSubscriptions;
  if(existing.pageInfo.hasNextPage) throw new Error("Review subscriptions before adding more");
  for(const topic of ["ORDERS_PAID","REFUNDS_CREATE"]){
    if(existing.nodes.some(x=>x.topic===topic && x.uri===callback)){console.log(topic,"registered"); continue}
    if(!process.argv.includes("--register")){console.log(topic,"missing");continue}
    if(existing.nodes.some(x=>x.topic===topic)) throw new Error("Review existing destination for "+topic);
    const result=await graphql(`mutation Subscribe($topic:WebhookSubscriptionTopic!,$uri:String!){
      webhookSubscriptionCreate(topic:$topic,webhookSubscription:{uri:$uri,format:JSON}){
        webhookSubscription{id} userErrors{message}
      }}`,{topic,uri:callback});
    if(!result.webhookSubscriptionCreate.webhookSubscription) throw new Error("Could not register "+topic);
    console.log(topic,"registered");
  }
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
