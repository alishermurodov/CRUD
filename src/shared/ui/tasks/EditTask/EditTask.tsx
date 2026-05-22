import React, { Dispatch, SetStateAction, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormik } from "formik";
import { validationSchema } from "../Addtask/validation";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  useGetUsersQuery,
  useUpdateTaskMutation,
} from "@/features/tasks/taskApi";
import { ITask } from "@/features/tasks/types";
import { useAppDispatch } from "@/shared/hooks/redux";
import { updateTaskInState } from "@/features/tasks/taskSlice";

interface IEditTask {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  selectedTask: ITask | null;
}

export const EditTask = ({ open, setOpen, selectedTask }: IEditTask) => {
  const dispatch = useAppDispatch();
  const { data: users = [], isLoading } = useGetUsersQuery("");

  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  const formik = useFormik({
    initialValues: {
      todo: "",
      userId: "",
      userName: "",
      completed: false,
    },

    validationSchema,

    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        const updatedTask = {
          ...selectedTask,
          todo: values.todo,
          completed: values.completed,
          userId: Number(values.userId),
          user: {
            ...selectedTask?.user,
            name: values.userName,
          },
        };

        await updateTask(updatedTask).unwrap();
        dispatch(updateTaskInState(updatedTask));
        resetForm();
        setOpen(false);
      } catch (error) {
        console.error(error);
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    if (open && selectedTask) {
      formik.setValues({
        todo: selectedTask.todo || "",
        completed: selectedTask.completed || false,
        userId: String(selectedTask.userId || ""),
        userName: selectedTask?.user?.name || "",
      });
    }
  }, [open, selectedTask]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
        <form id="edit_task" onSubmit={formik.handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>

          <FieldGroup className="my-5">
            <Field
              validationMessage={
                formik.touched.todo ? formik.errors.todo : null
              }
            >
              <Label htmlFor="todo">Todo</Label>

              <Input
                id="todo"
                name="todo"
                value={formik.values.todo}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter task..."
              />
            </Field>

            <div>
              <Label className="mb-2">User</Label>

              <Select
                value={formik.values.userId}
                onValueChange={(value) => {
                  const user = users?.users?.find(
                    (u: any) => String(u.id) === value,
                  );

                  formik.setFieldValue("userId", value);

                  formik.setFieldValue(
                    "userName",
                    user ? `${user.firstName} ${user.lastName}` : "",
                  );
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={formik.values.userName || "Select user"}
                  />
                </SelectTrigger>

                <SelectContent>
                  <SelectGroup>
                    {isLoading ? (
                      <SelectItem value="loading" disabled>
                        Loading...
                      </SelectItem>
                    ) : (
                      users?.users?.map((user: any) => (
                        <SelectItem key={user.id} value={String(user.id)}>
                          {user.firstName} {user.lastName}
                        </SelectItem>
                      ))
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                className="bg-blue-200 data-[state=checked]:bg-blue-600"
                checked={formik.values.completed}
                onCheckedChange={(val) =>
                  formik.setFieldValue("completed", val)
                }
              />

              <Label>Completed</Label>
            </div>
          </FieldGroup>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>

            <Button type="submit" disabled={formik.isSubmitting || isUpdating}>
              {isUpdating ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
