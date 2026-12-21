import { useState } from 'react';
import { icons, resolveIcon } from '@mojolayers/icons/registry';
import type { IconProps } from '@mojolayers/icons';

export const pascal = (name: string) => name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

/** Renders any ML icon by its kebab-case name. */
export function Glyph({ name, ...props }: { name: string } & IconProps) {
  const C = icons[pascal(name)] ?? resolveIcon(name);
  return <C {...props} />;
}

export const INSTALL = 'npm i @mojolayers/icons';

export function useCopy(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return [copied, copy];
}

export function Brand({ small = true }: { small?: boolean }) {
  return (
    <a href="/" className="brand">
      <Glyph name="layers" variant="tile" accent="#FF5A36" size={30} />
      ML Icons {small && <small>by Mojo Layers</small>}
    </a>
  );
}

export function Footer() {
  return (
    <footer className="wrap footer">
      <span>
        ML Icons is made by <a href="https://mojolayers.com">Mojo Layers</a>.
      </span>
      <nav aria-label="Footer">
        <a href="/icons">Icons</a>
        <a href="/#docs">Docs</a>
        <a href="https://github.com/Mojo-Layers/ML-Icons">GitHub</a>
        <a href="https://mojolayers.com">Contact</a>
      </nav>
    </footer>
  );
}
