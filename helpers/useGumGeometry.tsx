import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getGumGeometry, InputType as GetInputType } from "../endpoints/gum-geometry_GET.schema";
import { postGumGeometry, InputType as PostInputType } from "../endpoints/gum-geometry_POST.schema";

export const gumGeometryKeys = {
  all: ['gumGeometry'] as const,
  detail: (gumType: string) => [...gumGeometryKeys.all, gumType] as const,
};

export function useGumGeometry(gumType: GetInputType['gumType']) {
  return useQuery({
    queryKey: gumGeometryKeys.detail(gumType),
    queryFn: () => getGumGeometry({ gumType }),
    enabled: !!gumType,
  });
}

export function useSaveGumGeometry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PostInputType) => postGumGeometry(data),
    onSuccess: (data) => {
      // Invalidate the specific gum type query to trigger a refetch
      queryClient.invalidateQueries({ queryKey: gumGeometryKeys.detail(data.gumType) });
    },
  });
}