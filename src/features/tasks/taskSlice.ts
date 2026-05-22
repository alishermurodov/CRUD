import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { ITask } from "./types";

type TasksState = {
  items: ITask[];
};

const initialState: TasksState = {
  items: [],
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setItems(state, action: PayloadAction<ITask[]>) {
      state.items = action.payload;
    },
    setUserToTask(state, action) {},
    removeTask(state, action) {
      state.items = state.items.filter((task) => task.id !== action.payload);
    },
    updateTaskInState(state, action: PayloadAction<ITask>) {
      state.items = state.items.map((task) =>
        task.id === action.payload.id
          ? {
              ...task,
              ...action.payload,
            }
          : task,
      );
    },
  },
});

export const { setItems, setUserToTask, removeTask, updateTaskInState } =
  tasksSlice.actions;

export default tasksSlice.reducer;
