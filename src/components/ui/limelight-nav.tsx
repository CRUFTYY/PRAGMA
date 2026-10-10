'use client'

import React, { useRef, useLayoutEffect, cloneElement, useEffect, useState } from 'react';


export type NavItem = {
  id: string;
  icon: React.ReactElement<any>;
  /** Accessible name + tooltip — icon-only buttons need one */
  label: string;
  onClick?: () => void;
  /** For items that open a popover/menu */
  expanded?: boolean;
  pressed?: boolean;
};

type LimelightNavProps = {
  items: NavItem[];
  activeIndex?: number;
  onTabChange?: (index: number) => void;
  className?: string;
  limelightClassName?: string;
};

/**
 * An adaptive-width navigation bar with a "limelight" effect that highlights the active item.
 * Adapted for PRAGMA's minimal dark mode aesthetic.
 */
export const LimelightNav = ({
  items,
  activeIndex = -1,
  onTabChange,
  className = "",
  limelightClassName = "",
}: LimelightNavProps) => {
  const [internalActive, setInternalActive] = useState(activeIndex)
  const navItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const limelightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setInternalActive(activeIndex)
  }, [activeIndex])

  useLayoutEffect(() => {
    if (items.length === 0) return;
    
    const limelight = limelightRef.current;
    if (!limelight) return;

    if (internalActive === -1 || internalActive >= items.length) {
      limelight.style.opacity = '0';
      return;
    }

    const activeItem = navItemRefs.current[internalActive];
    if (activeItem) {
      const newLeft = activeItem.offsetLeft + activeItem.offsetWidth / 2 - limelight.offsetWidth / 2;
      limelight.style.transform = `translateX(${newLeft}px)`;
      limelight.style.opacity = '1';
    }
  }, [internalActive, items]);

  if (items.length === 0) return null;

  return (
    <div role="toolbar" aria-label="Acciones rápidas" className={`relative inline-flex items-center h-10 pointer-coarse:h-11 overflow-hidden rounded-xl bg-white/[0.03] border border-white/5 ${className}`}>
      
      {items.map(({ id, icon, onClick, label, expanded, pressed }, index) => (
          <button
            key={id}
            type="button"
            ref={el => { navItemRefs.current[index] = el; }}
            aria-label={label}
            title={label}
            aria-expanded={expanded}
            aria-pressed={pressed}
            className={`relative z-20 flex h-full min-w-10 pointer-coarse:min-w-11 cursor-pointer items-center justify-center p-2 text-zinc-400 hover:text-white transition-colors duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded-lg`}
            onClick={() => {
                setInternalActive(index);
                onTabChange?.(index);
                onClick?.();
            }}
          >
            {/* Soft hover glow behind icon like PRAGMA buttons */}
            <div className="absolute inset-1 rounded-lg bg-white/0 group-hover:bg-white/5 transition-colors -z-10" />
            
            {cloneElement(icon, {
              'aria-hidden': true,
              className: `w-4 h-4 transition duration-200 ease-in-out ${
                internalActive === index ? 'text-white' : ''
              } ${icon.props.className || ''}`,
            })}
          </button>
      ))}

      <div 
        ref={limelightRef}
        className={`absolute left-0 -top-1 z-10 w-6 h-[2px] rounded-full bg-white shadow-[0_2px_10px_rgba(255,255,255,0.4)] transition duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] opacity-0 ${limelightClassName}`}
      >
        <div className="absolute left-[-50%] top-[2px] w-[200%] h-6 [clip-path:polygon(10%_100%,30%_0,70%_0,90%_100%)] bg-gradient-to-b from-white/15 to-transparent pointer-events-none" />
      </div>
    </div>
  );
};
