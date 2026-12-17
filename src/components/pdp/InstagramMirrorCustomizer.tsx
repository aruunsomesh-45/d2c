"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { mirrorLink } from "@/lib/instagram/url";
import { CircleUserRound, Heart, Search, Wifi } from "lucide-react";

const labels = ["Likes", "Comments", "Reposts", "Shares"] as const;
type Counts = Partial<Record<typeof labels[number], string>>;
interface Design {
  designId: string;
  designUrl: string;
  designPath: string;
  handle: string;
  song: string;
  caption: string;
  counts: Counts;
  sourceLabel: string;
  instagramUrl?: string;
}
export interface InstagramMirrorCustomizerHandle {
  exportAndSaveDesign: () => Promise<Design | null>;
}
interface Props {
  frameWidthIn: number;
  frameHeightIn: number;
  placeholderHandle: string;
}

async function artwork(svg: SVGSVGElement) {
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 4800;
  const context = canvas.getContext("2d");
  if (!context) throw Error("Couldn’t prepare the print file.");
  context.drawImage(image,0,0,2400,4800);
  return new Promise<Blob>((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(Error("Export failed.")), "image/png"));
}

const demo = {Likes:"549K", Comments:"1,793", Reposts:"3,811", Shares:"28.2K"};
function textWidth(value:string, size:number) {
  return Array.from(value).reduce((width,char) => width + size * (
    /[^\x00-\x7f]/.test(char) ? 1 : /[MWmw@]/.test(char) ? .88 : /[ ilI.,!]/.test(char) ? .28 : .56
  ),0);
}

function Plane({x,y,size}:{x:number;y:number;size:number}) {
  return <svg x={x} y={y} width={size} height={size} viewBox="0 0 32 32">
    <path d="M2 5H30L15 29L12 15ZM12 15L30 5" stroke="currentColor" strokeLinejoin="round" strokeWidth="2.5" fill="none"/>
  </svg>;
}

