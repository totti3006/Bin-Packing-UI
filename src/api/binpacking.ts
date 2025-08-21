import type { BaselineAlgorithm, BinPackingRequest, BinPackingResponse, LLMType } from "../utils/types";
import api from "./axiosInstance";

export async function runBaseline(algorithm: BaselineAlgorithm, payload: BinPackingRequest): Promise<BinPackingResponse> {
  const res = await api.post(`/baseline/${algorithm}`, payload);
  return res.data as BinPackingResponse;
}

export async function runLLM(type: LLMType, payload: BinPackingRequest): Promise<BinPackingResponse> {
  const res = await api.post(`/llm/${type}`, payload);
  return res.data as BinPackingResponse;
}
