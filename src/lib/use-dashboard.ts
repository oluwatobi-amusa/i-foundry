import { useQuery } from "@tanstack/react-query";

import { getDashboardData } from "./innovators.functions";

export function useDashboardData() {
  return useQuery({
    queryKey: ["innovator-dashboard"],
    queryFn: () => getDashboardData(),
    staleTime: 15_000,
  });
}