const input = "mt-1 w-full min-w-0 rounded-xl border border-[#c9c4b5] bg-white px-3 py-2 text-sm font-normal text-black focus:outline-[#810100]";
export const InstagramMirrorCustomizer = forwardRef<InstagramMirrorCustomizerHandle,Props>(
function InstagramMirrorCustomizer({frameWidthIn,frameHeightIn,placeholderHandle},ref) {
  const svg = useRef<SVGSVGElement>(null);
  const [link,setLink] = useState("");

  const [handle,setHandle] = useState("");

  const [logo,setLogo] = useState("");
  const [counts,setCounts] = useState<Counts>({});
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [song,setSong] = useState("");
  const [caption,setCaption] = useState("");
  const [needsPhoto,setNeedsPhoto] = useState(false);
  const resolved = useRef<{username:string;url:string;counts:Counts} | null>(null);
  const [saved,setSaved] = useState<Design | null>(null);
  const saving = useRef(false);
  function invalidate() {
    setSaved(null);
    setMessage("");
  }
  const printedCounts = {...demo,...counts};
  const missing = labels.filter(key=>!counts[key]);
  const username = handle || placeholderHandle.replace(/^@/,"");
  const glassBottom = caption.trim() ? 666 : 691;
  const idWidth = textWidth(username,14) * 1.06;
  const captionWidth = textWidth(caption.trim(),15);
  const rowScale = Math.min(1, 348 / (idWidth + captionWidth));

  const generateButton = useRef<HTMLButtonElement>(null);

  function changeLink(value:string) {
    resolved.current = null;
    invalidate();
    setLink(value);
    setHandle("");
    setLogo("");
    setCounts({});
    setNeedsPhoto(false);
  }

  async function choosePhoto(file?:File) {
    if (!file || saving.current) return;
    setBusy(true);
    saving.current = true;
    try {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5_000_000) throw Error();
      const bitmap = await createImageBitmap(file);
      const size = Math.min(bitmap.width, bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      canvas.getContext("2d")!.drawImage(bitmap,(bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,256,256);
      bitmap.close();
      setLogo(canvas.toDataURL("image/jpeg",0.9));
      invalidate();
      setMessage("Photo ready. Select Generate Mirror to save your design.");
    } catch {
      setMessage("Choose a JPG, PNG or WebP photo under 5 MB.");
    } finally { saving.current = false; setBusy(false); }
  }

  async function generate() {
    if (saved || saving.current || !svg.current) return;
    const parsed = mirrorLink(link);
    if (!parsed) {
      setMessage("Paste an Instagram profile, post or reel link.");
      return;
    }
    saving.current = true;
    setBusy(true);
    setMessage("Finding your Instagram profile photo…");
    try {
      let profile = resolved.current;
      let photo = logo;
      if (!profile || !photo) {
        const response = await fetch("/api/custom-mirror/profile", {
          method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({url:parsed.url})
        });
        const data = await response.json();
        if (!response.ok || !data.username) throw Error(data.error || "Try a public Instagram profile link.");
        profile = {username:data.username,url:data.url,counts:data.counts || {}};
        resolved.current = profile;
        photo = data.logo || "";
      }
      const account = profile.username;
      if (photo) {
        const image = new Image();
        image.src = photo;
        await image.decode().catch(()=>{ photo = ""; });
      }
      const metrics:Counts = profile.counts || {};
      // Commit the new avatar and counts before serializing the SVG for printing.
      flushSync(()=>{
        setHandle(account);
        setLogo(photo || "");
        setCounts(metrics);
      });
      if (!photo) {
        setNeedsPhoto(true);
        setMessage("We found @"+account+" but couldn’t load the photo. Choose a photo below to finish your mirror.");
        return;
      }
      setNeedsPhoto(false);
      setMessage("Saving your mirror…");
      const details = {handle:"@"+account,song:song.trim(),caption:caption.trim(),
        counts:{...demo,...metrics},instagramUrl:profile.url,
        sourceLabel:labels.some(key=>!metrics[key]) ? "Instagram frame with sample details" : "Instagram frame"};
      const form = new FormData();
      form.append("file",await artwork(svg.current),"instagram-frame.png");
      form.append("metadata",JSON.stringify({...details,generated:true,glass:"Leave transparent centre unprinted",frameWidthIn,frameHeightIn}));
      const result = await fetch("/api/custom-mirror/design",{method:"POST",body:form});
      const data = await result.json();
      if (!result.ok || !data.ok || !data.designId) throw Error(data.error || "Couldn’t save your mirror.");
      setSaved({...data,...details});
      setMessage(data.recorded === false
        ? "Artwork saved, but we couldn’t record your Instagram details. You can still add it to your cart."
        : "Mirror saved. You can now add it to your cart.");
    } catch(error) {
      setMessage(error instanceof Error ? error.message : "Couldn’t save your mirror. Please try again.");
    } finally { saving.current = false; setBusy(false); }
  }

  useImperativeHandle(ref, () => ({
    async exportAndSaveDesign() {
      if (!saved && !saving.current) {
        setMessage("Click Generate Mirror to save your design first.");
        generateButton.current?.focus();
      }
      return saved;
    }
  }));

  const portrait = (x:number,y:number,r:number) => logo
    ? <svg x={x} y={y} width={r*2} height={r*2} viewBox="0 0 40 40">
        <image href={logo} width="40" height="40" preserveAspectRatio="xMidYMid slice" clipPath="circle(20px at 20px 20px)" />
      </svg>
    : handle ? <g>
        <circle cx={x+r} cy={y+r} r={r} fill="#810100"/>
        <text x={x+r} y={y+r*1.35} textAnchor="middle" fill="white" fontSize={r}>{handle[0].toUpperCase()}</text>
      </g> : <CircleUserRound x={x} y={y} size={2*r} strokeWidth={1.3}/>;

  return <section className="space-y-4 border-t border-[#c9c4b5] pt-5 text-sm text-[#221c1b]">
    <h3 className="font-semibold text-lg">Personalise your Instagram mirror</h3>
    <label className="block">Instagram link
      <input type="url" autoCapitalize="none" spellCheck={false} disabled={busy} className={input}
        placeholder="https://www.instagram.com/yourprofile/" value={link} onChange={e=>changeLink(e.target.value)}/>
    </label>
    <p className="text-xs leading-relaxed">Only public Instagram accounts work. Paste a profile, post or reel link.</p>
    {handle && missing.length > 0 && <p className="text-xs">Sample details included in print: {missing.join(", ")}</p>}
    <label className="block">Song title (optional)
      <input className={input} disabled={busy} maxLength={32} placeholder="Enter a song title" value={song} onChange={e=>{invalidate();setSong(e.target.value)}}/>
    </label>
    <label className="block">Your caption (optional)
      <input className={input} disabled={busy} maxLength={40} placeholder="Write a caption" value={caption} onChange={e=>{invalidate();setCaption(e.target.value)}}/>
    </label>
    {needsPhoto && !logo && <p role="status" className="text-[#810100]">{message}</p>}
    {needsPhoto && !saved && <label className="block">Upload your Instagram profile photo
      <input type="file" accept="image/jpeg,image/png,image/webp" className={input} disabled={busy}
        onChange={e=>void choosePhoto(e.target.files?.[0])}/>
    </label>}
    <button ref={generateButton} type="button" disabled={busy || !!saved}
      onClick={()=>void generate()} aria-describedby="mirror-note"
      className="w-full rounded-xl bg-[#810100] px-5 py-3 font-semibold text-white disabled:opacity-60">
      {busy ? "Generating…" : saved ? "Mirror saved" : "Generate Mirror"}
    </button>
    <p id="mirror-note" className="text-xs">Generate Mirror saves your mockup, Instagram ID and link so we can match your design to your order.</p>
    {(!needsPhoto || logo) && <p role="status" className="text-[#810100]">{message}</p>}
    <figure aria-busy={busy} className="rounded-2xl bg-[#e8e4dc] py-6 px-4">
      <div className="mx-auto max-w-[380px] rounded-[12%/6%] bg-[#cdd3d6] shadow-[4px_5px_0_#bbb3a9,0_14px_30px_#392b222b]">
        <svg ref={svg} width="400" height="800" viewBox="0 0 400 800" style={{width:"100%",height:"auto",display:"block",color:"#171519",fontFamily:"Arial, sans-serif"}} fill="#171519" role="img" aria-label="Instagram mirror with clear centre">
          <defs>
            <linearGradient id="story" x1="0" y1="1" x2="1" y2="0">
              <stop stopColor="#ffbf35"/><stop offset=".5" stopColor="#f34343"/><stop offset="1" stopColor="#b323a6"/>
            </linearGradient>
          </defs>
          <path fill="#faf2e9" fillRule="evenodd" d={`M48 0H352Q400 0 400 48V752Q400 800 352 800H48Q0 800 0 752V48Q0 0 48 0ZM20 135Q6 135 6 149V${glassBottom-14}Q6 ${glassBottom} 20 ${glassBottom}H380Q394 ${glassBottom} 394 ${glassBottom-14}V149Q394 135 380 135Z`}/>
          <text x="35" y="31" fontSize="17" fontWeight="700">11:11</text>
          {[5,9,13,16].map((h,i)=><rect key={h} x={285+i*6} y={31-h} width="4" height={h} rx="1.5"/>)}
          <Wifi x={315} y={12} size={21} strokeWidth={3}/>
          <rect x="344" y="16" width="28" height="14" rx="3" stroke="currentColor" fill="none"/>
          <rect x="346" y="18" width="17" height="10" rx="2"/><rect x="374" y="20" width="2" height="6" rx="1"/>
          <g aria-label="Instagram" transform="translate(139 41) skewX(-7)" fill="none" stroke="currentColor" strokeWidth="2.65" strokeLinecap="round" strokeLinejoin="round">
            <title>Instagram</title>
            <path d="M5 13C-1 8 5 1 10 2V20Q10 26 6 24M11 21Q15 18 16 10V23C18 12 24 4 23 15V20Q23 28 32 10C29 14 42 21 33 23Q30 24 29 21M36 22Q41 21 43 2V19Q43 27 49 19M39 8H48"/>
            <path d="M58 12C50 3 45 27 53 23Q57 21 58 11V20Q58 26 63 19M72 12C65 4 59 25 67 23Q71 22 72 11V29C71 38 60 31 72 24Q78 21 79 11Q76 7 76 12Q76 15 84 11C81 24 84 26 89 19M98 12C91 4 85 26 93 23Q97 21 98 11V20Q98 27 104 17M104 11V23Q111 1 111 16V23Q119 1 118 16Q117 26 124 20"/>
          </g>
          <circle cx="48" cy="101" r="27" fill="none" stroke="url(#story)" strokeWidth="2.5"/>
          {portrait(24,77,24)}
          <text x="89" y={song.trim() ? 98 : 106} fontSize={Math.min(16,330/username.length)} fontWeight="700">{username}</text>
          {song.trim() && <g>
          <path d="M93 110V119a3.5 2.6 0 1 1-1.5-2.2V108L103 106V117a3.5 2.6 0 1 1-1.5-2.2V110Z"/>
          <text x="110" y="119" fontSize={13} textLength={Math.min(235, textWidth(song.trim(),13))} lengthAdjust="spacingAndGlyphs">{song.trim()}</text>
          </g>}
          {[365,373,381].map(x=><circle key={x} cx={x} cy="100" r="2.5"/>)}
          <g transform={"translate(0 "+(glassBottom-613)+")"}>
          <Heart x={22} y={623} size={25} fill="#ed2434" color="#ed2434"/>
          <g fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
            <path d="M128 646L122 644A10 10 0 1 1 126 640Z"/>
            <path d="M194 640Q188 626 202 627H207M203 623L207 627L203 631M211 631Q217 645 203 644H198M202 640L198 644L202 648"/>
            <path d="M361 624H378V646L369.5 638L361 646Z"/>
          </g>
          <Plane x={268} y={623} size={24}/>
          {labels.map((key,i)=>{
            const raw = printedCounts[key];
            const value = /^\d+$/.test(raw) ? Number(raw).toLocaleString("en-US",{notation:Number(raw)>=10000?"compact":"standard",maximumFractionDigits:1}) : raw;
            return <text key={key} x={[52,136,218,296][i]} y="641" fontSize={Math.min(15,76/value.length)}>{value}</text>;
          })}
          {caption.trim() && <g>
            <text x="23" y="669" fontWeight="700" fontSize="14" textLength={idWidth * rowScale} lengthAdjust="spacingAndGlyphs">{username}</text>
            <text x={29 + idWidth * rowScale} y="669" fontSize="15" textLength={captionWidth * rowScale} lengthAdjust="spacingAndGlyphs">{caption.trim()}</text>
          </g>}
          </g>
          <path fill="#f2e9df" d="M0 752Q0 736 28 736H372Q400 736 400 752Q400 800 352 800H48Q0 800 0 752Z"/>
          <g transform="translate(0 10)">
          <path d="M37 771V754L52 741L67 754V771H57V762A5 5 0 0 0 47 762V771Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5"/>
          <g stroke="currentColor" strokeWidth="2.5" fill="none">
            <rect x="116" y="743" width="28" height="27" rx="7"/>
            <path d="M116 751H144M122 743L128 751M132 743L138 751"/>
          </g>
          <path d="M127 755L136 760L127 766Z"/>
          <Plane x={192} y={740} size={32}/><circle cx="223" cy="768" r="4.5" fill="#ed2434"/>
          <Search x={270} y={741} size={32} strokeWidth={2.1}/>
          <circle cx="364" cy="756" r="20" stroke="#c6b9ad" fill="#faf2e9"/>
          {portrait(346,738,18)}
          </g>
        </svg>
      </div>
      <figcaption className="mt-5 text-center text-xs">{frameWidthIn} × {frameHeightIn} in &middot; The centre stays clear, unprinted glass.</figcaption>
    </figure>
  </section>;
});
