@tailwind base;
@tailwind components;
@tailwind utilities;

html, body, #root {
  height: 100%;
}

body {
  @apply bg-base-900 text-slate-200 font-body antialiased;
  background-image:
    radial-gradient(circle at 15% 0%, rgba(45, 212, 191, 0.08), transparent 40%),
    radial-gradient(circle at 85% 20%, rgba(244, 63, 94, 0.06), transparent 35%);
  background-attachment: fixed;
}

::selection {
  background: rgba(45, 212, 191, 0.3);
}

.card {
  @apply bg-base-800/60 border border-base-600/60 rounded-2xl backdrop-blur-sm;
}

.btn-primary {
  @apply inline-flex items-center justify-center gap-2 rounded-xl bg-signal text-base-950 font-display font-semibold px-5 py-3 transition-all hover:shadow-glow hover:bg-signal-bright disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none;
}

.btn-secondary {
  @apply inline-flex items-center justify-center gap-2 rounded-xl border border-base-600 text-slate-200 font-medium px-5 py-3 transition-colors hover:border-signal/60 hover:text-signal;
}

.input-field {
  @apply w-full bg-base-900/80 border border-base-600 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-signal;
}

.label-text {
  @apply text-xs uppercase tracking-widest text-slate-400 font-mono;
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #26344E;
  border-radius: 8px;
}
