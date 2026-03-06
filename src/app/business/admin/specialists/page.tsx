"use client";

import { useEffect, useState } from "react";
import {
  Container,
  Title,
  TextInput,
  Button,
  Card,
  Group,
  Stack,
  Checkbox,
  Divider,
  ActionIcon,
  Text,
  Collapse,
  Loader,
  Box,
} from "@mantine/core";
import {
  IconTrash,
  IconChevronDown,
  IconChevronRight,
} from "@tabler/icons-react";
import AppPagination from "@/components/ui/AppPagination";
import { usePagination } from "@/hooks/usePagination";

type Service = {
  _id: string;
  name: string;
  parent: string | null;
};

type Specialist = {
  _id: string;
  name: string;
  categories: any[];
};

export default function SpecialistsPage() {
  const businessId = "699c8e2204328921e9243465";

  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [categories, setCategories] = useState<Service[]>([]);
  const [name, setName] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [opened, setOpened] = useState<Record<string, boolean>>({});

  // 🔥 Универсальная пагинация
  const { page, pageSize, changePage, changePageSize } = usePagination({
    defaultPage: 1,
    defaultPageSize: 5,
    storageKey: "specialists-page-size",
  });

  /* ================= FETCH ================= */

  const fetchData = async () => {
    setLoading(true);

    const [sRes, cRes] = await Promise.all([
      fetch(`/api/specialists?businessId=${businessId}`),
      fetch(`/api/services?businessId=${businessId}`),
    ]);

    setSpecialists(await sRes.json());
    setCategories(await cRes.json());

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ================= CREATE ================= */

  const createSpecialist = async () => {
    if (!name.trim()) return;

    await fetch("/api/specialists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        businessId,
        categories: selectedCategories,
      }),
    });

    setName("");
    setSelectedCategories([]);
    fetchData();
  };

  /* ================= DELETE ================= */

  const deleteSpecialist = async (id: string) => {
    await fetch(`/api/specialists?id=${id}`, {
      method: "DELETE",
    });

    fetchData();
  };

  /* ================= PAGINATION ================= */

  const paginatedSpecialists = specialists.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  /* ================= TREE ================= */

  const buildTree = (items: Service[]) => {
    const map = new Map<string, any>();
    const roots: any[] = [];

    items.forEach((item) => {
      map.set(item._id, { ...item, children: [] });
    });

    items.forEach((item) => {
      const current = map.get(item._id);

      if (!item.parent) {
        roots.push(current);
      } else {
        const parent = map.get(String(item.parent));
        if (parent) parent.children.push(current);
        else roots.push(current);
      }
    });

    return roots;
  };

  const renderTree = (nodes: any[], level = 0) =>
    nodes.map((node) => {
      const isOpen = opened[node._id];
      const hasChildren = node.children.length > 0;

      return (
        <Box key={node._id} ml={level * 20}>
          <Group gap="xs">
            {hasChildren && (
              <ActionIcon
                size="sm"
                variant="subtle"
                onClick={() =>
                  setOpened((prev) => ({
                    ...prev,
                    [node._id]: !prev[node._id],
                  }))
                }
              >
                {isOpen ? (
                  <IconChevronDown size={14} />
                ) : (
                  <IconChevronRight size={14} />
                )}
              </ActionIcon>
            )}

            <Checkbox
              label={node.name}
              checked={selectedCategories.includes(node._id)}
              onChange={() =>
                setSelectedCategories((prev) =>
                  prev.includes(node._id)
                    ? prev.filter((id) => id !== node._id)
                    : [...prev, node._id],
                )
              }
            />
          </Group>

          {hasChildren && (
            <Collapse in={isOpen}>
              {renderTree(node.children, level + 1)}
            </Collapse>
          )}
        </Box>
      );
    });

  /* ================= UI ================= */

  return (
    <Container size="md" py="xl">
      <Title order={2} mb="lg">
        Специалисты
      </Title>

      {/* CREATE */}
      <Card withBorder shadow="sm" mb="xl">
        <Stack>
          <TextInput
            label="Имя специалиста"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Button onClick={createSpecialist} type="button">
            Создать
          </Button>
        </Stack>
      </Card>

      {/* CATEGORIES */}
      <Card withBorder shadow="sm" mb="xl">
        <Title order={4} mb="sm">
          Категории
        </Title>
        {renderTree(buildTree(categories))}
      </Card>

      <Divider my="lg" />

      {/* LIST */}
      <Title order={4} mb="md">
        Список специалистов
      </Title>

      {loading ? (
        <Loader />
      ) : paginatedSpecialists.length === 0 ? (
        <Text c="dimmed">Нет специалистов</Text>
      ) : (
        <Stack>
          {paginatedSpecialists.map((s) => (
            <Card key={s._id} withBorder>
              <Group justify="space-between">
                <div>
                  <Text fw={500}>{s.name}</Text>
                  <Text size="sm" c="dimmed">
                    Категорий: {s.categories?.length || 0}
                  </Text>
                </div>

                <ActionIcon
                  color="red"
                  variant="subtle"
                  onClick={() => deleteSpecialist(s._id)}
                >
                  <IconTrash size={16} />
                </ActionIcon>
              </Group>
            </Card>
          ))}
        </Stack>
      )}

      {/* PAGINATION */}
      <AppPagination
        total={specialists.length}
        page={page}
        pageSize={pageSize}
        onPageChange={changePage}
        onPageSizeChange={changePageSize}
      />
    </Container>
  );
}
