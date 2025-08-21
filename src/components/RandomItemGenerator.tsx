import { Button, InputNumber, Space, Typography } from "antd";
import React from "react";

const { Title } = Typography;

interface Props {
  // binCapacity: number;
  // setBinCapacity: (v: number) => void;
  numItems: number;
  setNumItems: (v: number) => void;
  minWeight: number;
  setMinWeight: (v: number) => void;
  maxWeight: number;
  setMaxWeight: (v: number) => void;
  onGenerate: () => void;
}

export default function RandomItemGenerator(props: Props) {
  const {
    numItems, setNumItems,
    minWeight, setMinWeight,
    maxWeight, setMaxWeight,
    onGenerate
  } = props;

  return (
    <>
      <Title level={5}>Generate Random Items</Title>
      <Space style={{ marginBottom: "1rem" }}>
        {/* <span>Bin capacity:</span>
        <InputNumber value={binCapacity} onChange={v => setBinCapacity(v || 1)} /> */}
        <span>Number of items:</span>
        <InputNumber value={numItems} onChange={v => setNumItems(v || 1)} />
        <span>Min weight:</span>
        <InputNumber value={minWeight} onChange={v => setMinWeight(v || 1)} />
        <span>Max weight:</span>
        <InputNumber value={maxWeight} onChange={v => setMaxWeight(v || 1)} />
        <Button type="primary" onClick={onGenerate}>Generate</Button>
      </Space>
    </>
  );
}
