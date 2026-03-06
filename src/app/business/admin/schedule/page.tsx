"use client";

import { useEffect, useState } from "react";
import {
  Container,
  Title,
  Card,
  Stack,
  Group,
  Select,
  Button,
  Text,
  Loader,
  Divider,
} from "@mantine/core";
import { TimeInput, DatePickerInput } from "@mantine/dates";
import { IconTrash } from "@tabler/icons-react";
import AppPagination from "@/components/ui/AppPagination";
import { usePagination } from "@/hooks/usePagination";

type Specialist = {
  _id: string;
  name: string;
};

type Schedule = {
  _id: string;
  date: string; // теперь используем конкретную дату
  startTime: string;
  endTime: string;
};

export default function SchedulePage() {
  const businessId = "699c8e2204328921e9243465";

  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [selectedSpecialist, setSelectedSpecialist] = useState<string>("");
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);

  const [date, setDate] = useState<string | null>(null);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");

  const { page, pageSize, changePage, changePageSize } = usePagination({
    defaultPage: 1,
    defaultPageSize: 5,
    storageKey: "schedule-page-size",
  });

  /* ================= LOAD ================= */

  const fetchSpecialists = async () => {
    const res = await fetch(`/api/specialists?businessId=${businessId}`);
    setSpecialists(await res.json());
  };

  const fetchSchedules = async (id: string) => {
    if (!id) return;

    setLoading(true);
    const res = await fetch(`/api/schedule?specialist=${id}`);
    setSchedules(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchSpecialists();
  }, []);

  useEffect(() => {
    if (selectedSpecialist) {
      fetchSchedules(selectedSpecialist);
    } else {
      setSchedules([]);
    }
  }, [selectedSpecialist]);

  /* ================= CREATE ================= */

  const createSchedule = async () => {
    if (!selectedSpecialist || !date) return;

    await fetch("/api/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        specialist: selectedSpecialist,
        date,
        startTime,
        endTime,
      }),
    });

    fetchSchedules(selectedSpecialist);
  };

  /* ================= PAGINATION ================= */

  const paginatedSchedules = schedules.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  /* ================= UI ================= */

  return (
    <Container size="md" py="xl">
      <Title order={2} mb="lg">
        Расписание специалистов
      </Title>

      {/* Выбор специалиста */}
      <Card withBorder mb="xl">
        <Select
          label="Специалист"
          placeholder="Выберите специалиста"
          data={specialists.map((s) => ({
            value: s._id,
            label: s.name,
          }))}
          value={selectedSpecialist}
          onChange={(val) => setSelectedSpecialist(val || "")}
        />
      </Card>

      {selectedSpecialist && (
        <>
          {/* Создание */}
          <Card withBorder mb="xl">
            <Stack>
              <DatePickerInput
                label="Дата"
                value={date}
                onChange={(value) => setDate(value)}
              />

              <Group>
                <TimeInput
                  label="Начало"
                  value={startTime}
                  onChange={(e) => setStartTime(e.currentTarget.value)}
                />

                <TimeInput
                  label="Окончание"
                  value={endTime}
                  onChange={(e) => setEndTime(e.currentTarget.value)}
                />
              </Group>

              <Button onClick={createSchedule}>Добавить</Button>
            </Stack>
          </Card>

          <Divider my="lg" />

          {/* Список */}
          <Title order={4} mb="md">
            График
          </Title>

          {loading ? (
            <Loader />
          ) : paginatedSchedules.length === 0 ? (
            <Text c="dimmed">Нет записей</Text>
          ) : (
            <Stack>
              {paginatedSchedules.map((s) => (
                <Card key={s._id} withBorder>
                  <Group justify="space-between">
                    <div>
                      <Text fw={500}>
                        {new Date(s.date).toLocaleDateString()}
                      </Text>
                      <Text size="sm" c="dimmed">
                        {s.startTime} — {s.endTime}
                      </Text>
                    </div>

                    <Button
                      color="red"
                      variant="subtle"
                      leftSection={<IconTrash size={16} />}
                    >
                      Удалить
                    </Button>
                  </Group>
                </Card>
              ))}
            </Stack>
          )}

          {/* Пагинация */}
          <AppPagination
            total={schedules.length}
            page={page}
            pageSize={pageSize}
            onPageChange={changePage}
            onPageSizeChange={changePageSize}
          />
        </>
      )}
    </Container>
  );
}
