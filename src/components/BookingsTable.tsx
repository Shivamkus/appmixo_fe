import React from "react";
import { Table, Input, Select, Space } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import { SearchOutlined } from "@ant-design/icons";
import type { IBooking, IRoom, PaginationMeta } from "../types/booking.types";

interface BookingsTableProps {
  bookings: IBooking[];
  rooms: IRoom[];
  loading: boolean;
  pagination: PaginationMeta;
  search: string;
  selectedRoomId?: string;
  onSearchChange: (value: string) => void;
  onRoomFilterChange: (roomId?: string) => void;
  onPageChange: (page: number, pageSize: number) => void;
}

const formatUTCDate = (isoString: string) => isoString.split("T")[0];
const formatUTCTime = (isoString: string) =>
  isoString.split("T")[1]?.slice(0, 5) ?? "";

const BookingsTable: React.FC<BookingsTableProps> = ({
  bookings,
  rooms,
  loading,
  pagination,
  search,
  selectedRoomId,
  onSearchChange,
  onRoomFilterChange,
  onPageChange,
}) => {
  const columns: ColumnsType<IBooking> = [
    {
      title: "Room",
      dataIndex: "roomId",
      key: "roomId",
      render: (roomId) =>
        typeof roomId === "object" && roomId !== null ? roomId.name : roomId,
    },
    {
      title: "User Email",
      dataIndex: "userEmail",
      key: "userEmail",
    },
    {
      title: "Date",
      dataIndex: "startTime",
      key: "date",
      render: (startTime: string) => formatUTCDate(startTime),
    },
    {
      title: "Time Slot",
      key: "timeSlot",
      render: (_, record) =>
        `${formatUTCTime(record.startTime)} - ${formatUTCTime(record.endTime)}`,
    },
  ];

  const handleTableChange = (newPagination: TablePaginationConfig) => {
    onPageChange(newPagination.current || 1, newPagination.pageSize || 10);
  };

  console.log("pagination", pagination);
  return (
    <div>
      {/* Search & Filter Toolbar */}
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          placeholder="Search by user email..."
          prefix={<SearchOutlined />}
          allowClear
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{ width: 260 }}
        />

        <Select
          placeholder="Filter by Room"
          allowClear
          style={{ width: 220 }}
          value={selectedRoomId}
          onChange={(val) => onRoomFilterChange(val)}
          options={rooms.map((r) => ({ label: r.name, value: r._id }))}
        />
      </Space>

      {/* Server-side Paginated Table */}
      {/* <Table<IBooking>
        rowKey="_id"
        columns={columns}
        dataSource={bookings}
        loading={loading}
        pagination={{
          current: pagination.page,
          pageSize: pagination.limit,
          total: pagination.total,
          showSizeChanger: true,
          showTotal: (total) => `Total ${total} bookings`,
        }}
        onChange={handleTableChange}
      /> */}
      <Table<IBooking>
        rowKey="_id"
        columns={columns}
        dataSource={bookings}
        loading={loading}
        pagination={{
          current: pagination?.page ?? 1,
          pageSize: pagination?.limit ?? 10,
          total: pagination?.total ?? 0,
          showSizeChanger: true,
          showTotal: (total) => `Total ${total} bookings`,
        }}
        onChange={handleTableChange}
      />
    </div>
  );
};

export default BookingsTable;
