'use client';

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Check,
  ChevronsUpDown,
  Loader2,
  Plus,
  X,
} from 'lucide-react';
import {
  createWorkspaceAction,
  selectWorkspaceAction,
} from '@/app/dashboard/actions';
import type { DashboardWorkspace } from '@/lib/dashboard/types';

interface WorkspaceSwitcherProps {
  workspaces: DashboardWorkspace[];
  activeWorkspace: DashboardWorkspace;
}

export function WorkspaceSwitcher({
  workspaces,
  activeWorkspace,
}: WorkspaceSwitcherProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [switchError, setSwitchError] = useState<string | null>(null);
  const [isSwitching, startSwitchTransition] = useTransition();
  const [isCreating, startCreateTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [menuOpen]);

  function handleCreateWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);

    const formData = new FormData();
    formData.set('name', newWorkspaceName);

    startCreateTransition(async () => {
      const result = await createWorkspaceAction({ error: null }, formData);
      if (result.error) {
        setCreateError(result.error);
        return;
      }

      setNewWorkspaceName('');
      setModalOpen(false);
      setMenuOpen(false);
      router.refresh();
    });
  }

  function handleSelectWorkspace(workspaceId: string) {
    if (workspaceId === activeWorkspace.id) {
      setMenuOpen(false);
      return;
    }

    setSwitchError(null);
    startSwitchTransition(async () => {
      const result = await selectWorkspaceAction(workspaceId);
      if (result.error) {
        setSwitchError(result.error);
        return;
      }
      setMenuOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          disabled={isSwitching}
          aria-expanded={menuOpen}
          aria-haspopup="listbox"
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-left text-sm transition hover:border-zinc-300 hover:bg-zinc-50/70 disabled:opacity-60"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10"
              style={{ backgroundColor: activeWorkspace.brand_color }}
            />
            <span className="truncate font-medium text-zinc-900">
              {activeWorkspace.name}
            </span>
          </span>
          {isSwitching ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-zinc-400" />
          ) : (
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-zinc-400" />
          )}
        </button>

        {menuOpen && (
          <div
            role="listbox"
            className="absolute left-0 right-0 z-30 mt-1.5 min-w-56 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg"
          >
            <div className="px-2 py-1 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              Workspaces
            </div>

            {switchError && (
              <div className="mx-1 mb-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
                {switchError}
              </div>
            )}

            <div className="max-h-56 space-y-0.5 overflow-y-auto">
              {workspaces.map((workspace) => {
                const isActive = workspace.id === activeWorkspace.id;
                return (
                  <button
                    key={workspace.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => handleSelectWorkspace(workspace.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                      isActive
                        ? 'bg-indigo-50 font-medium text-indigo-700'
                        : 'text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: workspace.brand_color }}
                      />
                      <span className="truncate">{workspace.name}</span>
                    </span>
                    {isActive && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-1.5 border-t border-zinc-100 pt-1.5">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setModalOpen(true);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
              >
                <Plus className="h-4 w-4" />
                Create new workspace
              </button>
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-workspace-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="create-workspace-title"
                className="text-lg font-semibold text-zinc-950"
              >
                Create new workspace
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1.5 text-sm text-zinc-600">
              Add another product or website to manage its changelog separately.
            </p>

            {createError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateWorkspace} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="new-workspace-name"
                  className="block text-sm font-medium text-zinc-800"
                >
                  App / Website Name
                </label>
                <input
                  id="new-workspace-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  autoFocus
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder="e.g. Acme Billing"
                  className="mt-1.5 block w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-60"
                >
                  {isCreating && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
