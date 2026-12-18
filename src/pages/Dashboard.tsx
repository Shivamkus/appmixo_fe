import React, { useEffect, useState } from "react";
import { Layout, Typography, Button, Card, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import { fetchBookings, fetchRooms } from "../store/bookingSlice";
import BookingsTable from "../components/BookingsTable";
import BookingFormModal from "../components/BookingFormModal";

const { Header, Content } = Layout;
const { Title } = Typography;

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { bookings, rooms, pagination, loading } = useSelector(
    (state: RootState) => state.bookings,
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    dispatch(fetchRooms());
  }, [dispatch]);

  const loadBookings = () => {
    dispatch(
      fetchBookings({
        page,
        limit,
        ...(debouncedSearch && { search: debouncedSearch }),
        ...(selectedRoomId && { roomId: selectedRoomId }),
      }),
    )
      .unwrap()
      .catch((err) => message.error(String(err)));
  };

  useEffect(() => {
    loadBookings();
  }, [page, limit, debouncedSearch, selectedRoomId]);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#001529",
          padding: "0 24px",
        }}
      >
        <Title level={4} style={{ color: "#fff", margin: 0 }}>
          Room Booking Dashboard
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsModalOpen(true)}
        >
          New Booking
        </Button>
      </Header>

      <Content style={{ padding: 24 }}>
        <Card>
          <BookingsTable
            bookings={bookings}
            rooms={rooms}
            loading={loading}
            pagination={pagination}
            search={search}
            selectedRoomId={selectedRoomId}
            onSearchChange={setSearch}
            onRoomFilterChange={(roomId) => {
              setSelectedRoomId(roomId);
              setPage(1);
            }}
            onPageChange={(newPage, newPageSize) => {
              setPage(newPage);
              setLimit(newPageSize);
            }}
          />
        </Card>

        <BookingFormModal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={loadBookings}
        />
      </Content>
    </Layout>
  );
};

export default Dashboard;
