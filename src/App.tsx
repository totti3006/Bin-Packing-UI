import React, { useState } from "react";
import { Button, Card, InputNumber, Layout, Space, Typography, message } from "antd";
import RandomItemGenerator from "./components/RandomItemGenerator";
import ManualItemTable, { type ItemRecord } from "./components/ManualItemTable";
import ResultTables, { type ContainerResult } from "./components/ResultTables";
import { transformBinsToResults } from "./utils/transform";
import { runBaseline, runLLM } from "./api/binpacking";
import type { AlgorithmType, BaselineAlgorithm, BinPackingResponse, LLMType } from "./utils/types";

const { Title } = Typography;
const { Content } = Layout;

export default function App() {
  const [binCapacity, setBinCapacity] = useState(10);
  const [numItems, setNumItems] = useState(10);
  const [minWeight, setMinWeight] = useState(1);
  const [maxWeight, setMaxWeight] = useState(5);
  const [items, setItems] = useState<ItemRecord[]>([]);
  const [results, setResults] = useState<Record<AlgorithmType, ContainerResult[]>>({
    "best-fit": [],
    "first-fit": [],
    "worst-fit": [],
    "next-fit": [],
    "gpt": [],
    "ollama-finetuned": [],
    "ollama": [],
  });
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const generateItems = () => {
    const arr: number[] = [];
    for (let i = 0; i < numItems; i++) {
      arr.push(Math.floor(Math.random() * (maxWeight - minWeight + 1)) + minWeight);
    }

    const grouped: Record<number, number> = {};
    arr.forEach(w => {
      grouped[w] = (grouped[w] || 0) + 1;
    });

    const newRecords: ItemRecord[] = Object.entries(grouped).map(([weight, count]) => ({
      key: Date.now().toString() + "-" + weight,
      weight: parseInt(weight, 10),
      count
    }));

    setItems(newRecords);
    message.success("Random items generated!");
  };

  const getItemList = (): number[] => {
    return items.flatMap(it => Array(it.count).fill(it.weight));
  };

  const fetchResult = async (algorithm: AlgorithmType, dataItems: number[]) => {
    try {
      setLoading(prev => ({ ...prev, [algorithm]: true }));
      setErrors(prev => ({ ...prev, [algorithm]: null }));

      const newResults: Record<string, ContainerResult[]> = { ...results };
      let res: BinPackingResponse;

      if (algorithm === "best-fit" || algorithm === "first-fit" || algorithm === "worst-fit" || algorithm === "next-fit") {
        res = await runBaseline(algorithm as BaselineAlgorithm, { items: dataItems, binCapacity });
      } else if (algorithm === "gpt" || algorithm === "ollama" || algorithm === "ollama-finetuned") {
        res = await runLLM(algorithm as LLMType, { items: dataItems, binCapacity });
      } else {
        throw new Error(`Unknown algorithm: ${algorithm}`);
      }

      newResults[algorithm] = transformBinsToResults(res.bins, binCapacity);
      setResults(prev => ({ ...prev, [algorithm]: newResults[algorithm] }));
    } catch (err: any) {
      setErrors(prev => ({
        ...prev,
        [algorithm]: err.response?.data?.error || err.message
      }));
    } finally {
      setLoading(prev => ({ ...prev, [algorithm]: false }));
    }
  };

  const runAll = async () => {
    const dataItems = getItemList();
    if (!dataItems.length) {
      return message.error("No items to process.");
    }

    const algorithms: AlgorithmType[] = ["best-fit", "first-fit", "worst-fit", "next-fit", "ollama", "ollama-finetuned", "gpt"];
    await Promise.allSettled(algorithms.map(algo => fetchResult(algo, dataItems)));
  };

  return (
    <Layout style={{ minHeight: "100vh", padding: "2rem" }}>
      <Content>
        <Title level={2}>Bin Packing App</Title>

        <Card 
          title={"Manage Items"} 
          variant="outlined" 
          style={{ marginTop: "2rem", borderRadius: 8, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
        >
          <Space style={{ marginBottom: "1rem" }}>
            <span>Bin capacity:</span>
            <InputNumber value={binCapacity} onChange={v => setBinCapacity(v || 1)} />
          </Space>
        
          <RandomItemGenerator
            numItems={numItems}
            setNumItems={setNumItems}
            minWeight={minWeight}
            setMinWeight={setMinWeight}
            maxWeight={maxWeight}
            setMaxWeight={setMaxWeight}
            onGenerate={generateItems}
          />

          <ManualItemTable items={items} setItems={setItems} />
        </Card>


        <Space style={{ marginTop: "1rem", marginBottom: "1rem" }}>
          <Button type="primary" onClick={runAll}>Run All Algorithms</Button>
        </Space>

        <ResultTables results={results} loading={loading} errors={errors} />
      </Content>
    </Layout>
  );
}
