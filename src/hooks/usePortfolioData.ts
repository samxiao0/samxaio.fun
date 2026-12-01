import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DEFAULT_PORTFOLIO_CONTENT, type PortfolioContent } from "@/data/portfolioDefaults";
import { fetchPortfolioContent } from "@/lib/portfolioService";

export const PORTFOLIO_QUERY_KEY = ["portfolio-content"] as const;

export function usePortfolioData() {
  const queryClient = useQueryClient();

  const query = useQuery<PortfolioContent>({
    queryKey: PORTFOLIO_QUERY_KEY,
    queryFn: fetchPortfolioContent,
    initialData: DEFAULT_PORTFOLIO_CONTENT,
    staleTime: 60 * 1000,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: PORTFOLIO_QUERY_KEY });

  return {
    content: query.data ?? DEFAULT_PORTFOLIO_CONTENT,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    refresh,
  };
}
