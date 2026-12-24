import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/common';
import { formatRelativeTime } from '@/utils/formatters';

export function IncidentComments({ comments = [], onAddComment }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 2) {
      setError('Please enter a comment before posting.');
      return;
    }
    onAddComment(trimmed);
    setText('');
    setError('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-2">
        <label
          htmlFor="incident-comment-input"
          className="block text-xs font-semibold text-navy-900"
        >
          Add Internal Comment
        </label>
        <textarea
          id="incident-comment-input"
          rows={2}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          placeholder="Share triage findings, mitigation steps, or updates..."
          className="w-full rounded-[10px] border border-silver-200 bg-white px-3 py-2 text-xs text-navy-900 placeholder:text-silver-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
        />
        {error && <p className="text-[11px] font-medium text-rose-600">{error}</p>}
        <div className="flex justify-end">
          <Button variant="primary" size="sm" type="submit" leftIcon={Send}>
            Post Comment
          </Button>
        </div>
      </form>

      {comments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-silver-300 bg-silver-50/50 py-6 text-center text-xs text-silver-500">
          <MessageSquare className="mx-auto mb-1.5 h-5 w-5 text-silver-400" />
          No comments yet. Start the investigation thread above.
        </div>
      ) : (
        <div className="space-y-2.5">
          {comments.map((cmt) => (
            <div
              key={cmt.id}
              className="rounded-xl border border-silver-200 bg-silver-50/60 p-3.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-navy-900">{cmt.author}</span>
                  <span className="ml-1.5 text-[10px] text-silver-500">{cmt.role}</span>
                </div>
                <span className="text-[10px] text-silver-500 shrink-0">
                  {formatRelativeTime(cmt.timestamp)}
                </span>
              </div>
              <p className="mt-1.5 text-silver-800 leading-relaxed">{cmt.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default IncidentComments;
