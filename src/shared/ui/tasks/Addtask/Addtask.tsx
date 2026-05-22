import React, { Dispatch, SetStateAction } from "react";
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
import { validationSchema } from "./validation";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAddTaskMutation, useGetUsersQuery } from "@/features/tasks/taskApi";

interface IAddTask {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export const Addtask = ({ open, setOpen }: IAddTask) => {
  const { data: users = [], isLoading } = useGetUsersQuery("");
  const [addTask, { isLoading: isAdding }] = useAddTaskMutation();

  const formik = useFormik({
    initialValues: {
      todo: "",
      userId: "",
      completed: false,
    },
    validationSchema,
    onSubmit: (values, { resetForm, setSubmitting }) => {
      addTask(values).then(() => {
        setSubmitting(false);
        resetForm();
        setOpen(false);
      });
    },
  });


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
        <form id="add_task" onSubmit={formik.handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Task</DialogTitle>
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
              <Label>User</Label>

              <Select
                value={formik.values.userId}
                onValueChange={(value) => formik.setFieldValue("userId", value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select user" />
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

              {formik.touched.userId && formik.errors.userId && (
                <p className="text-sm text-red-500 mt-1">
                  {formik.errors.userId}
                </p>
              )}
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

            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
