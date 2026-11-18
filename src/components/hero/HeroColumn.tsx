"use client";

import React, { forwardRef } from "react";
import { HeroTileItem } from "@/data/hero";
import { HeroTile } from "./HeroTile";

interface HeroColumnProps {
  tiles: HeroTileItem[];
  colIndex: number;
  initialOffset?: number;
  showCaption?: boolean;
  className?: string;
}

export const HeroColumn = forwardRef<HTMLDivElement, HeroColumnProps>(
  function HeroColumn(
    { tiles, colIndex, showCaption = true, className = "" },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={`flex flex-col gap-3 w-full ${className}`}
      >
        {tiles.map((tile, rowIndex) => (
          <HeroTile
            key={tile.id}
            tile={tile}
            colIndex={colIndex}
            rowIndex={rowIndex}
            showCaption={showCaption}
          />
        ))}
      </div>
    );
  }
);
