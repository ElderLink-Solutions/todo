"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import StyledPage from "../components/Styled/StyledPage";
import StyledBox from "../components/Styled/StyledBox";
import StyledList from "../components/Styled/StyledList";
import StyledInputBool from "../components/Styled/StyledInputBool";
import StyledButton from "../components/Styled/StyledButton";
import StyledHeading from "../components/Styled/StyledHeading";

// Define the Todo type based on our understanding of the schema
interface Todo {
  id: string;
  title: string;
  status: string;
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

const updateTodo = async (updatedTodo: {
  id: string;
  status: string;
  title?: string;
}): Promise<Todo> => {
  const { data } = await axios.put(`/api/todos/${updatedTodo.id}`, {
    status: updatedTodo.status,
    title: updatedTodo.title,
  });
  return data;
};

const deleteTodo = async (id: string): Promise<void> => {
  await axios.delete(`/api/todos/${id}`);
};

export default function TodosPage() {
  const queryClient = useQueryClient();
  const [newTodoTitle, setNewTodoTitle] = useState("");

  const {
    data: todos,
    isLoading,
    isError,
    error,
  } = useQuery<Todo[]>({
    queryKey: ["todos"],
    queryFn: getTodos,
  });

  const createTodoMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setNewTodoTitle("");
    },
  });

  const updateTodoMutation = useMutation({
    mutationFn: updateTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: deleteTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const handleCreateTodo = () => {
    if (newTodoTitle.trim()) {
      createTodoMutation.mutate(newTodoTitle.trim());
    }
  };

  // Cycle through: Pending -> Active -> Completed -> Pending
  const handleToggleStatus = (todo: Todo) => {
    let newStatus;
    if (todo.status === "Pending") newStatus = "Active";
    else if (todo.status === "Active") newStatus = "Completed";
    else newStatus = "Pending";
    updateTodoMutation.mutate({ ...todo, status: newStatus });
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isError) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <StyledPage id="dashboard-main-box">
      <StyledHeading>My Todos</StyledHeading>
      <StyledBox w="60%">
        <StyledBox>
          <input
            type="text"
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            placeholder="Add a new todo"
            style={{ marginRight: "10px", padding: "5px" }}
            data-testid="todo-input"
          />
          <StyledButton
            onClick={handleCreateTodo}
            disabled={createTodoMutation.isPending}
            data-testid="add-todo-button"
          >
            {createTodoMutation.isPending ? "Adding..." : "Add Todo"}
          </StyledButton>
        </StyledBox>
        <StyledList.Root data-testid="todo-list">
          {todos?.map((todo) => (
            <StyledList.Item
              key={todo.id}
              style={{ marginBottom: "10px", listStyle: "none" }}
              data-testid={`todo-item-${todo.id}`}
            >
              <StyledInputBool
                type="checkbox"
                checked={todo.status === "Completed"}
                onChange={() => handleToggleStatus(todo)}
                style={{ marginRight: "10px" }}
                data-testid={`todo-item-checkbox-${todo.id}`}
              />
              <span
                style={{
                  textDecoration:
                    todo.status === "Completed" ? "line-through" : "none",
                  color:
                    todo.status === "Pending"
                      ? "#aaa"
                      : todo.status === "Active"
                        ? "#222"
                        : "#888",
                  opacity: todo.status === "Pending" ? 0.5 : 1,
                  fontWeight: todo.status === "Active" ? "bold" : "normal",
                }}
                data-testid={`todo-item-title-${todo.id}`}
              >
                {todo.title}
              </span>
              <StyledButton
                onClick={() => deleteTodoMutation.mutate(todo.id)}
                style={{ marginLeft: "10px" }}
                disabled={deleteTodoMutation.isPending}
                data-testid={`todo-item-delete-button-${todo.id}`}
              >
                Delete
              </StyledButton>
            </StyledList.Item>
          ))}
        </StyledList.Root>
      </StyledBox>
    </StyledPage>
  );
}
