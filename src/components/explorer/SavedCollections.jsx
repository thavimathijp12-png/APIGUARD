import { useState, useMemo } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderPlus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Button, ConfirmDialog, Input, Modal, SearchInput } from '@/components/common';
import { ApiMethodBadge } from '@/components/registry';

export function SavedCollections({
  collections = [],
  onOpenRequest,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onMoveRequest,
}) {
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState(() =>
    new Set(collections.map((c) => c.id))
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [renamingCol, setRenamingCol] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [deletingCol, setDeletingCol] = useState(null);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredCollections = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return collections;
    return collections
      .map((col) => {
        const colMatch = col.name.toLowerCase().includes(q);
        const matchingReqs = col.requests.filter(
          (req) =>
            req.name.toLowerCase().includes(q) ||
            req.url.toLowerCase().includes(q) ||
            req.method.toLowerCase().includes(q)
        );
        if (colMatch) return col;
        if (matchingReqs.length > 0) return { ...col, requests: matchingReqs };
        return null;
      })
      .filter(Boolean);
  }, [collections, search]);

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const trimmed = newCollectionName.trim();
    if (!trimmed) return;
    onCreateCollection(trimmed);
    setNewCollectionName('');
    setIsCreateOpen(false);
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    const trimmed = renameValue.trim();
    if (!trimmed || !renamingCol) return;
    onRenameCollection(renamingCol.id, trimmed);
    setRenamingCol(null);
    setRenameValue('');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-silver-100 space-y-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search saved requests..."
          ariaLabel="Search saved requests"
          inputClassName="h-8 text-xs"
        />
        <Button
          variant="subtle"
          size="sm"
          leftIcon={FolderPlus}
          onClick={() => setIsCreateOpen(true)}
          className="w-full"
        >
          New Collection
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2 max-h-[520px] custom-scrollbar">
        {filteredCollections.length === 0 ? (
          <div className="py-10 text-center text-xs text-silver-600 px-3">
            No matching saved collections or requests.
          </div>
        ) : (
          filteredCollections.map((col) => {
            const expanded = expandedIds.has(col.id) || Boolean(search.trim());
            return (
              <div
                key={col.id}
                className="rounded-xl border border-silver-200/80 bg-white overflow-hidden"
              >
                <div className="flex items-center justify-between gap-1 px-2.5 py-2 bg-silver-50/70">
                  <button
                    type="button"
                    onClick={() => toggleExpand(col.id)}
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                  >
                    {expanded ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-silver-500" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-silver-500" />
                    )}
                    <Folder className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                    <span className="truncate text-xs font-semibold text-navy-900">
                      {col.name}
                    </span>
                    <span className="ml-1 text-[10px] font-medium text-silver-500 tabular-nums">
                      ({col.requests.length})
                    </span>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingCol(col);
                        setRenameValue(col.name);
                      }}
                      title="Rename collection"
                      aria-label={`Rename ${col.name}`}
                      className="rounded p-1 text-silver-500 hover:bg-silver-200/70 hover:text-navy-900"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCol(col)}
                      title="Delete collection"
                      aria-label={`Delete ${col.name}`}
                      className="rounded p-1 text-silver-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="divide-y divide-silver-100">
                    {col.requests.length === 0 ? (
                      <p className="px-3 py-3 text-[11px] text-silver-500">
                        No saved requests in this collection.
                      </p>
                    ) : (
                      col.requests.map((req) => (
                        <div
                          key={req.id}
                          className="group flex flex-col gap-1.5 px-3 py-2.5 transition-colors hover:bg-violet-50/40"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenRequest(req)}
                            className="flex items-center gap-2 text-left min-w-0"
                          >
                            <ApiMethodBadge method={req.method} size="xs" />
                            <span className="truncate text-xs font-medium text-navy-900 group-hover:text-violet-700">
                              {req.name}
                            </span>
                          </button>

                          {collections.length > 1 && (
                            <div className="flex items-center justify-between gap-2 text-[10px] text-silver-500">
                              <span>{req.environment}</span>
                              <select
                                aria-label={`Move ${req.name} to collection`}
                                value={col.id}
                                onChange={(e) => {
                                  if (e.target.value !== col.id) {
                                    onMoveRequest(req.id, col.id, e.target.value);
                                  }
                                }}
                                className="rounded border border-silver-200 bg-white px-1.5 py-0.5 text-[10px] text-silver-700 focus:border-violet-500 focus:outline-none"
                              >
                                {collections.map((target) => (
                                  <option key={target.id} value={target.id}>
                                    Move: {target.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Create Collection Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        size="sm"
        title="Create Collection"
        description="Organize related API requests into a reusable collection."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              form="create-collection-form"
            >
              Create
            </Button>
          </>
        }
      >
        <form id="create-collection-form" onSubmit={handleCreateSubmit}>
          <Input
            label="Collection Name"
            placeholder="e.g. Onboarding APIs"
            required
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
          />
        </form>
      </Modal>

      {/* Rename Collection Modal */}
      <Modal
        isOpen={Boolean(renamingCol)}
        onClose={() => setRenamingCol(null)}
        size="sm"
        title="Rename Collection"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setRenamingCol(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              form="rename-collection-form"
            >
              Save Name
            </Button>
          </>
        }
      >
        <form id="rename-collection-form" onSubmit={handleRenameSubmit}>
          <Input
            label="Collection Name"
            required
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
          />
        </form>
      </Modal>

      {/* Delete Collection Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingCol)}
        onClose={() => setDeletingCol(null)}
        onConfirm={() => {
          if (deletingCol) onDeleteCollection(deletingCol.id);
          setDeletingCol(null);
        }}
        title="Delete collection?"
        description={
          deletingCol
            ? `Delete "${deletingCol.name}" and its ${deletingCol.requests.length} saved request(s)? This updates frontend state only.`
            : ''
        }
        confirmLabel="Delete collection"
      />
    </div>
  );
}

export default SavedCollections;
