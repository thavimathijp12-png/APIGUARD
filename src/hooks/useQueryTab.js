import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Syncs an active tab identifier with the URL query string (?tab=...)
 * so deep links and browser refreshes preserve the user's selected tab.
 */
export function useQueryTab(defaultTab, validTabs = [], paramName = 'tab') {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get(paramName);

  const activeTab =
    rawTab && (validTabs.length === 0 || validTabs.includes(rawTab)) ? rawTab : defaultTab;

  const setActiveTab = useCallback(
    (nextTab) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextTab === defaultTab) {
            next.delete(paramName);
          } else {
            next.set(paramName, nextTab);
          }
          return next;
        },
        { replace: true }
      );
    },
    [defaultTab, paramName, setSearchParams]
  );

  return [activeTab, setActiveTab];
}

export default useQueryTab;
