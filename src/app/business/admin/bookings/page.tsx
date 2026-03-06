import React, { useEffect, useState } from "react";

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [date, setDate] = useState("");

  const businessId = "YOUR_BUSINESS_ID"; // позже из auth

  const fetchBookings = async () => {
    let url = `/api/bookings?businessId=${businessId}`;
    if (date) url += `&date=${date}`;

    const res = await fetch(url);
    const data = await res.json();
    setBookings(data);
  };

  useEffect(() => {
    fetchBookings();
  }, [date]);

  const updateStatus = async (id, status) => {
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    fetchBookings();
  };

  return (
    <div>
      <h1>Заявки</h1>

      <div>
        <label>Фильтр по дате: </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <table border={1} cellPadding="5">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Время</th>
            <th>Услуга</th>
            <th>Специалист</th>
            <th>Клиент</th>
            <th>Статус</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>{new Date(b.date).toLocaleDateString()}</td>
              <td>{b.time}</td>
              <td>{b.serviceId?.name}</td>
              <td>{b.specialistId?.name}</td>
              <td>{b.customerName}</td>
              <td>{b.status}</td>
              <td>
                {b.status !== "confirmed" && (
                  <button onClick={() => updateStatus(b._id, "confirmed")}>
                    Подтвердить
                  </button>
                )}

                {b.status !== "cancelled" && (
                  <button onClick={() => updateStatus(b._id, "cancelled")}>
                    Отменить
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
