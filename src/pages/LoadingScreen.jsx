/** Shown while files are parsed and analyzed. Says what is actually happening. */
import { BrandMark } from '../components/AppHeader.jsx';

export default function LoadingScreen({ message }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-5 text-center" role="status" aria-live="polite">
      <BrandMark />
      <div className="h-1 w-56 overflow-hidden rounded-full bg-rule">
        <div className="h-full w-1/3 animate-[slide_1.1s_ease-in-out_infinite] rounded-full bg-ink motion-reduce:animate-none" />
      </div>
      <p className="text-ink-soft">{message}</p>
      <p className="text-xs text-ink-faint">Everything happens in this tab. Nothing is uploaded.</p>
      <style>{'@keyframes slide{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}'}</style>
    </div>
  );
}
