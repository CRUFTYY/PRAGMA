'use client'

import React, { useEffect, useRef, ReactNode } from 'react';

interface GlowCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: 'blue' | 'purple' | 'green' | 'red' | 'orange' | 'white';
  size?: 'sm' | 'md' | 'lg';
  width?: string | number;
  height?: string | number;
  customSize?: boolean; // When true, ignores size prop and uses width/height or className
}

const glowColorMap = {
  blue: { base: 220, spread: 200, lightness: 70, borderLightness: 50 },
  purple: { base: 280, spread: 300, lightness: 70, borderLightness: 50 },
  green: { base: 120, spread: 200, lightness: 70, borderLightness: 50 },
  red: { base: 0, spread: 200, lightness: 70, borderLightness: 50 },
  orange: { base: 30, spread: 200, lightness: 70, borderLightness: 50 },
  white: { base: 0, spread: 0, saturation: 0, lightness: 100, borderLightness: 100 } // Puro blanco brillante
};

const sizeMap = {
  sm: 'w-48 h-64',
  md: 'w-64 h-80',
  lg: 'w-80 h-96'
};

const GlowCard: React.FC<GlowCardProps> = ({ 
  children, 
  className = '', 
  glowColor = 'white',
  size = 'md',
  width,
  height,
  customSize = true
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncPointer = (e: PointerEvent) => {
      const { clientX: x, clientY: y } = e;
      
      if (cardRef.current) {
        // Obtenemos coordenadas exactas relativas a la tarjeta (esto asegura que el spotlight funcione si scrolleamos o la tarjeta está lejos, en vez de fijarse al top de la ventana siempre)
        const rect = cardRef.current.getBoundingClientRect();
        cardRef.current.style.setProperty('--x', (x - rect.left).toFixed(2));
        cardRef.current.style.setProperty('--xp', ((x - rect.left) / rect.width).toFixed(2));
        cardRef.current.style.setProperty('--y', (y - rect.top).toFixed(2));
        cardRef.current.style.setProperty('--yp', ((y - rect.top) / rect.height).toFixed(2));
      }
    };

    document.addEventListener('pointermove', syncPointer);
    return () => document.removeEventListener('pointermove', syncPointer);
  }, []);

  const config = glowColorMap[glowColor];
  const { base, spread } = config;
  // Use config values or fallback to standard colors behavior
  const saturation = 'saturation' in config ? config.saturation : 100;
  const lightness = 'lightness' in config ? config.lightness : 70;
  const borderLightness = 'borderLightness' in config ? config.borderLightness : 50;

  // Determine sizing
  const getSizeClasses = () => {
    if (customSize) {
      return 'w-full h-full'; 
    }
    return sizeMap[size];
  };

  const getInlineStyles = () => {
    const baseStyles: React.CSSProperties & { [key: string]: any } = {
      '--base': base,
      '--spread': spread,
      '--saturation': saturation,
      '--lightness': lightness,
      '--border-lightness': borderLightness,
      '--radius': '16', // Pragma dashboard curves
      '--border': '1',  // Subtle border
      '--backdrop': 'rgba(18, 18, 18, 1)', // Fallback / Base Color of Pragma widgets
      '--backup-border': 'var(--backdrop)',
      '--size': '300', // Spotlight Radio (200 a 300 pa mas brillo)
      '--outer': '1',
      '--border-size': 'calc(var(--border, 1) * 1px)',
      '--spotlight-size': 'calc(var(--size, 150) * 1px)',
      '--hue': 'calc(var(--base) + (var(--xp, 0) * var(--spread, 0)))',
      backgroundImage: `radial-gradient(
        var(--spotlight-size) var(--spotlight-size) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(var(--hue, 210) calc(var(--saturation, 100) * 1%) calc(var(--lightness, 70) * 1%) / 0.04), transparent
      )`,
      backgroundColor: 'transparent',
      backgroundSize: 'calc(100% + (2 * var(--border-size))) calc(100% + (2 * var(--border-size)))',
      backgroundPosition: '50% 50%',
      // Quitamos "backgroundAttachment: 'fixed'" porque los pseudo-elementos fijos causan bugs de render si scrolleás
      border: 'var(--border-size) solid var(--backup-border)',
      position: 'relative' as const,
      touchAction: 'none' as const,
    };

    // Add width and height if provided
    if (width !== undefined) {
      baseStyles.width = typeof width === 'number' ? `${width}px` : width;
    }
    if (height !== undefined) {
      baseStyles.height = typeof height === 'number' ? `${height}px` : height;
    }

    return baseStyles;
  };

  const beforeAfterStyles = `
    .data-glow-card-${glowColor}::before,
    .data-glow-card-${glowColor}::after {
      pointer-events: none;
      content: "";
      position: absolute;
      inset: calc(var(--border-size) * -1);
      border: var(--border-size) solid transparent;
      border-radius: calc(var(--radius) * 1px);
      background-size: calc(100% + (2 * var(--border-size))) calc(100% + (2 * var(--border-size)));
      background-repeat: no-repeat;
      background-position: 50% 50%;
      mask: linear-gradient(transparent, transparent), linear-gradient(white, white);
      mask-clip: padding-box, border-box;
      mask-composite: intersect;
    }
    
    .data-glow-card-${glowColor}::before {
      background-image: radial-gradient(
        calc(var(--spotlight-size) * 0.75) calc(var(--spotlight-size) * 0.75) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(var(--hue, 210) calc(var(--saturation, 100) * 1%) calc(var(--border-lightness, 50) * 1%) / 0.8), transparent 100%
      );
      filter: brightness(2);
    }
    
    .data-glow-card-${glowColor}::after {
      background-image: radial-gradient(
        calc(var(--spotlight-size) * 0.5) calc(var(--spotlight-size) * 0.5) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(0 100% 100% / 0.8), transparent 100%
      );
    }
    
    .data-glow-card-${glowColor} > .data-glow-inner {
      position: absolute;
      inset: 0;
      will-change: filter;
      opacity: var(--outer, 1);
      border-radius: calc(var(--radius) * 1px);
      border-width: calc(var(--border-size) * 20);
      filter: blur(calc(var(--border-size) * 10));
      background: none;
      pointer-events: none;
      border: none;
    }
    
    .data-glow-card-${glowColor} > .data-glow-inner::before {
      inset: -10px;
      border-width: 10px;
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: beforeAfterStyles }} />
      <div
        ref={cardRef}
        data-glow
        style={getInlineStyles()}
        className={`data-glow-card-${glowColor}
          ${getSizeClasses()}
          ${!customSize ? 'aspect-[3/4]' : ''}
          ${className}
        `}
      >
        <div ref={innerRef} className="data-glow-inner"></div>
        {children}
      </div>
    </>
  );
};

export { GlowCard }
