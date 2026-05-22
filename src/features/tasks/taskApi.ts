import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import { setItems } from "./taskSlice";
import { notifyError, notifySuccess } from "@/lib/toast";

export const tasksApi = createApi({
  reducerPath: "tasksApi",

  baseQuery: fetchBaseQuery({
    baseUrl: "https://dummyjson.com/",
  }),

  tagTypes: ["Tasks"],

  endpoints: (builder) => ({
    getTasks: builder.query({
      query: (params = {}) => {
        const searchParams = new URLSearchParams(params).toString();

        return searchParams ? `todos?${searchParams}` : "todos";
      },
      providesTags: ["Tasks"],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;

          const usersResponse = await fetch(
            "https://dummyjson.com/users?limit=1000",
          );

          const usersData = await usersResponse.json();

          const usersMap = new Map(
            usersData.users.map((user: any) => [user.id, user]),
          );

          const stacks = ["frontend", "backend", "qa", "design"];

          const priorities = ["low", "medium", "high"];

          const deadlines = [
            "Today 11:00",
            "Monday 09:00",
            "Friday 12:00",
            "Next week",
            "Tomorrow 15:00",
            "Sunday 18:00",
          ];

          const allTasks = data.todos.map((task: any) => {
            const user = usersMap.get(task.userId);
            // console.log(task.userId);
            // console.log(usersData.users);
            return {
              ...task,

              stack: stacks[task.id % stacks.length],

              priority: priorities[task.id % priorities.length],

              deadline: deadlines[task.id % deadlines.length],

              user: {
                id: user?.id,
                name: `${user?.firstName} ${user?.lastName}`,
                image: user?.image,
              },
            };
          });

          dispatch(setItems(allTasks));
        } catch (error) {
          console.error(error);
        }
      },
    }),
    getUsers: builder.query({
      query: (params = {}) => {
        // const searchParams = new URLSearchParams(params).toString();

        return "users";
      },
    }),
    addTask: builder.mutation({
      query: (newTask) => {
        return {
          url: "todos/add",
          method: "POST",
          body: newTask,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          notifySuccess("Task успешно добавлен!");
        } catch (e) {
          notifyError("Ошибка при добавлении задачи!");
        }
      },
      invalidatesTags: ["Tasks"],
    }),
    updateTask: builder.mutation({
      query: (newTask) => {
        return {
          url: `todos/${newTask.id}`,
          method: "PUT",
          body: {
            id: newTask.id,
            todo: newTask.todo,
            completed: newTask.completed,
            userId: newTask.userId,
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          notifySuccess("Task обновлён!");
        } catch (e) {
          notifyError("Ошибка обновления!");
        }
      },
      //   invalidatesTags: ["Tasks"],
    }),
    deleteTask: builder.mutation({
      query: (taskId) => {
        return {
          url: `todos/${taskId}`,
          method: "DELETE",
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          notifySuccess("Task удалён!");
        } catch (e) {
          notifyError("Ошибка удаления!");
        }
      },
      //   invalidatesTags: ["Tasks"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useLazyGetTasksQuery,
  useGetUsersQuery,
  useAddTaskMutation,
  useDeleteTaskMutation,
  useUpdateTaskMutation,
} = tasksApi;
