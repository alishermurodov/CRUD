import { ITask } from "@/features/tasks/types";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAppSelector } from "@/shared/hooks/redux";
import { LoadingSk } from "../loading/LoadingSk";
import { useGetUsersQuery } from "@/features/tasks/taskApi";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, MessageSquare, Pencil, Pill, Trash } from "lucide-react";
import { Addtask } from "./Addtask/Addtask";
import { DeleteModal } from "../deleteModal/DeleteModal";
import { EditTask } from "./EditTask/EditTask";

import {
  DndContext,
  closestCorners,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";

import { useDispatch } from "react-redux";

import { updateTaskInState } from "@/features/tasks/taskSlice";

import { SortableTask } from "./Sortable/Sortable";

import { ColumnDrop } from "./ColumnDrop/ColumnDrop";

type TasksProps = {
  data: ITask[];
  isLoading?: boolean;
  error?: string | null;
  filterStack?: string;
};

const getTaskStack = (taskStack: string): string => {
  if (taskStack.includes("design")) return "design";
  if (taskStack.includes("front")) return "frontend";
  if (taskStack.includes("back")) return "backend";
  if (taskStack.includes("qa")) return "qa";
  return "other";
};

const stacksConfig = {
  frontend: {
    title: "Front-End",
    color: "blue",
    bgColor: "bg-blue-100",
    borderColor: "border-blue-200",
  },
  backend: {
    title: "Back-End",
    color: "green",
    bgColor: "bg-green-100",
    borderColor: "border-green-200",
  },
  qa: {
    title: "Testing",
    color: "orange",
    bgColor: "bg-orange-100",
    borderColor: "border-orange-200",
  },
  design: {
    title: "Design",
    color: "purple",
    bgColor: "bg-purple-100",
    borderColor: "border-purple-200",
  },
};

export const Tasks = ({
  data,
  isLoading,
  error,
  filterStack = "grid",
}: TasksProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );
  //state
  const [open, setopen] = useState(false);
  const [openDelete, setopenDelete] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);
  const [taskId, setTaskId] = useState(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const dispatch = useDispatch();

  const toggleAddModal = () => {
    setopen((prev) => !prev);
  };
  const toggleDeleteModal = (id: any) => {
    setTaskId(id);
    setopenDelete((prev) => !prev);
  };

  const sortedAllTasks = React.useMemo(() => {
    return [...data]?.sort((a, b) => a.order - b.order);
  }, [data]);

  const groupedTasks = React.useMemo(() => {
    if (!data) return {};

    if (filterStack === "all") {
      return {
        all: [...data].sort((a, b) => a.order - b.order),
      };
    }

    if (filterStack === "grid") {
      const groups: Record<string, ITask[]> = {
        frontend: [],
        backend: [],
        qa: [],
        design: [],
        other: [],
      };

      const sortedData = [...data].sort((a, b) => a.order - b.order);

      sortedData.forEach((task) => {
        const taskStack = getTaskStack(task.stack);
        if (groups[taskStack]) {
          groups[taskStack].push(task);
        } else {
          groups.other.push(task);
        }
      });

      return groups;
    }

    return {};
  }, [data, filterStack]);

  const updateTaskStack = (taskId: number, newStack: string) => {
    const taskToUpdate = data.find((task) => task.id === taskId);
    if (taskToUpdate && taskToUpdate.stack !== newStack) {
      const updatedTask = { ...taskToUpdate, stack: newStack };
      dispatch(updateTaskInState(updatedTask));
    }
  };

  const reorderTasksInColumn = (
    columnKey: string,
    oldIndex: number,
    newIndex: number,
  ) => {
    const columnTasks = [...groupedTasks[columnKey]];

    const newTasks = arrayMove(columnTasks, oldIndex, newIndex);

    newTasks.forEach((task, idx) => {
      dispatch(
        updateTaskInState({
          ...task,
          order: idx,
        }),
      );
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as number);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id as number;
    const overId = over.id as string;

    if (activeId.toString() == overId) return;

    if (overId.toString().startsWith("column-")) {
      const newStack = overId.toString().replace("column-", "");
      updateTaskStack(activeId, newStack);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as number;
    const overId = over.id as number;

    if (activeId === overId) return;

    let activeColumn = null;
    let activeIndex = -1;

    if (filterStack === "grid") {
      for (const [columnKey, tasks] of Object.entries(groupedTasks)) {
        const index = tasks.findIndex((task) => task.id === activeId);
        if (index !== -1) {
          activeColumn = columnKey;
          activeIndex = index;
          break;
        }
      }

      let overColumn = null;
      let overIndex = -1;

      for (const [columnKey, tasks] of Object.entries(groupedTasks)) {
        const index = tasks.findIndex((task) => task.id === overId);
        if (index !== -1) {
          overColumn = columnKey;
          overIndex = index;
          break;
        }
      }

      if (
        activeColumn &&
        overColumn &&
        activeColumn === overColumn &&
        activeIndex !== overIndex
      ) {
        reorderTasksInColumn(activeColumn, activeIndex, overIndex);
      }
    } else if (filterStack === "all") {
      const oldIndex = data.findIndex((task) => task.id === activeId);
      const newIndex = data.findIndex((task) => task.id === overId);

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const newData = arrayMove(data, oldIndex, newIndex);
        newData.forEach((task, idx) => {
          if (task.order !== idx) {
            const updatedTask = { ...task, order: idx };
            dispatch(updateTaskInState(updatedTask));
          }
        });
      }
    }
  };

  const renderSortableTaskCard = (task: ITask) => (
    <div
      className="w-full h-auto mb-3 border-dashed border-2  border-white rounded-xl"
      key={task.id}
    >
      <SortableTask key={task.id} id={task.id}>
        <Card size="sm" className="w-full  border-none" key={task.id}>
          <CardHeader>
            <CardTitle className="">
              <p className="h-[45px] scroll-m-20 text-[16px] text-blue-900 font-semibold tracking-tight ">
                {task.todo?.slice(0, 45) || "No title"}
              </p>
            </CardTitle>
            <CardDescription></CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <Avatar>
                  <AvatarImage
                    src={task?.user?.image}
                    alt={task?.user?.name}
                    className="grayscale"
                  />
                  <AvatarFallback>{task?.user?.name || "User"}</AvatarFallback>
                </Avatar>
                <p className="text-blue-400 font-semibold">
                  {task?.deadline || "No deadline"}
                </p>
              </div>
              <div>
                {task?.completed ? (
                  <span className="inline-flex items-center justify-center w-[25px] h-[25px] bg-blue-500 rounded-[50%]">
                    <Check size={16} className="text-white" />
                  </span>
                ) : (
                  <span className="inline-flex items-center justify-center w-[25px] h-[25px] border-2 border-blue-500 rounded-[50%]">
                    <Check size={16} className="text-blue-500" />
                  </span>
                )}
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Pencil
                    onClick={() => {
                      setSelectedTask(task);
                      setOpenEdit(true);
                    }}
                    size={16}
                    className="text-blue-500 cursor-pointer"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <Trash
                    onClick={() => toggleDeleteModal(task.id)}
                    size={16}
                    className="text-red-600  cursor-pointer"
                  />
                </div>
              </div>
              <Button
                variant={"outline"}
                className={
                  task.priority?.toLowerCase() === "high"
                    ? "border-red-500 text-red-500 bg-red-50 h-[28px]"
                    : task.priority?.toLowerCase() === "medium"
                      ? "border-orange-500 text-orange-500 bg-orange-50 h-[28px]"
                      : "border-green-500 text-green-500 bg-green-50 h-[28px]"
                }
              >
                {task.priority || "Low"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </SortableTask>
    </div>
  );

  if (isLoading) {
    return <LoadingSk />;
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-500">Нет задач для отображения</p>
      </div>
    );
  }

  if (filterStack === "all") {
    const allTaskIds = sortedAllTasks?.map((task) => task.id);

    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={allTaskIds}
          strategy={verticalListSortingStrategy}
        >
          <div
            className="flex flex-col gap-3 w-full h-[68vh] overflow-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] 
                       [scrollbar-width:none]"
          >
            {sortedAllTasks.map((task) => renderSortableTaskCard(task))}
          </div>
        </SortableContext>
        <Addtask open={open} setOpen={setopen} />
        <DeleteModal
          open={openDelete}
          setOpen={setopenDelete}
          taskId={taskId}
        />
        <EditTask
          open={openEdit}
          setOpen={setOpenEdit}
          selectedTask={selectedTask}
        />
      </DndContext>
    );
  }

  const getColumnTasks = (columnKey: string) => {
    return groupedTasks[columnKey] || [];
  };

  const getColumnTaskIds = (columnKey: string) => {
    return getColumnTasks(columnKey).map((task) => task.id);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Frontend колонка */}
          <ColumnDrop id="column-frontend" stackName="frontend">
            <div
              className={`min-w-0 p-2 ${stacksConfig.frontend.bgColor} rounded-lg`}
            >
              <div
                className={`${stacksConfig.frontend.bgColor} rounded-lg p-3 mb-3 flex items-center gap-3`}
              >
                <Button
                  variant="secondary"
                  size="icon-xs"
                  className="rounded-full border border-blue-600 text-[12px] text-blue-700 font-bold"
                >
                  {groupedTasks.frontend?.length || 0}
                </Button>
                <h3 className="font-bold text-lg text-gray-800">
                  {stacksConfig.frontend.title}
                </h3>
              </div>
              <div
                className="space-y-3 h-[51vh] overflow-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] 
                       [scrollbar-width:none]"
              >
                <SortableContext
                  items={getColumnTaskIds("frontend")}
                  strategy={verticalListSortingStrategy}
                >
                  {groupedTasks.frontend?.map((task) =>
                    renderSortableTaskCard(task),
                  )}
                </SortableContext>
              </div>
              <div className="">
                <Button
                  variant="outline"
                  className="w-full border-dashed border-blue-700 mt-[12px]"
                  onClick={toggleAddModal}
                >
                  + Add new task
                </Button>
              </div>
            </div>
          </ColumnDrop>

          {/* Backend колонка */}
          <ColumnDrop id="column-backend" stackName="backend">
            <div
              className={`min-w-0 p-2 ${stacksConfig.backend.bgColor} rounded-lg`}
            >
              <div
                className={`${stacksConfig.backend.bgColor} rounded-lg p-3 mb-3 flex items-center gap-3`}
              >
                <Button
                  variant="secondary"
                  size="icon-xs"
                  className="rounded-full border border-blue-600 text-[12px] text-blue-700 font-bold"
                >
                  {groupedTasks.backend?.length || 0}
                </Button>
                <h3 className="font-bold text-lg text-gray-800">
                  {stacksConfig.backend.title}
                </h3>
              </div>
              <div
                className="space-y-3 h-[51vh] overflow-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] 
                       [scrollbar-width:none]"
              >
                <SortableContext
                  items={getColumnTaskIds("backend")}
                  strategy={verticalListSortingStrategy}
                >
                  {groupedTasks.backend?.map((task) =>
                    renderSortableTaskCard(task),
                  )}
                </SortableContext>
              </div>
              <div className="">
                <Button
                  variant="outline"
                  className="w-full border-dashed border-blue-700 mt-[12px]"
                  onClick={toggleAddModal}
                >
                  + Add new task
                </Button>
              </div>
            </div>
          </ColumnDrop>

          {/* QA колонка */}
          <ColumnDrop id="column-qa" stackName="qa">
            <div
              className={`min-w-0 p-2 ${stacksConfig.qa.bgColor} rounded-lg`}
            >
              <div
                className={`${stacksConfig.qa.bgColor} rounded-lg p-3 mb-3 flex items-center gap-3`}
              >
                <Button
                  variant="secondary"
                  size="icon-xs"
                  className="rounded-full border border-blue-600 text-[12px] text-blue-700 font-bold"
                >
                  {groupedTasks.qa?.length || 0}
                </Button>
                <h3 className="font-bold text-lg text-gray-800">
                  {stacksConfig.qa.title}
                </h3>
              </div>
              <div
                className="space-y-3 h-[51vh] overflow-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] 
                       [scrollbar-width:none]"
              >
                <SortableContext
                  items={getColumnTaskIds("qa")}
                  strategy={verticalListSortingStrategy}
                >
                  {groupedTasks.qa?.map((task) => renderSortableTaskCard(task))}
                </SortableContext>
              </div>
              <div className="">
                <Button
                  variant="outline"
                  className="w-full border-dashed border-blue-700 mt-[12px]"
                  onClick={toggleAddModal}
                >
                  + Add new task
                </Button>
              </div>
            </div>
          </ColumnDrop>

          {/* Design колонка */}
          <ColumnDrop id="column-design" stackName="design">
            <div
              className={`min-w-0 p-2 ${stacksConfig.design.bgColor} rounded-lg`}
            >
              <div
                className={`${stacksConfig.design.bgColor} rounded-lg p-3 mb-3 flex items-center gap-3`}
              >
                <Button
                  variant="secondary"
                  size="icon-xs"
                  className="rounded-full border border-blue-600 text-[12px] text-blue-700 font-bold"
                >
                  {groupedTasks.design?.length || 0}
                </Button>
                <h3 className="font-bold text-lg text-gray-800">
                  {stacksConfig.design.title}
                </h3>
              </div>
              <div
                className="space-y-3 h-[51vh] overflow-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] 
                       [scrollbar-width:none]"
              >
                <SortableContext
                  items={getColumnTaskIds("design")}
                  strategy={verticalListSortingStrategy}
                >
                  {groupedTasks.design?.map((task) =>
                    renderSortableTaskCard(task),
                  )}
                </SortableContext>
              </div>
              <div className="">
                <Button
                  variant="outline"
                  className="w-full border-dashed border-blue-700 mt-[12px]"
                  onClick={toggleAddModal}
                >
                  + Add new task
                </Button>
              </div>
            </div>
          </ColumnDrop>
        </div>
      </div>
      <Addtask open={open} setOpen={setopen} />
      <DeleteModal open={openDelete} setOpen={setopenDelete} taskId={taskId} />
      <EditTask
        open={openEdit}
        setOpen={setOpenEdit}
        selectedTask={selectedTask}
      />
    </DndContext>
  );
};
