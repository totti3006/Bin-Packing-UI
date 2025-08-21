export type BaselineAlgorithm = "first-fit" | "best-fit" | "next-fit" | "worst-fit";

export type LLMType = "gpt" | "ollama" | "ollama-finetuned";

export type AlgorithmType = BaselineAlgorithm | LLMType;

export interface BinPackingRequest {
  items: number[];
  binCapacity: number;
  model?: string;
  temperature?: number;
}

export type Bin = number[];
export type BinList = Bin[];

export interface BinPackingResponse {
  bins: BinList;
  algorithm: AlgorithmType;
}