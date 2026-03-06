"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Container,
  Title,
  Card,
  Stack,
  Group,
  TextInput,
  Select,
  Button,
  Text,
  ActionIcon,
  Divider,
  Loader,
} from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import AppPagination from "@/components/ui/AppPagination";
import { usePagination } from "@/hooks/usePagination";

type Service = {
  _id: string;
  name: string;
  parent: string | null;
};

export default function ServicesPage() {
  const businessId = "699c8e2204328921e9243465";

  const [services, setServices] = useState<Service[]>([]);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const { page, pageSize, changePage, changePageSize } = usePagination({
    defaultPage: 1,
    defaultPageSize: 5,
    storageKey: "services-page-size",
  });

  /* ================= LOAD ================= */

  const fetchServices = async () => {
    setLoading(true);
    const res = await fetch(`/api/services?businessId=${businessId}`);
    const data = await res.json();
    setServices(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  /* ================= CREATE ================= */

  const createService = async () => {
    if (!name.trim()) return;

    await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        businessId,
        parentId,
      }),
    });

    setName("");
    setParentId(null);
    fetchServices();
  };

  /* ================= DELETE ================= */

  const deleteService = async (id: string) => {
    await fetch(`/api/services?id=${id}`, {
      method: "DELETE",
    });

    fetchServices();
  };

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
    nodes.map((node) => (
      <div key={node._id} style={{ marginLeft: level * 20 }}>
        <Card
          withBorder
          shadow="xs"
          mb="xs"
          p="sm"
          style={{ background: level === 0 ? "#f8f9fa" : "white" }}
        >
          <Group justify="space-between">
            <Text fw={level === 0 ? 600 : 400}>
              {level > 0 && "└ "}
              {node.name}
            </Text>

            <ActionIcon
              color="red"
              variant="subtle"
              onClick={() => deleteService(node._id)}
            >
              <IconTrash size={16} />
            </ActionIcon>
          </Group>
        </Card>

        {node.children.length > 0 && renderTree(node.children, level + 1)}
      </div>
    ));

  const tree = useMemo(() => buildTree(services), [services]);

  /* ================= PAGINATION ================= */

  const paginatedRoots = tree.slice((page - 1) * pageSize, page * pageSize);

  /* ================= UI ================= */

  return (
    <Container size="md" py="xl">
      <Title order={2} mb="lg">
        Категории услуг
      </Title>

      {/* CREATE */}
      <Card withBorder shadow="sm" mb="xl">
        <Stack>
          <TextInput
            label="Название категории"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Select
            label="Родительская категория"
            placeholder="Без родителя"
            data={services.map((s) => ({
              value: s._id,
              label: s.name,
            }))}
            value={parentId}
            onChange={setParentId}
            clearable
          />

          <Button onClick={createService}>Создать</Button>
        </Stack>
      </Card>

      <Divider my="lg" />

      <Title order={4} mb="md">
        Список категорий
      </Title>

      {loading ? (
        <Loader />
      ) : paginatedRoots.length === 0 ? (
        <Text c="dimmed">Нет категорий</Text>
      ) : (
        <Stack>{renderTree(paginatedRoots)}</Stack>
      )}

      {/* PAGINATION */}
      <AppPagination
        total={tree.length}
        page={page}
        pageSize={pageSize}
        onPageChange={changePage}
        onPageSizeChange={changePageSize}
      />
    </Container>
  );
}
