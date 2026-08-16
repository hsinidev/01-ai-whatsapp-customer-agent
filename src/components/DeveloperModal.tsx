import React from 'react';
import {
  Github,
  Linkedin,
  Mail,
  Globe,
  Cpu,
  X,
  MapPin,
} from 'lucide-react';

export interface DeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeveloperModal: React.FC<DeveloperModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#0e131f] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-text-primary">
        {/* Top Glow Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500" />

        {/* Modal Header */}
        <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-slate-800/80 bg-slate-900/40">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-mono font-semibold tracking-wider text-slate-400 uppercase">
              Lead Architect Profile
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Profile Card */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="relative flex-shrink-0">
              <img
                src="/profile.png"
                alt="Hsini Mohamed"
                className="w-16 h-16 rounded-xl object-cover border-2 border-emerald-500/50 shadow-lg shadow-emerald-500/10"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-black font-bold text-[9px] shadow">
                ✓
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">HSINI MOHAMED</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-medium">
                  Verified
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Lead Systems Architect & Full-Stack Developer
              </p>
              <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" /> Morocco 🇲🇦
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" /> Rust & React 19 Core
                </span>
              </div>
            </div>
          </div>

          {/* Social & Contact Channels */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href="https://hsini.dev"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800 text-xs font-mono text-slate-300 hover:text-white transition-all group"
            >
              <Globe className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <div className="truncate">
                <div className="text-[10px] text-slate-500">Website</div>
                <div className="font-semibold text-cyan-300 text-xs">hsini.dev</div>
              </div>
            </a>

            <a
              href="https://github.com/hsinidev"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800 text-xs font-mono text-slate-300 hover:text-white transition-all group"
            >
              <Github className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
              <div className="truncate">
                <div className="text-[10px] text-slate-500">GitHub</div>
                <div className="font-semibold text-emerald-300 text-xs">@hsinidev</div>
              </div>
            </a>

            <a
              href="https://linkedin.com/in/hsinidev/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800 text-xs font-mono text-slate-300 hover:text-white transition-all group"
            >
              <Linkedin className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
              <div className="truncate">
                <div className="text-[10px] text-slate-500">LinkedIn</div>
                <div className="font-semibold text-blue-300 text-xs">hsinidev</div>
              </div>
            </a>

            <a
              href="mailto:contact@hsini.dev"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800 text-xs font-mono text-slate-300 hover:text-white transition-all group"
            >
              <Mail className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
              <div className="truncate">
                <div className="text-[10px] text-slate-500">Contact</div>
                <div className="font-semibold text-amber-300 text-xs">contact@hsini.dev</div>
              </div>
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-400 font-bold">50 Standalone Apps Series</span>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
