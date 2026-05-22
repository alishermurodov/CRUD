import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDeleteTaskMutation } from "@/features/tasks/taskApi";
import { removeTask } from "@/features/tasks/taskSlice";
import { useAppDispatch } from "@/shared/hooks/redux";

export function DeleteModal({ open, setOpen, taskId }: any) {
  const [deletetask, { isLoading: isDeleting }] = useDeleteTaskMutation();
  const dispatch = useAppDispatch();

  const handleDelete = async () => {
    try {
      await deletetask(taskId).unwrap();

      dispatch(removeTask(taskId));

      setOpen(false);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete task</DialogTitle>
          <DialogDescription className="text-red-600">
            Are you sure you want to delete this task? This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button variant={"destructive"} onClick={handleDelete}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
