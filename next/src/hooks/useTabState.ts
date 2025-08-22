import { useSearchParams, useRouter, usePathname } from "next/navigation";

export type TabValue =
  | "files"
  | "pull-requests"
  | "file-history"
  | "issues"
  | "logs";

interface TabStateConfig {
  defaultTab?: TabValue;
  projectId?: string | number;
}

export function useTabState({
  defaultTab = "files",
  projectId,
}: TabStateConfig = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentTab = (searchParams.get("tab") as TabValue) || defaultTab;
  const getParam = (param: string) => searchParams.get(param);

  const buildTabUrl = (
    tab: TabValue,
    path?: string,
    params?: Record<string, string>
  ) => {
    const urlParams = new URLSearchParams(searchParams);
    urlParams.set("tab", tab);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        urlParams.set(key, value);
      });
    }

    if (path) return `${path}?${urlParams.toString()}`;
    return `${pathname}?${urlParams.toString()}`;
  };

  const setTab = (tab: TabValue) => {
    router.push(buildTabUrl(tab));
  };

  const redirectToTab = (
    tab: TabValue,
    projectId?: string | number,
    params?: Record<string, string>
  ) => {
    const path = projectId ? `/projects/${projectId}` : pathname;
    router.push(buildTabUrl(tab, path, params));
  };

  return {
    currentTab,
    setTab,
    redirectToTab,
    buildTabUrl,
    getParam,
  };
}
