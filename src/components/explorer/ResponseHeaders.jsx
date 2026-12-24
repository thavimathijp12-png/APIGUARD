export function ResponseHeaders({ headers = [] }) {
  if (!headers.length) {
    return (
      <div className="rounded-xl border border-dashed border-silver-300 bg-silver-50/50 py-8 text-center text-xs text-silver-600">
        No response headers returned.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-silver-200 custom-scrollbar">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-silver-200 bg-silver-50/80 text-[10px] font-semibold uppercase tracking-wider text-silver-600">
            <th className="px-4 py-2.5 w-1/3">Header Name</th>
            <th className="px-4 py-2.5">Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-silver-100 bg-white">
          {headers.map((header, idx) => (
            <tr key={`${header.key}-${idx}`} className="hover:bg-silver-50/60">
              <td className="px-4 py-2.5 font-mono text-xs font-semibold text-navy-900">
                {header.key}
              </td>
              <td className="px-4 py-2.5 font-mono text-xs text-silver-800 break-all">
                {header.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ResponseHeaders;
