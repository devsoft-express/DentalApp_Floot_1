import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getToothGeometry, OutputType as GetOutputType } from "../endpoints/tooth-geometry_GET.schema";
import { getBatchToothGeometry } from "../endpoints/tooth-geometry/batch_GET.schema";
import { postToothGeometry, InputType as PostInputType, OutputType as PostOutputType } from "../endpoints/tooth-geometry_POST.schema";
import { PERMANENT_TOOTH_NUMBERS, PRIMARY_TOOTH_NUMBERS } from "./iso3950ToothNumbers";

export const toothGeometryKeys = {
  all: ["toothGeometry"] as const,
  detail: (toothNumber: number) => 
    [...toothGeometryKeys.all, toothNumber] as const,
  allMode: (isPrimary: boolean) =>
    [...toothGeometryKeys.all, "allMode", isPrimary] as const,
};

// We need to ensure the return types match what is expected by consumers (ToothMesh, etc)
// The schemas already define these fields correctly, but we make sure here.

export function useToothGeometry(toothNumber: number) {
  return useQuery<GetOutputType, Error>({
    queryKey: toothGeometryKeys.detail(toothNumber),
    queryFn: () => getToothGeometry({ toothNumber }),
    // Don't retry on 404-like scenarios (though our API returns null/200 for not found, so this is just general good practice)
    retry: false,
  });
}

export function useAllToothGeometries(isPrimary: boolean) {
  const query = useQuery({
    queryKey: toothGeometryKeys.allMode(isPrimary),
    queryFn: () => getBatchToothGeometry({ isPrimary }),
    retry: false,
  });

  // Build a map of tooth number to geometry data
  const geometryMap = new Map<number, NonNullable<GetOutputType>>();
  if (query.data) {
    query.data.forEach((geometry) => {
      geometryMap.set(geometry.toothNumber, geometry);
    });
  }

  return {
    data: geometryMap,
    isFetching: query.isFetching,
    isSuccess: query.isSuccess,
  };
}

export function useSaveToothGeometry() {
  const queryClient = useQueryClient();

  return useMutation<PostOutputType, Error, PostInputType>({
    mutationFn: postToothGeometry,
    onSuccess: (data) => {
      // Invalidate the specific query for this tooth so it refetches the new data
      queryClient.invalidateQueries({
        queryKey: toothGeometryKeys.detail(data.toothNumber),
      });
      // Also invalidate the all mode queries since the data changed
      queryClient.invalidateQueries({
        queryKey: toothGeometryKeys.all,
      });
    },
  });
}