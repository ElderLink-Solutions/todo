"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  useDroppable,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import StyledPage from "../components/Styled/StyledPage";
import StyledBox from "../components/Styled/StyledBox";
import StyledButton from "../components/Styled/StyledButton";
import StyledHeading from "../components/Styled/StyledHeading";

// Define the Todo type based on our understanding of the schema
interface Todo {
  id: string;
  title: string;
  status: { name: string };
  order: number | null;
  createdAt: string;
}

// API functions
const getTodos = async (): Promise<Todo[]> => {
  const { data } = await axios.get("/api/todos");
  return data;
};

const createTodo = async (title: string): Promise<Todo> => {
  const { data } = await axios.post("/api/todos", { title });
  return data;
};

const updateTodoStatus = async ({
  id,
  status,
}: {
  id: string;
  status: string;
}): Promise<Todo> => {
  const { data } = await axios.put(`/api/todos/${id}`, { status });
  return data;
};

const reorderTodos = async (orderedIds: string[]): Promise<void> => {
  await axios.post("/api/todos/reorder", { orderedIds });
};

const deleteTodo = async (id: string): Promise<void> => {
  await axios.delete(`/api/todos/${id}`);
};

const DraggableTodoItem = ({ todo }: { todo: Todo }) => {
  const queryClient = useQueryClient();
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    marginBottom: "10px",
    listStyle: "none",
    display: "flex",
    alignItems: "center",
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    backgroundColor: "white",
    justifyContent: "space-between",
  };

  const updateTodoMutation = useMutation({
    mutationFn: updateTodoStatus,
    onMutate: async (updatedTodo) => {
      await queryClient.cancelQueries({ queryKey: ["todos"] });
      const previousTodos = queryClient.getQueryData<Todo[]>(["todos"]);
      queryClient.setQueryData<Todo[]>(["todos"], (old) =>
        old
          ? old.map((t) =>
              t.id === updatedTodo.id
                ? { ...t, status: { name: updatedTodo.status } }
                : t,
            )
          : [],
      );
      return { previousTodos };
    },
    onError: (err, newTodo, context) => {
      queryClient.setQueryData(["todos"], context?.previousTodos);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: deleteTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const handleComplete = () => {
    if (todo.status.name !== "Completed") {
      updateTodoMutation.mutate({ id: todo.id, status: "Completed" });
    }
  };

  return (
    <li ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <input
          type="checkbox"
          checked={todo.status.name === "Completed"}
          onChange={handleComplete}
          style={{ marginRight: "10px" }}
        />
        <span
          style={{
            textDecoration:
              todo.status.name === "Completed" ? "line-through" : "none",
          }}
        >
          {todo.title}
        </span>
      </div>
      <StyledButton
        onClick={() => deleteTodoMutation.mutate(todo.id)}
        disabled={deleteTodoMutation.isPending}
      >
        Delete
      </StyledButton>
    </li>
  );
};

const TodoColumn = ({
  title,
  todos,
  id,
}: {
  title: string;
  todos: Todo[];
  id: string;
}) => {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        flex: 1,
        padding: "10px",
        backgroundColor: "#f4f4f4",
        borderRadius: "4px",
      }}
    >
      <StyledHeading as="h3" size="md" mb="4">
        {title}
      </StyledHeading>
      <SortableContext
        items={todos.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul style={{ padding: 0 }}>
          {todos.map((todo) => (
            <DraggableTodoItem key={todo.id} todo={todo} />
          ))}
        </ul>
      </SortableContext>
    </div>
  );
};

export default function TodosPage() {
  const queryClient = useQueryClient();
  const [newTodoTitle, setNewTodoTitle] = useState("");

  const {
    data: todos,
    isLoading,
    isError,
    error,
  } = useQuery<Todo[]>({ queryKey: ["todos"], queryFn: getTodos });

  const [pendingTodos, setPendingTodos] = useState<Todo[]>([]);
  const [activeTodos, setActiveTodos] = useState<Todo[]>([]);
  const [completedTodos, setCompletedTodos] = useState<Todo[]>([]);

  useEffect(() => {
    if (todos) {
      setPendingTodos(todos.filter((t) => t.status.name === "Pending"));
      setActiveTodos(todos.filter((t) => t.status.name === "Active"));
      setCompletedTodos(todos.filter((t) => t.status.name === "Completed"));
    }
  }, [todos]);

  const createTodoMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setNewTodoTitle("");
    },
  });
  const updateTodoMutation = useMutation({
    mutationFn: updateTodoStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
  const reorderTodosMutation = useMutation({
    mutationFn: reorderTodos,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const handleCreateTodo = () => {
    if (newTodoTitle.trim()) {
      createTodoMutation.mutate(newTodoTitle.trim());
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const findContainer = (id: string | number) => {
    if (pendingTodos.some((t) => t.id === id)) return "pending";
    if (activeTodos.some((t) => t.id === id)) return "active";
    if (completedTodos.some((t) => t.id === id)) return "completed";
    return null;
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const sourceContainer = findContainer(activeId);
    let destinationContainer = findContainer(overId);
    if (!destinationContainer) {
      if (["pending", "active", "completed"].includes(overId)) {
        destinationContainer = overId;
      }
    }

    if (activeId === overId) return;

    if (
      sourceContainer &&
      destinationContainer &&
      sourceContainer !== destinationContainer
    ) {
      if (sourceContainer === "pending" && destinationContainer === "active") {
        updateTodoMutation.mutate({ id: activeId, status: "Active" });
      }
    } else if (
      sourceContainer &&
      destinationContainer &&
      sourceContainer === destinationContainer
    ) {
      const items = sourceContainer === "pending" ? pendingTodos : activeTodos;
      const oldIndex = items.findIndex((i) => i.id === activeId);
      const newIndex = items.findIndex((i) => i.id === overId);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newItems = arrayMove(items, oldIndex, newIndex);
        if (sourceContainer === "pending") {
          setPendingTodos(newItems);
        } else {
          setActiveTodos(newItems);
        }
        reorderTodosMutation.mutate(newItems.map((i) => i.id));
      }
    }
  };

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error: {error.message}</div>;

  return (
    <StyledPage id="dashboard-main-box">
      <StyledBox
        topPanel={<StyledHeading>My Todos</StyledHeading>}
        w="100%"
        h="100%"
      >
        <StyledBox mb="4">
          <input
            type="text"
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            placeholder="Add a new todo"
            style={{ marginRight: "10px", padding: "5px" }}
          />
          <StyledButton
            onClick={handleCreateTodo}
            disabled={createTodoMutation.isPending}
          >
            {createTodoMutation.isPending ? "Adding..." : "Add Todo"}
          </StyledButton>
        </StyledBox>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              gap: "20px",
              width: "100%",
            }}
          >
            <TodoColumn title="Pending" todos={pendingTodos} id="pending" />
            <TodoColumn title="Active" todos={activeTodos} id="active" />
            <TodoColumn
              title="Completed"
              todos={completedTodos}
              id="completed"
            />
          </div>
        </DndContext>
      </StyledBox>
    </StyledPage>
  );
}
