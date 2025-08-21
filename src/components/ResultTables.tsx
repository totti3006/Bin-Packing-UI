import { Alert, Card, Col, Row, Spin, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import React, { useState } from "react";

const { Title } = Typography;

export interface ContainerResult {
  container: number;
  elements: number[];
  remaining: number;
  usage: number;
}

interface Props {
  results: Record<string, ContainerResult[]>;
  loading: Record<string, boolean>;
  errors: Record<string, string | null>;
}

export default function ResultTables({ results, loading, errors }: Props) {
  const [pageSizes, setPageSizes] = useState<Record<string, number>>({});
  
  const resultColumns: ColumnsType<ContainerResult> = [
    { title: "Container #", dataIndex: "container", key: "container", fixed: "left" },
    {
      title: "Elements",
      dataIndex: "elements",
      key: "elements",
      render: (els: number[]) => els.join(", ")
    },
    { title: "Remaining space", dataIndex: "remaining", key: "remaining" },
    { title: "Usage (%)", dataIndex: "usage", key: "usage" }
  ];

  function renderTable(name: string) {
    if (loading[name]) {
      return (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <Spin tip={`Loading ${name} results...`} />
        </div>
      );
    }

    if (errors[name]) {
      return (
        <Alert 
          message="Error"
          description={errors[name]}
          type="error"
          showIcon
        />
      );
    }

    return (
      <>
        <Table
          rowKey="container"
          dataSource={results[name]}
          columns={resultColumns}
          pagination={{ 
            pageSize: pageSizes[name] || 5,
            showSizeChanger: true,
            pageSizeOptions: [5, 10, 20, 50],
            onShowSizeChange: (_, size) =>
              setPageSizes(prev => ({ ...prev, [name]: size }))
          }}
          scroll={{ x: true }}
        />
        <div style={{ marginTop: "0.5rem" }}>
          <b>Total containers:</b> {results[name].length} <br />
          <b>General usage (%):</b>{" "}
          {results[name].length > 0
            ? (
                results[name].reduce((a, b) => a + b.usage, 0) /
                results[name].length
              ).toFixed(2)
            : 0}
        </div>
      </>
    );
  }

  function renderCard(name: string) {
    return (
      <Card 
        title={name} 
        variant="outlined" 
        style={{ borderRadius: 8, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
      >
        {renderTable(name)}
      </Card>
    )
  }

  return (
    <>
      <Title level={4} style={{ marginTop: "2rem" }}>Algorithm Results</Title>
      <Row gutter={[16, 16]}>
        {Object.keys(results).map(name => (
          <Col span={12} key={name}>
            {renderCard(name)}
          </Col>
        ))}
      </Row>
    </>
  );
}
