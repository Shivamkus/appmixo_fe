import React, { useEffect } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  TimePicker,
  Tag,
  Space,
  Typography,
  message,
  Spin,
} from 'antd';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import dayjs, { Dayjs } from 'dayjs';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store/store';
import {
  createBooking,
  fetchAvailableSlots,
  clearAvailableSlots,
} from '../store/bookingSlice';

const { Text } = Typography;

interface BookingFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormValues {
  roomId: string;
  userEmail: string;
  date: Dayjs | null;
  startTime: Dayjs | null;
  endTime: Dayjs | null;
}

const validationSchema = Yup.object({
  roomId: Yup.string().required('Please select a room'),
  userEmail: Yup.string()
    .email('Enter a valid email address')
    .required('User email is required'),
  date: Yup.mixed().required('Please select a date'),
  startTime: Yup.mixed().required('Please select start time'),
  endTime: Yup.mixed()
    .required('Please select end time')
    .test('is-greater', 'End time must be after start time', function (value) {
      const { startTime } = this.parent;
      if (!startTime || !value) return true;
      return (value as Dayjs).isAfter(startTime as Dayjs);
    }),
});

const BookingFormModal: React.FC<BookingFormModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { rooms, availableSlots, slotsLoading, submitting } = useSelector(
    (state: RootState) => state.bookings
  );

  const formik = useFormik<FormValues>({
    initialValues: {
      roomId: '',
      userEmail: '',
      date: null,
      startTime: null,
      endTime: null,
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!values.date || !values.startTime || !values.endTime) return;

      const dateStr = values.date.format('YYYY-MM-DD');
      const startStr = values.startTime.format('HH:mm');
      const endStr = values.endTime.format('HH:mm');

      const isSlotValid = availableSlots.some(
        (slot) => slot.startTime === startStr && slot.endTime === endStr
      );

      if (!isSlotValid) {
        message.error(
          `Selected time (${startStr} - ${endStr}) is not available. Please choose an available slot.`
        );
        return;
      }

      const startISO = `${dateStr}T${startStr}:00.000Z`;
      const endISO = `${dateStr}T${endStr}:00.000Z`;

      try {
        await dispatch(
          createBooking({
            roomId: values.roomId,
            userEmail: values.userEmail.trim(),
            startTime: startISO,
            endTime: endISO,
          })
        ).unwrap();

        message.success('Booking created successfully!');
        resetForm();
        dispatch(clearAvailableSlots());
        onSuccess();
        onClose();
      } catch (err) {
        message.error(String(err));
      }
    },
  });

  useEffect(() => {
    const { roomId, date, startTime, endTime } = formik.values;

    if (roomId && date && startTime && endTime && endTime.isAfter(startTime)) {
      const diffMinutes = endTime.diff(startTime, 'minute');
      const hours = String(Math.floor(diffMinutes / 60)).padStart(2, '0');
      const mins = String(diffMinutes % 60).padStart(2, '0');
      const duration = `${hours}:${mins}`;

      dispatch(
        fetchAvailableSlots({
          roomId,
          date: date.format('YYYY-MM-DD'),
          duration,
        })
      )
        .unwrap()
        .then((slots) => {
          const selectedStart = startTime.format('HH:mm');
          const selectedEnd = endTime.format('HH:mm');

          const matched = slots.some(
            (s) => s.startTime === selectedStart && s.endTime === selectedEnd
          );

          if (!matched) {
            message.warning(
              `Slot ${selectedStart} - ${selectedEnd} is unavailable. Click an available slot below or change your time.`
            );
          }
        })
        .catch((err) => message.error(String(err)));
    }
  }, [
    formik.values.roomId,
    formik.values.date,
    formik.values.startTime,
    formik.values.endTime,
    dispatch,
  ]);

  const handleClose = () => {
    formik.resetForm();
    dispatch(clearAvailableSlots());
    onClose();
  };

  return (
    <Modal
      title="Create Room Booking"
      open={open}
      onOk={() => formik.handleSubmit()}
      onCancel={handleClose}
      confirmLoading={submitting}
      okText="Book Room"
      destroyOnClose
    >
      <Form layout="vertical">
        {/* Room Selection */}
        <Form.Item
          label="Room"
          validateStatus={
            formik.touched.roomId && formik.errors.roomId ? 'error' : ''
          }
          help={formik.touched.roomId && formik.errors.roomId}
        >
          <Select
            placeholder="Select a room"
            value={formik.values.roomId || undefined}
            onChange={(value) => formik.setFieldValue('roomId', value)}
            onBlur={() => formik.setFieldTouched('roomId', true)}
            options={rooms.map((room) => ({
              label: room.name,
              value: room._id,
            }))}
          />
        </Form.Item>

        {/* User Email */}
        <Form.Item
          label="User Email"
          validateStatus={
            formik.touched.userEmail && formik.errors.userEmail ? 'error' : ''
          }
          help={formik.touched.userEmail && formik.errors.userEmail}
        >
          <Input
            name="userEmail"
            placeholder="user@example.com"
            value={formik.values.userEmail}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
        </Form.Item>

        {/* Date Picker */}
        <Form.Item
          label="Booking Date"
          validateStatus={
            formik.touched.date && formik.errors.date ? 'error' : ''
          }
          help={
            formik.touched.date && (formik.errors.date as string | undefined)
          }
        >
          <DatePicker
            style={{ width: '100%' }}
            value={formik.values.date}
            disabledDate={(current) =>
              current && current < dayjs().startOf('day')
            }
            onChange={(date) => formik.setFieldValue('date', date)}
          />
        </Form.Item>

        {/* Start Time & End Time */}
        <Space style={{ display: 'flex' }} size="middle">
          <Form.Item
            label="Start Time"
            validateStatus={
              formik.touched.startTime && formik.errors.startTime ? 'error' : ''
            }
            help={
              formik.touched.startTime &&
              (formik.errors.startTime as string | undefined)
            }
          >
            <TimePicker
              format="HH:mm"
              minuteStep={30}
              value={formik.values.startTime}
              onChange={(time) => formik.setFieldValue('startTime', time)}
            />
          </Form.Item>

          <Form.Item
            label="End Time"
            validateStatus={
              formik.touched.endTime && formik.errors.endTime ? 'error' : ''
            }
            help={
              formik.touched.endTime &&
              (formik.errors.endTime as string | undefined)
            }
          >
            <TimePicker
              format="HH:mm"
              minuteStep={30}
              value={formik.values.endTime}
              onChange={(time) => formik.setFieldValue('endTime', time)}
            />
          </Form.Item>
        </Space>

        {/* Available Slots Preview & Quick Select */}
        {slotsLoading ? (
          <div style={{ marginTop: 8 }}>
            <Spin size="small" /> Checking available slots...
          </div>
        ) : (
          availableSlots.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ display: 'block', marginBottom: 6 }}>
                Available Slots for selected duration (click to apply):
              </Text>
              <Space wrap>
                {availableSlots.map((slot) => {
                  const isSelected =
                    formik.values.startTime?.format('HH:mm') === slot.startTime &&
                    formik.values.endTime?.format('HH:mm') === slot.endTime;

                  return (
                    <Tag
                      key={slot.startISO}
                      color={isSelected ? 'green' : 'blue'}
                      style={{ cursor: 'pointer', padding: '4px 8px' }}
                      onClick={() => {
                        formik.setFieldValue(
                          'startTime',
                          dayjs(slot.startTime, 'HH:mm')
                        );
                        formik.setFieldValue(
                          'endTime',
                          dayjs(slot.endTime, 'HH:mm')
                        );
                      }}
                    >
                      {slot.startTime} - {slot.endTime}
                    </Tag>
                  );
                })}
              </Space>
            </div>
          )
        )}
      </Form>
    </Modal>
  );
};

export default BookingFormModal;
