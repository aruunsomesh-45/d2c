/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import { BadgeCheck, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Testimonial {
  name: string;
  text: string;
  avatar: string;
  rating?: number;
  role?: string;
  username?: string;
  profileLink?: string;
}

export interface TestimonialMarqueeProps {
  items: Testimonial[];
  variant?: "default" | "stacked" | "dual" | "flush" | "flush-dual";
  className?: string;
  speed?: number;
  containerClassName?: string;
}

const MarqueeStyles = React.memo(() => (
  <style>
    {`
        @keyframes marquee-left {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-100%, 0, 0); }
        }
        @keyframes marquee-right {
          from { transform: translate3d(-100%, 0, 0); }
          to { transform: translate3d(0, 0, 0); }
        }
        .animate-marquee-left {
           animation: marquee-left var(--duration) linear infinite;
        }
        .animate-marquee-right {
           animation: marquee-right var(--duration) linear infinite;
        }
        `}
  </style>
));
MarqueeStyles.displayName = "MarqueeStyles";

const MarqueeRow = React.memo(
  ({
    children,
    direction = "left",
    speed = 40,
    className,
    pauseOnHover = true,
  }: {
    children: React.ReactNode;
    direction?: "left" | "right";
    speed?: number;
    className?: string;
    pauseOnHover?: boolean;
  }) => {
    return (
      <div
        className={cn("group flex overflow-hidden p-2 [--gap:1rem]", className)}
      >
        <div
          className={cn(
            "flex shrink-0 justify-start [gap:var(--gap)] min-w-full pr-[var(--gap)] will-change-transform [backface-visibility:hidden]",
            direction === "left"
              ? "animate-marquee-left"
              : "animate-marquee-right",
            pauseOnHover && "group-hover:[animation-play-state:paused]",
          )}
          style={
            {
              "--duration": `${speed}s`,
            } as React.CSSProperties
          }
        >
          {children}
        </div>
        <div
          aria-hidden="true"
          className={cn(
            "flex shrink-0 justify-start [gap:var(--gap)] min-w-full pr-[var(--gap)] will-change-transform [backface-visibility:hidden]",
            direction === "left"
              ? "animate-marquee-left"
              : "animate-marquee-right",
            pauseOnHover && "group-hover:[animation-play-state:paused]",
          )}
          style={
            {
              "--duration": `${speed}s`,
            } as React.CSSProperties
          }
        >
          {children}
        </div>
      </div>
    );
  },
);
MarqueeRow.displayName = "MarqueeRow";

const TestimonialCard = React.memo(
  ({
    item,
    variant = "default",
  }: {
    item: Testimonial;
    variant?: "default" | "flush";
  }) => {
    if (variant === "flush") {
      return (
        <div className="relative group flex h-auto w-[350px] shrink-0 flex-col justify-between overflow-hidden rounded-none border-r border-border bg-black/5 dark:bg-white/5 p-6 transition-all hover:bg-black/10 dark:hover:bg-white/10 transform-gpu [backface-visibility:hidden]">
          <div className="absolute inset-0 bg-gradient-to-br from-black/5 dark:from-white/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

          <div className="relative z-10 flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-muted-foreground line-clamp-4">
              &quot;{item.text}&quot;
            </p>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex flex-col">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <span>{item.name}</span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#810100]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#810100]">
                    <BadgeCheck className="h-3 w-3" />
                    <span>Verified</span>
                  </span>
                </span>
                {item.username && (
                  <span className="text-xs text-muted-foreground">
                    @{item.username}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="relative group flex h-auto w-[min(84vw,350px)] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] p-4 sm:p-6 transition-colors hover:bg-[#EDEBDD] transform-gpu [backface-visibility:hidden]">
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center gap-0.5 text-[#810100]" role="img" aria-label={`${item.rating ?? 5} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={cn(
                  "h-3.5 w-3.5",
                  idx < (item.rating ?? 5) ? "fill-[#810100] text-[#810100]" : "text-[#C9C4B5]"
                )}
              />
            ))}
          </div>
          <p className="text-sm leading-relaxed text-[#5D5552] line-clamp-4">
            &quot;{item.text}&quot;
          </p>

          <div className="flex items-center gap-3 pt-2">
            <div className="flex flex-col">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B1717]">
                <span>{item.name}</span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#810100]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#810100]">
                  <BadgeCheck className="h-3 w-3" />
                  <span>Verified</span>
                </span>
              </span>
              {item.role && (
                <span className="text-xs text-[#5D5552]">
                  {item.role}
                </span>
              )}
              {item.username && (
                <span className="text-xs text-[#5D5552]">
                  @{item.username}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  },
);
TestimonialCard.displayName = "TestimonialCard";

export function TestimonialMarquee({
  items,
  variant = "default",
  className,
  speed = 30,
  containerClassName,
}: TestimonialMarqueeProps) {
  // Combine custom className with container styling if needed
  const cnContainer = cn(containerClassName, className);

  const itemsToDisplay = React.useMemo(() => {
    // With no items there is nothing to repeat. Looping on an empty list never ends and freezes the page.
    if (items.length === 0) return [] as Testimonial[];
    let result = [...items];
    // Ensure we have enough items to fill the width for smooth animation
    // 10 items is a safe heuristic for most screen sizes with 350px cards
    while (result.length < 10) {
      result = [...result, ...items];
    }
    return result;
  }, [items]);

  // Nothing to show: render no marquee at all instead of an empty strip.
  if (items.length === 0) return null;

  return (
    <React.Fragment>
      <MarqueeStyles />
      {variant === "dual" ? (
        <div
          className={cn(
            "flex flex-col gap-4 py-8 overflow-hidden",
            containerClassName,
          )}
        >
          <MarqueeRow speed={speed} direction="left">
            {itemsToDisplay
              .slice(0, Math.ceil(itemsToDisplay.length / 2))
              .map((item, i) => (
                <TestimonialCard key={`row1-${i}`} item={item} />
              ))}
          </MarqueeRow>
          <MarqueeRow speed={speed} direction="right">
            {itemsToDisplay
              .slice(Math.ceil(itemsToDisplay.length / 2))
              .map((item, i) => (
                <TestimonialCard key={`row2-${i}`} item={item} />
              ))}
          </MarqueeRow>
        </div>
      ) : variant === "stacked" ? (
        <div
          className={cn(
            "flex flex-col gap-2 py-8 overflow-hidden h-[600px] justify-center rotate-[-2deg] scale-110",
            containerClassName,
          )}
        >
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-background via-transparent to-background pointer-events-none" />
          <MarqueeRow
            speed={speed * 1.5}
            direction="left"
            className="[--gap:0.75rem]"
          >
            {itemsToDisplay
              .slice(0, Math.ceil(itemsToDisplay.length / 3))
              .map((item, i) => (
                <TestimonialCard key={`s-row1-${i}`} item={item} />
              ))}
          </MarqueeRow>
          <MarqueeRow
            speed={speed * 1.2}
            direction="right"
            className="[--gap:0.75rem]"
          >
            {itemsToDisplay
              .slice(
                Math.ceil(itemsToDisplay.length / 3),
                Math.ceil(itemsToDisplay.length / 3) * 2,
              )
              .map((item, i) => (
                <TestimonialCard key={`s-row2-${i}`} item={item} />
              ))}
          </MarqueeRow>
          <MarqueeRow
            speed={speed * 1.5}
            direction="left"
            className="[--gap:0.75rem]"
          >
            {itemsToDisplay
              .slice(Math.ceil(itemsToDisplay.length / 3) * 2)
              .map((item, i) => (
                <TestimonialCard key={`s-row3-${i}`} item={item} />
              ))}
          </MarqueeRow>
        </div>
      ) : variant === "flush" ? (
        <div
          className={cn(
            "overflow-hidden border-y border-border bg-background relative",
            cnContainer,
          )}
        >
          <MarqueeRow
            speed={speed}
            direction="left"
            className="[--gap:0rem] p-0"
          >
            {itemsToDisplay.map((item, i) => (
              <TestimonialCard key={`flush-${i}`} item={item} variant="flush" />
            ))}
          </MarqueeRow>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-background to-transparent"></div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-background to-transparent"></div>
        </div>
      ) : variant === "flush-dual" ? (
        <div
          className={cn(
            "flex flex-col overflow-hidden border-y border-border bg-background relative",
            containerClassName,
          )}
        >
          <MarqueeRow
            speed={speed}
            direction="left"
            className="[--gap:0rem] p-0 border-b border-border"
          >
            {itemsToDisplay
              .slice(0, Math.ceil(itemsToDisplay.length / 2))
              .map((item, i) => (
                <TestimonialCard
                  key={`fd-row1-${i}`}
                  item={item}
                  variant="flush"
                />
              ))}
          </MarqueeRow>
          <MarqueeRow
            speed={speed}
            direction="right"
            className="[--gap:0rem] p-0"
          >
            {itemsToDisplay
              .slice(Math.ceil(itemsToDisplay.length / 2))
              .map((item, i) => (
                <TestimonialCard
                  key={`fd-row2-${i}`}
                  item={item}
                  variant="flush"
                />
              ))}
          </MarqueeRow>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-background to-transparent z-10"></div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-background to-transparent z-10"></div>
        </div>
      ) : (
        <div className={cn("py-8 overflow-hidden", cnContainer)}>
          <MarqueeRow speed={speed} direction="left">
            {itemsToDisplay.map((item, i) => (
              <TestimonialCard key={`default-${i}`} item={item} />
            ))}
          </MarqueeRow>
        </div>
      )}
    </React.Fragment>
  );
}

export default TestimonialMarquee;
