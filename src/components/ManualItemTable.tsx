import { Button, Card, Checkbox, Form, InputNumber, Modal, Space, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import React, { useState } from "react";

const { Title } = Typography;

export interface ItemRecord {
  key: string;
  weight: number;
  count: number;
  selected?: boolean;
}

interface Props {
  items: ItemRecord[];
  setItems: (v: ItemRecord[]) => void;
}

export default function ManualItemTable({ items, setItems }: Props) {
  const [editModal, setEditModal] = useState<{ visible: boolean; record?: ItemRecord }>({ visible: false });
  const [pageSize, setPageSize] = useState(5);
  const [form] = Form.useForm();

  const openEditModal = (record: ItemRecord) => {
    setEditModal({ visible: true, record });
    form.setFieldsValue({ weight: record.weight, count: record.count });
  };

  const columns: ColumnsType<ItemRecord> = [
    { title: "Item weight", dataIndex: "weight", key: "weight", fixed: "left", width: 120 },
    { title: "Number of items", dataIndex: "count", key: "count", width: 150 },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => (
        <Button type="link" onClick={() => openEditModal(record)}>Edit</Button>
      )
    }
  ];

  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[]) => {
      setItems(items.map(it => ({
        ...it,
        selected: selectedRowKeys.includes(it.key)
      })));
    },
    selectedRowKeys: items.filter(it => it.selected).map(it => it.key),
  };

  const deleteSelected = () => setItems(items.filter(it => !it.selected));
  const addItem = () => setItems([...items, { key: Date.now().toString(), weight: 1, count: 1 }]);

  const handleEditSave = (values: any) => {
    if (editModal.record) {
      setItems(items.map(it =>
        it.key === editModal.record!.key ? { ...it, weight: values.weight, count: values.count } : it
      ));
    }
    setEditModal({ visible: false });
    form.resetFields();
  };

  return (
    <>
      <Title level={5} style={{ marginTop: "2rem" }}>Set of items for packing</Title>
        
        <Space style={{ marginBottom: "1rem" }}>
          <Button onClick={addItem}>Add Item</Button>
          <Button danger onClick={deleteSelected}>Delete Selected</Button>
        </Space>
        <Table
          rowKey="key"
          rowSelection={rowSelection}
          dataSource={items}
          columns={columns}
          pagination={{ 
            pageSize,
            showSizeChanger: true,
            pageSizeOptions: [5, 10, 20, 50],
            onShowSizeChange: (_, size) => setPageSize(size)
          }}
          scroll={{ x: true }}
        />

        <Modal
          open={editModal.visible}
          onCancel={() => setEditModal({ visible: false })}
          onOk={() => form.submit()}
        >
          <Form
            form={form}
            onFinish={handleEditSave}
            initialValues={{ weight: editModal.record?.weight, count: editModal.record?.count }}
          >
            <Form.Item name="weight" label="Weight">
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="count" label="Count">
              <InputNumber min={1} />
            </Form.Item>
          </Form>
        </Modal>
    </>
  );
}
