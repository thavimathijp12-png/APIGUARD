import { Eye, FilePlus2 } from 'lucide-react';
import { Button } from '@/components/common';
import { ReportFormatBadge } from './ReportFormatBadge';

export function ReportTemplates({ templates = [], onPreviewTemplate, onGenerateTemplate }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {templates.map((tpl) => (
        <div
          key={tpl.id}
          className="surface-card flex flex-col justify-between p-5 hover:shadow-card-hover hover:border-silver-300 transition-all"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
                {tpl.category}
              </span>
              <ReportFormatBadge format={tpl.defaultFormat} size="xs" />
            </div>

            <h3 className="mt-3 text-sm font-bold text-navy-900">{tpl.name}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-silver-700">{tpl.description}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {tpl.metrics.map((metric) => (
                <span
                  key={metric}
                  className="rounded-md bg-silver-100 px-2 py-0.5 text-[10px] font-medium text-navy-800"
                >
                  {metric}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 pt-3 border-t border-silver-100">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={Eye}
              onClick={() => onPreviewTemplate(tpl)}
              className="flex-1"
            >
              Preview
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={FilePlus2}
              onClick={() => onGenerateTemplate(tpl)}
              className="flex-1"
            >
              Generate
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ReportTemplates;
