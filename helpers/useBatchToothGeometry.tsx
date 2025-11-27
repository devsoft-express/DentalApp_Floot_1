import { useQuery } from "@tanstack/react-query";
import { getBatchToothGeometry, InputType, OutputType } from "../endpoints/tooth-geometry/batch_GET.schema";

export const useBatchToothGeometry = (params: InputType) => {
  return useQuery<OutputType, Error>({
    queryKey: ["tooth-geometry", "batch", params.isPrimary],
    queryFn: () => getBatchToothGeometry(params),
    staleTime: Infinity, // Geometry data is unlikely to change often
    refetchOnWindowFocus: false,
  });
};